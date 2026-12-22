// Dates are local calendar days written as YYYY-MM-DD. Noon avoids daylight-saving problems.
const p = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const dow = s => parse(s).getDay();
export const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const monday = s => addDays(s, -((dow(s) + 6) % 7));
export const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && iso(parse(s)) === s;
export const fmt = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => parse(s).toLocaleDateString('en-GB', o);
export const startFor = (s, first) => s <= first ? first : dow(s) === 1 ? s : addDays(monday(s), 7);
