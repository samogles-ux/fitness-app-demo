# Demo mode and the athlete view

## Demo mode = the athlete view (built)
- Settings → **▶ Demo** (next to Done) copies your sessions, plans, notes, profile, settings and
  Fill/plan-view choices to separate `tlc_demo_*` keys, sets `tlc_demo_v1`, and reloads (~½ s).
  A fresh copy every time. Striped "DEMO · athlete view · changes aren't saved · Exit" banner on
  every screen; a refresh stays in demo; **Exit** deletes every `tlc_demo_*` key and reloads.
- In demo: sync is off (nothing reaches the server or your real keys); Settings → Sync says so.
  Everything else works for real on the copy (log, delete, edit, reset lifts…).
- Demo is the athlete view (`ATHLETE` flag). Since Dec 9, 2026 athletes' own accounts use the same view
  (see `coach.md`), except: no ▶ Demo button, programs set by the coach. Messages are real (see `messages.md`).
  - Tabs: Log · **Schedule** (the Training tab renamed) · Progress. Schedule = calendar / one-week list,
    tap a session to log, edit, move or delete it, + Add, but **no coach tools** (Plan a month, Fill my week,
    Planned vs done).
  - Athletes have full control: change distances, sets, reps, weights, reset lifts. Plans they add
    are tagged "added by you", plans they edit "changed by you" (`plan.by` = "added"|"changed");
    the coach view shows "… by athlete". The original values aren't kept (owner: the tag is enough).
  - Settings: Programs shows only programs they're enrolled in, guide only, no on/off (the coach
    decides enrolment); Athlete profile; **Privacy** note ("Coach Sam can see everything you log
    here…"); Sync; About. No "Coming back after a break" and no Backup & data.
  - Header chat icon with unread count → **Messages with Coach Sam**: one ongoing conversation,
    grouped by day; athlete on the right (orange), coach on the left, plan updates as a centred
    line. In demo it starts with a sample conversation (only the newest coach message unread) and
    sending adds messages on the phone only. Signed-in athletes have the real conversation (`messages.md`).
  - No separate "note for coach": all notes are visible to the coach (covered by the privacy note).
- Running (Dec 6, 2026): no Plan a month and no Planned vs done (coach tools). The schedule shows
  "Half marathon · Building base" and "Lighter week". Athletes can change their goal and run days in
  the Running guide (until onboarding); the change is logged for the coach.
- Stage B follow-ups: athlete changes to planned runs and run days now go in each month's change log,
  athlete edits"). No automatic re-planning. Summaries from Claude (e.g. a "summarize athlete" skill)
  once athlete data is connected.
  Later (after stage C): form-check photos/videos in messages; links from program guides to
  articles and YouTube form videos.
