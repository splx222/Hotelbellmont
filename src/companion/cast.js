// Everybody of the story who may be met. A scene takes a person by name and moves them; between scenes each stands where the list of
// posts says (story/posts.js), and Sara walks with Daniel (sara.js). Nobody appears or goes while he is looking.
import { Actor } from './actor.js';
import { Sara } from './sara.js';
import { Shape } from '../creatures/shape.js';
import { POSTS } from '../story/posts.js';
import { air } from '../world/materials.js';

// how far round it the lamps fail while it is there, how much, and how far behind it the dark lies (C5)
const GLOOM = { 2: [5.5, 0.62, 1.2], 4: [6.5, 0.78, 1], 5: [5, 0.5], 'E-UP': [7, 0.74, 1.4], 'E-CRAWL': [5, 0.55], stand: [5.5, 0.7, 1.2], block: [5, 0.66, 0.8], down: [4.5, 0.6, 0.8], 412: [6, 0.72, 0.6], '6.7': [12.5, 0.96, 1.5], C: [5, 0.6] };
export class Cast {
  constructor(S) { this.S = S; this.all = new Map(); this.sara = new Sara(this); this.held = new Set(); this.shapes = []; this.wait = 0; this.pall = null; /* a darkness that moves by itself: { x, y, z, r, k } (frights.js) */ }
  get G() { return this.S.G; }
  get(id) { return this.all.get(id) ?? null; }
  // the same person, or a new one; o as for Actor
  take(id, o) { let a = this.all.get(id); if (!a) { a = new Actor(this, id, o); this.all.set(id, a); } this.held.add(id); a.post = null; return a; }
  free(id) { this.held.delete(id); }
  drop(id) { const a = this.all.get(id); if (!a) return; a.dispose(); this.all.delete(id); this.held.delete(id); }
  canSee(p) { const H = this.G.hotel, c = H?.layout.cellAt(p.x, p.y + 0.1, p.z, [...H.built.keys()]); return !!c && (H.cell?.room === c.room || !!H.seen?.has(c.room)); }
  // the endless corridor has been moved under their feet (hotel.moveZero)
  shift(dx, dz) { for (const a of [...this.all.values(), ...this.shapes]) { if (a.here || a.shown) { a.pos.x += dx; a.pos.z += dz; if (a.at?.x?.set) { a.at.x.x += dx; a.at.z.x += dz; } } for (const p of a.path ?? []) { p.x += dx; p.z += dz; } } for (const p of this.sara.trail) { p.x += dx; p.z += dz; } }
  // does somebody stand there already, or is he going there?
  near(x, z, but, r = 0.75) { const p = this.S.P.pos; if (Math.hypot(p.x - x, p.z - z) < r) return true; for (const a of this.all.values()) if (a !== but && a.here && (Math.hypot(a.pos.x - x, a.pos.z - z) < r || (a.path?.length && Math.hypot(a.path.at(-1).x - x, a.path.at(-1).z - z) < r))) return true; return false; }
  // a bang: whoever is near enough starts
  bang(pos, k = 1, r = 14) { for (const a of this.all.values()) if (a.here && !a.calm && a.rig && !a.rig.calm && a.pos.distanceTo(pos) < r) a.startle(pos, k); }
  // a creature for a scene, made while nobody waits for it (creatures/shape.js)
  shape(kind, rooms, o) { const s = new Shape(this.S, kind, rooms, o); this.shapes.push(s); return s; }
  unshape(s) { if (!s) return; s.dispose(); const i = this.shapes.indexOf(s); if (i >= 0) this.shapes.splice(i, 1); }
  update(dt) {
    for (const a of this.all.values()) a.update(dt); let g = null; for (const s of [...this.shapes]) { s.update(dt); if (s.shown && s.gloom) g = s; } const M = this.S.X?.mind; if (!g && M?.flesh?.shown && M.out && !M.bare) { const h = M.flesh.head; g = this.its ??= { pos: { x: 0, y: 0, z: 0 }, gloom: null }; g.pos.x = h.x; g.pos.y = Math.max(h.y - 1.4, this.S.P.pos.y - 1); g.pos.z = h.z; g.gloom = GLOOM[M.act?.id ?? (this.S.v.chase ? '6.7' : 412)] ?? GLOOM.C; } const q = air.gloom.value, k = air.gloomK, to = g ? g.gloom[1] : 0; if (g) { const p = this.S.P.pos, x = g.pos.x - p.x, z = g.pos.z - p.z, b = (g.gloom[2] ?? 0) / (Math.hypot(x, z) || 1); /* third number: how far behind it the dark lies, so that it stands out against it */ q.set(g.pos.x + x * b, g.pos.y + 1.4, g.pos.z + z * b, g.gloom[0]); } if (this.pall) { q.set(this.pall.x, this.pall.y, this.pall.z, this.pall.r); k.value = this.pall.k > 0 ? 1 + this.pall.k : 0; /* over 1: with a hard edge (materials.js) */ } else k.value = k.value > 1 ? k.value - 1 : Math.abs(to - k.value) < 0.01 ? to : k.value + (to - k.value) * Math.min(1, dt * (g || M?.bare ? 14 : 1.6)); this.sara.update(dt); if ((this.wait -= dt) > 0) return; this.wait = 0.25; const H = this.G.hotel; if (!H) return;
    for (const p of POSTS) { if (this.held.has(p.who)) continue; const a = this.all.get(p.who), on = H.built.has(p.area) && p.when(this.S); if (on && (!a || !a.here)) { if (!H.cell || (this.canSee(p.at) && this.S.t > 1.5)) continue; const n = a ?? new Actor(this, p.who, p); this.all.set(p.who, n); n.post = p; n.rove = p.rove ?? 0; n.pose(p.pose ?? 'stand', 0); n.put(p.at.x, p.at.y, p.at.z, p.at.yaw); p.set?.(n, this.S); } else if (!on && a?.post === p && a.here && !a.seen) { a.away(); a.post = null; } else if (on && a.post === p) p.live?.(a, this.S); }
  }
  clear() { air.gloomK.value = 0; this.pall = null; for (const s of [...this.shapes]) this.unshape(s); for (const a of this.all.values()) a.dispose(); this.all.clear(); this.held.clear(); }
}
