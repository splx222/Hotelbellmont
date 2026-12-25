// Somebody who plays the hotel on his own feet, without a picture and without helping the story along: walks (real keys, real walls), looks
// at things, rides lifts, stops, sits, runs when he is frightened. For the test of the creatures (night.test.mjs).
import { Pilot, THREE } from './pilot.mjs';
import { route, openDoor } from '../../src/companion/way.js';
import { rng } from '../../src/world/atlas.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export class Wanderer extends Pilot {
  // nerve: how he takes it. calm: stands still · normal · nervous: runs from everything
  constructor(scene, seed, o = {}) { super(scene, seed, o); this.r = rng('walk ' + scene + seed); this.nerve = o.nerve ?? 'normal'; this.keys = this.G.input.keys; this.seen = []; this.loads = 0; this.minutes = 0; }
  get X() { return this.D.director; } get M() { return this.X.mind; }
  roll(a, b) { return a + (b - a) * this.r(); }
  key(k, on) { if (on) this.keys.add(k); else this.keys.delete(k); }
  stop() { this.key('KeyW', false); this.key('ShiftLeft', false); }
  // one step of the game; he notices what his eyes would notice
  tick() {
    this.step(); const M = this.M, h = M.head(); if (M.lastKlak !== this.lastKlak) { this.lastKlak = M.lastKlak; if (this.r() < 0.55) this.turn = { p: M.klakAt, t: 1.8 }; } // he looks where the sound came from
    if (this.turn) { if ((this.turn.t -= this.dt) < 0) this.turn = null; else { this.look(this.turn.p.x, this.turn.p.y, this.turn.p.z); } }
    if (h && M.act && M.seen(0.6)) { if (this.eye !== M.act) { this.eye = M.act; this.seen.push({ t: this.X.t, id: M.act.id, d: M.flat(h) }); this.scared(); } } else if (!M.act) this.eye = null; if (this.gazing) { const e = this.P.eyePos, q = M.head(); if (q && M.act === this.gazing) { this.look(q.x, q.y, q.z); return true; } this.gazing = null; } return false;
  }
  scared() { const k = this.r(); this.flee = 0; if (this.nerve === 'calm' || (this.nerve === 'normal' && k < 0.6)) { this.gazing = this.M.act; } else if (this.nerve === 'nervous' || k < 0.85) this.flee = this.roll(3, 7); }
  wait(sec) { this.stop(); for (let t = 0; t < sec; t += this.dt) { this.tick(); if (!this.gazing && !this.turn && this.r() < this.dt * 0.4) { this.P.yaw += this.roll(-1.4, 1.4); this.P.pitch = this.r() < 0.25 ? this.roll(0.4, 0.9) : this.roll(-0.4, 0.1); } } }
  // to a point, along the ways people use. Gives up when something is in the way
  walk(x, z, y = this.P.pos.y) {
    const w = route(this.G, this.P.pos, { x, y, z }); if (!w) return false; const area = this.H.area; let stuck = 0, last = this.P.pos.clone();
    for (const q of w) for (let t = 0; t < 14; t += this.dt) {
      const p = this.P.pos, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (this.H.area !== area || this.H.riding) { this.stop(); return false; } if (d < 0.3) break; if (q.L && d < 1.1 && !openDoor(this.H, q.L)) { this.stop(); this.tick(); continue; }
      if (this.gazing || this.turn) { this.stop(); this.tick(); continue; } this.flee = Math.max(0, (this.flee ?? 0) - this.dt); const to = Math.atan2(-dx, -dz), off = wrap(to - this.P.yaw); this.P.yaw += off * Math.min(1, this.dt * 9); this.P.pitch += ((this.up ? 0.6 : -0.08) - this.P.pitch) * this.dt * 4; if (this.r() < this.dt * 0.05) this.up = !this.up && this.r() < 0.4; this.key('KeyW', Math.abs(off) < 0.7); this.key('ShiftLeft', this.flee > 0); this.tick();
      stuck = last.distanceTo(p) < 0.02 ? stuck + this.dt : 0; last.copy(p); if (stuck > 1.2) { this.stop(); return false; }
    }
    this.stop(); return true;
  }
  // a room of this floor, or another floor
  room() { const l = [...this.H.built.get(this.H.area).A.rooms].filter((R) => R.kind === 'room' && !this.D.lock?.({ B: { room: R } }) && R.cells[0]); return l[Math.floor(this.r() * l.length)]; }
  floor(list) { const here = this.H.area, l = list.filter(([, a]) => a !== here); const [lift, area] = l[Math.floor(this.r() * l.length)]; try { this.stop(); return this.ride(lift, area, { max: 90 }); } catch { return false; } }
  // minutes of it
  play(min, floors) { const end = this.X.t + min * 60; let next = this.X.t + this.roll(150, 330); while (this.X.t < end) { const t0 = this.X.t; if (this.X.t > next && !this.M.act && floors.length) { next = this.X.t + this.roll(200, 420); this.floor(floors); } const R = this.room(), c = R.cells[Math.floor(this.r() * R.cells.length)]; this.walk(this.roll(c.x0 + 0.5, c.x1 - 0.5), this.roll(c.z0 + 0.5, c.z1 - 0.5), c.y ?? this.P.pos.y); this.wait(this.roll(1, 14)); if (this.X.t - t0 < 0.5) this.wait(1); } }
}
export { THREE };
