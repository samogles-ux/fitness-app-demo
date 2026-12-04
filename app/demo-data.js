/* Sample athlete for the public portfolio demo. Made-up data, generated relative to today so the demo
   always looks current: ~8 weeks of Starting Strength (Prep → phases), running, walks, a 10K, and a plan
   for the coming week. Loaded only by the showcase build (window.PUBLIC_DEMO). */
window.DEMO_SEED = function () {
  const iso = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  const start = addDays(monday, -56); // 8 weeks ago, Monday
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  let n = 0; const id = () => "demo" + (++n).toString(36);
  const BW = 172, entries = [], plans = [];
  const item = (name, weight, sets, reps, setReps) => {
    const sr = setReps || Array(sets).fill(reps), done = sr.length >= sets && sr.every(r => r >= reps);
    return { name, weight, sets: sr.length, reps, plannedSets: sets, setReps: sr, done, repsDone: done ? "" : sr.join(",") };
  };
  // starting weights and state
  const w = { Squat: 115, Press: 65, Bench: 95, Deadlift: 135, Clean: 85 };
  let p4since = null, chin = [6, 5, 4], chinW = 0, dip = null, dipW = 0, letter = "A", session = 0, pressMiss = 0;
  const notes = ["Felt strong today.", "Grip was the limit on deadlifts.", "Slept badly, still got it done.",
    "Bar speed was good on squats.", "Short on time, kept rests to 3 min.", "", "", "", ""];
  for (let day = 0; day < 56 + ((today.getDay() + 6) % 7); day++) {
    const date = addDays(start, day), ds = iso(date), wd = (date.getDay() + 6) % 7;
    if (ds >= iso(today)) break;
    // ---- strength: Mon / Wed / Fri ----
    if (wd === 0 || wd === 2 || wd === 4) {
      const prep = session < 6, phase2 = !prep && w.Deadlift > BW, phase3 = phase2 && w.Bench >= 0.7 * BW, phase4 = phase3 && w.Squat >= BW;
      if (phase4 && !p4since) p4since = ds;
      const light = phase4 && wd === 2; // 2nd workout of the week
      const items = [];
      const sq = light ? Math.round(w.Squat * 0.8 / 5) * 5 : w.Squat;
      const s = item("Squat", sq, 3, 5); if (light) s.light = true; items.push(s);
      if (letter === "A") {
        let pr = item("Press", w.Press, 3, 5);
        if (w.Press === 95 && pressMiss < 2) { pr = item("Press", 95, 3, 5, [5, 4, 3]); pressMiss++; }
        items.push(pr); items.push(item("Deadlift", w.Deadlift, 1, 5));
        if (phase2) { items.push(item("Chin-up", chinW, 3, chinW ? 8 : 10, chin.slice())); }
        if (pr.done) w.Press += 5;
        w.Deadlift += 5;
        if (phase2) { if (!chinW) { chin = chin.map(r => Math.min(10, r + 1 + (rnd() < .4 ? 1 : 0))); if (chin.every(r => r >= 10)) { chinW = 5; chin = [8, 8, 7]; } }
                      else { chin = [8, 8, 8]; chinW += 5; } }
      } else {
        items.push(item("Bench Press", w.Bench, 3, 5));
        if (prep) { items.push(item("Deadlift", w.Deadlift, 1, 5)); w.Deadlift += 5; }
        else if (session === 13) { // a tough day: dropped weight on cleans
          const c = item("Power Clean", w.Clean, 5, 3, [3, 2]); c.blocks = [{ weight: w.Clean - 20, sets: 3, reps: 3, setReps: [3, 3, 3] }]; items.push(c);
        } else { items.push(item("Power Clean", w.Clean, 5, 3)); w.Clean += 5; }
        if (phase3) { if (!dip) dip = [7, 6, 5]; items.push(item("Dip", dipW, 3, dipW ? 8 : 10, dip.slice()));
                      dip = dip.map(r => Math.min(10, r + 1)); if (dip.every(r => r >= 10) && !dipW) { dipW = 5; dip = [8, 8, 8]; } }
        w.Bench += 5;
      }
      if (!light) w.Squat += 5;
      entries.push({ id: id(), type: "lift", date: ds, ts: date.getTime(), program: "ss", items, feel: 3 + Math.floor(rnd() * 3),
        notes: notes[Math.floor(rnd() * notes.length)] });
      letter = letter === "A" ? "B" : "A"; session++;
    }
    // ---- running: Tue / Thu easy, Sat long; week 6 Saturday is a 10K ----
    const week = Math.floor(day / 7), vol = [12, 13.5, 15, 15, 12, 16, 17.5, 19, 19][week] || 19;
    if (wd === 1 || wd === 3) entries.push({ id: id(), type: "run", date: ds, ts: date.getTime(), kind: wd === 3 && week % 2 ? "Tempo" : "Easy",
      dist: Math.round(vol * 0.25 * 2) / 2, sec: null, pack: null, watts: null, feel: 3 + Math.floor(rnd() * 3), notes: "" });
    if (wd === 5) entries.push(week === 5
      ? { id: id(), type: "run", date: ds, ts: date.getTime(), kind: "Race", dist: 6.2, sec: null, pack: null, watts: null, feel: 5, notes: "Local 10K. Negative split, felt great." }
      : { id: id(), type: "run", date: ds, ts: date.getTime(), kind: "Long", dist: Math.round(vol * 0.45 * 2) / 2, sec: null, pack: null, watts: null, feel: 4, notes: "" });
    if (wd === 6 && week % 2 === 0) entries.push({ id: id(), type: "walk", date: ds, ts: date.getTime(), kind: "Easy", dist: 2, sec: null, pack: null, watts: null, notes: "" });
    if (wd === 6 && week === 3) entries.push({ id: id(), type: "ruck", date: ds, ts: date.getTime(), kind: "Hilly", dist: 3, sec: null, pack: 25, watts: null, notes: "" });
    if (wd === 3 && week === 4) entries.push({ id: id(), type: "cycle", date: ds, ts: date.getTime(), kind: "Endurance", dist: null, sec: 2700, pack: null, watts: 165, notes: "" });
  }
  // ---- plan: the rest of this week and next week ----
  let pl = letter, order = 0;
  for (let k = 0; k < 14; k++) {
    const date = addDays(monday, k), ds = iso(date), wd = (date.getDay() + 6) % 7;
    if (ds < iso(today)) continue;
    if (wd === 0 || wd === 2 || wd === 4) { plans.push({ id: id(), date: ds, act: "lift", workout: pl, program: "ss", ss: "inc", kind: "", dist: null, sec: null, notes: "", done: false, entryId: null, order: order++ }); pl = pl === "A" ? "B" : "A"; }
    if (wd === 1 || wd === 3) plans.push({ id: id(), date: ds, act: "run", workout: "", kind: "Easy", dist: 4.5, sec: null, notes: "Easy pace", done: false, entryId: null, order: order++ });
    if (wd === 5) plans.push({ id: id(), date: ds, act: "run", workout: "", kind: "Long", dist: 9, sec: null, notes: "Long run (your usual Saturday)", done: false, entryId: null, order: order++ });
  }
  return {
    entries, plans,
    ctx: "Alex (sample athlete, made up for this demo): 29, recreational runner adding barbell strength. Goals: 1) get stronger, 2) run a half marathon this spring, 3) stay injury-free. Likes short, direct advice.",
    settings: { programs: { run: true, ss: true }, restartPct: [-10, -20, -30], restart: {}, backupReminder: false,
      equip: { bar: 45, plates: [45, 35, 25, 10, 5, 2.5], rest: 180, buzz: true }, bw: BW, bwOn: iso(addDays(today, -3)),
      ssPhase: { phase: p4since ? 4 : 0, since: p4since || iso(start) } }
  };
};
