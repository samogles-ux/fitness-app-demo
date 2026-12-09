# New-athlete onboarding (stage B step 3b, built Dec 10, 2026)

Mockup v3 approved by the owner Dec 10 (artifact "Athlete Onboarding Mockup"). Questions and the reasons for
them: `docs/programs/README.md` (Programs and onboarding). Replaces "go to Settings and fill in…".

## When it shows
- Opens by itself right after the athlete agrees to the privacy terms (first sign-in). The welcome screen
  says a few questions come next.
- **Finish later** closes it; an orange banner ("Set up your training" / "Finish setting up · 3 of 8 done")
  stays at the top of every tab until they send it. They can log and message meanwhile.
- Only for signed-in athletes who have agreed; not the coach, demo or coach view. The banner waits for the
  first sync on a device, so a new phone never starts over on top of answers saved elsewhere.

## The screens (only what applies)
1. **About you**: age, bodyweight, height (optional), past injuries, pain or anything that limits them.
2. **Training type**: Running, Strength or both (not a program), what they want, optional date. Next stays off until at least one is picked (fixed Dec 10: an athlete could skip both and miss those questions).
3. **Running** (if Running): goal (the Running program's goals), miles a week lately or "starting from zero",
   longest run in the last month.
4. **Strength: you** (if Strength): experience; "what do you do now" (only if they've trained); gym / home /
   no equipment; home equipment (home only) and heaviest dumbbell (if dumbbells); what they enjoy; main goal.
5. **Strength: now** (if Strength): push-ups, chin-ups, dips in a row; up to three lifts they know (only if
   they train regularly); one box for anything else or anything to avoid.
6. **Your week**: days they can train → which of those for running (hint from the goal) → long-run day →
   time per session → days with more time (can skip) → same day OK (if both).
7. **Coaching style**: short / a bit of the why / all the detail, plus anything else.
8. **Review**: every answer with Edit links → **Send to Coach Sam** → "first plan within 2 days". Athletes start with no program; the coach sets it in their Notes after
   reading the answers.
- On strength screens and Your week, each question appears once the one before it is answered (all show when
  editing later). Answers save as they go.

## What sending does
- Saves bodyweight into their profile, and for runners the goal, run days and long-run day into their Running
  settings (they can change those later in Settings, as before).
- The coach gets a notification (if New messages is on) and "✅ Alex finished setting up" in the conversation
  and Inbox. ☰ shows "Hasn't started setting up" / "Setting up · 3 of 8" before, then **Ready for first plan**
  until anything is planned for them.
- Coach view → Notes starts with **Onboarding answers** (injuries highlighted first). The old "Their profile"
  card only shows if the athlete wrote one before.

## Later changes
- Settings → Athlete profile shows their answers and **Edit answers** (athletes no longer get the free text
  box). A change shows "✅ Alex updated their setup answers" in the conversation (once per 30 minutes).

## Data
- Synced record `meta` / `onboard` = `{v:1, a:{answers}, step, total, done}` (local key `tlc_onboard_v1`).
  The coach can read it in coach view but never writes it.
