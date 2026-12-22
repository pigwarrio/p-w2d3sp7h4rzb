import { EX, MUSCLES, AREAS } from '../data/exercises.js';
import { SESSIONS, PLAN_REV, WEEK, KIT_SWAPS, COMMON_KIT, KIT_REV } from '../data/program.js';
import { MEAL_CHANGES } from '../data/meals.js';
import { addDays, dow, diffDays } from './dates.js';

// ---------- Schedule ----------
export const weekMapOn = (st, date) => {
  const w = st.plan.weeks.filter(x => x.from <= date).at(-1);
  return w ? w.map : {};
};
export const sessionOn = (st, date) =>
  date in st.overrides ? st.overrides[date] : (weekMapOn(st, date)[dow(date)] ?? null);
// Light days are optional: they are never missed and give way when a real session moves in.
export const isLight = (st, sid) => st.plan.sessions[sid]?.kind === 'light';
const busy = (st, date) => { const s = sessionOn(st, date); return !!s && !isLight(st, s); };
export const logsOn = (st, date) => st.logs.filter(l => l.date === date);
export function statusOn(st, date, today) {
  if (logsOn(st, date).length) return 'done';
  if (!sessionOn(st, date) || (date < today && isLight(st, sessionOn(st, date)))) return 'rest';
  if (st.skips[date]) return 'skipped';
  if (date < today) return 'missed';
  return date === today ? 'today' : 'upcoming';
}
export function setWeekMap(st, map, today) {
  // Past weeks keep the schedule they had, so history is never rewritten.
  let from = logsOn(st, today).length ? addDays(today, 1) : today;
  if (st.startDate > from) from = st.startDate; // changing days never starts the program early
  st.plan.weeks = [...st.plan.weeks.filter(w => w.from < from), { from, map }];
}
export const notStarted = (st, today) => !st.logs.length && today < st.startDate;
export function setStart(st, date, today) {
  if (st.logs.length) return 'You have already started.';
  if (date < today) return 'Pick today or a later day.';
  st.plan.weeks = [{ from: date, map: st.plan.weeks.at(-1).map }]; st.startDate = date; st.overrides = {}; st.skips = {};
  return null;
}
export function moveSession(st, from, to, today) {
  const sid = sessionOn(st, from);
  if (!sid) return 'There is no session on that day.';
  if (logsOn(st, from).length) return 'That session is already completed.';
  if (to < today) return 'Pick today or a later day.';
  if (busy(st, to) || logsOn(st, to).length) return 'That day already has a session. One a day is enough.';
  st.overrides[from] = null; st.overrides[to] = sid; delete st.skips[to];
  return null;
}
export const freeDays = (st, from, today) =>
  Array.from({ length: 8 }, (_, n) => addDays(today, n)).filter(d => d !== from && !busy(st, d) && !logsOn(st, d).length);
export const backToBack = (st, date) => [addDays(date, -1), addDays(date, 1)].some(d => {
  const s = sessionOn(st, d); return s && st.plan.sessions[s]?.kind === 'strength';
});

// ---------- Equipment and substitutions ----------
export const canDo = (id, eq) => !!EX[id] && EX[id].equip.every(e => eq[e]);
export function substitute(id, eq, taken = []) {
  const seen = new Set([id]), queue = [id];
  while (queue.length) {
    const e = EX[queue.shift()];
    if (!e) continue;
    for (const n of [...e.alts, e.easier].filter(Boolean)) {
      if (seen.has(n)) continue;
      seen.add(n);
      if (canDo(n, eq) && !taken.includes(n)) return n;
      queue.push(n);
    }
  }
  return null;
}

