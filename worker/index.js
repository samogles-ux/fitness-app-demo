// Server piece for the Training Log.
// - Serves the app (the files in app/) like before.
// - /api/* saves and loads your data in a Cloudflare D1 database so every device stays in sync.
// Who you are comes from Cloudflare Access (the sign-in in front of the site). Every
// request to /api is checked against Access's signed token; without a valid one it's refused.
// Who may use the app (lock 2, after Cloudflare's own guest list): the coach (COACH_EMAIL, a private
// Cloudflare secret, not in this code) and the athletes the coach added (table `people`).
// Each person only ever reads and writes their own data.
import { vapidKeys, validPushEndpoint } from "./push.js";
import * as M from "./messages.js";

const MAX_CHANGES = 500;          // per request; the app sends bigger uploads in chunks
const MAX_DATA = 64 * 1024;       // per record, in characters
const KINDS = new Set(["entry", "plan", "meta"]);
const ID_RE = /^[A-Za-z0-9_.:-]{1,100}$/;
const EMAIL_RE = /^[^\s@,;"'<>()]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;
const ALIAS_RE = /^[A-Za-z0-9 _-]{1,20}$/;
const PROGRAMS = ["ss", "run"];
const AGREEMENT = "2026-12-09"; // version of the first-sign-in privacy agreement (app/index.html shows it)

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await api(req, env, url, ctx);
      } catch (e) {
        return json({ error: "server_error" }, 500);
      }
    }
    return env.ASSETS.fetch(req);
  },
};

async function api(req, env, url, ctx) {
  const user = await whoIs(req, env, url);
  if (!user) return json({ error: "not_signed_in" }, 401);
  if (!env.DB) return json({ error: "no_database" }, 503);
  await ensureSchema(env.DB);
  if (req.method === "POST" && !sameOrigin(req, url)) return json({ error: "bad_origin" }, 403);

  // Lock 2: only the coach and athletes the coach added get past this point.
  const coach = isCoach(env, user);
  const person = coach ? null : await env.DB.prepare(
    `SELECT email, name, alias, programs, agreed FROM people WHERE email = ?1 AND removed = 0`).bind(user).first();
  if (!coach && !person) return json({ error: "not_on_list", email: user }, 403);

  if (url.pathname === "/api/me" && req.method === "GET") {
    if (coach) return json({ email: user, role: "coach" });
    await env.DB.prepare(`UPDATE people SET seen = ?2 WHERE email = ?1`).bind(user, Date.now()).run();
    return json({ email: user, role: "athlete", name: person.name, alias: person.alias,
      programs: parsePrograms(person.programs), agreed: person.agreed || null, agreement: AGREEMENT });
  }

  if (url.pathname === "/api/agree" && req.method === "POST") {
    if (coach) return json({ ok: true });
    await env.DB.prepare(`UPDATE people SET agreed = ?2, agreed_ver = ?3 WHERE email = ?1`)
      .bind(user, Date.now(), AGREEMENT).run();
    return json({ ok: true });
  }

  // Athletes must agree to the privacy terms (first sign-in) before anything is saved.
  if (!coach && !person.agreed) return json({ error: "needs_agreement" }, 403);

  if (url.pathname.startsWith("/api/coach/")) {
    if (!coach) return json({ error: "coach_only" }, 403);
    return coachApi(req, env, url, user, ctx);
  }

  if (url.pathname === "/api/sync" && req.method === "POST") return syncFor(req, env, user, null, ctx, url.origin);

  // Notifications on this phone (both roles). Only real browser push services are accepted.
  if (url.pathname === "/api/push/key" && req.method === "GET") {
    const k = await vapidKeys(env.DB);
    return json({ key: k.publicKey, prefs: coach ? await M.getPrefs(env, user) : null });
  }
  if (url.pathname.startsWith("/api/push/") && req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    if (url.pathname === "/api/push/sub") {
      const s = b && b.sub, keys = s && s.keys;
      if (!s || !validPushEndpoint(s.endpoint) || !keys || !/^[A-Za-z0-9_-]{80,100}$/.test(keys.p256dh || "") || !/^[A-Za-z0-9_-]{16,30}$/.test(keys.auth || ""))
        return json({ error: "bad_subscription" }, 400);
      await env.DB.prepare(`INSERT INTO push_subs (endpoint, user, p256dh, auth, at) VALUES (?1, ?2, ?3, ?4, ?5)
        ON CONFLICT(endpoint) DO UPDATE SET user = excluded.user, p256dh = excluded.p256dh, auth = excluded.auth, at = excluded.at`)
        .bind(s.endpoint, user, keys.p256dh, keys.auth, Date.now()).run();
      return json({ ok: true });
    }
    if (url.pathname === "/api/push/unsub") {
      await env.DB.prepare(`DELETE FROM push_subs WHERE endpoint = ?1 AND user = ?2`).bind(String(b.endpoint || ""), user).run();
      return json({ ok: true });
    }
    if (url.pathname === "/api/push/prefs" && coach) return json({ ok: true, prefs: await M.setPrefs(env, user, b || {}) });
    return json({ error: "not_found" }, 404);
  }

  // The athlete's conversation with the coach.
  if (!coach && url.pathname === "/api/msgs" && req.method === "GET") return json(await M.thread(env.DB, user));
  if (!coach && url.pathname === "/api/msgs" && req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    const r = await M.send(env, user, "athlete", b || {}, ctx, url.origin, { athlete: person.name });
    return r.error ? json(r, 400) : json(r);
  }
  if (!coach && url.pathname === "/api/msgs/read" && req.method === "POST") {
    await M.markRead(env.DB, user, "athlete");
    return json({ ok: true });
  }
  return json({ error: "not_found" }, 404);
}

