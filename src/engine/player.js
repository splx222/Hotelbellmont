// Copied from The Third Voice (src/engine/player.js). Changed here: numbers moved to data/tuning.js, view angle 62, snapshot() and restore() for saves, no shaking after a long walk.
// First-person controller: mouse look, WASD, run/crouch, collision, footsteps by surface, head bob, camera shake/tremor, seat mode.
import * as THREE from 'three';
import { PLAYER as T, GAIT } from '../data/tuning.js';
import { Soft, damp, smooth, smoother, wander, wrap } from './motion.js';

const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _t = new THREE.Vector3();

export class Player {
  constructor(G) {
    this.G = G;
    this.camera = new THREE.PerspectiveCamera(T.view, 16 / 9, 0.04, 110); this.camera.layers.enable(3); /* REAL (world/reflect.js): what only one's own eyes see */
    this.camera.rotation.order = 'YXZ';
    this.pos = new THREE.Vector3(0, 0, 0); // feet
    this.yaw = 0; this.pitch = 0; this.roll = 0;
    this.eyeStand = T.eyeStand; this.eyeCrouch = T.eyeCrouch; this.eye = this.eyeStand;
    this.radius = T.radius; this.vel = new THREE.Vector3();
    this.crouching = false; this.running = false; this.moving = false; this.speed = 0;
    this.moveLocked = false; this.lookLocked = false;
    this.stepAcc = 0; this.bob = 0; this.shake = 0; this.tremor = 0; this.fov = T.view; this.fovBase = T.view;
    this.seat = null; this.lookTween = null; this.idle = 0; this.noise = 0; this.lastMoveT = 0;
    this.surface = 'concrete'; this.footLock = false; this.hidden = null; this.headTilt = 0;
    this.actLock = false; this.auto = null; this.actCrouch = false; this.lean = new THREE.Vector3(); this.leanT = new THREE.Vector3(); this.leaning = [new Soft(0, 0.32), new Soft(0, 0.32), new Soft(0, 0.32)]; this.nudge = 0;
    this.stats = { runTime: 0, noiseEvents: 0, idleTotal: 0, distance: 0 };
    this.listeners = [];
    // what the eyes do on top of where the body is (all of it soft: engine/motion.js)
    this.stance = new Soft(this.eyeStand, T.kneel); this.sway = new Soft(0, 0.3); this.tilt = new Soft(0, 0.28); this.rise = new Soft(0, T.stair); this.wide = new Soft(0, 0.5); this.lift = new Soft(0, 0.3); this.steps = 0; this.phase = 0; this.air = 0; this.puff = 0; this.jolt = 0; this.jv = 0; this.trip = null; this.limp = 0; this.heave = 0;
  }
  // a knock from below: a lift that starts, a heavy door that falls shut next to him
  kick(v) { this.jv += v; }
  // The body is put somewhere at once (a chair, under a bed), the eyes take their time to get there. Call it before the change.
  // first: 'side' = he turns and moves over it, then goes down (sitting) · 'down' = down first, then in (under a bed) · 'up' = up first, then away
  // via: he goes there in the first half and is behind it in the second (a keyhole); mid = what happens at that moment
  travel(sec, { first = 'side', from = null, via = null, mid = null, at = 1, nod = 0 } = {}) { const c = this.camera; this.trip = { t: 0, sec, first, via, mid, at, nod, p: (from ?? c.position).clone(), yaw: this.yaw + (this.trip ? wrap(c.rotation.y - this.yaw) : 0), pitch: c.rotation.x, roll: c.rotation.z, s: this.seat }; }
  _travel(dt, p, r) {
    const K = this.trip; K.t += dt; const k = K.t / K.sec; if (k >= 1) { this.trip = null; K.mid?.(); return; } if (K.mid && k >= K.at) { K.mid(); K.mid = null; } let h, y;
    if (K.via) { if (k < 0.55) { const e = smoother(k / 0.55); p.lerpVectors(K.p, K.via, e); r.y = this.yaw + wrap(K.yaw - this.yaw) * (1 - e); r.x += (K.pitch - r.x) * (1 - e); return; } return; }
    if (K.first === 'down') { y = smoother(k / 0.62); h = smoother((k - 0.3) / 0.7); } else if (K.first === 'fall') { h = smooth(k * 1.15); const q = Math.min(1, k / 0.78); y = q * q * q - (k > 0.78 ? 0.05 * Math.sin(((k - 0.78) / 0.22) * Math.PI) : 0); /* faster and faster, and a small knock when he is down */ } else if (K.first === 'up') { y = smoother(k / 0.86); h = smoother((k - 0.14) / 0.86); } else if (K.first === 'out') { h = smoother(k / 0.66); y = smoother((k - 0.34) / 0.66); } else { h = smoother(k / 0.84); y = smoother((k - 0.16) / 0.84); }
    p.x = K.p.x + (p.x - K.p.x) * h; p.z = K.p.z + (p.z - K.p.z) * h; p.y = K.p.y + (p.y - K.p.y) * y; r.y = this.yaw + wrap(K.yaw - this.yaw) * (1 - h); const n = smooth(k * 2) * smooth(2 - k * 2); r.x += (K.pitch - r.x) * (1 - h) - K.nod * n; r.z += (K.roll - r.z) * (1 - h);
  }

