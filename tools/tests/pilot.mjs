// Plays the script without a picture: goes where it is told on the ways people use (companion/way.js), opens doors, rides lifts, picks up,
// reads, answers, and writes down every line that was spoken. For the tests of the scenes.
import * as THREE from 'three';
import { game } from './headless.mjs';
import { route, openDoor } from '../../src/companion/way.js';

export class Pilot {
  constructor(scene, seed = 1, o = {}) { this.G = game(scene, seed, { free: false, story: true, ...o }); this.dt = o.dt ?? 0.05; this.logs = [this.S.log]; }
  // everything said so far, also before a change of scene
  get lines() { return this.logs.flat().map((l) => l.id ?? l); }
  get S() { return this.G.me.story; }
  get D() { return this.G.me; }
  get P() { return this.G.player; }
  get H() { return this.G.hotel; }
  get log() { return this.S.log; }
  step(n = 1) { for (let i = 0; i < n; i++) { this.G.step(this.dt); this.G.input.endFrame(); if ((this.n = (this.n ?? 0) + 1) % 10 === 0 && this.H && !this.G.film?.own) this.H.look(this.P.camera, this.dt * 10); if (this.S.log !== this.logs.at(-1)) this.logs.push(this.S.log); } }
  run(sec, until) { for (let t = 0; t < sec; t += this.dt) { this.step(); if (until?.()) return true; } return !until; }
  look(x, y, z) { const e = this.P.eyePos; this.P.yaw = Math.atan2(e.x - x, e.z - z); this.P.pitch = Math.atan2(y - e.y, Math.hypot(x - e.x, z - e.z)); return this; }
  // walk: false when there is no way
  go(x, z, y = this.P.pos.y, o = {}) {
    if (this.P.seat) this.D.up(); const w = route(this.G, this.P.pos, { x, y, z }); if (!w) return false; let guard = 0; const moved = this.H.moved ?? 0;
    for (const q of w) { for (;;) { const p = this.P.pos, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (++guard > 9000) return false; if ((this.H.moved ?? 0) !== moved) return true; /* the corridor of floor 0 was moved, and he in it: whoever sends him looks again */ if (q.L && d < 1 && !openDoor(this.H, q.L)) { this.step(); if (d < 0.4) continue; } const s = Math.min(d, (o.speed ?? 1.9) * this.dt); if (d > 1e-3) { p.x += (dx / d) * s; p.z += (dz / d) * s; this.P.yaw = Math.atan2(-dx, -dz); } p.y += Math.max(-0.2, Math.min(0.2, q.y - p.y)); this.step(); if (o.until?.()) return true; if (d - s < 0.05) break; } } return true;
  }
  // into a lift, to a floor, and out
  ride(id, area, o = {}) {
    let l = this.H.lifts[id]; const L = () => (l = this.H.lifts[id]); /* the game may be another one after each step (stress.mjs) */ const here = l.stops.find((s) => s.area === this.H.area); if (!here) throw new Error(`${id} doesn't stop at ${this.H.area}`); if (l.at.area !== this.H.area) l.go(here); this.run(60, () => L().state === 'idle' && l.at.area === this.H.area && l.open > 0.9); const d = l.out(0, 1.3); this.go(d[0], d[1]); this.P.pos.set(l.x, l.y, l.z); this.step(5); L();
    this.D.lift(l, l.stops.find((s) => s.area === area)); if (o.stay) return l; const ok = this.run(o.max ?? 240, () => L().state === 'idle' && l.at.area === area && l.open > 0.9); const e = l.out(0, 1.4); this.P.pos.set(e[0], l.y, e[1]); this.step(4); return ok;
  }
  // everything that is being said, until it has been quiet for `quiet` seconds
  hear(max = 60, quiet = 3) { let q = 0; for (let t = 0; t < max; t += this.dt) { this.step(); q = this.S.talking() ? 0 : q + this.dt; if (q > quiet) return true; } return false; }
  take(id) { for (const b of this.H.built.values()) for (const R of b.A.rooms) for (const l of R.things?.loose ?? []) if (l.id === id) return this.D.take(l); return false; }
  read(id) { this.D.open(id); this.step(2); return this; }
  device(room, kind) { const d = this.S.device(room, kind); if (!d) throw new Error(`no ${kind} in ${room}`); return d; }
  use(room, kind) { return this.D.use(this.device(room, kind)); }
  heard(...ids) { return ids.filter((id) => !this.S.heard[id]); }
}
export { THREE };