// Saves a device's changes and returns everything newer than its cursor, for one person's data.
// coachWrites: when the coach works on an athlete's training, only plans, saved running months and
// settings (e.g. a lift reset) may change; the athlete's logs and profile are theirs and are left alone.
async function syncFor(req, env, user, coachWrites, ctx, origin) {
  let body;
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const since = Number.isFinite(body.since) ? body.since : 0;
  const changes = Array.isArray(body.changes) ? body.changes : [];
  if (changes.length > MAX_CHANGES) return json({ error: "too_many_changes" }, 413);

  const seq = Date.now();
  const stmts = [];
  // Planned sessions as they are now, to describe changes in the conversation (athletes only, not the coach's own log).
  const tracked = [];
  const people = await env.DB.prepare(`SELECT email FROM people WHERE email = ?1`).bind(user).first();
  const planIds = people ? changes.filter(c => c && c.kind === "plan" && typeof c.id === "string" && ID_RE.test(c.id)).map(c => c.id) : [];
  const before = new Map();
  // Onboarding answers (meta "onboard"): finishing them, or changing them afterwards, goes in the conversation.
  const obChange = people && !coachWrites ? changes.find(c => c && c.kind === "meta" && c.id === "onboard") : null;
  const obBefore = obChange ? await env.DB.prepare(`SELECT data, updated, deleted FROM records WHERE user = ?1 AND kind = 'meta' AND id = 'onboard'`).bind(user).first() : null;
  for (let i = 0; i < planIds.length; i += 90) {
    const ids = planIds.slice(i, i + 90);
    const { results } = await env.DB.prepare(`SELECT id, data, updated, deleted FROM records WHERE user = ?1 AND kind = 'plan' AND id IN (${ids.map((_, j) => "?" + (j + 2)).join(",")})`)
      .bind(user, ...ids).all();
    for (const r of results) before.set(r.id, r);
  }
  for (const c of changes) {
    if (!c || !KINDS.has(c.kind) || typeof c.id !== "string" || !ID_RE.test(c.id)) return json({ error: "bad_change" }, 400);
    const updated = Number(c.updated);
    if (!Number.isFinite(updated)) return json({ error: "bad_change" }, 400);
    if (coachWrites && !(c.kind === "plan" || (c.kind === "meta" && (c.id === "settings" || c.id.startsWith("block:"))))) continue;
    const deleted = c.deleted ? 1 : 0;
    const data = deleted ? null : JSON.stringify(c.data ?? null);
    if (data && data.length > MAX_DATA) return json({ error: "record_too_big" }, 413);
    if (people && c.kind === "plan") {
      const o = before.get(c.id);
      if (!o || updated > o.updated) tracked.push({ updated, old: o && !o.deleted ? safeParse(o.data) : null, now: deleted ? null : (c.data ?? null) });
    }
    // Last writer wins: an older edit never replaces a newer one.
    stmts.push(env.DB.prepare(
      `INSERT INTO records (user, kind, id, data, updated, deleted, seq) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
       ON CONFLICT(user, kind, id) DO UPDATE SET data = excluded.data, updated = excluded.updated,
         deleted = excluded.deleted, seq = excluded.seq
       WHERE excluded.updated > records.updated`
    ).bind(user, c.kind, c.id, data, updated, deleted, seq));
  }
  if (stmts.length) await env.DB.batch(stmts);
  if (tracked.length) await M.recordPlanChanges(env, user, coachWrites ? "coach" : "athlete", M.planChangeLines(tracked), ctx, origin);
  if (obChange && !obChange.deleted && Number(obChange.updated) > (obBefore ? obBefore.updated : 0)) {
    const old = obBefore && !obBefore.deleted ? safeParse(obBefore.data) : null, now = obChange.data;
    if (now && now.done && !(old && old.done)) await M.onboardEvent(env, user, "finished", now, ctx, origin);
    else if (now && now.done && old && old.done && JSON.stringify(old.a) !== JSON.stringify(now.a)) await M.onboardEvent(env, user, "updated", now, ctx, origin);
  }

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

let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS records (
      user TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT,
      updated INTEGER NOT NULL, deleted INTEGER NOT NULL DEFAULT 0, seq INTEGER NOT NULL,
      PRIMARY KEY (user, kind, id))`),
    db.prepare(`CREATE INDEX IF NOT EXISTS records_user_seq ON records (user, seq)`),
    // Athletes the coach added. removed = 1 keeps the row (and their training data) but locks them out.
    db.prepare(`CREATE TABLE IF NOT EXISTS people (
      email TEXT PRIMARY KEY, name TEXT NOT NULL, alias TEXT NOT NULL, programs TEXT NOT NULL,
      added INTEGER NOT NULL, agreed INTEGER, agreed_ver TEXT, seen INTEGER,
      removed INTEGER NOT NULL DEFAULT 0)`),
    // The coach's private notes about each athlete (athletes can't read this table).
    db.prepare(`CREATE TABLE IF NOT EXISTS coach_notes (
      id TEXT PRIMARY KEY, athlete TEXT NOT NULL, text TEXT NOT NULL, at INTEGER NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS coach_notes_athlete ON coach_notes (athlete, at)`),
    // Each athlete's conversation with the coach: by = athlete|coach, kind = msg|change (a plan-change line).
    db.prepare(`CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY, athlete TEXT NOT NULL, by TEXT NOT NULL, kind TEXT NOT NULL,
      text TEXT NOT NULL, about TEXT, at INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS messages_athlete ON messages (athlete, at)`),
    // How far each side has read each conversation (for unread counts and "Seen").
    db.prepare(`CREATE TABLE IF NOT EXISTS reads (athlete TEXT NOT NULL, who TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (athlete, who))`),
    // Phones with notifications turned on.
    db.prepare(`CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, user TEXT NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, at INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS push_subs_user ON push_subs (user)`),
    // Small server settings: the notification signing keys, the coach's notification choices, last-notified times.
    db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)`),
  ]);
  schemaReady = true;
}

