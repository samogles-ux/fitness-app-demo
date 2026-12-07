# Program: Running

The source of truth for how the app plans running. Code: `app/index.html` (running section:
`GOALS`, `pamBuild`, `renderPam`, `renderPvd`, `trackPlanChange`). Every logged run counts toward this
program; walks, rucks and cycles don't. How the screens work: `docs/app/plan.md`, `docs/app/settings.md`.

**Status:** redesigned Dec 6, 2026 around **coach-planned months**, replacing the automatic
week-by-week rules (Fill my week now plans strength only). Part 1 is built except where marked
*(later)*; part 2 is what's left.

---------------------------------------------------------------------------------------------------
# Part 1 — The program (built Dec 6, 2026)

## The idea
Anyone from a non-runner to a marathoner. It follows the classic structure most proven programs
share (Lydiard, Daniels, Pfitzinger, Hansons, 80/20), simplified: **build a base** (add miles, nearly
all easy) → **build speed** (miles high enough for the goal: stop adding miles, add harder workouts)
→ **taper for a race** (optional). Most running stays easy (~80% easy / 20% hard): the most
consistent finding in endurance research.

## The coach plans by the month
- The coach plans **4 weeks at a time: 3 build weeks, then 1 cutback week.** The whole month is on the
  athlete's calendar so they can see what's coming. The coach comes back once a month to plan the next
  block, and checks in during the month on progress and how the athlete feels.
- The first month is planned right after onboarding, from the athlete's answers (goal, run days,
  current miles). Someone already running 10–15 mi/week starts much higher than someone starting at 0.
- How much each week grows is the **coach's call per athlete**, not a fixed app rule. (Replaces the
  earlier "+10% / +15% Feeling good" weekly buttons.) Rule of thumb: about 10% a week.
- Why: the owner coaches this way; one planning session a month is manageable for a coach with many
  athletes, and athletes like seeing the month ahead.

## Shape of a week (coach's default, adjusted per athlete)
- Easy runs similar in length; the **2nd run of the week is a medium-long run**; the long run is the
  longest. Example, 4 days: 5 · 8 · 5 · 10 mi (not 6 · 6 · 6 · 10).
- **Cutback week:** the easy runs stay the same; the miles come off the **two longer runs** (medium
  and long). Example: 5 · 8 · 5 · 12 → cutback 5 · 6 · 5 · 8.
- Planned runs are in **whole miles**. Logged runs always keep the real distance run.

## Goal distance and the mileage range
The athlete picks a goal; it sets the weekly miles the program builds toward.

| Goal | Weekly miles to build to | Run days offered |
|---|---|---|
| Start Running | (run/walk, by time) | 3 or 4 |
| General fitness | 20–25 | 4 or 5 |
| 5K | 20–25 | 4 or 5 |
| 10K | 25–30 | 4 or 5 |
| Half marathon | 30–40 | 4, 5 or 6 |
| Marathon | 35–50 | 5 or 6 |

Mileage: the owner's experience (5K runners need ~20–25 mi) and typical recreational plans; more miles
than the goal needs adds injury risk with little benefit. Run days: **4, 5 or 6** (not 3: too few for
a runner past the beginning; not 7: no rest day); **3 only for Start Running**. Which days each goal
offers is a proposal (owner to confirm).

## Run days and long-run day
The athlete picks which weekdays they run and which one is the long run. The other days are rest days
from running.

## Speed work
- No speed workouts under **20 mi/week** (owner's rule: hard workouts without enough volume are an
  injury risk).
- The speed workout goes on the **medium-long run** (the 2nd run of the week): a mile or two easy to
  warm up, the workout, a mile or two easy to cool down, so it ends up medium length anyway. The runs
  around it are **easy and short**.
- Logged as **one run** (type Tempo/Intervals/Hills, total distance incl. warm-up and cool-down); the
  plan's note spells out the workout (e.g. "2 mi easy · 4×800 m hard · 2 mi easy"). Why: keeps
  planned vs done one-to-one.

