// Where the Guest may hang so that he can see it, and how it gets there and away again unseen (D3.3, D3.5): always out of something
// that hides it, along ceilings, walls and through the gap over a door, never out of the air.
import { find } from './roads.js';
import { topAt } from '../world/build.js';

const DEEP = 3; // m of way out of his sight that it starts from: longer than it is
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), _q = { x: 0, y: 0, z: 0 };
const out = (n) => Math.min(0.28, n.kind === 'ceiling' || n.kind === 'pipe' ? 0.28 : 0.05);
export const usable = (M, n) => M.open(n) && n.cell.room.kind !== 'closed' && n.cell.room.ceil !== 'sky' && (!M.flesh || !!n.cell.room.mesh);
// is this point of its roads in his line of sight, wherever he is looking?
export function seenBy(M, n, eye = M.P.eyePos) { _q.x = n.x + n.n[0] * out(n); _q.y = n.y + n.n[1] * out(n); _q.z = n.z + n.n[2] * out(n); return !M.G.world.rayBlocked(eye, _q); }
export const angle = (M, p) => { const e = M.P.eyePos, f = M.P.forward, d = dist(p, e) || 1; return Math.acos(Math.max(-1, Math.min(1, ((p.x - e.x) * f.x + (p.y - e.y) * f.y + (p.z - e.z) * f.z) / d))); };
// the shortest way from n back into hiding, and DEEP metres further, as [deep in hiding, ..., n]; or null
export function retreat(M, n, { max = 11, memo = new Map(), ok = null } = {}) {
  const hid = (q) => { let v = memo.get(q); if (v === undefined) memo.set(q, (v = !seenBy(M, q))); return v; }, run = (from, goal, may, far) => { const cost = new Map([[from, 0]]), back = new Map(), open = [[0, from]], done = new Set(); while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [c, q] = open.splice(k, 1)[0]; if (done.has(q)) continue; done.add(q); const w = [q]; while (back.has(w.at(-1))) w.push(back.get(w.at(-1))); if (goal(q, c, w)) return w; if (c > far) return null; for (const [m, d] of q.to) { if (!usable(M, m) || !may(m)) continue; const g = c + Math.max(d, dist(m, q)); if (g < (cost.get(m) ?? 1e9)) { cost.set(m, g); back.set(m, q); open.push([g, m]); } } } return null; };
  // the first corner that hides it may be too small for all of it: then the next one
  let b = null, tries = 0; const small = new Set(), a = run(n, (q, c, w) => { if (q === n || q.kind === 'gap' || !hid(q) || small.has(q) || tries > 14) return false; tries++; const on = new Set(w), region = [q]; b = run(q, (r, d) => { if (region.length < 400) region.push(r); return dist(r, q) > DEEP * 0.75 && d >= DEEP; }, (r) => hid(r) && !on.has(r), 9); if (!b) for (const r of region) small.add(r); return !!b; }, (q) => !ok || ok(q), max); if (!a || !b) return null; return [...b.slice(0, -1), ...a];
}
// a place to be seen in: between near and far metres from him, better dark, better not where he is looking now
export function* spot(M, { near = 8, far = 14, view = 0, room = null, high = 9, turn = null, max = 11, ok = null } = {}) {
  const P = M.P, c = M.X.cell, R = M.routes(M.H.area), memo = new Map(), rooms = new Set([c.room, ...(M.H.seen ?? [])]), all = R.nodes.filter((n) => (n.kind === 'ceiling' || n.kind === 'pipe') && usable(M, n) && (room ? n.cell.room === room : rooms.has(n.cell.room)) && n.cell.h < high && (() => { const d = M.flat(n); return d >= near && d <= far; })());
  const lit = (n) => { let m = 9; for (const l of n.cell.room.lamps ?? []) m = Math.min(m, Math.hypot(l[0] - n.x, l[1] - n.z)); return m; }; const l = all.map((n) => { const a = angle(M, n); return { n, a, w: Math.min(3, lit(n)) * 0.5 + (a > 0.95 ? 1.6 : view ? 1.4 : 0) + M.roll(0, 1.2) - (turn !== null ? Math.abs(a - turn) * 2 : 0) }; }).sort((x, y) => y.w - x.w);
  let tries = 0; for (const { n, a } of l) { if (++tries > 26) break; if (tries % 3 === 0) yield 0.02; if (!seenBy(M, n)) continue; if (view < 0 && a < 0.95) continue; const way = retreat(M, n, { max, memo, ok }); if (way) return { n, way, a }; } return null; void P;
}
// a way that it goes along and back: from 0 (in hiding) to len
export class Crawl {
  constructor(M, way) { this.M = M; this.way = way; this.cum = [0]; for (let i = 1; i < way.length; i++) this.cum.push(this.cum[i - 1] + dist(way[i], way[i - 1])); this.s = this.goal = 0; this.v = 0; this.F = M.flesh?.laid === way ? M.flesh : null; this.q = { x: 0, y: 0, z: 0 }; }
  get len() { return this.cum.at(-1); }
  to(s, v) { this.goal = Math.max(0, Math.min(this.len, s)); this.v = v; this.F?.to(this.goal / this.len, v); return this; }
  hold() { return this.to(this.s, 0); }
  // true when it is there
  step(dt) { if (this.F) { this.s = this.F.k * this.len; return Math.abs(this.goal - this.s) < 0.12 || this.F.stuck > 2.5; } const d = this.goal - this.s, m = Math.min(Math.abs(d), this.v * dt); this.s += Math.sign(d) * m; return Math.abs(d) - m < 0.02; }
  add(nodes) { for (const n of nodes) { this.cum.push(this.cum.at(-1) + dist(n, this.way.at(-1))); this.way.push(n); } this.F?.grow(nodes); }
  get p() { let i = 1; while (i < this.way.length - 1 && this.cum[i] < this.s) i++; const a = this.way[i - 1], b = this.way[i] ?? a, u = Math.max(0, Math.min(1, (this.s - this.cum[i - 1]) / Math.max(0.01, (this.cum[i] ?? 0) - this.cum[i - 1]))); this.q.x = a.x + (b.x - a.x) * u; this.q.y = a.y + (b.y - a.y) * u - 0.3; this.q.z = a.z + (b.z - a.z) * u; return this.q; }
}
// stands somewhere in a shape, for as long as the body is not on a way
export class Stay { constructor(p) { this.p = { x: p.x, y: p.y, z: p.z }; } step() { return true; } }
// free floor at this distance from him, out of his sight's middle, with nothing in the way between them
export function floorSpot(M, { near = 1.9, far = 4.2, from = 1.25, to = 3.2 } = {}) {
  const P = M.P.pos, W = M.G.world, c = M.X.cell, R = c.room, l = []; for (const k of R.cells) for (let x = k.x0 + 0.45; x < k.x1 - 0.4; x += 0.5) for (let z = k.z0 + 0.45; z < k.z1 - 0.4; z += 0.5) { const d = Math.hypot(x - P.x, z - P.z); if (d < near || d > far || Math.abs(k.y - P.y) > 0.2) continue; const a = angle(M, { x, y: M.P.eyePos.y, z }); if (a >= from && a <= to) l.push({ x, y: k.y, z, cell: k }); }
  const g = l.filter((n) => clear(M, n.x, n.y, n.z, 0.34) && !W.rayBlocked({ x: P.x, y: P.y + 1.1, z: P.z }, { x: n.x, y: n.y + 1.1, z: n.z }) && !W.rayBlocked(M.P.eyePos, { x: n.x, y: n.y + 1.7, z: n.z })); return g.length ? M.pick(g) : null;
}
export function clear(M, x, y, z, r, top = 2.1) { for (const c of M.G.world.cols) if (c.enabled && c.solid && x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r && c.maxY > y + 0.12 && c.minY < y + top) return false; return true; }
export const height = (n) => topAt(n.cell, n.x, n.z) - n.cell.y;
export { find };
