// How things move here: nothing starts or stops from one picture to the next, and nothing depends on how many pictures a second there are.
export const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), smoother = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10));
export const damp = (now, to, rate, dt) => to + (now - to) * Math.exp(-rate * dt);
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// a slow wander between -1 and 1 that never repeats itself in sight; k tells one from another
export const wander = (t, k = 0) => (Math.sin(t + k * 1.7) + 0.6 * Math.sin(t * 1.63 + k * 4.1) + 0.35 * Math.sin(t * 2.71 + k * 2.3)) / 1.95;

// how far along `smooth` this is
export const unsmooth = (y) => (y <= 0 ? 0 : y >= 1 ? 1 : 0.5 - Math.sin(Math.asin(1 - 2 * y) / 3));

// something soft that follows: it leaves slowly, arrives slowly and never swings past. time = about how long it is on its way
export class Soft {
  constructor(x = 0, time = 0.25) { this.x = x; this.v = 0; this.time = time; }
  set(x) { this.x = x; this.v = 0; return x; }
  to(goal, dt, time = this.time) { if (dt <= 0) return this.x; const w = 2 / Math.max(1e-4, time), e = w * dt, k = Math.exp(-e), d = this.x - goal, q = (this.v + w * d) * dt; this.v = (this.v - w * q) * k; this.x = goal + (d + q) * k; if (Math.abs(this.x - goal) < 1e-6 && Math.abs(this.v) < 1e-5) this.set(goal); return this.x; }
  // the same for an angle: the short way round
  turn(goal, dt, time) { return this.to(this.x + wrap(goal - this.x), dt, time); }
}

// something with weight that a hand moves from 0 to 1 and back: it has to be set going, runs, and is slowed down again. sec = the time for
// the whole way. land = the speed it may still have when it gets there (a door falls into its lock, a drawer meets its stop); what is left of
// that goes into `knock`, a small swing back that dies away
export class Weight {
  constructor(x = 0) { this.x = x; this.w = 0; this.f = 0; this.knock = 0; this.kv = 0; }
  set(x) { this.x = x; this.w = this.f = this.knock = this.kv = 0; }
  get still() { return this.w === 0 && this.f === 0 && this.knock === 0; }
  // true when it has arrived in this step
  to(goal, dt, sec, { land = 0, spring = 0, on = true } = {}) {
    let there = false; const top = 1.62 / sec, gain = 7.5 / sec / sec, brake = 3.1 / sec / sec, lag = sec / 24, left = goal - this.x, s = Math.sign(left), rest = Math.max(0, Math.abs(left) - Math.max(0, this.w * s) * lag), aim = !on || !left ? 0 : s * Math.min(top, Math.sqrt((land / sec) ** 2 + 2 * brake * rest));
    if (left) { const rate = (aim - this.w) * (1 - Math.exp(-dt / lag)), most = gain * dt; this.w += Math.max(-most, Math.min(most, rate)); if (on && Math.abs(this.w) < 0.05 / sec && Math.sign(this.w || s) === s) this.w = Math.max(Math.abs(this.w), 0.05 / sec) * s; if (!on && Math.abs(this.w) < 0.02 / sec) this.w = 0;
      const x = this.x + this.w * dt; if ((goal - x) * s <= 0 && this.w * s > 0) { this.kv = -this.w * spring; this.x = goal; this.w = 0; there = true; } else this.x = Math.max(-0.02, Math.min(1.02, x)); } else this.w = 0;
    if (this.knock || this.kv) { this.kv += (-this.knock * 420 - this.kv * 17) * dt; this.knock += this.kv * dt; if (Math.abs(this.knock) < 2e-4 && Math.abs(this.kv) < 4e-3) this.knock = this.kv = 0; } return there;
  }
}
