// How a person is posed and moves: one skeleton of 55 bones for everybody (assets-src/people). Started as the Rig of The Third
// Voice (src/world/figures.js); new here: legs that reach for a point, relaxed hands, lying and hanging bodies, eyelids of their own.
import * as THREE from 'three';
import { POSES } from './poses.js';
import { Soft, damp, smooth, smoother, wander, wrap } from '../engine/motion.js';
import { PLAIN } from './style.js';

// Bones rest with no rotation (their axes are the figure's own: +x its left, +y up, +z forward), so a rotation is "turn this
// part about the figure's axis". Pose lists use degrees about X (nod), Y (tilt to its left), Z (turn), applied in order.
const X = [1, 0, 0], Y = [0, 0, -1], Z = [0, 1, 0], D = Math.PI / 180;
const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _pi = new THREE.Quaternion(), _w = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _n = new THREE.Vector3(), _S = new THREE.Vector3(), _E = new THREE.Vector3(), _M = new THREE.Matrix4(), _M2 = new THREE.Matrix4(), _f = new THREE.Vector3(), _qh = new THREE.Quaternion(), _qf = new THREE.Quaternion();
const _g1 = new THREE.Vector3(), _g2 = new THREE.Vector3(), _g3 = new THREE.Vector3(), _g4 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

