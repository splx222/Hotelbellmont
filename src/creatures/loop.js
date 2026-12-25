// The round the Guest makes in its test room, for ever: floor, wall, pipes, the gap over the door, tiles, the vent, beams, wall, floor.
import { Routes } from '../world/routes.js';
import { Track } from './track.js';
import { find, points } from './roads.js';
import { LAB } from '../world/lab.js';

const Y = LAB.y;
export class Loop {
  constructor(c, layout) {
    this.c = c; this.speed = 0.6; this.laps = -1; this.i = 0; const R = (this.R = new Routes(layout, ['flab'])); const near = (kind, room, x, y, z) => { let b = null, m = 1e9; for (const n of R.nodes) if (kind.includes(n.kind) && (!room || n.cell.room.id === 'flab/' + room)) { const d = Math.hypot(n.x - x, n.y - Y - y, n.z - z); if (d < m) { m = d; b = n; } } return b; };
    for (const x of [-4.4, -5, -5.6]) { const a = near(['floor'], 'a', x, 0, 6.2), b = near(['floor'], 'b', x, 0, 6.8); R.join(a, b, 'ceiling'); } // under the open arch one may simply walk
    const gap = R.nodes.find((n) => n.kind === 'gap' && [n.link.A.room.id, n.link.B.room.id].includes('flab/a') && n.link.kind === 'door'), V = (x) => R.nodes.find((n) => n.kind === 'vent' && Math.abs(n.x - x) < 0.1);
    this.stops = [near(['floor'], 'a', -3.6, 0, 2.2), near(['wall'], 'a', -3.6, 2, 0.1), near(['pipe', 'ceiling'], 'a', -2.6, 2.4, 1.4), near(['pipe', 'ceiling'], 'a', -1, 2.4, 3.2), gap, near(['ceiling'], 'hall', 1, 2.6, 5), V(1), V(-3.5), near(['ceiling'], 'b', -3.6, 2.6, 11), near(['wall'], 'b', -5.4, 2, 12.9), near(['floor'], 'b', -4.2, 0, 11.2), near(['floor'], 'b', -5, 0, 8), near(['floor'], 'a', -5, 0, 5)];
  }
  start() { const a = this.stops[0], t = new Track(this.c.S); this.at = a; t.grow([{ p: { clone: () => new V3(a.x + 1.5, a.y, a.z + 0.4) }, n: new V3(0, 1, 0), ride: 0.4 }, ...points([a])]); this.i = 1; this.c.track = t; this.c.s = -9; for (let k = 0; k < 3; k++) this.next(); this.c.s = 0; this.c.put(t, t.from + 1.05); }
  // always three stops ahead, so that it never has to wait for the way
  more() { while (this.c.track.to - this.c.s < 5) this.next(); }
  next() { const b = this.stops[this.i], w = find(this.at, b); if (!w) throw new Error('no way to stop ' + this.i); const p = points(w).slice(w[0].kind === 'gap' ? 5 : 1); if (p.length) this.c.track.grow(p, 1, Math.max(0, Math.min(2.4, this.c.track.to - this.c.s - 1.3))); (this.marks ??= []).push([this.c.track.to - 0.3, this.i]); this.at = b; this.i = (this.i + 1) % this.stops.length; }
  update() { const c = this.c; if (!c.track) return; this.more(); c.track.trim(c.s - 3.5, 1e9); while (this.marks[0] && c.s > this.marks[0][0]) { if (this.marks.shift()[1] === 0) this.laps++; } c.want = this.speed; }
  where() { if (!this.c.track) return 'pose'; const c = this.c, f = c.track.at(c.s - 0.45, F), w = c.P.s8; return w.y > Y + LAB.h + 0.02 ? 'vent' : f.tight > 0.4 ? (Math.abs(w.x) < 0.7 && Math.abs(w.z - LAB.door.z) < 0.7 ? 'gap' : 'hole') : f.b.y > 0.7 ? (w.x > 0 ? 'tiles' : w.z < 6.5 ? 'pipes' : 'beams') : f.b.y < -0.7 ? 'floor' : 'wall'; }
}
import * as THREE from 'three';
const V3 = THREE.Vector3, F = { p: new V3(), t: new V3(), b: new V3(), l: new V3() };
