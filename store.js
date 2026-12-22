// One versioned document in localStorage. Nothing here ever leaves the device.
import { SESSIONS, WEEK, ROUTINE, OLD_ROUTINE, START, PLAN_REV, KIT_REV } from './data/program.js';
import { MEAL_WEEK } from './data/meals.js';
import { EX } from './data/exercises.js';
import { rebalance, addLight, updateMeals, cleanKit, addKit } from './logic/training.js';
import { isDate, startFor } from './logic/dates.js';
export const KEY = 'regimen.v1', PREV = 'regimen.v1.previous', VERSION = 1;
const clone = x => JSON.parse(JSON.stringify(x));
// The plan before the weight kit. Older saves are compared with this one.
export const plain = today => ({
  app: 'regimen', version: VERSION, createdOn: today, startDate: startFor(today, START), prep: {}, lastBackup: null,
  plan: { sessions: clone(SESSIONS), weeks: [{ from: startFor(today, START), map: clone(WEEK) }], rev: PLAN_REV },
  equipment: { chair: true, backpack: true, towel: true, pullup_bar: false, kit: false }, kit: null,
  overrides: {}, skips: {}, lighter: {}, paused: {}, logs: [], active: null, cook: null, decisions: {}, changes: [],
  meals: { week: clone(MEAL_WEEK), overrides: {} }, favorites: {}, restrictions: {}, grocery: {},
  recovery: {}, routine: clone(ROUTINE), routineDone: {},
  settings: { autoRest: true, clips: true, sound: true, vibrate: true, exam: false, accent: 'bone', textSize: 'normal',
    mealTimes: {}, reminders: { training: true, trainingTime: '15:30', morning: true, morningTime: '06:00', study: true, studyTime: '14:20', evening: true, eveningTime: '20:30' } }
});
export const fresh = today => { const s = plain(today); addKit(s); return s; };
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const bad = m => { throw new Error(m); };
const num = x => typeof x === 'number' && Number.isFinite(x);
export function validate(d, today) {
  if (!isObj(d) || d.app !== 'regimen') bad('This is not a Regimen backup file.');
  if (!num(d.version) || d.version > VERSION) bad('This backup is from a newer version of the app.');
  const base = plain(today), out = { ...base, ...d };
  for (const k of ['equipment', 'overrides', 'skips', 'lighter', 'paused', 'decisions', 'favorites', 'restrictions', 'grocery', 'recovery', 'routineDone', 'settings', 'meals', 'plan', 'routine', 'prep']) if (!isObj(out[k])) bad(`The backup has a damaged section: ${k}.`);
  out.settings = { ...base.settings, ...out.settings, reminders: { ...base.settings.reminders, ...out.settings.reminders } };
  if (!isObj(out.cook) || !isObj(out.cook.timers) || !num(out.cook.step)) out.cook = null;
  if (!Array.isArray(out.logs) || !Array.isArray(out.changes)) bad('The backup has a damaged workout history.');
  for (const l of out.logs) if (!isObj(l) || typeof l.id !== 'string' || !isDate(l.date) || !num(l.finishedAt) || !num(l.durationMin) || !Array.isArray(l.items) ||
    !l.items.every(i => isObj(i) && typeof i.ex === 'string' && Array.isArray(i.sets) && i.sets.every(s => isObj(s) && num(s.reps) && (s.load == null || num(s.load))))) bad('The backup has a damaged workout record.');
  if (!isObj(out.plan.sessions) || !Array.isArray(out.plan.weeks) || !out.plan.weeks.length || !out.plan.weeks.every(w => isDate(w.from) && isObj(w.map))) bad('The backup has a damaged training plan.');
  for (const s of Object.values(out.plan.sessions)) if (!isObj(s) || !Array.isArray(s.items) || !s.items.every(i => EX[i.ex] && num(i.sets) && num(i.min) && num(i.max) && num(i.rest))) bad('The backup has an unknown exercise in the plan.');
  for (const sid of [...out.plan.weeks.flatMap(w => Object.values(w.map)), ...Object.values(out.overrides)]) if (sid && !out.plan.sessions[sid]) bad('The backup schedule points to a missing session.');
  // Saves from before 1.2: with nothing logged, move to the new start date, and to the new plan unless it was edited.
  if (!d.startDate) {
    if (out.logs.length || out.active) out.startDate = out.plan.weeks[0].from;
    else { out.startDate = base.startDate; out.plan.weeks = [{ from: base.startDate, map: out.plan.weeks.at(-1).map }]; if (!out.changes.length) out.plan.sessions = base.plan.sessions; }
  }
  // Older saves with nothing logged and an unedited plan and schedule get the current plan and meals. Any other older plan gets a suggestion instead.
  if (out.plan.rev !== PLAN_REV && !out.logs.length && !out.active && JSON.stringify(rebalance(clone(out.plan.sessions))) === JSON.stringify(base.plan.sessions) && out.plan.weeks.length === 1 && JSON.stringify(addLight(out.plan.weeks[0].map)) === JSON.stringify(base.plan.weeks[0].map)) {
    out.plan.sessions = base.plan.sessions; out.plan.weeks[0].map = base.plan.weeks[0].map; out.plan.rev = PLAN_REV; if (isObj(out.meals.week)) updateMeals(out.meals.week);
  }
  if (!isDate(out.startDate)) bad('The backup has a damaged start date.');
  if (!isObj(out.meals.week) || !isObj(out.meals.overrides)) bad('The backup has a damaged meal plan.');
  out.routine = { ...base.routine, ...out.routine };
  for (const p of ['morning', 'afternoon', 'evening']) if (!Array.isArray(out.routine[p]) || !out.routine[p].every(isObj)) bad('The backup has a damaged routine.');
  for (const p of ['morning', 'evening']) if (JSON.stringify(out.routine[p].map(x => x.text)) === JSON.stringify(OLD_ROUTINE[p])) out.routine[p] = base.routine[p];
  if (out.active && (!isObj(out.active) || !Array.isArray(out.active.items) || !out.active.items.every(i => EX[i.ex] && Array.isArray(i.sets)))) out.active = null;
  if (out.active) { const a = out.active, r = a.rest; if (!isObj(r) || !num(r.total) || !(num(r.left) || num(r.endsAt))) a.rest = null; if (!Number.isInteger(a.idx) || a.idx < 0) a.idx = 0; if (!num(a.holdAt)) a.holdAt = null; }
  out.kit = cleanKit(out.kit);
  // Saves from before 1.10 get the kit once. An old plan first waits for its own update.
  if (out.kitRev !== KIT_REV && out.plan.rev === PLAN_REV) { const l = addKit(out); if (l.length) out.changes.push({ date: today, text: 'Added your weight kit to the plan', why: 'You asked for your weights in the plan. Undo it in Settings by turning the kit off.' }); }
  return out;
}
export function load(storage, today) {
  const read = k => { const t = storage.getItem(k); return t ? validate(JSON.parse(t), today) : null; };
  try { const s = read(KEY); return { state: s ?? fresh(today), problem: null, isNew: !s }; }
  catch {
    try { const s = read(PREV); if (s) return { state: s, problem: 'Your latest save was damaged, so the previous one was restored.', isNew: false }; } catch { /* fall through */ }
    return { state: fresh(today), problem: 'Saved data could not be read. Restore a backup if you have one.', isNew: true, unreadable: true };
  }
}
// Returns true only after reading the data back.
export function save(storage, state) {
  try {
    const text = JSON.stringify(state), old = storage.getItem(KEY);
    if (old && old !== text) { try { storage.setItem(PREV, old); } catch { storage.removeItem(PREV); } }
    storage.setItem(KEY, text);
    return storage.getItem(KEY) === text;
  } catch { return false; }
}
export const exportText = st => JSON.stringify(st, null, 1);
export function importText(text, today) {
  let d; try { d = JSON.parse(text); } catch { throw new Error('This file is not readable JSON.'); }
  return validate(d, today);
}
