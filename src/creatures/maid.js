// The Maid (Горничная), the owner's wish of 25 Dec 2026: another one who lives here. She stands with her face to a wall and cries. Her one
// rule: don't put a light on her. When he does, or comes too near, or runs past, her head comes round, she falls over backwards until she
// stands on hands and feet with her belly up, and runs at him like that, the face upside down. A shut door, a safe place or hiding saves him.
// Between the scenes she is simply suddenly there (FACES: charge, cross, hang, closet, face; called by frights.js).
import * as THREE from 'three';
import { Person } from '../people/people.js';
import { litMaterial, cast } from '../world/materials.js';
import { can } from '../world/light.js';
import { settings } from '../systems/settings.js';
import { MIND } from '../data/tuning.js';
import { route } from '../companion/way.js';
import { clear, angle } from './places.js';
import { ahead, reach } from './setpieces.js';

const C = MIND.maid, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), at = (x, y, z) => ({ x, y, z }), wait = (f, max) => { let t = 0; return (dt) => (t += dt) >= max || f(dt); }, off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), mix = (a, b, k) => a + (b - a) * k, ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const a1 = V(), a2 = V(), a3 = V(), a4 = V(), HEAD = V(), Q = new THREE.Quaternion(), was = V();

// ---------------- hair: strips that hang from her head, wherever its top is ----------------
const N = 54, SEG = 7, LONG = 0.6;
class Hair {
  constructor(maid) {
    this.m = maid; const n = N * (SEG + 1) * 2, g = (this.g = new THREE.BufferGeometry()), f = (k, s) => { const q = new THREE.BufferAttribute(new Float32Array(n * s), s); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); return q; }; this.p = f('position', 3); this.n = f('normal', 3); const c = f('color', 3); f('uv', 2); const s = f('surf', 4); this.l = f('lamps', 4); const ix = []; this.s = [];
    for (let i = 0; i < N; i++) {
      // from the sides and behind, and three thin ones over the face
      const a = i < 3 ? [-0.34, 0.12, 0.4][i] : 0.78 + ((i - 2.5) / (N - 3)) * (Math.PI * 2 - 1.56), r = (k) => { const x = Math.sin(i * 91.7 + k * 37.3) * 43758.5; return x - Math.floor(x); }, up = 0.8 + 0.5 * r(1), d = V(Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up)); const long = LONG * (0.6 + 0.55 * r(2)) * (Math.cos(a) > 0.75 ? 0.8 : 1), tone = 0.5 + 0.9 * r(3);
      this.s.push({ d, wide: i < 3 ? 0.004 : 0.0085 + 0.01 * r(4), seg: long / SEG, p: Array.from({ length: SEG + 1 }, () => V()), o: Array.from({ length: SEG + 1 }, () => V()) }); for (let j = 0; j <= SEG; j++) for (let e = 0; e < 2; e++) { const v = (i * (SEG + 1) + j) * 2 + e, k = tone * (0.8 + 0.5 * (e ? r(5) : r(6))); c.setXYZ(v, 0.026 * k, 0.019 * k, 0.017 * k); s.setW(v, 0.5); }
      for (let j = 0; j < SEG; j++) { const q = (i * (SEG + 1) + j) * 2; ix.push(q, q + 1, q + 3, q, q + 3, q + 2, q, q + 3, q + 1, q, q + 2, q + 3); }
    } g.setIndex(ix); this.mesh = new THREE.Mesh(g, litMaterial(maid.person.u)); this.mesh.frustumCulled = false; this.mesh.name = 'maid hair'; cast(this.mesh); this.fresh = true;
  }
  // R: the skull in its own place, floor: y
  step(dt, floor) {
    const R = this.m.person.rig, H = R.b.head; if (!H) return; H.updateWorldMatrix(true, false); H.getWorldQuaternion(Q); const mid = a1.set(0, 0.085, 0.012).applyMatrix4(H.matrixWorld).clone(), chest = R.b.spine01.getWorldPosition(V()), neck = R.b.neck01.getWorldPosition(V()); const n = Math.max(1, Math.min(4, Math.round(dt * 120))), h = dt / n, damp = Math.exp(-2.6 * h), bones = [[mid, 0.108], [neck, 0.085], [chest, 0.155], [a4.copy(neck).lerp(chest, 0.5).clone(), 0.125]];
    for (const s of this.s) {
      const root = a2.set(s.d.x * 0.078, 0.085 + s.d.y * 0.104, 0.008 + s.d.z * 0.1).applyMatrix4(H.matrixWorld); if (this.fresh || s.p[0].distanceTo(root) > 1.2) for (let j = 0; j <= SEG; j++) { s.p[j].copy(root).y -= s.seg * j; s.o[j].copy(s.p[j]); }
      for (let u = 0; u < n; u++) { s.p[0].copy(root); for (let j = 1; j <= SEG; j++) { const p = s.p[j], o = s.o[j]; a3.copy(p).sub(o).multiplyScalar(damp); o.copy(p); p.add(a3); p.y -= 9.8 * h * h; } for (let it = 0; it < 2; it++) for (let j = 1; j <= SEG; j++) { const p = s.p[j], q = s.p[j - 1]; was.copy(p); a3.copy(p).sub(q); const l = a3.length() || 1e-4; p.copy(q).addScaledVector(a3, s.seg / l); for (const [c, r] of bones) { a3.copy(p).sub(c); const d = a3.length(); if (d < r) p.copy(c).addScaledVector(a3, r / (d || 1e-4)); } if (p.y < floor + 0.012) p.y = floor + 0.012; s.o[j].addScaledVector(was.sub(p), -0.94); /* being pushed or held gives it no speed of its own */ } }
    } this.fresh = false; const g = this.m.person.group.position, P = this.p.array, M = this.n.array; let i = 0;
    for (const s of this.s) for (let j = 0; j <= SEG; j++) { const p = s.p[j], q = s.p[Math.min(SEG, j + 1)], b = s.p[Math.max(0, j - 1)], w = s.wide * (j === 0 ? 0.35 : 1 - 0.72 * (j / SEG) ** 1.6); a2.copy(q).sub(b); a3.copy(p).sub(mid); a4.crossVectors(a2, a3); const l = a4.length(); if (l < 1e-6) a4.set(1, 0, 0); else a4.multiplyScalar(1 / l); a3.crossVectors(a4, a2).normalize(); if (a3.dot(a2.copy(p).sub(mid)) < 0) a3.negate(); for (const e of [-1, 1]) { P[i] = p.x + a4.x * w * e - g.x; M[i++] = a3.x + a4.x * 0.5 * e; P[i] = p.y + a4.y * w * e - g.y; M[i++] = a3.y + a4.y * 0.5 * e; P[i] = p.z + a4.z * w * e - g.z; M[i++] = a3.z + a4.z * 0.5 * e; } }
    this.p.needsUpdate = this.n.needsUpdate = true; const c = this.m.person.cube, L = this.l.array; if (c) for (let v = 0, k = 0; v < L.length; v += 4, k += 3) { const ny = M[k + 1] * 0.5 + 0.5, up = c[2] ?? c[0], lo = c[3] ?? c[0]; for (let e = 0; e < 4; e++) L[v + e] = mix(lo.getComponent(e), up.getComponent(e), Math.max(0, Math.min(1, ny))); } this.l.needsUpdate = true;
  }
}

