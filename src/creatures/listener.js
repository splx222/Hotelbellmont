// The Listener (D5): 70 cm when it crouches, no eyes, ears as long as its forearm. Each ear turns by itself, towards a sound, a moment
// before the rest of it does. It crawls with the same live limbs as the Guest. When it moves, and why, is phase 7C.
import * as THREE from 'three';
import { Body } from './body.js';
import { Crawler } from './crawler.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), D = Math.PI / 180, X = V(1, 0, 0), UP = V(0, 1, 0), a1 = V(), a2 = V(), a3 = V(), q1 = Q(), q2 = Q(), ONE = Q();
export const LISTENER = {
  spine: Array.from({ length: 7 }, (_, i) => `s${i + 1}`), neck: ['n1', 'head'], share: [0.45, 1], twist: 115, turn: 3.5, skull: [[[0, 0.08, 0.0], 0.078], [[0, 0.05, 0.06], 0.045]], girdle: 0.02,
  home: { arm: { s: [0.17, 0.3, 0.2], u: [0.19, 0.12, 0.25] }, leg: { s: [-0.04, -0.3, -0.1], u: [0.22, 0.13, 0.28] } },
  stride: [0.3, 0.12], lead: [0.06, 0.16], swing: [0.13, 0.2], lift: 0.06, pause: 0.5, apart: 0.08, probe: 0.5, brake: 1, front: 0.3, back: 0.2, elbow: 0.016,
  pole: { arm: { open: [0.9, -0.2, -0.75], tight: [1, 0, -0.2], flat: [1, -0.3, -0.2] }, leg: { open: [0.7, 0.45, -0.6], tight: [1, 0, -0.2], flat: [1, 0.3, -0.2] } },
  hand: { flat: [0, 3, 8], arch: [16, 6, 42] }, blots: [['s2', 0.34, 0.34], ['s6', 0.34, 0.34]],
};
export const CRAWL = 0.7, RIDE = 0.235; // m/s; how high its back is over the floor
const pose = (at) => { const q = Q().setFromAxisAngle(UP, at.yaw ?? 0), p = (x, y, z) => V(x, y, z).applyQuaternion(q).add(at.p), d = (x, y, z) => V(x, y, z).applyQuaternion(q).normalize(); return { p, d, line: (l) => l.map(([a, b]) => ({ p: p(...a), b: d(...b) })), floor: (x, z, fx = 0, fz = 1, k = 0.8) => ({ p: p(x, 0, z), n: d(0, 1, 0), f: d(fx, 0, fz), k }), free: (x, y, z, f, n) => ({ free: p(x, y, z), f: d(...f), n: d(...n), k: 0.3, rate: 14 }) }; };
export const SHAPES = {
  // motionless in a corner; only the ears move
  listen(at) { const L = pose(at); return { spine: L.line([[[0, 0.2, -0.13], [0, 0, 1]], [[0.01, 0.31, -0.18], [0, -0.1, 1]], [[0, 0.42, -0.13], [0, -0.6, 1]], [[0, 0.475, -0.01], [0, -1, 0.5]]]), grips: { AL: L.floor(0.13, 0.15, 0.25), AR: L.floor(-0.1, 0.19, -0.15), LL: L.floor(0.15, 0.02, 0.5), LR: L.floor(-0.16, -0.01, -0.5) }, poles: { AL: L.d(1, 0.2, -0.5), AR: L.d(-1, 0.2, -0.5), LL: L.d(0.8, 0.8, 0.5), LR: L.d(-0.8, 0.8, 0.5) }, low: true }; },
  // it has sat down near somebody and breathes like a person
  sit(at) { const L = pose(at); return { spine: L.line([[[0, 0.1, -0.11], [0, 0, 1]], [[0, 0.21, -0.145], [0, 0, 1]], [[0, 0.33, -0.12], [0, -0.2, 1]], [[0, 0.45, -0.04], [0, -0.6, 1]]]), grips: { AL: L.free(0.15, 0.24, 0.17, [0.05, -1, 0.35], [0.5, 0.3, 1]), AR: L.free(-0.13, 0.22, 0.2, [-0.05, -1, 0.3], [-0.5, 0.3, 1]), LL: L.floor(0.13, 0.17, 0.35), LR: L.floor(-0.14, 0.15, -0.35) }, poles: { AL: L.d(1, 0, -0.3), AR: L.d(-1, 0, -0.3), LL: L.d(0.5, 1, 0.5), LR: L.d(-0.5, 1, 0.5) }, low: true, breath: 1 }; },
  // the moment before a leap
  coil(at) { const L = pose(at); return { spine: L.line([[[0, 0.15, -0.2], [0, -0.3, 1]], [[0, 0.24, -0.16], [0, -0.7, 0.8]], [[0, 0.27, -0.04], [0, -1, 0.2]], [[0, 0.24, 0.08], [0, -1, 0]]]), grips: { AL: L.floor(0.16, 0.2, 0.3), AR: L.floor(-0.16, 0.2, -0.3), LL: L.floor(0.17, -0.12, 0.4), LR: L.floor(-0.17, -0.12, -0.4) }, poles: { AL: L.d(1, 0.4, -0.4), AR: L.d(-1, 0.4, -0.4), LL: L.d(0.8, 0.9, 0.3), LR: L.d(-0.8, 0.9, 0.3) } }; },
  // stretched out in the air
  leap(at) { const L = pose(at); return { spine: L.line([[[0, -0.03, -0.19], [0, -1, 0]], [[0, 0.01, -0.05], [0, -1, 0]], [[0, 0.02, 0.08], [0, -1, 0]], [[0, 0, 0.2], [0, -1, 0.1]]]), grips: { AL: L.free(0.13, 0.05, 0.6, [0, 0.15, 1], [0, 1, 0]), AR: L.free(-0.15, 0.0, 0.56, [0, 0.1, 1], [0, 1, 0]), LL: L.free(0.1, -0.05, -0.68, [0, 0, -1], [0, -1, 0]), LR: L.free(-0.12, -0.09, -0.62, [0, -0.1, -1], [0, -1, 0]) }, poles: { AL: L.d(1, 0, 0), AR: L.d(-1, 0, 0), LL: L.d(1, 0.4, 0), LR: L.d(-1, 0.4, 0) } }; },
};
export class Listener extends Body {
  constructor(surface, o = {}) { super('listener', { shine: 0.35, ...o }); this.surface = surface; this.wind = 0; this.rate = 0.23; this.sound = null; this.jump = null; }
  made() {
    const c = (this.c = new Crawler(this.root, LISTENER, this.surface)); c.own = new Set(['jaw', 'ribs', 'earL0', 'earL1', 'earR0', 'earR1']); c.extra = () => this.extra(); this.at0 = Object.fromEntries([...c.own].map((n) => [n, c.b[n].position.clone()]));
    const E = this.root.userData.ears; this.ears = ['L', 'R'].map((k, i) => ({ k, dir: V(...E[k].dir), face: V(...E[k].face), q: Q(), to: Q(), was: Q(), wait: 0, flick: 0, s: i ? -1 : 1 }));
  }
  // a sound, at a point: the nearer ear is there first
  hear(p) { this.sound = p.clone(); this.kept = 6; for (const e of this.ears ?? []) e.wait = Math.random() * 0.12 + (e.s > 0 ? 0 : 0.08); }
  extra() {
    const c = this.c, b = c.b, P = this.at0, dt = Math.min(0.05, c.time - (this.last ?? c.time)); this.last = c.time; const deep = c.pose?.breath ? 1.9 : 1; this.wind += dt * this.rate * Math.PI * 2; const w = Math.sin(this.wind) * 0.5 + 0.5, w2 = w * w * (3 - 2 * w); b.ribs.scale.set(1 + 0.035 * w2 * deep, 1 + 0.01 * w2, 1 + 0.055 * w2 * deep); const o = c.open + (c.pose?.breath ? 0.16 * w2 : 0); b.jaw.quaternion.setFromAxisAngle(X, (o * 30 - 2.5) * D); b.jaw.position.copy(P.jaw);
    if ((this.kept = (this.kept ?? 0) - dt) < 0) this.sound = null; const inv = q1.copy(c.Q.head).invert();
    for (const e of this.ears) { // the hollow of the ear turned to the sound, as far as an ear goes; without one it searches
      e.wait -= dt; if (e.wait <= 0) { if (this.sound) { a1.subVectors(this.sound, c.P.head).normalize().applyQuaternion(inv); a2.copy(a1).addScaledVector(e.dir, -a1.dot(e.dir) * 0.6); q2.setFromUnitVectors(e.face, a2.normalize()); e.wait = 0.15; } else { const y = (Math.random() - 0.4) * 1.5 * e.s, x = (Math.random() - 0.5) * 0.7; q2.setFromEuler(new THREE.Euler(x, y, (Math.random() - 0.5) * 0.35)); e.wait = 0.5 + Math.random() * 2.6; } const an = 2 * Math.acos(Math.min(1, Math.abs(q2.w))), lim = 62 * D; e.to.identity().slerp(q2, an > lim ? lim / an : 1); if (Math.random() < 0.2) e.flick = 1; }
      e.flick = Math.max(0, e.flick - dt * 5); e.was.copy(e.q); e.q.slerp(e.to, 1 - Math.exp(-dt * (this.sound ? 16 : 7))); const E0 = b['ear' + e.k + '0'], E1 = b['ear' + e.k + '1']; E0.quaternion.copy(e.q).multiply(q2.setFromAxisAngle(e.face, 0.2 * Math.sin(e.flick * 9) * e.flick)); q2.copy(e.to).multiply(a4.copy(e.q).invert()); E1.quaternion.slerpQuaternions(ONE, q2, -0.3); // the thin tip comes after
    }
  }
  // it throws itself from where it is to p, and lands crouched. Nothing else happens here
  lunge(p, done) { const c = this.c, from = c.P.s3.clone(); from.y = this.floor ?? c.P.LL4.y; const yaw = Math.atan2(p.x - from.x, p.z - from.z); c.take(SHAPES.coil({ p: V(from.x, this.floor, from.z), yaw }), 0.22); this.jump = { t: -0.3, T: 0.34 + from.distanceTo(p) * 0.075, a: V(from.x, this.floor, from.z), z: p.clone(), yaw, done, h: 0.5 + from.distanceTo(p) * 0.1 }; c.openTo = 1; }
  fly(dt) {
    const J = this.jump, c = this.c; if (!J) return; const was = J.t; J.t += dt; if (J.t < 0) return; const u = Math.min(1, J.t / J.T), at = { p: a3.lerpVectors(J.a, J.z, u).clone(), yaw: J.yaw }; at.p.y += 0.24 + (4 * u * (1 - u)) * J.h;
    if (was < 0) { c.take(SHAPES.leap(at), 0.13); c.openTo = 1; } else if (u < 0.86) { const n = SHAPES.leap(at), P = c.pose; P.line = null; const lean = (0.5 - u) * 1.5; n.spine.forEach((k, i) => { P.spine[i].p.copy(k.p); P.spine[i].p.y += (i / 3 - 0.5) * 0.4 * Math.sin(lean); }); for (const k in n.grips) P.grips[k].free.copy(n.grips[k].free); }
    if (u >= 0.86 && !J.down) { J.down = true; c.take(SHAPES.listen({ p: J.z.clone(), yaw: J.yaw + 0.5 }), 0.2); } if (u >= 1) { this.jump = null; c.openTo = 0; J.done?.(); }
  }
  get p() { return this.c.P.s4; }
  update(dt) { if (!this.c?.track && !this.c?.pose) return; this.fly(dt); this.c.update(dt); }
}
const a4 = Q(); 