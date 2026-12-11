// Messages between each athlete and the coach (stage B step 3).
// One conversation per athlete (table messages): their questions, the coach's replies, and short
// lines when either of them changes a planned session. Read markers (table reads) give unread
// counts and "Seen". Only that athlete and the coach can read a conversation.
import { notify } from "./push.js";

export const MAX_MSG = 2000;
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = d => { if (!/^\d{4}-\d\d-\d\d$/.test(d || "")) return ""; const t = new Date(d + "T12:00:00Z"); return `${DOW[t.getUTCDay()]} ${MON[t.getUTCMonth()]} ${t.getUTCDate()}`; };
const num = x => Math.round(+x * 10) / 10;
function what(p) {
  if (!p) return "session";
  if (p.act === "lift") return p.workout === "" ? "strength session" : `Workout ${p.workout || "A"}`;
  const act = { run: "run", walk: "walk", ruck: "ruck", cycle: "ride" }[p.act] || "session";
  return [p.kind ? String(p.kind).toLowerCase() : "", act, p.dist ? num(p.dist) + " mi" : "", p.sec ? Math.round(p.sec / 60) + " min" : ""].filter(Boolean).join(" ");
}
const same = (a, b) => ["date", "act", "kind", "dist", "sec", "workout"].every(k => (a[k] ?? null) === (b[k] ?? null))
  && JSON.stringify(a.items ?? null) === JSON.stringify(b.items ?? null);

// Lines for plan changes in one sync request. `rows` = [{id, old (data or null), now (data or null), updated}].
export function planChangeLines(rows) {
  const lines = [];
  for (const r of rows) {
    if (r.updated <= 1) continue; // a device's first upload, not a change
    const o = r.old, n = r.now;
    if (!o && n) lines.push(`added ${what(n)} on ${day(n.date)}`);
    else if (o && !n) lines.push(`removed ${day(o.date)} ${what(o)}`);
    else if (o && n && !same(o, n)) {
      if (o.date !== n.date && what(o) === what(n)) lines.push(`moved ${day(o.date)} ${what(o)} → ${day(n.date)}`);
      else if (o.date !== n.date) lines.push(`changed ${day(o.date)} ${what(o)} → ${day(n.date)} ${what(n)}`);
      else if (what(o) === what(n)) lines.push(`changed the lifts in ${day(o.date)} ${what(o)}`);
      else lines.push(`changed ${day(o.date)} ${what(o)} → ${what(n)}`);
    }
  }
  return lines;
}

// One line for a group of changes: the change itself if there's one, else a count ("removed 6 planned sessions").
export function summarize(lines) {
  if (lines.length === 1) return lines[0];
  const verbs = new Set(lines.map(l => l.split(" ")[0])), n = lines.length;
  if (verbs.size === 1 && verbs.has("added")) return `added ${n} sessions`;
  if (verbs.size === 1 && verbs.has("removed")) return `removed ${n} planned sessions`;
  if (verbs.size === 1 && verbs.has("moved")) return `moved ${n} planned sessions`;
  return `changed ${n} planned sessions`;
}
const GROUP_MS = 30 * 60e3; // changes by the same person within 30 minutes share one line