// ---------------- her body ----------------
const HIP = 0.6, REACH = 0.52;
export class Maid {
  constructor(X) {
    this.X = X; this.pos = V(); this.yaw = 0; this.shown = false; this.mode = 'wall'; this.b = 0; this.phase = 0; this.turn = 0; this.turnTo = 0; this.v = 0; this.t = 0; this.shiver = 0; this.dim = null; if (!can.bake) return;
    const P = (this.person = new Person('maid', { pose: 'sob' })); this.blot = P.shadow(); P.group.visible = false; this.hold = new THREE.Group(); this.hold.name = 'maid'; X.H.root.add(P.group); P.ready.then(() => { this.hair = new Hair(this); X.H.root.add(this.hair.mesh); this.hair.mesh.visible = false; this.ready = true; this.warm = 3; }).catch(() => {});
  }
  get rig() { return this.person?.rig ?? null; }
  head(out = V()) { const b = this.rig?.b?.head; if (this.shown && b && this.ready) { b.updateWorldMatrix(true, false); return out.set(0, 0.07, 0.03).applyMatrix4(b.matrixWorld); } return out.set(this.pos.x, this.pos.y + (this.mode === 'bridge' ? 0.5 : 1.5), this.pos.z); }
  // yaw: where her front looks. In the bridge she runs with the top of her head first, that is away from her front
  show(x, y, z, yaw, mode = 'wall', o = {}) {
    this.pos.set(x, y, z); this.yaw = yaw; this.shown = true; this.v = 0; this.turn = this.turnTo = o.turn ?? 0; this.shiver = 0; this.floor = o.floor ?? y; this.up = o.up ?? 0; this.hands = false; const r = this.rig; if (!r) { this.mode = mode; return this; } r.ik.L = r.ik.R = null; r.legs.L = r.legs.R = null; r.lie = null; r.extra = null; r.feet = null; r.jump = 0; this.mode = null; this.to(mode, 0); if (this.hair) this.hair.fresh = true; this.place(0); this.person.group.visible = true; if (this.hair) this.hair.mesh.visible = true; return this;
  }
  hide() { this.shown = false; if (this.person) { this.person.group.visible = false; if (this.hair) this.hair.mesh.visible = false; } }
  to(mode, sec = 0.4) {
    if (this.mode === mode) return this; this.mode = mode; const r = this.rig; if (!r?.ready) return this; this.bs = sec; this.b = sec > 0 ? 0 : 1; if (mode === 'bridge') { const f = (s) => r.posOf('foot' + s, V()); this.f0 = { L: f('L'), R: f('R') }; this.h0 = r.posOf('root', V()).y; const g = (s) => r.palmPoint(s, V()); this.g0 = { L: this.person.group.worldToLocal(g('L')), R: this.person.group.worldToLocal(g('R')) }; r.pose('bridge', sec); r.lie = [0, this.h0, 0]; this.hands = true; }
    else { if (this.hands) { r.ik.L = r.ik.R = null; r.legs.L = r.legs.R = null; this.hands = false; } r.pose({ wall: 'sob', face: 'grab', hang: 'headfirst' }[mode] ?? mode, sec); } r.breath = mode === 'wall' ? 2.4 : 1; r.blinks = false; r.lid = 0; r.face(mode === 'wall' ? { cry: 0.7 } : { scream: mode === 'face' || mode === 'hang' ? 1.35 : 1 }, sec ? 0.12 : 0); return this;
  }
  // a hand or a foot of the bridge at this moment, in the figure's own space. u: where in its step it is
  limb(hand, k, u, out) { const w = this.v > 0.2 ? 1 : 0.12, s = u < 0.5 ? mix(REACH / 2, -REACH / 2, u / 0.5) * -1 : mix(REACH / 2, -REACH / 2, (u - 0.5) / 0.5), lift = u < 0.5 ? 0 : Math.sin((u - 0.5) * 2 * Math.PI) * 0.17 * w; return hand ? out.set(k * 0.34, 0.035 + lift, -0.74 + s * w) : out.set(k * 0.25, 0.075 + lift * 0.8, 0.36 + s * w); }
  place(dt) { const g = this.person?.group; if (!g) return; g.position.set(this.pos.x, this.pos.y + (this.up ?? 0), this.pos.z); g.rotation.y = this.yaw; }
  // she runs: her head first. d: metres she has come since the last picture
  move(d) { this.phase += d / (REACH * 2); this.v = 1; }
  update(dt) {
    this.t += dt; const P = this.person; if (!P || !this.ready) return; if (this.warm > 0 && !this.shown) { /* once far below the hotel, so that nothing has to be sent to the card in the middle of a fright */ this.warm--; const on = this.warm > 0; P.group.visible = this.hair.mesh.visible = on; P.group.position.set(this.X.P.pos.x, this.X.P.pos.y - 60, this.X.P.pos.z); P.mesh.frustumCulled = false; this.hair.mesh.position.copy(P.group.position); if (on) P.update(dt, null); return; } if (!this.shown) return;
    const r = this.rig; this.b = this.bs > 0 ? Math.min(1, this.b + dt / this.bs) : 1; const c = this.X.H.layout.cellAt(this.pos.x, this.floor + 0.2, this.pos.z, [this.X.H.area]), light = c?.room.light ?? this.light; this.light = light; this.place(dt); const seen = !c || this.X.sees(c.room.id); P.group.visible = seen; this.hair.mesh.visible = seen;
    if (this.mode === 'bridge') {
      const k = ease(this.b), q = k * k; r.lie = [-68, mix(this.h0 ?? HIP, HIP + 0.03 * Math.sin(this.phase * 4 * Math.PI) * (this.v > 0.2 ? 1 : 0) + Math.sin(this.t * 23) * 0.006, q), 0]; if (this.v <= 0.2) this.phase += dt * 0.22;
      for (const [s, sg, o] of [['L', 1, 0], ['R', -1, 0.5]]) { const u = (((this.phase + o) % 1) + 1) % 1, f = this.limb(false, sg, u, V()); f.lerpVectors(this.f0?.[s] ?? f, f, k); r.legs[s] = { at: f, pole: V(sg * 0.55, 1, 0.35).normalize(), toe: [V(sg * 0.3, -0.05, 1).normalize(), V(0, 1, 0)] }; if (!r.ik[s]) { r.arm(s, () => { const w = this.limb(true, sg, (((this.phase + o + 0.5) % 1) + 1) % 1, a4), j = ease(this.b); if (this.g0) w.lerpVectors(this.g0[s], w, j); return P.group.localToWorld(w); }, { dir: [sg * 0.45, -0.1, -1], palm: [0, -1, 0], pole: [sg * 1, 0.7, -0.2], sec: 0.05, flat: 0.75, inside: true }); r.ik[s].posed = true; r.ik[s].k = 1; } }
      const tw = Math.sin(this.t * 31) * Math.sin(this.t * 7.3); r.extra = [['head', [0, 1, 0], tw * 9 + (this.turn * (1 - k) * 180) * 0.4], ['neck03', [0, 1, 0], this.turn * (1 - k) * 180 * 0.35], ['neck01', [0, 1, 0], this.turn * (1 - k) * 180 * 0.25]];
    } else {
      const d = this.turnTo - this.turn; this.turn += Math.sign(d) * Math.min(Math.abs(d), dt * 13); const sob = this.mode === 'wall' ? this.shiver : 0, s = (Math.sin(this.t * 27) + Math.sin(this.t * 19)) * 0.5 * sob, a = this.turn * 180, j = this.mode === 'wall' ? 0 : Math.sin(this.t * 41) * 4; r.extra = [['spine02', [1, 0, 0], s * 2.2], ['spine01', [1, 0, 0], s * 1.8], ['neck01', [0, 1, 0], a * 0.25], ['neck03', [0, 1, 0], a * 0.35], ['neck03', [1, 0, 0], this.turn * -14], ['head', [0, 1, 0], a * 0.4 + j], ['head', [0, 0, 1], j * 0.8 + this.turn * 16]];
    }
    if (this.raw) { P.cube.forEach((v, i) => v.copy(this.raw[i])); this.raw = null; } P.update(dt, light); if (this.glare && light) { /* told by a fright: how bright she is against the room */ this.raw = P.cube.map((v) => v.clone()); for (const v of P.cube) v.multiplyScalar(this.glare); } this.hair.mesh.position.copy(P.group.position); this.hair.step(Math.min(dt, 0.05), this.floor); this.v *= Math.exp(-dt * 6);
  }
  dispose() { this.person?.dispose(); if (this.hair) { this.hair.mesh.removeFromParent(); this.hair.g.dispose(); } }
}

