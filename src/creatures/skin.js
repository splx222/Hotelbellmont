// What a creature can touch, put together a little in every frame: the rooms round it, cut into pieces of a few thousand triangles,
// each with its own tree (surface.js). It answers like one Surface, so nobody who holds on to it knows the difference.
import * as THREE from 'three';
import { Surface } from './surface.js';
import { solidsOf } from './shape.js';

const PIECE = 3600, _p = new THREE.Vector3(), _n = new THREE.Vector3(), _r = new THREE.Ray(), _h = new THREE.Vector3();
export class Skin {
  constructor() { this.parts = []; this.key = ''; this.gen = null; }
  // these rooms, please; the old ones stay until the new ones are done
  want(H, rooms) { const key = rooms.map((R) => R.id).sort().join(); if (key === this.key) return this; this.key = key; this.next = []; this.gen = this.build(H, rooms); return this; }
  *build(H, rooms) { let small = [], n = 0; const count = (m) => (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3; for (const m of solidsOf(H, rooms)) { const c = count(m); if (c > PIECE) { for (let i = 0; i < c; i += PIECE) { this.next.push(new Surface([m], i, i + PIECE)); yield; } continue; } small.push(m); n += c; if (n > PIECE) { this.next.push(new Surface(small)); small = []; n = 0; yield; } } if (small.length) this.next.push(new Surface(small)); }
  // a few milliseconds of it
  step(ms = 5) { if (!this.gen) return; const t = performance.now(); while (performance.now() - t < ms) if (this.gen.next().done) { for (const p of this.parts) p.dispose(); this.parts = this.next.filter((p) => p.count); this.gen = this.next = null; return; } }
  get ready() { return !this.gen && this.parts.length > 0; }
  now() { while (this.gen) this.step(50); return this; }
  ray(o, d, far, p, n) { let best = null; _r.origin.copy(o); _r.direction.copy(d); for (const s of this.parts) { const q = _r.intersectBox(s.box, _h); if (!q || (!s.box.containsPoint(o) && q.distanceTo(o) > (best ?? far))) continue; const l = s.ray(o, d, best ?? far, _p, n ? _n : null); if (l !== null && (best === null || l < best)) { best = l; p?.copy(_p); n?.copy(_n); } } return best; }
  blocked(a, b, skin) { for (const s of this.parts) if (s.blocked(a, b, skin)) return true; return false; }
  near(q, far, p) { let best = null; for (const s of this.parts) { if (s.box.distanceToPoint(q) > (best ?? far)) continue; const d = s.near(q, best ?? far, _p); if (d !== null && (best === null || d < best)) { best = d; p?.copy(_p); } } return best; }
  dispose() { for (const p of [...this.parts, ...(this.next ?? [])]) p.dispose(); this.parts = []; this.gen = this.next = null; this.key = ''; }
}