/* ---------- coach: athletes (add, list, remove) and the readiness check ---------- */

async function coachApi(req, env, url, coachEmail, ctx) {
  const db = env.DB;
  if (url.pathname === "/api/coach/inbox" && req.method === "GET") return json({ inbox: await M.inbox(db) });
  if (url.pathname === "/api/coach/athletes" && req.method === "GET") {
    const { results } = await db.prepare(
      `SELECT email, name, alias, programs, added, agreed, seen FROM people WHERE removed = 0 ORDER BY added`).all();
    // The last day covered by each athlete's saved running months (4 weeks each), for "next month not planned".
    const ends = {};
    const blocks = await db.prepare(`SELECT r.user, r.data FROM records r JOIN people p ON p.email = r.user
      WHERE p.removed = 0 AND r.kind = 'meta' AND r.id LIKE 'block:%' AND r.deleted = 0`).all();
    for (const b of blocks.results) {
      try { const st = JSON.parse(b.data).start;
        if (/^\d{4}-\d\d-\d\d$/.test(st)) { const end = addDaysIso(st, 27); if (!ends[b.user] || end > ends[b.user]) ends[b.user] = end; } } catch {}
    }
    // Onboarding progress, and whether anything is planned yet (for "Setting up" / "Ready for first plan").
    const obs = {}, planned = new Set();
    const ob = await db.prepare(`SELECT r.user, r.data FROM records r JOIN people p ON p.email = r.user
      WHERE p.removed = 0 AND r.kind = 'meta' AND r.id = 'onboard' AND r.deleted = 0`).all();
    for (const o of ob.results) { const d = safeParse(o.data); if (d) obs[o.user] = { done: d.done || null, step: Number(d.step) || 0, total: Number(d.total) || 0 }; }
    const pl = await db.prepare(`SELECT DISTINCT r.user FROM records r JOIN people p ON p.email = r.user
      WHERE p.removed = 0 AND r.kind = 'plan' AND r.deleted = 0`).all();
    for (const x of pl.results) planned.add(x.user);
    const gone = await db.prepare(`SELECT email, name, alias FROM people WHERE removed = 1 ORDER BY name`).all();
    return json({ athletes: results.map(r => ({ ...r, programs: parsePrograms(r.programs), planEnd: ends[r.email] || null,
      onboard: obs[r.email] || null, planned: planned.has(r.email) })), removed: gone.results });
  }

  if (url.pathname === "/api/coach/athletes" && req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    const name = clip(b.name, 60), alias = clip(b.alias, 20);
    const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
    const programs = Array.isArray(b.programs) ? PROGRAMS.filter(p => b.programs.includes(p)) : [];
    if (!name) return json({ error: "need_name" }, 400);
    if (!EMAIL_RE.test(email) || email.length > 254) return json({ error: "bad_email" }, 400);
    if (email === coachEmail) return json({ error: "is_coach" }, 400);
    if (!ALIAS_RE.test(alias)) return json({ error: "bad_alias" }, 400);
    const taken = await db.prepare(`SELECT email FROM people WHERE removed = 0 AND (email = ?1 OR lower(alias) = lower(?2))`)
      .bind(email, alias).all();
    if (taken.results.some(r => r.email === email)) return json({ error: "already_added" }, 409);
    if (taken.results.length) return json({ error: "alias_taken" }, 409);
    // Re-adding someone removed earlier keeps their old training data and asks them to agree again.
    await db.prepare(`INSERT INTO people (email, name, alias, programs, added) VALUES (?1, ?2, ?3, ?4, ?5)
      ON CONFLICT(email) DO UPDATE SET name = excluded.name, alias = excluded.alias, programs = excluded.programs,
        added = excluded.added, agreed = NULL, agreed_ver = NULL, removed = 0`)
      .bind(email, name, alias, JSON.stringify(programs), Date.now()).run();
    const access = await accessList(env, email, "add");
    return json({ ok: true, access, athlete: { email, name, alias, programs, agreed: null } });
  }

  if (url.pathname === "/api/coach/remove" && req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
    const r = await db.prepare(`UPDATE people SET removed = 1 WHERE email = ?1 AND removed = 0`).bind(email).run();
    if (!r.meta.changes) return json({ error: "not_found" }, 404);
    const access = await accessList(env, email, "remove");
    return json({ ok: true, access });
  }

  // Delete everything about an athlete, for good (privacy policy: "deleted on request"). The coach types
  // the athlete's alias to confirm. Also takes them off Cloudflare's sign-in list if they're still on it.
  if (url.pathname === "/api/coach/delete" && req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
    const p = await db.prepare(`SELECT email, alias, removed FROM people WHERE email = ?1`).bind(email).first();
    if (!p || email === coachEmail) return json({ error: "not_found" }, 404);
    if (typeof b.confirm !== "string" || b.confirm.trim().toLowerCase() !== p.alias.toLowerCase()) return json({ error: "confirm" }, 400);
    await db.batch([
      db.prepare(`DELETE FROM records WHERE user = ?1`).bind(email),
      db.prepare(`DELETE FROM coach_notes WHERE athlete = ?1`).bind(email),
      db.prepare(`DELETE FROM messages WHERE athlete = ?1`).bind(email),
      db.prepare(`DELETE FROM reads WHERE athlete = ?1`).bind(email),
      db.prepare(`DELETE FROM push_subs WHERE user = ?1`).bind(email),
      db.prepare(`DELETE FROM kv WHERE k = ?1 OR k = ?2`).bind("prefs:" + email, "chgpush:" + email),
      db.prepare(`DELETE FROM people WHERE email = ?1`).bind(email),
    ]);
    const access = await accessList(env, email, "remove");
    return json({ ok: true, access });
  }

  // Working on one athlete (coach view). Only athletes still on the list who have agreed.
  if (url.pathname === "/api/coach/sync" || url.pathname.startsWith("/api/coach/notes") || url.pathname === "/api/coach/athlete"
      || url.pathname.startsWith("/api/coach/msgs")) {
    const email = (url.searchParams.get("athlete") || "").trim().toLowerCase();
    const a = await db.prepare(`SELECT email, name, agreed FROM people WHERE email = ?1 AND removed = 0`).bind(email).first();
    if (!a) return json({ error: "no_athlete" }, 404);
    if (url.pathname === "/api/coach/sync" && req.method === "POST") {
      if (!a.agreed) return json({ error: "not_agreed" }, 403);
      return syncFor(req, env, a.email, true, ctx, url.origin);
    }
    if (url.pathname.startsWith("/api/coach/msgs") && !a.agreed) return json({ error: "not_agreed" }, 403);
    if (url.pathname === "/api/coach/msgs" && req.method === "GET") return json(await M.thread(db, a.email));
    if (url.pathname === "/api/coach/msgs/read" && req.method === "POST") { await M.markRead(db, a.email, "coach"); return json({ ok: true }); }
    if (url.pathname === "/api/coach/notes" && req.method === "GET") {
      const { results } = await db.prepare(`SELECT id, text, at FROM coach_notes WHERE athlete = ?1 AND deleted = 0 ORDER BY at DESC`).bind(a.email).all();
      return json({ notes: results });
    }
    let b;
    try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    if (url.pathname === "/api/coach/msgs" && req.method === "POST") {
      const r = await M.send(env, a.email, "coach", b || {}, ctx, url.origin, { athlete: a.name });
      return r.error ? json(r, 400) : json(r);
    }
    if (url.pathname === "/api/coach/notes" && req.method === "POST") {
      const text = typeof b.text === "string" ? b.text.trim().slice(0, 4000) : "";
      if (!text) return json({ error: "empty" }, 400);
      const note = { id: crypto.randomUUID(), text, at: Date.now() };
      await db.prepare(`INSERT INTO coach_notes (id, athlete, text, at) VALUES (?1, ?2, ?3, ?4)`).bind(note.id, a.email, note.text, note.at).run();
      return json({ ok: true, note });
    }
    if (url.pathname === "/api/coach/notes/delete" && req.method === "POST") {
      const r = await db.prepare(`UPDATE coach_notes SET deleted = 1 WHERE id = ?1 AND athlete = ?2`).bind(String(b.id || ""), a.email).run();
      return r.meta.changes ? json({ ok: true }) : json({ error: "not_found" }, 404);
    }
    if (url.pathname === "/api/coach/athlete" && req.method === "POST") {
      const programs = Array.isArray(b.programs) ? PROGRAMS.filter(p => b.programs.includes(p)) : [];
      await db.prepare(`UPDATE people SET programs = ?2 WHERE email = ?1`).bind(a.email, JSON.stringify(programs)).run();
      return json({ ok: true, programs });
    }
    return json({ error: "not_found" }, 404);
  }

  if (url.pathname === "/api/coach/check" && req.method === "GET") {
    const { results } = await db.prepare(`SELECT email FROM people WHERE removed = 0`).all();
    const app = new Set(results.map(r => r.email));
    const checks = [{ ok: true, text: "Coach account recognised (the COACH_EMAIL secret is set)." }];
    const pol = await accessPolicy(env);
    if (pol.error) {
      checks.push({ ok: false, text: ACCESS_ERRORS[pol.error] || "Couldn't read Cloudflare's sign-in list." });
    } else {
      checks.push({ ok: true, text: `Connected to Cloudflare's sign-in list ("${pol.policy.name}").` });
      const cf = new Set(policyEmails(pol.policy));
      const missing = [...app].filter(e => !cf.has(e));
      const extra = [...cf].filter(e => !app.has(e) && e !== coachEmail);
      checks.push(missing.length
        ? { ok: false, text: `On your athlete list but not allowed to sign in: ${missing.join(", ")}.` }
        : { ok: true, text: "Every athlete on your list can sign in." });
      checks.push(extra.length
        ? { ok: false, text: `Allowed to sign in but not on your athlete list (they'd see "not on the list"): ${extra.join(", ")}.` }
        : { ok: true, text: "Nobody else is on Cloudflare's sign-in list." });
      if (!cf.has(coachEmail)) checks.push({ ok: false, text: "Your own email isn't on Cloudflare's sign-in list." });
    }
    return json({ checks });
  }
  return json({ error: "not_found" }, 404);
}