  get eyePos() { return _t.set(this.pos.x, this.pos.y + this.eye, this.pos.z); }
  get forward() { return _f.set(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch)).clone(); }
  get flatForward() { return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); }

  teleport(x, y, z, yaw) { this.pos.set(x, y, z); if (yaw !== undefined) this.yaw = yaw; this.pitch = 0; this.vel.set(0, 0, 0); this.stepAcc = 0; this.trip = null; this.rise.set(0); }
  // what a save keeps, and putting it back: position, view and stance, with nothing left over from before (speed, bob, shake)
  snapshot() { return { x: this.pos.x, y: this.pos.y, z: this.pos.z, yaw: this.yaw, pitch: this.pitch, crouch: !!this.crouchToggle }; }
  restore(s) {
    this.setSeat(null); this.hidden = null; this.lookTween = null; this.focus = null; this.lean.set(0, 0, 0); this.leanT.set(0, 0, 0); for (const q of this.leaning) q.set(0); this.nudge = 0;
    this.teleport(s.x, s.y, s.z, s.yaw); this.pitch = s.pitch || 0; this.bob = 0; this.shake = 0; this.tremor = 0; this.speed = 0;
    this.crouchToggle = this.crouching = !!s.crouch; this.running = this.moving = false; this.eye = this.stance.set(this.crouching ? this.eyeCrouch : this.eyeStand); for (const q of [this.sway, this.tilt, this.rise, this.wide, this.lift]) q.set(0); this.jolt = this.jv = this.limp = 0;
    this.fov = this.fovBase; this.camera.fov = this.fov; this.camera.updateProjectionMatrix();
    this.camera.position.set(s.x, s.y + this.eye, s.z); this.camera.rotation.set(this.pitch, this.yaw, 0);
  }
  // move: how the eyes get there (travel); without it they are there at once
  setSeat(s, move = null) { if (move) this.travel(move.sec, move); else this.trip = null; this.seat = s; if (s) { this.yaw = s.yaw; this.pitch = 0; } else if (this.G.hands) this.G.hands.setAnchor('B', null); }

  // he leans a hand's breadth towards what he takes hold of, for so long; nothing: back upright
  reach(p, far = 0.055, sec = 0.22, share = 0.16) { if (!p) { this.leanT.set(0, 0, 0); this.nudge = 0; return; } const e = this.camera.position, d = _r.copy(p).sub(e), l = d.length(); if (l < 0.05) return; this.leanT.copy(d).multiplyScalar(Math.min(far, l * share) / l); this.nudge = sec; }
  // half a step or two up to something his hand is going to; his own feet come first
  toward(p, far, sec) { const x = p.x - this.pos.x, z = p.z - this.pos.z, l = Math.hypot(x, z); this.go = l > 0.35 && !this.seat && !this.hidden ? { x: x / l, z: z / l, left: Math.min(far, l - 0.35), t: sec + 0.25 } : null; }
  // is the point inside the view cone (dot threshold) and optionally unobstructed?
  sees(point, { cos = 0.75, maxDist = 60, los = true } = {}) {
    const e = this.camera.position; _r.copy(point).sub(e); const d = _r.length(); if (d > maxDist) return false;
    _r.normalize(); const fwd = this.forward; if (fwd.dot(_r) < cos) return false;
    if (los && this.G.world && this.G.world.rayBlocked(e, point)) return false;
    return true;
  }
  // smooth scripted look toward a point (returns promise)
  lookAtPoint(point, sec = 0.8) {
    return new Promise((res) => {
      const e = this.camera.position; const d = _r.copy(point).sub(e);
      const ty = Math.atan2(-d.x, -d.z), tp = Math.atan2(d.y, Math.hypot(d.x, d.z));
      let dy = ty - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      this.lookTween = { y0: this.yaw, dy, p0: this.pitch, dp: tp - this.pitch, t: 0, d: Math.max(0.05, sec), res };
    });
  }

  update(dt) {
    const G = this.G, inp = G.input;
    // ---- look ----
    const [mx, my] = inp.take(); G.mouseDelta = [mx, my];
    if (this.lookTween) {
      const lt = this.lookTween; lt.t += dt; const k = Math.min(1, lt.t / lt.d), e = k * k * (3 - 2 * k);
      this.yaw = lt.y0 + lt.dy * e; this.pitch = lt.p0 + lt.dp * e; if (k >= 1) { this.lookTween = null; lt.res(); }
    } else if (!this.lookLocked && !this.actLock && inp.locked) {
      this.yaw -= mx * inp.sens; this.pitch -= my * inp.sens;
      this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch));
    }
    if (this.seat) { const s = this.seat; this.yaw = Math.max(s.yaw - s.yawRange, Math.min(s.yaw + s.yawRange, this.yaw)); this.pitch = Math.max((s.up ?? 0) - s.pitchRange, Math.min((s.up ?? 0) + s.pitchRange * 0.8, this.pitch)); }
    if (this.hidden) { const s = this.hidden; let d = this.yaw - s.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw = s.yaw + Math.max(-0.45, Math.min(0.45, d)); this.pitch = Math.max(-0.35, Math.min(0.35, this.pitch)); }

    // ---- move ----
    let wx = 0, wz = 0;
    const canMove = !this.moveLocked && !this.actLock && !this.seat && !this.hidden && inp.locked && !G.ui.blocking;
    if (canMove) {
      if (inp.down('KeyW')) wz -= 1; if (inp.down('KeyS')) wz += 1; if (inp.down('KeyA')) wx -= 1; if (inp.down('KeyD')) wx += 1;
      // C toggles crouching (a tap used to do nothing visible because it only crouched while held); Shift stands up.
      // Ctrl crouches while held, only when the keyboard is locked (fullscreen): otherwise Ctrl+W closes the tab.
      if (inp.pressed('KeyC')) this.crouchToggle = !this.crouchToggle;
      if (inp.pressed('ShiftLeft') || inp.pressed('ShiftRight')) this.crouchToggle = false;
      this.crouching = !!this.crouchToggle || (inp.kbLocked && (inp.down('ControlLeft') || inp.down('ControlRight')));
    } else if (this.hidden) this.crouching = true;
    else if (this.actLock) this.crouching = this.actCrouch;
    const wish = Math.hypot(wx, wz);
    const body = G.me?.body; // Changed here: wounds and breath (systems/body.js)
    this.running = canMove && wish > 0 && (inp.down('ShiftLeft') || inp.down('ShiftRight')) && !this.crouching && wz <= 0.01 && (!body || body.canRun);
    const deep = (this.wet = G.hotel?.water?.(this.pos) ?? 0); if (deep > 0.75) this.crouching = false; // Changed here: wading
    const target = (deep > 0.1 ? Math.max(T.wadeMin, 1 - deep * T.wade) : 1) * (this.crouching ? T.crouch : this.running ? T.run : T.walk) * (body?.pace ?? 1);
    const sinY = Math.sin(this.yaw), cosY = Math.cos(this.yaw);
    let tvx = 0, tvz = 0;
    if (wish > 0) { const nx = wx / wish, nz = wz / wish; tvx = (nx * cosY + nz * sinY) * target; tvz = (-nx * sinY + nz * cosY) * target; }
    if (this.go) { const g = this.go; g.t -= dt; if (wish > 0 || !canMove || g.t <= 0 || g.left < 0.01) this.go = null; else { const v = Math.min(1.9, 0.25 + g.left * 6.5); tvx = g.x * v; tvz = g.z * v; g.left -= (this.vel.x * g.x + this.vel.z * g.z) * dt; } }
    if (this.actLock && this.auto) { tvx = this.auto.vx; tvz = this.auto.vz; }
    const acc = 1 - Math.exp(-dt * (wish > 0 || this.go || (this.auto && (tvx || tvz)) ? T.accel : T.decel));
    this.vel.x += (tvx - this.vel.x) * acc; this.vel.z += (tvz - this.vel.z) * acc;
    const sp = Math.hypot(this.vel.x, this.vel.z); this.speed = sp; this.moving = sp > 0.25;
    if (sp > 0.01) {
      const steps = Math.ceil(sp * dt / 0.12), sdt = dt / steps;
      for (let i = 0; i < steps; i++) { this.pos.x += this.vel.x * sdt; this.pos.z += this.vel.z * sdt; G.world.resolve(this.pos, this.radius, T.height); }
    }
    // ground following (stairs/ramps)
    const gy = G.world.groundAt(this.pos.x, this.pos.z, this.pos.y);
    if (gy !== null) { const dy = gy - this.pos.y, m = Math.sign(dy) * Math.min(Math.abs(dy), dt * 7); this.pos.y += m; if (Math.abs(dy) < 0.6) this.rise.x = Math.max(-0.4, Math.min(0.4, this.rise.x - m)); /* the foot is on the next step, the eyes come after it */ }
    this.surface = deep > 0.02 ? 'water' : G.world.surfaceAt(this.pos.x, this.pos.z);

    // ---- stats / noise ----
    this.noise = this.moving ? (this.running ? 1 : this.crouching ? 0.1 : 0.35) : 0;
    if (this.running && this.moving) this.stats.runTime += dt;
    if (!this.moving && !this.seat) { this.idle += dt; this.stats.idleTotal += dt; } else this.idle = 0;
    if (this.moving) this.stats.distance += sp * dt;

    // ---- footsteps ----
    if (this.moving && !this.footLock) {
      const stride = this.running ? T.strideRun : this.crouching ? T.strideCrouch : T.strideWalk;
      this.stepAcc += sp * dt;
      if (this.stepAcc > stride) {
        this.stepAcc = 0; this.steps++; const v = this.running ? 0.95 : this.crouching ? 0.2 : 0.55;
        G.audio.step(this.surface, { vol: v, reverb: 0.2 });
        G.onFootstep && G.onFootstep(this.surface, this.running);
      }
    }
    // ---- head bob / shake ----
    // One step of the sway is one step of the feet: the head is lowest when a foot lands (that is when it is heard) and highest, and furthest to
    // that side, when the body passes over it. How big it is follows the way he goes, so it comes with the first step and dies away with the last.
    const stride = this.running ? T.strideRun : this.crouching ? T.strideCrouch : T.strideWalk, W = this.running ? GAIT.run : this.crouching ? GAIT.crouch : GAIT.walk;
    if (this.moving) { this.phase += (sp * dt) / stride; const off = this.steps + Math.min(1, this.stepAcc / stride) - this.phase; if (Math.abs(off) > 1.2) this.phase += off; else this.phase = damp(this.phase, this.phase + off, 14, dt); }
    this.sway.to(this.moving && !this.footLock ? W.up * Math.min(1, sp / 1.1) : 0, dt); const A = this.sway.x, side = Math.sin(Math.PI * this.phase) * A * W.side; this.bob = Math.PI * this.phase;
    this.eye = this.stance.to(this.crouching ? this.eyeCrouch : this.eyeStand, dt); this.rise.to(0, dt);
    // breath: hardly there at rest, deep and quick when he has run or is hurt
    this.puff = damp(this.puff, body ? Math.min(1, Math.max(1 - body.wind / Math.max(0.1, body.most), body.tired > 0 ? 0.35 : 0, body.wound * 0.3)) : 0, 0.8, dt); this.air += dt * 2 * Math.PI * (0.22 + 0.42 * this.puff); const br = Math.sin(this.air) * (0.0022 + 0.0085 * this.puff);
    const heave = this.heave; this.heave = 0; /* a lift says it anew in every moment (world/lifts.js) */
    this.jv += (-this.jolt * 340 - this.jv * 13) * dt; this.jolt += this.jv * dt; if (Math.abs(this.jolt) < 1e-5 && Math.abs(this.jv) < 1e-4) this.jolt = this.jv = 0;
    this.shake = Math.max(0, this.shake - dt * 0.9);
    const tm = G.time;
    const trem = this.tremor, sh = this.shake * this.shake * 1.3, z = (f, k) => wander(tm * f, k);
    const ox = side + (Math.sin(tm * 31) * 0.003 + Math.sin(tm * 47) * 0.002) * trem * 3 + z(38, 1) * 0.013 * sh;
    const oy = -(Math.cos(2 * Math.PI * this.phase) + 0.16 * Math.cos(4 * Math.PI * this.phase)) * A + br + this.jolt + this.rise.x + this.lift.to(heave, dt) - Math.max(0, Math.sin(this.bob)) * this.limp + (Math.sin(tm * 37) * 0.002) * trem * 3 + z(43, 2) * 0.018 * sh;
    let ex = this.pos.x, ey = this.pos.y + this.eye, ez = this.pos.z;
    if (this.nudge > 0 && (this.nudge -= dt) <= 0) this.leanT.set(0, 0, 0); ['x', 'y', 'z'].forEach((q, i) => { this.lean[q] = this.leaning[i].to(this.leanT[q], dt); });
    if (this.seat) { ex = this.seat.pos.x + this.lean.x; ey = this.seat.pos.y + this.lean.y; ez = this.seat.pos.z + this.lean.z; }
    else { ex += this.lean.x; ey += this.lean.y; ez += this.lean.z; } // standing: the body leans toward what the hand reaches for
    const cam = this.camera;
    cam.position.set(ex + cosY * ox, ey + oy, ez - sinY * ox);
    this.tilt.to(this.moving ? -wx * 0.012 : 0, dt);
    cam.rotation.set(this.pitch + Math.cos(2 * Math.PI * this.phase) * A * 0.045 + br * 0.5 + Math.sin(tm * 41) * 0.0015 * trem * 3 + z(35, 3) * 0.008 * sh, this.yaw, this.roll + this.headTilt + (this.seat?.roll ?? 0) + this.tilt.x - side * 0.14 + Math.sin(tm * 29) * 0.002 * trem * 3 + z(29, 4) * 0.007 * sh);
    if (this.trip) this._travel(dt, cam.position, cam.rotation);
    if (this.glance) cam.rotation.set(this.glance.pitch, this.glance.yaw, 0); // for an eighth of a second he sees what is behind him (creatures/setpieces.js)
    // focus: the view slowly closes in on something that matters (a face, the figure at the end of the corridor); null lets go
    const fovT = this.focus ? this.focus : this.fovBase + this.wide.to(this.running && this.moving ? T.viewRun : 0, dt);
    this._fovRate = (this._fovRate ?? 6) + ((this.focus ? 0.8 : this.fov < this.fovBase - 1.5 ? 2.2 : 12) - (this._fovRate ?? 6)) * (1 - Math.exp(-dt * 4));
    this.fov += (fovT - this.fov) * (1 - Math.exp(-dt * this._fovRate)); /* a fright: the picture jumps closer and lets go again (creatures/frights.js) */ this.punch = Math.max(0, (this.punch ?? 0) - dt * 1.7); const fv = this.fov - 15 * this.punch * this.punch; if (Math.abs(cam.fov - fv) > 0.01) { cam.fov = fv; cam.updateProjectionMatrix(); }
    // tremor decays toward G.fear
    this.tremor += ((G.fear ?? 0) - this.tremor) * (1 - Math.exp(-dt * 1.5));
  }
}