// ---------- Weight kit ----------
export const isKit = id => !!EX[id]?.equip.includes('kit');
// Every weight the owner's own plates can make, lightest first, with the plates that go on each end.
// Both ends always match. Two dumbbells share the plates, so each plate size is needed four times instead of twice.
export function kitOptions(kit, hands = 1, tool = 'bar') {
  if (!kit || kit[tool] == null || (tool === 'bell' && hands > 1) || kit.bars < hands || (tool === 'long' && kit.bars < 2)) return [];
  const per = tool === 'bell' ? 1 : 2 * hands, sides = tool === 'bell' ? 1 : 2; // the kettlebell is one stack on a rod, not two ends
  let sets = [[]];
  for (const [kg, count] of [...kit.plates].sort((a, b) => b[0] - a[0])) sets = sets.flatMap(s => Array.from({ length: Math.floor(count / per) + 1 }, (_, n) => [...s, ...Array(n).fill(kg)]));
  const by = new Map();
  for (const ends of sets.filter(s => s.length)) { const load = Math.round((kit[tool] + sides * ends.reduce((t, x) => t + x, 0)) * 100) / 100, old = by.get(load); if (load <= MAX_LOAD && (!old || ends.length < old.length)) by.set(load, ends); }
  return [...by].map(([load, ends]) => ({ load, ends })).sort((a, b) => a.load - b.load);
}
const kitFor = (kit, id) => isKit(id) && EX[id].load ? kitOptions(kit, EX[id].hands ?? 1, EX[id].tool) : [];
export function nearestKit(kit, id, kg) { const o = kitFor(kit, id); return o.length ? o.reduce((b, x) => Math.abs(x.load - kg) < Math.abs(b.load - kg) ? x : b).load : kg; }
export const platesFor = (kit, id, load) => kitFor(kit, id).find(o => o.load === load)?.ends ?? null;
// The next weight up (dir 1) or down (dir -1). Kit weights follow the plates, everything else moves by half a kilo.
export function stepLoad(kit, id, load, dir) {
  const o = kitFor(kit, id); if (!o.length) return Math.max(0, load + .5 * dir);
  return (dir > 0 ? o.find(x => x.load > load) : o.findLast(x => x.load < load))?.load ?? load;
}
// One-for-one changes that bring the kit into the plan. The rest of the plan, sets and rests stay.
export const kitPlan = st => !st.kit || !st.equipment.kit ? [] : Object.values(st.plan.sessions).filter(s => s.kind !== 'light').flatMap(s => s.items.flatMap(i => {
  const to = KIT_SWAPS[i.ex]; if (!to || (i.ex === 'incline_push_up' && s.id !== 'B') || // elsewhere it is the owner's own easier push-up
    !canDo(to, st.equipment) || st.paused[to] || st.paused[i.ex] || s.items.some(x => x.ex === to) || !kitFor(st.kit, to).length) return [];
  return [{ sid: s.id, ex: i.ex, to, set: EX[i.ex].load ? { ex: to, load: nearestKit(st.kit, to, i.load ?? 3) } : { ex: to, ...targetFor(to, st.kit) } }];
}));
export function useKit(st, now) { const l = kitPlan(st); for (const c of l) Object.assign(st.plan.sessions[c.sid].items.find(i => i.ex === c.ex), c.set, { since: now }); return l; }
// Turns the kit on. The owner has one, so new and older saves start with it. The empty bar weights are estimates until they are checked.
export function addKit(st) {
  const had = !!st.kit; st.kit = { ...COMMON_KIT, ...(had ? { ...st.kit, long: st.kit.long ?? COMMON_KIT.long, bell: st.kit.bell ?? COMMON_KIT.bell, checked: true } : {}), plates: (had ? st.kit : COMMON_KIT).plates.map(p => [...p]) };
  Object.assign(st.equipment, { kit: had ? st.equipment.kit : true, long_bar: true, kettle: true, handles: true }); st.kitRev = KIT_REV;
  return had ? [] : useKit(st, 0);
}
// After the parts are corrected, planned kit weights move to the nearest one the plates can make.
export function fitKit(st) { for (const s of Object.values(st.plan.sessions)) for (const i of s.items) if (isKit(i.ex) && i.load != null) i.load = nearestKit(st.kit, i.ex, i.load); }
export const cleanKit = k => {
  if (!k || !Array.isArray(k.plates)) return null;
  const ok = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b, plates = k.plates.filter(p => Array.isArray(p) && ok(p[0], .25, 10) && ok(p[1], 1, 20) && Number.isInteger(p[1])).map(p => [p[0], p[1]]);
  return plates.length && plates.length <= 6 && ok(k.bar, 0, 5) && (k.bars === 1 || k.bars === 2) ? { plates, bar: k.bar, bars: k.bars, long: ok(k.long, 0, 5) ? k.long : null, bell: ok(k.bell, 0, 5) ? k.bell : null, checked: !!k.checked } : null;
};