// Saves plan-change lines into the athlete's conversation and, for athletes' changes, tells the coach
// (one notification per athlete per hour at most, if the coach wants them).
export async function recordPlanChanges(env, athlete, by, lines, ctx, origin) {
  if (!lines.length) return;
  const at = Date.now();
  // Join the previous line if it's the same person's changes, recent, with nothing said in between.
  const prev = await env.DB.prepare(`SELECT id, by, kind, text, about, at FROM messages WHERE athlete = ?1 ORDER BY at DESC LIMIT 1`).bind(athlete).first();
  if (prev && prev.kind === "change" && prev.by === by && at - prev.at < GROUP_MS) {
    let old = [prev.text]; try { const a = prev.about && JSON.parse(prev.about); if (a && Array.isArray(a.lines)) old = a.lines; } catch {}
    const all = old.concat(lines).slice(-200);
    await env.DB.prepare(`UPDATE messages SET text = ?2, about = ?3, at = ?4 WHERE id = ?1`)
      .bind(prev.id, summarize(all), JSON.stringify({ lines: all }), at).run();
  } else {
    await env.DB.prepare(`INSERT INTO messages (id, athlete, by, kind, text, about, at) VALUES (?1, ?2, ?3, 'change', ?4, ?5, ?6)`)
      .bind(crypto.randomUUID(), athlete, by, summarize(lines), JSON.stringify({ lines }), at).run();
  }
  if (by !== "athlete" || !env.COACH_EMAIL) return;
  const coach = env.COACH_EMAIL.trim().toLowerCase();
  const prefs = await getPrefs(env, coach);
  if (!prefs.chg) return;
  const key = "chgpush:" + athlete;
  const last = await env.DB.prepare(`SELECT v FROM kv WHERE k = ?1`).bind(key).first();
  if (last && at - Number(last.v) < 3600e3) return;
  await env.DB.prepare(`INSERT INTO kv (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v`).bind(key, String(at)).run();
  const p = await env.DB.prepare(`SELECT name FROM people WHERE email = ?1`).bind(athlete).first();
  const name = p ? p.name : "An athlete";
  const job = notify(env, coach, { title: `${name} changed planned sessions`, body: summarize(lines), url: "/#inbox" }, origin);
  ctx && ctx.waitUntil ? ctx.waitUntil(job) : await job;
}

// "finished setting up" (tells the coach) or "updated their setup answers" (once per 30 minutes).
export async function onboardEvent(env, athlete, what, ob, ctx, origin) {
  const at = Date.now(), text = what === "finished" ? "finished setting up" : "updated their setup answers";
  const prev = await env.DB.prepare(`SELECT id, kind, text, at FROM messages WHERE athlete = ?1 ORDER BY at DESC LIMIT 1`).bind(athlete).first();
  if (prev && prev.kind === "event" && prev.text === text && at - prev.at < GROUP_MS) {
    await env.DB.prepare(`UPDATE messages SET at = ?2 WHERE id = ?1`).bind(prev.id, at).run();
    return;
  }
  await env.DB.prepare(`INSERT INTO messages (id, athlete, by, kind, text, about, at) VALUES (?1, ?2, 'athlete', 'event', ?3, NULL, ?4)`)
    .bind(crypto.randomUUID(), athlete, text, at).run();
  if (what !== "finished" || !env.COACH_EMAIL) return;
  const coach = env.COACH_EMAIL.trim().toLowerCase();
  if (!(await getPrefs(env, coach)).msg) return;
  const p = await env.DB.prepare(`SELECT name FROM people WHERE email = ?1`).bind(athlete).first();
  const a = (ob && ob.a) || {};
  const wants = [a.run && "Running", a.str && "Strength"].filter(Boolean).join(" + ");
  const job = notify(env, coach, { title: `${p ? p.name : "An athlete"} finished setting up`, body: (wants ? wants + " · " : "") + "ready for a first plan", url: "/#inbox" }, origin);
  ctx && ctx.waitUntil ? ctx.waitUntil(job) : await job;
}

export async function getPrefs(env, user) {
  const r = await env.DB.prepare(`SELECT v FROM kv WHERE k = ?1`).bind("prefs:" + user).first();
  let p = {}; try { p = r ? JSON.parse(r.v) : {}; } catch {}
  return { msg: p.msg !== false, chg: p.chg !== false };
}
export async function setPrefs(env, user, b) {
  const p = { msg: b.msg !== false, chg: b.chg !== false };
  await env.DB.prepare(`INSERT INTO kv (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v`).bind("prefs:" + user, JSON.stringify(p)).run();
  return p;
}

export async function thread(db, athlete) {
  const { results } = await db.prepare(
    `SELECT id, by, kind, text, about, at FROM messages WHERE athlete = ?1 ORDER BY at DESC LIMIT 300`).bind(athlete).all();
  const reads = await db.prepare(`SELECT who, at FROM reads WHERE athlete = ?1`).bind(athlete).all();
  const r = Object.fromEntries(reads.results.map(x => [x.who, x.at]));
  return { msgs: results.reverse().map(m => ({ ...m, about: m.about ? JSON.parse(m.about) : null })), coachRead: r.coach || 0, athleteRead: r.athlete || 0 };
}