/* ---------- Cloudflare's sign-in list (the Access policy, lock 1) ----------
   Uses CF_API_TOKEN (a private Cloudflare secret, allowed only to edit Access apps and policies).
   Finds the policy named ACCESS_POLICY_NAME and adds/removes one email rule. */

const ACCESS_ERRORS = {
  not_set_up: "The app can't reach Cloudflare's sign-in list yet (the CF_API_TOKEN secret isn't set).",
  no_account: "The Cloudflare key works but can't see your account.",
  no_policy: "Couldn't find the sign-in rule in Cloudflare (check the name in ACCESS_POLICY_NAME).",
  failed: "Cloudflare didn't accept the change.",
};
const POLICY_FIELDS = ["name", "decision", "include", "exclude", "require", "session_duration",
  "approval_required", "approval_groups", "isolation_required", "purpose_justification_required",
  "purpose_justification_prompt", "mfa_config"];

async function cfApi(env, path, init = {}) {
  const r = await fetch("https://api.cloudflare.com/client/v4" + path, {
    ...init, headers: { "authorization": "Bearer " + env.CF_API_TOKEN, "content-type": "application/json" } });
  let j = null;
  try { j = await r.json(); } catch {}
  return r.ok && j && j.success ? j.result : null;
}

async function accessPolicy(env) {
  if (!env.CF_API_TOKEN) return { error: "not_set_up" };
  try {
    let account = env.CF_ACCOUNT_ID;
    if (!account) {
      const accounts = await cfApi(env, "/accounts?per_page=5");
      if (!accounts || !accounts.length) return { error: "no_account" };
      account = accounts[0].id;
    }
    const list = await cfApi(env, `/accounts/${account}/access/policies?per_page=100`);
    const want = env.ACCESS_POLICY_NAME || "Allowed people";
    const found = list && list.find(p => p.name === want);
    if (!found) return { error: "no_policy" };
    const policy = await cfApi(env, `/accounts/${account}/access/policies/${found.id}`);
    return policy ? { account, policy } : { error: "failed" };
  } catch { return { error: "failed" }; }
}

