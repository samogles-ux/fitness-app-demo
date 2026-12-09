# Messages and notifications (stage B step 3, built Dec 9, 2026)

Mockup approved by the owner Dec 9 (artifact "Messages", six steps). One conversation per athlete with
the coach, kept on the server; only that athlete and the coach can read it.

## Athlete
- 💬 in the header (with an unread count) opens **Messages with Coach Sam**. Athlete on the right (orange),
  coach on the left, grouped by day. Under the conversation: "Coach Sam usually replies within a day."
- **Ask Coach Sam about this** in any session's sheet opens Messages with a card ("📅 About: Thu, Dec 10 ·
  Run · Tempo · 6 mi", removable with ✕). The card goes with the message so the coach sees what it's about.
- Under their latest message: **Sent**, then **Seen 9:48 AM** once the coach has opened it.
- First time in Messages: "Get a notification when Coach Sam replies? Turn on / Not now" (on iPhone: add the
  app to the Home Screen first). Settings → **Notifications**: "Notify me when Coach Sam replies" (this phone).
- Demo mode keeps the sample conversation on the phone only (no server, no notifications).

## Coach
- **☰ → Inbox** (top row, "N new") and a count on the ☰ button: one row per athlete, newest first, with their
  latest question (an unanswered question shows before a newer plan change), a "plan change" pill when the
  newest thing is an athlete's change to planned sessions, and a dot until opened. Tapping a row opens that
  athlete's coach view on **Messages**.
- Coach view tabs: Training · Progress · **Messages** · Notes. Replies go from there ("Reply to Alex…").
  The coach's replies can't carry a session card. Sending a plan change *with* a reply is step 4; for now
  change the plan in Training and reply here.
- Settings → **Notifications**: "Notifications on this phone" (on/off), then **New messages** (on) and
  **Athletes' plan changes** (on; at most one notification per athlete per hour). The two choices apply to
  all the coach's phones.
- Health questions: the coach decides and points to a doctor or physio when it's more than training.
  No diagnosis in the app.

## Plan-change lines
- When a planned session is added, moved, changed or removed (by the athlete or by the coach in coach view),
  a small centred line goes in that athlete's conversation: "📅 Alex moved Thu Dec 10 tempo run 6 mi → Fri
  Dec 11". The coach sees the athlete's first name or "You"; the athlete sees "You" or "Coach Sam".
- Changes by the same person within 30 minutes, with nothing said in between, share **one line** ("You changed
  one-line-per-change version was too much). A single change shows itself. Older separate lines are grouped
  the same way on screen. Logging a session, a device's first upload, and the coach's own training make no line.
- Athletes' changes appear in the coach's Inbox and (if switched on) notify the coach.

## Notifications
- Web Push, free, no other service: the server makes its own signing keys on first use (kept in D1), each
  phone that turns notifications on stores a subscription, and each notification is encrypted for that phone.
- They show who and the first line of the message. Tapping one opens the app: the coach's Inbox, or the
  athlete's Messages.
- iPhone: only works once the app is on the Home Screen (iOS 16.4+). Android: works in Chrome.
- Not built: the email copy shown in the mockup (needs Cloudflare Email Routing set up first; later).
