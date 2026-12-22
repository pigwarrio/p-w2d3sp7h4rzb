import { REC, RECIPES, SLOTS, ING } from '../data/meals.js';
import { addDays, dow } from './dates.js';
export const fits = (rec, restrictions) => !!rec && !rec.tags.some(t => restrictions[t]);
export const optionsFor = (st, slot) => RECIPES.filter(r => r.slots.includes(slot) && fits(r, st.restrictions));
// Returns { recipe, replaced, skipped }. A recipe that breaks a restriction is never returned.
export function mealOn(st, date, slot) {
  const id = st.meals.overrides[date]?.[slot] ?? st.meals.week[dow(date)]?.[slot];
  if (!id || id === 'none') return { recipe: null, skipped: true, replaced: false };
  if (fits(REC[id], st.restrictions)) return { recipe: REC[id], replaced: false, skipped: false };
  const o = optionsFor(st, slot);
  return { recipe: o.length ? o[dow(date) % o.length] : null, replaced: true, skipped: false };
}
export function setMeal(st, date, slot, id) {
  if (id !== 'none' && !fits(REC[id], st.restrictions)) return 'That recipe does not fit your food restrictions.';
  (st.meals.overrides[date] ??= {})[slot] = id; return null;
}
export function groceries(st, monday) {
  const sum = {};
  for (let n = 0; n < 7; n++) for (const s of SLOTS) {
    const m = mealOn(st, addDays(monday, n), s.id).recipe;
    if (m) for (const [k, q] of Object.entries(m.ing)) sum[k] = (sum[k] ?? 0) + q;
  }
  const g = st.grocery[monday] ?? {};
  return Object.entries(sum).map(([id, need]) => {
    need = Math.ceil(need); const e = g[id] ?? {};
    // A hand-edited amount applies only while the planned amount is the same.
    const qty = e.qty != null && e.base === need ? e.qty : need;
    return { ...ING[id], need, qty, edited: qty !== need, checked: !!e.checked, removed: !!e.removed };
  });
}
export const editGrocery = (st, monday, id, patch) => { const w = (st.grocery[monday] ??= {}); w[id] = { ...w[id], ...patch }; };
export function quickBreakfast(st, date) {
  if (!st.settings.exam || st.meals.overrides[date]?.breakfast) return null;
  const now = mealOn(st, date, 'breakfast').recipe, best = optionsFor(st, 'breakfast').sort((a, b) => a.mins - b.mins)[0];
  if (!now || !best || now.mins - best.mins < 5) return null;
  return { id: `meal:${date}`, kind: 'meals', title: `Quick breakfast: ${best.name}`, why: `Exam mode is on. This takes ${best.mins} minutes instead of ${now.mins}.`, action: { type: 'meal', date, slot: 'breakfast', recipe: best.id }, label: 'Swap' };
}
