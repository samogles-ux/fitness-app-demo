# Training tab (was Plan)

## Schedule
- Calendar / one-week List of everything planned and logged; see `tabs.md` → Training. Coach tools below
  it are collapsed until tapped. Drafts (Fill my week, Plan a month) always preview before changing anything.

## Plan a month (running, coach tool; built Dec 6, 2026)
Rules: `docs/programs/running.md`. Collapsed card under the schedule on Training; hidden in the athlete view and when
Running is off. Needs goal, run days and long-run day (Settings → Programs → Running; a button opens it).
- Setup: Starts (a Monday; default the next Monday, or the Monday after the last saved month; ‹ › by
  week), shape (3 building + 1 lighter), goal and range, phase, run days, **Starting from** (weekly miles
  from the week before the start, logged + planned; after a break the last running week scaled by the
  restart %; editable), **Grow each building week by** (default 10%, 0–20% in 5s; at least +1 mi),
  **Speed workout** on the medium-long run: None / Tempo / Intervals / Hills (only weeks of 20+ mi).
- Draft (a preview): 4 weeks as a grid. Shape: easy runs, the medium-long run (2nd run of the week),
  the long run (weights 1 : 1.5 : 2, whole miles; extra miles go a mile at a time to the shortest easy
  run, never past the medium-long). Speed workouts: "2 easy · 3 tempo · 2 easy" (1 mi warm-up/cool-down
  under 6 mi). Lighter week = −20% of week 3: easy runs stay, the miles come off the two longer runs.
- Runs already planned (not done) in those weeks: **Keep** (default; the draft fills around them, shown
  dashed) or **Replace**. Logged runs in those weeks show as logged.
- Tap a run to change type, miles or the note, or remove it; tap an empty day to add a run. Warnings
  (never blocking): single-run guard, speed workout in a week under 20 mi, fewer runs than the goal needs.
- **Save month** adds the runs to the plan (tagged with the month) and keeps a copy as first saved.

## Planned vs done (running, coach; built)
Collapsed card at the bottom of Training (not in the athlete view), one month at a time (‹ ›; default the month
containing today). Week rows: planned (as first saved) vs done (all logged runs that week); a % once a
week is over. Tap a week: each planned run → Done (miles · pace), moved (new day), Missed, Removed or
Upcoming, plus runs that weren't planned. Summary: miles, runs done, average feel. **Changes since saved**:
moved / edited / removed / added runs and run-day changes (who and when), plus missed runs.
In stage B this is what the coach view, notifications and the Claude connector read.

## Editing a planned lift (built Dec 11, 2026; mockup approved)
- The Add/Edit planned session sheet, for Strength: **Start from** Workout A / Workout B / Blank (refills the
  list), then one row per exercise: lift (from the app's list), sets × reps, target weight, ↑ to move up, ✕ to
  remove, **+ Add exercise**.
- Weights come filled in with the app's suggestion as normal numbers (owner: grey looked locked). Untouched
  ones say "Suggested · keeps up with progress" and follow progress until the day; changed ones say
  **Your weight** and stay fixed for that session; "Use suggested (n)" puts the app's number back. Typing the
  suggested number itself counts as suggested. Bodyweight lifts: blank = BW; a number = added weight.
- Only that session changes. Data: `p.workout` = the template it started from ("" = blank); `p.items` =
  `[{n, s, r, w}]` saved only when the list differs from the template (`w` "" = suggested). Sessions without
  `items` (older plans, Fill my week) use the Workout A/B template.
- The schedule shows "Squat 3×5 220 · Bench 3×5 165 · …" and an **edited** tag; the session details, Up next,
  Progress → Next planned and the Log screen (Log it) all use the planned list. Light squat days still apply
  to a suggested squat weight, not a fixed one.
- A change to the lifts shows in Messages as "changed the lifts in Wed Dec 16 Workout B".

## Fill my week (strength only since Dec 6, 2026)
- Running moved to Plan a month; Fill my week now suggests lifts only and is hidden when Starting
  Strength is off (and in the athlete view).
- Opens with no week selected and only the week buttons showing; picking This week / Next
  week reveals the Starting Strength section and Suggest (tap the selected week again to close it).
  The week choice isn't remembered; the strength choice is.
- Training tab: drafts the empty days of this week or next week; always a preview, and it only
  adds to empty days (never replaces planned sessions).
- Starting Strength choice: **Decrease** (~10% lighter than last session, rounded),
  **Maintain** (same weights as last session), **Increase** (normal progression rules). Saved
  on each planned lift and applied when it's logged; the preview shows expected weights
  (Increase assumes all reps hit). Chin-ups keep their added weight.
- Lifting: Starting Strength, always 3 per week, never 2 days in a row (checks next to the
  week's edges too), prefers the weekdays you've lifted on lately, continues the A/B rotation.
- Walks, rucks and cycles aren't suggested; add them by hand.

## Schedule labels (athlete and coach)
- Above the schedule: goal and phase, e.g. "Half marathon · Building base".
- The 4th week of a saved month shows **Lighter week** in its header.
