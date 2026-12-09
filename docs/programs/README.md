# Programs

A program is a set of rules the app follows for an athlete: which workouts or sessions to suggest,
how they progress, and when the program changes phase. Athletes are enrolled in programs (today
Running and Starting Strength; in stage B the coach decides enrolment). Each program has one file here,
and that file is the source of truth: change the file first, then the app code.

| Program | File | Status |
|---|---|---|
| Starting Strength (with Prep phase, chin-ups, dips, light squat day) | `starting-strength.md` | Built |
| Running (goal distance, run days, coach-planned months, lighter 4th week, speed) | `running.md` | Built |
| Strength, bespoke (coach writes sets × reps in 4-week blocks; athlete logs weights) | `strength.md` | Designed, not built |

## Designing or changing a program (a "program chat")

Start a new chat and say what you want, e.g. "Let's design a triathlon program" or "Change the
Starting Strength dip trigger". In that chat:
1. Read this file and the program's file (and `docs/app/tabs.md` for how the app shows things).
2. Discuss and decide. Write the decisions into the program file as you go, including **why**.
3. Mark anything undecided under "Not decided yet".
4. Building it into the app can happen in the same chat or a later one; the builder follows the file.

## What every program file should cover

- **Who it's for** and what it needs (equipment, starting level).
- **Phases** (if any): what changes, the trigger to move on, whether phases can go back.
- **Sessions/workouts** in each phase: exercises or run types, sets × reps or distances.
- **Progression**: how targets go up, what counts as a hit or a miss, resets.
- **Weekly shape**: how many sessions, which days, rest rules, how it fits with other programs.
- **Coming back after a break.**
- **What the athlete needs to tell us at the start** (feeds new-athlete onboarding: starting
  weights, current miles, bodyweight, race goals…).
- **Not decided yet.**

## Programs and onboarding

Owner's direction (Dec 10, 2026, onboarding mockup v1 feedback; step 3b in `docs/roadmap.md`):
- Ask "What kind of training do you want to do?": **Running**, **Strength**, or both. Not a program choice.
  Running → the running questions. Strength does **not** mean Starting Strength: ask about experience,
  gym or home, equipment, and preferred styles (barbell, dumbbell, machines, bodyweight, HIIT…).
- Most athletes will need a **bespoke strength program** (the lifts they enjoy and what helps them most);
  Starting Strength stays as one program the coach may assign. This is a big shift from today's app
  (strength = Starting Strength) and is being discussed before a new mockup.
- No health-check questions; one box: "Past injuries, pain or anything that limits you".
- Your week: days available, time per session, days with more time, and (if both) whether running and
  strength on the same day is OK.
- Strength questions (mockup v3): experience (+ optional "what do you do now" if they've trained), gym/home/
  none, home equipment (home only; heaviest dumbbell if dumbbells), styles they enjoy, main strength goal.
  Then push-ups, chin-ups, dips; lifts they know (only if they train regularly); one box for anything else
  and anything to avoid. Cut: form question, "what do you do now" chips, plank, separate "avoid" box.
- Questions appear one at a time (the next shows once the previous is answered) on long screens.
- All days in one place ("Your week", after the running and strength screens): days they can train →
  which of those for running (hint from the goal) → long-run day → time per session → days with more
  time → same day OK (if both). The Running screen asks only goal, weekly miles and longest run.
- Current strength: bodyweight benchmarks for everyone (push-ups, chin-ups, dips in a row…), weights only
  if they lift, plus a box for anything else about their lifting.

New-athlete setup (not built) will ask whatever the athlete's programs need ("What the athlete needs
to tell us at the start" in each file). So adding a program can add onboarding questions; keep that
section current. Ideas for future programs (not designed): triathlon (swim/bike/run), other strength
programs, running race plans.
