// Keeps the game smooth on slow computers and on browsers that draw with the small chip in the processor (Firefox and Zen do on laptops). Such a chip begins
// with a lighter picture at once; whatever is still too much goes step by step: smoothed edges, the world outside in full size, the softest shadows, the
// finest effects, then lines. A step that does not help is taken back. A small chip also draws in an even beat (every second picture of a 144 Hz screen, say): 72
// even pictures a second look calmer than something that jumps between 60 and 144.
// What was found is kept for the next time, for this computer and these lines.
const KEY = 'hotel-bellmont.pace3', LOW = 53, SPAN = 2.5, RATES = [60, 72, 75, 90, 100, 120, 144, 165, 180, 240]; // pictures a second that are too few; seconds that are looked at in one go
// out = how large the world outside the windows is drawn
export const STEPS = [{ smooth: 4, scale: 1, fine: 2, out: 1 }, { smooth: 2, scale: 1, fine: 1, out: 0.75 }, { smooth: 0, scale: 1, fine: 1, out: 0.6 }, { smooth: 0, scale: 0.86, fine: 1, out: 0.5 }, { smooth: 0, scale: 0.86, fine: 0, out: 0.5 }, { smooth: 0, scale: 0.72, fine: 0, out: 0.5 }, { smooth: 0, scale: 0.6, fine: 0, out: 0.4 }];
export const isWeak = (card) => /intel|iris|uhd|vega|radeon\(tm\) graphics|basic render|swiftshader|llvmpipe|mali|adreno|powervr/i.test(card) && !/\barc\b/i.test(card), GUESS = 2;
export class Pace {
  constructor(renderer) { this.R = renderer; this.t = this.n = this.bad = 0; this.before = 0; this.rest = 3; this.good = 0; this.wait = 0; this.weak = isWeak(this.card()); this.beat = 1 / 60; this.gaps = []; this.last = this.seen = 0; let k = this.weak ? GUESS : 0; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.card === this.card() && s.lines === renderer.lines) k = s.step; } catch (e) {} if (STEPS[k] && k) renderer.setPace(k); }
  card() { const c = this.R.gl.getContext(); return (this.name ??= String(c.getParameter(c.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? c.RENDERER))); }
  keep() { try { localStorage.setItem(KEY, JSON.stringify({ card: this.card(), lines: this.R.lines, step: this.R.pace })); } catch (e) {} }
  // he chose other lines in the settings: begin again
  again() { this.t = this.n = this.bad = this.before = this.good = this.wait = 0; this.tried = false; this.rest = 1.5; const k = this.weak ? GUESS : 0; if (this.R.pace !== k) this.R.setPace(k); this.keep(); }
  // t: the time of this picture of the screen, in ms. Is it one to be drawn? How often the screen shows one is found out on the way
  due(t) {
    if (!this.weak) return true; const gap = t - this.seen; this.seen = t; if (gap > 2 && gap < 60) { this.gaps.push(gap); if (this.gaps.length >= 90) { const g = this.gaps.sort((a, b) => a - b)[18], hz = RATES.reduce((a, b) => (Math.abs(b - 1000 / g) < Math.abs(a - 1000 / g) ? b : a)); this.hz = hz; this.beat = Math.ceil((0.0124 * this.hz) - 1e-6) / this.hz; this.gaps = []; } }
    if (t - this.last < this.beat * 1000 - 500 / (this.hz ?? 60) && t >= this.last) return false; this.last = t; return true;
  }
  get low() { return this.weak ? 0.9 / this.beat : LOW; }
  // real: how long the last picture took. Only while one plays: at the title, in the pause and while something is loading it says nothing
  tick(real, playing) {
    if (!playing || real > 0.25) { this.t = this.n = 0; this.rest = Math.max(this.rest, 1); return; } if (this.wait > 0) { this.wait -= real; return; } if (this.rest > 0) { this.rest -= real; return; }
    this.t += real; this.n++; if (this.t < (this.weak ? SPAN * 0.6 : SPAN)) return; const span = this.t, f = this.n / this.t; this.t = this.n = 0;
    if (this.before) { const was = this.before; this.before = 0; if (f < was * 1.03) { this.R.setPace(this.R.pace - 1); this.wait = 40; return this.keep(); } this.keep(); }
    if (this.up) { this.up = false; if (f < this.low) { this.R.setPace(this.R.pace + 1); return this.keep(); } this.tried = false; this.keep(); }
    if (f >= this.low) { this.bad = 0; this.good += span; /* it has gone well for long, perhaps something else was in the way before: one try at the better picture */ if (this.good > 75 && !this.tried && this.R.pace > 0) { this.good = 0; this.tried = this.up = true; this.rest = 0.7; this.R.setPace(this.R.pace - 1); } return; }
    this.good = 0; if (++this.bad < 2) return; this.bad = 0; if (this.R.pace >= STEPS.length - 1) { this.wait = 40; return this.keep(); }
    this.before = f; this.rest = 0.7; this.R.setPace(this.R.pace + 1);
  }
}