// ---------------- where she stands ----------------
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const ROOMS = /^f(2|3|4|5|7|10)$/;
export function* corner(O) { // a place at a wall, out of his sight now, in this corridor or the next room, with a way that he may well go
  const M = O.M, X = O.X, W = X.G.world, l = M.routes(O.H.area).nodes.filter((n) => n.kind === 'floor' && n.cell.h < 3.4 && !n.cell.room.safe && (n.cell.room.corridor || n.cell.room.kind === 'room') && n.cell.room.kind !== 'closed' && (() => { const d = off(n, O.P.pos); return d > C.near[0] && d < C.near[1]; })()); let tries = 0;
  for (; tries < 90 && l.length; tries++) { if (tries % 9 === 8) yield 0.02; const n = l.splice(Math.floor(O.roll(0, l.length)), 1)[0]; if ((X.sees(n.cell.room.id) && angle(M, at(n.x, n.y + 1.4, n.z)) < 1.1 && !W.rayBlocked(O.P.eyePos, at(n.x, n.y + 1.4, n.z)))) continue;
    const ways = DIRS.map(([dx, dz]) => { let d = 0; for (; d < 3 && !W.rayBlocked(at(n.x, n.y + 1.4, n.z), at(n.x + dx * (d + 0.1), n.y + 1.4, n.z + dz * (d + 0.1))); d += 0.1); return { dx, dz, d }; }).filter((q) => q.d < 2.9 && q.d >= 0.3 && clear(M, n.x + q.dx * (q.d - 0.36), n.y, n.z + q.dz * (q.d - 0.36), 0.2)); if (!ways.length) continue; const q = O.M.pick(ways), x = n.x + q.dx * (q.d - 0.36), z = n.z + q.dz * (q.d - 0.36); if (n.cell.ways.some((L) => Math.abs((L.along === 'x' ? z : x) - L.fixed) < 0.8 && Math.abs((L.along === 'x' ? x : z) - L.at) < 1)) continue; /* not at a door */ return { x, y: n.y, z, yaw: Math.atan2(q.dx, q.dz), room: n.cell.room }; } return null;
}
const lampOn = (O, p, extra = 0.05) => { const b = O.D.body.beam, e = O.P.eyePos, f = O.P.forward, x = p.x - e.x, y = p.y - e.y, z = p.z - e.z, d = Math.hypot(x, y, z); return O.D.body.on && b.power > 0.05 && d < b.reach + 4 && (x * f.x + y * f.y + z * f.z) / d > b.cos - extra && !O.X.G.world.rayBlocked(e, p); };

