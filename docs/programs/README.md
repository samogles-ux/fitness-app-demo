# Programs

A program is a set of rules the app follows for an athlete: which workouts or sessions to suggest,
how they progress, and when the program changes phase. Athletes are enrolled in programs (today
Running and Starting Strength; in stage B the coach decides enrolment). Each program has one file here,
and that file is the source of truth: change the file first, then the app code.

| Program | File | Status |
|---|---|---|
| Starting Strength (with Prep phase, chin-ups, dips, light squat day) | `starting-strength.md` | Built |
| Running (goal distance, run days, coach-planned months, lighter 4th week, speed) | `running.md` | Built |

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

New-athlete setup (not built) will ask whatever the athlete's programs need ("What the athlete needs
to tell us at the start" in each file). So adding a program can add onboarding questions; keep that
section current. Ideas for future programs (not designed): triathlon (swim/bike/run), other strength
programs, running race plans.
