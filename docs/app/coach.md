# Coach menu, adding athletes, first sign-in (stage B step 1, built Dec 9, 2026)

Mocked up and approved by the owner first (coach-menu mockup, Dec 9). Step 2 (coach view of an
athlete's training) is not built yet.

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
  hasn't signed in yet", "Signed in · hasn't agreed yet", or their programs once they've agreed).
- Tap an athlete: email, programs, dates, the invite again (Copy invite), **Remove athlete** (two taps):
  takes them off "Allowed people" and locks them out at once; their training stays saved (deleted on
  request). Re-adding the same email later keeps their old data and asks them to agree again.
- **Setup check**: confirms the coach secret, the connection to Cloudflare's sign-in list, and that
  "Allowed people" and the athlete list match (flags anyone on one but not the other).

## Add athlete
- Name (only the coach sees it), email (exactly the address they sign in with), alias for Claude
  (suggests the next A-NN; must be unique), programs (Starting Strength and/or Running; set by the
  coach, athletes can't change them; changing them later comes with the coach view).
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
- Messages with the coach stay demo-only until stage B step 3.
