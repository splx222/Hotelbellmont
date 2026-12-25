// The slow decay. The hotel is spotless where guests are led and forgotten where nobody looks. Whenever Daniel comes back to a
// floor later, more of its nine years shows. One number per room, 0 to 1, decides everything: dust and damp (materials.js), dead
// lamps, peeling paper, cobwebs, sheets over chairs, flowers, doors that stand open. A floor changes only while it isn't there:
// it is worked out when it is put up. What has gone once stays gone: every lamp and every stain has its own fixed threshold.
import { rng } from './atlas.js';
import { H2, edgeOf, floorAt, EDGES } from './layout.js';
import { Frame } from './kit.js';
import { LOCKS } from '../data/progress.js';

const LAMPS = /[?&]lamps\b/.test(globalThis.location?.search ?? ''); // ?lamps: every room with its lamps on, for the pictures of all rooms (tools/tests/pictures.mjs)
export const decay = { stage: 0, force: null, now: 0, heyday: false /* as it was when guests came: only for the old photographs (tools/make-album.mjs) */ }; // now = how far the room has gone that is being put up
// 0 = the first evening · 1 = the main panel is on · 2 = floor 7 is open · 3 = the tunnel is open
export const stageOf = (facts) => (facts.has('tunnel') ? 3 : facts.has('seven') ? 2 : facts.has('main') ? 1 : 0);
export const ageOf = (stage) => [0, 0.05, 0.4, 1][stage]; // of mirrors and water: the pool is clear in chapter 4

