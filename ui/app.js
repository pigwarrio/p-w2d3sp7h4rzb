import { EX, EXERCISES, EQUIPMENT, MUSCLES, AREAS } from '../data/exercises.js';
import { SOURCES, PREP, MILESTONES } from '../data/program.js';
import { REC, RECIPES, SLOTS, ING, RESTRICTIONS, BASICS } from '../data/meals.js';
import * as D from '../logic/dates.js';
import * as T from '../logic/training.js';
import * as N from '../logic/nutrition.js';
import { buildCalendar } from '../logic/calendar-file.js';
import * as Store from '../store.js';
import { figure, animate, demo, setMode, bodyIcon, bodyMap } from './figures.js';
import { chart } from './charts.js';
import { icon } from './icons.js';

const $ = s => document.querySelector(s), main = $('#main'), sheet = $('#sheet');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const today = () => D.iso(new Date());
const storage = (() => { try { return window.localStorage; } catch { return { getItem: () => null, setItem() { throw 0; }, removeItem() {} }; } })();
const boot = Store.load(storage, today());
let st = boot.state, ui = { week: D.monday(today()), day: today(), mealDay: today(), gWeek: D.monday(today()), q: '', pat: '', chartEx: '', part: '', hold: null }, saveOK = true, readOnly = !!boot.unreadable;

// Before the program starts, the calendar, meals and groceries open on the first week.
const homeDay = () => T.notStarted(st, today()) ? st.startDate : today(), homeWeek = () => D.monday(homeDay());
Object.assign(ui, { week: homeWeek(), mealDay: homeDay(), gWeek: homeWeek() });