export const alternatives = (id, st, taken = []) => {
  const e = EX[id]; if (!e) return [];
  const direct = [...e.alts, e.easier, e.harder];
  const same = Object.values(EX).filter(x => x.pattern === e.pattern).map(x => x.id);
  return [...new Set([...direct, ...same])].filter(x => x && x !== id && canDo(x, st.equipment) && !taken.includes(x) && !st.paused[x]);
};
export const targetFor = (id, kit = null) => {
  const e = EX[id];
  if (isKit(id) && e.load && e.type !== 'hold') return { min: 8, max: 12, load: nearestKit(kit, id, 3) };
  if (e.type === 'hold') return { min: e.level > 2 ? 10 : 15, max: e.level > 2 ? 25 : 30, load: e.load ? nearestKit(kit, id, 3) : null };
  if (id === 'chin_up_negative' || id === 'chin_up') return { min: 2, max: 5, load: null };
  return { min: e.level > 2 ? 5 : 8, max: e.level > 2 ? 8 : 12, load: e.load ? 2 : null };
};

// ---------- Building a workout ----------
export function buildItems(st, sid, { short = false, lighter = false } = {}) {
  const s = st.plan.sessions[sid]; if (!s) return [];
  const planned = s.items.map(i => i.ex), out = [];
  for (const it of s.items) {
    if (st.paused[it.ex]) continue;
    let item = { ...it, planned: it.ex };
    if (!canDo(it.ex, st.equipment)) {
      const alt = substitute(it.ex, st.equipment, [...planned, ...Object.keys(st.paused), ...out.map(i => i.ex)]);
      if (!alt) continue;
      item = { ...item, ex: alt, ...targetFor(alt, st.kit) };
      if (EX[it.ex].load && EX[alt].load && it.load) item.load = isKit(alt) ? nearestKit(st.kit, alt, it.load) : it.load; // same weight, other tool
    }
    if (short) item.sets = Math.min(2, item.sets);
    if (lighter) item.sets = Math.max(1, item.sets - 1);
    out.push(item);
  }
  return short ? out.slice(0, 4) : out;
}
export function estimate(items, short = false) {
  const sec = items.reduce((t, i) => {
    const e = EX[i.ex], mid = (i.min + i.max) / 2, work = (e.type === 'hold' ? mid : mid * 4) * (e.side ? 2 : 1);
    return t + i.sets * (work + i.rest);
  }, 0);
  return Math.round((sec / 60 + (short ? 5 : 9)) / 5) * 5;
}
// Light and normal days keep separate results, so an easy set never sets the target for a hard one.
export function lastEntry(st, ex, light = false) {
  for (const l of st.logs.filter(l => isLight(st, l.sid) === light).sort((a, b) => b.finishedAt - a.finishedAt)) {
    const i = l.items.find(x => x.ex === ex && x.sets.length); if (i) return { log: l, item: i };
  }
  return null;
}
export function startWorkout(st, sid, date, now, opts = {}) {
  const items = buildItems(st, sid, opts).map(i => {
    const e = EX[i.ex], prev = lastEntry(st, i.ex, isLight(st, sid))?.item;
    return { ex: i.ex, planned: i.planned, target: { sets: i.sets, min: i.min, max: i.max, load: i.load ?? null }, rest: i.rest,
      sets: Array.from({ length: i.sets }, (_, n) => ({ reps: Math.min(i.max, Math.max(i.min, prev?.sets[n]?.reps ?? i.min)), load: e.load ? (i.load ?? 0) : null, done: false })),
      difficulty: null, form: null, pain: false, skipped: false, note: '' };
  });
  return { sid, date, startedAt: now, pausedMs: 0, pausedAt: null, idx: 0, items, note: '', short: !!opts.short, lighter: !!opts.lighter };
}
export function swapActive(active, idx, ex, kit = null) {
  const it = active.items[idx], t = targetFor(ex, kit), n = it.target.sets;
  active.items[idx] = { ...it, ex, target: { sets: n, ...t }, sets: Array.from({ length: n }, () => ({ reps: t.min, load: EX[ex].load ? (t.load ?? 0) : null, done: false })), difficulty: null, form: null, pain: false, skipped: false };
}

