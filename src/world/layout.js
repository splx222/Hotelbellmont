// Turns the rooms and ways of rooms.json into cells with walls, in world coordinates, and answers questions about them:
// which cell is this point in, what is next door. No picture, no player: the tests, the plan and the Guest use it as well.
export const T = 0.2, H2 = T / 2, E = 1e-3;
export const EDGES = ['n', 's', 'w', 'e'], OPP = { n: 's', s: 'n', w: 'e', e: 'w' };
export const TRANSOM = 0.25, BAR = 0.05; // the open gap above every door, and the bar under it

// one side of a cell: the wall runs along `along`, stands at `fixed`, and the room lies in direction `dir` from it
export function edgeOf(c, e) {
  const along = e === 'n' || e === 's' ? 'x' : 'z';
  return { e, along, fixed: e === 'n' ? c.z0 : e === 's' ? c.z1 : e === 'w' ? c.x0 : c.x1, lo: along === 'x' ? c.x0 : c.z0, hi: along === 'x' ? c.x1 : c.z1, dir: e === 'n' || e === 'w' ? 1 : -1 };
}
export function shared(A, B) { // the stretch of wall two cells have in common
  for (const e of EDGES) { const a = edgeOf(A, e), b = edgeOf(B, OPP[e]); if (Math.abs(a.fixed - b.fixed) > E) continue; const lo = Math.max(a.lo, b.lo), hi = Math.min(a.hi, b.hi); if (hi - lo > E) return { e, lo, hi, fixed: a.fixed, along: a.along, dir: a.dir }; }
  return null;
}
// floor height of a cell at a point (cells may slope)
export const floorAt = (c, x, z) => { if (c.y2 == null) return c.y; const t = c.axis === 'z' ? (z - c.z0) / (c.z1 - c.z0) : (x - c.x0) / (c.x1 - c.x0); return c.y + (c.y2 - c.y) * Math.max(0, Math.min(1, t)); };
export const low = (c) => (c.y2 == null ? c.y : Math.min(c.y, c.y2));
export const top = (c) => (c.y2 != null && c.sloped ? Math.max(c.y, c.y2) : c.y) + c.h; // a sloping tunnel's roof slopes too; a cinema's doesn't

export class Layout {
  constructor() { this.areas = new Map(); this.cells = new Map(); this.rooms = new Map(); this.links = new Map(); }
  // rooms and links as in rooms.json; y = height of the floor in the world
  add(area, y, rooms, links) {
    const A = { id: area, y, rooms: [], cells: [], links: [] }; this.areas.set(area, A);
    for (const r of rooms) {
      const R = { ...r, area, cells: [] }; this.rooms.set(r.id, R); A.rooms.push(R);
      r.cells.forEach((k, i) => { const c = { id: `${r.id}#${i}`, room: R, area, i, x0: k.r[0], z0: k.r[1], x1: k.r[2], z1: k.r[3], y: y + k.y, h: k.h, holes: { n: [], s: [], w: [], e: [] }, ways: [] }; if (k.y2 != null) { c.y2 = y + k.y2; c.axis = k.axis; c.sloped = r.ceil === 'rock'; } if (k.edge) c.edge = k.edge; R.cells.push(c); A.cells.push(c); this.cells.set(c.id, c); });
    }
    for (const l of links) A.links.push({ ...l, area, yOff: y });
    return A;
  }
  // after all areas that touch are added: give every opening its place in the walls
  connect(area) {
    for (const l of this.areas.get(area).links) {
      const L = l, a = this.cells.get(l.a), b = l.b ? this.cells.get(l.b) : null; if (!a || (l.b && !b)) throw new Error(`${l.id}: no such cell`);
      L.A = a; L.B = b; this.links.set(l.id, L); a.holes[l.edge].push(L); a.ways.push(L); if (b) { b.holes[OPP[l.edge]].push(L); b.ways.push(L); }
      const g = edgeOf(a, l.edge); L.along = g.along; L.fixed = g.fixed; L.dir = g.dir; L.Y0 = l.yOff + l.y0; L.Y1 = l.yOff + l.y1; L.at = (L.lo + L.hi) / 2;
    }
  }
  remove(area) {
    const A = this.areas.get(area); if (!A) return; this.areas.delete(area);
    for (const l of A.links) { this.links.delete(l.id); for (const c of [l.A, l.B]) if (c) { for (const e of EDGES) c.holes[e] = c.holes[e].filter((q) => q !== l); c.ways = c.ways.filter((q) => q !== l); } }
    for (const r of A.rooms) this.rooms.delete(r.id); for (const c of A.cells) this.cells.delete(c.id);
  }
  cellAt(x, y, z, areas = this.areas.keys()) {
    let best = null; for (const id of areas) { const A = this.areas.get(id); if (!A) continue; for (const c of A.cells) if (x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1 && y >= low(c) - 0.4 && y < top(c) - 0.1 && (!best || Math.abs(y - floorAt(c, x, z)) < Math.abs(y - floorAt(best, x, z)))) best = c; } return best;
  }
  // point on one side of a way, `d` metres from the wall's middle, inside cell c
  beside(L, c, d) { const s = c === L.A ? L.dir : -L.dir, f = L.fixed + s * d; const x = L.along === 'x' ? L.at : f, z = L.along === 'x' ? f : L.at; return { x, z, y: floorAt(c, x, z) }; }
}
export function fromData(data, only = null) {
  const L = new Layout(), list = data.floors.filter((f) => !only || only.includes(f.area)); for (const f of list) L.add(f.area, f.y, data.rooms.filter((r) => r.area === f.area), data.links.filter((l) => l.area === f.area));
  for (const f of list) L.connect(f.area); return L;
}
