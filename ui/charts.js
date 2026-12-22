// Small single-series charts. Each point has a large hit area that writes its value under the chart.
const W = 340, H = 150, X0 = 30, Y0 = 122, T = 16;
const nice = m => { const s = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 300, 400, 500, 600]; return s.find(x => x >= m) ?? Math.ceil(m / 100) * 100; };
export function chart(kind, pts, { unit, label, esc }) {
  const max = nice(Math.max(1, ...pts.map(p => p.v))), slot = (W - X0) / pts.length, y = v => Y0 - v / max * (Y0 - T), x = i => X0 + slot * (i + .5);
  const every = Math.ceil(pts.length / 6), bw = Math.min(24, slot * .6), li = pts.length - 1;
  const marks = kind === 'bar'
    ? pts.map((p, i) => { if (!p.v) return ''; const h = Y0 - y(p.v), r = Math.min(4, h), l = x(i) - bw / 2; return `<path class="m" d="M${l} ${Y0}v${-(h - r)}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`; }).join('')
    : `<path class="l" d="M${pts.map((p, i) => `${x(i)} ${y(p.v)}`).join('L')}"/>` + pts.map((p, i) => `<circle class="m dot" cx="${x(i)}" cy="${y(p.v)}" r="4.5"/>`).join('');
  return `<figure style="margin:0"><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
  ${[0, max / 2, max].map(v => `<path class="g" d="M${X0} ${y(v)}H${W}"/><text x="${X0 - 6}" y="${y(v) + 4}" text-anchor="end">${+v.toFixed(1)}</text>`).join('')}${marks}
  ${pts.map((p, i) => i % every === (li % every) ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(p.l)}</text>` : '').join('')}
  ${pts[li].v ? `<text class="v" x="${x(li)}" y="${y(pts[li].v) - 9}" text-anchor="middle">${pts[li].v}</text>` : ''}
  ${pts.map((p, i) => `<rect class="hit" data-tip="${esc(`${p.full ?? p.l}: ${p.v} ${unit}${p.extra ?? ''}`)}" x="${X0 + slot * i}" y="0" width="${slot}" height="${Y0}"/>`).join('')}</svg>
  <figcaption class="small mid" style="min-height:1.4em">${esc(unit[0].toUpperCase() + unit.slice(1))}. Tap a point for its value.</figcaption></figure>
  <details><summary class="small">Show as table</summary><table><tr><th>Date</th><th>${esc(unit)}</th></tr>${pts.map(p => `<tr><td>${esc(p.full ?? p.l)}</td><td class="num">${p.v}${esc(p.extra ?? '')}</td></tr>`).join('')}</table></details>`;
}