function policyEmails(policy) {
  return (policy.include || []).filter(r => r.email && typeof r.email.email === "string")
    .map(r => r.email.email.toLowerCase());
}

// Returns "done" (changed or already right), or an error code; the app tells the coach what to do by hand.
async function accessList(env, email, action) {
  const pol = await accessPolicy(env);
  if (pol.error) return pol.error;
  const p = pol.policy, has = policyEmails(p).includes(email);
  if ((action === "add") === has) return "done";
  const include = action === "add"
    ? [...(p.include || []), { email: { email } }]
    : (p.include || []).filter(r => !(r.email && typeof r.email.email === "string" && r.email.email.toLowerCase() === email));
  if (!include.length) return "failed"; // never leave the rule empty
  const body = {};
  for (const k of POLICY_FIELDS) if (p[k] !== undefined && p[k] !== null) body[k] = p[k];
  body.include = include;
  try {
    const ok = await cfApi(env, `/accounts/${pol.account}/access/policies/${p.id}`, { method: "PUT", body: JSON.stringify(body) });
    return ok ? "done" : "failed";
  } catch { return "failed"; }
}

function isCoach(env, email) {
  return typeof env.COACH_EMAIL === "string" && env.COACH_EMAIL.trim() !== "" && email === env.COACH_EMAIL.trim().toLowerCase();
}
function safeParse(s) { try { return JSON.parse(s); } catch { return null; } }
function parsePrograms(s) { try { const a = JSON.parse(s); return Array.isArray(a) ? a.filter(p => PROGRAMS.includes(p)) : []; } catch { return []; } }
function addDaysIso(d, n) { const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
function clip(v, n) { return typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, "").trim().slice(0, n) : ""; }
// Changes must come from the app's own pages (blocks other websites sending requests with your sign-in).
function sameOrigin(req, url) {
  const o = req.headers.get("origin");
  return !o || o === url.origin;
}

/* ---------- who is this? (Cloudflare Access) ---------- */

// Returns the signed-in email, or null. Fails closed: if Access isn't configured, nobody gets in.
async function whoIs(req, env, url) {
  // Local testing only: a fake user, honoured only when running on this computer.
  if (env.DEV_USER && (url.hostname === "localhost" || url.hostname === "127.0.0.1"))
    return (req.headers.get("x-dev-user") || env.DEV_USER).toLowerCase();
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
