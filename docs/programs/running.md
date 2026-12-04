# Program: Running (as run in this app)

The source of truth for how the app plans running. Code: `app/index.html` (`fillPlan`, `longRunDow`,
`programGap`). Every logged run counts toward this program; walks, rucks and cycles don't.

## Weekly volume (Plan → Fill my week)
- The **base week** is the week before the one being filled (logged runs, plus still-planned runs for
  days not yet past). It sets both the mileage and the shape of the new week. If that week has no
  runs, the most recent week with runs is used.
- Each week the athlete/coach picks, in this order:
  - **Decrease**: −20% of the base week.
  - **Maintain**: same volume and the same runs by weekday.
  - **Increase**: +15% if the base week was under 20 mi, +10% if it was 20 mi or more.
- At 20 mi or more, Increase offers **More miles** or **Faster**. Faster keeps the volume and makes one
  run a speed workout ~10% harder than the last one of the same kind (Tempo/Intervals/Hills):
  ~10% more distance at speed effort, because runs don't record time yet.
- Miles already logged or planned that week count toward the target; the rest is spread over empty
  days in proportion to the base week's runs on those weekdays (0.5 mi steps, min 1 mi). Races in the
  base week are planned as Easy runs.

## Long run and speed
- Long-run day: the weekday of the week's longest run, most common over the last 4 weeks (this week
  included, with planned runs); tie → the most recent. Default Saturday.
- No speed workout on the long-run day or the day before it.

## Coming back after a break
Gap since the last run: under 2 weeks no change; 2–6 weeks −10%; 6 weeks–3 months −20%; 3+ months −30%
(editable in Settings; adjustable each time in Fill my week). The base week becomes the last week with
runs, scaled by the %; the long-run day comes from that week.

## Run types
Run: Easy, Long, Tempo, Intervals, Hills, Race. Logged with type, distance, notes (no time yet).

## What the athlete needs to tell us at the start
Current weekly miles and usual long-run day (not built: new-athlete setup).

## Not decided yet
- Time/pace on runs (would let "Faster" progress pace, and match future device imports).
- Race goals and race-specific plans.