// ---------- Saving and feedback ----------
function commit() {
  if (readOnly) return false;
  saveOK = Store.save(storage, st); showBanner(); return saveOK;
}
function showBanner(msg) {
  const b = $('#banner');
  b.textContent = readOnly ? 'Your saved data could not be read, so nothing is being overwritten. Go to More, then Settings, to restore a backup or reset.' : !saveOK ? 'Not saved. This device refused to store your data. Export a backup from Settings before closing.' : msg || '';
  b.hidden = !b.textContent;
}
let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };
const done = (m, r = true) => { const ok = commit(); if (r) render(); toast(ok ? m : 'Not saved on this device'); };
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
let onSheet = null;
function open(html) { sheet.innerHTML = html + '<button class="btn plain wide gap" data-act="close">Close</button>'; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
function ask(title, text, label, fn, danger) { onSheet = fn; open(`<h2>${esc(title)}</h2><p class="mid">${esc(text)}</p><button class="btn ${danger ? 'danger' : 'main'} wide gap" data-act="confirm">${esc(label)}</button>`); }

// ---------- Small pieces ----------
const top = (h, sub = '', back = '') => `${back ? `<a class="btn plain" style="margin:-.5rem 0 .3rem -.5rem" href="#${back}">Back</a>` : ''}<header class="top"><div><h1>${h}</h1>${sub ? `<p class="mid">${sub}</p>` : ''}</div></header>`;
const goal = (i, id = i.ex) => `${i.sets} x ${i.min}-${i.max}${EX[id]?.type === 'hold' ? ' s' : ''}${EX[id]?.side ? ' each side' : ''}${i.load ? `, ${i.load} kg` : ''}`;
const chips = (act, val, opts) => `<div class="chips">${opts.map(([v, l]) => `<button class="chip" data-act="${act}" data-v="${esc(v)}" aria-pressed="${String(val) === String(v)}">${esc(l)}</button>`).join('')}</div>`;
const toggle = (key, label, on, note = '') => `<label class="switch"><span class="grow">${esc(label)}${note ? `<br><span class="small muted">${esc(note)}</span>` : ''}</span><input type="checkbox" data-chg="${key}" ${on ? 'checked' : ''}></label>`;
const link = (h, t, s = '', e = '') => `<a class="item" href="#${h}"><span class="grow"><span>${esc(t)}</span>${s ? `<span class="small muted">${esc(s)}</span>` : ''}</span><span class="end">${esc(e)}</span></a>`;
const mealTime = s => st.settings.mealTimes[s.id] ?? s.time;
const STATUS = { done: 'Done', upcoming: 'Planned', today: 'Today', missed: 'Missed', skipped: 'Skipped', rest: 'Rest' };
const recHtml = r => `<div class="box"><h3>${esc(r.title)}</h3><p class="mid small" style="margin:.3rem 0 .7rem">${esc(r.why)}</p><div class="row">${r.action ? `<button class="btn" data-act="accept" data-id="${esc(r.id)}">${esc(r.label)}</button>` : ''}<button class="btn plain" data-act="decline" data-id="${esc(r.id)}">${r.action ? 'No thanks' : 'Got it'}</button></div></div>`;
const allRecs = () => { const m = N.quickBreakfast(st, today()); return [...T.recommendations(st, today()), ...(m && !st.decisions[m.id] ? [m] : [])]; };

// ---------- Screens ----------
const V = {};
// The bone card: the app's signature. Figures are printed on it in dark ink.
const card = (left, right, title, sub, action, figs = [], foot = ['', '']) => `<section class="card"><div class="in"><div class="line"><span>${left}</span><span>${right}</span></div><div class="c"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${figs.length ? `<div class="figs" aria-hidden="true">${figs.map(x => figure(x, 1)).join('')}</div>` : ''}${action ? `<div class="c">${action}</div>` : ''}${foot.some(Boolean) ? `<div class="line"><span>${foot[0]}</span><span>${foot[1]}</span></div>` : ''}</div></section>`;
const weekStrip = (w, sel) => `<div class="strip">${Array.from({ length: 7 }, (_, n) => D.addDays(w, n)).map(x => { const s = T.statusOn(st, x, today()); return `<a class="${s}" href="#day/${x}" ${x === sel ? 'aria-current="date"' : ''} aria-label="${esc(D.fmt(x))}, ${STATUS[s]}"><span>${D.fmt(x, { weekday: 'narrow' })}</span><b>${+x.slice(8)}</b><i>${s === 'done' ? icon('check') : ''}</i></a>`; }).join('')}</div>`;
const PARTS = [['morning', 'Morning'], ['afternoon', 'Afternoon'], ['evening', 'Evening']];
V.today = () => {
  const d = today(), sid = T.sessionOn(st, d), stat = T.statusOn(st, d, d), s = st.plan.sessions[sid], rs = allRecs(), r = st.recovery[d];
  const items = sid ? T.buildItems(st, sid, { short: st.settings.exam, lighter: st.lighter[d] }) : [], now = new Date(), hour = now.getHours(), clock = `${String(hour).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (!st.active && T.notStarted(st, d)) return prepView(d, hour);
  let next = null; for (let n = 1; n < 15 && !next; n++) { const x = D.addDays(d, n); if (T.sessionOn(st, x)) next = x; }
  const foot = [st.settings.exam ? 'Exam mode' : '', next ? `Next: ${esc(st.plan.sessions[T.sessionOn(st, next)].name)}, ${D.fmt(next, { weekday: 'long' })}` : ''], day = D.fmt(d, { day: 'numeric', month: 'long' }), figs = items.map(i => i.ex);
  const hero = st.active ? card(day, 'In progress', esc(st.plan.sessions[st.active.sid]?.name ?? 'Workout'), 'Your sets are saved.', '<a class="btn" href="#workout">Continue workout</a>', st.active.items.map(i => i.ex))
    : stat === 'done' ? card(day, 'Complete', 'Well done', 'Now eat, and let it work.', `<a class="btn plain" href="#log/${esc(T.logsOn(st, d).at(-1).id)}">See the workout</a>`, [], foot)
    : stat === 'today' ? card(day, `About ${T.estimate(items, st.settings.exam)} min`, esc(s.name), esc(s.focus), `<a class="btn" href="#day/${d}">Open workout</a>`, figs, foot)
    : card(day, stat === 'skipped' ? 'Skipped' : 'Recovery', 'Rest day', 'A walk or an easy bike ride is a good idea.', '', ['child_pose', 'cat_cow', 'hip_flexor', 'deep_squat_hold'], foot);
  const part = ui.part || (hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'), rd = st.routineDone[d] ?? [], steps = st.routine[part], n = steps.filter(i => rd.includes(i.id)).length;
  const coming = SLOTS.find(x => mealTime(x) >= clock)?.id, backup = st.logs.length >= 3 && (!st.lastBackup || D.diffDays(st.lastBackup, d) > 30);
  return `${top(hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening', D.fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}${hero}${weekStrip(D.monday(d), d)}
  ${rs.length ? `<h2>Suggested</h2>${rs.slice(0, 2).map(recHtml).join('')}${rs.length > 2 ? `<a class="btn plain" href="#suggestions">See all ${rs.length}</a>` : ''}` : ''}
  <div class="row between head"><h2>Routine</h2><span class="small mid num">${n} of ${steps.length} done</span></div><div class="seg" role="group" aria-label="Part of the day">${PARTS.map(([v, l]) => `<button data-act="part" data-v="${v}" aria-pressed="${v === part}">${l}</button>`).join('')}</div>
  <div class="list"><div class="bar thin"><i style="width:${steps.length ? n / steps.length * 100 : 0}%"></i></div>${steps.map(i => `<label class="item tick"><input type="checkbox" data-chg="routine" data-id="${esc(i.id)}" ${rd.includes(i.id) ? 'checked' : ''}><span class="grow">${esc(i.text)}</span><em class="end num">${esc(i.time)}</em></label>`).join('') || '<p class="muted" style="padding:1rem 0">No steps here. Add some in More, Daily routine.</p>'}</div>
  <h2>Meals</h2><div class="list">${SLOTS.map(x => mealRow(d, x, N.mealOn(st, d, x.id), x.id === coming)).join('')}</div>
  <h2>Recovery</h2><div class="list"><a class="item" href="#recovery"><span class="tile">${icon('recovery')}</span><span class="grow"><span>${r ? 'Checked in today' : 'How do you feel today?'}</span><span class="small muted">${r ? esc([r.sleep != null ? `${r.sleep} h sleep` : '', r.energy != null ? `energy ${r.energy}/5` : '', r.soreness != null ? `soreness ${r.soreness}/5` : ''].filter(Boolean).join(', ')) : 'Optional, takes 20 seconds'}</span></span>${icon('chevron')}</a></div>
  ${backup ? `<div class="box gap row between"><span class="grow small mid">${st.lastBackup ? `Last backup: ${D.fmt(st.lastBackup)}.` : 'No backup yet.'} Your data exists only on this device.</span><button class="btn" data-act="export">Back up</button></div>` : ''}`;
};
const prepView = (d, hour) => { const s0 = st.startDate, n = D.diffDays(d, s0), sid = T.sessionOn(st, s0), s = st.plan.sessions[sid], ready = PREP.filter(p => st.prep[p[0]]).length;
  return `${top(hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening', D.fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}
  ${card(D.fmt(s0, { day: 'numeric', month: 'long' }), n === 1 ? 'Tomorrow' : `In ${n} days`, `Starts ${D.fmt(s0, { weekday: 'long' })}`, s ? `First session: ${esc(s.name)}` : 'Your first week', `<a class="btn" href="#day/${s0}">See day one</a>`, sid ? T.buildItems(st, sid).map(i => i.ex) : [])}${weekStrip(D.monday(s0), '')}
  <div class="row between head"><h2>Get ready</h2><span class="small mid num">${ready} of ${PREP.length} done</span></div><div class="list"><div class="bar thin"><i style="width:${ready / PREP.length * 100}%"></i></div>${PREP.map(([k, t, h]) => `<div class="item"><label class="row grow nowrap tick" style="cursor:pointer;min-height:44px"><input type="checkbox" data-chg="prep" data-id="${k}" ${st.prep[k] ? 'checked' : ''}><span class="grow">${t}</span></label>${h ? `<a class="btn plain" href="#${h}" aria-label="Open: ${t}">Open</a>` : ''}</div>`).join('')}</div>
  <h2>What you are building</h2><div class="list"><a class="item" href="#physique"><span class="tile">${icon('physique')}</span><span class="grow"><span>The physique</span><span class="small muted">How the plan builds a lean, V-shaped body</span></span>${icon('chevron')}</a><a class="item" href="#mealweek"><span class="tile">${icon('dinner')}</span><span class="grow"><span>Meals for week one</span><span class="small muted">Every meal, Monday to Sunday</span></span>${icon('chevron')}</a><a class="item" href="#routine"><span class="tile">${icon('routine')}</span><span class="grow"><span>Daily routine</span><span class="small muted">Morning, afternoon and evening</span></span>${icon('chevron')}</a></div>
  <p class="small muted gap">You can change the start date in Settings.</p>`; };
V.physique = () => { const mon = D.monday(today()), plan = T.plannedAreas(st), log = T.loggedAreas(st, mon), wait = T.notStarted(st, today());
  return `${top('The physique', 'Lean, defined and V-shaped.', 'more')}<p class="mid">Wide shoulders and back make the waist look narrow. Chest, arms and abs add the detail. Legs keep it in balance. The plan gives each of them work every week.</p>
  <h2>${wait ? 'Sets in a normal week' : 'Sets this week'}</h2><div class="list">${AREAS.map(([k, l, why]) => `<div class="item area" style="cursor:default"><span class="grow"><span>${l}</span><span class="small muted">${why}</span>${wait ? '' : `<span class="bar" aria-hidden="true"><i style="width:${plan[k] ? Math.min(100, log[k] / plan[k] * 100) : 0}%"></i></span>`}</span><span class="end num">${wait ? plan[k] : `${log[k]} of ${plan[k]}`}</span></div>`).join('')}</div><p class="small muted" style="margin-top:.6rem">A set counts for every area it trains, so one push-up set counts for both chest and arms.</p>
  <h2>Strength behind the look</h2><div class="list">${MILESTONES.map(([ex, kind, st3]) => { const b = T.bestOf(st, ex, kind), u = kind === 'load' ? ' kg' : EX[ex].type === 'hold' ? ' s' : ' reps', nx = st3.find(x => x > b); return `<a class="item" href="#ex/${ex}"><span class="thumb">${figure(ex, 1)}</span><span class="grow"><span>${esc(EX[ex].name)}</span><span class="small muted">${b ? `Best ${b}${u}. ` : ''}${nx ? `Next goal: ${nx}${u}` : 'All three goals reached'}</span><span class="segs mini" aria-hidden="true">${st3.map(x => `<i class="${b >= x ? 'full' : ''}"></i>`).join('')}</span></span></a>`; }).join('')}</div><p class="small muted" style="margin-top:.6rem">Only clean, logged sets count. A weight counts from 8 reps.</p>
  <h2>What gets you there</h2><ul><li>Train on plan and log it. When you top the range twice with clean form, the app offers the next step.</li><li>Eat every planned meal, and more when you are hungry. Muscle needs food, so never cut meals to look leaner.</li><li>Sleep 8 to 10 hours. That is when the work turns into muscle.</li></ul>
  <h2>How long it takes</h2><p class="mid">Expect to get stronger within weeks and to see changes after some months. The finished look takes years, and much of it arrives as your body matures. Film physiques belong to grown men with trainers, lighting and a short peak for the camera. Build yours on strength, and let the look follow.</p>`; };
const mealRow = (d, x, m, next) => `<button class="item ${next ? 'next' : ''}" data-act="meal" data-d="${d}" data-v="${x.id}"><span class="tile">${icon(x.id)}</span><span class="grow"><span>${m.skipped ? 'Skipped' : m.recipe ? esc(m.recipe.name) : 'Nothing fits your restrictions'}</span><span class="small muted">${esc(x.name)}${next ? ', up next' : ''}${m.replaced && m.recipe ? ', changed to fit your restrictions' : ''}</span></span><span class="end num">${esc(mealTime(x))}</span></button>`;
V.suggestions = () => { const r = allRecs(); return top('Suggestions', 'Nothing changes unless you accept it.', 'today') + (r.map(recHtml).join('') || '<p class="mid">No suggestions right now. They appear as you log workouts and check-ins.</p>') + (st.changes.length ? `<h2>Accepted changes</h2><div class="list">${st.changes.slice(-30).reverse().map(c => `<div class="item" style="cursor:default"><span class="grow"><span>${esc(c.text)}</span></span><span class="end">${esc(D.isDate(c.date) ? D.fmt(c.date) : '')}</span></div>`).join('')}</div>` : ''); };

V.calendar = () => {
  const w = ui.week, d = today(), days = Array.from({ length: 7 }, (_, n) => D.addDays(w, n));
  return `${top('Calendar', `${D.fmt(w, { day: 'numeric', month: 'short' })} to ${D.fmt(days[6], { day: 'numeric', month: 'short', year: 'numeric' })}`)}
  <div class="row between nowrap" style="margin-bottom:.8rem"><button class="btn" data-act="week" data-v="-7">Earlier</button><button class="btn plain" data-act="week" data-v="0">This week</button><button class="btn" data-act="week" data-v="7">Later</button></div>
  ${weekStrip(w, d)}<p class="legend small muted"><span class="done"><i></i>Done</span><span class="upcoming"><i></i>Planned</span><span class="missed"><i></i>Missed</span><span class="rest"><i></i>Rest</span></p>
  <h2>Sessions</h2><div class="list">${days.filter(x => T.statusOn(st, x, d) !== 'rest').map(x => { const s = T.statusOn(st, x, d), l = T.logsOn(st, x)[0]; return link('day/' + x, l?.name ?? st.plan.sessions[T.sessionOn(st, x)].name, D.fmt(x, { weekday: 'long', day: 'numeric', month: 'short' }), STATUS[s]); }).join('') || '<p class="muted" style="padding:1rem 0">No sessions in this week.</p>'}</div>
  <h2>Workout history</h2><div class="list">${[...st.logs].sort((a, b) => b.finishedAt - a.finishedAt).slice(0, 60).map(l => link('log/' + l.id, l.name, `${l.items.reduce((t, i) => t + i.sets.length, 0)} sets, ${l.durationMin} min`, D.fmt(l.date))).join('') || '<p class="muted" style="padding:1rem 0">Completed workouts will appear here.</p>'}</div>`;
};
V.day = d => {
  if (!D.isDate(d)) return V.calendar();
  const now = today(), s = T.statusOn(st, d, now), sid = T.sessionOn(st, d), logs = T.logsOn(st, d), title = D.fmt(d, { weekday: 'long', day: 'numeric', month: 'long' });
  if (logs.length) return top(title, 'Completed', 'calendar') + `<div class="list">${logs.map(l => link('log/' + l.id, l.name, `${l.durationMin} min`, 'Open')).join('')}</div>`;
  if (!sid) return top(title, d < st.startDate ? 'Before the start' : 'Rest day', 'calendar') + `<p class="mid">${d < st.startDate ? `Your program starts on ${D.fmt(st.startDate, { weekday: 'long', day: 'numeric', month: 'long' })}.` : 'Rest is when your body adapts. Walk, ride a bike, play something, or do some light mobility work.'}</p>` + (d >= now ? `<h2>Move a session here</h2><div class="list">${Array.from({ length: 14 }, (_, n) => D.addDays(d, n - 7)).filter(x => ['upcoming', 'today', 'missed', 'skipped'].includes(T.statusOn(st, x, now))).map(x => `<button class="item" data-act="move" data-from="${x}" data-to="${d}"><span class="grow">${esc(st.plan.sessions[T.sessionOn(st, x)].name)}</span><span class="end">${D.fmt(x)}</span></button>`).join('')}</div>` : '');
  const p = st.plan.sessions[sid], opt = { lighter: st.lighter[d], short: st.settings.exam }, items = T.buildItems(st, sid, opt), left = p.items.length - T.buildItems(st, sid).length;
  return `${top(title, `${STATUS[s]}${opt.lighter ? '. Lighter today: one set less' : ''}${opt.short ? '. Exam mode: short version' : ''}`, 'calendar')}${card(`${items.length} exercises`, `About ${T.estimate(items, opt.short)} min`, esc(p.name), esc(p.focus), '', items.map(i => i.ex))}
  ${d <= now ? `<div class="row gap"><button class="btn main grow" data-act="start" data-d="${d}" data-short="${opt.short ? 1 : ''}">${d < now ? 'Log this workout now' : 'Start workout'}</button>${opt.short ? '' : `<button class="btn" data-act="start" data-d="${d}" data-short="1">Short, ${T.estimate(T.buildItems(st, sid, { short: true }), true)} min</button>`}</div>` : ''}
  <h2>Exercises</h2><div class="list">${items.map(i => `<a class="item" href="#ex/${i.ex}"><span class="thumb">${figure(i.ex, 1)}</span><span class="grow"><span>${esc(EX[i.ex].name)}</span><span class="small muted">${goal(i)}, rest ${i.rest} s${i.ex !== i.planned ? `. Replaces ${esc(EX[i.planned].name)}` : ''}</span></span></a>`).join('')}</div>
  ${left ? `<p class="small muted gap">${left} exercise${left > 1 ? 's' : ''} left out because of a pause or missing equipment.</p>` : ''}
  <h2>Before and after</h2><p class="mid">Warm up for 5 minutes: ${p.warmup.map(x => `<a href="#ex/${x}">${esc(EX[x].name.toLowerCase())}</a>`).join(', ')}, then one easy set of the first exercise.</p><p class="mid" style="margin-top:.5rem">Cool down for 4 minutes: ${p.cooldown.map(x => `<a href="#ex/${x}">${esc(EX[x].name.toLowerCase())}</a>`).join(', ')}.</p>
  <h2>Change this day</h2><div class="row"><button class="btn" data-act="pickmove" data-d="${d}">Move to another day</button><button class="btn" data-act="skip" data-d="${d}">${st.skips[d] ? 'Undo skip' : 'Skip'}</button></div>`;
};

// ---------- Guided workout ----------
V.workout = () => {
  const a = st.active; if (!a) return top('No workout running', 'Open a training day to start one.', 'calendar');
  const s = st.plan.sessions[a.sid], n = a.items.length;
  if (a.idx >= n) return finishView(a);
  const it = a.items[a.idx], e = EX[it.ex], hold = e.type === 'hold', prev = T.lastEntry(st, it.ex), allDone = it.sets.every(x => x.done);
  autoFilm(e);
  return `<div class="row between nowrap"><span class="small mid num">${a.idx + 1} of ${n}. <span id="clock"></span></span><span class="row nowrap"><button class="btn plain" data-act="pause">${a.pausedAt ? 'Resume' : 'Pause'}</button><button class="btn plain" data-act="leave">Exit</button></span></div>
  <div class="reel" role="group" aria-label="Exercises in this workout">${a.items.map((x, k) => `<button data-act="jump" data-k="${k}" ${k === a.idx ? 'aria-current="step"' : ''} aria-label="${esc(EX[x.ex].name)}${x.sets.every(y => y.done) ? ', done' : ''}">${figure(x.ex, 1)}${x.sets.every(y => y.done) ? `<i>${icon('check')}</i>` : ''}<span class="bar"><i style="width:${x.sets.filter(y => y.done).length / x.sets.length * 100}%"></i></span></button>`).join('')}</div>
  ${a.idx === 0 && !it.sets.some(x => x.done) ? `<p class="box small mid" style="margin-bottom:1rem">Warm up first: ${s ? s.warmup.map(x => esc(EX[x].name.toLowerCase())).join(', ') : 'easy movement'}, about 5 minutes. Stop any exercise that causes sharp pain, dizziness or chest pain, and tell an adult.</p>` : ''}
  <h1>${esc(e.name)}</h1><p class="mid" style="margin:.3rem 0 .8rem">Aim for ${goal({ ...it.target })}</p>
  ${ui.film === it.ex && e.video ? film(e) : demo(it.ex) + film(e)}
  <p class="small mid" style="margin-top:.7rem">${esc(e.steps[0])} ${esc(e.steps[1] ?? '')}</p>
  <div class="row"><button class="btn plain" style="margin-left:-.5rem" data-act="how">Full instructions</button><button class="btn plain" data-act="swapnow">Swap</button><button class="btn plain" data-act="skipex">Skip</button></div>
  <p class="small muted">${prev ? `Last time, ${D.fmt(prev.log.date)}: ${prev.item.sets.map(x => x.reps + (x.load ? ` at ${x.load} kg` : '')).join(', ')}` : 'First time. Stop with about 2 good reps left.'}</p>
  <div class="sets gap"><div class="set ${e.load ? '' : 'noload'} small muted" style="border:0;padding:0"><span></span><span>${hold ? 'Seconds' : 'Reps'}${e.side ? ' per side' : ''}</span>${e.load ? '<span>Weight, kg</span>' : ''}<span></span></div>
  ${it.sets.map((x, k) => `<div class="set ${e.load ? '' : 'noload'}"><span class="muted num">${k + 1}</span>${stepper('reps', k, x.reps, hold ? 'seconds' : 'reps')}${e.load ? stepper('load', k, x.load, 'kg') : ''}<button class="ok" data-act="set" data-k="${k}" aria-pressed="${x.done}" aria-label="Set ${k + 1} done">${x.done ? 'Done' : 'Log'}</button></div>`).join('')}</div>
  <div class="row"><button class="btn plain" style="margin-left:-.5rem" data-act="addset">Add set</button>${it.sets.length > 1 ? '<button class="btn plain" data-act="delset">Remove set</button>' : ''}${hold ? `<button class="btn" data-act="hold">${ui.hold ? 'Stop and fill in' : 'Time a hold'}</button><span id="holdt" class="num"></span>` : ''}</div>
  ${it.sets.some(x => x.done) ? `<h2>How was it?</h2><p class="small mid" style="margin-bottom:.4rem">Difficulty: 1 easy, 5 could not do more</p>${chips('diff', it.difficulty, [1, 2, 3, 4, 5].map(x => [x, x]))}<p class="small mid" style="margin:.8rem 0 .4rem">Form</p>${chips('form', it.form, [['good', 'Clean'], ['poor', 'Got sloppy']])}<div class="gap">${toggle('pain', 'I felt pain', it.pain, 'Not normal muscle burn')}</div>${it.pain ? '<p class="bad small" style="margin-top:.6rem">Stop this exercise now. Tell a parent or another adult. If it is sharp or does not go away, see a doctor.</p>' : ''}<label class="f gap">Note, optional<input data-chg="exnote" maxlength="300" value="${esc(it.note)}"></label>` : ''}
  <div class="row gap">${a.idx ? '<button class="btn" data-act="go" data-v="-1">Previous</button>' : ''}<button class="btn ${allDone ? 'main' : ''} grow" data-act="go" data-v="1">${a.idx === n - 1 ? 'Finish' : `Next: ${esc(EX[a.items[a.idx + 1].ex].name)}`}</button></div>
  ${a.rest ? restHtml(a.rest) : `<button class="btn plain wide gap" data-act="rest">Start ${it.rest} s rest</button>`}`;
};
const stepper = (f, k, v, l) => `<span class="step"><button data-act="step" data-f="${f}" data-k="${k}" data-v="-1" aria-label="Less ${l}">−</button><input type="number" inputmode="decimal" data-chg="setval" data-f="${f}" data-k="${k}" value="${v}" aria-label="Set ${k + 1} ${l}"><button data-act="step" data-f="${f}" data-k="${k}" data-v="1" aria-label="More ${l}">+</button></span>`;
const restHtml = r => `<div class="rest" role="group" aria-label="Rest timer"><div class="row between"><b class="num" id="restt">${mmss(restLeft(r))}</b><span class="row"><button class="btn plain" data-act="restplus">+15 s</button><button class="btn plain" data-act="restreset">Reset</button><button class="btn" data-act="restpause">${r.left != null ? 'Resume' : 'Pause'}</button><button class="btn plain" data-act="restend">End</button></span></div></div>`;
const restLeft = r => r.left ?? Math.max(0, Math.ceil((r.endsAt - Date.now()) / 1000));
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const finishView = a => { const sets = a.items.reduce((t, i) => t + i.sets.filter(x => x.done).length, 0), s = st.plan.sessions[a.sid];
  return `${top('Finish up', `${sets} set${sets === 1 ? '' : 's'} in <span id="clock"></span>`)}<div class="list">${a.items.map(i => { const x = i.sets.filter(y => y.done); return `<div class="item" style="cursor:default"><span class="grow">${esc(EX[i.ex].name)}</span><span class="end num">${x.length ? x.map(y => y.reps).join(', ') : 'Not done'}</span></div>`; }).join('')}</div>
  <p class="mid gap">Cool down: ${s ? s.cooldown.map(x => esc(EX[x].name.toLowerCase())).join(', ') : 'easy stretching'}. Then have your shake or snack.</p><label class="f gap">Workout note, optional<textarea data-chg="wnote" rows="2" maxlength="600">${esc(a.note)}</textarea></label>
  <div class="row gap"><button class="btn" data-act="go" data-v="-1">Go back</button><button class="btn main grow" data-act="finish">Save workout</button></div>`; };

// Body pictures of the areas a workout trained, strongest first. The percentage is relative to the most-trained area.
const hitTiles = l => { const c = T.logAreas(l), max = Math.max(...Object.values(c)); return max ? `<h2>Muscles you worked</h2><div class="hits">${AREAS.filter(([k]) => c[k]).sort((a, b) => c[b[0]] - c[a[0]]).map(([k, n]) => `<div>${bodyIcon(k, true)}<b>${n}</b><span class="small muted num">${c[k]} set${c[k] === 1 ? '' : 's'}</span></div>`).join('')}</div>` : ''; };
V.log = id => {
  const l = st.logs.find(x => x.id === id); if (!l) return top('Workout not found', '', 'calendar');
  return `${top(esc(l.name), `${D.fmt(l.date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${l.durationMin} min${l.short ? ', short version' : ''}${l.lighter ? ', lighter' : ''}`, 'calendar')}${hitTiles(l)}<h2>Exercises</h2>
  ${l.items.map((i, n) => `<div class="box"><div class="row between nowrap"><h3 class="grow">${esc(i.name ?? EX[i.ex]?.name ?? i.ex)}</h3><button class="btn plain" data-act="editlog" data-id="${esc(id)}" data-n="${n}">Edit</button></div><p class="num">${i.sets.length ? esc(i.sets.map(s => s.reps + (EX[i.ex]?.type === 'hold' ? ' s' : '') + (s.load ? ` at ${s.load} kg` : '')).join(', ')) : '<span class="muted">Not done</span>'}</p><p class="small muted">${[i.difficulty ? `Difficulty ${+i.difficulty}/5` : '', i.form === 'poor' ? 'form got sloppy' : '', i.pain ? 'pain reported' : ''].filter(Boolean).join(', ')}${i.note ? `<br>${esc(i.note)}` : ''}</p></div>`).join('')}
  ${l.note ? `<p class="mid gap">${esc(l.note)}</p>` : ''}<div class="row gap"><button class="btn" data-act="editdur" data-id="${esc(id)}">Edit duration and note</button><button class="btn plain danger" data-act="dellog" data-id="${esc(id)}">Delete workout</button></div>`;
};

// ---------- Library ----------
const planIds = () => new Set(Object.values(st.plan.sessions).flatMap(s => [...T.buildItems(st, s.id).map(i => i.ex), ...s.items.map(i => i.ex), ...s.warmup, ...s.cooldown]));
V.library = () => { const q = ui.q.toLowerCase(), mine = planIds(), area = AREAS.find(x => x[0] === ui.pat);
  const l = EXERCISES.filter(e => (ui.all || q || mine.has(e.id)) && (!area || (MUSCLES[e.id] ?? '').split(' ').some(m => area[3].includes(m))) && (!ui.own || T.canDo(e.id, st.equipment)) && (!q || (e.name + e.primary + e.secondary + e.pattern).toLowerCase().includes(q)));
  return `${top('Exercises', q || ui.all ? `${l.length} of ${EXERCISES.length} exercises` : `${l.length} in your plan`, 'more')}<div class="muscles" role="group" aria-label="Muscle">${[['', 'All'], ...AREAS].map(([k, n]) => `<button data-act="area" data-v="${k}" aria-pressed="${ui.pat === k}">${bodyIcon(k)}<span>${n}</span></button>`).join('')}</div>
  <label class="f gap">Search by name or muscle<input type="search" id="q" data-inp="q" value="${esc(ui.q)}"></label>
  <div class="cards gap">${l.map(e => `<a class="xc" href="#ex/${e.id}"><span class="thumb">${figure(e.id, 1)}</span><b>${esc(e.name)}</b><span class="small muted">${esc(e.primary)}${st.paused[e.id] ? '. Paused' : ''}</span>${e.video ? '<i class="hasvid" role="img" aria-label="Has a video"></i>' : ''}</a>`).join('') || '<p class="muted" style="padding:1rem 0">Nothing matches. Try another word or muscle.</p>'}</div>
  <div class="gap">${toggle('all', 'Show every exercise, not only my plan', ui.all)}${toggle('own', 'Only what I can do', ui.own)}</div>`; };
// The clip loads from YouTube only after a tap. Timed clips loop between their start and end.
// Clips behave like a GIF: they start by themselves, silent, and repeat. Off in Settings, offline, or when the phone asks for less motion.
const autoFilm = e => { if (st.settings.clips && e.video && !ui.noFilm && navigator.onLine && !matchMedia('(prefers-reduced-motion: reduce)').matches) ui.film = e.id; };
const film = e => { if (!e.video) return ''; const [id, by, from = 0, to = 0, note = ''] = e.video;
  return `<div class="film gap">${ui.film === e.id ? `<div class="video"><iframe data-from="${from}" data-to="${to}" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&cc_load_policy=0&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${to ? `&start=${from}` : ''}" title="${esc(e.name)}, video by ${esc(by)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : `<button class="btn main wide" data-act="film" data-id="${e.id}">Watch the video</button>`}<p class="small muted" style="margin-top:.4rem">${note ? esc(note) + ' ' : ''}By ${esc(by)}, loads from YouTube. <a href="https://www.youtube.com/watch?v=${id}${from ? `&t=${from}s` : ''}" target="_blank" rel="noopener noreferrer">Open in YouTube</a></p>${ui.film === e.id ? '<button class="btn plain" style="margin-left:-.5rem" data-act="unfilm">Show the drawing instead</button>' : ''}</div>`; };
const YT = 'https://www.youtube-nocookie.com';
document.addEventListener('load', e => { const f = e.target; if (f.tagName === 'IFRAME' && f.dataset.from) f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', YT); }, true);
addEventListener('message', e => { if (e.origin !== YT) return; const f = [...document.querySelectorAll('.video iframe')].find(x => x.contentWindow === e.source); if (!f) return;
  let d; try { d = JSON.parse(e.data); } catch { return; } const from = +f.dataset.from, to = +f.dataset.to, t = d.info?.currentTime, over = d.info?.playerState === 0 || (to && t >= to && t < to + 5);
  if (!over || Date.now() - (f.again ?? 0) < 1500) return; f.again = Date.now();
  for (const [func, args] of [['seekTo', [from, true]], ['playVideo', []]]) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), YT); });
const exBody = (e, inSheet) => `${!inSheet && ui.film === e.id ? film(e) : `${demo(e.id)}<p class="small muted" style="margin-top:.5rem">${e.id === 'lateral_raise' ? 'Front view' : 'Side view'}, at the speed you should move.${MUSCLES[e.id] ? ' Red shows the muscles doing the work.' : ''}</p>${e.video && !inSheet ? film(e) : ''}`}
  ${e.video ? '' : `<p style="margin-top:.5rem"><a href="https://www.youtube.com/results?search_query=${encodeURIComponent('how to ' + e.name + ' proper form')}" target="_blank" rel="noopener noreferrer">Search YouTube for demonstrations</a></p>`}
  <h2>How to do it</h2><p>${esc(e.start)}</p><ol>${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="mid">Breathing: ${esc(e.breath)}</p>
  <h2>Watch out for</h2><ul>${e.mistakes.map(s => `<li>${esc(s)}</li>`).join('')}</ul><p>${esc(e.safety)}</p>`;
V.ex = id => { const e = EX[id]; if (!e) return top('Exercise not found', '', 'library'); const l = x => `<a href="#ex/${x}">${esc(EX[x].name)}</a>`;
  autoFilm(e);
  return `${top(esc(e.name), `${esc(e.pattern)}, level ${e.level} of 4`, 'library')}${st.paused[id] ? `<div class="box" style="margin-bottom:1rem"><p>Paused since ${esc(st.paused[id])}. Bring it back only when it feels completely normal.</p><button class="btn gap" data-act="unpause" data-id="${id}">Bring it back</button></div>` : ''}${exBody(e)}
  <h2>Details</h2><table><tr><th>Main muscles</th><td>${esc(e.primary)}</td></tr><tr><th>Also works</th><td>${esc(e.secondary)}</td></tr><tr><th>Equipment</th><td>${e.equip.map(x => EQUIPMENT[x] + (st.equipment[x] ? '' : ' (you do not have this)')).join(', ') || 'None'}</td></tr><tr><th>Easier</th><td>${e.easier ? l(e.easier) : 'Fewer reps, a smaller range or a shorter hold'}</td></tr><tr><th>Harder</th><td>${e.harder ? l(e.harder) : 'Slower lowering or a longer pause'}</td></tr><tr><th>Alternatives</th><td>${e.alts.map(l).join(', ') || 'Any mobility move for the same area'}</td></tr></table>`; };

// ---------- Meals ----------
V.meals = () => { const d = ui.mealDay, w = D.monday(d), days = Array.from({ length: 7 }, (_, n) => D.addDays(w, n)), train = !!T.sessionOn(st, d);
  return `${top('Meals', 'Eat to hunger. Take more when you want more.')}<div class="row between nowrap" style="margin-bottom:.8rem"><button class="btn" data-act="mweek" data-v="-7">Earlier</button><button class="btn plain" data-act="mweek" data-v="0">Today</button><button class="btn" data-act="mweek" data-v="7">Later</button></div>
  <div class="week">${days.map(x => `<button class="day ${x === d ? 'sel' : 'off'}" style="min-height:58px" data-act="mday" data-v="${x}" aria-pressed="${x === d}"><span>${D.fmt(x, { weekday: 'short' })}</span><b>${+x.slice(8)}</b></button>`).join('')}</div>
  <h2>${D.fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</h2><div class="list">${SLOTS.map(x => mealRow(d, x, N.mealOn(st, d, x.id))).join('')}</div>
  <p class="small mid gap">${train ? `Training day: eat lunch 1.5 to 2 hours before you train, and have the shake afterwards.` : 'Rest day: eat normally. Your body is still building.'} Drink water through the day, and more when it is hot.</p>
  <div class="row gap"><a class="btn main" href="#groceries">Grocery list</a><a class="btn" href="#recipes">All recipes</a><a class="btn" href="#cooking">Cooking basics</a><a class="btn" href="#mealweek">Week view</a></div>`; };
V.mealweek = () => { const w = D.monday(ui.mealDay); return top('Meal week', `From ${D.fmt(w)}`, 'meals') + Array.from({ length: 7 }, (_, n) => D.addDays(w, n)).map(d => `<h2>${D.fmt(d, { weekday: 'long' })}</h2><div class="list">${SLOTS.map(x => mealRow(d, x, N.mealOn(st, d, x.id))).join('')}</div>`).join(''); };
V.recipes = () => { const l = RECIPES.filter(r => N.fits(r, st.restrictions)).sort((a, b) => !!st.favorites[b.id] - !!st.favorites[a.id]); return top('Recipes', `${l.length} that fit your food settings. Favourites first.`, 'meals') + `<div class="list">${l.map(r => link('recipe/' + r.id, r.name, `${r.mins} min${r.portable ? ', portable' : ''}${r.budget ? ', budget-friendly' : ''}`, st.favorites[r.id] ? 'Favourite' : '')).join('')}</div>`; };
const amount = (k, q) => `${q % 1 ? { .5: '1/2', .25: '1/4' }[q] ?? q : q}${ING[k].unit ? ' ' + ING[k].unit : ''}`;
V.recipe = id => { const r = REC[id]; if (!r) return top('Recipe not found', '', 'recipes'); const warn = r.tags.filter(t => t !== 'meat').map(t => RESTRICTIONS[t].toLowerCase());
  return `${top(esc(r.name), `${r.mins} min, one serving`, 'recipes')}${N.fits(r, st.restrictions) ? '' : '<p class="bad box">This recipe does not fit your food restrictions.</p>'}<button class="btn" data-act="fav" data-id="${id}" aria-pressed="${!!st.favorites[id]}">${st.favorites[id] ? 'Remove from favourites' : 'Add to favourites'}</button>
  <a class="btn main wide gap" href="#cook/${id}">${cooking(id) ? 'Continue cooking' : 'Cook it step by step'}</a>
  ${r.kit.length ? `<h2>Take out</h2><p>${r.kit.join(', ')}</p>` : ''}<h2>Ingredients</h2><table>${Object.entries(r.ing).map(([k, q]) => `<tr><td>${esc(ING[k].name)}</td><td class="num">${amount(k, q)}</td></tr>`).join('')}</table><p class="small muted" style="margin-top:.5rem">Amounts are a starting point. Make more if you are still hungry.</p>
  <h2>Method</h2><ol>${r.steps.map(s => `<li>${esc(s.text)}${s.min ? ` <b class="num">${s.min} min</b>` : ''}</li>`).join('')}</ol><p class="small"><a href="#cooking">Cooking basics: heat levels, safe cooking and fixes</a></p><h2>Good to know</h2><ul>${warn.length ? `<li>Contains or may contain: ${warn.join(', ')}. Check labels.</li>` : '<li>None of the tracked allergens, but check labels.</li>'}${r.swap ? `<li>${esc(r.swap)}</li>` : ''}<li>${esc(r.store)}</li></ul>`; };
// ---------- Cook along ----------
const cooking = id => st.cook?.id === id ? st.cook : null;
const cookTimers = (r, c) => Object.entries(c?.timers ?? {}).filter(([k]) => r.steps[k]?.min).map(([k, end]) => `<div class="row between nowrap box ctimer"><span class="grow">${esc(r.steps[k].label)}</span><b class="num" data-end="${+end}"></b><button class="btn plain" data-act="cookstop" data-k="${k}" aria-label="Clear the ${esc(r.steps[k].label)} timer">Clear</button></div>`).join('');
V.cook = id => { const r = REC[id]; if (!r) return top('Recipe not found', '', 'recipes'); const c = cooking(id), n = r.steps.length, k = Math.min(Math.max(0, c?.step ?? 0), n - 1), s = r.steps[k];
  return `${top(esc(r.name), `Step ${k + 1} of ${n}`, 'recipe/' + id)}${N.fits(r, st.restrictions) ? '' : '<p class="bad box">This recipe does not fit your food restrictions.</p>'}<div class="bar"><i style="width:${(k + 1) / n * 100}%"></i></div>
  <p class="cookstep" aria-live="polite">${esc(s.text)}</p>${s.min && !c?.timers[k] ? `<button class="btn wide" data-act="cooktimer" data-k="${k}">Start ${s.min} min timer</button>` : ''}
  <div class="gap" id="ctimers">${cookTimers(r, c)}</div>
  <div class="row gap">${k ? '<button class="btn" data-act="cookgo" data-v="-1">Previous</button>' : ''}<button class="btn main grow" data-act="${k === n - 1 ? 'cookdone' : 'cookgo'}" data-v="1">${k === n - 1 ? 'Done, enjoy' : 'Next step'}</button></div>
  <details class="gap"><summary>Ingredients</summary><table>${Object.entries(r.ing).map(([i, q]) => `<tr><td>${esc(ING[i].name)}</td><td class="num">${amount(i, q)}</td></tr>`).join('')}</table></details>
  <p class="small muted gap">Keep this screen open while a timer runs. If your phone locks, the sound may not play, but the time stays right.</p>`; };
V.cooking = () => top('Cooking basics', 'Read this once before your first meal.', 'meals') + BASICS.map(([h, l]) => `<h2>${h}</h2><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('');
V.groceries = () => { const w = ui.gWeek, g = N.groceries(st, w), on = g.filter(x => !x.removed), cats = [...new Set(Object.values(ING).map(x => x.cat))], off = g.filter(x => x.removed);
  return `${top('Grocery list', `Week of ${D.fmt(w, { day: 'numeric', month: 'long' })}. ${on.filter(x => x.checked).length} of ${on.length} in the basket.`, 'meals')}${chips('gweek', w, [[homeWeek(), T.notStarted(st, today()) ? 'Week one' : 'This week'], [D.addDays(homeWeek(), 7), T.notStarted(st, today()) ? 'Week two' : 'Next week']])}
  ${cats.map(c => { const l = on.filter(x => x.cat === c); return l.length ? `<h2>${c}</h2><div class="list">${l.map(x => `<div class="item gro"><label class="row grow nowrap tick" style="cursor:pointer;min-height:44px"><input type="checkbox" data-chg="gcheck" data-id="${x.id}" ${x.checked ? 'checked' : ''}><span class="grow">${esc(x.name)}</span></label><input class="inp num" style="width:4.2rem;flex:none;margin:0;text-align:right" type="number" inputmode="numeric" data-chg="gqty" data-id="${x.id}" data-base="${x.need}" value="${x.qty}" aria-label="${esc(x.name)} amount"><span class="small muted" style="width:2.4rem;flex:none">${esc(x.unit)}</span><button class="btn plain" data-act="gown" data-id="${x.id}" aria-label="I already have ${esc(x.name)}">Have it</button></div>`).join('')}</div>` : ''; }).join('')}
  ${off.length ? `<h2>Already at home</h2><div class="chips">${off.map(x => `<button class="chip" data-act="gback" data-id="${x.id}">${esc(x.name)}: put back</button>`).join('')}</div>` : ''}<p class="small muted gap">For one person, adding up every planned meal. It updates when you change a meal.</p>`; };

// ---------- Recovery ----------
V.recovery = () => { const d = today(), r = st.recovery[d] ?? {}, f = T.recoveryFlags(r), five = [1, 2, 3, 4, 5].map(x => [x, x]), hist = Object.keys(st.recovery).filter(D.isDate).sort().slice(-14);
  const ready = T.restedAreas(st, Date.now()), word = v => v >= 90 ? 'Ready' : v >= 50 ? 'Recovering' : 'Tired';
  return `${top('Recovery', '', 'more')}<div class="box map"><div class="bodies">${bodyMap(Object.fromEntries(Object.entries(ready).map(([k, v]) => [k, 1 - v / 100])))}</div><div class="levels">${AREAS.map(([k, n]) => `<div><span>${n}</span><b class="num">${ready[k]}%</b><span class="small muted">${word(ready[k])}</span></div>`).join('')}</div></div><p class="small muted" style="margin-top:.5rem">Red muscles are still resting. This is a rough guess from the sets you logged in the last 2 days. How you feel matters more.</p>
  <h2>How do you feel?</h2><p class="small mid" style="margin-bottom:.6rem">Fill in only what you want.</p><label class="f">Hours of sleep last night<input type="number" inputmode="decimal" min="0" max="16" step="0.25" data-chg="rsleep" value="${r.sleep ?? ''}"></label><p class="small muted" style="margin-top:.4rem">Most teenagers need 8 to 10 hours.</p>
  ${[['quality', 'Sleep quality: 1 bad, 5 great'], ['energy', 'Energy: 1 empty, 5 full'], ['soreness', 'Muscle soreness: 1 none, 5 very sore'], ['fatigue', 'Tired from training: 1 no, 5 very']].map(([k, l]) => `<p class="small mid" style="margin:1rem 0 .4rem">${l}</p>${chips('r_' + k, r[k], five)}`).join('')}
  <label class="f gap">Note, optional<input data-chg="rnote" maxlength="300" value="${esc(r.note)}"></label>
  ${f.length ? `<p class="box gap">You noted ${f.join(' and ')}. ${f.length > 1 ? 'Consider a lighter session or an extra rest day.' : 'Eat well and aim for an early night.'}</p>` : ''}
  ${hist.length >= 3 ? `<h2>Sleep</h2>${sleepChart(hist)}` : '<p class="muted gap">A sleep chart appears after three check-ins.</p>'}
  <p class="small muted gap">This is a personal log, not a medical assessment. If you often feel exhausted, unwell, or are not eating enough, talk to a parent and a doctor.</p>`; };
const sleepChart = h => { const p = h.filter(d => st.recovery[d].sleep != null).map(d => ({ l: D.fmt(d, { day: 'numeric', month: 'short' }), full: D.fmt(d), v: st.recovery[d].sleep })); return p.length ? chart('bar', p, { unit: 'hours of sleep', label: 'Hours of sleep per check-in', esc }) : '<p class="muted">No sleep hours logged yet.</p>'; };

// ---------- Progress ----------
V.progress = () => { if (!st.logs.length) return top('Progress') + '<p class="mid">Your charts start with your first saved workout. Only what you log is counted.</p><a class="btn main gap" href="#today">Go to today</a>';
  const wk = T.weeklyCounts(st, D.monday(today())), c = T.consistency(st, today()), ids = [...new Set(st.logs.flatMap(l => l.items.filter(i => i.sets.length).map(i => i.ex)))].filter(x => EX[x]);
  if (!ids.includes(ui.chartEx)) ui.chartEx = ids[0]; const e = EX[ui.chartEx], s = e ? T.exerciseSeries(st, ui.chartEx).slice(-12) : [], u = e?.type === 'hold' ? 'seconds' : 'reps';
  const pts = k => wk.map(w => ({ l: D.fmt(w.from, { day: 'numeric', month: 'short' }), full: 'Week of ' + D.fmt(w.from, { day: 'numeric', month: 'short' }), v: w[k] })), ep = k => s.map(x => ({ l: D.fmt(x.date, { day: 'numeric', month: 'short' }), full: D.fmt(x.date), v: x[k], extra: k === 'best' && x.load ? ` at ${x.load} kg` : '' }));
  return `${top('Progress', c.planned ? `${c.done} of ${c.planned} planned sessions done in the last 4 weeks.` : 'From your logged workouts.')}
  <div class="stats"><div><b>${st.logs.length}</b><span>workouts</span></div><div><b>${wk.at(-1).sessions}</b><span>this week</span></div><div><b>${Math.round(st.logs.reduce((t, l) => t + l.durationMin, 0) / 6) / 10}</b><span>hours trained</span></div></div>
  <h2>Sessions per week</h2><div class="box">${chart('bar', pts('sessions'), { unit: 'sessions', label: 'Sessions per week, last 8 weeks', esc })}</div>
  ${e ? `<h2>Exercise and skill progress</h2><label class="f" style="margin-bottom:.7rem">Exercise<select data-chg="chartex">${ids.map(x => `<option value="${x}" ${x === ui.chartEx ? 'selected' : ''}>${esc(EX[x].name)}</option>`).join('')}</select></label><div class="box">${chart('line', ep('best'), { unit: 'best set, ' + u, label: `Best set of ${e.name}`, esc })}</div>${e.load ? `<div class="box">${chart('line', ep('load'), { unit: 'kg', label: `Weight used for ${e.name}`, esc })}</div>` : ''}${s.length < 3 ? '<p class="small muted" style="margin-top:.5rem">Too few sessions to call this a trend yet.</p>' : ''}` : ''}
  <h2>Training time per week</h2><div class="box">${chart('bar', pts('minutes'), { unit: 'minutes', label: 'Training minutes per week', esc })}</div>`; };

// ---------- More ----------
const moreGroup = (title, l) => `<h2>${title}</h2><div class="list">${l.map(([h, t, s, e]) => `<a class="item" href="#${h}"><span class="tile">${icon(h)}</span><span class="grow"><span>${t}</span><span class="small muted">${s}</span></span>${e ? `<span class="end num">${e}</span>` : ''}${icon('chevron')}</a>`).join('')}</div>`;
V.more = () => top('More') + moreGroup('Train', [['physique', 'The physique', 'Sets per muscle and strength goals'], ['plan', 'Training plan', 'Sessions, exercises and targets'], ['library', 'Exercises', `${EXERCISES.length} animated exercises`], ['suggestions', 'Suggestions', 'Open and accepted changes', allRecs().length || '']]) + moreGroup('Live', [['routine', 'Daily routine', 'Morning, afternoon and evening'], ['recovery', 'Recovery', 'Sleep, energy and soreness'], ['groceries', 'Grocery list', 'Built from your meals'], ['reminders', 'Reminders', 'Add them to your calendar']]) + moreGroup('App', [['settings', 'Settings', 'Days, equipment, food, backup'], ['about', 'About and sources', 'Safety, privacy and references']]);
V.plan = () => `${top('Training plan', 'Changes apply to future workouts only.', 'more')}${Object.values(st.plan.sessions).map(s => `<h2>${esc(s.name)}</h2><p class="small mid" style="margin-bottom:.5rem">${esc(s.focus)}, about ${T.estimate(T.buildItems(st, s.id))} min</p><div class="list">${s.items.map(i => `<button class="item" data-act="planitem" data-s="${esc(s.id)}" data-ex="${i.ex}"><span class="grow"><span>${esc(EX[i.ex].name)}</span><span class="small muted">${goal(i)}${st.paused[i.ex] ? '. Paused' : !T.canDo(i.ex, st.equipment) ? '. Replaced for now, equipment missing' : ''}</span></span><span class="end">Edit</span></button>`).join('')}</div>`).join('')}`;
V.routine = () => `${top('Daily routine', 'Change it until it feels like yours.', 'more')}${PARTS.map(([p, l]) => `<h2>${l}</h2>${st.routine[p].map((i, n) => `<div class="row nowrap rline" style="margin-bottom:.5rem"><input class="inp" style="width:7rem;flex:none;margin:0" type="time" data-chg="rtime" data-p="${p}" data-n="${n}" value="${esc(i.time)}" aria-label="Time"><input class="inp grow" style="margin:0" data-chg="rtext" data-p="${p}" data-n="${n}" value="${esc(i.text)}" maxlength="120" aria-label="Step"><button class="btn plain" data-act="rdel" data-p="${p}" data-n="${n}">Remove</button></div>`).join('')}<button class="btn" data-act="radd" data-p="${p}">Add step</button>`).join('')}`;
V.reminders = () => { const r = st.settings.reminders; return `${top('Reminders', 'Sent by your iPhone Calendar, even offline.', 'more')}${[['training', 'Training days', '10 minutes before'], ['morning', 'Morning routine', ''], ['study', 'Study block', 'School days'], ['evening', 'Evening routine', '']].map(([k, l, n]) => `${toggle('rem_' + k, l, r[k], n)}${r[k] ? `<label class="f" style="margin:.5rem 0 1rem">Time<input type="time" data-chg="remt_${k}" value="${esc(r[k + 'Time'])}"></label>` : ''}`).join('')}<button class="btn main wide gap" data-act="ics">Create calendar file</button>
  <ol class="mid small"><li>Open the file and choose Add All.</li><li>Pick a new, separate calendar called Regimen. That makes the reminders easy to remove.</li><li>If you change your times or training days, delete that calendar and add a new file.</li></ol><p class="small muted">Days you move once in the app do not change the calendar events.</p>`; };
V.settings = () => { const s = st.settings, map = st.plan.weeks.at(-1).map, days = [1, 2, 3, 4, 5, 6, 0], nm = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return `${top('Settings', '', 'more')}${st.logs.length ? '' : `<h2 style="margin-top:0">Start date</h2><label class="f">First day of the program<input type="date" data-chg="start" min="${today()}" value="${esc(st.startDate)}"></label>`}<h2 ${st.logs.length ? 'style="margin-top:0"' : ''}>Training days</h2><p class="small mid" style="margin-bottom:.6rem">Past weeks stay as they were. Keep a day between strength sessions when you can.</p>${days.map(d => `<label class="row between nowrap" style="margin-bottom:.4rem"><span>${nm[d]}</span><select class="inp" style="width:13rem;margin:0" data-chg="wday" data-d="${d}"><option value="">Rest</option>${Object.values(st.plan.sessions).map(x => `<option value="${esc(x.id)}" ${map[d] === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`).join('')}
  <h2>Equipment you can use</h2>${Object.entries(EQUIPMENT).map(([k, l]) => toggle('eq_' + k, l, st.equipment[k], k === 'pullup_bar' ? 'Only a bar made and fitted to hold you' : k === 'kit' ? 'Check that every collar locks' : '')).join('')}
  ${Object.keys(st.paused).length ? `<h2>Paused exercises</h2>${Object.keys(st.paused).filter(x => EX[x]).map(x => link('ex/' + x, EX[x].name, 'Open to bring it back')).join('')}` : ''}
  <h2>School</h2>${toggle('exam', 'Exam mode', s.exam, 'Short workouts until you turn it off')}
  <h2>Food restrictions</h2><p class="small mid">Recipes that contain these are never suggested.</p>${Object.entries(RESTRICTIONS).map(([k, l]) => toggle('food_' + k, l, st.restrictions[k])).join('')}
  <h2>Meal times</h2><div class="grid2">${SLOTS.map(x => `<label class="f">${x.name}<input type="time" data-chg="mtime" data-id="${x.id}" value="${esc(mealTime(x))}"></label>`).join('')}</div>
  <h2>During workouts</h2>${toggle('autoRest', 'Start rest timer after each set', s.autoRest)}${toggle('sound', 'Sound when rest ends', s.sound)}${toggle('clips', 'Play exercise clips by themselves', s.clips, 'Silent and looping. Loads from YouTube and uses data.')}
  <h2>Appearance</h2><p class="small mid" style="margin-bottom:.4rem">Accent</p>${chips('accent', s.accent, [['bone', 'Bone white'], ['silver', 'Silver']])}<p class="small mid" style="margin:1rem 0 .4rem">Text size</p>${chips('size', s.textSize, [['normal', 'Normal'], ['large', 'Large']])}
  <h2>Your data</h2><p class="small mid">Stored only in this browser on this device. It is not encrypted by the app, so your phone passcode protects it. Deleting the app deletes the data. ${st.lastBackup ? `Last backup: ${esc(D.fmt(st.lastBackup))}.` : 'No backup yet.'}</p><div class="row gap"><button class="btn main" data-act="export">Export backup</button><button class="btn" data-act="import">Restore backup</button><input type="file" id="file" accept=".json,application/json" hidden data-chg="file"></div><button class="btn plain danger gap" style="margin-left:-.5rem" data-act="reset">Erase everything</button>`; };
V.about = () => `${top('About', 'Regimen 1.6.1', 'more')}<h2 style="margin-top:0">Safety</h2><p>Progress comes from food, sleep and patient training. Bodies grow at different speeds, so compare yourself only with your own log.</p><ul><li>Stop for sharp pain, dizziness, chest pain or trouble breathing, and tell an adult right away.</li><li>Leave about 2 good reps in reserve. There is no need to train to failure, especially alone.</li><li>Never hang from a towel over a door or a bar laid across chairs.</li><li>You do not need supplements. Ask a doctor or dietitian before using any.</li><li>This app does not replace a doctor, physiotherapist or dietitian.</li></ul>
  <h2>Privacy</h2><p>No account, tracking or adverts. The app sends nothing anywhere. Exercise clips load from YouTube when you open an exercise, and YouTube then sees that visit. You can turn that off in Settings. Source links open outside the app.</p><h2>Sources</h2><ul>${SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join('')}</ul><p class="small muted">Set, rep and rest choices are a coaching judgement within this guidance, not an exact prescription from it. Amounts in recipes are ordinary portions, not a prescribed diet.</p>`;

// ---------- Rendering ----------
const TABS = [['today', 'Today', 'M4 11l8-7 8 7v9H4z'], ['calendar', 'Calendar', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'], ['meals', 'Meals', 'M7 3v7a2 2 0 002 0V3M8 11v10M16 3c-2 2-2 7 0 9v9'], ['progress', 'Progress', 'M4 20V10M10 20V4M16 20v-7M21 20H3'], ['more', 'More', 'M5 7h14M5 12h14M5 17h14']];
const PARENT = { day: 'calendar', log: 'calendar', workout: 'calendar', suggestions: 'today', mealweek: 'meals', recipes: 'meals', recipe: 'meals', groceries: 'meals', cook: 'meals', cooking: 'meals' };
let lastHash = null;
// Logging a set redraws the screen. A playing video is left in place, because moving it would restart it.
function paintMain(html, same) {
  const old = same && main.querySelector(':scope > .film iframe'), t = document.createElement('template'); t.innerHTML = html;
  const fresh = old && t.content.querySelector('.film iframe'); if (!fresh || fresh.src !== old.src || fresh.closest('.film').parentNode !== t.content) return void (main.innerHTML = html);
  const keep = old.closest('.film'), next = fresh.closest('.film'), all = [...t.content.childNodes], at = all.indexOf(next);
  [...main.childNodes].forEach(n => n !== keep && n.remove()); keep.before(...all.slice(0, at)); keep.after(...all.slice(at + 1));
}
function render() {
  const [v, ...rest] = (location.hash.slice(1) || 'today').split('/'), name = Object.hasOwn(V, v) ? v : 'today', same = lastHash === location.hash, _ = same || (ui.film = null), y = scrollY, foc = same && document.activeElement?.id;
  paintMain(V[name](decodeURIComponent(rest.join('/'))), same);
  const reel = $('.reel [aria-current]'); if (reel) reel.parentElement.scrollLeft = reel.offsetLeft - reel.parentElement.clientWidth / 2 + reel.offsetWidth / 2;
  const tab = PARENT[name] ?? (TABS.some(t => t[0] === name) ? name : 'more');
  $('#nav').innerHTML = TABS.map(([h, l, p]) => `<a href="#${h}" ${h === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>${l}</a>`).join('');
  document.body.classList.toggle('focus', name === 'workout' && !!st.active);
  document.documentElement.dataset.accent = st.settings.accent; document.documentElement.dataset.size = st.settings.textSize;
  if (same) { scrollTo(0, y); if (foc) $('#' + foc)?.focus(); } else { scrollTo(0, 0); if (lastHash !== null) main.focus({ preventScroll: true }); }
  if (!same) { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); } lastHash = location.hash; tick(); wake();
}

// ---------- Timers ----------
let audio, lock;
const beep = () => { if (!st.settings.sound || !audio) return; try { [0, .25].forEach(t => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 740; g.gain.setValueAtTime(.15, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + t + .2); o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .22); }); } catch { /* sound is optional */ } };
async function wake() { try { if ((st.active && !st.active.pausedAt && location.hash === '#workout') || location.hash.startsWith('#cook/')) { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); } else { lock?.release(); lock = null; } } catch { /* optional */ } }
const rang = new Set();
function tick() {
  for (const [k, end] of Object.entries(st.cook?.timers ?? {})) { const l = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (!l && !rang.has(k + end)) { rang.add(k + end); if (Date.now() - end < 6e5) { beep(); toast(`${REC[st.cook.id]?.steps[k]?.label ?? 'Timer'}: time is up`); } } }
  document.querySelectorAll('[data-end]').forEach(b => { const l = Math.max(0, Math.ceil((b.dataset.end - Date.now()) / 1000)); b.textContent = l ? mmss(l) : 'Ready'; });
  const a = st.active; if (!a) return;
  const c = $('#clock'); if (c) c.textContent = mmss(T.elapsed(a, Date.now()) / 1000) + (a.pausedAt ? ', paused' : '');
  if (ui.hold && $('#holdt')) $('#holdt').textContent = Math.floor((Date.now() - ui.hold) / 1000) + ' s';
  if (a.rest && a.rest.left == null) { const l = restLeft(a.rest), e = $('#restt'); if (e) e.textContent = mmss(l); if (!l) { a.rest = null; beep(); commit(); if (location.hash === '#workout') { render(); toast('Rest is over'); } } }
}
setInterval(tick, 250);
const startRest = s => { st.active.rest = { total: s, endsAt: Date.now() + s * 1000, left: null }; };
const cur = () => st.active?.items[st.active.idx];
const clampVal = (f, v, ex) => { const n = Number(v); if (v === '' || !Number.isFinite(n) || n < 0) return null; const hold = EX[ex]?.type === 'hold'; return f === 'load' ? (n > 60 ? null : Math.round(n * 2) / 2) : n > (hold ? 600 : 200) ? null : Math.round(n); };

async function saveFile(name, type, text) {
  const file = new File([text], name, { type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const u = URL.createObjectURL(file), a = Object.assign(document.createElement('a'), { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); return true;
}
const exSheet = (title, ids, act, extra = '') => open(`<h2>${esc(title)}</h2><div class="list">${ids.map(x => `<button class="item" data-act="${act}" data-v="${x}" ${extra}><span class="thumb">${figure(x, 1)}</span><span class="grow"><span>${esc(EX[x].name)}</span><span class="small muted">${esc(EX[x].primary)}, level ${EX[x].level}</span></span></button>`).join('') || '<p class="mid">No other option fits your equipment.</p>'}</div>`);

// ---------- Actions ----------
const cookNow = () => { const id = location.hash.split('/')[1]; return st.cook = cooking(id) ?? { id, step: 0, timers: {} }; };
const A = {
  cookgo: b => { const c = cookNow(); c.step = Math.min(Math.max(0, c.step + +b.dataset.v), REC[c.id].steps.length - 1); commit(); render(); scrollTo(0, 0); },
  cooktimer: b => { const c = cookNow(); c.timers[b.dataset.k] = Date.now() + REC[c.id].steps[b.dataset.k].min * 6e4; commit(); render(); },
  cookstop: b => { delete cookNow().timers[b.dataset.k]; commit(); render(); },
  cookdone: () => { const id = cookNow().id; st.cook = null; commit(); go('recipe/' + id); },
  demo: b => { setMode(b.dataset.v); document.querySelectorAll('[data-act=demo]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === b.dataset.v)); },
  film: b => { if (!navigator.onLine) return toast('You are offline. The animation still works.'); ui.film = b.dataset.id; ui.noFilm = false; render(); },
  unfilm: () => { ui.film = null; ui.noFilm = true; render(); },
  jump: b => { st.active.idx = +b.dataset.k; ui.hold = null; commit(); render(); scrollTo(0, 0); },
  area: b => { ui.pat = b.dataset.v; render(); },
  close: () => { sheet.close(); sheet.innerHTML = ''; }, confirm: () => { const f = onSheet; onSheet = null; sheet.close(); f?.(); },
  week: b => { ui.week = +b.dataset.v ? D.addDays(ui.week, +b.dataset.v) : homeWeek(); render(); },
  mweek: b => { ui.mealDay = +b.dataset.v ? D.addDays(ui.mealDay, +b.dataset.v) : homeDay(); render(); }, mday: b => { ui.mealDay = b.dataset.v; render(); },
  part: b => { ui.part = b.dataset.v; render(); },
  gweek: b => { ui.gWeek = b.dataset.v; render(); },
  accept: b => { const r = allRecs().find(x => x.id === b.dataset.id); if (!r) return render(); const e = T.applyRecommendation(st, r, today(), Date.now()); e ? toast(e) : done('Updated. Your history is unchanged.'); },
  decline: b => { const r = allRecs().find(x => x.id === b.dataset.id); if (r) T.dismissRecommendation(st, r); done('Nothing was changed'); },
  start: b => { const d = b.dataset.d, f = () => { const a = T.startWorkout(st, T.sessionOn(st, d), d, Date.now(), { short: !!b.dataset.short, lighter: st.lighter[d] }); if (!a.items.length) return toast('No exercise fits right now. Check your equipment and paused exercises.'); st.active = a; ui.hold = null; commit(); go('workout'); }; st.active ? ask('Replace the workout in progress?', 'Its unsaved sets will be lost.', 'Replace', f, true) : f(); },
  skip: b => { const d = b.dataset.d; if (st.skips[d]) delete st.skips[d]; else st.skips[d] = true; done(st.skips[d] ? 'Skipped. Nothing to make up later.' : 'Back on the plan'); },
  pickmove: b => { const d = b.dataset.d, f = T.freeDays(st, d, today()); open(`<h2>Move to</h2><div class="list">${f.map(x => `<button class="item" data-act="move" data-from="${d}" data-to="${x}"><span class="grow"><span>${D.fmt(x, { weekday: 'long', day: 'numeric', month: 'short' })}</span>${T.backToBack(st, x) ? '<span class="small muted">Next to a strength day, so less recovery</span>' : ''}</span></button>`).join('') || '<p class="mid">No free days in the next week.</p>'}</div>`); },
  move: b => { const e = T.moveSession(st, b.dataset.from, b.dataset.to, today()); if (sheet.open) sheet.close(); if (e) return toast(e); commit(); go('day/' + b.dataset.to); toast('Session moved'); },
  step: b => { const it = cur(), x = it.sets[+b.dataset.k], f = b.dataset.f, s = f === 'load' ? .5 : EX[it.ex].type === 'hold' ? 5 : 1, v = clampVal(f, Math.max(0, x[f] + s * +b.dataset.v), it.ex); if (v != null) x[f] = v; commit(); render(); },
  set: b => { const it = cur(), x = it.sets[+b.dataset.k]; if (!x.done && !x.reps) return toast('Enter at least 1 first'); x.done = !x.done; if (x.done && st.settings.autoRest && !(st.active.idx === st.active.items.length - 1 && it.sets.every(y => y.done))) startRest(it.rest); if (!x.done) st.active.rest = null; commit(); render(); },
  addset: () => { const s = cur().sets; if (s.length < 6) s.push({ ...s.at(-1), done: false }); else toast('6 sets is plenty'); commit(); render(); }, delset: () => { cur().sets.pop(); commit(); render(); },
  diff: b => { cur().difficulty = +b.dataset.v; commit(); render(); }, form: b => { cur().form = b.dataset.v; commit(); render(); },
  go: b => { st.active.idx = Math.max(0, Math.min(st.active.items.length, st.active.idx + +b.dataset.v)); ui.hold = null; commit(); render(); scrollTo(0, 0); },
  skipex: () => A.go({ dataset: { v: 1 } }), how: () => { const e = EX[cur().ex]; open(`<h2>${esc(e.name)}</h2>${exBody(e, true)}`); },
  swapnow: () => exSheet('Swap for today', T.alternatives(cur().ex, st, st.active.items.map(i => i.ex)), 'doswap'),
  doswap: b => { const f = () => { T.swapActive(st.active, st.active.idx, b.dataset.v); done('Swapped for this workout only'); }; sheet.close(); cur().sets.some(x => x.done) ? ask('Swap this exercise?', 'The sets you logged for it in this workout will be cleared.', 'Swap', f) : f(); },
  pause: () => { const a = st.active, n = Date.now(); if (a.pausedAt) { a.pausedMs += n - a.pausedAt; a.pausedAt = null; if (a.rest?.byPause) { a.rest.endsAt = n + a.rest.left * 1000; a.rest.left = null; a.rest.byPause = false; } } else { a.pausedAt = n; if (a.rest && a.rest.left == null) { a.rest.left = restLeft(a.rest); a.rest.byPause = true; } } commit(); render(); },
  leave: () => { onSheet = () => { st.active = null; commit(); go('today'); toast('Workout discarded'); }; open(`<h2>Leave the workout?</h2><p class="mid">Your sets are kept, so you can continue later today.</p><a class="btn main wide gap" href="#today" data-act="close">Keep and leave</a><button class="btn danger wide" style="margin-top:.6rem" data-act="confirm">Discard this workout</button>`); },
  finish: () => { const l = T.finishWorkout(st, Date.now()); if (!l) return toast('Log at least one set first. An empty workout is not saved.'); const ok = commit(); go('log/' + l.id); toast(ok ? 'Workout saved' : 'Not saved on this device'); },
  rest: () => { startRest(cur().rest); commit(); render(); }, restend: () => { st.active.rest = null; commit(); render(); },
  restpause: () => { const r = st.active.rest; if (!r) return; if (r.left != null) { r.endsAt = Date.now() + r.left * 1000; r.left = null; } else r.left = restLeft(r); r.byPause = false; commit(); render(); },
  restreset: () => { const r = st.active.rest; if (!r) return; if (r.left != null) r.left = r.total; else r.endsAt = Date.now() + r.total * 1000; commit(); render(); }, restplus: () => { const r = st.active.rest; if (!r) return; if (r.left != null) r.left += 15; else r.endsAt += 15000; commit(); render(); },
  hold: () => { if (ui.hold) { const s = Math.min(600, Math.round((Date.now() - ui.hold) / 1000)), x = cur().sets.find(y => !y.done); ui.hold = null; if (x && s) x.reps = s; commit(); } else ui.hold = Date.now(); render(); },
  editlog: b => { const i = st.logs.find(l => l.id === b.dataset.id).items[+b.dataset.n], e = EX[i.ex]; onSheet = null; open(`<h2>Edit ${esc(i.name ?? i.ex)}</h2><p class="small mid">Clear the first box to remove a set.</p><div id="ed">${[...i.sets, { reps: '', load: i.sets[0]?.load ?? null, extra: 1 }].map((s, k) => `<div class="grid2 gap"><label class="f">${s.extra ? 'Add a set' : 'Set ' + (k + 1)}, ${e?.type === 'hold' ? 'seconds' : 'reps'}<input type="number" inputmode="numeric" data-r value="${s.reps}"></label>${e?.load ? `<label class="f">kg<input type="number" inputmode="decimal" step="0.5" data-l value="${s.load ?? ''}"></label>` : ''}</div>`).join('')}<label class="f gap">Difficulty<select id="edd"><option value="">Not rated</option>${[1, 2, 3, 4, 5].map(x => `<option ${i.difficulty === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>${toggle('noop', 'Pain reported', i.pain)}<p class="bad small" id="err" role="alert"></p></div><button class="btn main wide gap" data-act="savelog" data-id="${esc(b.dataset.id)}" data-n="${b.dataset.n}">Save</button>`); },
  savelog: b => { const l = st.logs.find(x => x.id === b.dataset.id), i = l.items[+b.dataset.n], sets = []; for (const g of sheet.querySelectorAll('.grid2')) { const r = g.querySelector('[data-r]').value, k = g.querySelector('[data-l]'); if (g.querySelector('[data-r]').validity.badInput) return $('#err').textContent = 'Use numbers only.'; if (r === '') continue; const reps = clampVal('reps', r, i.ex), load = k ? clampVal('load', k.value || 0, i.ex) : null; if (!reps || (k && load == null)) return $('#err').textContent = 'Check the numbers. Reps must be at least 1, and weight 60 kg or less.'; sets.push({ reps, load }); } if (!sets.length && !l.items.some(x => x !== i && x.sets.length)) return $('#err').textContent = 'A workout needs at least one set. Delete the workout instead.'; i.sets = sets; i.difficulty = +$('#edd').value || null; i.pain = sheet.querySelector('[data-chg=noop]').checked; sheet.close(); done('Entry corrected'); },
  editdur: b => { const l = st.logs.find(x => x.id === b.dataset.id); open(`<h2>Edit workout</h2><label class="f">Minutes<input type="number" inputmode="numeric" id="edm" value="${l.durationMin}"></label><label class="f gap">Note<textarea id="edn" rows="3" maxlength="600">${esc(l.note)}</textarea></label><p class="bad small" id="err" role="alert"></p><button class="btn main wide gap" data-act="savedur" data-id="${esc(l.id)}">Save</button>`); },
  savedur: b => { const m = Math.round(+$('#edm').value); if (!(m >= 1 && m <= 300)) return $('#err').textContent = 'Enter 1 to 300 minutes.'; const l = st.logs.find(x => x.id === b.dataset.id); l.durationMin = m; l.note = $('#edn').value; sheet.close(); done('Workout corrected'); },
  dellog: b => ask('Delete this workout?', 'It will be removed from your history and charts. This cannot be undone.', 'Delete workout', () => { st.logs = st.logs.filter(l => l.id !== b.dataset.id); commit(); go('calendar'); toast('Workout deleted'); }, true),
  unpause: b => { delete st.paused[b.dataset.id]; for (const l of st.logs) for (const i of l.items) if (i.ex === b.dataset.id && i.pain) st.decisions[`pain:${l.id}:${i.ex}`] = 'resolved'; done('Back in your plan. Start easy.'); },
  meal: b => { const { d, v } = b.dataset, x = SLOTS.find(s => s.id === v), m = N.mealOn(st, d, v), o = N.optionsFor(st, v).filter(r => r !== m.recipe).sort((p, q) => !!st.favorites[q.id] - !!st.favorites[p.id]); open(`<h2>${m.recipe ? esc(m.recipe.name) : esc(x.name)}</h2><p class="small mid">${esc(x.name)}, ${D.fmt(d)}. ${esc(x.note)}.</p>${m.recipe ? `<a class="btn main wide gap" href="#recipe/${m.recipe.id}" data-act="close">Open recipe</a>` : ''}<h3 style="margin:1.3rem 0 .5rem">Swap for</h3><div class="list">${o.map(r => `<button class="item" data-act="setmeal" data-d="${d}" data-s="${v}" data-v="${r.id}"><span class="grow"><span>${esc(r.name)}</span><span class="small muted">${r.mins} min${r.portable ? ', portable' : ''}${r.budget ? ', budget-friendly' : ''}</span></span><span class="end">${st.favorites[r.id] ? 'Favourite' : ''}</span></button>`).join('') || '<p class="mid" style="padding:.8rem 0">No other recipe fits.</p>'}</div><button class="btn plain" data-act="setmeal" data-d="${d}" data-s="${v}" data-v="none">Eating something else</button>`); },
  setmeal: b => { const e = N.setMeal(st, b.dataset.d, b.dataset.s, b.dataset.v); sheet.close(); e ? toast(e) : done('Meal and grocery list updated'); },
  fav: b => { const i = b.dataset.id; if (st.favorites[i]) delete st.favorites[i]; else st.favorites[i] = true; done(st.favorites[i] ? 'Added to favourites' : 'Removed'); },
  gown: b => { N.editGrocery(st, ui.gWeek, b.dataset.id, { removed: true }); done('Taken off the list'); }, gback: b => { N.editGrocery(st, ui.gWeek, b.dataset.id, { removed: false }); done('Back on the list'); },
  planitem: b => { const { s, ex } = b.dataset, i = st.plan.sessions[s].items.find(x => x.ex === ex), e = EX[ex]; open(`<h2>${esc(e.name)}</h2><div class="grid2"><label class="f">Sets<input id="p_sets" type="number" inputmode="numeric" value="${i.sets}"></label><label class="f">Rest, seconds<input id="p_rest" type="number" inputmode="numeric" value="${i.rest}"></label><label class="f">From, ${e.type === 'hold' ? 'seconds' : 'reps'}<input id="p_min" type="number" inputmode="numeric" value="${i.min}"></label><label class="f">To<input id="p_max" type="number" inputmode="numeric" value="${i.max}"></label>${e.load ? `<label class="f">Weight, kg<input id="p_load" type="number" inputmode="decimal" step="0.5" value="${i.load ?? 0}"></label>` : ''}</div><p class="bad small" id="err" role="alert"></p><button class="btn main wide gap" data-act="saveplan" data-s="${s}" data-ex="${ex}">Save</button><button class="btn wide" style="margin-top:.6rem" data-act="planswap" data-s="${s}" data-ex="${ex}">Swap for another exercise</button>`); },
  saveplan: b => { const i = st.plan.sessions[b.dataset.s].items.find(x => x.ex === b.dataset.ex), g = k => +$('#p_' + k)?.value, h = EX[i.ex].type === 'hold', L = EX[i.ex].load; if (![g('sets'), g('min'), g('max'), g('rest')].every(Number.isInteger) || g('sets') < 1 || g('sets') > 5 || g('min') < 1 || g('max') < g('min') || g('max') > (h ? 120 : 30) || g('rest') < 15 || g('rest') > 300 || (L && !(g('load') >= 0 && g('load') <= 15))) return $('#err').textContent = `Use 1 to 5 sets, up to ${h ? '120 seconds' : '30 reps'}, 15 to 300 seconds of rest${L ? ' and at most 15 kg' : ''}.`; Object.assign(i, { sets: g('sets'), min: g('min'), max: g('max'), rest: g('rest'), since: Date.now() }, L ? { load: g('load') } : {}); st.changes.push({ date: today(), text: `Edited ${EX[i.ex].name}`, why: 'Your own change' }); sheet.close(); done('Plan updated'); },
  planswap: b => exSheet('Swap in the plan', T.alternatives(b.dataset.ex, st, st.plan.sessions[b.dataset.s].items.map(i => i.ex)), 'doplanswap', `data-s="${esc(b.dataset.s)}" data-ex="${esc(b.dataset.ex)}"`),
  doplanswap: b => { const i = st.plan.sessions[b.dataset.s].items.find(x => x.ex === b.dataset.ex); st.changes.push({ date: today(), text: `Swapped ${EX[i.ex].name} for ${EX[b.dataset.v].name}`, why: 'Your own change' }); Object.assign(i, { ex: b.dataset.v, ...T.targetFor(b.dataset.v), since: Date.now() }); sheet.close(); done('Plan updated'); },
  radd: b => { st.routine[b.dataset.p].push({ id: 'r' + Date.now(), time: { morning: '06:30', afternoon: '17:00', evening: '21:00' }[b.dataset.p], text: 'New step' }); done('Step added'); }, rdel: b => { st.routine[b.dataset.p].splice(+b.dataset.n, 1); done('Step removed'); },
  accent: b => { st.settings.accent = b.dataset.v; done('Saved'); }, size: b => { st.settings.textSize = b.dataset.v; done('Saved'); },
  ics: async () => { const t = buildCalendar(st, today(), new Date().toISOString().replace(/[-:]|\.\d+/g, '')); if (!t) return toast('Turn on at least one reminder first'); if (await saveFile('regimen.ics', 'text/calendar', t)) toast('Calendar file ready'); },
  export: async () => { if (readOnly) return toast('There is no readable data to export'); const old = st.lastBackup; st.lastBackup = today(); if (await saveFile(`regimen-backup-${today()}.json`, 'application/json', Store.exportText(st))) done('Backup file created'); else st.lastBackup = old; },
  import: () => $('#file').click(),
  reset: () => ask('Erase everything?', 'This deletes all workouts, meals, check-ins and settings on this device. It cannot be undone. Export a backup first if you might want them.', 'Erase everything', () => ask('Are you sure?', `${st.logs.length} saved workout${st.logs.length === 1 ? '' : 's'} will be gone.`, 'Yes, erase', () => { storage.removeItem(Store.KEY); storage.removeItem(Store.PREV); st = Store.fresh(today()); readOnly = false; commit(); go('today'); toast('Everything was erased'); }, true), true),
  noop: () => {}
};
for (const k of ['quality', 'energy', 'soreness', 'fatigue']) A['r_' + k] = b => { const r = (st.recovery[today()] ??= {}); r[k] = r[k] === +b.dataset.v ? null : +b.dataset.v; commit(); render(); };

const rec = () => (st.recovery[today()] ??= {}), isTime = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
function change(e) {
  const el = e.target, k = el.dataset.chg, v = el.type === 'checkbox' ? el.checked : el.value; if (!k || k === 'noop') return;
  if (k === 'setval') { const it = cur(), n = clampVal(el.dataset.f, v, it.ex); if (n == null) { toast('Enter a sensible number'); return render(); } it.sets[+el.dataset.k][el.dataset.f] = n; commit(); return render(); }
  if (k === 'pain') { cur().pain = v; commit(); return render(); }
  if (k === 'exnote') { cur().note = v; return commit(); } if (k === 'wnote') { st.active.note = v; return commit(); }
  if (k === 'routine') { const l = new Set(st.routineDone[today()] ?? []); v ? l.add(el.dataset.id) : l.delete(el.dataset.id); st.routineDone[today()] = [...l]; return commit(); }
  if (k === 'all') { ui.all = v; return render(); } if (k === 'own') { ui.own = v; return render(); } if (k === 'chartex') { ui.chartEx = v; return render(); }
  if (k === 'gcheck') { N.editGrocery(st, ui.gWeek, el.dataset.id, { checked: v }); commit(); return render(); }
  if (k === 'gqty') { const n = Math.round(+v); if (v === '' || !(n >= 0 && n <= 99999)) { toast('Enter a number from 0 up'); return render(); } N.editGrocery(st, ui.gWeek, el.dataset.id, { qty: n, base: +el.dataset.base }); return done('Amount updated'); }
  if (k === 'rsleep') { if (el.validity.badInput || (v !== '' && !(+v >= 0 && +v <= 16))) { toast('Enter 0 to 16 hours'); return render(); } rec().sleep = v === '' ? null : +v; return done('Saved'); }
  if (k === 'rnote') { rec().note = v; return done('Saved', false); }
  if (k === 'rtime' || k === 'rtext') { const i = st.routine[el.dataset.p][+el.dataset.n]; if (k === 'rtime' ? !isTime(v) : !v.trim()) { toast('This cannot be empty'); return render(); } i[k === 'rtime' ? 'time' : 'text'] = v; return done('Saved', false); }
  if (k === 'wday') { const m = { ...st.plan.weeks.at(-1).map }; if (v) m[el.dataset.d] = v; else delete m[el.dataset.d]; T.setWeekMap(st, m, today()); const n = Object.values(m).filter(x => st.plan.sessions[x].kind === 'strength').length; return done(n > 3 ? 'Saved. More than 3 strength days leaves little recovery.' : 'Training days saved'); }
  if (k === 'prep') { if (v) st.prep[el.dataset.id] = true; else delete st.prep[el.dataset.id]; return done(v ? 'One less thing to do' : 'Saved'); }
  if (k === 'start') { const e = D.isDate(v) ? T.setStart(st, v, today()) : 'Pick a date'; if (e) { toast(e); return render(); } Object.assign(ui, { week: homeWeek(), mealDay: homeDay(), gWeek: homeWeek() }); return done(`Starts ${D.fmt(v, { weekday: 'long', day: 'numeric', month: 'long' })}`); }
  if (k === 'mtime') { if (isTime(v)) { st.settings.mealTimes[el.dataset.id] = v; done('Saved', false); } return; }
  if (k === 'file') { const f = el.files[0]; el.value = ''; if (!f) return; if (f.size > 1e7) return toast('That file is too large to be a backup'); return f.text().then(t => { let d; try { d = Store.importText(t, today()); } catch (x) { return toast(x.message); } ask('Restore this backup?', `It has ${d.logs.length} workout${d.logs.length === 1 ? '' : 's'} and replaces everything on this device now.`, 'Restore', () => { st = d; readOnly = false; const ok = commit(); go('today'); toast(ok ? 'Backup restored' : 'Not saved on this device'); }); }); }
  const [p, s] = [k.slice(0, k.indexOf('_')), k.slice(k.indexOf('_') + 1)];
  if (p === 'eq') { st.equipment[s] = v; return done('Workouts updated for your equipment'); }
  if (p === 'food') { if (v) st.restrictions[s] = true; else delete st.restrictions[s]; return done('Meals updated'); }
  if (p === 'rem') { st.settings.reminders[s] = v; return done('Saved'); } if (p === 'remt') { if (isTime(v)) { st.settings.reminders[s + 'Time'] = v; done('Saved', false); } return; }
  if (['autoRest', 'sound', 'exam', 'clips'].includes(k)) { st.settings[k] = v; return done('Saved'); }
}
document.addEventListener('click', e => {
  if (!audio && (st.active || st.cook)) try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* optional */ }
  // iPhone suspends sound after a lock or an app switch. A tap may start it again.
  if (audio && audio.state !== 'running') audio.resume?.().catch(() => {});
  const tip = e.target.closest?.('[data-tip]'); if (tip) return showTip(tip);
  const b = e.target.closest?.('[data-act]'); if (b && Object.hasOwn(A, b.dataset.act)) A[b.dataset.act](b); else if (e.target === sheet) sheet.close();
});
const showTip = t => { t.closest('figure').querySelector('figcaption').textContent = t.dataset.tip; };
document.addEventListener('pointerover', e => { const t = e.target.closest?.('[data-tip]'); if (t) showTip(t); });
document.addEventListener('change', change);
document.addEventListener('input', e => { if (e.target.dataset.inp === 'q') { ui.q = e.target.value; const p = e.target.selectionStart; render(); const q = $('#q'); q.focus(); try { q.setSelectionRange(p, p); } catch { /* not supported */ } } });
addEventListener('hashchange', () => { if (location.hash === '#main') { history.replaceState(null, '', lastHash || '#today'); return main.focus(); } if (sheet.open) sheet.close(); render(); });
addEventListener('storage', e => { if (e.key === Store.KEY) { const r = Store.load(storage, today()); if (!r.unreadable) { st = r.state; render(); } } });
let dayShown = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (dayShown !== today()) { dayShown = today(); ui.mealDay = homeDay(); ui.week = ui.gWeek = homeWeek(); } render(); } });

if (!readOnly) commit();
showBanner(boot.problem); render(); animate();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