// ---------- Guided flow ----------
// The saved workout always points at the next set, even while resting. Closing the app loses nothing.
export const openSet = it => it.sets.findIndex(s => !s.done);
const open = it => !it.skipped && openSet(it) >= 0;
// Stay on this exercise while it has sets left, then go forward, then back to any that were jumped over. Past the end means summary.
export function advance(a) {
  const n = a.items.length; if (a.idx < n && open(a.items[a.idx])) return a.idx;
  for (let k = 1; k < n; k++) { const j = (a.idx + k) % n; if (open(a.items[j])) return j; }
  return n;
}
export function completeSet(a, now, withRest = true) {
  const i = a.idx, it = a.items[i], k = it ? openSet(it) : -1; if (k < 0 || !it.sets[k].reps) return false;
  it.sets[k].done = true; a.last = { i, k }; a.holdAt = null; a.side1 = null; a.idx = advance(a);
  a.rest = withRest && a.idx < a.items.length ? { total: it.rest, endsAt: now + it.rest * 1000, left: null, from: i } : null;
  return true;
}
export function undoSet(a) { const l = a.last, s = a.items[l?.i]?.sets[l.k]; if (!s?.done) return false; s.done = false; a.idx = l.i; a.rest = null; a.last = null; return true; }
export function skipExercise(a) { a.items[a.idx].skipped = true; a.holdAt = null; a.side1 = null; a.rest = null; a.idx = advance(a); }
export function jumpTo(a, k) { a.idx = k; if (a.items[k]) a.items[k].skipped = false; a.holdAt = null; a.side1 = null; a.rest = null; }
// Rest runs on the clock, not on ticks, so it stays right while the app is minimised or closed.
export const restMs = (r, now) => r.left != null ? r.left * 1000 : Math.max(0, r.endsAt - now);
export function extendRest(r, sec) { if (r.left != null) r.left += sec; else r.endsAt += sec * 1000; r.total += sec; }
// Ends a finished rest. Returns how late it was noticed in ms, or null while it is still running.
export function settleRest(a, now) { const r = a.rest; if (!r || r.left != null || r.endsAt > now) return null; a.rest = null; return now - r.endsAt; }
// Time away from the app for over 20 minutes is not training time.
const AWAY = 12e5;
export function touch(a, now) { if (!a.pausedAt && a.touched && now - a.touched > AWAY) a.pausedMs += now - a.touched; a.touched = now; }

export const elapsed = (a, now) => Math.max(0, (a.pausedAt ?? now) - a.startedAt - a.pausedMs);
export function finishWorkout(st, now) {
  const a = st.active; if (!a) return null;
  const items = a.items.map(i => ({ ex: i.ex, name: EX[i.ex]?.name ?? i.ex, planned: i.planned, target: i.target,
    sets: i.sets.filter(s => s.done).map(s => ({ reps: s.reps, load: s.load })), difficulty: i.difficulty, form: i.form, pain: i.pain, note: i.note }));
  if (!items.some(i => i.sets.length)) return null; // nothing done: never logged as a workout
  const log = { id: 'log_' + now, date: a.date, sid: a.sid, name: st.plan.sessions[a.sid]?.name ?? 'Workout', finishedAt: now,
    durationMin: Math.max(1, Math.round(elapsed(a, now) / 60000)), short: a.short, lighter: a.lighter, items, note: a.note };
  st.logs.push(log); st.active = null; delete st.skips[a.date];
  return log;
}

// ---------- Recovery ----------
export function recoveryFlags(r) {
  if (!r) return [];
  const f = [];
  if (r.sleep != null && r.sleep < 7) f.push('under 7 hours of sleep');
  if (r.quality != null && r.quality <= 2) f.push('poor sleep quality');
  if (r.energy != null && r.energy <= 2) f.push('low energy');
  if (r.soreness != null && r.soreness >= 4) f.push('strong soreness');
  if (r.fatigue != null && r.fatigue >= 4) f.push('high fatigue');
  return f;
}

