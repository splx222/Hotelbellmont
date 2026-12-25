// What he holds before his eyes: the folder with the plan, a letter, a photograph. It comes up out of the bag or from the place where it
// lay, is unfolded by both hands, and stays small enough that the room can be seen round it; the room goes on. Afterwards it is folded
// up and goes back the same way. ui/folder.js and ui/look.js say what; here is how. Without arms (the tests) both show plain pages.
import * as THREE from 'three';
import { Page, edge } from './page.js';
import { SHAPES, chain, curl, fit } from './shapes.js';
import { lay } from './arms.js';
import { smoother, damp, wander } from '../engine/motion.js';

const PI = Math.PI, $ = (id) => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sat = (x) => Math.max(0, Math.min(1, x)), _a = V(), _b = V(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), M = 0.4 / 700; // metres for a point of the folder
const frame = (a, b) => { const z = a.clone().normalize(), x = V().crossVectors(b, z).normalize(), y = V().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };

// how thick a thing is at a height, from its middle outwards, on its thinner side
export function girth(g, y, by = 0.035) { const p = g.attributes.position; let x = 0, z = 0; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - y) < by) { x = Math.max(x, Math.abs(p.getX(i))); z = Math.max(z, Math.abs(p.getZ(i))); } return x && z ? Math.min(x, z) : null; }
export class Hold {
  constructor(A) { this.A = A; this.G = A.G; this.now = null; this.low = null; this.lit = 1; this.press = 0; this.write = 0; addEventListener('resize', () => this.size()); this.size(); document.body.classList.add('inhand'); this.pencil = this.stick(); }
  size() { document.documentElement.style.setProperty('--fit', Math.min(1, innerWidth / 1080, innerHeight / 700)); }
  get page() { return this.now?.page ?? null; }
  // ---------------- the pencil ----------------
  stick() {
    const R = this.A.arm.R, S = SHAPES.pencil, th = chain(R.M, 0, S, 1)[3].clone(), ix = chain(R.M, 1, S, 1)[3].clone(), md = chain(R.M, 2, S, 1)[3].clone(), g = th.lerp(ix.lerp(md, 0.3), 0.55), web = R.M.digits[1][0].at.clone().add(V(-0.012, 0.012, 0.004)), d = web.sub(g).normalize(); this.tip = g.clone().addScaledVector(d, -0.034); this.dir = d;
    const G = new THREE.Group(), mat = (c) => this.A.lit((u) => this.plain(u, c)), put = (r0, r1, a, b, c, n = 6) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, b - a, n), mat(c)); m.position.y = (a + b) / 2; m.frustumCulled = false; G.add(m); }; put(0.0004, 0.0011, 0, 0.0045, '#1c1a18', 8); put(0.0011, 0.0036, 0.0045, 0.017, '#d9b98a', 8); put(0.0036, 0.0036, 0.017, 0.138, '#8a2a22'); put(0.0038, 0.0038, 0.138, 0.147, '#b8a878', 10); put(0.0034, 0.0034, 0.147, 0.155, '#c98a80', 10); return { m: G, at: this.tip.clone(), q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d) };
  }
  plain(u, c) { return new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(c) }, uAmb: u.uAmb }, vertexShader: 'varying vec3 vN; void main() { vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 c, uAmb; varying vec3 vN; void main() { float l = 0.35 + 0.8 * max(0.0, dot(normalize(vN), normalize(vec3(0.2, 0.7, 0.6)))); gl_FragColor = vec4(c * uAmb * l * 1.7, 1.0); }' }); }
  // ---------------- taking up and putting away ----------------
  plan() { return (this.map ??= new Page(this.A, $('hands'), { w: 1080, h: 700, m: M, k: Math.min(2, Math.max(1.4, devicePixelRatio * 1.3)), low: 0.022, kind: 'folder' }).folder(774, 36, 788)); }
  // painted once behind the title, so that the first time he takes it out is as quick as every other
  prime(R) { const U = this.G.ui, F = U?.folder; if (!F?.prime?.()) return; const p = this.plan(); p.over_ ??= []; p.paint(); R.gl.initTexture(p.map); let n = 3; const off = () => { if (n--) requestAnimationFrame(off); else F.hide(); }; off(); /* the browser itself has to draw it once too */ }
  folder(kind) {
    const w = this.now; if (w && w.what === 'folder') { w.out = false; w.page.dirty = true; w.page.alone = kind === 'bag'; if (w.shut) this.unfold(w); return; } this.drop(true); const p = this.plan(); p.over_ = [$('tip')]; p.open = 0; p.dirty = true; p.alone = kind === 'bag'; this.start('folder', p, { sec: 1.35 });
  }
  leaf(what, el, { from = null, lying = null, sec = 0.7, creases = 1, m = 0.31 / 560, back = false } = {}) { if (this.now?.what === 'folder' && !this.now.out) { this.low = this.now; this.now = null; } else this.drop(); const r = el.getBoundingClientRect(), z = r.width / Math.max(1, el.offsetWidth), p = new Page(this.A, el, { w: Math.round(r.width / z), h: Math.round(r.height / z), m, k: 2, far: 0.4, low: 0.01, wide: 0.6, high: 0.8 }).leaf(from ? 0 : creases); p.open = from ? 1 : 0; this.start(what, p, { sec: from ? 0.55 : sec, from, lying, own: true, back }); }
  start(what, page, o) { const A = this.A; this.now = { what, page, t: 0, k: 0, out: false, shut: false, ...o }; A.props.add(page.group); A.fine = 1; page.pos.set(-0.16, -0.62, -0.3); page.rot.set(-1.05, 0.25, 0.12); if (o.from) { this.now.start = o.from.clone(); if (o.lying) o.lying.visible = false; } this.unfold(this.now); this.pose(this.now, 0); page.update(0, this.G.player.camera, this.lit); }
  away() { const w = this.now; if (!w || w.out) return; w.out = true; w.shut = true; w.page.dirty = false; if (w.what === 'folder') this.foldUp(w); else { /* both hands stay on it until it is down */ } }
  drop(all = false) { const w = this.now, low = this.low; if (all && low) { this.low = null; low.page.group.removeFromParent(); } if (!w) return; this.now = null; w.page.group.removeFromParent(); if (w.own) w.page.dispose(); if (w.lying) w.lying.visible = true; this.A.fine = 0; for (const s of ['L', 'R']) { if (this.A.arm[s].item === this.pencil.m) this.A.take(s); this.A.leave(s); } if (low && !all) { this.low = null; this.now = low; this.A.fine = 1; low.page.dirty = true; low.shut = false; this.back(low); } }
  // the folder is up again after a paper that was taken out of it
  back(w) { const p = w.page, s = p.alone ? p.flap : p.back; this.A.play('L', [this.hands(w, 'L', () => s, () => [0.007, s.h * 0.64], 0.32, 0.2, () => this.now === w)]); this.A.play('R', this.pick(w)); }
  // the other side of a letter: it is turned over in both hands. write() puts the new words on it when only its edge is seen
  flip(write) { const w = this.now; if (!w || w.out) return write(); w.flip = { k: 0, write }; }
  // ---------------- the two hands ----------------
  hands(w, side, x, y, q, sec, stay, more = {}) { const A = this.A, B = A.arm[side], e = edge(B.M, B.s), s = B.s; return { shape: e.S, sec, fast: sec * 0.8, ...more, to: (o) => { x && y; w.page.spot(typeof x === 'function' ? x() : w.page.sheet, ...y(), o.p); o.q.copy(w.page.turned).multiply(lay(V(-s * 0.9, q, 0), V(0, 0, 1))); o.c.copy(e.c); }, stay }; }
  unfold(w) {
    const A = this.A, p = w.page, S = p.sheet, on = () => this.now === w; w.shut = false; const left = p.flap ? (p.alone ? () => p.flap : () => p.back) : () => S, ls = p.alone ? p.flap : p.flap ? p.back : S; A.play('L', [this.hands(w, 'L', left, () => [0.007, ls.h * 0.64], 0.32, 0.16, on)]);
    if (!p.flap || p.alone) { const R = p.alone ? p.flap : S; A.play('R', [this.hands(w, 'R', () => R, () => [R.w - 0.007, R.h * 0.64], 0.32, 0.24, on)]); if (p.alone) this.point(w, 0.9); return; }
    const hold = (get, sec, till) => ({ ...this.nip(get, p), sec, fast: sec * 0.7, stay: () => on() && !w.out && p.open < till }); const at = (s, x, y) => (o) => p.spot(s, x(), y(), o);
    A.play('R', [hold((o) => p.flapEdge(p.flap.h * 0.55, o), 0.2, 0.27), hold(at(S, () => S.w - 0.006, () => S.h * 0.26), 0.12, 0.7), hold(at(S, () => S.w * 0.62, () => S.h - 0.006), 0.12, 0.95), ...this.pick(w)]);
  }
  // the edge of a sheet between thumb and forefinger, from in front of it
  nip(get, p) { const T = this.A.touch, B = this.A.arm.R, S = SHAPES.pinch; this.np ??= { q: lay(V(-0.62, 0.5, -0.6), V(-0.45, -0.35, -0.82)), c: T.between(B, S) }; return { shape: S, to: (o) => { get(o.p); o.q.copy(p.turned).multiply(this.np.q); o.c.copy(this.np.c); } }; }
  // he reaches for the pencil below, and from then on it follows the mouse
  pick(w) { const A = this.A; return [{ shape: SHAPES.pencil, sec: 0.2, to: (o) => { o.p.set(0.3, -0.5, -0.26); o.q.copy(lay(V(-0.35, 0.2, -0.9), V(-0.7, -0.7, 0))); }, at: () => { if (this.now === w) A.give('R', this.pencil.m, this.pencil.at, this.pencil.q); }, must: false }, { shape: SHAPES.pencil, sec: 0.26, elbow: [0.75, -0.75, 0.2], to: (o) => this.pointer(o, w), stay: () => this.now === w && !w.out, end: () => { if (A.arm.R.item === this.pencil.m) A.take('R'); } }]; }
  point(w, wait) { const A = this.A; setTimeout(() => { if (this.now === w && !w.out) A.play('R', this.pick(w)); }, wait * 1000); }
  pointer(o, w) {
    const F = this.G.ui.folder, p = w.page, r = $('hands').getBoundingClientRect(), u = sat((F.x * innerWidth - r.left) / Math.max(1, r.width)), v = sat((F.y * innerHeight - r.top) / Math.max(1, r.height)); this.press = Math.max(0, this.press - o.dt * 5); this.write = Math.max(0, this.write - o.dt); const j = this.write > 0 ? 1 : 0, t = w.t; p.at(u, v, o.p, 0.0035 * (1 - Math.min(1, this.press * 1.6)) * (1 - j) + 0.0006); if (j) o.p.add(_a.set(Math.sin(t * 31) * 0.003 + (0.5 - this.write) * 0.02, Math.cos(t * 43) * 0.0022, 0).applyEuler(p.rot)); if (p.over && !p.over.back && p.over.k < 0.45) p.spot(p.over.s, p.over.s.w * 0.8, p.over.s.h - 0.008, o.p, 0.003); /* he lifts the corner of the sheet with it */
    this.qp ??= frame(V(0.44, 0.1, 0.88), V(-0.5, 0.62, -0.6)).multiply(frame(this.dir, V(0, 0, -1)).invert()); o.q.copy(p.turned).multiply(this.qp); o.c.copy(this.tip); w.tip = o.p.clone();
  }
  foldUp(w) { const A = this.A, p = w.page, S = p.sheet; if (p.alone) return A.leave('R'); A.play('R', [{ ...this.nip((o) => p.spot(S, S.w * 0.72, S.h * (0.4 + 0.58 * sat((p.open - 0.5) / 0.3)), o), p), sec: 0.14, stay: () => this.now === w && p.open > 0.2 }]); }
  // ---------------- a thing ----------------
  // how a thing lies in the hand: its upper side towards him, its length up along the hand, or, if it is a tool, upright in the fist
  grip(g, id) {
    const s = g.boundingBox.getSize(V()), long = s.z > 0.05 && s.z > s.x * 2.2, tool = long || (s.x > 0.05 && s.x > s.z * 2.2), big = Math.max(s.x, s.z) > 0.185 && !tool, m = new THREE.Matrix4(), len = Math.max(s.x, s.z); if (long) m.makeBasis(V(0, 0, 1), V(0, -1, 0), V(1, 0, 0)); else if (tool) m.makeBasis(V(-1, 0, 0), V(0, -1, 0), V(0, 0, 1)); else m.makeBasis(V(0, 0, 1), V(0, -1, 0), V(1, 0, 0)); const q = new THREE.Quaternion().setFromRotationMatrix(m), across = long ? s.x : tool ? s.z : s.x, small = across < 0.06; void id;
    const at = big ? V(0.03, -0.046 + s.y * 0.1, -0.072 - s.x / 2) : V(tool ? (len > 0.2 ? len * -0.22 : 0.035) : 0, -(small ? 0.03 : 0.018) - s.y / 2, small ? -0.108 : -0.09); const M = this.A.arm.R.M, t = new THREE.Mesh(g); t.position.copy(at); t.quaternion.copy(q); const near = this.A.touch.skin([t], at.clone(), new THREE.Quaternion(), at.clone(), 0.16);
    return { at, q, S: near ? fit(M, 1, big ? SHAPES.sheet : curl([0.1, 0.1, 0.12, 0.15], 0.02), big ? curl(0.3, 0.6) : SHAPES.bar, near) : SHAPES.bar };
  }
  thing(id, g, back = null) {
    this.drop(true); const A = this.A, B = A.arm.R, k = back ? this.grasp(g) : this.grip(g, id), r = g.boundingSphere.radius, turn = { x: 0.1, y: -0.35, gx: 0.05, gy: 0, k: 0 }, lies = B.item, w = (this.item = { turn, m: new THREE.Mesh(g, A.stuff), t: 0 }), P0 = V(), dist = Math.max(0.27, Math.min(0.46, r * 2.7)); A.fine = 1;
    if (lies) { /* it turns in his fingers from the way he took it up to the way it is held */ w.from = { at: lies.position.clone(), q: lies.quaternion.clone() }; A.take('R'); } if (back) { w.back = back; w.took = lies ? A.touch.from : null; } A.give('R', w.m, k.at, k.q); w.k = lies ? 0 : 1; const base = lay(V(-0.93, 0.3, -0.12), V(0.1, 0.12, 1));
    A.play('R', [{ shape: k.S, sec: 0.46, fast: 0.3, elbow: [0.7, -0.8, 0.15], to: (o) => { w.t += o.dt; if (w.k < 1) { w.k = Math.min(1, w.k + o.dt / 0.34); const e = smoother(w.k); w.m.position.lerpVectors(w.from.at, k.at, e); w.m.quaternion.slerpQuaternions(w.from.q, k.q, e); } const q = 1 - Math.exp(-o.dt * 13); turn.x += (turn.gx - turn.x) * q; turn.y += (turn.gy - turn.y) * q; o.p.set(0.015 + 0.002 * Math.sin(w.t * 0.9), -0.02 + 0.0025 * Math.sin(w.t * 1.3), -dist); o.q.setFromEuler(_e.set(turn.x, turn.y, 0, 'YXZ')).multiply(base); o.c.copy(k.at); void P0; }, stay: () => this.item === w }]); return w;
  }
  // something of the rooms: what stands high stays upright, a wide thing lies on the palm or is held by its edge
  grasp(g) {
    const s = g.boundingBox.getSize(V()), w = Math.max(s.x, s.z); if (s.y < 0.05 || s.y < w * 0.3) return this.grip(g, ''); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(-1, 0, 0), V(0, -1, 0))), r = girth(g, 0) ?? Math.min(s.x, s.z) / 2, at = V(s.y > 0.2 ? 0.01 : 0, -0.022 - r, w < 0.06 ? -0.105 : -0.088), t = new THREE.Mesh(g); t.position.copy(at); t.quaternion.copy(q); const near = this.A.touch.skin([t], at.clone(), new THREE.Quaternion(), at.clone(), 0.3); return { at, q, S: near ? fit(this.A.arm.R.M, 1, curl([0.05, 0.05, 0.07, 0.1], 0), SHAPES.bar, near) : SHAPES.bar };
  }
  // it goes back to where it was taken from, the same way
  putBack() {
    const w = this.item, A = this.A; if (!w) return; this.item = null; const t = w.took, cam = this.G.player.camera, end = () => { A.take('R'); w.back.put(); if (!this.now && !this.item) A.fine = 0; }; if (!t) { A.stow('R', () => { w.back.put(); if (!this.now && !this.item) A.fine = 0; }); return; } const p = V(), q = new THREE.Quaternion(), s = V(); t.W.decompose(p, q, s); if (t.lean) this.G.player.reach(t.lean.p, t.lean.lean, 0.62, 1); const a0 = w.m.position.clone(), q0 = w.m.quaternion.clone(), lift = V(0, 0.045, 0);
    A.play('R', [{ shape: t.S, sec: 0.42, must: true, elbow: [0.5, -0.9, 0.2], to: (o) => { const e = smoother(sat(o.k * 1.15)); if (w.from) { w.m.position.lerpVectors(a0, w.from.at, e); w.m.quaternion.slerpQuaternions(q0, w.from.q, e); } if (o.k > 0.55 && !this.now && !this.item) A.fine = 0; A.see(_a.copy(p).addScaledVector(lift, 1 - e), o.p); o.q.copy(cam.quaternion).invert().multiply(q); o.c.set(0, 0, 0); }, at: end }, { shape: SHAPES.open, sec: 0.14, fast: 0.1, to: (o) => { A.see(_a.copy(p).addScaledVector(lift, o.k), o.p); o.q.copy(cam.quaternion).invert().multiply(q); o.c.set(0, 0, 0); } }]);
  }
  throwIt() {
    const w = this.item, A = this.A; if (!w) return; this.item = null; const cam = this.G.player.camera; A.play('R', [{ shape: A.arm.R.shape, sec: 0.2, must: true, elbow: [0.9, 0.1, 0.4], to: (o) => { o.p.set(0.25, 0.0, -0.24); lay(V(-0.15, 0.85, 0.35), V(-0.2, 0.4, -0.9), o.q); }, hold: 0.02 }, { shape: SHAPES.open, fast: 0.1, sec: 0.13, elbow: [0.8, -0.2, 0.3], ease: (x) => x * x, must: true, to: (o) => { o.p.set(0.07, 0.02, -0.5); lay(V(-0.05, 0.1, -1), V(-0.1, -1, -0.1), o.q); }, at: () => { A.root.updateMatrixWorld(true); const p = w.m.getWorldPosition(V()), q = w.m.getWorldQuaternion(new THREE.Quaternion()); A.take('R'); if (!this.now && !this.item) A.fine = 0; w.back.toss(p, q); void cam; } }, { shape: SHAPES.rest, sec: 0.2, to: (o) => { o.p.set(0.04, -0.2, -0.5); lay(V(-0.2, -0.5, -0.8), V(-0.3, -0.7, 0.4), o.q); } }]);
  }
  turnThing(mx, my) { const t = this.item?.turn; if (!t) return; t.gy = Math.max(-1.25, Math.min(1.25, t.gy + mx * 0.006)); t.gx = Math.max(-0.95, Math.min(0.95, t.gx + my * 0.006)); }
  // into the bag
  bag() { const w = this.item, A = this.A; if (!w) return; this.item = null; A.stow('R', () => { w.m.geometry.dispose(); if (!this.now && !this.item) A.fine = 0; }); }
  // ---------------- every moment ----------------
  pose(w, dt) {
    const p = w.page, cam = this.G.player.camera, P = this.G.player, k = smoother(sat(w.k)), t = w.t, D = p.reach(cam), x = p.alone ? -((p.bag + p.w) / 2 - p.w / 2) * p.m : 0; w.D = damp(w.D ?? D, D, 10, dt); const sw = P.sway ?? { x: 0, y: 0 };
    const to = _a.set(x + 0.0016 * Math.sin(t * 0.9) + sw.x * 0.2, -p.low * (w.D / p.far) + 0.0022 * Math.sin(t * 1.25) + (sw.y ?? 0) * 0.2, -w.D), from = w.start && !w.out ? this.A.see(w.start, _b) : w.start && w.back ? this.A.see(w.start, _b) : _b.set(-0.14, -0.6, -0.27); p.pos.lerpVectors(from, to, k); const h = 1 - k; p.pos.y += 0.05 * Math.sin(Math.PI * k) * (w.start ? 1 : 0); p.rot.set(-0.13 - 0.85 * h, 0.22 * h, 0.1 * h + 0.004 * Math.sin(t * 0.77)); if (w.flip) { const f = w.flip; f.k += dt / 0.5; if (f.k >= 0.5 && f.write) { f.write(); f.write = null; p.dirty = true; } const q = smoother(sat(f.k)); p.rot.y += PI * (q < 0.5 ? q : q - 1); p.pos.y -= 0.03 * Math.sin(PI * q); if (f.k >= 1) w.flip = null; } const s = w.start && !w.out ? 0.55 + 0.45 * k : 1; p.group.scale.setScalar(s); if (w.deep) { p.pos.y -= 0.34 * smoother(w.deep); p.pos.z += 0.06 * smoother(w.deep); p.rot.x -= 0.5 * smoother(w.deep); }
  }
  update(dt) {
    const l = this.low; if (l) { l.t += dt; l.deep = Math.min(1, (l.deep ?? 0) + dt / 0.3); this.pose(l, dt); l.page.update(dt, this.G.player.camera, this.lit); }
    const w = this.now; if (!w) return; if (w.deep) w.deep = Math.max(0, w.deep - dt / 0.3); const p = w.page, cam = this.G.player.camera; w.t += dt; if (w.out) { p.open = Math.max(w.what === 'folder' ? 0 : p.open, p.open - dt / 0.42); if (w.what !== 'folder' || p.open < 0.55) w.k -= dt / 0.3; if (w.k <= 0) return this.drop(); } else { w.k = Math.min(1, w.k + dt / (w.from ? w.sec : 0.42)); if (w.k > 0.3) p.open = Math.min(1, p.open + dt / (w.sec - 0.15)); }
    this.pose(w, dt); const B = this.A.arm; p.shade(0, B.L.up ? _b.set(0, -0.012, -0.05).applyQuaternion(B.L.q).add(B.L.p) : null, 0.06); p.shade(1, w.tip && B.R.item ? w.tip : null, 0.012); p.shade(2, B.R.up ? (B.R.item ? _b.set(0.0, -0.03, -0.06) : _b.set(0, -0.012, -0.05)).applyQuaternion(B.R.q).add(B.R.p) : null, B.R.item ? 0.075 : 0.06); p.update(dt, cam, this.lit); void _q; void wander;
  }
}
