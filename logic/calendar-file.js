// Builds an .ics file with floating local times, so events follow the phone's clock.
const esc = s => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
import { addDays, dow } from './dates.js';
export function buildCalendar(st, today, stamp) {
  const r = st.settings.reminders, map = st.plan.weeks.at(-1).map, ev = [];
  const push = (uid, days, time, mins, title, text) => {
    if (!days.length) return;
    let start = st.startDate > today ? st.startDate : today; while (!days.includes(dow(start))) start = addDays(start, 1);
    const [h, m] = time.split(':').map(Number), end = Math.min(h * 60 + m + mins, 1439), f = n => String(n).padStart(2, '0'), day = start.replaceAll('-', '');
    ev.push('BEGIN:VEVENT', `UID:regimen-${uid}@local`, `DTSTAMP:${stamp}`, `DTSTART:${day}T${f(h)}${f(m)}00`, `DTEND:${day}T${f(Math.floor(end / 60))}${f(end % 60)}00`,
      `RRULE:FREQ=WEEKLY;BYDAY=${days.map(d => DAYS[d]).join(',')}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(text)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, `TRIGGER:-PT${uid.startsWith('train') ? 10 : 0}M`, 'END:VALARM', 'END:VEVENT');
  };
  if (r.training) for (const [d, sid] of Object.entries(map)) push('train-' + d, [+d], r.trainingTime, st.plan.sessions[sid].kind === 'light' ? 25 : 45, st.plan.sessions[sid].name, st.plan.sessions[sid].focus);
  const every = [0, 1, 2, 3, 4, 5, 6];
  if (r.morning) push('morning', every, r.morningTime, 15, 'Morning routine', st.routine.morning.map(x => x.text).join('\n'));
  if (r.study) push('study', [1, 2, 3, 4, 5], r.studyTime, 50, 'Study block', '50 minutes, phone in another room');
  if (r.evening) push('evening', every, r.eveningTime, 15, 'Evening routine', st.routine.evening.map(x => x.text).join('\n'));
  if (!ev.length) return null;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Regimen//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR', ''].join('\r\n');
}
