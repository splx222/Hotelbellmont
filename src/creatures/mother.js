// The Mother (D7): 2.4 m, wet hair in 12 strips over a face nobody can make out. The true one is seen only in the water, the figure
// only by looking straight at it: two of these, each on its own layer. She never walks, she drifts. What she does is phase 7C.
import * as THREE from 'three';
import { Body } from './body.js';
import { Soft, wrap } from '../engine/motion.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), D = Math.PI / 180, a1 = V(), a2 = V(), a3 = V(), q1 = Q(), q2 = Q(), DOWN = V(0, -1, 0);
export const DRIFT = 0.4;
// turns of the bones in degrees: x = forwards or back, y = round, z = to the side. For the left arm; the right one is its mirror
const POSES = {
  stand: { AL1: [-4, 0, -2], AL2: [-9, 0, 0], AL4: [2, 0, 0], head: [7, 0, 0], s3: [4, 0, 0] },
  // as if somebody small lay in her arms
  cradle: { AL1: [-24, 0, 12], AL2: [-82, -52, 0], AL4: [-6, 0, 0], AR1: [-30, 0, -8], AR2: [-64, 44, 0], head: [22, 10, 5], neck: [10, 0, 0], s3: [9, 0, 0], s2: [4, 0, 0] },
  reach: { AL1: [-74, 0, 4], AL2: [-12, -6, 0], AL4: [-10, 0, 0], AR1: [-62, 0, -4], AR2: [-20, 6, 0], head: [2, 0, 0], s3: [10, 0, 0], s2: [8, 0, 0], s1: [5, 0, 0] },
  turn: { AL1: [-4, 0, -3], AL2: [-10, 0, 0], head: [4, 34, 12], neck: [0, 22, 0], s3: [3, 12, 0] },
};
const CURL = { stand: 9, cradle: 26, reach: 4, turn: 10 };
class Chain { // one strip of hair or a fold of the gown: points that want to hang where they were made to, and arrive late
  constructor(M, names, tip, o) { this.b = names.map((n) => M.b[n]); this.par = this.b[0].parent; this.j = [...names.map((n) => M.rest[n]), tip]; this.o = o; this.l = names.map((_, i) => this.j[i].distanceTo(this.j[i + 1])); this.d = names.map((_, i) => V().subVectors(this.j[i + 1], this.j[i]).normalize()); this.p = names.map(() => V()); this.v = names.map(() => V()); this.out = V(this.j[1].x, 0, this.j[1].z); this.side = Math.sign(this.j[2]?.z ?? 1); this.fresh = true; }
  step(M, dt) {
    const root = a3.copy(this.b[0].position).applyQuaternion(this.par.getWorldQuaternion(q1)).add(this.par.getWorldPosition(a1)).clone(); let from = root; const n = this.p.length;
    for (let i = 0; i < n; i++) { const w = this.o.follow ? q2.slerpQuaternions(M.wq, q1, this.o.follow[i]) : M.wq, goal = a1.copy(this.d[i]).applyQuaternion(w).multiplyScalar(this.l[i]).add(from), p = this.p[i], v = this.v[i]; if (this.fresh || p.distanceTo(goal) > 1) { p.copy(goal); v.set(0, 0, 0); }
      v.addScaledVector(a2.subVectors(goal, p), this.o.k * dt); v.multiplyScalar(Math.exp(-this.o.damp * dt)); if (this.o.wave) v.addScaledVector(M.wave(p, i), dt); p.addScaledVector(v, dt);
      if (this.o.hull) { const h = a2.copy(p).sub(M.wp).applyQuaternion(M.iq), y = h.y, r = y > 1.86 ? 0.105 : 0.128, k = Math.hypot(h.x / 0.17, h.z / r); if (y < 2.02 && k < 1) { if (Math.abs(h.x) < 0.165) h.z = this.side * r * Math.sqrt(Math.max(0.05, 1 - (h.x / 0.17) ** 2)); p.copy(h).applyQuaternion(M.wq).add(M.wp); } }
      a2.subVectors(p, from).setLength(this.l[i]); p.copy(from).add(a2); from = p; }
    this.fresh = false; let q = this.par.getWorldQuaternion(q1).clone(), at = root; for (let i = 0; i < n; i++) { a2.subVectors(this.p[i], at).normalize().applyQuaternion(q2.copy(q).invert()); this.b[i].quaternion.setFromUnitVectors(this.d[i], a2); q.multiply(this.b[i].quaternion); at = this.p[i]; }
  }
}
export class Mother extends Body {
  constructor(o = {}) { super('mother', { shine: 0.75, ...o }); this.time = Math.random() * 40; this.pose = 'stand'; this.now = {}; this.via = {}; this.speed = 0; this.vel = V(); this.wp = V(); this.wq = Q(); this.iq = Q(); this.deep = 0; this.depth = 0; this.curl = 9; this.bend = new Soft(0, 1.3); this.fall = new Soft(0, 1.25); }
  made() {
    this.b = {}; this.rest = {}; this.root.updateMatrixWorld(true); this.root.traverse((b) => { if (b.isBone) { this.b[b.name] = b; this.rest[b.name] = b.getWorldPosition(V()); } }); this.chains = []; const tip = (n, up) => V().subVectors(this.rest[n], this.rest[up]).add(this.rest[n]); for (let i = 0; i < 12; i++) { const e = tip(`h${i}2`, `h${i}1`); e.y = 1.28; this.chains.push(new Chain(this, [0, 1, 2].map((j) => `h${i}${j}`), e, { k: 34 - (i % 3) * 5, damp: 2.6, hull: true, wave: true, follow: [0.55, 0.12, 0] })); }
    for (let i = 0; i < 6; i++) { const e = tip(`k${i}2`, `k${i}1`); e.y = 0.02; this.chains.push(new Chain(this, [`k${i}1`, `k${i}2`], e, { k: 11, damp: 2.4, wave: true })); }
  }
  // it is as if water moved round her all the time
  wave(p, i) { const t = this.time; return a2.set(Math.sin(t * 0.8 + p.y * 2 + p.z * 3), 0, Math.cos(t * 0.63 + p.y * 1.6 + p.x * 3)).multiplyScalar(0.16 * (i + 1)); }
  put(p, yaw) { this.group.position.copy(p); this.group.rotation.y = yaw; this.goal = null; for (const c of this.chains ?? []) c.fresh = true; }
  round(to, dt) { const g = this.group; if (Math.abs(wrap(this.bend.x - g.rotation.y)) > 1e-5) this.bend.set(g.rotation.y); g.rotation.y = this.bend.turn(to, dt); }
  // she drifts there; she never hurries
  go(p, speed = DRIFT) { this.goal = p.clone(); this.top = speed; }
  sink(on) { this.deep = on ? 1 : 0; }
  get p() { return a3.copy(this.group.position).setY(this.group.position.y + 1.5).clone(); }
  update(dt) {
    if (!this.b || dt <= 0) return; dt = Math.min(dt, 0.05); this.time += dt; const g = this.group, t = this.time, base = this.base ?? (this.base = g.position.y);
    if (this.goal) { a1.subVectors(this.goal, g.position).setY(0); const d = a1.length(), v = Math.min(this.top, d * 0.7); if (d < 0.04) this.goal = null; else { this.vel.lerp(a1.multiplyScalar(v / d), 1 - Math.exp(-dt * 1.4)); if (!this.facing) this.round(Math.atan2(a1.x, a1.z), dt); } } else this.vel.multiplyScalar(Math.exp(-dt * 1.4));
    if (this.facing) { this.round(Math.atan2(this.facing.x - g.position.x, this.facing.z - g.position.z), dt); } g.position.x += this.vel.x * dt; g.position.z += this.vel.z * dt; if (Math.abs(this.fall.x - this.depth) > 1e-6) this.fall.set(this.depth); this.depth = this.fall.to(this.deep, dt); g.position.y = base - this.depth * 2.1 + Math.sin(t * 0.55) * 0.012;
    const P = POSES[this.pose], k = 1 - Math.exp(-dt * 3), s = Math.sin(t * 0.52), rock = this.pose === 'cradle' ? Math.sin(t * (Math.PI * 2) / 4) : 0; for (const n of ['hips', 's1', 's2', 's3', 'neck', 'head', 'AL0', 'AL1', 'AL2', 'AL4', 'AR0', 'AR1', 'AR2', 'AR4']) { const m = P[n] ?? (n[1] === 'R' ? (P['AL' + n[2]] ?? [0, 0, 0]).map((v, i) => (i ? -v : v)) : [0, 0, 0]), c = (this.now[n] ??= [...m]); const u = (this.via[n] ??= [...m]); for (let i = 0; i < 3; i++) { u[i] += (m[i] - u[i]) * k; c[i] += (u[i] - c[i]) * k; } /* twice: she begins as slowly as she ends */ const up = n[0] === 's' ? 1 : 0; E.set((c[0] + up * (0.5 * s + 0.5)) * D, (c[1] + up * rock * 2.2 + (n[0] === 'A' ? 1.5 * Math.sin(t * 0.7 + n.charCodeAt(1)) : 0)) * D, (c[2] + up * (0.6 * Math.sin(t * 0.37) + rock * 0.8)) * D, 'YXZ'); this.b[n].quaternion.setFromEuler(E); }
    this.curl += (CURL[this.pose] - this.curl) * k; for (const a of ['AL', 'AR']) for (let i = 0; i < 4; i++) { const f = (this.curl + 3 * Math.sin(t * 0.9 + i * 0.8)) * (0.8 + i * 0.12); this.b[`${a}f${i}1`].quaternion.setFromAxisAngle(LEFT, -f * D); this.b[`${a}f${i}2`].quaternion.setFromAxisAngle(LEFT, -f * 1.2 * D); }
    g.updateMatrixWorld(true); this.wp.setFromMatrixPosition(g.matrixWorld); this.wq.setFromRotationMatrix(g.matrixWorld); this.iq.copy(this.wq).invert(); const n = Math.max(1, Math.ceil(dt / 0.02)); for (const c of this.chains) for (let i = 0; i < n; i++) c.step(this, dt / n);
  }
}
const E = new THREE.Euler(), LEFT = V(1, 0, 0); void DOWN;
