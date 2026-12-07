# Training Log & Coach

A mobile training log and coaching app for hybrid athletes: barbell strength training plus running.
It plans the week, tells you what to lift next, and tracks progress, and it's built to grow into a
platform for coaching other athletes.

**▶ Live demo: [fitness-app-demo.sam-ogles.workers.dev](https://fitness-app-demo.sam-ogles.workers.dev)**
— opens with a made-up sample athlete. Tap around, log a workout, plan a week, switch to the athlete
view. Everything stays in your browser; **Reset** starts over.

<p>
  <img src="screenshots/log.png" width="230" alt="Log tab: Up next and Log an activity">
  <img src="screenshots/strength.png" width="230" alt="Strength form with set bubbles, plate calculator and rest timer">
  <img src="screenshots/progress.png" width="230" alt="Progress: lift targets and chart">
</p>
<p>
  <img src="screenshots/training.png" width="230" alt="Training: calendar of planned and done sessions">
  <img src="screenshots/program.png" width="230" alt="Program guide with phases">
  <img src="screenshots/messages.png" width="230" alt="Athlete view: messages with the coach">
</p>

## What it does

- **Log a session in a few taps.** Pick the workout and the form fills in your next weights. Each set
  is a bubble: tap for one rep fewer, hold to type. Missed reps or dropped weight are handled
  ("Sets at another weight"), and the app knows what counts toward progression.
- **Knows what to lift next.** Rule-based progression with misses, automatic resets, a manual reset,
  and "coming back after a break" restarts. Programs move through phases automatically
  (e.g. chin-ups are added once the deadlift passes bodyweight).
- **Plate calculator and rest timer.** "Each side: 45 · 25", with only the plates you own, and a
  rest timer that survives closing the app.
- **One Training tab for plans and history.** A calendar (or one week at a time) showing planned, done,
  missed and unplanned sessions. Tap one to log it after the fact, edit, move or delete it.
- **Plans ahead.** "Plan a month" drafts four weeks of running (three building weeks and a lighter
  one, optional speed work), and "Fill my week" adds three non-consecutive lifting days. Both
  always show a preview first.
- **Progress.** Lift charts with estimated 1RM, weekly hard sets per muscle group against a ~10-set
  target and weekly running miles.
- **Athlete view.** What a coached athlete sees: their schedule (editable, with "changed by you" tags),
  progress, program guides, and messages with the coach.
- **Works like an app.** Installs to the phone's home screen, works offline, and syncs between devices.

## How it's built

- **Front end:** one HTML file of plain JavaScript and CSS, no frameworks; charts drawn by hand as SVG.
  Installable and offline-capable (web app manifest + service worker). Mobile-first, light/dark.
- **Back end (in the real app):** a Cloudflare Worker with a D1 (SQLite) database. Each device keeps a
  working copy and syncs changes in the background: per-record "newest edit wins", deletes included,
  offline changes queued and sent later.
- **Security:** the real app sits behind Cloudflare Access (email one-time-code sign-in). Every data
  request's signed token is verified on the server (signature, audience, issuer, expiry) and access
  fails closed. This public demo has no server or database at all.
- **Testing:** end-to-end tests with Playwright on simulated phones, including two-device sync,
  offline edits and conflicting edits.
- **Docs as the source of truth:** each training program is written up in [`docs/programs/`](docs/programs/)
  (phases, triggers, progression and the reasoning) before it's built.

## How I built it

I designed the product, set the coaching rules and tested it daily in my own training. I built it with
[Claude Code](https://claude.com/claude-code) as my engineering partner: I described what I wanted,
reviewed mockups before anything was built, and made the calls on features, programs, privacy and
security. It started as a single-page prototype and became a synced, installable app.

**Next:** coach and athlete accounts, in-app messaging, and an AI assistant that helps the coach
review an athlete's training. The coach stays in charge of every reply.

## About me

**Sam Ogles** — triathlete, Ironman finisher and long-distance racer. I built this to track my own
strength and endurance training, and to help other athletes train smarter with it.

---

*The training program in this app is based on the Starting Strength novice program with my own
additions. This project is not affiliated with or endorsed by Starting Strength or The Aasgaard Company.
The sample athlete and all demo data are made up. Nothing here is medical advice.*

*© Sam Ogles. Shared for portfolio viewing; all rights reserved.*
