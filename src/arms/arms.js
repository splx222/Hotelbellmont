// Daniel's hands in his own sight. They stay down while he walks and come up only to do something: open a door, press a switch, take a
// thing, hold a paper. A hand goes to a place in the room and stays on it however he or the thing moves, or it is held before his eyes.
//   play(side, steps)   steps = [{ to, shape, sec, bow, hold, at, item }]  one after the other; when nothing follows, the hand goes down
//   to(o)               writes where the hand is wanted, in the space of his eyes: o.p = a place, o.q = how the hand lies, o.c = the point of the hand that comes there
import * as THREE from 'three';
import { load, build, UPPER, FORE, SHOULDER } from './model.js';
import { SHAPES, apply, blend, copy, chain } from './shapes.js';
import { personMaterial, heldMaterial, roomLight, beam } from '../world/materials.js';
import { six } from '../people/people.js';
import { smoother, wrap, damp } from '../engine/motion.js';
import { Touch } from './touch.js';
import { Hold } from './hold.js';
import { Work } from './work.js';
import { paperMaterial } from './page.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V(), _a = V(), _b = V(), _S = V(), _S0 = V(), _E = V(), _u = V(), _n = V(), _f = V(), _q = new THREE.Quaternion(), _h = new THREE.Quaternion(), ZAX = V(0, 0, 1), L6 = new Float32Array(24);
// how the hand lies: d = where the fingers point, n = where the palm looks (both in the space of his eyes)
// the hand on its way down into the bag
export function down(s) { const q = lay(new THREE.Vector3(-0.25 * s, -0.75, -0.6), new THREE.Vector3(-0.5 * s, -0.5, 0.6)); return (o) => { o.p.set(0.14 * s, -0.62, -0.2); o.q.copy(q); }; }
export function lay(d, n, out = new THREE.Quaternion()) { _z.copy(d).normalize().negate(); _y.copy(n).negate().addScaledVector(_z, n.dot(_z)).normalize(); _x.crossVectors(_y, _z); return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
const DOWN = { p: V(0.27, -0.66, -0.1), q: lay(V(-0.1, 0.35, -1), V(-0.55, -0.8, 0)) };

export class Arms {
  constructor(G) {
    this.G = G; this.scene = new THREE.Scene(); this.root = new THREE.Group(); this.scene.add(this.root); this.arm = {}; this.u = roomLight(); this.amb = V(); this.wait = 0; this.time = 0; this.fine = 0; this.glow = 0; this.props = new THREE.Group(); this.root.add(this.props); this.touch = new Touch(G);
    this.ready = load().then((src) => { this.mat = personMaterial(src.map, this.u, { shine: 0.1 }); this.mat.uniforms.beam = { value: V() }; this.mat.uniforms.worn = this.u.worn; this.cube = this.mat.uniforms.cube.value; for (const side of ['R', 'L']) this.make(src, side); this.hold = new Hold(this); this.work = new Work(this); });
    this.ready.catch((e) => console.error('arms', e));
  }
  make(src, side) { const s = side === 'R' ? 1 : -1, fore = new THREE.Group(), hand = new THREE.Group(); this.root.add(fore, hand); const A = { side, s, fore, hand, p: V(DOWN.p.x * s, DOWN.p.y, DOWN.p.z), q: DOWN.q.clone(), from: { p: V(), q: new THREE.Quaternion() }, goal: { p: V(), q: new THREE.Quaternion(), c: V() }, k: 1, sec: 0.3, bow: V(), step: null, list: [], shape: copy(SHAPES.rest), sfrom: copy(SHAPES.rest), sto: SHAPES.rest, sk: 1, ssec: 0.2, item: null, up: false, tw: null, live: 0 }; A.M = build(src, side, this.mat, { root: this.root, fore, hand }); if (s < 0) { A.q.x *= 1; A.q.y *= -1; A.q.z *= -1; } this.arm[side] = A; A.M.mesh.visible = false; }
  // once, behind the title: everything that will ever be drawn in here
  prime(R, camera) { if (this.primed || !this.arm.L || !this.hold) return; this.primed = true; const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2], ['surf', 4], ['lamps', 4], ['sheet', 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(new Array(3 * n).fill(0), n)); const G = (this.primer = new THREE.Group()); for (const m of [paperMaterial(null, { light: { value: V(1, 1, 1) }, dark: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 9, 0.05)) } }), this.stuff, this.hold.plain(this.u, '#888888')]) G.add(new THREE.Mesh(g, m)); this.scene.add(G); R.prime(this.scene, camera); G.removeFromParent(); this.hold.prime(R); /* kept, or the programs would be thrown away */ }
  get on() { return !!this.arm.L && (this.arm.L.up || this.arm.R.up || this.props.children.length > 0); }
  busy(side) { return !!this.arm[side]?.step; }
  // ---------------- doing things ----------------
  play(side, steps) { const A = this.arm[side]; if (!A) { for (const s of steps) s.at?.(); return; } this.drop(A); A.list = steps.slice(); const m = A.item; if (m?.userData.passing) { /* he still has the flashlight in it: that goes down first, or it would lie on the map */ m.userData.passing = false; A.list.unshift({ shape: A.sto, sec: 0.16, must: true, to: down(A.s), at: () => { if (A.item === m) this.take(side); } }); } this.next(A); }
  // what a hand was about to do is done, even if something else comes first
  drop(A) { const left = [A.step, ...A.list].filter((s) => s && !s.done); A.step = null; A.list = []; for (const s of left) if (s.must) { s.done = true; s.at?.(); } }
  next(A) { const s = A.list.shift() ?? null; A.step = s; A.from.p.copy(A.p); A.from.q.copy(A.q); A.k = 0; A.t = 0; A.sec = s ? s.sec ?? 0.3 : 0.34; A.bow.set(0, 0, 0); if (s?.bow) A.bow.set(s.bow[0] * A.s, s.bow[1], s.bow[2]); this.shape(A, s?.shape ?? (s ? A.sto : A.item ? A.sto : SHAPES.rest), s?.fast ?? A.sec * 0.85); s?.start?.(A); if (s) A.up = true; }
  shape(A, S, sec = 0.2) { A.sfrom = copy(A.shape); A.sto = typeof S === 'string' ? SHAPES[S] : S; A.sk = 0; A.ssec = Math.max(0.01, sec); }
  leave(side) { const A = this.arm[side]; if (A?.item?.userData.passing) return this.play(side, []); if (A?.step || A?.list.length) { this.drop(A); this.next(A); } }
  // the hand goes down into the bag with what it holds, and comes back empty
  stow(side, then) { const A = this.arm[side], s = A.s; this.play(side, [{ shape: A.sto, sec: 0.36, to: down(s), at: () => { this.take(side); then?.(); } }]); }
  // a thing in the hand: m hangs on the hand from now on; at, q = how it lies there
  give(side, m, at, q) { const A = this.arm[side]; if (!A) return; this.take(side); A.item = m; m.position.copy(at); m.quaternion.copy(q); m.scale.setScalar(1); A.hand.add(m); }
  take(side) { const A = this.arm[side], m = A?.item; if (!m) return null; A.item = null; m.removeFromParent(); return m; }
  // ---------------- every moment ----------------
  update(dt) {
    if (!this.arm.L) return; const P = this.G.player, cam = P.camera; this.time += dt; cam.updateMatrixWorld(); this.root.matrixAutoUpdate = false; this.root.matrix.copy(cam.matrixWorld); this.root.matrixWorldNeedsUpdate = true; this.eyes = cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    this.hold.update(dt); this.work.update(dt); for (const side of ['R', 'L']) this.one(this.arm[side], dt); this.light(dt); if (this.on) this.root.updateMatrixWorld(true);
  }
  one(A, dt) {
    const s = A.s, st = A.step, g = A.goal; if (!A.up && !st) return; g.c.set(0, 0, 0); A.t = (A.t ?? 0) + dt; const o = { p: g.p, q: g.q, c: g.c, dt, t: A.t, k: A.k, s };
    if (st) { o.p.copy(A.p); o.q.copy(A.q); st.to(o, A); } else { const y = A.item ? 0.12 : 0; o.p.set(DOWN.p.x * s, DOWN.p.y - y, DOWN.p.z); o.q.copy(DOWN.q); if (s < 0) { o.q.y *= -1; o.q.z *= -1; } }
    _a.copy(g.c).applyQuaternion(g.q); g.p.sub(_a); A.k = Math.min(1, A.k + dt / Math.max(0.01, A.sec)); const e = st?.ease ? st.ease(A.k) : smoother(A.k), b = Math.sin(Math.PI * Math.min(1, e));
    A.p.lerpVectors(A.from.p, g.p, e).addScaledVector(A.bow, b); A.q.slerpQuaternions(A.from.q, g.q, e); A.e = e;
    if (A.sk < 1) { A.sk = Math.min(1, A.sk + dt / A.ssec); blend(A.sfrom, A.sto, smoother(A.sk), A.shape); } else if (A.sfrom !== A.sto) { A.sfrom = A.sto; blend(A.sto, A.sto, 1, A.shape); }
    apply(A.M, st || A.item || !this.idle ? A.shape : A.shape, s); this.bend(A);
    if (st && A.k >= 1) { if (!st.done) { st.done = true; A.t = 0; st.at?.(A); if (A.step !== st) return; } if (st.stay ? st.stay(A) : A.t < (st.hold ?? 0)) return; if (st.end) { st.end(A); if (A.step !== st) return; } this.next(A); }
    else if (!st && A.k >= 1) { A.up = false; A.tw = null; const f = A.gone; A.gone = null; f?.(A); }
  }
  // the arm follows the hand: the shoulder belongs to the body, not to the head; the elbow hangs down and out
  bend(A) {
    const { s, M } = A, pt = this.G.player.camera.rotation.x, c = Math.cos(pt), k = Math.sin(pt), y = SHOULDER[1], z = SHOULDER[2]; _S.set(SHOULDER[0] * s, y * c + z * k, -y * k + z * c); _S0.copy(_S); _u.subVectors(A.p, _S); let d = _u.length(); const far = UPPER + FORE - 0.012; if (d > far) { _S.addScaledVector(_u, (d - far) / d); _u.subVectors(A.p, _S); d = far; } /* he puts his shoulder into it; the sleeve still goes on to where the shoulder was, so its end is never seen */ _u.multiplyScalar(1 / Math.max(1e-4, d)); d = Math.max(0.1, d);
    const a = (d * d + UPPER * UPPER - FORE * FORE) / (2 * d), h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a)); _n.set(0.62 * s, -c + 0.2 * k, k + 0.2 * c); if (A.step?.elbow) _n.set(A.step.elbow[0] * s, A.step.elbow[1], A.step.elbow[2]); const pole = _b.copy(_n); _n.addScaledVector(_u, -_n.dot(_u)).normalize(); _E.copy(_S).addScaledVector(_u, a).addScaledVector(_n, h);
    A.hand.position.copy(A.p); A.hand.quaternion.copy(A.q); _f.subVectors(A.p, _E).normalize(); A.fore.position.copy(_E); // the forearm: from the elbow to the wrist
    A.fore.quaternion.setFromUnitVectors(_a.set(0, 0, -1), _f); const B = M.bone; _f.subVectors(_S0, _E); const l = Math.max(0.05, _f.length()); _f.multiplyScalar(1 / l); _u.subVectors(A.p, _S).cross(pole); if (_u.lengthSq() < 1e-8) _u.set(s, 0, 0); _x.copy(_u).addScaledVector(_f, -_u.dot(_f)).normalize(); _y.crossVectors(_f, _x); B.upper.position.copy(_E); B.upper.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _f)); B.upper.scale.set(1, 1, l);
    // the twist of the wrist is shared between hand, cuff and sleeve, as two bones of a forearm share it
    _q.copy(A.fore.quaternion).invert(); _u.applyQuaternion(_q); const roll = wrap(Math.atan2(_u.y, _u.x) - M.hinge); B.fore.rotation.z = roll; _h.copy(_q).multiply(A.q); let tw = wrap(2 * Math.atan2(_h.z, _h.w)); const fresh = A.tw == null; if (!fresh) tw = A.tw + wrap(tw - A.tw); if (tw * s > (fresh ? 1.3 : 1.9)) tw -= s * Math.PI * 2; else if (tw * s < -4.4) tw += s * Math.PI * 2; A.tw = tw; B.twist.rotation.z = tw; const cu = roll + (tw - roll) * 0.6; A.cu = fresh ? cu : damp(A.cu, cu, 20, 0.016); B.cuff.rotation.z = A.cu; M.mesh.visible = A.up;
  }
  // the light of the place he stands in, and what the flashlight throws back at him
  light(dt) {
    const G = this.G, L = G.hotel?.cell?.room.light, u = this.u; if (L?.u) for (const k in u) if (k !== 'uAmb' && k !== 'worn' && k !== 'kept') u[k].value = L.u[k].value; const t = Math.min(1, beam.value.z) * 0.2, a = L?.u?.uAmb.value, f = this.glow; this.amb.lerp(_a.set((a?.x ?? 0.3) + t + 0.03 + f, (a?.y ?? 0.3) + t * 0.93 + 0.03 + f * 0.96, (a?.z ?? 0.3) + t * 0.8 + 0.03 + f * 0.86), this.litBy ? Math.min(1, dt * 6) : 1); u.uAmb.value = this.amb; if (this._stuff) { const s = Math.min(1, 0.16 + (this.amb.x + this.amb.y + this.amb.z) * 0.55 + (this.bright ?? 0)), h = this._stuff.uniforms.held; h.value += (Math.max(s, this.fine > 0 ? 0.25 + 0.65 * (this.hold?.lit ?? 1) : 0) - h.value) * Math.min(1, dt * 9); } for (const k in u) for (const m of this.mats()) m.uniforms[k] = u[k];
    if ((this.wait -= dt) > 0 || !L?.sample) return; this.wait = 0.1; const p = G.player.camera.position, w = this.litBy === L ? 0.45 : 1; six(L, p.x, p.y - 0.25, p.z, L6); this.litBy = L; this.cube.forEach((v, i) => { v.x += (L6[i * 4] - v.x) * w; v.y += (L6[i * 4 + 1] - v.y) * w; v.z += (L6[i * 4 + 2] - v.z) * w; v.w += (L6[i * 4 + 3] - v.w) * w; });
  }
  mats() { return [this.mat, ...(this.more ?? [])].filter(Boolean); }
  // a material for something he holds: the same light as on the hands
  lit(make) { const m = make(this.u); m.uniforms.beam = this.mat.uniforms.beam; if (m.uniforms.cube) m.uniforms.cube.value = this.cube; (this.more ??= []).push(m); return m; }
  // things out of the rooms, in the light that falls on his hands
  get stuff() { return (this._stuff ??= (() => { const m = heldMaterial().clone(); m.uniforms = { ...heldMaterial().uniforms, held: { value: 1 } }; m.isRoom = true; m.userData = { shared: true }; return m; })()); }
  // ---------------- places ----------------
  // a point of the room, in the space of his eyes; and a direction
  see(p, out = V()) { return out.copy(p).applyMatrix4(this.eyes ?? this.G.player.camera.matrixWorldInverse); }
  way(d, out = V()) { return out.copy(d).transformDirection(this.eyes ?? this.G.player.camera.matrixWorldInverse); }
  tip(side, f, shape) { const A = this.arm[side]; return A ? chain(A.M, f - 1, typeof shape === 'string' ? SHAPES[shape] : shape, A.s)[3].clone() : V(0, 0, -0.17); }
}