// ---------- Moving older saves to the current plan ----------
// Meals that are still as first planned move to the fuller week.
export const updateMeals = week => { for (const [d, s, from, to] of MEAL_CHANGES) if (week[d]?.[s] === from) week[d][s] = to; return week; };
// Light sessions go on Tuesday and Thursday if those days are free and a full rest day stays.
export const addLight = map => { const m = { ...map }; for (const d of [2, 4]) if (!m[d] && Object.values(m).filter(Boolean).length < 6) m[d] = WEEK[d]; return m; };
// Moves an older plan to the balanced one. Only parts still as first planned change; swaps, loads and targets of the owner stay.
export function rebalance(sessions) {
  const items = s => sessions[s]?.items ?? [], fresh = (s, ex) => ({ ...SESSIONS[s].items.find(i => i.ex === ex) });
  const sets = (s, ex, from, to) => { const i = items(s).find(i => i.ex === ex); if (i?.sets === from) i.sets = to; };
  const swap = (s, from, to) => { const l = items(s), k = l.findIndex(i => i.ex === from); if (k >= 0 && !l.some(i => i.ex === to)) l[k] = fresh(s, to); };
  sets('A', 'backpack_rdl', 2, 3); sets('B', 'single_leg_bridge', 2, 3); sets('C', 'reverse_lunge', 3, 2); sets('C', 'backpack_curl', 3, 2);
  sets('S', 'wall_plank', 3, 2); sets('S', 'hollow_hold', 3, 2);
  swap('B', 'plank', 'side_plank'); swap('C', 'lateral_raise', 'y_raise');
  if (!sessions.L) sessions.L = JSON.parse(JSON.stringify(SESSIONS.L));
  if (sessions.S && !items('S').some(i => i.ex === 'bird_dog')) sessions.S.items.push(fresh('S', 'bird_dog'));
  for (const [s, old] of [['B', 'Back width and squat'], ['C', 'Arms, shoulders and whole body']]) if (sessions[s]?.focus === old) sessions[s].focus = SESSIONS[s].focus;
  return sessions;
}

// ---------- Recommendations ----------
const MAX_LOAD = 15, BIG_STEP = .25;
export const nextLoad = kg => kg + Math.max(0.5, Math.floor(kg * 0.1 * 2) / 2);
const history = (st, item) => st.logs.filter(l => !isLight(st, l.sid) && l.finishedAt > (item.since ?? 0))
  .sort((a, b) => b.finishedAt - a.finishedAt)
  .map(l => ({ log: l, item: l.items.find(x => x.ex === item.ex && x.sets.length) })).filter(x => x.item);
const topped = (h, it) => h.item.sets.length >= it.sets && h.item.sets.every(s => s.reps >= it.max) && h.item.difficulty != null && h.item.difficulty <= 3 && h.item.form !== 'poor' && !h.item.pain;
const under = (h, it) => h.item.sets.filter(s => s.reps < it.min).length > h.item.sets.length / 2;

