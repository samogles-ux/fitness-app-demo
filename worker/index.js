// Server piece for the Training Log.
// - Serves the app (the files in app/) like before.
// - /api/* saves and loads your data in a Cloudflare D1 database so every device stays in sync.
// Who you are comes from Cloudflare Access (the email login in front of the site). Every
// request to /api is checked against Access's signed token; without a valid one it's refused.

const MAX_CHANGES = 500;          // per request; the app sends bigger uploads in chunks
const MAX_DATA = 64 * 1024;       // per record, in characters
const KINDS = new Set(["entry", "plan", "meta"]);
const ID_RE = /^[A-Za-z0-9_.:-]{1,100}$/;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await api(req, env, url);
      } catch (e) {
        return json({ error: "server_error" }, 500);
      }
    }
    return env.ASSETS.fetch(req);
  },
};

async function api(req, env, url) {
  const user = await whoIs(req, env, url);
  if (!user) return json({ error: "not_signed_in" }, 401);
  if (!env.DB) return json({ error: "no_database" }, 503);
  await ensureSchema(env.DB);

  if (url.pathname === "/api/me" && req.method === "GET") return json({ email: user });

  if (url.pathname === "/api/sync" && req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    const since = Number.isFinite(body.since) ? body.since : 0;
    const changes = Array.isArray(body.changes) ? body.changes : [];
    if (changes.length > MAX_CHANGES) return json({ error: "too_many_changes" }, 413);

    const seq = Date.now();
    const stmts = [];
    for (const c of changes) {
      if (!c || !KINDS.has(c.kind) || typeof c.id !== "string" || !ID_RE.test(c.id)) return json({ error: "bad_change" }, 400);
      const updated = Number(c.updated);
      if (!Number.isFinite(updated)) return json({ error: "bad_change" }, 400);
      const deleted = c.deleted ? 1 : 0;
      const data = deleted ? null : JSON.stringify(c.data ?? null);
      if (data && data.length > MAX_DATA) return json({ error: "record_too_big" }, 413);
      // Last writer wins: an older edit never replaces a newer one.
      stmts.push(env.DB.prepare(
        `INSERT INTO records (user, kind, id, data, updated, deleted, seq) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
         ON CONFLICT(user, kind, id) DO UPDATE SET data = excluded.data, updated = excluded.updated,
           deleted = excluded.deleted, seq = excluded.seq
         WHERE excluded.updated > records.updated`
      ).bind(user, c.kind, c.id, data, updated, deleted, seq));
    }
    if (stmts.length) await env.DB.batch(stmts);

    // Send back everything that changed since the device last synced (5 s overlap so nothing
    // written at the same moment by another device is missed; re-sending a row is harmless).
    const from = since > 0 ? since - 5000 : -1;
    const { results } = await env.DB.prepare(
      `SELECT kind, id, data, updated, deleted, seq FROM records WHERE user = ?1 AND seq > ?2 ORDER BY seq`
    ).bind(user, from).all();
    let cursor = since;
    const rows = results.map(r => {
      if (r.seq > cursor) cursor = r.seq;
      return { kind: r.kind, id: r.id, updated: r.updated, deleted: !!r.deleted, data: r.deleted ? null : JSON.parse(r.data) };
    });
    return json({ cursor: Math.max(cursor, seq), rows });
  }
  return json({ error: "not_found" }, 404);
}

let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS records (
      user TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT,
      updated INTEGER NOT NULL, deleted INTEGER NOT NULL DEFAULT 0, seq INTEGER NOT NULL,
      PRIMARY KEY (user, kind, id))`),
    db.prepare(`CREATE INDEX IF NOT EXISTS records_user_seq ON records (user, seq)`),
  ]);
  schemaReady = true;
}

/* ---------- who is this? (Cloudflare Access) ---------- */

// Returns the signed-in email, or null. Fails closed: if Access isn't configured, nobody gets in.
async function whoIs(req, env, url) {
  // Local testing only: a fake user, honoured only when running on this computer.
  if (env.DEV_USER && (url.hostname === "localhost" || url.hostname === "127.0.0.1")) return env.DEV_USER;
  const team = env.ACCESS_TEAM_DOMAIN, aud = env.ACCESS_AUD;
  if (!team || !aud) return null;
  const token = req.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return null;
  const payload = await verifyAccessJwt(token, team, aud);
  return payload && typeof payload.email === "string" ? payload.email.toLowerCase() : null;
}

let certCache = { at: 0, keys: [] };
async function accessKeys(team) {
  if (Date.now() - certCache.at < 60 * 60 * 1000 && certCache.keys.length) return certCache.keys;
  const r = await fetch(`https://${team}/cdn-cgi/access/certs`);
  if (!r.ok) return certCache.keys;
  const { keys } = await r.json();
  certCache = { at: Date.now(), keys: keys || [] };
  return certCache.keys;
}

export async function verifyAccessJwt(token, team, aud, keysOverride) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  let header, payload;
  try { header = JSON.parse(b64urlText(parts[0])); payload = JSON.parse(b64urlText(parts[1])); } catch { return null; }
  if (header.alg !== "RS256") return null;
  const keys = keysOverride || await accessKeys(team);
  const jwk = keys.find(k => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64urlBytes(parts[2]),
    new TextEncoder().encode(parts[0] + "." + parts[1]));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!auds.includes(aud)) return null;
  if (payload.iss !== `https://${team}`) return null;
  if (typeof payload.exp !== "number" || payload.exp < now) return null;
  if (typeof payload.nbf === "number" && payload.nbf > now + 60) return null;
  return payload;
}

function b64urlBytes(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
}
function b64urlText(s) { return new TextDecoder().decode(b64urlBytes(s)); }

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
