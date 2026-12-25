// The Guest's roads (D3.3), from the same rooms as everything else: ceilings, high on the walls, floors, vents and shafts,
// the gap over every door. Nothing walks here yet; phase 7 does. Now it proves that every ceiling can be reached.
import { H2, EDGES, edgeOf, floorAt } from './layout.js';
import { topAt } from './build.js';
import { DROP } from './ceilings.js';
export const COST = { ceiling: 1, pipe: 0.8, vent: 0.8, wall: 1.3, floor: 3 };
const even = (lo, hi, step) => { const n = Math.max(1, Math.round((hi - lo) / step)); return Array.from({ length: n + 1 }, (_, i) => lo + ((hi - lo) * i) / n); };

export class Routes {
  constructor(layout, areas = [...layout.areas.keys()]) {
    this.nodes = []; this.edges = []; const cells = areas.flatMap((a) => layout.areas.get(a).cells), of = new Map(), shaft = new Map(), vents = new Map(); this.of = of;
    for (const c of cells) {
      const R = c.room, k = { ceil: [], wall: [], floor: [], well: [] }; of.set(c, k); if (R.ceil === 'sky') continue;
      const well = R.kind === 'well' || R.kind === 'stair'; if (R.kind === 'shaft') continue; // the lifts' shafts are left alone
      const x0 = c.x0 + H2 + 0.2, x1 = c.x1 - H2 - 0.2, z0 = c.z0 + H2 + 0.2, z1 = c.z1 - H2 - 0.2, mx = (c.x0 + c.x1) / 2, mz = (c.z0 + c.z1) / 2;
      if (well) { const id = R.id.split('/')[1]; for (const y of even(c.y + 0.4, topAt(c, mx, mz) - 0.4, 1)) k.well.push(this.node(mx, y, R.kind === 'stair' ? c.z1 - 0.4 : mz, 'wall', c, [0, 0, -1])); for (let i = 1; i < k.well.length; i++) this.join(k.well[i - 1], k.well[i], 'wall'); shaft.set(id, [...(shaft.get(id) ?? []), k.well]); if (R.kind === 'well') continue; }
      const step = c.h > 12 ? 3 : 1, grid = (st, kind, list, yAt, n) => { const xs = x1 > x0 ? even(x0, x1, st) : [mx], zs = z1 > z0 ? even(z0, z1, st) : [mz], g = xs.map((x) => zs.map((z) => { const q = this.node(x, yAt(x, z), z, kind, c, n); list.push(q); return q; })); g.forEach((row, i) => row.forEach((q, j) => { if (i) this.join(g[i - 1][j], q, kind); if (j) this.join(row[j - 1], q, kind); if (i && j) this.join(g[i - 1][j - 1], q, kind); })); return g; };
      if (R.kind !== 'stair') grid(step, R.ceil === 'pipes' ? 'pipe' : 'ceiling', k.ceil, (x, z) => topAt(c, x, z) - (DROP[R.ceil] ?? 0) * 0.5, [0, -1, 0]);
      if (R.kind !== 'stair') grid(c.h > 12 ? 4 : 1.5, 'floor', k.floor, (x, z) => floorAt(c, x, z), [0, 1, 0]);
      if (R.kind !== 'stair') for (const e of EDGES) { const g = edgeOf(c, e), us = even(g.lo + 0.4, g.hi - 0.4, step), hi = us.map((u) => { const [x, z] = g.along === 'x' ? [u, g.fixed] : [g.fixed, u], y = topAt(c, x, z); if (c.holes[e].some((h) => u > h.lo - 0.05 && u < h.hi + 0.05 && h.Y1 > y - 0.75)) return null; const q = this.node(g.along === 'x' ? u : g.fixed + g.dir * H2, y - 0.5, g.along === 'x' ? g.fixed + g.dir * H2 : u, 'wall', c, g.along === 'x' ? [0, 0, g.dir] : [g.dir, 0, 0]); k.wall.push(q); return q; }); hi.forEach((q, i) => { if (!q) return; if (hi[i - 1]) this.join(hi[i - 1], q, 'wall'); const a = this.near(k.ceil, q); if (a) this.join(a, q, 'wall'); const b = this.near(k.floor, q); if (b) this.join(b, q, 'wall'); }); }
    }
    for (const list of shaft.values()) { list.sort((a, b) => a[0].y - b[0].y); for (let i = 1; i < list.length; i++) if (list[i][0].y - list[i - 1].at(-1).y < 3) this.join(list[i - 1].at(-1), list[i][0], 'wall'); }
    const best = (c, p) => { const k = of.get(c); return this.near([...k.ceil, ...k.wall, ...k.well], p); };
    for (const c of cells) for (const L of c.ways) { if (L.A !== c || L.kind === 'lift' || L.kind === 'dummy' || L.kind === 'window') continue; const o = L.B; if (!o || !of.has(o) || !of.has(c) || c.room.ceil === 'sky' || o.room.ceil === 'sky') continue; if (c.room.kind === 'shaft' || o.room.kind === 'shaft') continue; const y = L.kind === 'hatch' ? (L.Y0 + L.Y1) / 2 : L.Y1 - 0.12, q = this.node(L.along === 'x' ? L.at : L.fixed, y, L.along === 'x' ? L.fixed : L.at, L.kind === 'door' ? 'gap' : 'way', c, [0, -1, 0]); q.link = L; for (const s of [c, o]) { const b = best(s, q); if (b) this.join(b, q, L.kind === 'door' ? 'gap' : 'ceiling', L.kind === 'door' ? 0.8 : 0); } }
    for (const a of areas) { const V = []; for (const R of layout.areas.get(a).rooms) for (const [x, z] of R.vents ?? []) { const c = R.cells.find((k) => x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1); if (!c) continue; const v = this.node(x, topAt(c, x, z) + 0.3, z, 'vent', c, [0, 1, 0]); v.grille = true; const b = best(c, v); if (b) this.join(b, v, 'vent', 0.8); V.push(v); }
      const inTree = V.slice(0, 1), rest = V.slice(1); while (rest.length) { let m = null; for (const p of inTree) for (const q of rest) { const d = this.dist(p, q); if (!m || d < m.d) m = { p, q, d }; } this.join(m.p, m.q, 'vent'); inTree.push(m.q); rest.splice(rest.indexOf(m.q), 1); } }
  }
  node(x, y, z, kind, cell, n) { const q = { i: this.nodes.length, x, y, z, kind, cell, n, to: [] }; this.nodes.push(q); return q; }
  dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
  near(list, p) { let b = null, m = 1e9; for (const q of list) { const d = this.dist(p, q); if (d < m) { m = d; b = q; } } return b; }
  join(a, b, kind, extra = 0) { const cost = this.dist(a, b) * (COST[kind] ?? 1) + extra; a.to.push([b, cost]); b.to.push([a, cost]); }
  // everything that can be reached from one node
  from(a) { const seen = new Set([a]), todo = [a]; while (todo.length) for (const [b] of todo.pop().to) if (!seen.has(b)) { seen.add(b); todo.push(b); } return seen; }
}
