// Does anything of the Guest or the Listener jump from one picture to the next? Every bone is followed at 60 pictures a second, on its round and
// from shape to shape; a jolt is a picture in which a bone goes much farther than in the pictures before and after it.
//   node tools/tests/jolts.mjs [watch|follow|danger|poses|listener] [seconds]
import * as THREE from 'three';
import { Crawler } from '../../src/creatures/crawler.js';
import { GUEST, SPEED } from '../../src/creatures/guest.js';
import { POSES } from '../../src/creatures/guestposes.js';
import { Listener, LISTENER, SHAPES } from '../../src/creatures/listener.js';
import { Loop } from '../../src/creatures/loop.js';
import { LAB } from '../../src/world/lab.js';
import { skeleton, lab } from './crawl.mjs';

const V = (x, y, z) => new THREE.Vector3(x, y, z), dt = 1 / 60;
export class Watch {
  constructor(c, names) { this.c = c; this.n = names; this.h = names.map(() => []); this.r = names.map(() => []); this.t = 0; this.tag = []; this.l = []; }
  look(tag) { this.t += dt; this.tag.push(tag); this.n.forEach((n, i) => { this.h[i].push(this.c.P[n].clone()); this.r[i].push(this.c.Q[n].clone()); }); }
  done(name, least = 0.03, turn = 14) {
    const out = [], top = {}; let acc = 0, k = 0; this.n.forEach((n, i) => { const d = this.h[i].map((p, j, a) => (j ? p.distanceTo(a[j - 1]) : 0)), q = this.r[i].map((p, j, a) => (j ? p.angleTo(a[j - 1]) * 57.3 : 0)); for (let j = 2; j < d.length - 2; j++) { const near = Math.max(d[j - 1], d[j + 1]), nq = Math.max(q[j - 1], q[j + 1]); acc += Math.abs(d[j] - d[j - 1]); k++; if (d[j] - near * 1.6 > least) out.push([d[j] - near, 'cm', n, j]); if (q[j] - nq * 1.6 > turn) out.push([(q[j] - nq) / 100, '°', n, j]); } top[n] = Math.max(...d) / dt; });
    out.sort((a, b) => b[0] - a[0]); const first = new Set(out.map((o) => Math.round(o[3] / 4))); console.log(`${name}: ${first.size} jolts in ${this.t.toFixed(0)} s; mean change of speed ${((acc / k / dt) * 100).toFixed(1)} cm/s a picture; ` + out.slice(0, 7).map(([v, u, n, j]) => `${n} ${(v * 100).toFixed(0)}${u}@${(j * dt).toFixed(1)} ${this.tag[j] ?? ''}`).join(' | ')); return first.size;
  }
}
if (process.argv[1]?.endsWith('jolts.mjs')) {
  const what = process.argv[2] ?? 'follow', T = +(process.argv[3] ?? 40), { L, surface } = lab(), limbs = ['AL2', 'AR2', 'LL2', 'LR2', 'AL4', 'AR4', 'LL4', 'LR4'];
  if (what === 'listener') { const B = Object.create(Listener.prototype); B.wind = 0; B.rate = 0.23; B.root = skeleton('listener'); B.surface = surface; B.made(); const c = B.c, W = new Watch(c, ['head', 's1', 's4', 's7', ...limbs]); let n = 0, yaw = 0; const p = V(1, LAB.y, 8); c.take(SHAPES.listen({ p, yaw }), 0); for (let t = 0; t < T; t += dt) { const k = Math.floor(t / 2.2); if (k !== n) { n = k; yaw += k % 3 ? 0.4 : -0.9; c.take(SHAPES[['listen', 'sit', 'coil'][k % 3]]({ p, yaw }), 0.8); } c.update(dt); W.look(['listen', 'sit', 'coil'][n % 3] + '+' + (t - n * 2.2).toFixed(2)); } W.done('listener, shape to shape'); void LISTENER; }
  else { const c = new Crawler(skeleton('guest'), GUEST, surface), W = new Watch(c, ['head', 'n2', 's1', 's4', 's8', 's14', ...limbs]); c.see = V(1, LAB.y + 1.65, 11);
    if (what === 'poses') { const o = (y = LAB.y) => ({ p: V(1, y, 7), yaw: 0, H: LAB.h }), l = ['stand', 'raise', 'stand', 'mouth', 'fours', 'ceiling', 'grab', 'stand']; let n = 0; c.take(POSES.stand(o()), 0); for (let t = 0; t < l.length * 3; t += dt) { const k = Math.floor(t / 3); if (k !== n) { n = k; c.take(POSES[l[k]](o()), 1.3); } c.update(dt); W.look(l[n] + '+' + (t - n * 3).toFixed(2)); } W.done('guest, shape to shape'); }
    else { const loop = new Loop(c, L); loop.speed = SPEED[what]; loop.start(); for (let t = 0; t < T; t += dt) { loop.update(dt); c.update(dt); W.look(loop.where() + ' ' + c.list.map((q) => q.state[0]).join('')); } W.done('guest, ' + what); } }
}