// ---------------- the act (others.js starts it) ----------------
export function* maid(O) {
  const X = O.X, P = O.P, D = O.D, M = O.M, A = O.maid, S = O.S; if (!A || (can.bake && !A.ready)) return; const n = yield* corner(O); if (!n) { O.due.maid = O.t + 15; return; } A.show(n.x, n.y, n.z, n.yaw, 'wall'); A.shiver = 1;
  let cry = X.play('childCry', { pos: V(n.x, n.y + 1.45, n.z), vol: 0.5, loop: true, fade: 1.6, rate: 0.82, ref: 2.6 }); const hush = (s = 0.05) => { cry?.stop?.(s); cry = null; }; O.stop = () => { hush(0.3); A.hide(); if (P.lookLocked === 'maid') P.lookLocked = false; }; const d = () => off(A.pos, P.pos), sees = (w = 0.75) => X.looks(A.pos.x, n.y + 1.3, A.pos.z, w, 22);
  let seen = 0, lit = 0, gone = 0, why = null, log = { what: 'Горничная', room: n.room.id };
  yield (dt) => {
    A.shiver += ((lit > 0.12 ? 0 : 1) - A.shiver) * Math.min(1, dt * 9); if (sees()) { seen += dt; if (seen > 0.35 && !O.act.near) { O.act.near = true; X.sign(true); X.field.saw('maid', 'wall'); O.met.maid++; O.write(log); } } const on = lampOn(O, at(A.pos.x, n.y + 1.35, A.pos.z)) || lampOn(O, at(A.pos.x, n.y + 0.8, A.pos.z));
    lit = on ? lit + dt : Math.max(0, lit - dt * 0.7); /* first she stops crying: that is his warning */ if (cry && lit > C.warn) { hush(0.04); X.G.audio.still?.(1.5); } if (!cry && lit <= 0 && seen) cry = X.play('childCry', { pos: V(n.x, n.y + 1.45, n.z), vol: 0.5, loop: true, fade: 2.4, rate: 0.82, ref: 2.6 });
    if (lit > C.lamp) { why = 'свет'; return true; } const blocked = X.G.world.rayBlocked(P.eyePos, at(A.pos.x, n.y + 1.3, A.pos.z)); if (!blocked && d() < C.touch) { why = 'подошёл'; return true; } if (!blocked && P.running && P.moving && d() < C.run) { why = 'побежал'; return true; }
    gone = d() > C.near[1] + 6 || blocked ? gone + dt : 0; if ((gone > 30 || O.act.t > C.wait) && !sees(1.2)) { why = null; return true; } return false;
  };
  if (!why) { if (seen > 0.35) { X.met = X.t; X.field.saw('maid', 'light'); } O.due.maid = O.t + (seen > 0.35 ? C.every : C.every * 0.35); log.out = 'ушёл'; return; }
  // the head first
  O.act.near = O.act.hold = true; log.why = why; hush(); X.G.audio.still?.(2.4); A.shiver = 0; A.turnTo = 1; X.play('guest_unfold', { pos: A.head(), vol: 0.35, dur: 0.5 }); for (let i = 0; i < 3; i++) X.play(`klak_${(i * 3) % 8}`, { pos: A.head(), vol: 0.9, delay: i * 0.045, rate: 1.2 }); A.rig?.face({ scream: 0.55 }, 0.1); P.shake = Math.max(P.shake ?? 0, 0.2); yield settings.calm ? 0.9 : 0.55;
  const out = yield* run(O, A, 'O'); log.out = out; X.field.saw('maid', 'light'); X.met = X.t; O.due.maid = O.t + C.every; M.due.jump = Math.max(M.due.jump ?? 0, M.t + 45); M.due.fright = Math.max(M.due.fright ?? 0, M.t + 45); M.shock(); X.meet(X.cell?.room.id ?? n.room.id);
  if (out === 'схватила') { yield* grab(M, A, { hurt: true }); return; } if (out === 'дверь') { X.play('sara_scream', { pos: A.head(), vol: 0.7, lp: 900 }); for (let i = 0; i < 4; i++) { X.play('door_slam', { pos: O.blocked, vol: 1 - i * 0.14, rand: 0.1, rate: 1.1 }); P.shake = 0.5 - i * 0.1; yield [0.3, 0.24, 0.5, 0.8][i]; } X.play('guest_scratch', { pos: O.blocked, vol: 0.7 }); A.hide(); yield 3; return; }
  if (sees(1)) { S.dark(0.7); X.play('lamp_dies', { vol: 0.8 }); yield 0.12; } A.hide(); X.play('far_scream', { pos: at(A.pos.x, n.y + 1, A.pos.z), vol: 0.6 }); yield 1;
}
// over backwards, and at him. Ends: 'схватила', 'дверь', 'потеряла'
export function* run(O, A, how) {
  const X = O.X, P = O.P, room = () => X.cell?.room; void how; A.to('bridge', 0.42); X.play('sara_scream', { pos: A.head(), vol: 1.25, rate: 0.86, ref: 4, rand: 0.05 }); X.play('guest_shriek', { pos: A.head(), vol: 0.8, rate: 1.22, ref: 3.5 }); X.play('low_hit', { vol: 0.75 }); X.play('bodyFall', { pos: A.pos.clone(), vol: 0.9, delay: 0.34 }); O.S.cast.bang?.(P.pos, 0.8); yield 0.46;
  let v = 2, way = null, think = 0, beat = 0, t = 0, out = null, blind = 0, shriek = 1.4; const y0 = A.pos.y;
  yield (dt) => {
    t += dt; v = Math.min(C.speed, v + dt * 17); const c = X.cell, d = off(A.pos, P.pos); if (!c || c.room.safe || O.D.hid) { out = 'потеряла'; return true; } if (d < C.reach && !X.G.world.rayBlocked(at(A.pos.x, y0 + 0.7, A.pos.z), at(P.pos.x, y0 + 0.9, P.pos.z))) { out = 'схватила'; return true; }
    if ((think -= dt) <= 0) { think = 0.22; const free = !X.G.world.rayBlocked(at(A.pos.x, y0 + 0.5, A.pos.z), at(P.pos.x, y0 + 0.6, P.pos.z)); blind = free ? 0 : blind + 0.22; way = d < 1.6 && free ? [P.pos] : route(X.G, A.pos, at(P.pos.x, y0, P.pos.z)); if (!way) { out = 'потеряла'; return true; } } const q = way[0]; if (!q) { think = 0; return false; }
    if (q.L && O.shutBetween(q.L) && off(q, A.pos) < 0.5) { O.blocked = V(q.L.along === 'x' ? q.L.at : q.L.fixed, y0 + 1, q.L.along === 'x' ? q.L.fixed : q.L.at); out = 'дверь'; return true; } const dx = q.x - A.pos.x, dz = q.z - A.pos.z, l = Math.hypot(dx, dz), m = Math.min(l, v * dt); if (l > 0.01) { A.pos.x += (dx / l) * m; A.pos.z += (dz / l) * m; const to = Math.atan2(-dx, -dz); A.yaw += wrap(to - A.yaw) * Math.min(1, dt * 13); } A.move(m); if (l - m < 0.15 && way.length > 1) way.shift(); { /* what stands in her way she goes over */ let top = 0; for (const k of X.G.world.cols) if (k.solid && k.enabled && A.pos.x > k.minX - 0.25 && A.pos.x < k.maxX + 0.25 && A.pos.z > k.minZ - 0.25 && A.pos.z < k.maxZ + 0.25 && k.maxY > y0 + 0.15 && k.maxY < y0 + 0.95) top = Math.max(top, k.maxY - y0); A.up += (top - A.up) * Math.min(1, dt * 14); }
    if ((beat -= dt) <= 0) { beat = 0.5 / v + 0.035 * Math.random(); const p = at(A.pos.x, y0 + 0.1, A.pos.z); X.play(`wood`, { pos: p, vol: 0.9, rand: 0.2, ref: 2.4 }); X.play('thud', { pos: p, vol: 0.55, lp: 700, rand: 0.2 }); if (Math.random() < 0.4) X.play(`klak_${Math.floor(Math.random() * 8)}`, { pos: p, vol: 0.55, rand: 0.15 }); if (!settings.calm && room()?.light && Math.random() < 0.4) room().light.black = 0.05; P.shake = Math.max(P.shake ?? 0, Math.min(0.42, 1.2 / Math.max(2.4, d))); }
    if ((shriek -= dt) < 0) { shriek = 1.1 + Math.random(); X.play('sara_scream', { pos: A.head(), vol: 0.8, rate: 0.75 + Math.random() * 0.4, ref: 3 }); } return t > C.most || blind > 3.4 ? !!(out = 'потеряла') : false;
  }; return out;
}
// in his face, for less than half a second. hurt: it costs him something; how: 'face' upright, 'hang' from above
export function* grab(M, A, { hurt = false, how = 'face', hush = 0.1, show = 0.5, after = 1.3 } = {}) {
  const X = M.X, P = M.P, room = X.cell?.room, B = M.D.body; if (!room || !A) return false; const all = (s, k = 1) => { for (const R of new Set([room, X.cell?.room])) if (R?.light) { R.light.surge = k; R.light.black = s; if (k > 1) R.light.hot = R.light.fire = k; } }; X.G.audio.still?.(hush + 1.4); let mine = true;
  try {
    all(hush + 0.05); B.fail = 0; X.play('lamp_dies', { vol: 0.8 }); yield Math.max(0.05, hush); const f = P.forward, l = Math.hypot(f.x, f.z) || 1; let d = 0.52; while (d > 0.36 && !clear(M, P.pos.x + (f.x / l) * d, P.pos.y, P.pos.z + (f.z / l) * d, 0.05, 1.2)) d -= 0.08; const x = P.pos.x + (f.x / l) * d, z = P.pos.z + (f.z / l) * d, eye = P.eyePos.y - P.pos.y, yaw = Math.atan2(P.pos.x - x, P.pos.z - z) + (how === 'hang' ? Math.PI : 0); if (!X.cell) return false;
    A.show(x, P.pos.y, z, yaw, how, { floor: P.pos.y, up: how === 'hang' ? eye - 1.56 : eye - 1.5 }); A.glare = 1.35; const pitch = P.pitch, eyes = (sec) => { let t = 0; return (dt) => { t += dt; const h = A.head(HEAD), e = P.eyePos, k = 1 - Math.exp(-dt * 30), a = Math.atan2(h.x - e.x, h.z - e.z), w = Math.atan2(P.forward.x, P.forward.z); P.yaw += wrap(a - w) * k; P.pitch += (Math.atan2(h.y - e.y, Math.max(0.2, Math.hypot(h.x - e.x, h.z - e.z))) - P.pitch) * k; const g = 0.3 * dt; if (off(A.pos, P.pos) > 0.36) { A.pos.x += (P.pos.x - A.pos.x) * g; A.pos.z += (P.pos.z - A.pos.z) * g; } return t >= sec; }; }; yield eyes(0.08);
    B.fail = 1; all(0, settings.calm ? 1.001 : 2); if (!settings.calm) P.punch = 1; M.scared = M.t + 11; const h = A.head(HEAD), p = at(h.x, h.y, h.z); X.play('low_hit', { vol: 0.95 }); X.play('sara_scream', { pos: p, vol: 1.35, rate: 1.06, ref: 3 }); X.play('guest_shriek', { pos: p, vol: 0.9, rate: 1.3, ref: 3 }); X.play('ears_ringing', { vol: 0.3, delay: 0.6 }); P.shake = 1; M.S.cast.bang?.(P.pos, 1); M.S.G.flash?.(); X.sign(true);
    if (settings.calm) yield eyes(show); else { yield eyes(show * 0.4); all(0.04, 2); yield eyes(0.05); yield eyes(show * 0.6); }
    all(after); B.fail = 0; mine = false; { let t = 0; M.small.push({ update(dt) { t += dt; P.pitch += (pitch - P.pitch) * Math.min(1, dt * 5); if (t > after * 0.75) B.fail = 1; return t > after; }, dispose() { B.fail = 1; } }); } X.play('lamp_dies', { vol: 0.8 }); yield 0.04; A.hide(); if (hurt) { const part = B.any(); if (B.wound < 1 || (B.wound < 3 && M.roll(0, 1) < C.wound)) B.hurt(1, part); else B.scratch(part); M.D.pending = 'body'; } else B.exhaust(); X.meet(room.id); X.field.saw('maid', 'back'); M.write({ what: 'Горничная в лицо', room: room.id, hurt }); yield after * 0.6; X.play('laughWrong', { pos: at(P.pos.x - f.x * 5, P.pos.y + 1, P.pos.z - f.z * 5), vol: 0.4, rate: 1.35, lp: 2200 }); yield after * 0.4; return true;
  } finally { if (mine) B.fail = 1; A.glare = 0; A.hide(); for (const R of new Set([room, X.cell?.room])) if (R?.light) R.light.surge = 1; }
}

