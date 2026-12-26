// The three lifts. The cabin really travels through its shaft, floor by floor in the hotel's own height; its doors stay shut
// until the floor it stops at is built. Buttons are pressed by looking at them.
import * as THREE from 'three';
import { Mesher, rgb } from './mesher.js';
import { named } from './surfaces.js';
import { ownMaterial, cast } from './materials.js';
import { lightWing } from './light.js';
import { palette } from './palette.js';
import { Kit } from './kit.js';
const mesher = () => { const M = new Mesher(); M.pal = palette({ area: 'f1', id: 'f1/lift' }); return M; };
import { Solids } from './build.js';
import { LIFTS } from '../data/tuning.js';
import { sheet } from './reflect.js';
import { Weight, smooth, unsmooth, wander } from '../engine/motion.js';

const PI = Math.PI, IN = 0.97, OUT = 1.02, HIGH = 2.2, OPEN = 0.6; // half widths of the cabin, its height, half of its doorway
export class Lift {
  constructor(id, data, layout) {
    this.id = id; this.stops = data.stops.map((s) => { const L = layout.links.get(s.link); return { n: s.n, area: s.area, L, y: L ? L.Y0 : data.zeroY }; }).sort((a, b) => b.y - a.y); this.speed = LIFTS[id].speed;
    const c = layout.areas.get(this.stops[0].area).rooms.find((r) => r.id.endsWith('/' + id)).cells[0]; this.x = (c.x0 + c.x1) / 2; this.z = (c.z0 + c.z1) / 2;
    const L = this.stops[0].L, dir = L.along === 'x' ? [0, Math.sign(L.fixed - this.z)] : [Math.sign(L.fixed - this.x), 0]; this.dir = dir; this.yaw = Math.atan2(dir[0], dir[1]); // the cabin's own door looks to +z
    this.group = new THREE.Group(); this.group.position.set(this.x, 0, this.z); this.group.rotation.y = this.yaw; this.mat = ownMaterial();
    this.S = new Solids(); this.parts = []; this.build(); this.panels = new Map(); this.at = this.stops[0]; this.y = this.at.y; this.v = this.a = 0; this.open = 0; this.want = 0; this.wing_ = new Weight(0); this.was = 0; this.state = 'idle'; this.t = 0; this.queue = null; this.show(this.at.n); this.place();
  }
  // a point of the cabin's own space in the world
  out(x, z) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return [this.x + x * c + z * s, this.z - x * s + z * c]; }
  solid(x0, y0, z0, x1, y1, z1) { const [a, b] = this.out(x0, z0), [c, d] = this.out(x1, z1), B = this.S.box(Math.min(a, c), y0, Math.min(b, d), Math.max(a, c), y1, Math.max(b, d)); this.parts.push({ B, y0, y1 }); return B; }
  build() {
    const M = mesher(), P = this.id === 'P', O = this.id === 'O', K = new Kit(M).at({}); Object.assign(M.pal, { wall: rgb(P ? '#8a5a34' : O ? '#5c4a3a' : '#6c7468'), floor: rgb(P ? '#6a2028' : '#4c4a46') }); M.pal._skin = { ...M.pal._skin, wall: named(P ? 'walnut' : O ? 'rust' : 'painted'), floor: named(P ? 'velvet' : 'metal') }; const c = P ? 'brass' : 'metal', T = P ? 'trim' : O ? '#4a3c30:rust' : '#565e54:enamel'; // the guests' lift is panelled, the others are painted tin
    K.hung = true; M.Y(0, -IN, IN, -IN, OUT + 0.08, 1, 'floor'); M.Y(HIGH, -IN, IN, -IN, IN, -1, 'ceil'); M.X(-IN, -IN, IN, 0, HIGH, 1, 'wall'); M.X(IN, -IN, IN, 0, HIGH, -1, 'wall'); M.Z(-IN, -IN, IN, 0, HIGH, 1, 'wall'); M.box(-IN, 0, IN, -OPEN, HIGH, OUT, T, 'wbt'); M.box(OPEN, 0, IN, IN, HIGH, OUT, T, 'ebt'); M.box(-OPEN, 2.05, IN, OPEN, HIGH, OUT, T, 'wet');
    for (let i = 0; i < 4; i++) M.box(-OPEN, 0.0005, IN + 0.012 + i * 0.026, OPEN, 0.004, IN + 0.026 + i * 0.026, c, 'bwe'); // the sill its doors run in
    for (const s of [-1, 1]) { const X = s * IN, wall = (d, y0, z0, y1, z1, t) => M.box(Math.min(X, X - s * d), y0, z0, Math.max(X, X - s * d), y1, z1, t, s < 0 ? 'w' : 'e');
      if (P) for (const [z, w] of [[-0.62, 0.3], [0.02, 0.27]]) for (const [y0, y1] of [[0.18, 0.82], [1.04, 1.98]]) { wall(0.01, y0, z - w, y1, z + w, 'wood'); wall(0.02, y0 + 0.045, z - w + 0.045, y1 - 0.045, z + w - 0.045, 'wood2'); for (const [a, b, d, e] of [[y0, z - w, y0 + 0.012, z + w], [y1 - 0.012, z - w, y1, z + w], [y0 + 0.012, z - w, y1 - 0.012, z - w + 0.012], [y0 + 0.012, z + w - 0.012, y1 - 0.012, z + w]]) wall(0.013, a, b, d, e, c); }
      else { for (const z of [-0.5, 0.02]) { wall(0.008, 0.16, z - 0.24, 0.84, z + 0.24, 'wall'); wall(0.008, 1.02, z - 0.24, 1.98, z + 0.24, 'wall'); } for (let i = 0; i < 9; i++) for (const y of [0.13, 0.93 + 0.05, 2.04]) K.tilt(X, y, -0.86 + i * 0.16, 0, 0, (s * PI) / 2, (K) => K.lathe(0, 0, [[0.009, 0], [0.007, 0.004]], c, { n: 5 })); for (const [y, t] of [[0.42, '#5a4a38:oak'], [0.7, '#5a4a38:oak']]) wall(0.03, y, -IN + 0.03, y + 0.1, 0.3, t); }
      wall(0.02, 0, -IN + 0.02, 0.1, IN - 0.02, c); wall(0.02, HIGH - 0.06, -IN, HIGH, IN, T); K.bar('z', -IN + 0.08, 0.26, 0.92, X - s * 0.05, 0.016, c, 10); for (const z of [-0.78, -0.3, 0.2]) { K.tilt(X, 0.92, z, 0, 0, (s * PI) / 2, (K) => { K.lathe(0, 0, [[0.026, 0], [0.024, 0.005], [0.009, 0.007], [0.009, 0.05]], c, { n: 9 }); }); } }
    M.box(-IN + 0.02, 0, -IN, IN - 0.02, 0.1, -IN + 0.02, c, 'nb'); K.bar('x', -IN + 0.07, IN - 0.07, 0.92, -IN + 0.05, 0.016, c, 10); M.box(-IN + 0.02, HIGH - 0.06, -IN, IN - 0.02, HIGH, -IN + 0.02, T, 'nwet');
    // the ceiling: a lamp behind milk glass in a frame, an air grille, the hatch out to the roof
    if (P) { M.box(-0.36, HIGH - 0.034, -0.36, 0.36, HIGH, 0.36, c, 't'); M.box(-0.33, HIGH - 0.044, -0.33, 0.33, HIGH - 0.034, 0.33, 'lamp', 't'); for (let i = -1; i < 2; i++) { M.box(i * 0.16 - 0.005, HIGH - 0.05, -0.33, i * 0.16 + 0.005, HIGH - 0.044, 0.33, c, 't'); M.box(-0.33, HIGH - 0.0495, i * 0.16 - 0.005, 0.33, HIGH - 0.0445, i * 0.16 + 0.005, c, 't'); } } else { K.box(-0.16, HIGH - 0.05, -0.3, 0.16, HIGH, 0.3, 'lamp', 't'); for (let i = 0; i < 4; i++) K.tube([[-0.18, HIGH, -0.27 + i * 0.18], [-0.18, HIGH - 0.07, -0.27 + i * 0.18], [0.18, HIGH - 0.07, -0.27 + i * 0.18], [0.18, HIGH, -0.27 + i * 0.18]], 0.006, c, 5); for (const x of [-0.18, 0.18]) K.bar('z', -0.29, 0.29, HIGH - 0.07, x, 0.006, c, 5); }
    for (let i = 0; i < 9; i++) M.box(-0.14, HIGH - 0.012, 0.5 + i * 0.026, 0.14, HIGH - 0.0004, 0.513 + i * 0.026, c, 't'); M.box(-0.155, HIGH - 0.004, 0.485, 0.155, HIGH - 0.0002, 0.75, 'dark', 't'); for (const [a, b, d, e] of [[-0.42, -0.9, 0.42, -0.885], [-0.42, -0.45, 0.42, -0.435], [-0.42, -0.885, -0.405, -0.45], [0.405, -0.885, 0.42, -0.45]]) M.box(a, HIGH - 0.007, b, d, HIGH, e, T, 't');
    // the panel: a plate, a round button for every stop, a key switch, a bell, and the plate that says how many it carries
    const x = IN - 0.015, n = this.stops.length, y0 = 1.02, gap = 0.115, top = y0 + gap * n + 0.06, press = (y, z, r, t, d = 0.016) => K.tilt(x, y, z, 0, 0, PI / 2, (K) => { K.lathe(0, 0, [[r * 1.3, 0], [r * 1.3, 0.004], [r * 1.12, 0.006], [r * 1.1, 0.003]], P ? 'metal' : 'trim', { n: 14, cap: '' }); K.lathe(0, 0, [[r, 0.002], [r, d - 0.003], [r * 0.86, d]], t, { n: 14 }); }); M.box(x, y0 - 0.26, 0.37, IN, top, 0.61, c, 'e'); for (const [y, z] of [[y0 - 0.245, 0.385], [y0 - 0.245, 0.595], [top - 0.015, 0.385], [top - 0.015, 0.595]]) K.tilt(x, y, z, 0, 0, PI / 2, (K) => K.lathe(0, 0, [[0.006, 0], [0.005, 0.0025]], P ? 'metal' : 'trim', { n: 6 }));
    this.buttons = this.stops.map((s, i) => { const y = y0 + gap * (n - 1 - i) + 0.05; press(y, 0.49, 0.032, '#efe6cc:enamel'); M.text(String(s.n), [x - 0.0168, y, 0.49], [0, 0, 1], 0.046, '#efe6cc'); return { stop: s, p: [x - 0.0145, y, 0.49] }; });
    if (P) { const s7 = this.buttons.find((b) => b.stop.n === 7); K.tilt(x, s7.p[1], 0.565, 0, 0, PI / 2, (K) => { K.lathe(0, 0, [[0.017, 0], [0.017, 0.007], [0.012, 0.009]], 'metal', { n: 12 }); K.box(-0.007, 0.0092, -0.0015, 0.007, 0.0096, 0.0015, 'black', 'b'); }); M.box(x - 0.005, y0 - 0.13, 0.445, x, y0 - 0.04, 0.535, '#c8a050:brassy', 'e'); for (const z of [0.455, 0.525]) K.tilt(x - 0.005, y0 - 0.085, z, 0, 0, PI / 2, (K) => K.lathe(0, 0, [[0.0045, 0], [0.0035, 0.002]], 'metal', { n: 6 })); } // 7 wants a key; a blank plate where the panel ends
    press(y0 - 0.2, 0.44, 0.017, '#a8281e:enamel', 0.02); press(y0 - 0.2, 0.53, 0.015, '#d8b040:enamel'); K.at({ x: IN - 0.0005, y: 1.62, z: 0.8, yaw: -PI / 2 }).hung = true; K.print('liftload', 0, 0, 0.001, 0.15, 0.1); K.at({ x: -0.42, y: 2.125, z: IN - 0.001, yaw: PI }).hung = true; // the speaker over the door
    K.box(-0.1, -0.05, 0, 0.1, 0.05, 0.006, c, 'n'); for (let i = 0; i < 6; i++) K.box(-0.085, -0.038 + i * 0.0135, 0.006, 0.085, -0.032 + i * 0.0135, 0.0065, 'dark', 'nwetb'); for (const q of [-1, 1]) K.tilt(q * 0.093, 0.043, 0.006, PI / 2, 0, 0, (K) => K.lathe(0, 0, [[0.004, 0], [0.003, 0.002]], 'metal', { n: 5 })); K.at({}).hung = true;
    this.group.add(cast(new THREE.Mesh(M.geometry(), this.mat))); this.group.add(sheet(null, IN - 0.06, 0.62, { y: 1.6, z: -IN + 0.012, steel: true, old: P ? 0.15 : 0.7 })); /* the steel back wall, above the hand rail */ this.leaf = this.wing(); this.leaf.userData.shared = true;
    this.doors = [0, 1].map(() => cast(new THREE.Mesh(this.leaf, this.mat))); this.group.add(...this.doors); this.sign = new THREE.Mesh(undefined, this.mat); this.sign.position.set(0, 2.125, IN - 0.004); this.sign.rotation.y = Math.PI; this.group.add(this.sign); this.signs = new Map();
    this.mark = new THREE.Mesh((() => { const K = mesher(); new Kit(K).at({}).tilt(0.002, 0, 0, 0, 0, PI / 2, (k) => { k.lathe(0, 0, [[0.045, 0], [0.045, 0.006], [0.034, 0.007]], '#ffb040:enamel', { n: 16, cap: '' }); }); return K.geometry(); })(), this.mat); this.mark.visible = false; this.group.add(this.mark);
    this.solid(-OUT, 0, -OUT, -IN, HIGH, OUT); this.solid(IN, 0, -OUT, OUT, HIGH, OUT); this.solid(-OUT, 0, -OUT, OUT, HIGH, -IN); this.solid(-IN, 0, IN, -OPEN, HIGH, OUT); this.solid(OPEN, 0, IN, IN, HIGH, OUT); this.gate = this.solid(-OPEN, 0, IN, OPEN, HIGH, OUT);
    const [a, b] = this.out(-OUT, -OUT), [e, d] = this.out(OUT, 1.2); this.ground = this.S.floor(Math.min(a, e), Math.min(b, d), Math.max(a, e), Math.max(b, d), 0, 'metal');
  }
  // one wing of its doors: the guests' lift has bronze with a walnut field, the others riveted tin
  wing() {
    const M = mesher(), P = this.id === 'P', O = this.id === 'O', K = new Kit(M).at({}), H = 2.05, m = OPEN / 2, c = P ? '#8a6a38:brassy' : O ? '#54483c:rust' : '#6c7468:enamel'; K.hung = true; K.box(0, 0, 0, OPEN, H, 0.03, c);
    for (const s of [0, 1]) K.tilt(s ? 0 : OPEN, 0, s ? 0.03 : 0, 0, s ? 0 : PI, 0, (K) => { K.box(0.0, 0.0, 0, OPEN, 0.18, 0.0015, P ? 'brass' : 'metal', 'nb'); if (P) { for (const [y0, y1] of [[0.26, 0.92], [1.0, 1.94]]) { K.box(0.07, y0, 0, OPEN - 0.07, y1, 0.0025, 'brass', 'n'); K.box(0.082, y0 + 0.012, 0.0025, OPEN - 0.082, y1 - 0.012, 0.0032, 'wood', 'nwetb'); K.box(m - 0.003, y0 + 0.012, 0.0032, m + 0.003, y1 - 0.012, 0.0045, 'brass', 'ntb'); } } else { for (const y of [0.24, 1.02, 1.9]) K.box(0.03, y, 0, OPEN - 0.03, y + 0.05, 0.004, c, 'n'); for (const x of [0.03, OPEN - 0.08]) for (const [a, b] of [[0.29, 1.02], [1.07, 1.9]]) K.box(x, a, 0, x + 0.05, b, 0.0038, c, 'n'); for (let i = 0; i < 6; i++) for (const y of [0.265, 1.045, 1.925]) K.tilt(0.055 + i * 0.098, y, 0.004, PI / 2, 0, 0, (K) => K.lathe(0, 0, [[0.007, 0], [0.005, 0.0025]], 'metal', { n: 5 })); K.box(m - 0.09, 1.34, 0, m + 0.09, 1.7, 0.003, 'metal', 'n'); K.box(m - 0.075, 1.355, 0.003, m + 0.075, 1.685, 0.0036, '#1c2224:glass', 'nwetb'); } }); return M.geometry();
  }
  show(n) { if (this.shown === n) return; this.shown = n; if (!this.signs.has(n)) { const M = mesher(); M.box(-0.115, -0.064, 0, 0.115, 0.064, 0.004, 'brass', 'n'); M.box(-0.1, -0.052, 0.004, 0.1, 0.052, 0.006, '#e8d9a8:enamel', 'n'); M.text(String(n), [0, 0, 0.0075], [1, 0, 0], 0.09, '#e8d9a8'); this.signs.set(n, M.geometry()); } this.sign.geometry = this.signs.get(n); }
  // the doors of one landing, made with the floor they stand on; S = that floor's colliders
  landing(area, S) {
    const s = this.stops.find((q) => q.area === area); if (!s || !s.L) return null; const L = s.L, g = new THREE.Group(), leaves = [0, 1].map(() => cast(new THREE.Mesh(this.leaf, this.mat))); g.add(...leaves); const [x, z] = this.out(0, 1.165); g.position.set(x, L.Y0, z); g.rotation.y = this.yaw;
    const B = L.along === 'x' ? S.box(L.lo, L.Y0, L.fixed - 0.05, L.hi, L.Y1, L.fixed + 0.05) : S.box(L.fixed - 0.05, L.Y0, L.lo, L.fixed + 0.05, L.Y1, L.hi); const p = { g, leaves, B, s }; this.panels.set(area, p); this.slide(); return p;
  }
  // the wings of a landing in the light of the room they stand in
  lightLanding(p) { const R = p.s.L.A.room, at = new THREE.Matrix4(); if (!R.light) return; p.g.updateMatrix(); p.leaves.forEach((m, i) => lightWing(m, at.copy(p.g.matrix).multiply(new THREE.Matrix4().makeTranslation(i ? 0 : -OPEN, 0, 0)), R)); }
  // the old lift before it has current: dark, and no 0 on its panel (6.2)
  zero(on) { if (this.live === on) return; this.live = on; const b = this.buttons.find((q) => q.stop.n === 0); if (!b) return; if (!this.plate) { const K = mesher(); K.box(-0.01, -0.05, -0.05, 0.004, 0.05, 0.05, '#5c564a:metal'); this.plate = new THREE.Mesh(K.geometry(), this.mat); this.plate.position.set(...b.p); this.group.add(this.plate); } b.off = !on; this.plate.visible = !on; }
  forget(area) { this.panels.delete(area); }
  // the leaves slide into the walls: each gets narrower towards its own side
  slide() {
    const k = smooth(this.open) + this.wing_.knock, show = (l, o, z) => { const w = 1 - o * 0.97; l[0].scale.x = l[1].scale.x = w; l[0].position.set(-OPEN, 0, z); l[1].position.set(OPEN - OPEN * w, 0, z); }; show(this.doors, k, IN + 0.01); this.gate.enabled = this.open < 0.9 || !!this.firm; /* firm: it stands where nobody gets out (EV-1) */
    for (const p of this.panels.values()) { const o = this.state !== 'ride' && p.s === this.at ? k : 0; show(p.leaves, o, 0); p.B.enabled = o < 0.9; p.s.L.isOpen = o > 0; }
  }
  // how much light there is in the cabin (7.1: the lamp of the emergency circuit)
  lit(k) { if (this.glow === k) return; this.glow = k; const u = this.mat.uniforms; u.uMain.value.setScalar(k); u.uAmb.value.setScalar(0.3 * k); }
  place() { this.group.position.y = this.y; this.ground.y = this.y; for (const { B, y0, y1 } of this.parts) { B.minY = this.y + y0; B.maxY = this.y + y1; } }
  holds(p, m = 0) { return Math.abs(p.x - this.x) < IN - m && Math.abs(p.z - this.z) < IN - m && p.y > this.y - 0.6 && p.y < this.y + HIGH; }
  doorway(p) { const [x, z] = this.out(0, 1.1); return Math.abs(p.x - x) < 0.75 && Math.abs(p.z - z) < 0.75 && Math.abs(p.y - this.y) < 1; }
  go(stop, own) { // from a button in the cabin or beside the door; own: a scene sends it, and while one does, the buttons do nothing (deaf)
    if (this.deaf && !own) return; if (own) { this.queue = null; if (this.state === 'closing' || this.state === 'ride') { this.target = stop; return; } } if (this.state === 'idle' && stop === this.at) { this.want = 1; return; } if (this.state !== 'idle') { this.queue = stop; return; } this.target = stop; this.state = 'closing'; this.want = 0; const b = this.buttons.find((q) => q.stop === (stop.real ?? stop)); if (b) this.mark.position.set(b.p[0] + 0.001, b.p[1], b.p[2]); this.mark.visible = !!b;
  }
  update(dt, G, hotel) {
    const P = G.player, riding = this.holds(P.pos), W = this.wing_, slide = () => { if (this.was !== this.open) { this.was = this.open; W.set(smooth(this.open)); } if (this.open === this.want && W.still) return; const there = W.to(this.want, dt, LIFTS.doors * 1.1, { land: 0.3, spring: this.want ? 0 : -0.006 }); this.was = this.open = there ? this.want : unsmooth(W.x); this.slide(); };
    if (this.state === 'idle') { if (this.want && !this.open && !hotel.ready(this.at.area)) { if (riding) hotel.need(this.at.area); return; } slide(); if (this.queue) { const q = this.queue; this.queue = null; if (q !== this.at) this.go(q); } return; }
    if (this.state === 'closing') { if (!this.firm && this.doorway(P.pos) && this.open > 0.05) { this.want = 1; } else this.want = 0; slide(); if (this.open === 0) { this.state = 'ride'; this.t = 0; this.v = this.a = 0; this.slide(); if (riding) P.kick(-0.03); } return; }
    if (this.state === 'ride') {
      if (riding) { hotel.riding = this; hotel.need(this.target.area); } const d = this.target.y - this.y, s = Math.sign(d); /* it sets off softly, and it is felt in the knees: the pull grows and goes, it isn't switched on */ const A = LIFTS.accel, D = Math.abs(d), top = Math.min(this.speed * (this.crawl ?? 1), Math.sqrt(1.5 * A * Math.max(0, D - 0.02)), D * 2.6 + 0.015), n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { const pull = Math.max(-A * 1.3, Math.min(A, (top - this.v) * 7)); this.a += Math.max(-h * A * 5, Math.min(h * A * 4, pull - this.a)); this.v = Math.max(0.01, Math.min(this.v + this.a * h, D * 6 + 0.02)); } const m = Math.min(D, this.v * dt); this.y += s * m; if (riding) { P.pos.y = this.y; P.heave = -s * this.a * 0.012 + wander((G.time ?? 0) * 31, 3) * 0.0011 * Math.min(1, this.v); } this.place();
      let near = this.stops[0]; for (const q of this.stops) if (Math.abs(q.y - this.y) < Math.abs(near.y - this.y)) near = q; this.show(near.n);
      if (Math.abs(this.target.y - this.y) < 1e-4) { this.y = this.target.y; this.place(); this.state = 'settle'; this.t = 0; this.v = this.a = 0; if (riding) P.kick(-0.035); } return;
    }
    this.t += dt; if (this.t < LIFTS.settle || this.keep) return; /* keep: a scene holds the doors */ if (riding && !hotel.ready(this.target.area)) { hotel.need(this.target.area); return; } this.arrive();
  }
  arrive() { this.at = this.target; this.state = 'idle'; this.want = 1; this.mark.visible = false; this.show(this.at.n); this.slide(); }
  // put at once where a save or a scene wants it
  put(area, open) { this.at = this.stops.find((s) => s.area === area) ?? this.at; this.y = this.at.y; this.open = this.want = this.was = open ? 1 : 0; this.wing_.set(this.open); this.state = 'idle'; this.queue = null; this.mark.visible = false; this.show(this.at.n); this.place(); this.slide(); }
  // back: a scene is being played in it, so the save stands where the ride began, and the scene begins again there
  snapshot(back) { if (back && this.state !== 'idle' && !this.at.real) return { area: this.at.area, open: true }; const s = this.state === 'idle' ? this.at : this.target; if (s.real) return { area: s.real.area, open: true }; /* no save ever stands on a floor that isn't there */ return { area: (this.state === 'idle' ? this.at : this.target).area, open: this.state === 'idle' && this.want === 1 }; }
}
