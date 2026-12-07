# Architecture and data

How the app is built, where data lives, and how devices sync.

## How it's built (stage 1)
- Hosting: a Cloudflare Worker named `fitness-app`, deployed
  automatically from `main` on GitHub. It serves `app/` and runs `worker/index.js` for `/api/*`.
- `worker/index.js`: the server piece. Saves/loads data in a Cloudflare D1 database (binding
  `DB`, table `records`: user, kind entry|plan|meta, id, data JSON, updated, deleted, seq).
  Who you are comes from Cloudflare Access (email one-time-code login in front of the whole
  site); every /api request's Access token is verified (team domain + AUD in `wrangler.jsonc`
  vars). Fails closed: no valid token, no data. `DEV_USER` works only on localhost for testing.
- Local testing: `wrangler dev -c wrangler.local.jsonc` (git-ignored) with a local database.
- `app/` is the whole app and the only folder that gets hosted:
  - `index.html`: layout, styling and JavaScript in one file. No libraries; charts are
    hand-drawn SVG.
  - `manifest.webmanifest`, `sw.js`, `icons/`: what makes it installable and work offline.
- Each device keeps a working copy in the browser's `localStorage`, under the same keys the
  artifact used as its fallback: `tlc_entries_v1`, `tlc_plans_v1`, `tlc_ctx_v1`.
  `tlc_lastbackup_v1` holds the date of the last backup download. `tlc_settings_v1` holds
  settings (programs, restart percentages, restart overrides, backup reminder);
  `tlc_fill_v1` remembers the Fill my week choices. `tlc_blocks_v1` holds the saved running months.
  Settings also hold `run: {goal, days:[0–6, Mon=0], long}` (Running goal, run days, long-run day).
- Backup file: `training-backup-YYYY-MM-DD.json` =
  `{app:"training-log-coach", format:1, exportedAt, counts, ctx, settings, blocks, entries, plans}`.
  Settings → Backup & data → Restore loads one (replaces everything on the device after confirming).
- `tlc_sync_v1`: sync state (cursor, queued changes, user email).
- No Coach tab and no "Plan with Claude" (removed; the old code is in git history and in
  `original/`). The athlete profile text is kept in Settings.
- `original/` is the artifact version, for reference only. Not hosted.

## Record shapes
- Strength: `{id, type:"lift", date, ts, program, items:[item], feel, notes}` (older sessions may also
  have `bw`, `sleep`, `rpe`; the form no longer asks for them, and editing keeps saved values)
  (`program`: "ss" = Starting Strength, "" = logged while not enrolled; missing = older entry, counts as "ss").
  item (current): `{name, weight, sets, reps, plannedSets, setReps:[reps per set], blocks?:[{weight, sets, reps,
  setReps}], done, repsDone}`. weight/reps/setReps = the planned (first) block; `plannedSets` = sets as
  planned (sets moved to a "Change weight" block don't lower it); `done`/`repsDone` are still written
  so older views keep working. Older items have only `{name, weight, sets, reps, repsDone, done}` and are
  converted when shown (`blocksOf()`), never rewritten.
- Cardio: `{id, type:"run"|"walk"|"ruck"|"cycle", date, ts, kind, dist, sec, pack, watts, feel, notes}`
  (older runs may also have `hr`, `rpe`, `elev`).
- Planned: `{id, date, act, workout:"A"|"B"|"", kind, dist, sec, notes, done, entryId, order}`; planned lifts
  also have `program:"ss"` and `ss:"inc"|"hold"|"dec"` (the week's strength choice, applied when logged).
  Runs saved by Plan a month also have `block` (the month's id).
- Running month (block): `{id, start (a Monday), goal, days, long, savedAt, runs:[{planId, date, kind, dist,
  notes}] (as first saved, never changed), log:[{at, by:"coach"|"athlete", what:"moved"|"edited"|"removed"|
  "added"|"days", text}]}`. Synced as `meta` records with id `block:<id>`. Planned vs done compares
  `runs` with the current plans and logged runs; "missed" is worked out, not logged.

## Sync between devices
- Every change is queued and sent to /api/sync (about a second later, on open, when back
  online, when the app comes to the front, and every minute). The reply brings everything
  changed elsewhere. Works offline; queued changes go up later.
- Each session, plan, running month, the profile text and settings sync separately; if the same one is edited
  on two devices before syncing, the newer edit wins. Deletes sync too.
- First sync on a device offers everything it has but anything already online wins; an empty
  device just downloads. Restore from file replaces everything and syncs it to other devices.
- Settings → Sync shows status (synced as <email>, offline with N waiting, signed out → Sign
  in again, not set up). "Clear this device" removes the local copy only (re-downloads).
- With sync working, the weekly backup banner is hidden; download backup stays as an extra copy.
- `tlc_fill_v1` (Fill my week choices) and the last-backup date stay per device.
