// Collects flat faces into one geometry. Everything is one material: a colour per corner, one texture that holds all that is
// printed (atlas.js; plain faces point at its white spot) and one with what things are made of (surfaces.js). The light is worked
// out per corner afterwards (light.js). Works without a browser, so the tests can build rooms.
// A tone is a name (looked up in the room's palette first, see palette.js) or a colour '#rrggbb'.
import * as THREE from 'three';
import { WHITE, charUV, rng } from './atlas.js';
import { LAYER, WIDTH, named } from './surfaces.js';
export { rng };

export const TONE = { floor: 0.5, wall: 0.72, ceil: 0.63, trim: 0.84, dark: 0.13, door: 0.58, lamp: 1, opal: 0.6, rock: 0.48, bar: 0.4, step: 0.6, plate: 0.95 };
const lin = Object.fromEntries(Object.entries(TONE).map(([k, v]) => [k, Array(3).fill(Math.pow(v, 2.2))])), hex = new Map();
// '#rrggbb' as the three numbers the light is worked out with
export function rgb(c) { let v = hex.get(c); if (!v) hex.set(c, (v = [1, 3, 5].map((i) => Math.pow(parseInt(c.slice(i, i + 2), 16) / 255, 2.2)))); return v; }

const PLAIN = [LAYER.plain, WIDTH[LAYER.plain], 0, false], PRINT = [LAYER.plain, WIDTH[LAYER.plain], 0, false], spare = new Map();
const own = (n) => { let v = spare.get(n); if (!v) spare.set(n, (v = named(n))); return v; };
const frac = (v) => v - Math.floor(v);
const LIFT = 5e-4;
export class Mesher {
  static draw = true; // off in tests that only walk: they need the solid shapes, not the picture
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.s = []; this.i = []; this.rects = null; this.y0 = 0; this.y1 = 0; this.pal = null; this.lit = []; this.grid = 0; /* longest side of a face that has no corner in between; 0 = as long as it likes */ this.lights = []; }
  // 'cloth', '#7a4a24' or, with a material of its own, 'cloth:plaid'
  col(tone) { const k = tone.indexOf(':'); if (k > 0) tone = tone.slice(0, k); return this.pal?.[tone] ?? lin[tone] ?? rgb(tone); }
  skin(tone) { const k = tone.lastIndexOf(':'); return k > 0 ? own(tone.slice(k + 1)) : this.pal?._skin?.[tone] ?? PLAIN; }
  // four corners, counter-clockwise seen from the front. uv = where in the printed sheet; o.n = a normal for each corner (round
  // things), o.s = where in the surface's picture each corner lies, in metres
  quad(a, b, c, d, tone = 'wall', uv = null, o = null) {
    if (!Mesher.draw) return; if (this.out && (tone === 'lamp' || tone === 'opal')) tone = '#77705f'; /* a dead lamp */ const at = this.p.length / 3; let C = this.col(tone); const U = this.hue; if (U && !uv && tone !== 'lamp' && tone !== 'opal') C = [C[0] * U[0], C[1] * U[1], C[2] * U[2]]; if (tone === 'lamp' || tone === 'opal') this.lit.push(at); const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; let l = Math.hypot(nx, ny, nz); if (l < 1e-7) { /* two corners meet: the way it faces is told by the diagonals */ const px = c[0] - a[0], py = c[1] - a[1], pz = c[2] - a[2], qx = d[0] - b[0], qy = d[1] - b[1], qz = d[2] - b[2]; nx = py * qz - pz * qy; ny = pz * qx - px * qz; nz = px * qy - py * qx; l = Math.hypot(nx, ny, nz) || 1; } nx /= l; ny /= l; nz /= l; if (this.planes && l > 1e-7) { const F = this.place, up = (a, b, c, d, x, y, z) => (F ? this.above(F.out(...a), F.out(...b), F.out(...c), F.out(...d), ...F.dir([x, y, z]), tone, uv) : this.above(a, b, c, d, x, y, z, tone, uv)); let k = 0; if (Math.abs((c[0] - a[0]) * nx + (c[1] - a[1]) * ny + (c[2] - a[2]) * nz) < 2e-5) k = up(a, b, c, d, nx, ny, nz); else for (const [q, r] of [[b, c], [c, d]]) { /* not flat: its two halves, each for itself */ const px = q[0] - a[0], py = q[1] - a[1], pz = q[2] - a[2], sx = r[0] - a[0], sy = r[1] - a[1], sz = r[2] - a[2], x = py * sz - pz * sy, y = pz * sx - px * sz, z = px * sy - py * sx, m = Math.hypot(x, y, z); if (m > 1e-7) k = Math.max(k, up(a, q, r, r, x / m, y / m, z / m)); } if (k) { const m = (q) => [q[0] + nx * k, q[1] + ny * k, q[2] + nz * k]; a = m(a); b = m(b); c = m(c); d = m(d); } } const K = uv ? (o?.skin ? own(o.skin) : PRINT) : this.skin(tone), w = K[1]; let S = o?.s;
    if (!S) { if (K[3]) { const X = Math.abs(nx), Y = Math.abs(ny), Z = Math.abs(nz); S = [a, b, c, d].map((q) => (Y >= X && Y >= Z ? [q[0], q[2]] : X > Z ? [q[2], q[1] - this.y0] : [q[0], q[1] - this.y0])); } else { const e = Math.hypot(ux, uy, uz), f = Math.hypot(vx, vy, vz), g = frac(a[0] * 7.31 + a[1] * 3.17 + a[2] * 5.73) * w, h = frac(a[0] * 2.93 + a[1] * 9.41 + a[2] * 4.57) * w; S = e >= f ? [[g, h], [g + e, h], [g + e, h + f], [g, h + f]] : [[g, h], [g, h + e], [g + f, h + e], [g + f, h]]; } } // wood runs along the longer side
    for (let k = 0; k < 4; k++) { const q = k === 0 ? a : k === 1 ? b : k === 2 ? c : d, e = uv ? uv[k] : WHITE, N = o?.n?.[k]; this.p.push(q[0], q[1], q[2]); if (N) this.n.push(N[0], N[1], N[2]); else this.n.push(nx, ny, nz); this.c.push(C[0], C[1], C[2]); this.uv.push(e[0], e[1]); this.s.push(S[k][0] / w, S[k][1] / w, K[0], K[2]); }
    // where two corners meet in a point (the middle of a plate, the tip of a cone) one of the two triangles has no area: leave it out
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 6e-4) this.i.push(at, at + 1, at + 2); if (Math.abs(c[0] - d[0]) + Math.abs(c[1] - d[1]) + Math.abs(c[2] - d[2]) > 6e-4) this.i.push(at, at + 2, at + 3);
  }
  // two faces in one plane, looking the same way, would flicker: the later one is laid LIFT above the earlier one. How far up this face goes. A drawer or a door has a space of its own: place says where that lies in the room
  above(a, b, c, d, nx, ny, nz, tone, uv) {
    const X = Math.abs(nx), Y = Math.abs(ny), Z = Math.abs(nz), i = Y >= X && Y >= Z ? 0 : X > Z ? 1 : 0, j = Y >= X && Y >= Z ? 2 : X > Z ? 2 : 1, D = a[0] * nx + a[1] * ny + a[2] * nz, N = (Math.round(nx * 500) + 501) * 1.1e6 + (Math.round(ny * 500) + 501) * 1051 + Math.round(nz * 500) + 501, x0 = Math.min(a[i], b[i], c[i], d[i]) + 4e-4, x1 = Math.max(a[i], b[i], c[i], d[i]) - 4e-4, y0 = Math.min(a[j], b[j], c[j], d[j]) + 4e-4, y1 = Math.max(a[j], b[j], c[j], d[j]) - 4e-4; let P = this.planes.get(N); if (!P) this.planes.set(N, (P = new Map())); if (x1 <= x0 || y1 <= y0) return 0; const id = uv ? tone + uv[0] + ',' + uv[1] : tone; let up = 0;
    for (let turn = 0; turn < 6; turn++) { const e = D + up * LIFT, s = Math.floor(e * 2500); let hit = false; for (let k = s - 1; k <= s + 1 && !hit; k++) { const l = P.get(k); if (l) for (let q = 0; q < l.length; q += 6) if (l[q] < x1 && l[q + 1] > x0 && l[q + 2] < y1 && l[q + 3] > y0 && Math.abs(l[q + 4] - e) < 2.4e-4 && l[q + 5] !== id) { hit = true; break; } } if (!hit) break; up++; }
    if (this.quiet) return up * LIFT; const e = D + up * LIFT, s = Math.floor(e * 2500), l = P.get(s); if (l) l.push(x0, x1, y0, y1, e, id); else P.set(s, [x0, x1, y0, y1, e, id]); return up * LIFT;
  }
  // a flat rectangle u0..u1 x v0..v1, cut where the grid of the whole hotel runs, so that neighbours share their corners
  face(P, u0, u1, v0, v1, flip, tone) {
    const g = this.grid, one = (a, b, c, d, S) => { const q = [P(a, c), P(b, c), P(b, d), P(a, d)], s = S && [S(a, c), S(b, c), S(b, d), S(a, d)]; if (flip) { q.reverse(); s?.reverse(); } this.quad(...q, tone, null, s ? { s } : null); };
    if (!Mesher.draw) return; if (!g || (u1 - u0 < g * 1.3 && v1 - v0 < g * 1.3)) return one(u0, u1, v0, v1); const cut = (a, b) => { const r = [a]; if (b - a >= g * 1.3) for (let k = Math.ceil((a + 0.12) / g); k * g < b - 0.12; k++) r.push(k * g); r.push(b); return r; }, U = cut(u0, u1), V = cut(v0, v1);
    const K = this.skin(tone); let S = null; if (!K[3]) { const w = K[1], g1 = frac(u0 * 7.31 + v0 * 3.17) * w, g2 = frac(u0 * 2.93 + v0 * 9.41) * w; S = u1 - u0 >= v1 - v0 ? (u, v) => [g1 + u - u0, g2 + v - v0] : (u, v) => [g1 + v - v0, g2 + u - u0]; }
    for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) one(U[i], U[i + 1], V[j], V[j + 1], S);
  }
  // flat rectangles: X stands across x at x, looking to dir; Z the same; Y lies, looking up (1) or down (-1)
  X(x, z0, z1, y0, y1, dir, tone) { if (z1 - z0 < 1e-4 || y1 - y0 < 1e-4) return; this.face((u, v) => [x, v, u], z0, z1, y0, y1, dir > 0, tone); this.rects?.push(['x', x, dir, z0, z1, y0, y1, tone]); }
  Z(z, x0, x1, y0, y1, dir, tone) { if (x1 - x0 < 1e-4 || y1 - y0 < 1e-4) return; this.face((u, v) => [u, v, z], x0, x1, y0, y1, dir < 0, tone); this.rects?.push(['z', z, dir, x0, x1, y0, y1, tone]); }
  Y(y, x0, x1, z0, z1, dir, tone) { if (x1 - x0 < 1e-4 || z1 - z0 < 1e-4) return; this.face((u, v) => [u, y, v], x0, x1, z0, z1, dir > 0, tone); this.rects?.push(['y', y, dir, x0, x1, z0, z1, tone]); }
  // skip: sides nobody sees, out of w e (x) b t (y) n s (z)
  box(x0, y0, z0, x1, y1, z1, tone, skip = '') {
    if (!skip.includes('w')) this.X(x0, z0, z1, y0, y1, -1, tone); if (!skip.includes('e')) this.X(x1, z0, z1, y0, y1, 1, tone);
    if (!skip.includes('n')) this.Z(z0, x0, x1, y0, y1, -1, tone); if (!skip.includes('s')) this.Z(z1, x0, x1, y0, y1, 1, tone);
    if (!skip.includes('b')) this.Y(y0, x0, x1, z0, z1, -1, tone); if (!skip.includes('t')) this.Y(y1, x0, x1, z0, z1, 1, tone);
  }
  // a round pipe along x or z
  pipe(axis, a0, a1, b, y, r, tone = 'trim') {
    const n = r > 0.08 ? 10 : 8, L = Math.max(1, Math.round((a1 - a0) / 1.2)); for (let j = 0; j < L; j++) { const p = a0 + ((a1 - a0) * j) / L, q0 = a0 + ((a1 - a0) * (j + 1)) / L; for (let k = 0; k < n; k++) { const t0 = (k / n) * Math.PI * 2, t1 = ((k + 1) / n) * Math.PI * 2, P = (a, t) => (axis === 'x' ? [a, y + Math.sin(t) * r, b + Math.cos(t) * r] : [b + Math.cos(t) * r, y + Math.sin(t) * r, a]), N = (t) => (axis === 'x' ? [0, Math.sin(t), Math.cos(t)] : [Math.cos(t), Math.sin(t), 0]); const q = [P(p, t0), P(q0, t0), P(q0, t1), P(p, t1)], m = [N(t0), N(t0), N(t1), N(t1)], s = [[p, t0 * r], [q0, t0 * r], [q0, t1 * r], [p, t1 * r]]; if (axis === 'x') { q.reverse(); m.reverse(); s.reverse(); } this.quad(...q, tone, null, { n: m, s }); } }
  }
  // characters, centred at o; u = direction of writing, on a face that looks along u × up
  text(str, o, u, size, tone = 'plate', slant = 0) {
    const w = size * 0.62; let s = -(str.length * w) / 2; for (const ch of str) { const q = charUV(ch); if (q) { const P = (a0, b) => { const a = a0 + b * slant; return [o[0] + u[0] * a, o[1] + b, o[2] + u[2] * a]; }; this.quad(P(s, -size / 2), P(s + w, -size / 2), P(s + w, size / 2), P(s, size / 2), tone, q); } s += w; }
  }
  get empty() { return this.slimmed ? !this.p.length : !this.i.length; }
  // drawn and lit: only the places of the corners are still asked for. The rest would lie in memory, and be looked through whenever the browser clears up
  slim() { if (this.slimmed) return; this.slimmed = true; this.planes = null; this.p = Float32Array.from(this.p); this.n = this.c = this.uv = this.s = this.i = null; }
  geometry() { if (this.planes) this.planes = null; const f = (a, n) => new THREE.Float32BufferAttribute(a, n), g = new THREE.BufferGeometry(); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('uv', f(this.uv, 2)); g.setAttribute('surf', f(this.s, 4)); g.setAttribute('lamps', new THREE.BufferAttribute(even(this.n), 4)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
// light for what no room has worked out yet: from above, the same everywhere
function even(n) { const l = new Float32Array((n.length / 3) * 4); for (let i = 0, k = 0; i < n.length; i += 3, k += 4) l[k] = 0.5 + 0.2 * n[i + 1] + 0.08 * n[i] + 0.05 * n[i + 2]; return l; }
// a part of a geometry as one of its own, moved by (dx, dz): furniture that is taken out of its room's mesh
export function cutOut(g, from, to, dx, dz) { const q = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) q.setAttribute(k, new THREE.BufferAttribute(a.array.slice(from * a.itemSize, to * a.itemSize), a.itemSize)); const p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + dx, p.getY(i), p.getZ(i) + dz); q.setIndex(Array.from(g.index.array).filter((v) => v >= from && v < to).map((v) => v - from)); q.computeBoundingSphere(); return q; }