export function recommendations(st, today) {
  const out = [], add = r => { if (!st.decisions[r.id] && !out.some(o => o.id === r.id)) out.push(r); };
  const flagsToday = recoveryFlags(st.recovery[today] ?? st.recovery[addDays(today, -1)]);
  const poor = flagsToday.length >= 2;
  const status = statusOn(st, today, today), light = isLight(st, sessionOn(st, today));

  // Pain always comes first and blocks progression for that exercise.
  for (const l of st.logs.filter(l => diffDays(l.date, today) <= 14)) for (const i of l.items) if (i.pain && !st.paused[i.ex])
    add({ id: `pain:${l.id}:${i.ex}`, kind: 'safety', title: `Pause ${i.name}`, why: `You reported pain on ${l.date}. Leave it out until it feels normal. Tell a parent or another adult you trust, and see a doctor or physio if it is sharp, swollen, or still there in a few days.`, action: { type: 'pause', ex: i.ex }, label: 'Pause exercise' });

  const recentPoor = Array.from({ length: 7 }, (_, n) => st.recovery[addDays(today, -n)]).filter(r => recoveryFlags(r).length >= 2).length;
  if (recentPoor >= 3) add({ id: `rough:${today.slice(0, 7)}:${Math.ceil(+today.slice(8) / 7)}`, kind: 'recovery', title: 'This looks like a rough week', why: `${recentPoor} of your last 7 check-ins showed two or more tired signs. Rest and food matter more than extra training now. If it continues, talk to a parent or a doctor.`, action: null });
  if (poor && status === 'today' && light)
    add({ id: `light:${today}`, kind: 'recovery', title: 'Rest today', why: `Your check-in showed ${flagsToday.join(' and ')}. The light session is optional, and rest helps more today.`, action: { type: 'skip', date: today }, label: 'Take a rest day' });
  else if (poor && status === 'today' && !st.lighter[today])
    add({ id: `light:${today}`, kind: 'recovery', title: 'Go lighter today', why: `Your check-in showed ${flagsToday.join(' and ')}. This takes one set off each exercise, today only.`, action: { type: 'lighter', date: today }, label: 'Make it lighter' });

  const last = st.logs.filter(l => !isLight(st, l.sid)).sort((a, b) => b.finishedAt - a.finishedAt)[0];
  const gap = last ? diffDays(last.date, today) : 0;
  if (gap >= 14 && status === 'today' && !light && !st.lighter[today] && !poor)
    add({ id: `gap:${today}`, kind: 'schedule', title: 'Ease back in', why: `Your last logged workout was ${gap} days ago. Start one set lighter. There is nothing to make up.`, action: { type: 'lighter', date: today }, label: 'Make it lighter' });

  const y = addDays(today, -1);
  if (statusOn(st, y, today) === 'missed') {
    const ok = (status === 'rest' || (light && status !== 'done')) && !busy(st, addDays(today, 1));
    add({ id: `missed:${y}`, kind: 'schedule', title: ok ? 'Do yesterday\'s session today?' : 'Missed one? Just carry on', why: ok ? 'Today and tomorrow are both free, so there is room to recover. Skipping it is fine too.' : 'Do your next session as planned. Do not add sets or give up a rest day.', action: ok ? { type: 'move', from: y, to: today } : null, label: 'Move to today' });
  }

  for (const s of Object.values(st.plan.sessions).filter(s => s.kind !== 'light')) for (const it of s.items) {
    if (st.paused[it.ex]) continue;
    const e = EX[it.ex], h = history(st, it); if (!h.length || !e) continue;
    const taken = s.items.map(i => i.ex), key = `${s.id}:${it.ex}:${h[0].log.id}`;
    if (h[0].item.pain) continue;
    if (h[0].item.difficulty === 5 || (h.length > 1 && under(h[0], it) && under(h[1], it))) {
      const why = h[0].item.difficulty === 5 ? 'You rated it 5 out of 5 last time.' : `You were under ${it.min} on most sets in your last two sessions.`;
      const to = e.easier && canDo(e.easier, st.equipment) && !taken.includes(e.easier) && !st.paused[e.easier] ? e.easier : null;
      const lower = isKit(it.ex) && st.kit ? stepLoad(st.kit, it.ex, it.load, -1) : Math.max(1, it.load - 1);
      if (e.load && it.load > 2 && lower < it.load) add({ id: 'down:' + key, kind: 'training', title: `${e.name}: use less weight`, why: `${why} Dropping from ${it.load} to ${lower} kg keeps your form clean.`, action: { type: 'edit', sid: s.id, ex: it.ex, set: { load: lower } }, label: 'Accept' });
      else if (to) add({ id: 'down:' + key, kind: 'training', title: `Switch ${e.name} to ${EX[to].name}`, why: `${why} The easier version builds the same movement.`, action: { type: 'edit', sid: s.id, ex: it.ex, set: { ex: to, ...targetFor(to, st.kit) } }, label: 'Accept' });
      else { const min = Math.max(e.type === 'hold' ? 5 : 3, it.min - (e.type === 'hold' ? 5 : 2)); if (min < it.min) add({ id: 'down:' + key, kind: 'training', title: `${e.name}: aim for fewer`, why: `${why} A lower target lets you finish every set well.`, action: { type: 'edit', sid: s.id, ex: it.ex, set: { min, max: Math.max(min + 2, it.max - 2) } }, label: 'Accept' }); }
      continue;
    }
    if (poor || h.length < 2 || !topped(h[0], it) || !topped(h[1], it)) continue;
    const why = `You hit the top of the range on every set in two sessions in a row, with difficulty 3 or lower.`;
    const cur = Math.min(...h[0].item.sets.map(x => x.load ?? 0));
    // Plates allow only certain weights. When the next one is a big jump, earn it with more reps first, then start the range again.
    const up = isKit(it.ex) && st.kit ? stepLoad(st.kit, it.ex, cur, 1) : null;
    if (up > cur) {
      if ((up - cur) / cur > BIG_STEP && it.max < 15) add({ id: 'up:' + key, kind: 'training', title: `${e.name}: aim for ${it.min + 2} to ${it.max + 2}`, why: `${why} The next weight your plates can make is ${up} kg, which is a big step, so build a few more reps first.`, action: { type: 'edit', sid: s.id, ex: it.ex, set: { min: it.min + 2, max: it.max + 2 } }, label: 'Accept' });
      else add({ id: 'up:' + key, kind: 'training', title: `${e.name}: ${cur} to ${up} kg`, why: `${why} This is the next weight your plates can make.`, action: { type: 'edit', sid: s.id, ex: it.ex, set: { load: up, ...(it.max > 12 ? { min: 8, max: 12 } : {}) } }, label: 'Accept' });
    } else if (e.load && up == null && cur > 0 && nextLoad(cur) <= MAX_LOAD) add({ id: 'up:' + key, kind: 'training', title: `${e.name}: ${cur} to ${nextLoad(cur)} kg`, why: `${why} A small step is enough.`, action: { type: 'edit', sid: s.id, ex: it.ex, set: { load: nextLoad(cur) } }, label: 'Accept' });
    else if (e.harder && canDo(e.harder, st.equipment) && !taken.includes(e.harder) && !st.paused[e.harder]) add({ id: 'up:' + key, kind: 'training', title: `Move up to ${EX[e.harder].name}`, why: `${why} The target range starts lower because it is harder.`, action: { type: 'edit', sid: s.id, ex: it.ex, set: { ex: e.harder, ...targetFor(e.harder, st.kit) } }, label: 'Accept' });
    else { const cap = e.type === 'hold' ? 60 : 20, step = e.type === 'hold' ? 5 : 2; if (it.max + step <= cap) add({ id: 'up:' + key, kind: 'training', title: `${e.name}: aim for ${it.min + step} to ${it.max + step}`, why, action: { type: 'edit', sid: s.id, ex: it.ex, set: { min: it.min + step, max: it.max + step } }, label: 'Accept' }); }
  }

  if (st.plan.rev !== PLAN_REV) add({ id: 'plan:balance', kind: 'training', title: 'Use the new plan', why: 'It adds work for your posture, the sides of your waist and the backs of your legs, optional light days on Tuesday and Thursday if they are free, and more filling snacks on four days. Your weights, swaps and history stay.', action: { type: 'balance' }, label: 'Accept' });
  const all = Object.values(st.plan.sessions).flatMap(s => s.items.map(i => [s.id, i]));
  const has = x => all.some(([, i]) => i.ex === x);
  const pd = all.find(([, i]) => i.ex === 'floor_pulldown');
  if (st.equipment.pullup_bar && pd && !has('chin_up') && !has('chin_up_negative') && !st.paused.chin_up_negative)
    add({ id: 'equip:bar', kind: 'training', title: 'Add slow chin-up lowering', why: 'You now have a mounted pull-up bar. This builds pull-ups faster than the floor version.', action: { type: 'edit', sid: pd[0], ex: 'floor_pulldown', set: { ex: 'chin_up_negative', ...targetFor('chin_up_negative') } }, label: 'Accept' });
  if (!st.kit) add({ id: 'kit:setup', kind: 'training', title: 'Set up your weight kit', why: 'If you have the 15 kg kit, check its plates once. The app then plans weights you can really build and shows what goes on each end.', action: { type: 'open', to: 'kit' }, label: 'Check my kit' });
  const kp = kitPlan(st);
  if (kp.length) add({ id: 'kit:plan', kind: 'training', title: 'Train with your weight kit', why: `${kp.map(c => `${EX[c.to].name} (${c.set.load} kg${EX[c.to].hands === 2 ? ' in each hand' : ''}) for ${EX[c.ex].name.toLowerCase()}`).join(', ')}. Sets and rest days stay the same, and so do your push-ups and other bodyweight work.`, action: { type: 'kit' }, label: 'Accept' });
  const order = { safety: 0, recovery: 1, schedule: 2, training: 3, meals: 4 };
  return out.sort((a, b) => order[a.kind] - order[b.kind]);
}

