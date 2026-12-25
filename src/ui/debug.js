// With ?debug: what the director is doing, and both records of the floor he is on: the hotel as it is, and the sheet as it shows it (F7.3).
import { data, printed } from '../map/shown.js';

const W = 250, H = 170, TINT = { white: '#d8d4c8', green: '#6fae76', yellow: '#d6a51c', red: '#c03038', grey: '#8a867e', black: '#2a2622' }, _ = 0; void _;
export function tell(G) {
  const X = G.me?.director; if (!X) return ''; const L = X.list, i = G.pick ?? 0, q = L[i], n = (s) => Math.max(0, Math.round(s)), g = X.guest, left = Object.entries(X.used).filter(([, v]) => v).map(([k, v]) => k + (v > 1 ? '×' + v : '')).join(' ');
  return `\nглава ${X.chapter}   в комнате ${n(X.at)} с   ${X.run ? 'идёт ' + X.run.id : `последнее событие ${X.last < 0 ? '-' : n(X.t - X.last) + ' с назад'}`}   знаков ${X.signs.filter((s) => X.t - s.t < 60).length}   громких ${X.loud}\nдиректор: ${X.why}\n${X.mind.line}\n${X.others.line}\nбыло: ${left || '-'}\n[ ] выбрать, \\ начать:  ${i + 1}/${L.length}  ${q.id}  ${q.name}`;
}
export function plans(cv, G) {
  const H0 = G.hotel, m = G.me?.map, a = H0?.area, P = G.player.pos, area = a?.[0] === 'z' ? 'f0' : a; if (!m || !area) return; if (cv.width !== W * 2 + 8) { cv.width = W * 2 + 8; cv.height = H + 18; } const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, cv.width, cv.height); g.font = '11px Consolas, monospace'; g.fillStyle = '#9f9'; g.fillText('на самом деле', 6, 12); g.fillText('на листе', W + 14, 12);
  const R = data.rooms.filter((r) => r.area === area), C = R.flatMap((r) => r.cells.map((c) => c.r)); if (!C.length) return; const x0 = Math.min(...C.map((c) => c[0])), z0 = Math.min(...C.map((c) => c[1])), k = Math.min((W - 10) / (Math.max(...C.map((c) => c[2])) - x0), (H - 10) / (Math.max(...C.map((c) => c[3])) - z0));
  for (const s of [0, 1]) { const X = (x) => 5 + s * (W + 8) + (x - x0) * k, Z = (z) => 20 + (z - z0) * k; for (const r of R) { if (s && !m.known(r.id)) continue; g.fillStyle = s ? TINT[m.color(r.id)] : r.kind === 'closed' ? '#5a564e' : '#b8b4a8'; for (const c of r.cells) g.fillRect(X(c.r[0]) + 0.5, Z(c.r[1]) + 0.5, (c.r[2] - c.r[0]) * k - 1, (c.r[3] - c.r[1]) * k - 1); } if (s && m.lie.wall?.area === area) { const w = m.lie.wall.r; g.strokeStyle = '#fff'; g.strokeRect(X(w[0]), Z(w[1]), (w[2] - w[0]) * k, (w[3] - w[1]) * k); }
    const dot = (x, z, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(x), Z(z), 3.5, 0, 7); g.fill(); }, q = s ? m.cross : P; if (q && (!s || q.area === area)) dot(q.x, q.z, '#3a78ff'); const u = G.me.director.guest; if (!s && u.area === area) dot(u.x, u.z, '#ff3030'); } void printed;
}
