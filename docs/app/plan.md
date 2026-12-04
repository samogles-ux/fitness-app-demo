# Plan

## Plan
- List view by default, Calendar optional. Completed hidden with "Show last 3 days". Claude's draft plan always previews
  before replacing anything.

## Fill my week (rule-based recommendations)
- Opens with no week selected and only the week buttons showing; picking This week / Next
  week reveals the program sections and Suggest (tap the selected week again to close it).
  The week choice isn't remembered; the running/strength choices are.
- Plan tab: drafts the empty days of this week or next week; always a preview, and it only
  adds to empty days (never replaces planned sessions). "Up next" points to it when days are empty.
- Base week = the week before the one being filled (logged runs, plus still-planned runs for
  days not yet past). It sets both the mileage and the shape of the week.
- Running choice, buttons in this order: **Decrease** (−20%), **Maintain** (same volume and
  same runs by weekday), **Increase** (+15% of the base week if it was under 20 mi, +10% if
  it was 20 mi or more).
- If the base week is 20 mi or more, Increase offers **More miles** or **Faster**. Faster keeps
  the volume and makes one run a speed workout ~10% harder than the last one (same kind;
  ~10% more distance at speed effort, since runs don't record time).
- Miles already logged or planned that week count toward the target; the rest is spread over
  empty days in proportion to the base week's runs on those weekdays (0.5 mi steps, min 1 mi).
- Long-run day is detected from history (weekday of the longest run over the last 4 weeks).
- No speed workout on the long-run day or the day before it.
- Starts with "You're enrolled in …" and has one section per enrolled program.
- Starting Strength choice, same order: **Decrease** (~10% lighter than last session, rounded),
  **Maintain** (same weights as last session), **Increase** (normal progression rules). Saved
  on each planned lift and applied when it's logged; the preview shows expected weights
  (Increase assumes all reps hit). Chin-ups keep their added weight.
- Lifting: Starting Strength, always 3 per week, never 2 days in a row (checks next to the
  week's edges too), prefers the weekdays you've lifted on lately, continues the A/B rotation.
- Walks, rucks and cycles aren't suggested; add them by hand.