const STEP = 2 / Math.PI;
export class Rig {
  constructor(fig) {
    this.fig = fig; this.b = {}; this.off = {}; this.par = {}; this.meshes = []; this.tm = Math.random() * 20;
    this.cur = {}; this.from = {}; this.to = {}; this.pt = 1; this.pd = 0; this.poseName = 'stand';
    this.faceT = {}; this.faceV = {}; this.faceRate = 4; this.speaking = 0; this.still = false; this.breath = 1; this.blinks = true; this.relax = 0.32; this.lid = 0; this.mouth = null; this.next = 2 + Math.random() * 3; /* seconds to the next blink */
    this.gait = 0; this.gaitT = 0; this.goes = new Soft(0, 0.34); this.phase = 0; this.stride = this.strideT = 0.5; this.calm = false; /* the Registrar and the Duty stand as nobody stands: without shifting from foot to foot */ this.dart = { t: 1, y: 0, p: 0 }; this.armSwing = 1; this.drop = 0; this.seat = null;
    this.head = { yaw: 0, pitch: 0, tilt: 0 }; this.eye = { yaw: 0, pitch: 0 }; this.ik = { L: null, R: null }; this.grips = {}; /* fingers closed round what the hand holds (grip.js) */ this.nib = null; this.legs = { L: null, R: null }; this.rootQ = new THREE.Quaternion(); this.rootFrom = new THREE.Quaternion(); this.rootTo = new THREE.Quaternion(); this.lie = null;
    this.style = PLAIN; this.twist = 0; /* the shoulders ahead of the hips */ this.bank = 0; this.feet = null; this.stands = 0; this.girth = null; this.jump = 0; this.jumpK = 1; this.duck = 0; this.flat = true;
  }
  attach(root) { // called once the model is there
    this.root = root; root.traverse((o) => { if (o.isBone) { this.b[o.name] = o; this.off[o.name] = o.position.clone(); this.par[o.name] = o.parent && o.parent.isBone ? o.parent.name : null; } if (o.isMesh) { this.meshes.push(o); } });
    for (const n in this.b) { this.cur[n] = new THREE.Quaternion(); this.from[n] = new THREE.Quaternion(); this.to[n] = new THREE.Quaternion(); }
    const dir = (a, b) => this.restPos(b).sub(this.restPos(a));
    this.hand = {}; for (const s of ['L', 'R']) { const d = dir('wrist' + s, 'finger3_1' + s).normalize(), sd = dir('finger5_1' + s, 'finger2_1' + s); const palm = new THREE.Vector3().crossVectors(d, sd).normalize().multiplyScalar(s === 'L' ? 1 : -1);
      this.hand[s] = { d, palm, basis: new THREE.Matrix4().makeBasis(d, palm, new THREE.Vector3().crossVectors(d, palm)), len: dir('wrist' + s, 'finger3_1' + s).length() }; }
    this.leg = this.restPos('upperleg01L').y - 0.06; // hip to sole: how far a step of a given angle carries the body
    this.footY = Math.min(this.restPos('footL').y, this.restPos('footR').y); this.measure();
    this.pose(this.poseName, 0); this.face(this.faceName || '', 0); this.update(0, true);
  }
  get ready() { return !!this.root; }
  // how far the body and the clothes reach out, all round and at every height: hands and elbows stay outside of it
  measure() {
    const m = this.meshes.find((q) => q.isSkinnedMesh); if (!m) return; const g = m.geometry; if (!g.userData.girth) {
      const p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, on = m.skeleton.bones.map((b) => /^(root|spine0|pelvis|upperleg|clavicle)/.test(b.name)), G = { y0: 0.5, dy: 0.05, n: 24, a: 20, r: null }, R = (G.r = new Float32Array(G.n * G.a)), used = g.index ? new Set(g.index.array) : null;
      for (let i = 0; i < p.count; i++) { if (used && !used.has(i)) continue; let w = 0; for (let c = 0; c < 4; c++) if (on[si.getComponent(i, c)]) w += sw.getComponent(i, c); if (w < 0.7) continue; const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.floor((y - G.y0) / G.dy); if (l < 0 || l >= G.n) continue; const a = Math.floor(((Math.atan2(x, z) / (2 * Math.PI) + 1) % 1) * G.a) % G.a, r = Math.hypot(x, z); if (r > R[l * G.a + a]) R[l * G.a + a] = r; }
      const T = R.slice(); for (let l = 0; l < G.n; l++) for (let a = 0; a < G.a; a++) { let v = T[l * G.a + a]; for (const [u, b] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { const q = l + u; if (q >= 0 && q < G.n) v = Math.max(v, T[q * G.a + ((a + b + G.a) % G.a)] * (u ? 0.94 : 0.9)); } R[l * G.a + a] = v; } g.userData.girth = G;
    } this.girth = g.userData.girth;
  }
  // how deep a place (in the figure's space) lies in the body, with `pad` round it. The middle of the body leans with the back
  deep(p, pad = 0) { const G = this.girth; if (!G) return 0; const l = (p.y - G.y0) / G.dy; if (l < 0 || l >= G.n) return 0; const up = this.posOf('spine01', _g1), lo = this.b.root.position, r0 = this.restPos('spine01', _g2), r1 = this.off.root, k = Math.max(0, Math.min(1.15, (p.y - lo.y) / Math.max(0.1, up.y - lo.y))), cx = (lo.x - r1.x) * (1 - k) + (up.x - r0.x) * k, cz = (lo.z - r1.z) * (1 - k) + (up.z - r0.z) * k, x = p.x - cx, z = p.z - cz, a = Math.floor(((Math.atan2(x, z) / (2 * Math.PI) + 1) % 1) * G.a) % G.a, R = G.r[Math.floor(l) * G.a + a]; this.mid_ = [cx, cz]; return R > 0.02 ? R + pad - Math.hypot(x, z) : 0; }
  // out of the body, straight away from its middle
  outside(p, pad) { for (let i = 0; i < 2; i++) { const d = this.deep(p, pad); if (d <= 0) return p; const x = p.x - this.mid_[0], z = p.z - this.mid_[1], l = Math.hypot(x, z) || 1; p.x += (x / l) * d; p.z += (z / l) * d; } return p; }
  restPos(n, out = new THREE.Vector3()) { out.set(0, 0, 0); for (let q = n; q; q = this.par[q]) out.add(this.off[q]); return out; }
  // figure-space rotation of a bone's parent, from a set of local rotations
  _parentQ(n, set, out) { out.identity(); for (let q = this.par[n]; q; q = this.par[q]) out.premultiply(set ? set[q] : this.b[q].quaternion); return out; }
  _turn(n, ax, deg, set) { const t = set ? set[n] : this.b[n] && this.b[n].quaternion; if (!t) return; this._parentQ(n, set, _p); _q.setFromAxisAngle(_a.fromArray(ax), deg * D); t.premultiply(_p).premultiply(_q).premultiply(_pi.copy(_p).invert()); }
  posOf(n, out = new THREE.Vector3()) { out.set(0, 0, 0); for (let q = n; q; q = this.par[q]) { out.applyQuaternion(this.b[q].quaternion).add(q === 'root' ? this.b.root.position : this.off[q]); } return out; }
  // where a point of a bone is in the world (the tip of the fingers, the palm, the mouth)
  worldOf(n, local, out = new THREE.Vector3()) { out.copy(local || _e.set(0, 0, 0)); if (this.b[n]) { this.b[n].updateWorldMatrix(true, false); this.b[n].localToWorld(out); } return out; }
  palmPoint(s, out = new THREE.Vector3()) { const h = this.hand && this.hand[s]; return this.worldOf('wrist' + s, h ? _e.copy(h.d).multiplyScalar(h.len * 0.85).addScaledVector(h.palm, 0.022) : null, out); }

  // ---------- commands ----------
  pose(name, sec = 0.6) {
    this.poseName = name; if (!this.ready) return; const set = this.to; for (const n in set) { this.from[n].copy(this.cur[n]); set[n].identity(); }
    const P = POSES[name] ?? {}; this.flat = !P.lie && !P.legs && !(P.bones ?? []).some(([n]) => /leg|foot/.test(n)); /* he stands on both feet */ for (const [n, ...rots] of P.bones ?? []) if (set[n]) for (const [ax, dg] of rots) this._turn(n, ax, dg, set); // P.lie = [turn forward, height of the hips]: a body that doesn't stand on its feet
    this.lie = P.lie ?? null; this.rootFrom.copy(this.rootQ); this.rootTo.setFromAxisAngle(_a.set(1, 0, 0), (P.lie?.[0] ?? 0) * D); this.legs.L = this.legs.R = null; for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1, A = P.arms, G = P.legs; if (G) this.legs[s] = { at: new THREE.Vector3(G.at[0] * k, G.at[1], G.at[2]), pole: new THREE.Vector3(G.pole[0] * k, G.pole[1], G.pole[2]).normalize(), toe: G.toe && [new THREE.Vector3(G.toe[0][0] * k, G.toe[0][1], G.toe[0][2]).normalize(), new THREE.Vector3(...G.toe[1]).normalize()] }; const a = A?.[s] ?? A?.both; if (a) { const m = A[s] ? 1 : k, f = (v) => v && [v[0] * m, v[1], v[2]], at = new THREE.Vector3(...f(a.at)), mv = a.move, seed = k * 0.7; this.arm(s, () => { _f.copy(at); if (mv) { const u = Math.sin(this.tm * mv[3] * 6.283 + seed) * (0.75 + 0.25 * wander(this.tm * 0.9, 3)); _f.x += mv[0] * u * m; _f.y += mv[1] * u; _f.z += mv[2] * u; } if (a.on) return this.worldOf(a.on, _g4.copy(_f), _f); return this.fig.localToWorld(_f); }, { ...a, dir: f(a.dir), palm: f(a.palm), pole: f(a.pole), sec }); this.ik[s].posed = true; } else if (this.ik[s]?.posed) this.armDown(s, sec); }
    this.pt = 0; this.pd = sec; if (sec <= 0) { for (const n in set) this.cur[n].copy(set[n]); this.rootQ.copy(this.rootTo); this.pt = 1; }
  }
  // face: '' neutral, 'cry', 'frozen', 'smile', 'scream', 'talk'; or an object of weights; sec: how long the change takes
  face(name, sec = 0.4) { this.faceName = name; this.faceT = typeof name === 'string' ? (name ? { [name]: 1 } : {}) : { ...name }; this.faceRate = sec > 0 ? 1 / sec : 1e6; if (sec <= 0) this.faceV = { ...this.faceT }; }
  // lay a hand on a world point: fingers along `dir`, palm toward `palm` (both in the figure's space); w eases in over `sec`
  arm(s, at, o = {}) { const was = this.ik[s]; this.ik[s] = { at, dir: o.dir ? new THREE.Vector3(...o.dir).normalize() : null, palm: o.palm ? new THREE.Vector3(...o.palm).normalize() : null, pole: new THREE.Vector3(...(o.pole || [s === 'L' ? 0.5 : -0.5, -1, -0.25])).normalize(), w: was ? was.w : 0, k: was ? was.k : 0, want: 1, sec: o.sec ?? 0.9, flat: o.flat ?? 0, curl: o.curl ?? 0, back: o.back ?? 0, inside: o.inside, on: o.on }; }
  armDown(s, sec = 0.8) { const k = this.ik[s]; if (k) { k.want = 0; k.sec = sec; } }
  walk(on, stride) { this.gaitT = on ? 1 : 0; if (stride) { this.strideT = stride; if (!this.gait) this.stride = stride; } }
  // he turns where he stands: small steps, about one for every fifty degrees
  shuffle(a) { this.walk(a > 0, 0.15); if (a > 0) this.phase += a * 3.6; }
  // the body moved `d` metres: the legs turn over exactly as fast as the floor goes by (no sliding feet); calls onStep('L'|'R')
  stride_(d) { return d / Math.max(0.05, this.leg * this.stride * this.fig.scale.x * STEP); }
  advance(d) { if (!this.ready) return; const a = this.phase, b = (this.phase += this.stride_(d)); if (!this.onStep) return; const n = (x) => Math.floor((x - Math.PI / 2) / Math.PI); if (n(b) !== n(a)) this.onStep(n(b) % 2 ? 'R' : 'L'); }
  // the mouth moves while a voice line plays (Game.say with { mouth: rig })
  speak(done) { const k = (this._spk = (this._spk || 0) + 1); this.speakT = 1; Promise.resolve(done).catch(() => {}).then(() => { if (k === this._spk) this.speakT = 0; }); }

