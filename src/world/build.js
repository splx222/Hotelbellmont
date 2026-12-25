// One room of the layout -> faces and colliders. Each cell draws the inner half of its own walls, so two rooms never put a
// wall in the same plane. Walls stop at openings; the opening's sides, sill and lintel are drawn half by each room.
import { H2, OPP, EDGES, edgeOf, floorAt, low, top, BAR } from './layout.js';
import { CEIL } from './ceilings.js';
import { rng } from './mesher.js';
import { trimOf, trimWall, trimHole } from './trim.js';
import { GRID } from '../data/look.js';
import { ceilingLamp } from './ceilinglamps.js';
import { deadLamps } from './decay.js';

export const topAt = (c, x, z) => (c.sloped ? floorAt(c, x, z) + c.h : c.y + c.h);
export const inside = (c) => ({ x0: c.x0 + H2, x1: c.x1 - H2, z0: c.z0 + H2, z1: c.z1 - H2, y: low(c) });
export class Solids { constructor() { this.cols = []; this.floors = []; this.ramps = []; }
  box(minX, minY, minZ, maxX, maxY, maxZ, o = {}) { const c = { minX, minY, minZ, maxX, maxY, maxZ, solid: true, view: true, enabled: true, ...o }; this.cols.push(c); return c; }
  floor(minX, minZ, maxX, maxZ, y, surface) { const f = { minX, minZ, maxX, maxZ, y, surface }; this.floors.push(f); return f; }
  ramp(minX, minZ, maxX, maxZ, y0, y1, axis, surface) { const r = { minX, minZ, maxX, maxZ, y0, y1, axis, surface }; this.ramps.push(r); return r; } }

