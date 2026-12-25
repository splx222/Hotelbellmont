// Somebody of the story in the hotel: a Person (src/people) who walks from room to room, opens doors, rides lifts, looks at things and
// speaks. Without a picture (the tests) everything but the body is there.
import * as THREE from 'three';
import { Person } from '../people/people.js';
import { can } from '../world/light.js';
import { route, openDoor } from './way.js';
import { Soft } from '../engine/motion.js';
import { Doing } from './doing.js';
import { styleOf } from '../people/style.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const PACE = { walk: 1.35, slow: 0.85, quick: 2.1, run: 3.7 };
export class Actor {
  // o: model (another body for the same name), pose, prop, layer
  constructor(cast, id, o = {}) {
    this.cast = cast; this.id = id; this.o = o; this.pos = V(0, -999, 0); this.yaw = 0; this.turnTo = null; this.path = null; this.v = 0; this.eyes = null; this.here = false; this.shown = true; this.poseName = o.pose ?? 'stand'; this.room = null; this.stuck = 0; this.busy = null; this.at = { x: new Soft(0, 0.2), y: new Soft(0, 0.1), z: new Soft(0, 0.2) }; this.bend = new Soft(0, 0.36); this.nod = [new Soft(0, 0.36), new Soft(0, 0.32)]; this.gone = 0; this.style = styleOf(o.model ?? id); this.lead = new Soft(0, 0.42); this.lean = new Soft(0, 0.3); this.rove = 0; this.gazeAt = null; this.does = new Doing(this);
    if (can.bake) { this.P = new Person(o.model ?? id, { pose: this.poseName, prop: o.prop, layer: o.layer }); this.blot = this.P.shadow(); this.P.group.visible = false; this.P.rig.onStep = () => this.stepped(); }
  }
  get G() { return this.cast.G; }
  get H() { return this.G.hotel; }
  get rig() { return this.P?.rig ?? null; }
  get walking() { return !!this.path; }
  // the mouth, for sounds and for eyes to meet
  head(out = V()) { return out.set(this.pos.x, this.pos.y + (this.tall ?? 1.6), this.pos.z); }
  stepped() { const d = this.pos.distanceTo(this.G.player.pos); if (d < 12 && this.v > 0.3) this.G.audio.play?.(`step_${this.surface ?? 'carpet'}_${Math.floor(Math.random() * 4)}`, { pos: this.pos.clone(), vol: this.v > 2.4 ? 0.4 : 0.22, rand: 0.05 }); }
  put(x, y, z, yaw = this.yaw) { this.does.drop(false); this.gazeAt = null; this.lead.set(0); this.pos.set(x, y, z); this.yaw = yaw; this.turnTo = null; this.path = null; this.v = 0; this.here = true; this.still(); this.H?.root && this.P && this.P.group.parent !== this.H.root && this.H.root.add(this.P.group); this.place(); return this; }
  // where the body is drawn follows where he is by a hair: corners are rounded, and nobody starts or stops from one picture to the next
  still() { this.lean.set(0); if (this.rig) this.rig.feet = null; this.at.x.set(this.pos.x); this.at.y.set(this.pos.y); this.at.z.set(this.pos.z); this.bend.set(this.yaw); }
  steer(to, dt, time) { if (Math.abs(wrap(this.bend.x - this.yaw)) > 1e-5) this.bend.set(this.yaw); this.yaw = this.bend.turn(to, dt, time); }
  away() { this.here = false; this.path = null; this.eyes = null; this.busy = null; if (this.P) this.P.group.visible = false; return this; }
  // walk there. false: there is no way (then he is simply put there, if nobody can see either place)
  go(to, o = {}) {
    this.does.drop(false); this.gazeAt = null;     this.aim = { ...to, ...o }; if (!this.here) return false; const w = route(this.G, this.pos, to); this.stuck = 0; if (!w) { this.path = null; if (!this.seen && !this.cast.canSee(to)) { this.put(to.x, to.y, to.z, o.yaw ?? this.yaw); return true; } return false; }
    this.path = w; this.pace = (o.pace ?? PACE.walk) * this.style.pace; this.end = o.yaw ?? null; if (this.poseName !== 'stand' && !o.keep) this.pose('stand', 0.4); return true;
  }
  stop() { this.path = null; }
  // of his own accord (doing.js): what a scene has asked for stays as it is
  step(to, yaw) { const w = route(this.G, this.pos, to); if (!w) return false; this.path = w; this.pace = PACE.walk * 0.8 * this.style.pace; this.end = yaw ?? null; if (this.poseName !== 'stand') this.set('stand', 0.5); return true; }
  set(name, sec) { this.poseName = name; this.rig?.pose(name, sec); }
  pose(name, sec = 0.6) { this.does.drop(false); this.poseName = name; this.rig?.pose(name, sec); return this; }
  // something bangs, or somebody is suddenly there
  startle(at, k = 1) { this.does.drop(); this.rig?.flinch(k); if (at) { const was = this.eyes; this.shock = { at: { x: at.x, y: at.y, z: at.z }, t: 1.6 + Math.random() }; void was; } }
  face(name, sec) { this.rig?.face(name, sec); return this; }
  turn(at) { if (this.does.now?.at || this.does.mine) this.does.drop(); const x = at.x ?? at.pos?.x, z = at.z ?? at.pos?.z; this.turnTo = Math.atan2(x - this.pos.x, z - this.pos.z); return this; }
  // look: a point, another actor, or null
  look(at) { this.eyes = at; return this; }
  speak(done) { this.rig?.speak(done); }
  update(dt) {
    if (!this.here) return; const H = this.H; let goal = 0; this.does.update(dt); if (this.shock && (this.shock.t -= dt) < 0) this.shock = null; let bend = 0;
    if (this.blot) this.blot.long = this.shadowLong ? 1 : 0; // B5: the false Sara's shadow is a little too long
    for (const l of Object.values(H.lifts)) if (l.state !== 'idle' && Math.abs(this.pos.x - l.x) < 1.1 && Math.abs(this.pos.z - l.z) < 1.1 && Math.abs(this.pos.y - l.y) < 0.7) { this.pos.y = l.y; this.at.y.set(l.y); }
    if (this.path) {
      const q = this.path[0]; if (!q) { this.path = null; if (this.end != null) this.turnTo = this.end; } else {
        const dx = q.x - this.pos.x, dz = q.z - this.pos.z, d = Math.hypot(dx, dz), wait = q.L && d < 0.9 && !openDoor(H, q.L); goal = wait && d < 0.35 ? 0 : this.pace; if (this.path.length < 2) goal = Math.min(goal, Math.max(0.3, Math.sqrt(2 * 2.4 * Math.max(0, d - 0.1)))); /* he slows down before he is there */ const at = Math.atan2(dx, dz), off = Math.abs(wrap(at - this.yaw)); if (d > 0.02) { bend = wrap(at - this.yaw); this.steer(at, dt, 0.36); } if (off > 1.2) goal *= 0.15; else if (off > 0.5) goal *= 0.6;
        const P = this.G.player.pos, near = Math.hypot(P.x - this.pos.x, P.z - this.pos.z); /* somebody stands in the way */ if (!this.rude && near < 0.75 && Math.abs(P.y - this.pos.y) < 1 && (P.x - this.pos.x) * dx + (P.z - this.pos.z) * dz > 0 && this.stuck < 2.5) { goal = 0; this.stuck += dt; }
        this.v += clamp(goal - this.v, -dt * 6, dt * 4); const s = Math.min(d, this.v * dt); if (d > 1e-4) { this.pos.x += (dx / d) * s; this.pos.z += (dz / d) * s; } this.pos.y += clamp((q.y ?? this.pos.y) - this.pos.y, -dt * 3, dt * 3); if (d - s < (q.L ? 0.06 : 0.12)) { if (q.L && !openDoor(H, q.L)) { this.v = 0; } else { this.path.shift(); if (!this.path.length) { this.path = null; if (this.end != null) this.turnTo = this.end; } } } }
    } else this.v += clamp(0 - this.v, -dt * 6, 0);
    const g = this.G.world.groundAt(this.pos.x, this.pos.z, this.pos.y + 0.2); if (g !== null) { this.pos.y += clamp(g - this.pos.y, -dt * 5, dt * 5); this.surface = this.name(this.G.world.surfaceAt()); }
    if (!this.path && this.turnTo != null) { bend = wrap(this.turnTo - this.yaw); this.spinT = (this.spinT ?? 0) + dt; if (this.spinT > 0.16 || Math.abs(bend) < 0.35) this.steer(this.turnTo, dt, 0.5 + 0.28 * Math.min(2.6, Math.abs(bend) + Math.abs(this.bend.v) * 0.2)); /* first the eyes, then the head, then the shoulders, and only then the feet */ const d = wrap(this.turnTo - this.yaw); if (Math.abs(d) < 0.01) this.turnTo = null; } else this.spinT = 0; this.ahead = bend; if (this.rig) { this.rig.twist = this.lead.to(clamp(bend * 0.45, -0.5, 0.5), dt); this.rig.bank = this.lean.to(this.path ? clamp(this.bend.v * this.v * 0.9, -4, 4) : 0, dt); } this.gaze(dt); this.place(dt);
  }
  name(s) { return ['carpet', 'tile', 'metal', 'wood', 'concrete', 'water', 'rock'].includes(s) ? s : 'concrete'; }
  gaze(dt) { const r = this.rig, E0 = this.shock?.at ?? this.gazeAt ?? this.eyes, e = typeof E0 === 'function' ? E0() : E0, p = e && (e.head ? e.head(_a) : e.isVector3 ? _a.copy(e) : _a.set(e.x, e.y, e.z)); let y = 0, q = 0; if (p) { const dx = p.x - this.pos.x, dy = p.y - this.pos.y - (this.tall ?? 1.6), dz = p.z - this.pos.z; y = wrap(Math.atan2(dx, dz) - this.yaw); if (Math.abs(y) > 1.9) y = 0; else { y = clamp(y, -1.15, 1.15); q = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.9, 0.7); } } else if (Math.abs(this.ahead ?? 0) > 0.12) y = clamp(this.ahead * 0.9, -0.95, 0.95); /* he looks where he is going to turn */ if (!r) return; /* the eyes are there first, then the head comes after them */ const [A, B] = this.nod; if (Math.abs(y - (this.last_ ?? 0)) > 0.5 && r.blinks && !r.calm) r.blink(); this.last_ = y; r.head.yaw = A.to(y, dt); r.head.pitch = B.to(q, dt); const k = 1 - Math.exp(-dt * 24); r.eye.yaw += (clamp(y - A.x, -0.42, 0.42) - r.eye.yaw) * k; r.eye.pitch += (clamp(q - B.x, -0.28, 0.28) - r.eye.pitch) * k; }
  place(dt = 0) {
    const P = this.P, H = this.H; if (!H) return; const c = H.layout.cellAt(this.pos.x, this.pos.y + 0.1, this.pos.z, [...H.built.keys()]); if (c) this.room = c.room; const ride = H.riding && Math.abs(this.pos.x - H.riding.x) < 1.1 && Math.abs(this.pos.z - H.riding.z) < 1.1; this.seen = !!(ride || H.all || (this.room && (H.cell?.room === this.room || H.seen?.has(this.room)))); if (!P) return;
    const A = this.at, x = A.x.x, z = A.z.x; if (Math.hypot(this.pos.x - x, this.pos.z - z) > 1.3 || Math.abs(this.pos.y - A.y.x) > 0.9) this.still(); else if (dt) { A.x.to(this.pos.x, dt); A.y.to(this.pos.y, dt); A.z.to(this.pos.z, dt); } const way = Math.hypot(A.x.x - x, A.z.x - z), v = dt ? way / dt : 0, spin = Math.abs(wrap(this.yaw - (this.was ?? this.yaw))); this.was = this.yaw;
    const g = P.group; g.visible = this.here && this.shown && (this.seen || !!this.o.always); g.position.set(A.x.x, A.y.x, A.z.x); g.rotation.y = this.yaw; const r = P.rig; if (dt) { void spin; r.walk(v > 0.14, clamp((0.26 + 0.18 * v) * this.style.stride, 0.26, 0.86)); if (v > 0.02 && way < 1) r.advance(way); } if (g.visible && dt) P.update(dt, this.light ?? this.room?.light);
  }
  dispose() { this.P?.dispose(); this.here = false; }
}
const _a = new THREE.Vector3();