// ---------------- suddenly there: frights.js has them in its list ----------------
const of = (M) => { const O = M.X.others, A = O?.maid; return A && (!can.bake || A.ready) && O.act?.id !== 'maid' ? A : null; }, line = (M, far) => { const [dx, dz] = ahead(M); return { dx, dz, L: reach(M, dx, dz, far) }; }, ok = (M) => { const c = M.X.cell; return !!of(M) && !!c && !c.room.safe && !M.D.sat && !M.D.hid && c.room.ceil !== 'sky' && c.h < 3.4; };
// the lamps fail; when they come back she is there, far off, upside down, and she comes
function* charge(M) {
  const X = M.X, P = M.P, c = X.cell, room = c.room, A = of(M), { dx, dz, L } = line(M, 16); if (!A) return false; let D = Math.min(L - 0.8, 9.5); while (D > 6 && !clear(M, P.pos.x + dx * D, c.y, P.pos.z + dz * D, 0.4, 1)) D -= 0.5; if (D <= 6) return false; const lit = (s) => { if (room.light) room.light.black = s; }, x = P.pos.x + dx * D, z = P.pos.z + dz * D;
  try {
    X.G.audio.still?.(4); lit(0.5); X.play('lamp_dies', { pos: at(x, c.y + 2, z), vol: 0.9, ref: 4 }); yield 0.2; A.show(x, c.y, z, Math.atan2(dx, dz), 'bridge'); A.glare = 1.7; yield 0.45; X.play('klak_fast', { pos: at(x, c.y + 0.6, z), vol: 0.9, ref: 3 }); let t = 0, s = 0; yield (dt) => { t += dt; if (X.looks(x, c.y + 0.7, z, 0.8, 22)) s += dt; return s > 0.7 || t > 5 || X.cell?.room !== room; }; if (X.cell?.room !== room || s < 0.2) { lit(0.4); yield 0.1; return s > 0; }
    X.play('sara_scream', { pos: A.head(), vol: 1.2, rate: 0.8, ref: 4.5 }); X.play('guest_chase', { pos: A.head(), vol: 0.7, dur: 2 }); let v = 2, beat = 0; t = 0; yield (dt) => { t += dt; v = Math.min(8.6, v + dt * 15); const ex = P.pos.x - A.pos.x, ez = P.pos.z - A.pos.z, l = Math.hypot(ex, ez), m = Math.min(l, v * dt); if (!clear(M, A.pos.x + (ex / l) * m, c.y, A.pos.z + (ez / l) * m, 0.08, 0.7)) return true; A.pos.x += (ex / l) * m; A.pos.z += (ez / l) * m; A.yaw += wrap(Math.atan2(-ex, -ez) - A.yaw) * Math.min(1, dt * 12); A.move(m); if ((beat -= dt) <= 0) { beat = 0.075; const p = at(A.pos.x, c.y + 0.1, A.pos.z); X.play('wood', { pos: p, vol: 0.95, rand: 0.22, ref: 2.6 }); X.play('thud', { pos: p, vol: 0.5, lp: 700, rand: 0.2 }); if (!settings.calm && Math.random() < 0.35) lit(0.05); P.shake = Math.max(P.shake ?? 0, Math.min(0.5, 1.5 / Math.max(2, l))); } return l < 1.25 || t > 4; };
    if (off(A.pos, P.pos) < 2.2) yield* grab(M, A, { hush: 0.06 }); else { lit(0.6); yield 0.1; } return true;
  } finally { A.glare = 0; A.hide(); }
}
// across the corridor before him, from dark to dark
function* cross(M) {
  const X = M.X, P = M.P, c = X.cell, room = c.room, A = of(M), { dx, dz, L } = line(M, 10); if (!A) return false; const D = Math.min(L - 1, M.roll(4, 6.5)), sx = -dz, sz = dx, mid = at(P.pos.x + dx * D, c.y + 0.6, P.pos.z + dz * D), W = X.G.world, far = (k) => { let d = 0; while (d < 3 && !W.rayBlocked(mid, at(mid.x + sx * k * (d + 0.2), mid.y, mid.z + sz * k * (d + 0.2)))) d += 0.2; return d; }; const a = far(-1), b = far(1); if (a + b < 1.3) return false; const from = M.roll(0, 1) < 0.5 ? 1 : -1, s0 = from > 0 ? -a + 0.25 : b - 0.25, s1 = from > 0 ? b - 0.25 : -a + 0.25; let s = s0;
  try { if (room.light) room.light.black = 0.16; X.play('lamp_strike', { vol: 0.5 }); yield 0.08; A.show(mid.x + sx * s, c.y, mid.z + sz * s, Math.atan2(-sx * from, -sz * from), 'bridge'); X.play('klak_fast', { pos: mid, vol: 0.9 }); X.play('sara_scream', { pos: mid, vol: 0.55, rate: 1.5, dur: 0.5 }); let beat = 0; yield (dt) => { const m = 6 * dt; s += from * m; A.pos.x = mid.x + sx * s; A.pos.z = mid.z + sz * s; A.move(m); if ((beat -= dt) <= 0) { beat = 0.07; X.play('wood', { pos: at(A.pos.x, c.y, A.pos.z), vol: 0.95, rand: 0.2, ref: 2.6 }); } return from > 0 ? s >= s1 : s <= s1; }; if (room.light) room.light.black = 0.35; X.play('lamp_dies', { pos: mid, vol: 0.8 }); X.play('low_hit', { vol: 0.5 }); P.shake = Math.max(P.shake ?? 0, 0.3); yield 0.05; X.field.saw('maid', 'back'); X.sign(true); X.meet(room.id); return true; } finally { A.hide(); }
}
function* sudden(M, how) { const A = of(M); if (!A) return false; return yield* grab(M, A, { how, hush: how === 'hang' ? 0.45 : 0.09 }); }
// in the wardrobe that he opens
export function* closet(M, d) {
  const X = M.X, A = of(M), c = X.cell; if (!A || !d.f?.out) return false; const f = d.box[5] ?? 0.56, [x, , z] = d.f.out((d.box[0] + d.box[3]) / 2, 0, f * 0.45), [ox, , oz] = d.f.out((d.box[0] + d.box[3]) / 2, 0, f + 1), yaw = Math.atan2(ox - x, oz - z); if ((M.P.pos.x - x) * (ox - x) + (M.P.pos.z - z) * (oz - z) < 0.75) return false; /* he stands beside it, not before it */ X.G.audio.still?.(2);
  try { A.show(x, c.y + 0.085, z, yaw, 'stand', { floor: c.y + 0.085 }); A.rig?.face({ frozen: 1 }, 0); yield wait(() => d.t > 0.5 && X.looks(x, c.y + 1.3, z, 0.8, 4), 1.4); X.play('low_hit', { vol: 0.9 }); X.play(`klak_2`, { pos: at(x, c.y + 1.5, z), vol: 1 }); M.P.shake = 0.35; yield 0.42; } finally { A.hide(); } if (M.flat(at(x, c.y, z)) > 3.2) return true; return yield* grab(M, A, { hush: 0.07 });
}
const corr = (M) => ok(M) && M.X.cell.room.corridor;
export const FACES = {
  charge: { most: 6, from: 2, go: charge, ok: (M) => corr(M) && line(M, 16).L > 8 },
  cross: { most: 8, from: 1, go: cross, ok: (M) => ok(M) && M.P.moving && line(M, 10).L > 5.5 },
  hang: { most: 5, from: 2, go: (M) => sudden(M, 'hang'), ok: (M) => ok(M) && M.P.moving },
};
export const maidFace = (M) => sudden(M, 'face'), maidReady = (M) => ok(M);