## Phases
Start Running → Build Base → Build Speed → Race Taper.
- **Start Running**: can't yet run ~20–30 min without stopping. Run/walk, 3–4 days, until 30 min
  continuous. Its own run/walk plan comes later; for now the coach drafts easy runs by miles.
- **Build Base**: from the starting point up to the bottom of the goal's range; nearly all easy.
- **Build Speed**: miles within the goal's range; miles stop growing, workouts get harder.
- **Race Taper**: needs a race date; miles drop over the last 1–3 weeks.

## Training week
Monday to Sunday (as the app already does). A first block that starts mid-week starts the next Monday.

## Time and pace on runs
Optional time box when logging a run (e.g. 42:30 or 1:05:10); the app shows the pace (min/mi) from
time and distance. Distance alone still works.

## What the app does NOT do (coach handles it)
- How the athlete feels: the existing optional 1–5 "How did you feel?" on every session plus notes; the
  coach reviews mid-month or weekly. Pain or problems: the athlete messages the coach.
- Missed runs: nothing moves; the run shows as missed (e.g. in "last 3 days"). The athlete can move it
  themselves if they choose. No in-app instruction.
- End of a block: the athlete's calendar can go blank. A "next month not planned yet" reminder belongs
  in the coach view (stage B), not the athlete's view.
- One-off events (e.g. a holiday 10K): the coach edits around them by hand.
- Strength + running together: the two programs stay **separate** for now. (For most hybrid athletes
  the owner wouldn't use Starting Strength but 2–3 lighter full-body or calisthenics sessions, with 1–2
  heavy leg days for serious endurance athletes; to be designed with a strength onboarding.)

## Words the athlete sees
Plain words: "Lighter week" (not cutback), phase only as a label ("Building base"), no "single-run
guard" (coach-only warning). Phases have no screen of their own; the coach moves an athlete between
phases at the monthly planning.

## Changes by the athlete during the month
- If the athlete changes their run days, **the app does not re-plan anything**: it notifies the coach,
  who adjusts the plan. Same for moving, editing or skipping planned runs.
- The coach needs to see **what was planned vs what was done** for each athlete, and what the athlete
  changed, and be able to ask Claude "how did the runner compare to the plan?" (stage B: coach view,
  notifications, Claude connector).

## Single-run guard (research)
Research (Frandsen et al. 2025, BJSM, 5,200 runners): injury risk rose when one run was >10% longer
than the longest run of the past 30 days; weekly-mileage changes showed little link. In the app it's a
**warning to the coach** (never a block, never shown to the athlete) when a planned run is longer than
the longest run (logged or planned) in the 30 days before it **+10%, or +1 mile when that's more**
(whole miles: going from 8 to 9 mi is +12.5% but allowed). The draft keeps to it on its own.

## Coming back after a break
Same break lengths and restart % (Settings → Coming back after a break: under 2 weeks no change;
2–6 weeks −10%; 6 weeks–3 months −20%; 3+ months −30%). Plan a month's "Starting from" uses the last
running week scaled by that %, and the coach can change it; the new month starts over at week 1.

## What the athlete needs to tell us at the start (onboarding)
Order: 1. pick Running → 2. goal distance → 3. run days (choices narrowed by the goal) and long-run
day → 4. current weekly miles / longest recent run (or "starting from zero"). Later: race date.

---------------------------------------------------------------------------------------------------
# Part 2 — What's left

- **Stage B** (only when the owner says): onboarding questionnaire (the questions above, in that
  order, plus current weekly miles), coach notifications when an athlete changes run days or planned
  runs, coach view per athlete, Claude connector reading planned vs done and the change log.
- **Start Running** as its own plan (run/walk by time); for now the coach drafts easy runs by miles.
- **Race taper**: needs a race date; how long and how much per distance.

## Not decided yet
- Run days offered per goal (table above): proposed, owner to confirm with real athletes.
- When higher-mileage athletes get a second weekly speed workout.
- Run types beyond today's (e.g. strides, progression runs).

## Run types
Run: Easy, Long, Tempo, Intervals, Hills, Race. Logged with type, distance, optional time (with pace),
notes and feel. The medium-long run is planned as "Easy" with the note "Medium-long run".
