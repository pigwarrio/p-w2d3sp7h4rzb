import { MUSCLES as HOT } from '../data/exercises.js';
// Side-view figures. Limb lengths are fixed; elbows and knees are solved, so proportions never change.
const L = { torso: 40, arm: 20, leg: 30 }, rad = a => a * Math.PI / 180;
// Pose: h hip, t torso angle (degrees, 90 = upright), a/f hand and foot, a2/f2 far limbs, e/k bend direction, n head angle.
const line = (x, y, ang, o) => ({ h: [x + 59.99 * Math.cos(rad(ang)), y - 59.99 * Math.sin(rad(ang))], t: ang, f: [x, y], toe: 0, ln: ang, ...o });
const quad = { h: [80, 95], t: 4, f: [50, 126], a: [120, 127], toe: 0 };
const stand = (o = {}) => ({ h: [90, 67], t: 90, f: [90, 126], a: [92, 66], ...o });
const chair = (x, w = 36) => ['chair', x, w];
const F = {
  push_up: { p: [line(30, 126, 21, { a: [124, 128] }), line(30, 126, 6, { a: [124, 128] })] },
  backpack_push_up: { pack: 'back', p: [line(30, 126, 21, { a: [124, 128] }), line(30, 126, 6, { a: [124, 128] })] },
  incline_push_up: { props: [chair(98)], p: [line(30, 126, 44, { a: [108, 92] }), line(30, 126, 32, { a: [108, 92] })] },
  decline_push_up: { props: [chair(12)], p: [line(38, 90, 0, { a: [137, 128] }), line(38, 90, -13, { a: [137, 128] })] },
  floor_press: { pack: 'bell', p: [{ h: [95, 122], t: 180, f: [127, 126], a: [56, 84] }, { h: [95, 122], t: 180, f: [127, 126], a: [62, 104], e: 1 }] },
  pike_push_up: { p: [{ h: [78, 76], t: -50, f: [50, 126], a: [130, 128], toe: 0 }, { h: [84, 79], t: -60, f: [50, 126], a: [130, 128], toe: 0 }] },
  pike_hold: { p: [{ h: [78, 76], t: -50, f: [50, 126], a: [130, 128], toe: 0 }, { h: [78, 74], t: -48, f: [50, 126], a: [130, 128], toe: 0 }] },
  towel_row: { towel: 'foot', p: [{ h: [70, 122], t: 82, f: [127, 122], a: [112, 96], toe: 'up' }, { h: [70, 122], t: 94, f: [127, 122], a: [82, 102], toe: 'up' }] },
  backpack_row: { pack: 'hand', props: [chair(106)], p: [{ h: [62, 73], t: 18, f: [70, 126], a: [98, 98], a2: [116, 92] }, { h: [62, 73], t: 18, f: [70, 126], a: [84, 76], a2: [116, 92] }] },
  dumbbell_row: { pack: 'bell', props: [chair(106)], p: [{ h: [62, 73], t: 18, f: [70, 126], a: [98, 98], a2: [116, 92] }, { h: [62, 73], t: 18, f: [70, 126], a: [84, 76], a2: [116, 92] }] },
  floor_pulldown: { towel: 'hands', p: [{ h: [84, 123], t: 8, f: [25, 126], a: [162, 114], toe: 0, e: 1 }, { h: [84, 123], t: 10, f: [25, 126], a: [134, 112], toe: 0, e: 1 }] },
  chin_up_negative: { props: [['bar', 98]], p: [stand({ h: [92, 46], a: [98, -9], f: [84, 102], k: 1, e: 1 }), stand({ h: [92, 68], a: [98, -9], f: [86, 124], e: 1 })] },
  chin_up: { props: [['bar', 98]], p: [stand({ h: [92, 68], a: [98, -9], f: [86, 124], e: 1 }), stand({ h: [92, 46], a: [98, -9], f: [84, 102], e: 1 })] },
  y_raise: { p: [{ h: [84, 123], t: 3, f: [25, 126], a: [163, 124], toe: 0 }, { h: [84, 123], t: 7, f: [25, 126], a: [162, 106], toe: 0 }] },
  backpack_curl: { pack: 'hand', p: [stand({ a: [94, 65] }), stand({ a: [107, 38] })] },
  squat: { p: [stand({ a: [100, 64] }), { h: [66, 104], t: 55, f: [90, 126], a: [127, 72] }] },
  backpack_squat: { pack: 'chest', p: [stand({ a: [104, 42] }), { h: [66, 104], t: 60, f: [90, 126], a: [101, 82] }] },
  kit_goblet_squat: { pack: 'bell', p: [stand({ a: [104, 42] }), { h: [66, 104], t: 60, f: [90, 126], a: [101, 82] }] },
  split_squat: { p: [{ h: [90, 73], t: 90, f: [114, 126], f2: [64, 126], a: [92, 70] }, { h: [90, 98], t: 88, f: [114, 126], f2: [64, 126], a: [93, 96] }] },
  reverse_lunge: { p: [stand({ f2: [90, 126] }), { h: [82, 97], t: 84, f: [104, 126], f2: [54, 126], a: [88, 95] }], shift: 1 },
  bulgarian_split_squat: { props: [chair(24)], p: [{ h: [88, 70], t: 88, f: [106, 126], f2: [50, 90], a: [90, 68] }, { h: [84, 96], t: 80, f: [106, 126], f2: [50, 90], a: [93, 94] }] },
  calf_raise: { p: [stand({ toe: [100, 129] }), stand({ h: [90, 58], f: [90, 117], a: [92, 57], toe: [100, 129] })] },
  single_leg_calf_raise: { props: [['wall', 118]], p: [stand({ toe: [100, 129], a: [116, 44], f2: [72, 112] }), stand({ h: [90, 58], f: [90, 117], a: [116, 38], toe: [100, 129], f2: [72, 103] })] },
  balance_stand: { props: [['wall', 136]], p: [stand({ f2: [112, 90], a: [98, 65], a2: [82, 64] }), stand({ h: [91, 67], f2: [112, 86], a: [100, 64], a2: [80, 63] })] },
  glute_bridge: { p: [{ h: [90, 122], t: 180, f: [122, 126], a: [86, 126], e: 1 }, { h: [87, 102], t: 209, f: [122, 126], a: [86, 126], e: 1 }] },
  single_leg_bridge: { p: [{ h: [90, 122], t: 180, f: [122, 126], f2: [146, 106], a: [86, 126], e: 1 }, { h: [87, 102], t: 209, f: [122, 126], f2: [141, 78], a: [86, 126], e: 1 }] },
  hamstring_slide: { towel: 'under', p: [{ h: [87, 103], t: 208, f: [120, 126], a: [86, 126], e: 1, toe: 'up' }, { h: [89, 114], t: 191, f: [146, 126], a: [86, 126], e: 1, toe: 'up' }] },
  backpack_rdl: { pack: 'hand', p: [stand({ a: [98, 66] }), { h: [70, 72], t: 18, f: [88, 126], a: [100, 98] }] },
  kit_rdl: { pack: 'bell', p: [stand({ a: [98, 66] }), { h: [70, 72], t: 18, f: [88, 126], a: [100, 98] }] },
  bar_rdl: { pack: 'disc', p: [stand({ a: [98, 66] }), { h: [70, 72], t: 18, f: [88, 126], a: [100, 98] }] },
  bar_row: { pack: 'disc', p: [{ h: [66, 73], t: 25, f: [78, 126], a: [103, 94] }, { h: [66, 73], t: 25, f: [78, 126], a: [84, 78] }] },
  bar_curl: { pack: 'disc', p: [stand({ a: [94, 65] }), stand({ a: [107, 38] })] },
  bell_deadlift: { pack: 'kettle', p: [{ h: [68, 86], t: 38, f: [88, 126], a: [95, 100] }, stand({ a: [94, 66] })] },
  bell_squat: { pack: 'kettle', p: [stand({ a: [104, 42] }), { h: [66, 104], t: 60, f: [90, 126], a: [101, 82] }] },
  farmer_hold: { pack: 'bell', p: [stand({ a: [94, 66] }), stand({ h: [90, 66.6], a: [94, 65.6] })] },
  handle_push_up: { props: [['grip', 124]], p: [line(30, 126, 23, { a: [124, 121] }), line(30, 126, 9, { a: [124, 121] })] },
  kit_curl: { pack: 'bell', p: [stand({ a: [94, 65] }), stand({ a: [107, 38] })] },
  kit_split_squat: { pack: 'bell', p: [{ h: [90, 73], t: 90, f: [114, 126], f2: [64, 126], a: [104, 48] }, { h: [90, 98], t: 88, f: [114, 126], f2: [64, 126], a: [105, 73] }] },
  single_leg_rdl: { p: [stand({ f2: [88, 126] }), { h: [84, 70], t: 8, f: [90, 126], f2: [26, 62], a: [122, 103], toe2: 0 }] },
  plank: { p: [line(30, 126, 11, { a: [150, 128] }), line(30, 126, 12, { a: [150, 128] })] },
  shoulder_tap: { p: [line(30, 126, 21, { a: [124, 128], a2: [124, 128] }), line(30, 126, 21, { a: [124, 128], a2: [116, 98] })] },
  side_plank: { p: [line(30, 126, 6, { a: [148, 128], a2: [128, 78] }), line(30, 126, 12, { a: [148, 128], a2: [128, 66] })] },
  dead_bug: { p: [{ h: [100, 123], t: 179, f: [130, 94], f2: [130, 94], a: [60, 84], a2: [60, 84] }, { h: [100, 123], t: 179, f: [130, 94], f2: [158, 115], a: [60, 84], a2: [22, 112] }] },
  bird_dog: { p: [{ ...quad, a2: [120, 127], f2: [50, 126] }, { ...quad, a2: [158, 84], f2: [22, 88], toe2: 0 }] },
  hollow_hold: { p: [{ h: [98, 123], t: 170, f: [156, 114], a: [23, 104], toe: 0, n: 165 }, { h: [98, 123], t: 162, f: [156, 106], a: [25, 92], toe: 0, n: 155 }] },
  frog_stand: { props: [['pillow', 142]], p: [{ h: [76, 86], t: -12, f: [76, 126], a: [108, 128] }, { h: [80, 72], t: -32, f: [76, 104], a: [108, 128], n: -10 }] },
  wall_plank: { props: [['wall', 22]], p: [line(28, 80, -6, { a: [126, 128] }), line(28, 66, -13.5, { a: [126, 128] })] },
  squat_jump: { p: [{ h: [76, 88], t: 62, f: [90, 126], a: [70, 82] }, stand({ h: [90, 52], f: [90, 110], a: [104, 24], toe: 'down' })] },
  high_knees: { p: [stand({ f2: [90, 126], a: [100, 60], a2: [84, 62] }), stand({ f2: [112, 88], a: [104, 50], a2: [74, 60] })] },
  cat_cow: { p: [{ ...quad, t: 2, n: -40, back: -9 }, { ...quad, t: 4, n: 25, back: 7 }] },
  arm_circles: { circle: 1, p: [stand({ a: [90, 66] }), stand({ a: [90, -12] })] },
  hip_flexor: { p: [{ h: [84, 97], t: 90, f: [108, 126], f2: [54, 126], a: [96, 92] }, { h: [92, 99], t: 92, f: [108, 126], f2: [58, 126], a: [103, 94] }] },
  deep_squat_hold: { p: [{ h: [68, 108], t: 62, f: [88, 126], a: [106, 88] }, { h: [67, 110], t: 65, f: [88, 126], a: [104, 90] }] },
  hamstring_stretch: { p: [{ h: [74, 70], t: 5, f: [88, 126], a: [112, 104] }, { h: [72, 71], t: -42, f: [88, 126], a: [104, 126], n: -80 }] },
  child_pose: { p: [{ h: [68, 100], t: 8, f: [56, 126], a: [138, 124], toe: 0, n: -20 }, { h: [66, 104], t: -14, f: [56, 126], a: [143, 126], toe: 0 }] },
  reverse_crunch: { p: [{ h: [100, 123], t: 179, f: [130, 94], a: [97, 126], e: 1 }, { h: [97, 112], t: 198, f: [100, 70], a: [92, 126], e: 1 }] },
  close_push_up: { props: [chair(98)], p: [line(30, 126, 44, { a: [106, 92] }), line(30, 126, 31, { a: [106, 92] })] },
  lateral_raise: { front: 1, p: [stand(), stand()] },
  chest_stretch: { props: [['wall', 60]], p: [stand({ h: [92, 67], a: [64, 40], e: 1 }), stand({ h: [96, 67], a: [64, 36], e: 1, f: [94, 126] })] }
};
export const hasFigure = id => !!F[id];
export const figureIds = Object.keys(F);
function joint(a, b, len, sign) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01;
  if (d > 2 * len) { b = [a[0] + dx / d * 2 * len, a[1] + dy / d * 2 * len]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = 2 * len; }
  const h = Math.sqrt(Math.max(0, len * len - d * d / 4));
  return [[(a[0] + b[0]) / 2 + dy / d * h * sign, (a[1] + b[1]) / 2 - dx / d * h * sign], b];
}
const mix = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : k < .5 ? a : b;
const n = v => v.toFixed(1), pt = p => n(p[0]) + ' ' + n(p[1]);
export function overreach(id) { // used by tests: how far a target lies outside limb reach
  return Math.max(...F[id].p.flatMap(p => { const s = sh(p), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); return [d(s, p.a) - 40, p.a2 ? d(s, p.a2) - 40 : 0, d(p.h, p.f) - 60, p.f2 ? d(p.h, p.f2) - 60 : 0]; }));
}
const sh = p => [p.h[0] + L.torso * Math.cos(rad(p.t)), p.h[1] - L.torso * Math.sin(rad(p.t))];
const at = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1; return [x / d, y / d]; }, off = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
// Rounded, tapered limb between two joints.
const cap = (a, b, ra, rb, c) => { const [x, y] = unit(a, b), m = [y, -x]; return `<path class="${c}" d="M${pt(off(a, m, ra))}L${pt(off(b, m, rb))}A${rb} ${rb} 0 0 1 ${pt(off(b, m, -rb))}L${pt(off(a, m, -ra))}A${ra} ${ra} 0 0 1 ${pt(off(a, m, ra))}Z"/>`; };
// Muscle belly: a lens along a segment, pushed towards side m.
const belly = (a, b, m, out, inn = 0) => { const c = at(a, b, .5); return `<path class="hot" d="M${pt(a)}Q${pt(off(c, m, out * 2))} ${pt(b)}Q${pt(off(c, m, inn * 2))} ${pt(a)}Z"/>`; };
const smooth = q => { const m = q.map((p, k) => at(p, q[(k + 1) % q.length], .5)); return 'M' + pt(m.at(-1)) + q.map((p, k) => `Q${pt(p)} ${pt(m[k])}`).join('') + 'Z'; };
const dot = (p, r, c) => `<circle class="${c}" cx="${n(p[0])}" cy="${n(p[1])}" r="${r}"/>`;
const FLOOR = '<path class="floor" d="M4 131H196"/>';
function frontFrame(k) { // lateral raise, seen from the front
  const ang = rad(9 + 76 * k), side = d => { const s = [100 + 12 * d, 31], e = [s[0] + 20 * Math.sin(ang) * d, s[1] + 20 * Math.cos(ang)], h = [e[0] + 20 * Math.sin(ang + .12) * d, e[1] + 20 * Math.cos(ang + .12)];
    return cap([100 + 5 * d, 70], [100 + 8 * d, 98], 6.4, 4.4, 'body') + cap([100 + 8 * d, 98], [100 + 9 * d, 125], 4.5, 2.7, 'body') + cap([100 + 9 * d, 126], [100 + 13 * d, 128.5], 2.8, 2.2, 'body') + cap(s, e, 4.7, 3.5, 'body') + cap(e, h, 3.4, 2.3, 'body') + `<rect class="prop" x="${n(h[0] - 3.5)}" y="${n(h[1] - 3)}" width="7" height="15" rx="2.5"/>` + dot(h, 2.8, 'body') + dot(s, 5.8, 'hot'); };
  return FLOOR + side(-1) + side(1) + `<path class="body" d="${smooth([[86, 25], [114, 25], [112, 45], [107, 60], [109, 75], [91, 75], [93, 60], [88, 45]])}"/><path class="shorts" d="M90 66h20l1.500 14h-10l-1.500-5l-1.500 5h-10z"/>` + dot([88, 31], 5.8, 'hot') + dot([112, 31], 5.8, 'hot') + cap([100, 27], [100, 16], 3.2, 3.2, 'body') + '<ellipse class="body" cx="100" cy="11" rx="6.200" ry="7.800"/>';
}
export function frame(id, k) {
  const fig = F[id], [A, B] = fig.p, P = {}, hot = (HOT[id] ?? '').split(' ');
  if (fig.front) return frontFrame(k);
  for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) P[key] = A[key] === undefined ? B[key] : B[key] === undefined ? A[key] : mix(A[key], B[key], k);
  if (P.ln !== undefined) P.h = [P.f[0] + 59.99 * Math.cos(rad(P.ln)), P.f[1] - 59.99 * Math.sin(rad(P.ln))]; // keeps the legs straight between poses
  const s = sh(P);
  if (fig.circle) P.a = [s[0] + 39 * Math.sin(k * 2 * Math.PI), s[1] + 39 * Math.cos(k * 2 * Math.PI)];
  const head = P.n ?? P.t, hu = [Math.cos(rad(head)), -Math.sin(rad(head))], hd = off(s, hu, 14.5), u = unit(P.h, s), fr = [-u[1], u[0]];
  const leg = (to, toe, c) => { const [kn, an] = joint(P.h, to, L.leg, P.k ?? 1), v = unit(P.h, kn), m = [v[1], -v[0]], w = unit(kn, an), b = [-w[1], w[0]], near = c === 'body';
    const tip = toe === 0 ? null : Array.isArray(toe) ? toe : toe === 'up' ? [an[0] + 2, an[1] - 9] : toe === 'down' ? [an[0] + 5, an[1] + 8] : [an[0] + 9, an[1] + 2.5], calf = belly(at(kn, an, .04), at(kn, an, .66), b, 5.2, 1);
    return [(tip ? cap(an, tip, 2.9, 2.1, c) : dot(an, 3, c)) + cap(kn, an, 4.4, 2.6, c) + (near && hot.includes('calves') ? calf : calf.replace('hot', c + ' flat')) + cap(P.h, kn, 7, 4.7, c) + (near ? (hot.includes('quads') ? belly(at(P.h, kn, .24), at(P.h, kn, .94), m, 5.8, .6) : '') + (hot.includes('hams') ? belly(at(P.h, kn, .24), at(P.h, kn, .94), m, -5.8, -.6) : '') : '') + cap(P.h, at(P.h, kn, .3), 7.300, 6.600, near ? 'shorts' : 'shorts far'), an]; };
  const arm = (to, c) => { const [el, ha] = joint(s, to, L.arm, P.e ?? -1), v = unit(s, el), m = [v[1], -v[0]], near = c === 'body';
    return [cap(s, el, 4.9, 3.5, c) + (near && hot.includes('biceps') ? belly(at(s, el, .2), at(s, el, .98), m, 4.6, .3) : '') + (near && hot.includes('triceps') ? belly(at(s, el, .12), at(s, el, .98), m, -4.8, -.3) : '') + cap(el, ha, 3.5, 2.2, c) + dot(ha, 2.8, c) + dot(s, 5.300, near && hot.includes('shoulder') ? 'hot' : c + ' flat'), ha]; };
  let back = '', front = '';
  if (P.f2) back += leg(P.f2, P.toe2, 'far')[0];
  if (P.a2) back += arm(P.a2, 'far')[0];
  const [legs, fe] = leg(P.f, P.toe, 'body'), [arms, hand] = arm(P.a, 'body');
  const bend = z => [0, (P.back ?? 0) * 4 * z * (1 - z)], ax = z => { const b = bend(z), p = at(P.h, s, z); return [p[0] + b[0], p[1] + b[1]]; }, side = (z, w) => off(ax(z), fr, w);
  const torso = `<path class="body" d="${smooth([side(-.1, 6), side(.3, 6.4), side(.72, 10), side(1.04, 5.5), side(1.08, -4.5), side(.74, -9.5), side(.32, -5.4), side(-.1, -7.500)])}"/>`;
  const muscle = (hot.includes('abs') ? belly(side(.1, 2.500), side(.62, 4), fr, 3.4, -.6) : '') + (hot.includes('obliques') ? belly(side(.08, 0), side(.62, 0), fr, 3.600, -3.600) : '') + (hot.includes('chest') ? belly(side(.58, 3), side(1, 2.500), fr, 5, -1.200) : '') + (hot.includes('back') ? belly(side(.28, -2), side(1, -2.500), fr, -5.600, .8) : '') + (hot.includes('lowback') ? belly(side(.04, -2.500), side(.52, -2.500), fr, -3, .6) : '');
  const glute = hot.includes('glutes') ? dot(off(off(P.h, fr, -3.200), u, .5), 5.600, 'hot') : '';
  front += torso + muscle + legs + glute + cap(s, hd, 3.4, 3.2, 'body') + `<ellipse class="body" cx="0" cy="0" rx="7.900" ry="6.400" transform="translate(${pt(hd)}) rotate(${n(-head)})"/>`;
  const pack = (x, y, a = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})"><rect class="prop" x="-8" y="-10" width="16" height="20" rx="4.500"/><path class="seam" d="M-5 2h10M-3 -10q3 -4 6 0"/></g>`;
  if (fig.pack === 'hand') back += pack(hand[0], hand[1] + 11);
  if (fig.pack === 'chest') front += pack(hand[0] - 1, hand[1] - 2);
  const bell = fig.pack === 'bell' ? `<path class="bell" d="M${n(hand[0] - 8)} ${n(hand[1])}h16"/><path class="bell big" d="M${n(hand[0] - 7)} ${n(hand[1] - 3.500)}v7M${n(hand[0] + 7)} ${n(hand[1] - 3.500)}v7"/>` : '';
  const held = fig.pack === 'disc' ? dot(hand, 9, 'prop') + dot(hand, 2, 'bar2') : fig.pack === 'kettle' ? `<path class="bell" d="M${n(hand[0] - 6)} ${n(hand[1] + 9)}V${n(hand[1])}h12v9"/>` + dot([hand[0], hand[1] + 16], 9, 'prop') : '';
  if (fig.pack === 'back') front += pack(...off(off(s, u, -14), fr, -16), 90 - P.t);
  if (fig.towel === 'foot') back += `<path class="cloth" d="M${pt(hand)}L${n(fe[0] + 3)} ${n(fe[1] - 4)}"/>`;
  if (fig.towel === 'hands') front += dot(hand, 3, 'cloth');
  if (fig.towel === 'under') back += `<path class="cloth" d="M${n(fe[0] - 9)} 129h18"/>`;
  const props = (fig.props ?? []).map(([k2, x, w]) => k2 === 'chair' ? `<path class="prop2" d="M${x} 95h${w}M${x + 3} 95V130M${x + w - 3} 95V130"/>` : k2 === 'wall' ? `<path class="prop2" d="M${x} -14V130"/>` : k2 === 'grip' ? `<path class="bell" d="M${x - 6} 122h12M${x - 5} 122v8M${x + 5} 122v8"/>` : k2 === 'bar' ? `<circle class="bar2" cx="${x}" cy="-10" r="2.500"/>` : `<rect class="prop" x="${x}" y="121" width="30" height="9" rx="4"/>`).join('');
  return FLOOR + props + back + front + arms + bell + held;
}
// Real tempo: [cue out, seconds, pause, cue back, seconds, pause]. Holds just breathe.
const down = up => ['Lower slowly', 2.200, .5, up, 1.200, .6], CUE = { push_up: down('Push up'), incline_push_up: down('Push away'), close_push_up: down('Push away, elbows in'), backpack_push_up: down('Push up'), decline_push_up: down('Push up'), floor_press: down('Press up'), pike_push_up: down('Push up'),
  towel_row: ['Pull, squeeze', 1.800, 1, 'Return slowly', 2.200, .3], backpack_row: ['Pull to your hip', 1.200, .6, 'Lower slowly', 2.200, .4], dumbbell_row: ['Pull to your hip', 1.200, .6, 'Lower slowly', 2.200, .4], floor_pulldown: ['Pull to your ribs', 1.400, .8, 'Reach long', 2, .3], chin_up_negative: ['Lower for 3 to 5 s', 4, .4, 'Step back up', 1, .8], chin_up: ['Pull up', 1.400, .5, 'Lower slowly', 2.600, .4], y_raise: ['Lift, thumbs up', 1.200, 1.600, 'Lower slowly', 1.600, .3], backpack_curl: ['Curl', 1.200, .4, 'Lower for 3 s', 3, .3], lateral_raise: ['Raise to shoulder height', 1.400, .5, 'Lower for 3 s', 2.800, .3],
  squat: down('Stand tall'), backpack_squat: ['Down for 3 s', 3, .4, 'Stand tall', 1.200, .5], kit_goblet_squat: down('Stand tall'), split_squat: down('Drive up'), kit_split_squat: down('Drive up'), handle_push_up: down('Push up'), bell_squat: down('Stand tall'), bar_rdl: ['Hips back, back flat', 2.400, .4, 'Stand tall', 1.300, .5], bar_row: ['Pull to your stomach', 1.200, .6, 'Lower slowly', 2.200, .4], bar_curl: ['Curl', 1.200, .4, 'Lower for 3 s', 3, .3], bell_deadlift: ['Stand tall', 1.300, .6, 'Lower slowly', 2.200, .6], kit_curl: ['Curl', 1.200, .4, 'Lower for 3 s', 3, .3], kit_rdl: ['Hips back, back flat', 2.400, .4, 'Stand tall', 1.300, .5], reverse_lunge: ['Step back and lower', 2, .4, 'Drive up', 1.200, .6], bulgarian_split_squat: down('Drive up'), calf_raise: ['Rise', 1, 1, 'Lower slowly', 2, .3], single_leg_calf_raise: ['Rise', 1, 1, 'Lower slowly', 2, .3],
  glute_bridge: ['Lift your hips', 1.200, 1, 'Lower slowly', 1.800, .3], single_leg_bridge: ['Lift your hips', 1.200, 1, 'Lower slowly', 1.800, .3], hamstring_slide: ['Slide out slowly', 3, .3, 'Pull in', 1.600, .5], backpack_rdl: ['Hips back, back flat', 2.400, .4, 'Stand tall', 1.300, .5], single_leg_rdl: ['Tip forward', 2.400, .4, 'Stand tall', 1.400, .6],
  shoulder_tap: ['Tap', .8, .5, 'Hand down', .8, .5], dead_bug: ['Reach out', 1.800, .5, 'Come back', 1.400, .3], bird_dog: ['Reach long', 1.500, 1, 'Come back', 1.300, .3], reverse_crunch: ['Curl your hips up', 1.200, .5, 'Lower slowly', 2.400, .3], squat_jump: ['Jump', .45, .1, 'Land softly', .5, 1.300], high_knees: ['Knee up', .4, .15, 'Down', .4, .15], cat_cow: ['Look up, belly down', 2, .4, 'Round your back', 2, .4], arm_circles: ['Big slow circles', 2.500, 0, 'Big slow circles', 2.500, 0], frog_stand: ['Lean in, feet light', 2, 2.500, 'Feet down', 1.200, .6], hamstring_stretch: ['Fold and relax', 2.500, 2, 'Come up slowly', 2, .5], child_pose: ['Sink back, reach', 2.500, 2.500, 'Rest', 2, .5] };
