// ?scene=mother: the pool of the test rooms (phase 6C). In the water one sees where she really is; looking up, one sees somebody else, a
// few metres away. 1 to 5: her shapes.
import * as THREE from 'three';
import { LAB } from '../world/lab.js';
import { SHOWN, REAL } from '../world/reflect.js';
import { Mother } from './mother.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = LAB.y - 0.45, LIST = [['stand', 'стоит'], ['cradle', 'качает кого-то'], ['reach', 'тянется'], ['turn', 'поворачивает голову'], ['sink', 'уходит под воду']];
export class MotherLab {
  constructor(G) { this.G = G; const H = (this.H = G.hotel); this.true = new Mother({ layer: SHOWN }); this.figure = new Mother({ layer: REAL }); this.both = [this.true, this.figure]; this.true.put(V(7.2, F, 10.2), -Math.PI / 2); this.figure.put(V(9.6, F, 13.6), -2); for (const m of this.both) H.root.add(m.group); this.c = { P: { get s8() { return V(9.6, F + 1.5, 13.6); } } }; this.eye = V(); Promise.all(this.both.map((m) => m.ready)).then(() => { this.on = true; this.pose(0); for (const m of this.both) this.light(m, 1); }); this.way = [V(7.2, F, 10.2), V(6.2, F, 12.4), V(8.4, F, 11.4), V(8.6, F, 8.4)]; this.i = 0; }
  isReady() { return !!this.on; }
  pose(i) { const [id, name] = LIST[i]; for (const m of this.both) { m.sink(id === 'sink'); if (id !== 'sink') m.pose = id; } this.G.me?.say?.(`Мать ${name}. Настоящая видна только в воде. 1–5: позы`, 5); }
  light(m, dt) { const p = m.p, q = this.H.layout.rooms.get('flab/pool'); if (q.light) m.shine(q.light, p, dt); }
  update(dt) {
    if (!this.on) return; const I = this.G.input, P = this.G.player; for (let i = 0; i < 5; i++) if (I?.pressed?.('Digit' + (i + 1))) this.pose(i); if (P) this.eye.set(P.pos.x, 0, P.pos.z); this.figure.facing = this.eye; if (!this.true.goal && !this.true.deep) { this.i = (this.i + 1) % this.way.length; this.true.go(this.way[this.i]); }
    const R = this.H.layout.rooms.get('flab/pool'), on = this.H.all || !this.H.seen || this.H.seen.has(R); for (const m of this.both) { m.update(dt); this.light(m, dt); m.group.visible = on && m.depth < 0.97; }
  }
  dispose() { for (const m of this.both) m.dispose(); }
}
