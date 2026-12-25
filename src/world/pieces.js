// Furniture and the things in a room that react. Every function here becomes a method of Furnished: F.bed(F.w(2), {...}).
import { dice, among, skin, hoop } from './shapes.js';
import { Furnished } from './furnish.js';
import { Frame } from './kit.js';
import { ratio } from './atlas.js';
import { put, spread } from './things.js';
import { edgeOf } from './layout.js';

export const DRAWN = {}; // the bare drawings, for the few places that need a piece without a room
export const piece = (name, draw) => { DRAWN[name] = draw; if (Object.hasOwn(Furnished.prototype, name)) throw new Error(`there are two pieces called ${name}`); Furnished.prototype[name] = function (place, o = {}) { return this.build(name, place, o, draw); }; };
const PI = Math.PI, legs = (K, x0, z0, x1, z1, h, t = 0.045, c = 'wood') => { for (const x of [x0, x1 - t]) for (const z of [z0, z1 - t]) K.box(x, 0, z, x + t, h, z + t, c, 't'); };

// ---------------- things, prints, floors ----------------
piece('thing', (K, o) => { put(K, [o.t, o], 0, 0, 0); });
Furnished.prototype.lay = function (at, t, o = {}) { return this.thing(at, { ...o, t }); }; // F.lay(desk.on(0.2), 'cup')


piece('stain', (K, o, F, f) => { F.tk.at(f).print(o.p ?? 'stain', 0, o.y ?? 0.012, 0, o.w ?? 0.9, o.d ?? o.w ?? 0.9, o.face ?? 't', o.c ?? '#ffffff'); });
piece('sign', (K, o) => { const w = o.w ?? 0.6, h = w / ratio(o.p), g = 0.012; K.box(-w / 2 - g, -h / 2 - g, 0, w / 2 + g, h / 2 + g, 0.009, o.c ?? 'trim', 'n'); K.box(-w / 2, -h / 2, 0.009, w / 2, h / 2, 0.014, o.c ?? 'trim', 'n'); K.print(o.p, 0, 0, 0.0155, w, h); if (w > 0.3) for (const s of [-1, 1]) K.bar('z', 0.009, 0.0135, 0, s * (w / 2 + g * 0.5), 0.004, 'brass', 6); });
// a paper on the wall that can be read: a print and the spot that is looked at. read = the spot alone, over something drawn elsewhere
piece('document', (K, o, F, f) => F.dev(f, { kind: 'document', doc: o.doc, push: true, sec: 0.1, sound: { on: 'paper' }, box: [-o.w / 2, -o.h / 2, 0, o.w / 2, o.h / 2, 0.02] }));
Furnished.prototype.read = function (at, doc, w, h) { return this.document(at, { doc, w, h }); }; Furnished.prototype.notice = function (at, p, w, doc) { this.sheet(at, { p, w }); return this.read(at, doc, w + 0.03, w / ratio(p) + 0.03); };
piece('sheet', (K, o) => { const w = o.w ?? 0.22; K.print(o.p, 0, 0, 0.004, w, w / ratio(o.p)); K.block(0, w / ratio(o.p) / 2 - 0.012, 0.007, 0.012, 0.012, 0.006, 'red'); }); // pinned to the wall
piece('runner', (K, o) => { const w = o.w ?? 1.1, l = o.l; K.box(-w / 2, 0, -l / 2, w / 2, 0.005, l / 2, o.c ?? 'cloth2', 'wens'); for (const s of [-1, 1]) K.box(s * (w / 2 - 0.09) - 0.03, 0, -l / 2, s * (w / 2 - 0.09) + 0.03, 0.0066, l / 2, o.c2 ?? 'brass', 'wens'); });

// ---------------- windows with nothing behind them ----------------
// o: pic, c = colour of the curtains (null = none), shut, then
Furnished.prototype.view = function (o = {}) {
  this.hasWindow = true; const R = this.R, c = R.cells.reduce((a, b) => ((b.x1 - b.x0) * (b.z1 - b.z0) > (a.x1 - a.x0) * (a.z1 - a.z0) ? b : a)), g = edgeOf(c, R.falseWindow.edge); return this.pane(this.wall(R.falseWindow.edge, (g.lo + g.hi) / 2, c.i, 0.9), { framed: true, ...o });
};