export function surfaceOf(R) { // how steps sound
  const id = R.id; if (R.area === 'out' || R.ceil === 'rock') return 'concrete'; if (R.kind === 'stair' || R.ceil === 'pipes' && /^f(9|10)\//.test(id)) return 'concrete';
  if (/bath|kitchen|cold|dish|toilet|shower|pool|changing|sauna|pump|laundry|servery|towels/.test(id) || /^f5\//.test(id)) return 'tile'; if (/dance|billiard|music|bar$|admin|office|manager|dining/.test(id)) return 'wood';
  if (/^f(1|3|4|6|7|0)\//.test(id) || /^z/.test(R.area) || /wing|2\d\d/.test(id)) return 'carpet'; return 'concrete';
}

export function buildRoom(R, M, S) {
  M.grid = R.area === 'out' ? GRID * 4 : R.ceil === 'rock' ? GRID * 2 : GRID; build(R, M, S); // corners close enough to carry the light
}
function build(R, M, S) {
  const tone = R.kind === 'shaft' || R.kind === 'well' ? 'bar' : R.ceil === 'rock' ? 'rock' : 'wall', surf = surfaceOf(R), rnd = rng(R.id);
  for (const c of R.cells) {
    const r = inside(c); M.y0 = low(c); M.y1 = top(c);
    for (const e of EDGES) edge(c, e, M, S, tone, R);
    if (R.kind === 'stair') { stair(R, c, r, M, S); continue; }
    if (R.kind === 'shaft') continue;
    if (R.kind === 'well') { if (R.capBottom) M.Y(c.y, r.x0, r.x1, r.z0, r.z1, 1, 'floor'); if (R.capTop) M.Y(c.y + c.h, r.x0, r.x1, r.z0, r.z1, -1, 'dark'); continue; }
    if (c.y2 != null) {
      const F = (x, z) => [x, floorAt(c, x, z), z]; const [x0, x1, z0, z1] = c.axis === 'x' ? [c.x0, c.x1, r.z0, r.z1] : [r.x0, r.x1, c.z0, c.z1]; /* up to the middle of the wall, so nothing gapes where the slope meets a level sill */ M.quad(F(x0, z1), F(x1, z1), F(x1, z0), F(x0, z0), R.ceil === 'rock' ? 'rock' : 'floor'); S.ramp(c.x0, c.z0, c.x1, c.z1, c.y, c.y2, c.axis, surf);
    } else { M.Y(c.y, r.x0, r.x1, r.z0, r.z1, 1, R.ceil === 'rock' ? 'rock' : 'floor'); S.floor(c.x0, c.z0, c.x1, c.z1, c.y, surf); }
    if (CEIL[R.ceil]) CEIL[R.ceil](M, r, c.y + c.h, rnd, R, (x, z) => topAt(c, x, z));
  }
  const at = (x, z) => R.cells.find((c) => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1);
  for (const [x, z] of R.vents || []) { const c = at(x, z); if (c) vent(M, x, z, topAt(c, x, z) - (R.ceil === 'tiles' ? 0.031 : 0.012), R.ceil); }
  const dead = deadLamps(R); if (R.area !== 'f11') for (const [i, [x, z]] of (R.lamps || []).entries()) { M.out = dead.has(i); /* floor 11 has no light of its own: only the lanterns people carried down (rooms/f11.js) */ const c = at(x, z); if (c) ceilingLamp(M, R, x, z, topAt(c, x, z), R.ceil, c.h); M.out = false; }
  if (R.falseWindow) falseWindow(R, M);
  const y = R.cells[0] && (R.cells[0].yb ?? R.cells[0].y); for (const p of R.props || []) if (R.id === 'out/forecourt' && (p.shade === 'rock' || p.b[1] < -3)) continue; /* the hill and the sea are yard.js */ else if (R.id !== 'f7/garden' || p.solid) /* its tree is a real one, bigger.js */ prop(p, y, R.id === 'out/forecourt' && p.solid ? NOTHING : M /* the car and the porch's posts are models (kit2.js, places.js): the list holds their colliders */, S, surf, R.shift);
  if (R.area === 'out') for (const c of R.cells) M.box(c.x0 - 0.2, c.y - 3.1, c.z0, c.x1 + 0.2, c.y - 0.01, c.z1, 'rock', 'tbn');
}

function edge(c, e, M, S, tone, R) {
  const g = edgeOf(c, e), at = (u) => (g.along === 'x' ? [u, g.fixed] : [g.fixed, u]), base = (u) => floorAt(c, ...at(u)), inY = g.fixed + g.dir * H2;
  let W = M, C = null; const face = (u0, u1, y0, y1, t = tone) => (g.along === 'x' ? W.Z(inY, u0, u1, y0, y1, g.dir, t) : W.X(inY, u0, u1, y0, y1, g.dir, t));
  const solid = (u0, u1, y0, y1, d0 = g.fixed, d1 = inY) => { const a = Math.min(d0, d1), b = Math.max(d0, d1), c = g.along === 'x' ? S.box(u0, y0, a, u1, y1, b) : S.box(a, y0, u0, b, y1, u1); C?.push(c); };
  const holes = [...c.holes[e]].sort((a, b) => a.lo - b.lo), slope = c.y2 != null && (g.along === 'x') === (c.axis === 'x');
  if (R.area === 'out' && c.edge) { // a parapet or the façade: seen from both sides
    const yt = c.y + c.edge[e], out = g.fixed - g.dir * 0.2, near = (k) => (g.along === 'x' ? 0 : c.holes[k].some((h) => h.kind === 'open') ? 0.2 : H2), lo = g.lo + near('n'), hi = g.hi - near('s'); let u = lo; const cut = [...holes, null];
    for (const h of cut) { const to = h ? h.lo : hi; if (to > u + 0.15) { const a = Math.min(out, inY), b = Math.max(out, inY); if (e === 'n' && c.edge.n > 3) { face(u, to, c.y, yt); if (g.along === 'x') M.Y(yt, u, to, a, b, 1, 'trim'); } else g.along === 'x' ? M.box(u, c.y, a, to, yt, b, tone, 'b') : M.box(a, c.y, u, b, yt, to, tone, 'b'); solid(u, to, c.y, yt + 1.2, e === 'n' && c.edge.n > 3 ? g.fixed : out, inY); /* the façade: only its outer half, the rooms behind have their own */ } if (h && h.kind !== 'open' && h.Y1 < yt) { face(h.lo, h.hi, h.Y1, yt); solid(h.lo, h.hi, h.Y1, yt); } if (h) u = h.hi; }
    for (const h of holes) if (h.kind !== 'open') frame(c, h, g, M, tone); else if (h) sill(h, g, M); return;
  }
  if (slope) { // the wall beside a sloping floor
    const a = g.lo + H2, b = g.hi - H2, P = (u, y) => { const [x, z] = g.along === 'x' ? [u, inY] : [inY, u]; return [x, y, z]; }, ty = (u) => topAt(c, ...at(u)); const q = [P(a, base(a)), P(b, base(b)), P(b, ty(b)), P(a, ty(a))]; if ((g.along === 'x') !== (g.dir > 0)) q.reverse(); M.quad(...q, tone); solid(g.lo, g.hi, low(c), top(c)); if (holes.length) throw new Error(`${c.id}: an opening in a sloping wall`); return;
  }
  const y0 = base(g.lo), y1 = topAt(c, ...at((g.lo + g.hi) / 2)), T = trimOf(R);
  // columns between the openings' edges, each with what is left above, between and below them
  const cuts = [g.lo, g.hi]; for (const h of holes) cuts.push(h.lo, h.hi); cuts.sort((a, b) => a - b);
  for (let i = 0; i < cuts.length - 1; i++) { const a = cuts[i], b = cuts[i + 1]; if (b - a < 1e-4) continue; const all = holes.filter((h) => h.lo < b - 1e-4 && h.hi > a + 1e-4).sort((p, q) => p.Y0 - q.Y0), gh = all.find((h) => h.ghost && c === h.A);
    // a door that isn't always there: this piece of wall is built twice, once with it and once without (hotel.ghosts)
    for (const [hs, part, wide] of gh ? [[all, 'open', 0], [all.filter((h) => h !== gh), 'shut', 0.05]] : [[all, null, 0]]) { let y = y0; if (part) { const G = ghost(R, gh, M); W = G[part]; C = G[part + 'Cols']; } for (const h of [...hs, null]) { const to = h ? Math.min(h.Y0, y1) : y1; if (to - y > 1e-3) { const u0 = Math.max(a, g.lo + H2), u1 = Math.min(b, g.hi - H2); if (T?.d) { const p = y0 + T.d[0], q = y0 + T.d[1], at = [y, ...[p, q].filter((v) => v > y + 1e-3 && v < to - 1e-3), to]; for (let k = 0; k < at.length - 1; k++) { const m = (at[k] + at[k + 1]) / 2; face(u0, u1, at[k], at[k + 1], m > p && m < q ? 'dado' : tone); } } else face(u0, u1, y, to); solid(a, b, y, to); if (T && u1 > u0) trimWall(W, T, c, e, g, u0 - wide, u1 + wide, y, to, y0, y1); } if (h) y = Math.max(y, h.Y1); } W = M; C = null; } }
  for (const h of holes) { const N = h.ghost && c === h.A ? ghost(R, h, M).open : M; frame(c, h, g, N, tone); if (T) trimHole(N, T, c, h, g, topAt(c, ...at((h.lo + h.hi) / 2))); }
}
const ghost = (R, h, M) => { R.ghosts ??= new Map(); let G = R.ghosts.get(h.id); if (!G) { const like = () => Object.assign(new M.constructor(), { pal: M.pal, grid: M.grid, y0: M.y0, y1: M.y1 }); R.ghosts.set(h.id, (G = { L: h, open: like(), shut: like(), openCols: [], shutCols: [] })); } return G; };
// this room's half of an opening: two sides, what one steps on, and what is overhead
function sill(h, g, M) { const m = h.kind === 'door' && h.into !== 'a' ? g.fixed - h.dir * 0.095 : g.fixed /* up to the leaf the floor is the first room's: with the door shut nobody draws the other one */, a = Math.min(m, g.fixed + g.dir * H2), b = Math.max(m, g.fixed + g.dir * H2); g.along === 'x' ? M.Y(h.Y0, h.lo, h.hi, a, b, 1, 'floor') : M.Y(h.Y0, a, b, h.lo, h.hi, 1, 'floor'); }
function frame(c, h, g, M, tone) {
  const a = Math.min(g.fixed, g.fixed + g.dir * H2), b = Math.max(g.fixed, g.fixed + g.dir * H2); sill(h, g, M);
  if (g.along === 'x') { M.X(h.lo, a, b, h.Y0, h.Y1, 1, tone); M.X(h.hi, a, b, h.Y0, h.Y1, -1, tone); M.Y(h.Y1, h.lo, h.hi, a, b, -1, tone); }
  else { M.Z(h.lo, a, b, h.Y0, h.Y1, 1, tone); M.Z(h.hi, a, b, h.Y0, h.Y1, -1, tone); M.Y(h.Y1, a, b, h.lo, h.hi, -1, tone); }
  if (h.kind === 'dummy') { const m = h.along === 'x' ? () => M.Z(g.fixed, h.lo, h.hi, h.Y0, h.Y1, g.dir, 'dark') : () => M.X(g.fixed, h.lo, h.hi, h.Y0, h.Y1, g.dir, 'dark'); m(); }
  if (c !== h.A) return; // the door frame belongs to the first room
  const q = H2 + 0.015, n0 = g.fixed - q, n1 = g.fixed + q, put = (u0, u1, y0, y1, skip, t = 'trim') => (g.along === 'x' ? M.box(u0, y0, h.kind === 'dummy' && g.dir > 0 ? g.fixed : n0, u1, y1, h.kind === 'dummy' && g.dir < 0 ? g.fixed : n1, t, skip.replace('<', 'w').replace('>', 'e')) : M.box(h.kind === 'dummy' && g.dir > 0 ? g.fixed : n0, y0, u0, h.kind === 'dummy' && g.dir < 0 ? g.fixed : n1, y1, u1, t, skip.replace('<', 'n').replace('>', 's')));
  if (h.kind === 'door' && h.Y0 - c.y < 0.05) { const w = 0.032; g.along === 'x' ? M.box(h.lo + 0.05, h.Y0, g.fixed - w, h.hi - 0.05, h.Y0 + 0.004, g.fixed + w, 'sill', 'bwe') : M.box(g.fixed - w, h.Y0, h.lo + 0.05, g.fixed + w, h.Y0 + 0.004, h.hi - 0.05, 'sill', 'bns'); }
  if (h.kind === 'door' || h.kind === 'dummy') { put(h.lo, h.lo + 0.05, h.Y0, h.Y1, '<bt'); put(h.hi - 0.05, h.hi, h.Y0, h.Y1, '>bt'); put(h.lo + 0.05, h.hi - 0.05, h.Y0 + h.leaf, h.Y0 + h.leaf + BAR, '<>'); }
  if (h.kind === 'lift') { const s = g.dir, f = g.fixed + s * H2, u = h.hi + 0.22, bx = (u0, u1, y0, y1, d, t) => { const p = Math.min(f, f + s * d), k = Math.max(f, f + s * d); g.along === 'x' ? M.box(u0, y0, p, u1, y1, k, t, s > 0 ? 'n' : 's') : M.box(p, y0, u0, k, y1, u1, t, s > 0 ? 'w' : 'e'); }; bx(u - 0.06, u + 0.06, h.Y0 + 0.98, h.Y0 + 1.22, 0.008, '#b8924a:brassy'); bx(u - 0.026, u + 0.026, h.Y0 + 1.064, h.Y0 + 1.112, 0.012, '#3a3026'); bx(u - 0.02, u + 0.02, h.Y0 + 1.07, h.Y0 + 1.106, 0.019, '#efe0b0:enamel'); for (const y of [0.995, 1.2]) bx(u - 0.004, u + 0.004, h.Y0 + y, h.Y0 + y + 0.008, 0.0105, '#6a5a3a'); // call plate, and the floor's number above the door
    const n = c.area === 'f0' || c.area[0] === 'z' ? '0' : c.area.slice(1), o = f + s * 0.0155, m = (h.lo + h.hi) / 2; if (h.Y1 + 0.42 < topAt(c, ...(g.along === 'x' ? [m, g.fixed] : [g.fixed, m])) - 0.03) { bx(m - 0.215, m + 0.215, h.Y1 + 0.045, h.Y1 + 0.395, 0.006, '#b8924a:brassy'); bx(m - 0.19, m + 0.19, h.Y1 + 0.07, h.Y1 + 0.37, 0.014, '#e4d3a2:enamel'); M.text(n, g.along === 'x' ? [m, h.Y1 + 0.22, o] : [o, h.Y1 + 0.22, m], g.along === 'x' ? [s, 0, 0] : [0, 0, -s], 0.26, '#e4d3a2'); } }
}

function vent(M, x, z, y, kind) { const a = 0.3; M.box(x - a, y - 0.03, z - a, x + a, y, z - a + 0.05, 'trim', 't'); M.box(x - a, y - 0.03, z + a - 0.05, x + a, y, z + a, 'trim', 't'); M.box(x - a, y - 0.03, z - a + 0.05, x - a + 0.05, y, z + a - 0.05, 'trim', 'tns'); M.box(x + a - 0.05, y - 0.03, z - a + 0.05, x + a, y, z + a - 0.05, 'trim', 'tns'); M.Y(y - 0.004, x - a + 0.05, x + a - 0.05, z - a + 0.05, z + a - 0.05, -1, 'dark'); for (let k = -2; k <= 2; k++) M.box(x - a + 0.05, y - 0.024, z + k * 0.095 - 0.012, x + a - 0.05, y - 0.012, z + k * 0.095 + 0.012, 'bar', 'we'); }
function falseWindow(R, M) { // a sea view behind glass, on the wall across from the door
  const c = R.cells.reduce((a, b) => ((b.x1 - b.x0) * (b.z1 - b.z0) > (a.x1 - a.x0) * (a.z1 - a.z0) ? b : a)), g = edgeOf(c, R.falseWindow.edge), m = (g.lo + g.hi) / 2, f = g.fixed + g.dir * H2, y = c.y + 0.9, bx = (u0, u1, y0, y1, d, t, no = '') => { const p = Math.min(f, f + g.dir * d), k = Math.max(f, f + g.dir * d); g.along === 'x' ? M.box(u0, y0, p, u1, y1, k, t, no + (g.dir > 0 ? 'n' : 's')) : M.box(p, y0, u0, k, y1, u1, t, no + (g.dir > 0 ? 'w' : 'e')); };
bx(m - 0.75, m + 0.75, y, y + 1.15, 0.02, 'lamp', 'tb'); bx(m - 0.83, m - 0.75, y - 0.08, y + 1.23, 0.06, 'trim'); bx(m + 0.75, m + 0.83, y - 0.08, y + 1.23, 0.06, 'trim'); bx(m - 0.75, m + 0.75, y - 0.08, y, 0.055, 'trim'); bx(m - 0.75, m + 0.75, y + 1.15, y + 1.23, 0.055, 'trim'); bx(m - 0.02, m + 0.02, y, y + 1.15, 0.04, 'trim', 'tb');
}
// parts of the building that stand in a room: counters, columns, kiosks. Nothing here can be moved; furniture comes in phase 3.
const ring = (n, f) => { for (let k = 0; k < n; k++) f((k / n) * Math.PI * 2, ((k + 1) / n) * Math.PI * 2); };
function solidPart(p, y, M, S, surf, shift) {
  if (p.t === 'cyl' && p.shade === 'lamp' && p.r > 1) p = { ...p, shade: 'opal' }; // a great ring lamp: pleated cloth, dimmer than a bulb
  if (p.t === 'cyl') { // upright, n-sided: p.c = [x, z], from y0 to y1, radius r (r2 at the top)
    const x = p.c[0] + shift[0], z = p.c[1] + shift[1], y0 = y + p.y0, y1 = y + p.y1, r = p.r, q = p.r2 ?? r, n = p.n ?? (r > 0.12 ? 28 : 18), P = (t, R, h) => [x + Math.cos(t) * R, h, z + Math.sin(t) * R];
    const up = (r - q) / Math.max(0.01, y1 - y0), l = Math.hypot(1, up), N = (t) => [Math.cos(t) / l, up / l, Math.sin(t) / l], round = p.n ? null : (a, b) => ({ n: [N(b), N(a), N(a), N(b)] });
    if (p.solid && !p.n && r < 0.6 && y1 - y0 > 2) for (const [h0, h1, R0, R1] of [[y0, y0 + 0.1, 0.045, 0.045], [y0 + 0.1, y0 + 0.13, 0.045, 0.02], [y0 + 0.13, y0 + 0.17, 0.02, 0.001], [y1 - 0.16, y1 - 0.13, 0.001, 0.02], [y1 - 0.13, y1 - 0.09, 0.02, 0.045], [y1 - 0.09, y1, 0.045, 0.045]]) ring(n, (a, b) => { const o = round(a, b); if (R0 !== R1) o.n = o.n.map((v) => { const k = (R0 - R1) / (h1 - h0), m = Math.hypot(1, k); return [v[0] / m, k / m, v[2] / m]; }); M.quad(P(b, r + R0, h0), P(a, r + R0, h0), P(a, r + R1, h1), P(b, r + R1, h1), p.shade ?? 'trim', null, o); }); // a foot and a head
    ring(n, (a, b) => { M.quad(P(b, r, y0), P(a, r, y0), P(a, q, y1), P(b, q, y1), p.shade ?? 'trim', null, round?.(a, b)); if (p.cap !== 'b') M.quad([x, y1, z], P(b, q, y1), P((a + b) / 2, q * 0.999, y1), P(a, q, y1), p.top ?? p.shade ?? 'trim'); if (p.y0 > 0.01) M.quad([x, y0, z], P(a, r, y0), P((a + b) / 2, r * 0.999, y0), P(b, r, y0), p.shade ?? 'trim'); });
    if (p.shade === 'opal') ring(n * 2, (a, b) => { for (const [h0, h1] of [[y0 - 0.02, y0 + 0.03], [y1 - 0.03, y1 + 0.02]]) { const R = r + 0.02; M.quad(P(b, R, h0), P(a, R, h0), P(a, R, h1), P(b, R, h1), 'sill'); M.quad(P(b, r - 0.03, h0), P(a, r - 0.03, h0), P(a, R, h0), P(b, R, h0), 'sill'); } });
    if (p.solid) { const s = r * 0.92, k = r * 0.5; S.box(x - s, y0, z - k, x + s, y1, z + k); S.box(x - k, y0, z - s, x + k, y1, z + s); } return true; }
  if (p.t === 'disc') { // a flat round thing on a wall: p.c = its middle, on the wall; p.n = [x, z] out of the wall
    const [cx, cy, cz] = [p.c[0] + shift[0], y + p.c[1], p.c[2] + shift[1]], [nx, nz] = p.n, ux = nz, uz = -nx, d = p.d ?? 0.05, P = (t, R, o) => [cx + ux * Math.sin(t) * R + nx * o, cy + Math.cos(t) * R, cz + uz * Math.sin(t) * R + nz * o], N = p.sides ?? 24;
    ring(N, (a, b) => { M.quad([cx + nx * d, cy, cz + nz * d], P(b, p.r, d), P((a + b) / 2, p.r * 0.999, d), P(a, p.r, d), p.shade ?? 'plate'); M.quad(P(a, p.r, 0), P(a, p.r, d), P(b, p.r, d), P(b, p.r, 0), 'trim'); });
    const bar = (t, r0, r1, w, o, tone) => { const s = Math.sin(t), k = Math.cos(t), Q = (r, e) => [cx + ux * (s * r + k * e) + nx * o, cy + k * r - s * e, cz + uz * (s * r + k * e) + nz * o]; M.quad(Q(r0, -w), Q(r1, -w), Q(r1, w), Q(r0, w), tone); M.quad(Q(r0, w), Q(r1, w), Q(r1, -w), Q(r0, -w), tone); };
    if (p.time) { const [h, m] = p.time; ring(12, (a) => bar(a, p.r * 0.84, p.r * 0.95, p.r * 0.02, d + 0.004, 'dark')); bar((((h % 12) + m / 60) / 12) * Math.PI * 2, -p.r * 0.1, p.r * 0.5, p.r * 0.04, d + 0.008, 'dark'); bar((m / 60) * Math.PI * 2, -p.r * 0.12, p.r * 0.78, p.r * 0.025, d + 0.012, 'dark'); }
    if (p.rays) ring(p.rays, (a) => bar(a, p.r, p.r * 1.7, p.r * 0.06, d * 0.5, 'trim')); if (p.spokes) ring(p.spokes, (a) => bar(a, 0, p.r * 0.9, p.r * 0.08, d + 0.01, 'dark')); return true; }
  if (p.t === 'platform') { const [x0, z0, x1, z1] = p.b, h = p.h; M.box(x0, y, z0, x1, y + h, z1, 'step', 'b'); S.floor(x0, z0, x1, z1, y + h, 'wood'); S.box(x0, y, z0, x1, y + h - 0.01, z1); return true; } // one step up
  return false;
}

const NOTHING = { box() {} };
function prop(p, y, M, S, surf, shift = [0, 0]) {
  if (solidPart(p, y, M, S, surf, shift)) return;
  let [x0, y0, z0, x1, y1, z1] = p.b; if (p.t === 'box') { x0 += shift[0]; x1 += shift[0]; z0 += shift[1]; z1 += shift[1]; const g = M.grid; if (x1 - x0 > 100) M.grid = 35; /* the sea: no lamp reaches it */ M.box(x0, y + y0, z0, x1, y + y1, z1, p.shade, p.skip); M.grid = g; if (p.solid) S.box(x0, y + y0, z0, x1, y + y1, z1); return; }
  if (p.t === 'rail') { S.box(x0, y + y0, z0, x1, y + y1, z1, { view: false }); return; }
  if (p.t === 'steps' && p.axis === 'x') { const [a0, b0, a1, b1] = p.b, dx = (a1 - a0) / p.n, dy = (p.yb - p.ya) / p.n; for (let k = 0; k < p.n; k++) M.box(a0 + dx * k, y + p.ya, b0, a0 + dx * (k + 1), y + p.ya + dy * (k + 1) - (k === p.n - 1 ? 0.002 : 0), b1, 'step', 'nseb'); S.ramp(a0, b0, a1, b1, y + p.ya, y + p.yb, 'x', surf); return; } // rising to the east
  if (p.t === 'steps') { const [a0, b0, a1, b1] = p.b, dz = (b1 - b0) / p.n, dy = (p.yb - p.ya) / p.n; for (let k = 0; k < p.n; k++) { const t = y + p.ya + dy * k - (k ? 0 : 0.002); M.box(a0, y + p.yb, b0 + dz * k, a1, t, b0 + dz * (k + 1), 'step', 'nwb'); } S.ramp(a0, b0, a1, b1, y + p.ya, y + p.yb, p.axis, surf); }
}

// Two flights round a middle wall, 18 steps each. A floor's cell holds the flights that lead UP from it.
export const STAIR = { land: 1.5, run: 4.9, n: 18, half: 3.25, wall: 0.2 };
function stair(R, c, r, M, S) {
  const cx = (c.x0 + c.x1) / 2, w = STAIR.wall / 2, zl = c.z1 - STAIR.land, zm = zl - STAIR.run, y = c.y, yt = y + c.h, s = 'concrete';
  M.box(cx - w, y, zm, cx + w, yt, zl, 'wall', 'tb'); S.box(cx - w, y, zm, cx + w, yt, zl);
  if (R.bottom) { M.Y(y, r.x0, r.x1, r.z0, r.z1, 1, 'floor'); S.floor(c.x0, c.z0, c.x1, c.z1, y, s); M.Z(zl, r.x0, cx - w, y, yt - 0.2, 1, 'rock'); S.box(r.x0, y, zl - 0.2, cx - w, yt - 0.2, zl); } // walled up: a rougher patch where the way down was
  else { M.Y(y, r.x0, r.x1, zl, r.z1, 1, 'floor'); S.floor(c.x0, zl, c.x1, c.z1, y, s); }
  if (R.top) { M.Y(yt, r.x0, r.x1, r.z0, r.z1, -1, 'ceil'); for (let k = 0; k < 3; k++) M.box(r.x0, yt - 0.16, zl - 1.2 - k * 1.6, r.x1, yt, zl - 1.05 - k * 1.6, 'trim', 'wet'); M.Z(zl, cx + w, r.x1, y, yt, 1, 'wall'); S.box(cx + w, y, zl - 0.2, r.x1, yt, zl); ceilingLamp(M, R, cx, c.z1 - 0.75, yt, 'tiles', 2.8); return; }
  const flight = (x0, x1, zLow, dir, yLow) => {
    const d = STAIR.run / STAIR.n, h = STAIR.half / STAIR.n; for (let k = 0; k < STAIR.n; k++) { const z0 = zLow + dir * d * k, z1 = z0 + dir * d; M.Z(z0, x0, x1, yLow + h * k, yLow + h * (k + 1), -dir, 'trim'); M.Y(yLow + h * (k + 1), x0, x1, Math.min(z0, z1), Math.max(z0, z1), 1, 'step'); }
    const e = 0.22, zh = zLow + dir * STAIR.run, q = [[x0, yLow - e, zLow], [x1, yLow - e, zLow], [x1, yLow + STAIR.half - e, zh], [x0, yLow + STAIR.half - e, zh]]; if (dir < 0) q.reverse(); M.quad(...q, 'ceil');
    const a = Math.min(zLow, zh), b = Math.max(zLow, zh); S.ramp(x0 - 0.1, a, x1 + 0.1, b, dir > 0 ? yLow : yLow + STAIR.half, dir > 0 ? yLow + STAIR.half : yLow, 'z', s);
  };
  flight(cx + w, r.x1, zl, -1, y); flight(r.x0, cx - w, zm, 1, y + STAIR.half);
  const ym = y + STAIR.half; M.Y(ym, r.x0, r.x1, r.z0, zm, 1, 'floor'); M.Y(ym - 0.22, r.x0, r.x1, r.z0, zm, -1, 'ceil'); M.Z(zm, cx - w, cx + w, ym - 0.22, ym, 1, 'trim'); S.floor(c.x0, c.z0, c.x1, zm, ym, s);
  M.Z(zm, r.x0, cx - w, ym - 0.22, ym, 1, 'trim'); M.box(cx - 0.2, ym + 2, r.z0, cx + 0.2, ym + 2.16, r.z0 + 0.1, 'lamp', 'n'); // a wall lamp over the half landing
  M.Y(yt - 0.2, r.x0, r.x1, zl, r.z1, -1, 'ceil'); M.Z(zl, cx + w, r.x1, yt - 0.2, yt, -1, 'trim'); ceilingLamp(M, R, cx, c.z1 - 0.7, yt - 0.2, 'tiles', 3);
}