  // ---------- every frame ----------
  update(dt, force = false) {
    if (!this.ready || (this.still && !force)) return; const B = this.b, t = (this.tm += dt);
    // pose blend
    if (this.pt < 1) { this.pt = this.pd > 0 ? Math.min(1, this.pt + dt / this.pd) : 1; const k = ease(this.pt); for (const n in this.cur) this.cur[n].slerpQuaternions(this.from[n], this.to[n], k); this.rootQ.slerpQuaternions(this.rootFrom, this.rootTo, k); }
    for (const n in B) B[n].quaternion.copy(this.cur[n]); B.root.position.copy(this.off.root);
    if (this.extra) for (const [n, ax, dg] of this.extra) this._turn(n, ax, dg);
    // something bangs: the head goes down between the shoulders, the knees give, the hands come up a little; a moment later he breathes again
    if (this.jump > 0) { this.jump = Math.max(0, this.jump - dt / 1.5); const u = 1 - this.jump, k = (u < 0.07 ? smooth(u / 0.07) : 1 - smooth((u - 0.16) / 0.84)) * this.jumpK; this._turn('spine05', X, -5 * k); this._turn('spine02', X, 13 * k); this._turn('neck01', X, 10 * k); this._turn('head', X, -9 * k); this._turn('clavicleL', Y, -15 * k); this._turn('clavicleR', Y, 15 * k); for (const s of ['L', 'R']) { this._turn('upperarm01' + s, X, -16 * k); this._turn('lowerarm01' + s, X, -46 * k); } this.duck = 0.045 * k; } else this.duck = 0;
    // breathing
    const br = Math.sin(t * 1.35) * this.breath; if (this.breath) { this._turn('spine01', X, br * 0.4); this._turn('clavicleL', Y, -br * 0.5); this._turn('clavicleR', Y, br * 0.5); }
    // he stands on one leg and then on the other; walking, the hips go over the foot that carries, sink on the side of the one that swings and turn with it
    this.stride = damp(this.stride, this.strideT, 6, dt); this.gait = this.goes.to(this.gaitT, dt); if (this.gait < 0.004 && !this.gaitT) this.gait = this.goes.set(0); if (!this.gaitT && this.gait > 0) { const to = Math.round(this.phase / Math.PI) * Math.PI; this.phase += Math.sign(to - this.phase) * Math.min(Math.abs(to - this.phase), dt * 6.5); } // the last step is taken, not broken off
    const Y_ = this.style, g0 = this.gait, free = !this.lie && this.seat === null && !this.legs.L, run = smooth((this.stride - 0.6) / 0.24), idle = this.calm || !this.breath ? 0 : 1 - g0, side = Math.tanh(2.6 * wander(t * 0.19, 1)) * Math.min(1.25, 0.4 + 0.6 * Y_.rest); if (free) { const c = 0.45 + 0.55 * g0; this._turn('spine05', X, Y_.lean * c); this._turn('spine02', X, Y_.stoop * 0.55 * c); this._turn('neck01', X, Y_.stoop * 0.5 * c); this._turn('head', X, -Y_.stoop * 0.75 * c - Y_.lean * 0.5 * c); if (Y_.out) { this._turn('upperarm01L', Y, -Y_.out); this._turn('upperarm01R', Y, Y_.out); } if (Y_.elbow) for (const s of ['L', 'R']) this._turn('lowerarm01' + s, X, -Y_.elbow * c); } if (free && this.wide) { this._turn('upperarm01L', Y, this.wide); this._turn('upperarm01R', Y, -this.wide); } /* a wide jacket keeps the arms off the hips */ if (free) {
      const c = Math.cos(this.phase) * g0, k = Math.min(1, this.stride / 0.4), sx = -c * 0.021 * k * Y_.sway + side * 0.017 * idle, tip = c * 2.4 * k * Y_.sway - side * 1.7 * idle + this.bank * g0, turn = -Math.sin(this.phase) * g0 * 4.5 * k * (0.5 + 0.5 * Y_.sway), back = Math.asin(sx / this.leg) / D; B.root.position.x += sx; this._turn('root', Y, tip); this._turn('root', Z, turn); this._turn('spine05', Y, -tip * 1.15); this._turn('spine05', Z, -turn); this._turn('spine05', X, (1.2 + run * 8) * g0);
      for (const s of ['L', 'R']) { const k2 = s === 'L' ? 1 : -1; this._turn('upperleg01' + s, Y, back - tip + k2 * Y_.narrow * g0); this._turn('upperleg01' + s, Z, -turn + k2 * Y_.toe * (0.35 + 0.65 * g0) * 0.6); this._turn('foot' + s, Z, k2 * Y_.toe * (0.35 + 0.65 * g0) * 0.4); this._turn('foot' + s, Y, -back); this._turn('lowerarm01' + s, X, -(5 + 9 * Math.max(0, (s === 'L' ? -1 : 1) * Math.sin(this.phase)) + run * 66) * g0); }
    }
    if (this.twist && !this.lie) { const w = this.twist / D; this._turn('spine05', Z, w * 0.25); this._turn('spine03', Z, w * 0.35); this._turn('spine02', Z, w * 0.4); }
    if (idle) { const q = 0.5 + 0.5 * Y_.rest; this._turn('spine02', Z, wander(t * 0.31 * q, 4) * 1.6 * idle * q); this._turn('head', X, wander(t * 0.43 * q, 7) * 1.3 * idle * q); this._turn('head', Z, wander(t * 0.37 * q, 9) * 1.8 * idle * q); }
    if (this.speaking > 0.01 && !this.calm) { const s = this.speaking; this._turn('head', X, s * (1.6 * Math.sin(t * 3.1) + 1.4 * Math.sin(t * 5.3 + 1))); this._turn('head', Y, s * 1.5 * Math.sin(t * 1.9)); this._turn('spine02', X, s * 0.8 * Math.sin(t * 2.3 + 2)); }
    // walking: thighs swing, knees bend on the way forward, ankles keep the soles level; arms and shoulders answer
    if (this.gait > 0) {
      const g = this.gait, A = this.stride / D, ph = this.phase, bend = 8 + (44 + 14 * run) * Y_.knee * (this.stride / 0.42), up = 13 * (1 - run * 0.4) * Math.min(1, this.stride / 0.4);
      for (const [s, o] of [['L', 0], ['R', Math.PI]]) { const f = ph + o, th = STEP * Math.asin(0.985 * Math.sin(f)) * A * g, /* evenly back under the body, so that the foot that stands stays where it stands */ sw = Math.pow(Math.max(0, Math.cos(f + 0.32)), 1.4), kn = (8 + (bend - 8) * sw) * g * (Y_.limp?.[0] === s ? 1 - Y_.limp[1] * 0.75 : 1); /* the knee gives way before the foot leaves, comes through in front, and is straight again before the heel lands */
        this._turn('upperleg01' + s, X, -th - (4 + up * sw) * g); this._turn('lowerleg01' + s, X, kn); this._turn('foot' + s, X, (th > 0 ? th * 0.2 : th * 0.5) - kn * 0.42); }
      const lag = Math.sin(ph - 0.22) * g * this.armSwing; /* the arms come a little after the legs */ this._turn('upperarm01L', X, lag * A * 0.8 * Y_.arm[0]); this._turn('upperarm01R', X, -lag * A * 0.8 * Y_.arm[1]); this._turn('spine02', Z, -Math.sin(ph) * 5 * g * Y_.roll); this._turn('spine02', Y, Math.cos(ph) * 1.1 * g * Y_.roll); this._turn('spine05', Z, Math.sin(ph) * 4 * g * Y_.roll); if (Y_.nod) this._turn('head', X, Y_.nod * Math.cos(ph * 2 - 0.5) * g); this._turn('neck01', Z, Math.sin(ph) * 1.4 * g * Y_.roll);
    }
    // head and eyes
    const H = this.head; if (H.yaw || H.pitch || H.tilt) { const y = H.yaw / D, p = H.pitch / D, k = H.tilt / D; this._turn('neck01', Z, y * 0.25); this._turn('neck03', Z, y * 0.3); this._turn('head', Z, y * 0.45); this._turn('neck03', X, p * 0.4); this._turn('head', X, p * 0.6); this._turn('neck03', Y, k * 0.35); this._turn('head', Y, k * 0.65); }
    if (this.blinks && !this.calm && !this.lid) { const q = this.dart; if ((q.t -= dt) < 0) { q.t = 0.5 + Math.random() * 2.4; q.y = (Math.random() - 0.5) * 0.09; q.p = (Math.random() - 0.5) * 0.05; } this.eye.dy = q.y; this.eye.dp = q.p; }
    if (this.eye.yaw || this.eye.pitch || this.eye.dy) for (const e of ['eyeL', 'eyeR']) if (B[e]) { this._turn(e, Z, (this.eye.yaw + (this.eye.dy ?? 0)) / D); this._turn(e, X, (this.eye.pitch + (this.eye.dp ?? 0)) / D); }
    if (this.relax) for (const s of ['L', 'R']) this._fingers(s, 0, (this.relax + run * g0 * 0.4) * (this.ik[s] ? 1 - this.ik[s].w : 1));
    // feet on the floor, hips on the seat, or a body that lies or hangs
    if (this.lie) { B.root.quaternion.premultiply(this.rootQ); B.root.position.set(0, this.lie[1], this.lie[2] ?? 0); } else if (this.seat !== null) B.root.position.y = this.seat; else { const l = this.posOf('footL', _b).y, r = this.posOf('footR', _c).y, h = Math.max(0, 0.03 - Math.abs(l - r)) / 0.03, y = Math.min(l, r) - h * h * 0.0075 * g0; /* walking: from one foot onto the other without a jolt */ B.root.position.y += this.footY - y + this.drop - (this.flat && !this.gait ? this.duck : 0) + (Y_.bob * 0.01 * 0.5 * (1 + Math.cos(2 * this.phase)) - (Y_.limp ? 0.02 * Y_.limp[1] * Math.max(0, Math.cos(this.phase) * (Y_.limp[0] === 'L' ? 1 : -1)) : 0)) * g0; this.plant(dt, free); }
    for (const s of ['L', 'R']) { if (this.legs[s]) this._leg(s); this._arm(s, dt); if (!this.lie) this.clear(s); const g = this.grips[s]; if (g) { const on = !!g.m?.visible; g.k = Math.max(0, Math.min(1, g.k + (dt > 0 ? (on ? dt : -dt) / 0.25 : on ? 1 : -1))); if (!g.m && g.k <= 0) delete this.grips[s]; if (g.k > 0) for (const n in g.q) if (B[n]) B[n].quaternion.slerp(g.q[n], g.k); } }
    this._faces(dt, t);
  }
  // the eyelids and the mouth have nothing to do with each other (0.3: he talks and does not blink)
  _faces(dt, t) {
    const V = this.faceV, tg = this.faceT, k = dt > 0 ? Math.min(1, dt * this.faceRate) : 1;
    for (const n in tg) if (!(n in V)) V[n] = 0; for (const n in V) { const d = (tg[n] || 0) - V[n]; V[n] += Math.sign(d) * Math.min(Math.abs(d), k); }
    const sp = (this.speaking += ((this.speakT || 0) - this.speaking) * Math.min(1, dt * 9)); const talk = sp > 0.01 ? sp * (0.25 + 0.75 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 4.1 + 1) + 0.25 * Math.sin(t * 13))) : 0;
    if (this.blinks && (this.next -= dt) < 0) this.blink(); if (this.winkT > 0) this.winkT = Math.max(0, this.winkT - dt); const w = this.winkT > 0 ? Math.sin(Math.PI * Math.min(1, this.winkT / 0.2)) : 0, bl = Math.max(this.lid, w > 0 ? Math.min(1, w * 1.5) : 0); this.shut = Math.max(bl, V.blink || 0);
    for (const o of this.meshes) { const dic = o.morphTargetDictionary; if (!dic) continue; const I = o.morphTargetInfluences; for (const n in dic) { let v = V[n] || 0; if (n === 'talk') v = Math.min(1, v + talk); else if (n === 'blink') v += (1 - v) * bl; I[dic[n]] = v; } }
  }
  flinch(k = 1) { this.jump = 1; this.jumpK = k; this.winkT = 0.2; }
  blink() { this.winkT = 0.2; this.next = 2.2 + Math.random() * 4.2; }
  // standing, his feet stay where they stand: he sways and turns above them, and when he has turned too far for one of them it takes a step of
  // its own, first the one that has further to go. Walking takes them up again where they are
  plant(dt, free) {
    const on = free && !this.seat && this.flat && this.gait < 0.35 && dt >= 0; if (!on) { this.feet = null; this.stands = 0; return; } const f = this.fig, c = Math.cos(f.rotation.y), s = Math.sin(f.rotation.y), px = f.position.x, pz = f.position.z, F = (this.feet ??= {}); let far = null;
    this.stands = damp(this.stands, this.gaitT ? 0 : 1, this.gaitT ? 12 : 9, dt); for (const k of ['L', 'R']) {
      const h = this.posOf('foot' + k, _g1), wx = px + h.x * c + h.z * s, wz = pz - h.x * s + h.z * c, o = (F[k] ??= { x: wx, z: wz, yaw: f.rotation.y, t: 1, up: 0 }); o.hx = wx; o.hz = wz; if (Math.hypot(o.x - wx, o.z - wz) > 0.7 || this.gait > 0.12 || this.gaitT) { o.x = wx; o.z = wz; o.yaw = f.rotation.y; o.t = 1; }
      if (o.t < 1) { o.t = Math.min(1, o.t + dt / o.sec); const u = smoother(o.t); o.x = o.x0 + (wx - o.x0) * u; o.z = o.z0 + (wz - o.z0) * u; o.yaw = o.y0 + wrap(f.rotation.y - o.y0) * u; o.up = Math.sin(Math.PI * o.t) * 0.045; } else { o.up = 0; const off = Math.hypot(o.x - wx, o.z - wz) / 0.085 + Math.abs(wrap(f.rotation.y - o.yaw)) / 0.42; if (off > 1 && off > (far?.off ?? 0)) far = { o, off, k }; }
    }
    if (far && F.L.t >= 1 && F.R.t >= 1) { const o = far.o; o.t = 0; o.sec = Math.max(0.24, 0.42 - 0.06 * far.off); o.x0 = o.x; o.z0 = o.z; o.y0 = o.yaw; if (dt) this.onStep?.(far.k, true); }
    const w = this.stands * (1 - smooth(this.gait / 0.35)); if (w < 0.01) return; let low = 0; for (const k of ['L', 'R']) { const o = F[k], dx = o.x - px, dz = o.z - pz; o.fx = dx * c - dz * s; o.fz = dx * s + dz * c; this.posOf('upperleg01' + k, _g2); const l = this.off['lowerleg01' + k].length() + this.off['foot' + k].length() - 0.004, q = Math.hypot(o.fx - _g2.x, o.fz - _g2.z), top = this.footY + o.up * 0 + Math.sqrt(Math.max(0.01, l * l - q * q)); low = Math.max(low, _g2.y - top); } this.b.root.position.y -= low * w;
    for (const k of ['L', 'R']) { const o = F[k], a = wrap(o.yaw - f.rotation.y), up = 'upperleg01' + k, lo = 'lowerleg01' + k, ft = 'foot' + k, B = this.b, was = [up, lo, ft].map((n) => B[n].quaternion.clone()), t = (k === 'L' ? 1 : -1) * this.style.toe * 0.35 * D + a; this.legs[k] = { at: _g3.set(o.fx, this.footY + o.up, o.fz).clone(), pole: _g4.set(Math.sin(a * 0.6 + t * 0.4), 0, Math.cos(a * 0.6 + t * 0.4)).clone(), toe: [new THREE.Vector3(Math.sin(t), -0.9 * o.up * (o.t < 0.5 ? 6 : 1.5), Math.cos(t)).normalize(), new THREE.Vector3(0, 1, 0)] }; { const T = this.legs[k].toe, x = _g1.crossVectors(T[1], T[0]).normalize(); T[1].crossVectors(T[0], x); } this._leg(k); this.legs[k] = null; if (w < 0.999) [up, lo, ft].forEach((n, i) => { _q1.copy(B[n].quaternion); B[n].quaternion.copy(was[i]).slerp(_q1, w); }); }
  }
  // an arm that hangs, swings or reaches doesn't pass through the coat: as deep as the hand or the elbow lies in it, so far the arm goes out at the shoulder
  clear(s) {
    const B = this.b, k = s === 'L' ? 1 : -1, up = 'upperarm01' + s, lo = 'lowerarm01' + s, wr = 'wrist' + s, H = this.hand[s], K = this.ik[s]; if (K?.posed && K.w > 0.5) return; for (let i = 0; i < 3; i++) {
      this.posOf(wr, _g3); this._parentQ(wr, null, _q1); _q1.multiply(B[wr].quaternion); _g4.copy(H.d).multiplyScalar(H.len * 1.15).applyQuaternion(_q1).add(_g3); const d = Math.max(this.deep(_g3, 0.034), this.deep(_g4, 0.024)); this.posOf(lo, _g4); const e = this.deep(_g4, 0.05); if (d <= 0.001 && e <= 0.001) return; this.posOf(up, _S); const a = Math.max(d / Math.max(0.25, _S.y - _g3.y), e / Math.max(0.2, _S.y - _g4.y)) / D; this._turn(up, Y, -k * Math.min(14, a)); }
  }
  // a foot on a point of the figure's own space; the knee goes where the pole says, forwards or the wrong way
  _leg(s) {
    const K = this.legs[s], B = this.b, up = 'upperleg01' + s, lo = 'lowerleg01' + s, ft = 'foot' + s; this.posOf(up, _S); const U = this.off[lo].length(), F = this.off[ft].length(); _a.subVectors(K.at, _S); const d = Math.max(0.12, Math.min(U + F - 1e-3, _a.length())); _a.normalize();
    const x = (d * d + U * U - F * F) / (2 * d), h = Math.sqrt(Math.max(0, U * U - x * x)); _n.copy(K.pole).addScaledVector(_a, -K.pole.dot(_a)).normalize(); _E.copy(_S).addScaledVector(_a, x).addScaledVector(_n, h); _d.copy(_S).addScaledVector(_a, d); this._aim(up, lo, _c.subVectors(_E, _S).normalize(), 1); this.posOf(lo, _E); this._aim(lo, ft, _c.subVectors(_d, _E).normalize(), 1);
    if (K.toe) { _M.makeBasis(_a.crossVectors(K.toe[1], K.toe[0]).normalize(), _b.crossVectors(K.toe[0], _a), K.toe[0]); this._parentQ(ft, null, _p); B[ft].quaternion.copy(_p.invert()).multiply(_qh.setFromRotationMatrix(_M)); }
  }
  _aim(n, child, dir, w) { const B = this.b; this._parentQ(n, null, _p); _w.copy(_p).multiply(B[n].quaternion); _b.copy(this.off[child]).normalize().applyQuaternion(_w); _q.setFromUnitVectors(_b, dir); _w.premultiply(_q); _pi.copy(_p).invert(); _qf.copy(_pi).multiply(_w); B[n].quaternion.slerp(_qf, w); }
  // two-bone reach with an exact palm: shoulder and elbow bring the wrist there, the hand turns the asked way
  _arm(s, dt) {
    const K = this.ik[s]; if (!K) return; K.k = Math.max(0, Math.min(1, K.k + (K.want ? dt : -dt) / Math.max(0.01, K.sec))); K.w = ease(K.k); if (K.w <= 0) { if (!K.want) this.ik[s] = null; return; }
    const B = this.b, up = 'upperarm01' + s, lo = 'lowerarm01' + s, wr = 'wrist' + s, H = this.hand[s];
    const at = typeof K.at === 'function' ? K.at() : K.at; this.fig.updateWorldMatrix(true, false); _d.copy(at); this.fig.worldToLocal(_d); // palm target, figure space
    if (!K.posed) { /* nobody reaches through himself: what lies behind him he can't take hold of; the arm waits until he has turned */ this.posOf(up, _S); const o = (s === 'L' ? 1 : -1) * (_d.x - _S.x), a = Math.atan2(o, _d.z - _S.z * 0.5) , far = Math.hypot(o, _d.z), ok = far < 0.12 ? 1 : 1 - smooth(((a < 0 ? -a / 1.05 : a / 1.9) - 0.85) / 0.3); K.f = damp(K.f ?? ok, ok, 7, dt); K.w *= K.f; if (K.w <= 0.001) return; this.outside(_d, 0.012 + K.back); } else if (!K.inside && !K.on && !(this.lie && this.lie[0])) this.outside(_d, 0.01); /* hands laid on a coat lie on it, not in it */
    // the hand's orientation first: it says where the wrist is
    if (K.dir && K.palm) { _n.copy(K.palm).addScaledVector(K.dir, -K.palm.dot(K.dir)).normalize(); _M.makeBasis(K.dir, _n, _a.crossVectors(K.dir, _n)); _M2.copy(H.basis).transpose(); _qh.setFromRotationMatrix(_M.multiply(_M2)); } else { this._parentQ(wr, null, _qh); _qh.multiply(B[wr].quaternion); }
    const N = s === 'R' && K.posed && this.nib?.pose === this.poseName && this.grips.R?.m?.visible ? this.nib : null; if (N) { this.fig.worldToLocal(_d.copy(N.at())); _d.sub(_b.copy(N.tip).applyQuaternion(_qh)); } /* the point of the pencil, not the palm, is what has to be somewhere */
    else _d.sub(_b.copy(H.d).multiplyScalar(H.len * 0.85).addScaledVector(H.palm, 0.012 + K.back).applyQuaternion(_qh));
    this.posOf(up, _S); const U = this.off[lo].length(), F = this.off[wr].length(); _a.subVectors(_d, _S); let d = _a.length(); _a.multiplyScalar(1 / Math.max(1e-5, d)); d = Math.max(0.1, Math.min(U + F - 1e-3, d));
    const x = (d * d + U * U - F * F) / (2 * d), h = Math.sqrt(Math.max(0, U * U - x * x)); _n.copy(K.pole).addScaledVector(_a, -K.pole.dot(_a)).normalize(); _E.copy(_S).addScaledVector(_a, x).addScaledVector(_n, h); _d.copy(_S).addScaledVector(_a, d); { /* the elbow beside the ribs, not in them */ _g3.copy(_E); if (this.deep(_E, 0.045) > 0) { this.outside(_E, 0.045); _E.sub(_S).setLength(U).add(_S); } }
    const aim = (n, child, dir) => this._aim(n, child, dir, K.w);
    aim(up, lo, _c.subVectors(_E, _S).normalize());
    // after the blend the elbow is where it is: aim the forearm from there
    this.posOf(lo, _E); aim(lo, wr, _c.subVectors(_d, _E).normalize());
    // the wrist: half of the twist goes into the forearm, so the cuff does not wring
    this._parentQ(wr, null, _p); _pi.copy(_p).invert(); _qf.copy(_pi).multiply(_qh); // wanted local rotation
    if (K.dir) { _b.copy(this.off[wr]).normalize(); const tw = 2 * Math.atan2(_qf.x * _b.x + _qf.y * _b.y + _qf.z * _b.z, _qf.w), hw = Math.atan2(Math.sin(tw), Math.cos(tw)) * 0.5; _q.setFromAxisAngle(_b, hw * K.w); B[lo].quaternion.multiply(_q); this._parentQ(wr, null, _p); _pi.copy(_p).invert(); _qf.copy(_pi).multiply(_qh); B[wr].quaternion.slerp(_qf, K.w); }
    if (K.flat || K.curl) this._fingers(s, K.flat * K.w, K.curl * K.w);
  }
  // fingers: flat 0..1 straightens them, curl 0..1 closes them around something
  _fingers(s, flat, curl) {
    const H = this.hand[s], B = this.b; const hinge = _n.crossVectors(H.d, H.palm).normalize();
    for (let f = 2; f <= 5; f++) { const d1 = _a.copy(this.off[`finger${f}_2${s}`]).normalize(); const st = _b.copy(d1).addScaledVector(H.palm, -d1.dot(H.palm)).normalize().lerp(H.d, 0.45).normalize(); _p.identity(); // in the hand's own frame
      for (let j = 1; j <= 3; j++) { const n = `finger${f}_${j}${s}`, bn = B[n]; if (!bn) continue; const dj = _c.copy(j < 3 ? this.off[`finger${f}_${j + 1}${s}`] : this.off[`finger${f}_3${s}`]).normalize(); _q.setFromUnitVectors(dj, st); if (curl) _q.premultiply(_w.setFromAxisAngle(hinge, curl * [0.7, 1.75, 2.5][j - 1])); _qf.copy(_p).invert().multiply(_q); bn.quaternion.slerp(_qf, Math.min(1, flat + (curl ? 1 : 0))); _p.multiply(bn.quaternion); }
      }
  }
}
