// Shapes and choices the furniture is made with: slanted legs, bent boards, puffed cushions, and which style a room has.
// A hotel buys its chairs by the dozen, so one room matches; the next one was furnished in another year.
import { rng } from './atlas.js';

const PI = Math.PI;
export const areaOf = (F) => (F.R.area[0] === 'z' ? 'f0' : F.R.area);
export const chance = (F, key) => rng(`${key} ${F.R.id}`)();
export const from = (list, r) => list[Math.floor(r * list.length)];
// pools = { any: [...], f3: [...] }. o.v names a style outright
export const pick = (F, o, key, pools) => o.v ?? from(pools[areaOf(F)] ?? pools.any, chance(F, key));
// for single things: one and the same place always gives the same number
export const dice = (K, salt = 0) => { const f = K.f, s = Math.sin(f.x * 127.1 + f.z * 311.7 + f.y * 74.7 + f.yaw * 19.3 + (K.M.pal?._seed ?? 0) * 0.37 + salt * 43.3) * 43758.5453; return s - Math.floor(s); };
export const among = (K, list, salt) => from(list, dice(K, salt));

// a square leg or post from a to b, half as thick as given at each end
export function strut(K, a, b, ta, tb, c = 'wood') { const R = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; for (let i = 0; i < 4; i++) { const p = R[i], q = R[(i + 1) % 4]; K.quad([a[0] + p[0] * ta, a[1], a[2] + p[1] * ta], [a[0] + q[0] * ta, a[1], a[2] + q[1] * ta], [b[0] + q[0] * tb, b[1], b[2] + q[1] * tb], [b[0] + p[0] * tb, b[1], b[2] + p[1] * tb], c); } return K; }
// a bent board: pts = [x, z] from left to right as seen from its front. top(i, u) = its upper edge, lean = how far the top stands back
export function band(K, pts, y0, y1, t, c = 'wood', { top = null, low = null, lean = 0, ends = true, skip = '' } = {}) {
  const n = pts.length, N = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), h = (i) => (top ? top(i / (n - 1)) : y1), g = (i) => (low ? low(i / (n - 1)) : y0), P = (i, s, up) => [pts[i][0] + (N[i][0] * s * t) / 2 - (up ? N[i][0] * lean : 0), up ? h(i) : g(i), pts[i][1] + (N[i][1] * s * t) / 2 - (up ? N[i][1] * lean : 0)], M = (i, s) => [N[i][0] * s, 0, N[i][1] * s];
  let run = 0; for (let i = 0; i < n - 1; i++) { const j = i + 1, l = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]), S = [[run, g(i)], [run + l, g(j)], [run + l, h(j)], [run, h(i)]]; if (!skip.includes('f')) K.quad(P(i, 1), P(j, 1), P(j, 1, 1), P(i, 1, 1), c, null, { n: [M(i, 1), M(j, 1), M(j, 1), M(i, 1)], s: S }); if (!skip.includes('k')) K.quad(P(j, -1), P(i, -1), P(i, -1, 1), P(j, -1, 1), c, null, { n: [M(j, -1), M(i, -1), M(i, -1), M(j, -1)], s: [S[1], S[0], S[3], S[2]] }); if (!skip.includes('t')) K.quad(P(i, 1, 1), P(j, 1, 1), P(j, -1, 1), P(i, -1, 1), c); if (!skip.includes('b')) K.quad(P(i, -1), P(j, -1), P(j, 1), P(i, 1), c); run += l; }
  if (ends) { K.quad(P(0, -1), P(0, 1), P(0, 1, 1), P(0, -1, 1), c); K.quad(P(n - 1, 1), P(n - 1, -1), P(n - 1, -1, 1), P(n - 1, 1, 1), c); } return K;
}
export const arc = (x, z, r, a0, a1, n, sz = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r * sz]; });
// something soft lying there: pillow, folded blanket, a body under a cover. k = how square it is
export function puff(K, x0, z0, x1, z1, y, h, tone = 'linen', { n = 4, m = n, k = 3, sag = 0 } = {}) {
  const H = (u, v) => { const a = 1 - Math.abs(2 * u - 1) ** k, b = 1 - Math.abs(2 * v - 1) ** k; return h * Math.sqrt(Math.max(0, a * b)) * (1 - sag * Math.exp(-((u - 0.5) ** 2 + (v - 0.5) ** 2) * 14)); }, U = (i) => 0.5 - 0.5 * Math.cos((i / n) * PI), V = (i) => 0.5 - 0.5 * Math.cos((i / m) * PI), P = (i, j) => [x0 + (x1 - x0) * U(i), y + H(U(i), V(j)), z0 + (z1 - z0) * V(j)], N = (i, j) => { const e = 0.03, u = U(i), v = V(j), a = Math.max(0, u - e), b = Math.min(1, u + e), c = Math.max(0, v - e), d = Math.min(1, v + e), x = -(H(b, v) - H(a, v)) / ((b - a) * (x1 - x0)), z = -(H(u, d) - H(u, c)) / ((d - c) * (z1 - z0)), l = Math.hypot(x, 1, z); return [x / l, 1 / l, z / l]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]]; K.quad(...q.map((a) => P(...a)), tone, null, { n: q.map((a) => N(...a)), s: q.map((a) => { const p = P(...a); return [p[0], p[2]]; }) }); } return K;
}
// china, cast iron, seats: a skin over outlines lying one above the other, from the bottom up and then inwards and down again.
// o = { x, z = its middle, rx, rz = half as wide and deep, k = 2 an oval … 12 nearly a rectangle, y }
export function loft(K, rings, tone, { n = 20 } = {}) {
  const P = (o, t) => { const c = Math.cos(t), s = Math.sin(t), e = 2 / (o.k ?? 2), f = (v) => Math.sign(v) * Math.abs(v) ** e; return [(o.x ?? 0) + o.rx * f(c), o.y, (o.z ?? 0) + o.rz * f(s)]; }, unit = (v) => { const l = Math.hypot(...v); return l > 1e-9 ? v.map((q) => q / l) : null; }, sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], T = Array.from({ length: n + 1 }, (_, i) => ((i + 0.5) / n) * 2 * PI), at = rings.map((o) => T.map((t) => P(o, t)));
  // the way a part looks out, at place j of the outline
  const out = (i, j) => { const a = at[i], b = at[i + 1], big = rings[i].rx > rings[i + 1].rx ? i : i + 1, g = at[big], l = (j + n - 1) % n, r = (j + 1) % n; return unit(cross(sub(b[j], a[j]), sub(g[r], g[l]))); }, N = rings.slice(0, -1).map((_, i) => T.map((_, j) => out(i, j % n)));
  const mix = (i, k, j) => { const a = N[i][j] ?? [0, 1, 0], b = N[k]?.[j]; return b && a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > 0.45 ? unit(a.map((v, q) => v + b[q])) : a; }; let run = 0;
  for (let i = 0; i < rings.length - 1; i++) { let u = 0; const step = Math.hypot(rings[i + 1].y - rings[i].y, rings[i + 1].rz - rings[i].rz), a = at[i], b = at[i + 1]; for (let j = 0; j < n; j++) { const l = Math.max(Math.hypot(...sub(a[j + 1], a[j])), Math.hypot(...sub(b[j + 1], b[j]))); K.quad(a[j + 1], a[j], b[j], b[j + 1], tone, null, { n: [mix(i, i - 1, j + 1), mix(i, i - 1, j), mix(i, i + 1, j), mix(i, i + 1, j + 1)], s: [[u + l, run], [u, run], [u, run + step], [u + l, run + step]] }); u += l; } run += step; } return K;
}
// a ring of tube, lying (axis 'y') or standing on the wall (axis 'z')
export const hoop = (K, x, y, z, r, t, tone, { axis = 'y', n = 12, m = 5, ry = r } = {}) => K.tube(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 2 * PI; return axis === 'y' ? [x + Math.cos(a) * r, y, z + Math.sin(a) * ry] : [x + Math.cos(a) * r, y + Math.sin(a) * ry, z]; }), t, tone, m, true);
// a flat disc or oval on the wall, seen from the front
export const disc = (K, x, y, z, r, tone, { n = 16, ry = r, cell = null } = {}) => { void cell; for (let i = 0; i < n; i += 2) { const P = (j) => [x + Math.cos((j / n) * 2 * PI) * r, y + Math.sin((j / n) * 2 * PI) * ry, z]; K.quad([x, y, z], P(i), P(i + 1), P(i + 2), tone); } return K; };