export async function markRead(db, athlete, who) {
  await db.prepare(`INSERT INTO reads (athlete, who, at) VALUES (?1, ?2, ?3) ON CONFLICT(athlete, who) DO UPDATE SET at = excluded.at`)
    .bind(athlete, who, Date.now()).run();
}

function cleanAbout(a) {
  if (!a || typeof a !== "object") return null;
  const date = typeof a.date === "string" && /^\d{4}-\d\d-\d\d$/.test(a.date) ? a.date : null;
  const label = typeof a.label === "string" ? a.label.replace(/[\u0000-\u001f]/g, "").slice(0, 80) : "";
  return date && label ? { date, label } : null;
}

// Adds a message and notifies the other side.
export async function send(env, athlete, by, body, ctx, origin, names) {
  const text = typeof body.text === "string" ? body.text.replace(/\r/g, "").trim().slice(0, MAX_MSG) : "";
  if (!text) return { error: "empty" };
  const about = by === "athlete" ? cleanAbout(body.about) : null;
  const m = { id: crypto.randomUUID(), by, kind: "msg", text, about, at: Date.now() };
  await env.DB.prepare(`INSERT INTO messages (id, athlete, by, kind, text, about, at) VALUES (?1, ?2, ?3, 'msg', ?4, ?5, ?6)`)
    .bind(m.id, athlete, by, text, about ? JSON.stringify(about) : null, m.at).run();
  await markRead(env.DB, athlete, by); // your own message counts as read up to now
  const first = text.split("\n")[0];
  let job = null;
  if (by === "athlete" && env.COACH_EMAIL) {
    const coach = env.COACH_EMAIL.trim().toLowerCase();
    if ((await getPrefs(env, coach)).msg) job = notify(env, coach, { title: names.athlete, body: (about ? "📅 " : "") + first, url: "/#inbox" }, origin);
  } else if (by === "coach") {
    job = notify(env, athlete, { title: "Coach Sam", body: first, url: "/#msg" }, origin);
  }
  if (job) ctx && ctx.waitUntil ? ctx.waitUntil(job) : await job;
  return { ok: true, msg: m };
}

// The coach's inbox: one row per athlete with their newest message or change and an unread count.
export async function inbox(db) {
  const { results } = await db.prepare(`
    SELECT p.email, p.name, p.alias,
      (SELECT json_object('by', m.by, 'kind', m.kind, 'text', m.text, 'about', m.about, 'at', m.at)
         FROM messages m WHERE m.athlete = p.email ORDER BY m.at DESC LIMIT 1) AS last,
      (SELECT json_object('by', m.by, 'kind', m.kind, 'text', m.text, 'about', m.about, 'at', m.at)
         FROM messages m WHERE m.athlete = p.email AND m.kind = 'msg' ORDER BY m.at DESC LIMIT 1) AS lastMsg,
      (SELECT COUNT(*) FROM messages m WHERE m.athlete = p.email AND m.by = 'athlete'
         AND m.at > COALESCE((SELECT at FROM reads r WHERE r.athlete = p.email AND r.who = 'coach'), 0)) AS unread,
      COALESCE((SELECT at FROM reads r WHERE r.athlete = p.email AND r.who = 'coach'), 0) AS coachRead
    FROM people p WHERE p.removed = 0 AND p.agreed IS NOT NULL`).all();
  const parse = x => { const m = x ? JSON.parse(x) : null; if (m && m.about) m.about = JSON.parse(m.about); return m; };
  return results.map(r => ({ email: r.email, name: r.name, alias: r.alias, last: parse(r.last), lastMsg: parse(r.lastMsg), unread: r.unread, coachRead: r.coachRead }))
    .sort((a, b) => ((b.last && b.last.at) || 0) - ((a.last && a.last.at) || 0));
}