// how forgotten each place is from the first evening on. What the script calls clean is clean
const NEGLECT = [
  [/^(out|f0|z|f11)|^f7\/71[34]/, null], // no hand of time here
  [/^f1\/(switchboard|service|admin3)$/, 0.42], [/^f1\/(cloakroom|admin\d|office|toilets)$/, 0.2], [/^f1\//, 0],
  [/^f2\/(cold|trolleys|pantry)$/, 0.5], [/^f2\/(203|staff|service|dish)/, 0.36], [/^f2\/(wing|206)/, 0.16], [/^f2\/kitchen$/, 0.14], [/^f2\//, 0.03],
  [/^f3\/324/, 0.72], [/^f3\/317/, 0.5], [/^f3\/(linen|housekeeping)$/, 0.36], [/^f3\/end$/, 0.22], [/^f3\/ring$/, 0.1], [/^f3\//, 0.03],
  [/^f4\/unplanned$/, 0.92], [/^f4\/(421|427)/, 0.66], [/^f4\/(404|lounge|linen)/, 0.5], [/^f4\/(south|passage)$/, 0.44], [/^f4\/north$/, 0.32], [/^f4\/412/, 0.24], [/^f4\/(408|418)/, 0.04], [/^f4\//, 0.2],
  [/^f5\/doctor$/, 0], [/^f5\/isolation$/, 0.66], [/^f5\/(xray|records|service|dispensary)$/, 0.44], [/^f5\//, 0.24],
  [/^f6\/(servery|cloakroom|projection|toilets)$/, 0.5], [/^f6\/(auditorium|dance|music)$/, 0.36], [/^f6\//, 0.22],
  [/^f7\/(garden|service|linen)$/, 0.4], [/^f7\//, 0], [/^f8\/pool$/, 0.12], [/^f8\/(pump|service|towels|sauna)$/, 0.52], [/^f8\/baths$/, 0.4], [/^f8\//, 0.22],
  [/^f9\/rest$/, 0.05], [/^f9\/(b12|b12door|archive|store|fan)$/, 0.72], [/^f9\//, 0.46], [/^f10\/(standing|manager)$/, 0.08], [/^f10\/(bypass|defences|dorm2|laundry|uniforms)$/, 0.62], [/^f10\//, 0.4],
];
const LATER = [0, 0.14, 0.32, 0.55];
export function gone(R) {
  if (decay.heyday) return 0;
  const id = R.id; for (const [re, k] of NEGLECT) if (re.test(id)) { if (k == null) return 0; const s = decay.force ?? decay.stage; if (s === 4 && /^f1\//.test(id)) return 0; /* at the very end the lobby looks as it did in the beginning */ if (/^f7\//.test(id) && s < 3) return k; return Math.min(1, k + LATER[Math.min(3, s)] * (1 - k * 0.5) * (/^f(5\/doctor|9\/rest|1\/reading)$/.test(id) ? 0.4 : 1)); } return 0;
}

// ---------------- rooms without light ----------------
// 1 = somebody has switched the ceiling lamp off, 2 = the small lamps as well: then it is black in there but for what falls in through the door
export function unlit(R) { if (decay.heyday || LAMPS || R.corridor || R.safe || R.scenes?.length || R.kind !== 'room' || !/^f([2-7]|10)\//.test(R.id) || /-bath$/.test(R.id)) return 0; const s = Math.max(0, Math.min(3, decay.force ?? decay.stage)); let h = 7; for (const c of R.id) h = (h * 31 + c.charCodeAt(0)) % 9973; const v = (h % 997) / 997, p = [0.45, 0.62, 0.75, 0.85][s]; return v < p * 0.6 ? 2 : v < p ? 1 : 0; }
// ---------------- lamps ----------------
const fr = (x) => x - Math.floor(x), h2 = (a, b) => fr(Math.sin(a * 127.1 + b * 311.7) * 43758.5453), smooth = (t) => t * t * (3 - 2 * t);
const field = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = smooth(x - i), v = smooth(z - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
// which ceiling lamps of a room are dead: neighbours tend to go together, so a corridor gets dark stretches. One always burns
export function deadLamps(R) {
  const L = R.lamps ?? [], g = gone(R), out = new Set(); if (decay.heyday || L.length < 2 || !g && !/^f(1\/(lobby|hall)|3\/|2\/dining)/.test(R.id)) return out; const s = R.id.length * 3.7, k = (R.corridor ? 0.36 : 0.26) + g * 0.58;
  const t = L.map(([x, z], i) => [Math.max(0, Math.min(1, (field(x / 7 + s, z / 7 - s) - 0.2) / 0.6)) * 0.7 + h2(x + s, z) * 0.3, i]).sort((a, b) => a[0] - b[0]); for (const [v, i] of t) if (v < k && out.size < Math.min(L.length - 1, Math.ceil(L.length * 0.66))) out.add(i); return out;
}
export const flickers = (R) => { const g = gone(R); return !decay.heyday && (/^f3\/(ring|end)$|^f9\/corridor$|^f4\/(north|south)$/.test(R.id) || (g > 0.06 && h2(R.id.length * 1.7 + R.cells[0].x0, R.cells[0].z0 + 5) < 0.2 + g * 0.65)); };
// a door that nobody left open, on floors he comes back to
export function ajar(L) { const s = decay.force ?? decay.stage; if (s < 1 || s > 3 || L.kind !== 'door' || L.id in LOCKS || !L.A || !L.B || /^(out|f0|f1|f7|f11|z)/.test(L.A.room.area) || !/^f\d/.test(L.B.room.area)) return false; return h2(L.at * 3.1, L.fixed * 1.7 + 9) < [0, 0.08, 0.2, 0.34][s]; }

// ---------------- what grows on a room ----------------
const COVERED = new Set(['armchair', 'sofa', 'chair', 'stool']);
// a dust sheet over whatever stands there: it lies on the highest point of every spot, sags in between and hangs to the floor
function drape(F, p, d) {
  const [M, a, b] = p.verts, f = new Frame(p.place), P = []; let x0 = 9, x1 = -9, z0 = 9, z1 = -9, top = 0; for (let i = a; i < b; i += 3) { const q = f.in(M.p[i], M.p[i + 1], M.p[i + 2]); P.push(q); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[2]); top = Math.max(top, q[1]); } if (x1 - x0 > 2.6 || z1 - z0 > 1.4 || top > 1.4 || top < 0.35) return;
  const m = 0.028; x0 -= m; x1 += m; z0 -= m; z1 += m; const nx = Math.max(5, Math.round((x1 - x0) / 0.14)), nz = 6, H = Array.from({ length: (nx + 1) * (nz + 1) }, () => 0.12), at = (i, j) => j * (nx + 1) + i, sx = (x1 - x0) / nx, sz = (z1 - z0) / nz;
  for (let i = 0; i < P.length; i += 4) { const Q = P.slice(i, i + 4), g = (k, f) => f(...Q.map((q) => q[k])), ax = Math.floor((g(0, Math.min) - x0) / sx - 0.35), bx = Math.ceil((g(0, Math.max) - x0) / sx + 0.35), az = Math.floor((g(2, Math.min) - z0) / sz - 0.35), bz = Math.ceil((g(2, Math.max) - z0) / sz + 0.35), y = g(1, Math.max); for (let v = Math.max(0, az); v <= Math.min(nz, bz); v++) for (let u = Math.max(0, ax); u <= Math.min(nx, bx); u++) H[at(u, v)] = Math.max(H[at(u, v)], y); }
  const Y = H.map((h, k) => { const i = k % (nx + 1), j = (k - i) / (nx + 1); let s = 0, n = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const h2 = H[at(Math.max(0, Math.min(nx, i + u)), Math.max(0, Math.min(nz, j + v)))]; s += h2; n++; } return Math.max(h + 0.016, s / n + 0.012); });
  const cell = F.R.cells.find((c) => f.x > c.x0 && f.x < c.x1 && f.z > c.z0 && f.z < c.z1); if (!cell) return; const keep = (v) => { const w = f.out(...v), e = H2 + 0.004; return f.in(Math.min(cell.x1 - e, Math.max(cell.x0 + e, w[0])), w[1], Math.min(cell.z1 - e, Math.max(cell.z0 + e, w[2]))); };
  F.build('dust sheet', f, {}, (K) => { const c = ['#b9b3a2:linen', '#aca796:linen', '#a8a08c:linen'][Math.floor(d() * 3)], V = (i, j) => keep([x0 + i * sx, Y[at(i, j)], z0 + j * sz]), N = (i, j) => { const e = (u, v) => Y[at(Math.max(0, Math.min(nx, u)), Math.max(0, Math.min(nz, v)))], a = (e(i - 1, j) - e(i + 1, j)) / (2 * sx), b = (e(i, j - 1) - e(i, j + 1)) / (2 * sz), l = Math.hypot(a, 1, b); return [a / l, 1 / l, b / l]; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]]; K.quad(...q.map((k) => V(...k)), c, null, { n: q.map((k) => N(...k)) }); }
    const ring = []; for (let i = 0; i < nx; i++) ring.push([i, nz, 0, 1]); for (let j = nz; j > 0; j--) ring.push([nx, j, 1, 0]); for (let i = nx; i > 0; i--) ring.push([i, 0, 0, -1]); for (let j = 0; j < nz; j++) ring.push([0, j, -1, 0]); const w = d() * 6, foot = ring.map(([i, j, ox, oz], k) => { const v = V(i, j), s = 0.022 + 0.022 * Math.sin(k * 1.9 + w); return keep([v[0] + ox * s, 0.012 + 0.02 * (1 + Math.sin(k * 0.8 + w)), v[2] + oz * s]); });
    for (let k = 0; k < ring.length; k++) { const n = (k + 1) % ring.length, A = V(ring[k][0], ring[k][1]), B = V(ring[n][0], ring[n][1]); K.quad(foot[k], foot[n], B, A, c); } });
}
// tools = what finish.js knows: hang(what, w, h, y, d) finds a free piece of wall, free(box) says whether a spot is empty
export function rot(F, { hang, free, trim, wet, work }) {
  const R = F.R, g = gone(R), r = rng('decay ' + R.id), K = F.tk, own = /\/(\d{3})/.test(R.id); if (g < 0.06) return;
  const paper = !!F.pal._skin?.wall?.[3], area = R.cells.reduce((s, c) => s + (c.x1 - c.x0) * (c.z1 - c.z0), 0), H = R.cells[0].h, n = (k, max) => Math.min(max, Math.round(k * Math.sqrt(area)));
  const when = (t) => g > t, low = trim?.y ?? trim?.h ?? 0; void low;
  // stains that run down from above, cracks, mould in the damp
  for (let i = 0, m = n(1.7, 20); i < m; i++) { const t = 0.12 + r() * 0.8, k = r(), w = 0.6 + r() * 0.7, h = 0.8 + r() * 0.5; hang((p) => { if (when(t)) K.at(p).print(k < 0.45 ? 'runs' : k < 0.72 ? 'crack' : 'mould', 0, 0, 0.0033, w, h, 's', '#ffffff'); }, w, h, H - h / 2 - 0.1, 0.01, {}, 8); }
  // paper that lets go of the wall: bare plaster, and the strip that hangs over it
  if (!wet && (paper || !work)) for (let i = 0, m = n(paper ? 1.5 : 0.6, 18); i < m; i++) { const t = 0.22 + r() * 0.6, w = 0.28 + r() * 0.34, h = 0.36 + r() * 0.62, y = H - 0.24 - h / 2, k = r(), l = 0.2 + r() * 0.3; hang((p) => { if (!when(t)) return; F.build('peeling paper', F.p ? { ...p, y: p.y + l / 2 - 0.05 } : p, {}, (Q) => { K.at(Q.f).print('bare', 0, 0, 0.0038, w + 0.06, h + 0.05, 's', '#ffffff'); const y0 = -h / 2, S = [[y0, 0.004], [y0 + 0.05, 0.03], [y0 + 0.055, 0.062], [y0 - 0.02, 0.088], [y0 - l * 0.55, 0.085 + 0.03 * k], [y0 - l, 0.05], [y0 - l - 0.015, 0.02]]; const at = (j, s) => { const e = 1 - 0.09 * j * (s > 0 ? k : 1 - k); return [s * (w / 2) * e, S[j][0] + s * 0.02 * j * (k - 0.5), S[j][1]]; }; for (let j = 0; j < S.length - 1; j++) { const a = at(j, -1), b = at(j, 1), c = at(j + 1, 1), d = at(j + 1, -1); Q.quad(d, c, b, a, '#a89c80'); const u = ([x, y, z]) => [x, y - 0.0015, z - 0.0025]; Q.quad(u(a), u(b), u(c), u(d), 'wall'); } }); }, w + 0.08, h + l + 0.1, y - l / 2 + 0.05, 0.13, {}, 8); }
  // the corners under the ceiling belong to the spiders
  for (const c of R.cells) { if (c.y2 != null || c.sky || H > 4.5) continue; for (const [ex, ez] of [['w', 'n'], ['e', 'n'], ['w', 's'], ['e', 's']]) { const t = 0.18 + r() * 0.75, s = 0.22 + r() * 0.24; if (!when(t)) continue; const sx = ex === 'w' ? 1 : -1, sz = ez === 'n' ? 1 : -1, x = (ex === 'w' ? c.x0 : c.x1) + sx * (H2 + 0.004), z = (ez === 'n' ? c.z0 : c.z1) + sz * (H2 + 0.004), y = c.y + c.h - (R.ceil === 'tiles' ? 0.045 : 0.09); if ([[ex, z], [ez, x]].some(([e, u]) => { const q = edgeOf(c, e); return c.holes[e].some((h) => h.lo - 0.5 < u && h.hi + 0.5 > u && h.Y1 > y - 0.6) || q == null; }) || !free([Math.min(x, x + sx * s), y - s, Math.min(z, z + sz * s), Math.max(x, x + sx * s), y, Math.max(z, z + sz * s)], 0)) continue; const A = [x + sx * s, y, z], B = [x, y, z + sz * s], C = [x, y - s * 1.1, z], G = K.at({}), Q = sx * sz > 0 ? [B, A] : [A, B]; G.part(C, Q[1], Q[0], Q[0], '#ffffff', 'web', [[0, 1], [1, 0], [0, 0], [0, 0]]); } }
  // what has come down lies where it fell
  for (const c of R.cells) { if (c.y2 != null) continue; const w = c.x1 - c.x0, d = c.z1 - c.z0; for (let i = 0, m = Math.min(5, Math.round(w * d / 9)); i < m; i++) { const t = 0.24 + r() * 0.75, u = r(), side = r() * 4 | 0, s = 0.35 + r() * 0.5, k = r(), a = H2 + 0.05 + s / 2, x = side < 2 ? c.x0 + a + u * Math.max(0, w - 2 * a) : side === 2 ? c.x0 + a : c.x1 - a, z = side > 1 ? c.z0 + a + u * Math.max(0, d - 2 * a) : side === 0 ? c.z0 + a : c.z1 - a, y = floorAt(c, x, z); if (!when(t) || w < 1.4 || d < 1.4 || !free([x - s / 2, y, z - s / 2, x + s / 2, y + 0.3, z + s / 2], 0)) continue; K.at({}).quad([x - s / 2, y + 0.0118 + i * 0.0004, z + s / 2], [x + s / 2, y + 0.0118 + i * 0.0004, z + s / 2], [x + s / 2, y + 0.0118 + i * 0.0004, z - s / 2], [x - s / 2, y + 0.0118 + i * 0.0004, z - s / 2], '#ffffff', k < 0.6 ? 'crumbs' : 'litter'); } }
  // chairs nobody sits on have sheets over them
  if (!work && !wet) { const L = F.pieces.filter((p) => COVERED.has(p.name) && !p.mode && p.verts && !F.pieces.some((q) => q !== p && (q.on === p || q.place?.on === p)) && !F.devices.some((d) => d.piece === p) && !F.loose.some((l) => l.parent === p || l.piece === p)), taken = []; for (const p of L) { const t = 0.34 + r() * 0.45; if (!when(t)) continue; const q = p.cols[0]; if (!q) continue; const near = F.pieces.some((o) => o !== p && o.cols.some((b) => b.minX < q.maxX + 0.06 && b.maxX > q.minX - 0.06 && b.minZ < q.maxZ + 0.06 && b.maxZ > q.minZ - 0.06)); if (near) continue; taken.push(p); drape(F, p, r); } void taken; } void own; void EDGES;
}
