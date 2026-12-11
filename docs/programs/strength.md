# Strength (bespoke, coach-written) — design, not built

Decided with the owner Dec 10, 2026. Most athletes won't do Starting Strength: they get a strength program
written for them (the lifts they enjoy and what helps them most). Starting Strength stays a ready-made
program the coach can assign, and the owner keeps using it, unchanged (`starting-strength.md`).

## Who it's for
Any athlete who picks **Strength** in onboarding. Their onboarding answers (experience, what they do now,
gym/home/none, home equipment, styles they enjoy and avoid, main goal, bodyweight benchmarks, lifts they
know) are what the coach writes the program from.

## How the coach writes it
- **4-week blocks, the same rhythm as running months**: "here are your workouts on these days for the next
  month". One planning session per athlete per month covers running and strength.
- The coach prescribes **exercises, sets and reps**, usually **not the weight**. Advice like "pick a weight
  and add a little each week" goes in a note or a message.
- In step 5, Claude drafts the block from the onboarding answers; the coach edits and approves it.

## What the athlete logs
- The **weight** (and reps done) for every set, even though the coach didn't prescribe one. That's what lets
  the app suggest the next workout, draws the Progress charts, and lets the coach watch and adjust.
- How hard it felt: optional.
- **Classes** (HIIT, CrossFit, bootcamp): one session with time, how hard and notes. A HIIT workout the coach
  writes: a list of exercises with time or reps, ticked done, with notes.

## Next workout
- Default: the app shows what they lifted last time for each exercise and suggests the next weight from it.
  The exact default suggestion is not decided yet.
- A specific progression rule (e.g. "add 5 lb when all reps are done", "work up 8–12 reps, then add weight")
  is written into the code only for a program where the coach and athlete decide on it.

## Exercises
- Today's list is only the Starting Strength lifts (plus accessories). Dumbbell, machine, kettlebell and
  asks athletes what they prefer.

## Not decided yet
- The default next-weight suggestion.
- The workout builder for a whole block, and how exercises are added to the list. A single planned
  session can already be edited lift by lift (Dec 11; docs/app/plan.md → Editing a planned lift).
- When this is built relative to step 4 (plan changes sent with a reply); onboarding (step 3b) comes first.
