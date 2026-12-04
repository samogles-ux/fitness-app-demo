# Program: Starting Strength (as run in this app)

The source of truth for how the app runs Starting Strength. Based on Rippetoe's novice linear
progression, with the owner's (Coach Sam's) additions: a Prep phase, chin-ups and dips with
bodyweight triggers, and a light squat day. Change this file first, then the code
(`app/index.html`: `SS_PHASES`, `phaseReady`, `nextFor`, `inc`, `isLightDay`).

## Phases

Phases only move forward and in order (chin-ups always come before dips). If a lift later drops
below a trigger (e.g. after a reset), the athlete stays in their current phase.
Bodyweight comes from Settings → Athlete profile (the athlete updates it any time).

| Phase | Starts when | Workout A | Workout B |
|---|---|---|---|
| Prep | Program start | Squat 3×5 · Press 3×5 · Deadlift 1×5 | Squat 3×5 · Bench 3×5 · Deadlift 1×5 |
| 1 | 6 Starting Strength workouts done (~2 weeks) | Squat · Press · Deadlift | Squat · Bench · **Power Clean 5×3** |
| 2 | Best completed Deadlift > bodyweight | + **Chin-ups** | (same) |
| 3 | Best completed Bench ≥ 70% of bodyweight | (same) | + **Dips** |
| 4 | Best completed Squat ≥ bodyweight | (same) | (same) + **light squat day** |

- Workouts alternate A, B, A / B, A, B; 3 per week, never two days in a row.
- Phase 4 light squat day: the 2nd Starting Strength workout of each Mon–Sun week (whichever
  letter it is) uses 80% of the heavy squat target, same 3×5, rounded to a loadable weight. It never
  counts as a hit or a miss: the squat progresses only on heavy days.
- An athlete with existing history is placed from their history the first time (e.g. the owner,

### Why these triggers (decided Dec 4, 2026)
- No published standard exists for when to add dips; sources judge readiness by ability (a few clean
  push-ups, control at the bottom). Benching bodyweight is too late for most novices; 70% of
  bodyweight is where the owner started dips and signals real pressing strength.
- Athletes who can't do bodyweight chin-ups/dips use an assisted or easier variation, logged with
  "Other". The max-effort progression also works for low rep counts.

## Progression

Barbell lifts, after a session where every planned set hit its reps:
- Squat +5, Deadlift +5, Power Clean +5 (every session).
- Bench +5 until 185, then +2.5. Press +5 until 115, then +2.5. Barbell Curl / Upright Row +2.5.
- The +2.5 steps only apply when the athlete has 1.25 lb plates (Settings → Equipment).
  Without them every jump is +5 (2 × the smallest plate).
- Missed reps: repeat the weight. 3 misses in a row at the same weight: reset −10% (the program's
  standard reset; athletes can also reset by hand from Progress, adjustable).

Chin-ups and dips:
1. Bodyweight: 3 sets, as many reps as possible. The form starts each set at 10 (the goal) and the
   athlete taps down to what they did (or holds to type more).
2. Once all 3 sets reach 10: weighted, 3×8, starting at +5 lb.
3. +5 lb after every session with all 3×8; otherwise repeat the weight.

## Coming back after a break
Under 2 weeks no change; 2–6 weeks −10%; 6 weeks–3 months −20%; 3+ months −30% (barbell lifts;
editable). Chin-ups/dips keep their last weight. Then normal progression.

## Not decided yet
- Starting weights for a brand-new athlete (no history → no target): part of new-athlete setup.
- Whether the coach can set or hold an athlete's phase by hand (stage B).

## Notes carried over from the app notes

### Progression (lb)
- Squat +5 after every session with all reps hit.
- Deadlift +5 after every session with all reps hit (standard Starting Strength; the owner dropped
  the earlier once-a-week rule on Dec 3, 2026).
- Bench +5 until 185, then +2.5. Press +5 until 115, then +2.5. Power Clean +5.
- Barbell Curl and Upright Row +2.5.
- The +2.5 steps only apply when the athlete has 1.25 lb plates (Settings → Equipment). Without them
  every increment is at least 2 × the smallest plate (+5 with 2.5s), so Press 115 → 120, Bench
  185 → 190, Curl/Upright Row +5 (`loadStep()`); Reset/restart rounding uses the same step.
- Missed reps: repeat. 3 misses in a row at the same weight: reset ~10%.
- No separate stall warning; the Repeat/Reset message is enough.

### Workouts and phases
- Phases: Prep (Deadlift both days) → 1 (+ Power Clean, after 6 workouts) → 2 (+ Chin-ups, Deadlift >
  bodyweight) → 3 (+ Dips on B, Bench ≥ 70% bodyweight) → 4 (light squat 80% on the 2nd workout of
  each week, Squat ≥ bodyweight). Saved in `settings.ssPhase {phase, since}`; only moves forward.
- Bodyweight: Settings → Athlete profile (`settings.bw`, `bwOn`), editable any time.
- Chin-ups/dips: 3 × max at bodyweight (bubbles start at 10) until 3×10, then 3×8 weighted, +5 lb.
- Power Clean 5×3, Deadlift 1×5, others 3×5. Light squat items are saved with `light: true`.
- Exercise list: Squat, Bench Press, Press, Deadlift, Power Clean, Chin-up, Barbell Row, Dip,
  Barbell Curl, Upright Row, plus "Other" (free text).