// ---------------- suites ----------------
export const SUITES = {
  teak: { tall: 'splay', short: 'peg', front: 'plain', knob: 'scoop', head: 'board', door: 'plain', top: 'thin' },
  queen: { tall: 'cabriole', short: 'bracket', front: 'bead', knob: 'drop', head: 'arch', door: 'arch', top: 'mould' },
  deco: { tall: 'taper', short: 'plinth', front: 'bands', knob: 'bar', head: 'padded', door: 'burl', top: 'thick' },
  cane: { tall: 'taper', short: 'peg', front: 'bead', knob: 'ring', head: 'cane', door: 'cane', top: 'thin' },
  oak: { tall: 'square', short: 'bun', front: 'field', knob: 'round', head: 'panel', door: 'field', top: 'mould' },
  cottage: { tall: 'turned', short: 'bun', front: 'plain', knob: 'wood', head: 'spindles', door: 'plank', top: 'thick' },
  brass: { tall: 'turned', short: 'bracket', front: 'field', knob: 'drop', head: 'brass', door: 'field', top: 'mould' },
  louvre: { tall: 'splay', short: 'plinth', front: 'bands', knob: 'ring', head: 'slats', door: 'louvre', top: 'thin' },
  utility: { tall: 'square', short: 'square', front: 'plain', knob: 'round', head: 'slats', door: 'field', top: 'plain' },
  steel: { tall: 'steel', short: 'steel', front: 'plain', knob: 'grip', head: 'tube', door: 'plain', top: 'plain' },
};
const S = { any: ['oak', 'teak', 'utility'], f1: ['queen', 'deco', 'oak'], f2: ['oak', 'cottage', 'deco', 'teak'], f3: ['teak', 'cane', 'deco', 'louvre', 'oak', 'teak'], f4: ['oak', 'cottage', 'louvre', 'cane', 'brass', 'teak'], f5: ['steel', 'utility'], f6: ['deco', 'oak', 'queen'], f7: ['queen', 'deco', 'brass', 'queen', 'cane'], f8: ['steel', 'cane', 'teak'], f9: ['utility', 'steel', 'oak'], f10: ['utility', 'oak', 'cottage', 'steel'], f11: ['utility'], f0: ['teak', 'queen', 'deco', 'cane', 'oak', 'cottage', 'brass', 'louvre'] };
// bedroom and bathroom of one number go together
export const suite = (F, o = {}) => (F._suite ??= { name: '', ...SUITES[from(S[areaOf(F)] ?? S.any, rng('suite ' + F.R.id.replace(/-bath$/, ''))())] }, o.suite ? SUITES[o.suite] : F._suite);
// now and then a cupboard or a table comes from another room's set: its own suite, or undefined
export const stray = (F) => { const p = F.piece?.place; if (!p || /^f(5|11)|^out/.test(F.R.id)) return; const r = rng(`stray ${(p.x ?? 0).toFixed(2)} ${(p.z ?? 0).toFixed(2)}`); if (r() < (/^f(7|1)\//.test(F.R.id) ? 0.12 : 0.3)) return from(S[areaOf(F)] ?? S.any, r()); };
// four legs under something, in the way of its suite
export function feet(K, kind, x0, z0, x1, z1, h, t = 0.045, c = 'wood') {
  if (kind === 'plinth') { K.box(x0 + 0.03, 0, z0 + 0.0, x1 - 0.03, h, z1 - 0.04, c, 't'); return; }
  if (kind === 'bracket') { for (const s of [0, 1]) { const x = s ? x1 : x0, d = s ? -1 : 1; for (const [a, b] of [[z1 - 0.02, z1]]) K.plate(s ? [[x - 0.13, h], [x - 0.05, h * 0.35], [x - 0.045, 0], [x, 0], [x, h]] : [[x, h], [x, 0], [x + 0.045, 0], [x + 0.05, h * 0.35], [x + 0.13, h]], a, b, c, { hub: [x + d * 0.03, h * 0.7] }); K.box(s ? x1 - t : x0, 0, z0 + 0.004, s ? x1 : x0 + t, h, z0 + t, c, 't'); } K.box(x0 + 0.02, h * 0.55, z1 - 0.03, x1 - 0.02, h, z1 - 0.022, c, 'wetnb'); return; }
  for (const sx of x1 - x0 < t + 0.001 ? [0] : [0, 1]) for (const sz of z1 - z0 < t + 0.001 ? [0] : [0, 1]) {
    const x = sx ? x1 - t / 2 : x0 + t / 2, z = sz ? z1 - t / 2 : z0 + t / 2, u = sx ? 1 : -1, v = sz ? 1 : 0;
    if (kind === 'taper' || kind === 'peg') strut(K, [x, 0, z], [x, h, z], t * 0.28, t * 0.5, c); else if (kind === 'splay') { strut(K, [x + u * 0.004, 0.035, z + v * 0.004], [x - u * 0.05, h, z - v * 0.05], t * 0.3, t * 0.55, c); strut(K, [x + u * 0.008, 0, z + v * 0.006], [x + u * 0.004, 0.035, z + v * 0.004], t * 0.27, t * 0.31, 'brass'); }
    else if (kind === 'cabriole') { strut(K, [x, 0, z], [x, 0.03, z], t * 0.62, t * 0.42, c); strut(K, [x, 0.03, z], [x - u * 0.012, h * 0.45, z - v * 0.012], t * 0.36, t * 0.42, c); strut(K, [x - u * 0.012, h * 0.45, z - v * 0.012], [x, h * 0.86, z], t * 0.42, t * 0.72, c); strut(K, [x, h * 0.86, z], [x, h, z], t * 0.6, t * 0.56, c); }
    else if (kind === 'turned') { const r = t * 0.5; K.lathe(x, z, [[r * 0.6, 0], [r * 0.95, 0.03], [r * 0.55, 0.06], [r * 0.95, h * 0.55], [r * 0.6, h * 0.74], [r * 1.05, h * 0.78], [r * 0.6, h * 0.82]], c, { n: 7, cap: '' }); K.block(x, h * 0.82, z, t, h * 0.18, t, c, 't'); }
    else if (kind === 'bun') K.lathe(x, z, [[t * 0.5, 0], [t * 0.85, h * 0.45], [t * 0.45, h]], c, { n: 8, cap: '' }); else if (kind === 'steel') K.cyl(x, z, Math.min(0.016, t * 0.4), 0, h, 'metal', { n: 7, cap: '' }); else K.box(x - t / 2, 0, z - t / 2, x + t / 2, h, z + t / 2, c, 't');
  }
}
// a handle on a front at (x, y), z = the face it sits on
export function knob(K, kind, x, y, z, w, tone = 'brass') {
  if (kind === 'scoop') { K.block(x, y - 0.008, z + 0.001, Math.min(0.11, w * 0.4), 0.018, 0.002, 'black', 'n'); K.block(x, y + 0.01, z + 0.004, Math.min(0.12, w * 0.42), 0.005, 0.009, 'wood', 'n'); return; }
  if (kind === 'bar') { const l = Math.min(0.2, w * 0.45); for (const s of [-1, 1]) K.block(x + s * l * 0.38, y - 0.004, z + 0.007, 0.007, 0.008, 0.014, tone, 'ns'); K.block(x, y - 0.005, z + 0.017, l, 0.01, 0.007, tone); return; }
  if (kind === 'grip') { K.block(x, y - 0.012, z + 0.008, Math.min(0.12, w * 0.4), 0.024, 0.016, 'metal', 'n'); return; }
  for (const u of kind !== 'round' && kind !== 'wood' && w < 0.62 ? [0] : w > 0.5 ? [-w * 0.29, w * 0.29] : [0]) { if (kind === 'wood') K.bar('z', z, z + 0.024, y, x + u, 0.017, 'wood', 8); else if (kind === 'round') { K.bar('z', z, z + 0.013, y, x + u, 0.007, tone, 6); K.bar('z', z + 0.013, z + 0.025, y, x + u, 0.014, tone, 8); } else if (kind === 'ring') { K.bar('z', z, z + 0.004, y, x + u, 0.02, tone, 10); hoop(K, x + u, y - 0.008, z + 0.009, 0.015, 0.0028, tone, { axis: 'z', n: 10, m: 4 }); } else { K.block(x + u, y - 0.013, z + 0.002, 0.085, 0.026, 0.004, tone, 'n'); K.tube([[-0.032, 0.002, 0.003], [-0.034, -0.012, 0.016], [-0.02, -0.022, 0.02], [0.02, -0.022, 0.02], [0.034, -0.012, 0.016], [0.032, 0.002, 0.003]].map(([a, b, d]) => [x + u + a, y + b, z + d]), 0.0036, tone, 4); } }
}
// what a drawer's front looks like: from z = 0.002 on
export function face(K, S, w, h, c, tone) {
  const z = 0.002, a = w / 2; if (S.front === 'bead' && h > 0.07) for (const [x0, y0, x1, y1] of [[-a + 0.012, 0.012, a - 0.012, 0.018], [-a + 0.012, h - 0.018, a - 0.012, h - 0.012], [-a + 0.012, 0.018, -a + 0.018, h - 0.018], [a - 0.018, 0.018, a - 0.012, h - 0.018]]) K.box(x0, y0, z, x1, y1, z + 0.004, c, 'n'); if (S.front === 'field' && h > 0.07) { const q = 0.022; K.box(-a + q, q, z, a - q, h - q, z + 0.007, c, 'n'); }
  if (S.front === 'bands') for (const y of [h * 0.12, h * 0.84]) K.box(-a + 0.0, y, z, a, y + 0.006, z + 0.0015, 'wood2:burl', 'nwe'); knob(K, S.knob, 0, h * (S.knob === 'scoop' ? 0.86 : 0.54), z + (S.front === 'field' && h > 0.07 ? 0.007 : 0), w, tone);
}
// the top board of a cupboard or table: x0..x1, z0..z1, its upper face at y
export function board(K, S, x0, z0, x1, z1, y, c, skip = '') { const t = S.top === 'thick' ? 0.036 : S.top === 'thin' ? 0.018 : 0.025; if (S.top === 'mould') { K.box(x0, y - 0.014, z0, x1, y, z1, c, skip); K.box(x0 + 0.008, y - 0.025, z0, x1 - 0.008, y - 0.014, z1 - 0.008, c, skip + 't'); } else K.box(x0, y - t, z0, x1, y, z1, c, skip); }
const FABRIC = { any: ['weave', 'tweed'], f1: ['velvet', 'brocade', 'leather'], f2: ['velvet', 'brocade', 'tweed'], f3: ['tweed', 'plaid', 'velvet', 'weave', 'brocade'], f4: ['tweed', 'floral', 'plaid', 'weave', 'velvet'], f5: ['leather', 'weave'], f6: ['velvet', 'brocade', 'leather'], f7: ['brocade', 'velvet', 'leather'], f8: ['weave', 'ticking', 'terry'], f9: ['leather', 'tweed'], f10: ['tweed', 'leather', 'floral', 'weave'], f0: ['floral', 'plaid', 'tweed', 'velvet', 'weave'] };
// a covering: the colour asked for, in a stuff the room was done up with
export const stuff = (F, tone, key = 'seats', pools = FABRIC) => (tone.includes(':') || /^(white|metal|trim|wood2?|black|brass|glass)$/.test(tone) ? tone : `${tone}:${from(pools[areaOf(F)] ?? pools.any, chance(F, key))}`);
// any soft shape: P(u, v) gives the point, u once round (0 to 1, from x towards z), v from the bottom up. Its light follows its bends.
export function skin(K, P, tone, { n = 16, m = 10, l = 0.5, h = 0.5 } = {}) {
  const e = 0.004, at = [], no = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, v = j / m, a = P(u - e, v), b = P(u + e, v), c = P(u, Math.max(0, v - e)), d = P(u, Math.min(1, v + e)), U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], V = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], q = [V[1] * U[2] - V[2] * U[1], V[2] * U[0] - V[0] * U[2], V[0] * U[1] - V[1] * U[0]], L = Math.hypot(...q); at.push(P(u, v)); no.push(L > 1e-9 ? q.map((x) => x / L) : [0, v > 0.5 ? 1 : -1, 0]); }
  const k = (i, j) => i * (m + 1) + j; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [k(i + 1, j), k(i, j), k(i, j + 1), k(i + 1, j + 1)]; K.quad(...q.map((x) => at[x]), tone, null, { n: q.map((x) => no[x]), s: [[((i + 1) / n) * l, (j / m) * h], [(i / n) * l, (j / m) * h], [(i / n) * l, ((j + 1) / m) * h], [((i + 1) / n) * l, ((j + 1) / m) * h]] }); } return K;
}
// a leaf from a to b, w wide: arched, folded along the middle, narrow at both ends
export function leaf(K, a, b, w, c, bend = 0.1, n = 3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[2]) || 1, sx = -d[2] / L, sz = d[0] / L, fold = w > 0.042; if (fold) n = Math.max(n, 5); const Q = (t, s) => { const g = s * (t > 0.999 ? 0 : w * 0.5 * Math.sin(Math.min(1, Math.pow(t, 0.8) * 1.02 + 0.05) * PI)); return [a[0] + d[0] * t + sx * g, a[1] + d[1] * t + Math.sin(t * PI) * bend - t * t * bend * 0.35 + Math.abs(g) * 0.34, a[2] + d[2] * t + sz * g]; }, N = (s, t) => { const k = -s * 0.5, f = -Math.cos(t * PI) * 0.35, l = Math.hypot(k, 1, f); return [(sx * k + (d[0] / L) * f) / l, 1 / l, (sz * k + (d[2] / L) * f) / l]; };
  for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; for (const [p, q] of fold ? [[-1, 0], [0, 1]] : [[-1, 1]]) { const P = [Q(t, p), Q(t, q), Q(u, q), Q(u, p)], s = fold ? (p + q) : 0, o = [N(s, t), N(s, t), N(s, u), N(s, u)]; K.quad(...P, c, null, { n: o }); K.quad(...[...P].reverse(), c, null, { n: [...o].reverse().map((v) => v.map((x) => -x)) }); } }
}
// a glass case that can be looked into: only the light on its panes. faces: which sides have one (n s w e t)
export function panes(K, F, x0, y0, z0, x1, y1, z1, faces = 'nswe', tone = '#070a0a') { const G = F.sk; G.at(K.f); G.box(x0, y0, z0, x1, y1, z1, tone, [...'nswetb'].filter((q) => !faces.includes(q)).join('')); }
// a stiff upright leaf (snake plant, iris): from a past m to its point b
export function blade(K, a, m, b, w, c, n = 5) { const L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, sx = -(b[2] - a[2]) / L, sz = (b[0] - a[0]) / L, Q = (t, s) => { const p = 2 * t * (1 - t), q = t * t, o = (1 - t) ** 2, g = s * w * (0.75 + 0.5 * Math.sin(t * 2.6)) * Math.sqrt(Math.max(0, 1 - t ** 4)); return [a[0] * o + m[0] * p + b[0] * q + sx * g, a[1] * o + m[1] * p + b[1] * q, a[2] * o + m[2] * p + b[2] * q + sz * g]; }; for (let i = 0; i < n; i++) { const P = [Q(i / n, -1), Q(i / n, 1), Q((i + 1) / n, 1), Q((i + 1) / n, -1)]; K.quad(...P, c); K.quad(...[...P].reverse(), c); } }
