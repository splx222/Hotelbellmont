// Draws furniture in its own space: x to the right as one stands before it, y up, z out of the wall towards the viewer,
// back at z = 0. at() says where that space lies in the room.
import { uv } from './atlas.js';

const TURN = { e: 'enws', w: 'wsen', s: 'senw', n: 'nwse' }, Q = Math.PI / 2;
export class Frame {
  constructor(p = {}) { this.x = p.x ?? 0; this.y = p.y ?? 0; this.z = p.z ?? 0; this.yaw = p.yaw ?? 0; const q = Math.round(this.yaw / Q); this.q = Math.abs(this.yaw - q * Q) < 1e-6 ? ((q % 4) + 4) % 4 : null; [this.c, this.s] = this.q == null ? [Math.cos(this.yaw), Math.sin(this.yaw)] : [[1, 0], [0, 1], [-1, 0], [0, -1]][this.q]; }
  out(x, y, z) { return [this.x + x * this.c + z * this.s, this.y + y, this.z - x * this.s + z * this.c]; }
  in(x, y, z) { const a = x - this.x, b = z - this.z; return [a * this.c - b * this.s, y - this.y, a * this.s + b * this.c]; }
  dir(n) { return [n[0] * this.c + n[2] * this.s, n[1], -n[0] * this.s + n[2] * this.c]; }
  rel(x, y, z, yaw = 0) { const [a, b, c] = this.out(x, y, z); return { x: a, y: b, z: c, yaw: this.yaw + yaw }; }
  bounds(x0, y0, z0, x1, y1, z1) { const P = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => this.out(x, 0, z)), X = P.map((p) => p[0]), Z = P.map((p) => p[2]); return [Math.min(...X), this.y + y0, Math.min(...Z), Math.max(...X), this.y + y1, Math.max(...Z)]; }
}
// a part turned any way: first about its own z, then x, then y, then moved to (x, y, z) of the space it is in
export class Tilt extends Frame {
  constructor(base, x, y, z, rx = 0, ry = 0, rz = 0) { super({}); this.base = base; const o = base.out(x, y, z); [this.x, this.y, this.z] = o; this.q = null; this.t = [x, y, z]; const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]; this.R = [c * e + d * b * f, d * b * e - c * f, d * a, a * f, a * e, -b, c * b * f - d * e, d * f + c * b * e, c * a]; this.yaw = base.yaw + ry; }
  spin(x, y, z) { const R = this.R; return [R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z]; }
  out(x, y, z) { const q = this.spin(x, y, z), t = this.t; return this.base.out(q[0] + t[0], q[1] + t[1], q[2] + t[2]); }
  dir(n) { return this.base.dir(this.spin(n[0], n[1], n[2])); }
}
export class Kit {
  constructor(M, solid = null) { this.M = M; this.put = solid; this.f = new Frame(); this.top = 0; this.mid = 0; }
  at(p) { this.hung = false; /* what hangs on a wall has an underside */ this.f = p instanceof Frame ? p : new Frame(p); this.top = 0; this.mid = 0; return this; }
  // skip: sides nobody sees (w e b t n s in the piece's own space); what stands on the floor needs no underside
  box(x0, y0, z0, x1, y1, z1, tone = 'wood', skip = '') {
    if (y0 < 0.002 && !this.hung && !this.all && !skip.includes('b')) skip += 'b'; const f = this.f; if (f.q != null) { const b = f.bounds(x0, y0, z0, x1, y1, z1); this.M.box(b[0], b[1], b[2], b[3], b[4], b[5], tone, [...skip].map((k) => (TURN[k] ? TURN[k][f.q] : k)).join('')); return this; }
    const P = (x, y, z) => f.out(x, y, z), q = (k, a, b, c, d) => { if (!skip.includes(k)) this.M.quad(a, b, c, d, tone); };
    q('s', P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)); q('n', P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0)); q('e', P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1)); q('w', P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)); q('t', P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)); q('b', P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)); return this;
  }
  // w x h x d, standing at y, its middle at x and z
  block(x, y, z, w, h, d, tone, skip) { return this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, tone, skip); }
  // o.n = a normal for each corner, in the piece's own space
  quad(a, b, c, d, tone, cell, o) { const f = this.f; if (o?.n) o = { ...o, n: o.n.map((n) => f.dir(n)) }; this.M.quad(f.out(...a), f.out(...b), f.out(...c), f.out(...d), tone, cell ? uv(cell) : null, o); return this; }
  // draws something turned: about z, x, then y. In here nothing stands on the floor, so undersides are drawn
  tilt(x, y, z, rx, ry, rz, draw) { const f = this.f, a = this.all; this.f = new Tilt(f, x, y, z, rx, ry, rz); this.all = true; draw(this); this.f = f; this.all = a; return this; }
  // a printed label round something upright: radius r at y0, r1 at y1. a0 = where its left edge lies, turn = how far it goes round, at = which part of the print. skin = what it shines like
  label(x, z, r, y0, y1, cell, { n = 16, r1 = r, a0 = Math.PI * 1.5, turn = Math.PI * 2, at = [0, 0, 1, 1], tone = '#ffffff', skin } = {}) { const l = Math.hypot(r1 - r, y1 - y0), ny = (r - r1) / l, nr = (y1 - y0) / l; for (let i = 0; i < n; i++) { const a = a0 - (turn * i) / n, b = a0 - (turn * (i + 1)) / n, u = at[0] + ((at[2] - at[0]) * i) / n, v = at[0] + ((at[2] - at[0]) * (i + 1)) / n, P = (t, R, y) => [x + Math.cos(t) * R, y, z + Math.sin(t) * R], N = (t) => [Math.cos(t) * nr, ny, Math.sin(t) * nr]; this.part(P(a, r, y0), P(b, r, y0), P(b, r1, y1), P(a, r1, y1), tone, cell, [[u, at[3]], [v, at[3]], [v, at[1]], [u, at[1]]], { n: [N(a), N(b), N(b), N(a)], skin }); } return this; }
  // a sheet of something thin lying there, w x d, its foot towards the viewer: h(u, v) = how high it lies there. back = what is on its underside
  sheet(w, d, cell, { h = () => 0, nx = 4, nz = 3, tone = '#ffffff', back = 'paper', backCell = null, skin, at = [0, 0, 1, 1] } = {}) {
    const P = (i, j) => { const u = i / nx, v = j / nz; return [(u - 0.5) * w, h(u, v), (v - 0.5) * d]; }, N = (i, j) => { const e = 0.02, u = i / nx, v = j / nz, a = (h(Math.min(1, u + e), v) - h(Math.max(0, u - e), v)) / ((Math.min(1, u + e) - Math.max(0, u - e)) * w), b = (h(u, Math.min(1, v + e)) - h(u, Math.max(0, v - e))) / ((Math.min(1, v + e) - Math.max(0, v - e)) * d), l = Math.hypot(a, 1, b); return [-a / l, 1 / l, -b / l]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]], n = q.map((c) => N(...c)), t = q.map(([a, b]) => [at[0] + ((at[2] - at[0]) * a) / nx, at[1] + ((at[3] - at[1]) * b) / nz]); if (cell) this.part(...q.map((c) => P(...c)), tone, cell, t, { n, skin }); else this.quad(...q.map((c) => P(...c)), tone, null, { n }); if (back) { const r = [...q].reverse(), p = r.map((c) => { const k = P(...c); return [k[0], k[1] - 0.0003, k[2]]; }), m = n.map((v) => v.map((x) => -x)).reverse(); if (backCell) this.part(...p, tone, backCell, r.map(([a, b]) => [1 - a / nx, b / nz]), { n: m, skin }); else this.quad(...p, back, null, { n: m }); } } return this;
  }
  // like quad with a print, but only a part of it: at = where in the print each corner lies, from the left and from the top
  part(a, b, c, d, tone, cell, at, o) { this.prints?.add(cell); const [p, , q] = uv(cell), f = this.f; if (o?.n) o = { ...o, n: o.n.map((n) => f.dir(n)) }; this.M.quad(f.out(...a), f.out(...b), f.out(...c), f.out(...d), tone, at.map(([u, v]) => [p[0] + (q[0] - p[0]) * u, q[1] + (p[1] - q[1]) * v]), o); return this; }
  // something turned on a lathe: rings of [radius, height] from the bottom up. Two equal heights make a flat ring, a ring
  // given twice makes a hard edge
  lathe(x, z, rings, tone = 'metal', { n = 10, y = 0, cap = 't', sx = 1, sz = 1, a0 = 0 } = {}) {
    if (!this.fine) { let R = 0; for (const q of rings) if (q[0] > R) R = q[0]; R *= Math.max(sx, sz); n = Math.min(n, R < 0.012 ? 5 : R < 0.024 ? 6 : R < 0.045 ? 8 : R < 0.07 ? 10 : R < 0.14 ? 14 : 99); } // small things need fewer sides to look round
    const P = (t, r, h) => [x + Math.cos(t) * r * sx, y + h, z + Math.sin(t) * r * sz], slope = []; for (let i = 0; i < rings.length - 1; i++) { const dr = rings[i + 1][0] - rings[i][0], dh = rings[i + 1][1] - rings[i][1], l = Math.hypot(dr, dh); slope.push(l < 1e-6 ? null : [dh / l, -dr / l]); }
    const at = (i, k) => { const s = slope[i], o = slope[k < i ? i - 1 : i + 1]; if (!s) return [1, 0]; if (!o || s[0] * o[0] + s[1] * o[1] < 0.5) return s; const l = Math.hypot(s[0] + o[0], s[1] + o[1]) || 1; return [(s[0] + o[0]) / l, (s[1] + o[1]) / l]; };
    let run = 0; for (let i = 0; i < rings.length - 1; i++) { if (!slope[i]) continue; const [r0, h0] = rings[i], [r1, h1] = rings[i + 1], A = at(i, i - 1), B = at(i, i + 1), len = Math.hypot(r1 - r0, h1 - h0), R = Math.max(r0, r1); for (let k = 0; k < n; k++) { const t = a0 + (k / n) * Math.PI * 2, u = a0 + ((k + 1) / n) * Math.PI * 2, N = (q, s) => [Math.cos(q) * s[0], s[1], Math.sin(q) * s[0]]; this.quad(P(u, r0, h0), P(t, r0, h0), P(t, r1, h1), P(u, r1, h1), tone, null, { n: [N(u, A), N(t, A), N(t, B), N(u, B)], s: [[run, u * R], [run, t * R], [run + len, t * R], [run + len, u * R]] }); } run += len; }
    const lid = ([r, h], up) => { if (r < 0.002) return; for (let k = 0; k < n; k += 2) { const q = [0, 1, 2].map((j) => P(a0 + ((k + Math.min(j, n - k)) / n) * Math.PI * 2, r, h)), c = [x, y + h, z]; if (up) this.quad(c, q[2], q[1], q[0], tone); else this.quad(c, q[0], q[1], q[2], tone); } }; if (cap.includes('t')) lid(rings.at(-1), true); if (cap.includes('b')) lid(rings[0], false); return this;
  }
  cyl(x, z, r, y0, y1, tone = 'metal', { n = 10, r2 = r, cap = 't' } = {}) { return this.lathe(x, z, [[r, y0], [r2, y1]], tone, { n, cap }); }
  // a bent tube through points, round and closed at both ends
  tube(pts, r, tone = 'metal', n = 6, open = false) {
    const V = pts.map((p) => [...p]), sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; let up = null, last = null, run = 0;
    for (let i = 0; i < V.length; i++) { const d = unit(sub3(V[Math.min(V.length - 1, i + 1)], V[Math.max(0, i - 1)])); if (!up) up = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; const s = unit(cross(d, up)); up = unit(cross(s, d)); const ring = Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), m = [s[0] * c + up[0] * q, s[1] * c + up[1] * q, s[2] * c + up[2] * q]; return { p: [V[i][0] + m[0] * r, V[i][1] + m[1] * r, V[i][2] + m[2] * r], m }; }); if (last) { const len = Math.hypot(...sub3(V[i], V[i - 1])); for (let k = 0; k < n; k++) { const a = last[k], b = last[k + 1], c = ring[k + 1], e = ring[k]; this.quad(a.p, b.p, c.p, e.p, tone, null, { n: [a.m, b.m, c.m, e.m], s: [[run, k * 0.01], [run, k * 0.01 + 0.01], [run + len, k * 0.01 + 0.01], [run + len, k * 0.01]] }); } run += len; } if (!open && (i === 0 || i === V.length - 1)) for (let k = 0; k < n; k += 2) { const q = [V[i], ring[k].p, ring[k + 1].p, ring[Math.min(n, k + 2)].p]; if (i === 0) q.reverse(); this.quad(...(i === 0 ? [q[3], q[0], q[1], q[2]] : q), tone); } last = ring; } return this;
  }
  // a box with its edges taken off, shaded round: cushions, mattresses, cast metal. skip as for box, 'b' leaves the lower edges sharp
  soft(x0, y0, z0, x1, y1, z1, tone = 'cloth', { r = 0.03, skip = '' } = {}) {
    if (y0 < 0.002 && !this.all && !skip.includes('b')) skip += 'b'; r = Math.min(r, (x1 - x0) / 2.1, (y1 - y0) / (skip.includes('b') ? 1.05 : 2.1), (z1 - z0) / 2.1); const no = (k) => skip.includes(k), X = [no('w') ? x0 : x0 + r, no('e') ? x1 : x1 - r], Y = [no('b') ? y0 : y0 + r, no('t') ? y1 : y1 - r], Z = [no('n') ? z0 : z0 + r, no('s') ? z1 : z1 - r], N = { w: [-1, 0, 0], e: [1, 0, 0], b: [0, -1, 0], t: [0, 1, 0], n: [0, 0, -1], s: [0, 0, 1] };
    const at = (i, j, k, f) => [f === 'w' ? x0 : f === 'e' ? x1 : X[i], f === 'b' ? y0 : f === 't' ? y1 : Y[j], f === 'n' ? z0 : f === 's' ? z1 : Z[k]], q = (list) => { const p = list.map((v) => v[0]), n = list.map((v) => v[1]), a = p[0], b = p[1], d = p[3], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = [0, 1, 2].map((i) => n[0][i] + n[1][i] + n[2][i] + n[3][i]); if (c[0] * m[0] + c[1] * m[1] + c[2] * m[2] < 0) { p.reverse(); n.reverse(); } this.quad(...p, tone, null, { n }); };
    const F = { w: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], e: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], b: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], t: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], n: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], s: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] };
    for (const f in F) if (!no(f)) q(F[f].map((c) => [at(...c, f), N[f]])); for (const [f, g] of ['wn', 'ws', 'en', 'es', 'tw', 'te', 'tn', 'ts', 'bw', 'be', 'bn', 'bs'].map((s) => [...s])) { if (no(f) || no(g)) continue; const both = F[f].filter((c) => F[g].some((d) => d.join() === c.join())); q([[at(...both[0], f), N[f]], [at(...both[1], f), N[f]], [at(...both[1], g), N[g]], [at(...both[0], g), N[g]]]); }
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) { const f = [i ? 'e' : 'w', j ? 't' : 'b', k ? 's' : 'n']; if (f.some(no)) continue; const v = f.map((g) => [at(i, j, k, g), N[g]]); q([v[0], v[1], v[2], v[2]].map((e, n) => (n === 3 ? [[(v[0][0][0] + v[2][0][0]) / 2, (v[0][0][1] + v[2][0][1]) / 2, (v[0][0][2] + v[2][0][2]) / 2], v[2][1]] : e))); } return this;
  }
  // a board cut to an outline: points [x, y] counter-clockwise as seen from the front, from z0 to z1. The outline has to be
  // seen whole from its first point (or from `hub`), as an arch is from the middle of its foot. along 'x': the points are [z, y], from x0 to x1
  plate(pts, z0, z1, tone = 'wood', { hub = null, along = 'z', skip = '', edge = tone } = {}) {
    const T = along === 'z' ? (x, y, z) => [x, y, z] : (z, y, x) => [x, y, z], flip = along === 'x', put = (a, b, c, d, t) => (flip ? this.quad(d, c, b, a, t) : this.quad(a, b, c, d, t)), h = hub ?? pts[0], m = pts.length; for (const [z, s] of [[z1, 1], [z0, -1]]) { if (skip.includes(s > 0 ? 's' : 'n')) continue; for (let i = hub ? 0 : 1; i < (hub ? m : m - 1); i += 2) { const a = pts[i], b = pts[(i + 1) % m], c = hub ? (i + 1 < m ? pts[(i + 2) % m] : b) : pts[Math.min(m - 1, i + 2)], e = c === b || (c[0] === b[0] && c[1] === b[1]) ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : b /* an odd corner: no edge of length 0, which has no way to face */, q = [T(...h, z), T(...a, z), T(...e, z), T(...c, z)]; if (s > 0) put(...q, tone); else put(q[0], q[3], q[2], q[1], tone); } }
    for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % m]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-5 || (skip.includes('b') && a[1] < 1e-3 && b[1] < 1e-3)) continue; put(T(...a, z1), T(...a, z0), T(...b, z0), T(...b, z1), edge); } return this;
  }
  // a lying round bar along x (or z)
  bar(axis, a0, a1, y, b, r, tone = 'metal', n = 6) { for (let k = 0; k < n; k++) { const s = (k / n) * Math.PI * 2, t = ((k + 1) / n) * Math.PI * 2, P = (a, u) => (axis === 'x' ? [a, y + Math.sin(u) * r, b + Math.cos(u) * r] : [b + Math.cos(u) * r, y + Math.sin(u) * r, a]); const q = [P(a0, s), P(a1, s), P(a1, t), P(a0, t)]; const m = [s, s, t, t].map((u) => (axis === 'x' ? [0, Math.sin(u), Math.cos(u)] : [Math.cos(u), Math.sin(u), 0])), w = [[a0, s * r], [a1, s * r], [a1, t * r], [a0, t * r]]; if (axis !== 'x') { q.reverse(); m.reverse(); w.reverse(); } this.quad(...q, tone, null, { n: m, s: w }); } for (const [a, d] of [[a0, -1], [a1, 1]]) for (let k = 0; k < n; k += 2) { const P = (i) => { const u = (i / n) * Math.PI * 2; return axis === 'x' ? [a, y + Math.sin(u) * r, b + Math.cos(u) * r] : [b + Math.cos(u) * r, y + Math.sin(u) * r, a]; }, c = axis === 'x' ? [a, y, b] : [b, y, a], q = [c, P(k), P(k + 1), P(k + 2)]; if ((axis === 'x') === (d > 0)) q.reverse(); this.quad(...q, tone); } return this; }
  // a print on a face: s = towards the viewer, n e w = the other sides, t = lying on top, its foot towards the viewer
  print(cell, x, y, z, w, h, face = 's', tone = '#ffffff') {
    this.prints?.add(cell);     const a = w / 2, b = h / 2; if (face === 't') return this.quad([x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b], tone, cell);
    const [ux, uz] = { s: [1, 0], n: [-1, 0], e: [0, -1], w: [0, 1] }[face]; return this.quad([x - ux * a, y - b, z - uz * a], [x + ux * a, y - b, z + uz * a], [x + ux * a, y + b, z + uz * a], [x - ux * a, y + b, z - uz * a], tone, cell);
  }
  solid(x0, z0, x1, z1, h, y0 = 0) { this.put?.(...this.f.bounds(x0, y0, z0, x1, h, z1)); return this; }
  // where things can stand on this piece: height, and the middle of the surface
  shelf(y, mid = 0) { this.top = y; this.mid = mid; return this; }
}
