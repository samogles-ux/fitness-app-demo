# Coach menu, adding athletes, first sign-in, coach view (stage B steps 1–2, built Dec 9, 2026)

Both mocked up and approved by the owner first (coach-menu and coach-view mockups, Dec 9).

## Who is who (two locks)
- **Lock 1, Cloudflare Access:** only emails on the Access policy **"Allowed people"** can sign in
  (Google or emailed code, 1-month sessions).
- **Lock 2, the app's server:** the **coach** is the email in the private Cloudflare secret
  `COACH_EMAIL` (not in the code); **athletes** are the people the coach added (D1 table `people`).
  Anyone else gets "This email isn't on the list" and no data. Each person only reads and writes their
  own data. If `COACH_EMAIL` is missing, nobody is coach (fails closed).
- The app remembers the role (`tlc_me_v1`) to show the right view at once and re-checks `/api/me`
  on every start. If a different person signs in on the same browser, the previous person's data is
  cleared from the device first (it's safe on the server).

## ☰ Coach menu (coach only, top left)
- **Me**: your own training (the app as before). **Athletes**: name, alias, and status ("Invited ·
  hasn't signed in yet", "Signed in · hasn't agreed yet", or their programs once they've agreed, "No program yet" if none).
- Tap an athlete who has agreed → their **coach view** (below). Someone who hasn't agreed yet → their
  details sheet. Runners whose saved running months end within a week (or who have none) show
  **Next month not planned**.
- Details sheet (also from the coach view: Notes → Invite or remove): email, programs, dates, the invite again (Copy invite), **Remove athlete** (two taps):
  takes them off "Allowed people" and locks them out at once; their training stays saved. Re-adding the
  same email later keeps their old data and asks them to agree again.
- **Delete all their data** (details sheet link, or ☰ → **Removed athletes** → Delete data…; built Dec 10):
  the coach types the athlete's alias to confirm, then the server erases every row about them (records,
  coach notes, messages, read marks, notification subscriptions, their kv settings, and the people row) and
  takes them off "Allowed people". Can't be undone; D1's recovery copies expire within 30 days.
  ☰ shows **Removed athletes (n)** only while there are removed-but-not-deleted athletes.
- Their own phone keeps its local copy; when they next open the app it says "This email isn't on the
  list" and offers **Delete it from this phone** (two taps; clears the app's saved data on that phone).
- **Setup check**: confirms the coach secret, the connection to Cloudflare's sign-in list, and that
  "Allowed people" and the athlete list match (flags anyone on one but not the other).

## Add athlete
- Name (only the coach sees it), email (exactly the address they sign in with), alias for Claude
  (suggests the next A-NN; must be unique). No program is picked here (Dec 10): the athlete answers the
  setup questions first, then the coach sets programs in their Notes. Until then they have none.
- Saving adds them to the app's list **and to Cloudflare's "Allowed people" automatically** (owner,
  Dec 9), using the private secret `CF_API_TOKEN` (an account token allowed only "Access: Policies —
  Read + Edit"). If that fails, the app says so and gives the by-hand steps; Setup check shows the mismatch.
- Then a ready-to-send invite (Copy invite): the app's address, Sign in with Google or the emailed code,
  Add to Home Screen.

## Athlete's first sign-in
- Welcome screen with the privacy note and the **required** agreement ("I agree my coach may review my
  training, goals and notes with an AI assistant", under an alias). "Agree and start" stays off until
  ticked. Saved on the server with the date and version (`2026-12-09`); nothing syncs before it.
  "Before you start" tips depend on their programs. Link to the full privacy policy (`/privacy`).
- After that they get the athlete view (see `athlete-view.md`): Schedule tab, no coach tools, their
  programs from the coach. Settings → Privacy shows when they agreed; to withdraw they talk to the coach.
- Messages with the coach: see `messages.md` (step 3).

## Coach view of an athlete (step 2)
- Opening an athlete reloads the app in coach view: a bar in the athlete's colour with their name and
  alias and **Back to me** on every screen; header says "Coach view"; no Log tab, no Settings gear.
  Tabs: **Training**, **Progress**, **Messages**, **Notes**. ☰ still switches to Me or another athlete.
- Their data loads fresh from the server each time into separate keys (`tlc_v_*`, choice in
  `tlc_view_v1`) and is deleted from the device on Back to me (kept only if a change hasn't synced yet).
  Needs a connection.
- **Training**: their calendar/list and coach tools (Plan a month, Fill my week, Planned vs done).
  Planned sessions: Edit · Move · Delete; missed: Move · Delete; logged sessions are read-only ("Logged by
- Who changed a plan: plans carry `by` (added|changed) and `who` (coach|athlete). Coach view shows
  "changed by you" / "… by athlete"; the athlete sees "changed by coach" / "… by you". Plan a month and
  Fill my week sessions carry no tag.
- **Progress**: their lifts and runs; **Reset a lift** works and is recorded `who: "coach"` ("Reset −10% by
  coach" for the athlete).
- **Notes**: their profile (read-only, from Settings → Athlete profile); **Programs** (set here after they finish setting up, any
  mix including none; they get it next time they open the app); alias and email; **Your notes**: private to the coach (table
  `coach_notes`), newest first, two-tap delete. Claude reads them in stage B step 5.
- Server limits for the coach writing an athlete's data: plans, saved running months and settings only;
  their logs and profile are never changed by the coach.
- **Messages** tab and ☰ → Inbox: see `messages.md` (step 3).
