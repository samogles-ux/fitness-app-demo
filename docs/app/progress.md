# Progress

## Progression (lb)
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

## Reset a lift by hand
- Progress → tap a lift → **Reset** (always there for barbell lifts while enrolled). A panel previews
  "Reset Press from 90 to 80 lb" with −/+ (5% steps, −5% to −50%) before **Confirm reset**.
- Default = the enrolled program's standard reset (Starting Strength: −10%, `PROGRAM_RESET_PCT`);
  the automatic 3-miss reset uses the same value.
- Saved as a note on the lift (`settings.liftReset[lift] = {since: last session date, pct, on}`), so it
  syncs and goes into backups; no past session is changed. The lift shows "Reset −10% by you on
  Nov 29 (90 → 80)" and **Undo reset** until the next session of that lift, then normal progression.
- A manual reset takes priority over the "back after a break" restart.

## Muscle-group sets
- Work sets only; ~10 sets/week marker from the 2026 ACSM resistance training position stand.
- Secondary muscles get half credit.
- Squat = Quads, Glutes/Hams. Deadlift, Power Clean = Glutes/Hams, Back. Bench = Chest,
  Triceps, Shoulders ½. Press = Shoulders, Triceps. Chin-up = Back, Biceps. Barbell Row =
  Back, Biceps ½. Dip = Chest, Triceps. Barbell Curl = Biceps. Upright Row = Shoulders.
- A set counts only if it has at least 1 rep.