const HOLD = ['Hold and breathe', 2.200, .3, 'Hold and breathe', 2.200, .3], cueOf = id => CUE[id] ?? HOLD;
export function moment(id, sec) { // where the movement is after `sec` seconds
  const [a, d1, p1, b, d2, p2] = cueOf(id), T = d1 + p1 + d2 + p2, x = sec % T, ease = v => (1 - Math.cos(v * Math.PI)) / 2;
  if (F[id].circle) return { k: x / T, cue: a };
  if (x < d1) return { k: ease(x / d1), cue: a }; if (x < d1 + p1) return { k: 1, cue: p1 >= .8 ? 'Pause' : a };
  if (x < d1 + p1 + d2) return { k: 1 - ease((x - d1 - p1) / d2), cue: b }; return { k: 0, cue: p2 >= 1 ? 'Reset' : b };
}
// Low exercises get a tighter frame, so the figure is larger.
// Small body for the muscle filter: front view, or the back for "back".
const SPOT = { shoulders: [[13, 17.5, 3.8, 3.8], [35, 17.5, 3.8, 3.8]], back: [[19.5, 22, 4.6, 7], [28.5, 22, 4.6, 7]], chest: [[19.4, 20, 4.6, 3.6], [28.6, 20, 4.6, 3.6]], arms: [[11, 25, 2.7, 5], [37, 25, 2.7, 5]], abs: [[22, 29.5, 1.9, 5], [26, 29.5, 1.9, 5]], legs: [[19.4, 45, 3.1, 6.5], [28.6, 45, 3.1, 6.5]] };
const OUTLINE = '<ellipse cx="24" cy="7" rx="4" ry="5"/><path d="M21.500 11h5v3l8 2q4 1.500 4 6l1.500 9 .5 9h-3.500l-2-9-2-7-1 9 1 5 1 12-1.500 13 .5 5h-5l-1-6-.5-13-1-6-1 6-.5 13-1 6h-5l.5-5L16 50l1-12 1-5-1-9-2 7-2 9H9.500l.5-9 1.500-9q0-4.500 4-6l6-2z"/><path class="sh" d="M16.800 35h14.400l.8 6h-6.500l-1.500-2-1.500 2H16z"/>';
const FRONT = '<path class="ln" d="M24 16.500v17M15.500 22.500q4 2.500 8.500 .8q4.500 1.700 8.500-.8M20.500 27.500h7M20.500 30.800h7M20 25l.5 9M28 25l-.5 9M19.500 43v8M28.500 43v8M19 54.500l-.5 6M29 54.500l.5 6"/>', BACK = '<path class="ln" d="M24 14v20M18 16.500l6 6 6-6M16.500 24q4 1 6 8M31.500 24q-4 1-6 8M19.500 43v8M28.500 43v8"/>';
const spots = (k, o = 1) => SPOT[k].map(([x, y, a, b]) => `<ellipse class="lit" cx="${x}" cy="${y}" rx="${a}" ry="${b}" opacity="${o}"/>`).join('');
const body = (box, back, lit) => `<svg class="body-ic" viewBox="${box}" aria-hidden="true">${OUTLINE}${lit}${back ? BACK : FRONT}</svg>`;
export const bodyIcon = (k, crop) => body(!crop ? '4 0 40 66' : k === 'legs' ? '6 31 36 34' : '6 5 36 34', k === 'back', k ? spots(k) : '');
// Front and back together. tired: 0 (rested) to 1 (just trained), per area.
export const bodyMap = tired => { const s = ks => ks.map(k => spots(k, (tired[k] * .9).toFixed(2))).join(''); return body('4 0 40 66', false, s(['shoulders', 'chest', 'arms', 'abs', 'legs'])) + body('4 0 40 66', true, s(['shoulders', 'back', 'arms', 'legs'])); };
const low = id => !F[id].circle && !F[id].front && !F[id].props?.some(p => p[0] !== 'chair' && p[0] !== 'pillow' && p[0] !== 'grip') && F[id].p.every(p => Math.min(sh(p)[1] - 22, p.h[1], p.a[1], p.f[1], p.a2?.[1] ?? 99, p.f2?.[1] ?? 99) > 36);
export const figure = (id, k = 0) => F[id] ? `<svg class="fig" viewBox="${low(id) ? '0 34 200 102' : '0 -18 200 154'}" role="img" aria-label="Simplified side view of the movement" data-fig="${id}">${frame(id, k)}</svg>` : '';
// Player with a live cue. Mode is 'play', 'slow', 'start' or 'end'.
let mode = 'play';
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const setMode = m => { mode = m; paint(performance.now()); };
export const demo = id => `<div class="demo"><div class="stage">${figure(id).replace('class="fig"', 'class="fig play"')}<p class="cue" aria-hidden="true"></p></div><div class="seg four" role="group" aria-label="Demonstration">${[['play', 'Play'], ['slow', 'Slow'], ['start', 'Start'], ['end', 'End']].map(([v, l]) => `<button data-act="demo" data-v="${v}" aria-pressed="${v === mode}">${l}</button>`).join('')}</div></div>`;
function paint(t) {
  document.querySelectorAll('svg[data-fig].play').forEach(s => { const id = s.dataset.fig, m = mode === 'start' ? { k: 0, cue: 'Start position' } : mode === 'end' ? { k: F[id].circle ? .5 : 1, cue: 'End position' } : moment(id, t / 1000 * (mode === 'slow' ? .4 : 1)), c = s.parentElement.querySelector('.cue');
    s.innerHTML = frame(id, m.k); if (c && c.textContent !== m.cue) c.textContent = m.cue; });
}
let started = false;
export function animate() {
  if (started) return; started = true; if (still()) mode = 'start';
  let last = 0; const tick = t => { if (t - last > 30) { last = t; paint(t); } requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
