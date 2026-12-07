# Logging

## Log form
- Strength form: exercises, notes and feel only (bodyweight, sleep and session RPE removed).
- Activity is a dropdown. Run: type, distance, optional time (shows the pace, e.g. "Pace 8:08/mi"),
  notes. Walk/Ruck: type, distance, notes (Ruck adds pack weight). Cycle: type, time, power, notes.
- Time boxes add the colons: 5830 → 58:30, 10510 → 1:05:10 (when you leave the box or save).
- Logged runs always keep the real distance run, whatever was planned.
- Saving a planned session from the Log tab stays on the Log tab.
- Editing an entry overwrites it (no duplicate).

## Weight box (Log tab and quick log; Dec 7, 2026)
- Weight is a box with **lb inside** and − / + buttons either side (no number spinners). − / + step by the
  smallest jump you can load (2 × your smallest plate: 5 lb by default); you can also type any value.
  Same box on "Sets at another weight" blocks. Sets / Reps are plain number boxes (no spinners).

## Quick log (Training tab; Dec 7, 2026)
- Log it / Edit from a session on Training opens **the same Log form** in a sheet, so it can't drift from
  the Log tab: exercises, add/remove exercises, set bubbles (tap, 0, hold to type), "N of M sets count",
  Sets at another weight, notes, feel; runs/walks/rucks/cycles with their fields.
- Left out on purpose (owner): the **plate line** and the **rest timer**. The Log tab is for logging live
  in the gym between sets; the quick log is for "I forgot to log, quick log after the fact".
- Also no "Change activity" there. Save or Cancel returns to the session's sheet. If the Log tab already
  has a form open, it says to finish or cancel that first (nothing is overwritten).

## Set bubbles and "Sets at another weight" (built)
- One round bubble per set, filled with the target reps. Tap = one rep fewer; 0 = not attempted
  (dashed empty circle); tap a 0 = full again. Hold (~½ s) = a number box to type any value,
  including more than the target (e.g. chin-ups). Lowered = light fill; above target = ring.
- Bubbles follow Sets/Reps: added sets start full, removed come off the end, untouched bubbles take
  the new rep target, lowered (not typed) values are capped to it.
- Summary per exercise: "N of M sets count" plus "all reps hit" / "missed reps"; the tap/hold hint
  shows on the first exercise only.
- "＋ Sets at another weight" (outlined button under the last block; was "Change weight") adds a
  connected block titled "Sets at another weight" (weight, sets, reps, own
  bubbles). Not-attempted (0) sets in the block above move into it (min 1 set). Each added block
  has Remove, which puts moved sets back.
- Progression is judged on the planned (first) block only: every planned set at or above target =
  hit; missing reps and dropping weight = miss (weight repeats); going heavier still progresses.
- Every set with ≥1 rep in any block counts toward muscle groups; estimated 1RM = best set in any
  block, any session (Progress "Best est. 1RM" uses it too).
- Lists (Progress details, older views): "Squat 3×5 @ 175" when all reps hit as planned; otherwise "Power Clean 135: 3, 1 · 115: 3×3".
- No warm-up sets: the app only logs work sets (decided).

## Plate calculator, rest timer, equipment (built)
- Under every barbell weight on the Strength form (and under each "Change weight" block) a line
  shows "Each side: 45 · 25 ›", "Just the bar ›", "Below the 45 lb bar", or "Can't load 187
  exactly. Closest: 185 or 190 ›". Not shown for chin-ups/dips/other non-barbell lifts.
- Plates per side heaviest-first, the way people load a bar (170 = 45 · 10 · 5 · 2.5), using the
  plates you have; fewest-plates fallback if heaviest-first can't make it. Only exactly loadable
  weights count. The line is a tappable pill (bar icon, ›); orange when loadable, yellow outline
  when not. Tap it → a sheet with a picture of one side of the bar (standard colours: 45 blue,
  35 yellow, 25 green, 10 white, 5 red, 2.5/1.25 grey), "45 lb bar + 70 lb per side = 185 lb",
  "Use 170 / Use 175" when the weight can't be loaded, and ± buttons in loadable steps only
  (2 × smallest plate: −10 −5 +5 +10 without 1.25s, −5 −2.5 +2.5 +5 with them). From an
  unloadable weight, ± goes to the nearest loadable weight in that direction.
- Rest timer (the bar is rebuilt only when its state changes; the countdown updates text and ring
  in place, otherwise real finger taps on +30s/Stop got lost): a bar at the bottom of the screen on Strength sessions: "Rest 3:00 · Start" → countdown
  with ring, end time, +30s, Stop → green "Rest done · go!" (Start again / ✕). Start is a separate tap
  (bubbles already mean "one rep fewer"). The end time is saved, so a running timer survives closing
  the app. At zero: vibration (Android) + a short chime (needs the Start tap to unlock sound; iPhone
  can't vibrate from web apps). A locked phone can't chime until reopened; a real alarm on a locked
  phone needs push notifications (stage B).
- Settings → **Equipment & rest** (coach and athlete views): barbell weight (default 45; quick picks
  45, 35, 33 = 15 kg; or type), plates I have (default 45, 35, 25, 10, 5, 2.5; 1.25 off: the owner
  has no microplates), rest time 2:00/3:00/4:00/5:00 (default 3:00), buzz/chime on/off.
  Stored in `settings.equip` (syncs; per-account in stage B).
- Note: without 1.25s, Press above 115 and Bench above 185 (+2.5 steps) hit weights like 117.5 that
  can't be loaded; the line shows the closest loadable weights.

## Feel score
- Optional 1–5 tap on every session ("How did you feel?"), saved as `feel` on the entry.
- Shown in the session sheet on Training. Not used for recommendations yet (later: a "Today check" that also uses
  Garmin data).
