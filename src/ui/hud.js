// Two small drawings in the corner, without a word: how loud he is, and under it his own body. White is well, yellow a light wound, red a serious one, red with black stripes: broken.
// The figure is seen from behind, as he stands himself: his left arm is on the left.
import { settings } from '../systems/settings.js';
import { DIN } from '../data/tuning.js';

const NS = 'http://www.w3.org/2000/svg', el = (tag, a, up) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); up?.append(e); return e; };
const turned = (d) => d.replace(/([\d.]+) ([\d.]+)/g, (m, x, y) => `${+(48 - x).toFixed(1)} ${y}`); // the other side
const ARM = 'M13.6 21.6 C10.8 22.8 10 26 9.6 30 C9.1 36 7.4 41 6.6 47 L5.4 56 C4.9 59.4 8.1 59.8 8.8 57 L11.2 48 C12.6 42 14.2 37 14.3 32 Z', LEG = 'M15 54.8 L23.3 54.8 C23.5 62 22.7 69 22 75 C21.6 82 20.7 90 20.2 98 C20.2 101.4 14 101.6 14.3 98.4 C15.3 90 14.4 83 14.3 76 C14.1 69 14 61 15 54.8 Z';
export const MAN = { head: 'M24 1.5 C28.4 1.5 30.3 5 29.9 9 C29.5 13 27 16.2 24 16.2 C21 16.2 18.5 13 18.1 9 C17.7 5 19.6 1.5 24 1.5 Z', torso: 'M21.6 17.4 L26.4 17.4 C27 19.4 30.2 19.4 32.6 21 C33.6 28 31.6 35 31.3 40 C31.1 45 33 48 33 53 L15 53 C15 48 16.9 45 16.7 40 C16.4 35 14.4 28 15.4 21 C17.8 19.4 21 19.4 21.6 17.4 Z', armL: ARM, armR: turned(ARM), legL: LEG, legR: turned(LEG) };
const MID = { head: [24, 9], torso: [24, 36], armL: [9.5, 38], armR: [38.5, 38], legL: [18, 78], legR: [30, 78] };
const BARS = 9, LOUDEST = DIN.full; // m: running on tile (C7)
export class Hud {
  constructor(G) {
    this.G = G; this.box = document.getElementById('hud'); this.level = 0; this.on = false;
    this.bars = Array.from({ length: BARS }, (_, i) => { const h = 3 + (13 * i) / (BARS - 1); return el('rect', { x: i * 5, y: 16 - h, width: 3, height: h }, document.getElementById('loud')); });
    { const m = document.getElementById('man'), p = el('pattern', { id: 'broken', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, el('defs', {}, m)); el('rect', { width: 6, height: 6, fill: '#e3242b' }, p); el('rect', { width: 2.7, height: 6, fill: '#0a0304' }, p); }
    this.parts = {}; for (const [k, d] of Object.entries(MAN)) this.parts[k] = el('path', { d }, document.getElementById('man'));
  }
  // something has got him: claws tear over the whole picture; the figure grows, the place burns red, three cuts go through it, and it stays yellow or red
  claws(calm) { const s = document.getElementById('claws'); s.replaceChildren(); const x = 25 + Math.random() * 30, t = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < 4; i++) { const a = x + i * 9.5, y0 = 8 + Math.abs(i - 1.4) * 7, y1 = 90 - Math.abs(i - 1.6) * 9, b = a - t * 17, m = (a + b) / 2 + 3 * t, w = 1.5 - Math.abs(i - 1.5) * 0.35; el('path', { d: `M${a} ${y0} Q${m - w} ${(y0 + y1) / 2} ${b} ${y1} Q${m + w} ${(y0 + y1) / 2} ${a} ${y0} Z`, style: `animation-delay:${i * 0.035}s` }, s); } s.classList.remove('on'); void s.getBoundingClientRect(); s.classList.toggle('calm', !!calm); s.classList.add('on'); }
  struck(part) {
    const [x, y] = MID[part] ?? MID.torso, m = document.getElementById('man'), p = this.parts[part]; m.querySelectorAll('.cuts').forEach((q) => q.remove()); m.querySelectorAll('.struck').forEach((q) => q.classList.remove('struck')); const g = el('g', { class: 'cuts' }, m); for (const k of [-1, 0, 1]) el('path', { d: `M${x + 6 + k * 4} ${y - 9} L${x - 5 + k * 4} ${y + 9}` }, g);
    for (const q of [this.box, p]) { q.classList.remove('struck'); void q.getBoundingClientRect(); q.classList.add('struck'); } clearTimeout(this.over); this.over = setTimeout(() => { this.box.classList.remove('struck'); p.classList.remove('struck'); g.remove(); }, 4200);
  }
  // while he walks about himself: not in the car, the pictures, a menu, a faint or at the very end
  get shown() { const G = this.G; return !!(G.started && !G.paused && !G.ui.open && G.hotel && G.me && !G.film && !G.over && !G.me.swoon && !(G.dark > 0.5)); }
  update(dt) {
    const on = this.shown, D = this.G.me, hit = D?.body?.hit; if (hit && hit !== this.felt) { this.felt = hit; this.owed = hit.part; this.claws(settings.calm); } if (!hit) this.felt = null; if (on !== this.on) { this.on = on; this.box.classList.toggle('on', on); } if (!on) return;
    if (this.owed) { this.struck(this.owed); this.owed = null; } /* he may have lain on the floor when it happened: then it is shown as he comes to */
    const now = D.noise.now(), was = this.level; this.level += (now - was) * (1 - Math.exp(-dt * (now > was ? 22 : 3.2)));
    { const hot = this.level > (this.hot ? DIN.calm : DIN.high); if (hot !== this.hot) { this.hot = hot; document.getElementById('loud').classList.toggle('hot', hot); } } /* red near its end (the owner, 25 Dec 2026) */
    const n = BARS * Math.min(1, this.level / LOUDEST) ** 0.8; this.bars.forEach((b, i) => { const o = (0.24 + 0.76 * Math.max(0, Math.min(1, n - i))).toFixed(2); if (b._o !== o) b.style.opacity = b._o = o; });
    for (const k in this.parts) { const w = D.body.marks[k] ?? 0, p = this.parts[k]; if (p._w !== w) { p._w = w; p.classList.remove('hurt1', 'hurt2', 'hurt3'); if (w) p.classList.add('hurt' + w); } }
  }
}