// ---------------- devices of a hotel room ----------------
piece('box', (K, o, F, f) => { const w = o.w ?? 0.3, d = o.d ?? 0.22, h = o.h ?? 0.14, c = o.c ?? 'wood'; K.block(0, 0, 0, w, 0.01, d, c); for (const s of [-1, 1]) { K.box(s < 0 ? -w / 2 : w / 2 - 0.012, 0.01, -d / 2, s < 0 ? -w / 2 + 0.012 : w / 2, h, d / 2, c, 'b'); K.box(-w / 2 + 0.012, 0.01, s < 0 ? -d / 2 : d / 2 - 0.012, w / 2 - 0.012, h, s < 0 ? -d / 2 + 0.012 : d / 2, c, 'bwe'); } const g = K.f; K.f = new Frame(g.rel(0, 0.0105, 0)); spread(K, o.in ?? [], w - 0.05, d - 0.05); K.f = g; if (o.floor && h > 0.38) K.solid(-w / 2, -d / 2, w / 2, d / 2, h + 0.02); return F.dev(f, { kind: o.kind ?? 'box', on: o.on, then: o.then, sec: 0.45, sound: { on: o.snd ?? 'wood', off: 'thud', loop: o.loop, vol: 0.4 }, box: [-w / 2, 0, -d / 2, w / 2, h + 0.03, d / 2 + 0.01], parts: [{ at: [0, h, -d / 2], turn: ['x', -1.85], draw: (K) => { K.box(-w / 2, 0, 0, w / 2, 0.018, d, o.lid ?? c); if (o.cell) K.print(o.cell, 0, 0.0195, d / 2, Math.min(w, d) * 0.8, Math.min(w, d) * 0.8 / ratio(o.cell), 't'); } }] }); });
// things one can only nudge: they give a sound, or swing, and come to rest
Furnished.prototype.nudge = function (f, kind, box, sound, parts = [], o = {}) { return this.dev(f, { kind, box, sound: { on: sound }, push: true, sec: o.sec ?? 0.18, parts, then: undefined, id: o.id }); };
piece('deskBell', (K, o, F, f) => { K.cyl(0, 0, 0.055, 0, 0.014, 'black'); K.cyl(0, 0, 0.048, 0.014, 0.05, 'brass', { r2: 0.016 }); return F.nudge(f, 'bell', [-0.06, 0, -0.06, 0.06, 0.09, 0.06], 'bell', [{ at: [0, 0.05, 0], slide: [0, -0.008, 0], draw: (K) => K.cyl(0, 0, 0.009, 0, 0.018, 'brass', { n: 6 }) }]); });
piece('carton', (K, o) => { const w = o.w ?? 0.45, h = o.h ?? 0.34, d = o.d ?? 0.36; K.block(0, 0, 0, w, h, d, o.c ?? '#a8845a'); K.block(0, h, 0, 0.05, 0.001, d, '#c8a878'); if (o.p) K.print(o.p, 0, h / 2, d / 2 + 0.0015, 0.2, 0.2 / ratio(o.p)); if (h > 0.38) K.solid(-w / 2, -d / 2, w / 2, d / 2, h); K.shelf(h + 0.001); });
piece('ladder', (K, o) => { const h = o.h ?? 1.7; for (const s of [-1, 1]) for (const z of [0, 1]) { const x = s * (0.24 - z * 0), a = z ? 0.5 : 0; K.quad([x - 0.02, 0, a + 0.02], [x + 0.02, 0, a + 0.02], [x + 0.02, h, 0.27], [x - 0.02, h, 0.27], 'wood2'); K.quad([x + 0.02, 0, a - 0.02], [x - 0.02, 0, a - 0.02], [x - 0.02, h, 0.23], [x + 0.02, h, 0.23], 'wood2'); } for (let i = 1; i < 6; i++) K.block(0, (i * h) / 6.2, 0.5 - (i / 6.2) * 0.25, 0.5, 0.025, 0.07, 'wood2'); K.solid(-0.28, 0, 0.28, 0.52, h); });
piece('screen', (K, o) => { const n = o.n ?? 3, w = 0.5; for (let i = 0; i < n; i++) { const g = K.f; K.f = new Frame(g.rel((i - (n - 1) / 2) * w * 0.93, 0, i % 2 ? 0.1 : 0, i % 2 ? 0.38 : -0.38)); K.block(0, 0.08, 0, w, 1.6, 0.025, o.c ?? 'cloth2'); for (const s of [-1, 1]) K.block(s * (w / 2 - 0.015), 0, 0, 0.03, 1.72, 0.034, 'wood'); K.f = g; } K.solid((-n * w) / 2, -0.08, (n * w) / 2, 0.18, 1.7); });
piece('dnd', (K, o) => { const h = 0.1 / ratio('dnd') / 2, m = 0.003 + dice(K, 2) * 0.004; K.box(-0.05 - m, -h - m, 0, 0.05 + m, h + m, 0.0025, among(K, ['#6b1625', '#d8ceb4', '#38485a', 'brass', '#3a4a38'], 1), 'n'); K.print(o.p ?? 'dnd', 0, 0, 0.004, 0.1, 0.1 / ratio('dnd')); });
// a board on a foot, printed on both sides
piece('standBoard', (K, o) => { const w = o.w ?? 0.62, h = w / ratio(o.p); K.block(0, 0, 0, 0.36, 0.03, 0.3, 'brass'); K.block(0, 0.03, 0, 0.03, 0.95, 0.03, 'brass'); K.block(0, 0.98, 0, w + 0.06, h + 0.06, 0.03, 'wood'); K.print(o.p, 0, 1.01 + h / 2, 0.0165, w, h); K.print(o.back ?? o.p, 0, 1.01 + h / 2, -0.0165, w, h, 'n'); K.solid(-0.2, -0.15, 0.2, 0.15, 1.3); });
piece('keys', (K, o) => { for (let i = 0; i < 14; i++) for (let j = 0; j < 6; j++) if (!(o.gone ?? []).includes(i + j * 14)) { K.block(0.1 + i * 0.2, 0.055 + j * 0.2, 0.05, 0.035, 0.07, 0.008, 'brass', 'nt'); K.block(0.1 + i * 0.2, 0.125 + j * 0.2, 0.05, 0.008, 0.03, 0.008, 'metal', 'nbt'); } });
piece('box3', (K, o) => { K.block(0, 0, 0, o.w, o.h, o.d, o.c ?? 'wood'); if (o.solid !== false && o.h > 0.38) K.solid(-o.w / 2, -o.d / 2, o.w / 2, o.d / 2, o.h); K.shelf(o.h); });
piece('wet', (K, o, F, f) => { const n = o.n ?? 5, s = o.step ?? 0.62; for (let i = 0; i < n; i++) F.tk.at(f).print('stain', (i % 2 ? 0.1 : -0.1), 0.012, i * s, o.w ?? 0.17, 0.3, 't', o.c ?? '#6a6058'); });
piece('bag', (K, o) => { const c = o.c ?? '#c4beb0:linen', q = dice(K, 1) * 6, t = 0.05 + dice(K, 2) * 0.05, T = [[0, 0.001], [0.004, 0.13], [0.03, 0.2], [0.12, 0.245], [0.26, 0.25], [0.38, 0.225], [0.48, 0.17], [0.55, 0.1], [0.59, 0.045], [0.62, 0.036], [0.65, 0.06], [0.7, 0.095], [0.715, 0.1]], R = (v) => { const x = v * (T.length - 1), i = Math.min(T.length - 2, Math.floor(x)), f = x - i; return [T[i][0] + (T[i + 1][0] - T[i][0]) * f, T[i][1] + (T[i + 1][1] - T[i][1]) * f]; }; /* a full sack of washing, tied with cord: it sags to one side and is all folds towards the knot */ skin(K, (u, v) => { const [y, r] = R(v), a = u * 6.28319, up = Math.min(1, y / 0.6), f = 1 + up * up * (0.16 * Math.sin(9 * a + q) + 0.08 * Math.sin(14 * a + q * 2)) + (1 - up) * (0.05 * Math.sin(3 * a + q) + 0.04 * Math.sin(5 * a - q)); return [Math.cos(a) * r * f + up * up * t * Math.cos(q), y * (1 + 0.03 * Math.sin(2 * a + q) * up), Math.sin(a) * r * f + up * up * t * Math.sin(q)]; }, c, { n: 30, m: 16, l: 1.4, h: 0.8 }); hoop(K, t * Math.cos(q), 0.616, t * Math.sin(q), 0.04, 0.006, '#6a5238:cord', { n: 12 }); K.solid(-0.2, -0.2, 0.2, 0.2, 0.7); });
