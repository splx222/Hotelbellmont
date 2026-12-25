// Walls, floors and ramps the player touches. The maths is copied from The Third Voice (src/world/world.js), cut free from its areas.
// A box: { minX, maxX, minY, maxY, minZ, maxZ, solid, view, enabled }. A floor: { minX, maxX, minZ, maxZ, y, surface }.
// A ramp: a floor with { axis: 'x' | 'z', y0, y1 } instead of y.
function segBox(a, b, c) {
  let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  const t = (p, d, mn, mx) => {
    if (Math.abs(d) < 1e-9) return p >= mn && p <= mx;
    let u = (mn - p) / d, v = (mx - p) / d; if (u > v) { const w = u; u = v; v = w; }
    if (u > t0) t0 = u; if (v < t1) t1 = v; return t0 <= t1;
  };
  return t(a.x, dx, c.minX, c.maxX) && t(a.z, dz, c.minZ, c.maxZ) && t(a.y, dy, c.minY, c.maxY);
}

export class Collision {
  constructor() { this.clear(); }
  clear() { this.cols = []; this.floors = []; this.ramps = []; this.lastFloor = null; this.sets = new Map(); this.own = { cols: [], floors: [], ramps: [] }; }
  // named groups ({ cols, floors, ramps }): one per floor of the hotel, taken in and out as a whole
  use(name, set) { this.sets.set(name, set); this.join(); }
  drop(name) { if (this.sets.delete(name)) this.join(); }
  join() { const all = [this.own, ...this.sets.values()]; for (const k of ['cols', 'floors', 'ramps']) this[k] = all.flatMap((s) => s[k]); }
  box(minX, minY, minZ, maxX, maxY, maxZ, o = {}) { const c = { minX, minY, minZ, maxX, maxY, maxZ, solid: true, view: true, enabled: true, ...o }; this.cols.push(c); this.own.cols.push(c); return c; }
  floor(minX, minZ, maxX, maxZ, y = 0, surface = 'concrete') { const f = { minX, minZ, maxX, maxZ, y, surface }; this.floors.push(f); this.own.floors.push(f); return f; }
  ramp(minX, minZ, maxX, maxZ, y0, y1, axis, surface = 'concrete') { const r = { minX, minZ, maxX, maxZ, y0, y1, axis, surface }; this.ramps.push(r); this.own.ramps.push(r); return r; }

  // push a standing cylinder (feet p, radius r, height h) out of every wall; anything lower than 0.38 m is stepped over
  resolve(p, r, h) {
    for (let pass = 0; pass < 2; pass++) for (const c of this.cols) {
      if (!c.solid || !c.enabled) continue;
      if (c.maxY < p.y + 0.38 || c.minY > p.y + h) continue;
      if (p.x < c.minX - r || p.x > c.maxX + r || p.z < c.minZ - r || p.z > c.maxZ + r) continue;
      const cx = Math.max(c.minX, Math.min(p.x, c.maxX)), cz = Math.max(c.minZ, Math.min(p.z, c.maxZ));
      const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), pu = r - d; p.x += (dx / d) * pu; p.z += (dz / d) * pu; }
      else { // centre inside box: push out along the shallowest axis
        const l = p.x - c.minX, rr = c.maxX - p.x, u = p.z - c.minZ, dn = c.maxZ - p.z, m = Math.min(l, rr, u, dn);
        if (m === l) p.x = c.minX - r; else if (m === rr) p.x = c.maxX + r; else if (m === u) p.z = c.minZ - r; else p.z = c.maxZ + r;
      }
    }
  }
  groundAt(x, z, y) {
    let best = null, bf = null; const lim = y + 0.75;
    for (const f of this.floors) {
      if (x < f.minX || x > f.maxX || z < f.minZ || z > f.maxZ) continue;
      if (f.y <= lim && (best === null || f.y >= best)) { best = f.y; bf = f; }
    }
    for (const r of this.ramps) {
      if (x < r.minX || x > r.maxX || z < r.minZ || z > r.maxZ) continue;
      const t = r.axis === 'z' ? (z - r.minZ) / (r.maxZ - r.minZ) : (x - r.minX) / (r.maxX - r.minX);
      const ry = r.y0 + (r.y1 - r.y0) * Math.max(0, Math.min(1, t));
      if (ry <= lim + 0.6 && (best === null || ry >= best - 0.05)) { best = ry; bf = r; }
    }
    this.lastFloor = bf; return best;
  }
  surfaceAt() { return this.lastFloor ? this.lastFloor.surface : 'concrete'; }
  rayBlocked(a, b, but = null) { for (const c of this.cols) if (c.enabled && c.view && segBox(a, b, c) && !but?.includes(c)) return true; return false; }
}