export function applyRecommendation(st, rec, today, now) {
  const a = rec.action;
  if (a?.type === 'pause') st.paused[a.ex] = today;
  if (a?.type === 'lighter') st.lighter[a.date] = true;
  if (a?.type === 'move') { const err = moveSession(st, a.from, a.to, today); if (err) return err; }
  if (a?.type === 'balance') { rebalance(st.plan.sessions); setWeekMap(st, addLight(st.plan.weeks.at(-1).map), today); updateMeals(st.meals.week); st.plan.rev = PLAN_REV; }
  if (a?.type === 'kit') useKit(st, now);
  if (a?.type === 'skip') st.skips[a.date] = true;
  if (a?.type === 'edit') {
    const it = st.plan.sessions[a.sid]?.items.find(i => i.ex === a.ex); if (!it) return 'That exercise is no longer in your plan.';
    Object.assign(it, a.set, { since: now });
  }
  if (a?.type === 'meal') (st.meals.overrides[a.date] ??= {})[a.slot] = a.recipe;
  st.decisions[rec.id] = 'accepted';
  st.changes.push({ date: today, text: rec.title, why: rec.why });
  return null;
}
export const dismissRecommendation = (st, rec) => { st.decisions[rec.id] = 'declined'; };

// ---------- Statistics: logged data only ----------
export function weeklyCounts(st, mondayIso, weeks = 8) {
  return Array.from({ length: weeks }, (_, k) => {
    const from = addDays(mondayIso, -7 * (weeks - 1 - k)), to = addDays(from, 6);
    const l = st.logs.filter(x => x.date >= from && x.date <= to);
    return { from, sessions: l.length, minutes: l.reduce((t, x) => t + x.durationMin, 0) };
  });
}
export function consistency(st, today, days = 28) {
  let planned = 0, done = 0;
  for (let n = 1; n <= days; n++) { const s = statusOn(st, addDays(today, -n), today); if (s === 'rest') continue; planned++; if (s === 'done') done++; }
  if (statusOn(st, today, today) === 'done') { planned++; done++; }
  return { planned, done };
}
const areaCount = list => Object.fromEntries(AREAS.map(([k, , , m]) => [k, list.reduce((t, [ex, n]) => t + ((MUSCLES[ex] ?? '').split(' ').some(x => m.includes(x)) ? n : 0), 0)]));
// Sets per body area: planned in a normal week, and really logged in the week starting on that Monday.
// Light days are left out, because they are recovery and not training volume.
const hardDays = st => Object.values(st.plan.weeks.at(-1).map).filter(sid => !isLight(st, sid));
export const plannedAreas = st => areaCount(hardDays(st).flatMap(sid => buildItems(st, sid).map(i => [i.ex, i.sets])));
// Planned weekly sets on opposite sides of the body, so neither side runs ahead.
export const balance = st => { const n = m => hardDays(st).flatMap(sid => buildItems(st, sid)).reduce((t, i) => t + ((MUSCLES[i.ex] ?? '').split(' ').includes(m) ? i.sets : 0), 0);
  return { push: n('triceps'), pull: n('back'), front: n('quads'), back: n('hams') }; };
