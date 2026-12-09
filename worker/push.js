// Web Push notifications (stage B step 3), with no outside service.
// - The server's own signing keys (VAPID) are made on first use and kept in the database (table kv).
// - Each phone that turns notifications on stores a subscription (table push_subs).
// - Messages are encrypted for that phone (RFC 8291, aes128gcm), so the push service can't read them.

// Only real browser push services may be used as subscription addresses (never anything else).
const PUSH_HOSTS = [/\.googleapis\.com$/, /(^|\.)push\.apple\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
export function validPushEndpoint(s) {
  try {
    const u = new URL(s);
    return u.protocol === "https:" && PUSH_HOSTS.some(r => r.test(u.hostname)) && s.length < 1000;
  } catch { return false; }
}

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = s => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const concat = (...a) => { const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { out.set(x, i); i += x.length; } return out; };

// The server's VAPID key pair: { publicKey (base64url, 65-byte raw point), privateJwk }
export async function vapidKeys(db) {
  const row = await db.prepare(`SELECT v FROM kv WHERE k = 'vapid'`).first();
  if (row) return JSON.parse(row.v);
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const keys = { publicKey: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)), privateJwk: await crypto.subtle.exportKey("jwk", kp.privateKey) };
  await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES ('vapid', ?1)`).bind(JSON.stringify(keys)).run();
  const again = await db.prepare(`SELECT v FROM kv WHERE k = 'vapid'`).first(); // another request may have won the race
  return JSON.parse(again.v);
}

async function vapidAuth(keys, endpoint, subject) {
  const aud = new URL(endpoint).origin;
  const header = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const key = await crypto.subtle.importKey("jwk", keys.privateJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(header + "." + body));
  return `vapid t=${header}.${body}.${b64u(sig)}, k=${keys.publicKey}`;
}

async function hkdf(salt, ikm, info, bytes) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, bytes * 8));
}

// Encrypts one message for one subscription (RFC 8291 / RFC 8188, single record).
export async function encryptPush(sub, payload) {
  const uaPublic = unb64u(sub.p256dh), authSecret = unb64u(sub.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(authSecret, shared, concat(enc.encode("WebPush: info\0"), uaPublic, asPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, concat(enc.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // record size 4096
  return concat(salt, rs, new Uint8Array([asPublic.length]), asPublic, ct);
}

// Sends {title, body, url} to every phone of `email` that turned notifications on. Never throws.
export async function notify(env, email, msg, origin) {
  try {
    const { results } = await env.DB.prepare(`SELECT endpoint, p256dh, auth FROM push_subs WHERE user = ?1`).bind(email).all();
    if (!results.length) return;
    const keys = await vapidKeys(env.DB);
    const payload = JSON.stringify({ title: String(msg.title).slice(0, 80), body: String(msg.body).slice(0, 180), url: msg.url || "/" });
    await Promise.all(results.map(async s => {
      try {
        const r = await fetch(s.endpoint, { method: "POST", body: await encryptPush(s, payload), headers: {
          "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "86400", urgency: "normal",
          authorization: await vapidAuth(keys, s.endpoint, origin) } });
        if (r.status === 404 || r.status === 410) await env.DB.prepare(`DELETE FROM push_subs WHERE endpoint = ?1`).bind(s.endpoint).run();
      } catch {}
    }));
  } catch {}
}