export const loggedAreas = (st, mon) => areaCount(st.logs.filter(l => !isLight(st, l.sid) && l.date >= mon && l.date <= addDays(mon, 6)).flatMap(l => l.items.map(i => [i.ex, i.sets.length])));
export const logAreas = l => areaCount(l.items.map(i => [i.ex, i.sets.length]));
// Rough rest estimate per area, 0 to 100. Six or more sets start at 0 and climb back over 48 hours. A guide, not a measurement.
export function restedAreas(st, now) {
  const left = Object.fromEntries(AREAS.map(([k]) => [k, 0]));
  for (const l of st.logs.filter(l => !isLight(st, l.sid))) { const h = Math.max(0, (now - l.finishedAt) / 36e5); if (h >= 48) continue; const c = logAreas(l); for (const k in left) left[k] += Math.min(1, c[k] / 6) * (1 - h / 48); }
  return Object.fromEntries(Object.entries(left).map(([k, v]) => [k, Math.round(100 * (1 - Math.min(1, v)))]));
}
// Best logged value. A weight counts only with 8 or more reps.
export const bestOf = (st, ex, kind) => Math.max(0, ...st.logs.flatMap(l => l.items.filter(i => i.ex === ex && !i.pain && i.form !== 'poor').flatMap(i => i.sets.map(s => kind === 'load' ? (s.reps >= 8 ? s.load ?? 0 : 0) : s.reps))));
// The kit version of a movement counts toward the same strength step. Shows the version that is in the plan.
export function milestone(st, ex, kind) { const k = kind === 'load' ? KIT_SWAPS[ex] : null, inPlan = Object.values(st.plan.sessions).some(s => s.items.some(i => i.ex === k)); return { ex: inPlan ? k : ex, best: Math.max(bestOf(st, ex, kind), k ? bestOf(st, k, kind) : 0) }; }
export const exerciseSeries = (st, ex) => [...st.logs].sort((a, b) => a.finishedAt - b.finishedAt).flatMap(l => {
  const i = l.items.find(x => x.ex === ex && x.sets.length);
  return i ? [{ date: l.date, best: Math.max(...i.sets.map(s => s.reps)), load: Math.max(...i.sets.map(s => s.load ?? 0)) }] : [];
});
