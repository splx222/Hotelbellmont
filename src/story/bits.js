// Small things the scenes share: a door that somebody moves by hand, a rat on a duct, a ringing telephone, the picture of a camera on a
// screen, the lamps of a room under a scene's hand.
import * as THREE from 'three';
import { Mesher } from '../world/mesher.js';
import { can } from '../world/light.js';
import { liveMaterial } from '../world/elsewhere.js';
import { air } from '../world/materials.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), E = Math.PI / 2, N = Math.PI, W = -Math.PI / 2, SCREEN = 4; // SCREEN: the layer of what only the hotel's cameras see
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
// a door goes to this gap (0 shut, 1 open) in so many seconds; it stays there
export function* swing(d, to, sec) { if (!d) return; const from = d.open; let t = 0; if (!from && to) d.constructor.heard?.(d, 'open'); yield (dt) => { t += dt; d.open = d.want = from + (to - from) * ease(t / sec); d.set(); return t >= sec; }; d.open = d.want = to; d.set(); if (!to) d.constructor.heard?.(d, 'shut'); }
// its handle goes down, slowly, and nobody is seen doing it
export function* handle(S, d, sec = 1.6) { S.play('handleTurn', { pos: d.center.clone(), vol: 0.7 }); d.turnHandle(sec); yield sec; }
export const knocks = (S, pos, o = {}) => S.play('knock3', { pos, vol: 0.8, ...o });
export const klak = (S, pos, vol = 0.6) => S.play(`klak_${Math.floor(Math.random() * 8)}`, { pos, vol, rand: 0.04 });
// a telephone that rings until it is answered or gives up. Gives back whether he answered
export function* ring(S, d, { every = 4, most = 26, away = 12 } = {}) { const pos = d.heard.clone(); d.set(false, true); let h = S.play('phoneRing', { pos, vol: 0.65, loop: true }), t = 0, up = false; void every; d.rings = true; yield (dt) => { t += dt; up = !!d.state; return up || t > most || S.dist(pos.x, pos.z) > away; }; d.rings = false; h?.stop?.(0.04); return up; }

// a rat runs over the pipes: nothing else, for once
export class Rat {
  constructor(S, pts, speed = 2.6) { this.S = S; this.l = pts.map((p) => V(...p)); this.speed = speed; this.s = 0; this.len = 0; for (let i = 1; i < this.l.length; i++) this.len += this.l[i].distanceTo(this.l[i - 1]); if (!can.bake) return; const M = new Mesher(), c = '#2b231c'; M.pal = {}; const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#17120e' }), body = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), mat), head = new THREE.Mesh(new THREE.SphereGeometry(1, 7, 5), mat), tail = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.002, 0.17, 4), mat); void c; void M; body.scale.set(0.034, 0.034, 0.075); head.scale.set(0.02, 0.02, 0.034); head.position.set(0, 0.004, 0.09); tail.rotation.x = E; tail.position.z = -0.15; g.add(body, head, tail); this.g = g; S.H.root.add(g); }
  update(dt) { this.s += this.speed * dt; let s = this.s, i = 1; while (i < this.l.length - 1 && s > this.l[i].distanceTo(this.l[i - 1])) s -= this.l[i].distanceTo(this.l[i - 1]), i++; const a = this.l[i - 1], b = this.l[i], d = a.distanceTo(b); if (this.g) { this.g.position.lerpVectors(a, b, Math.min(1, s / d)); const run = this.s * 27, w = Math.atan2(b.x - a.x, b.z - a.z), [body, head, tail] = this.g.children; /* it gallops: the back bends and stretches, the tail follows, and it takes a corner in a curve */ this.g.position.y += 0.034 + Math.max(0, Math.sin(run)) * 0.011; this.g.rotation.order = 'YXZ'; this.yaw = this.yaw === undefined ? w : this.yaw + wrap(w - this.yaw) * (1 - Math.exp(-dt * 13)); this.g.rotation.y = this.yaw; this.g.rotation.x = Math.cos(run) * 0.13; const l = 1 + 0.13 * Math.sin(run + 0.6); body.scale.set(0.034, 0.034 / Math.sqrt(l), 0.075 * l); head.position.set(0, 0.004 - Math.cos(run) * 0.004, 0.09 * l); tail.rotation.set(E + Math.cos(run - 1) * 0.2, 0, Math.sin(this.s * 9) * 0.22 + wrap(this.yaw - w)); tail.position.z = -0.15 * l; } if ((this.wait = (this.wait ?? 0) - dt) < 0) { this.wait = 0.11 + Math.random() * 0.12; this.S.play('click', { pos: V().lerpVectors(a, b, Math.min(1, s / d)), vol: 0.05, rate: 1.6, rand: 0.25, lp: 2600 }); } if (!this.ran) { this.ran = this.S.play('rat', { pos: V().lerpVectors(this.l[0], this.l.at(-1), 0.5), vol: 0.45 }) ?? true; } return this.s >= this.len; }
  dispose() { this.g?.removeFromParent(); this.g?.traverse((m) => m.geometry?.dispose()); }
}

// what a camera of the hotel sees, on a screen that stands in a room. at = where the camera hangs, to = what it looks at; layers = who only it can see
export class Screen {
  // set = a television or the screens of a guard, n = which of them (from the left, the upper row first), rooms = what the camera sees
  constructor(S, set, { at, to, fov = 74, every = 0.12, layers = [SCREEN], n = 0, w = 320, h = 240 } = {}) {
    this.S = S; this.every = every; this.wait = 0; this.on = true; if (!can.bake || !S.G.renderer?.gl || !set) return; const G = S.G; this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }); this.mat = liveMaterial().clone(); this.mat.userData = {}; this.mat.uniforms.t.value = this.rt.texture; this.cam = new THREE.PerspectiveCamera(fov, 4 / 3, 0.1, 40); this.cam.position.set(...at); this.cam.lookAt(...to); this.cam.updateMatrixWorld(); for (const l of layers) this.cam.layers.enable(l); this.M = new THREE.Matrix4().multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse);
    const f = set.f, K = set.kind === 'monitors', part = K ? null : set.parts.find((q) => q.p.frame === 0)?.m; if (K) { const B = set.box, cw = 0.42, ch = 0.36, cols = Math.round((B[3] - B[0]) / cw), rows = Math.round(B[4] / ch), x = B[0] + ((n % cols) + 0.5) * cw - 0.026, y = rows * ch + 0.02 - (Math.floor(n / cols) + 0.5) * ch, g = new THREE.PlaneGeometry(0.292, 0.222); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.position.set(...f.out(x, y, 0.3345)); this.mesh.rotation.y = f.yaw; set.room.group.add(this.mesh); }
    else if (part) { const g = part.geometry.clone(), u = g.attributes.uv; let a = [9, -9, 9, -9]; for (let i = 0; i < u.count; i++) a = [Math.min(a[0], u.getX(i)), Math.max(a[1], u.getX(i)), Math.min(a[2], u.getY(i)), Math.max(a[3], u.getY(i))]; const q = new Float32Array(u.count * 2); for (let i = 0; i < u.count; i++) { q[i * 2] = (u.getX(i) - a[0]) / (a[1] - a[0]); q[i * 2 + 1] = (u.getY(i) - a[2]) / (a[3] - a[2]); } g.setAttribute('uv', new THREE.BufferAttribute(q, 2)); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.position.copy(part.position); this.mesh.rotation.copy(part.rotation); part.parent.add(this.mesh); }
    void G; this.shot();
  }
  view(at, to) { if (!this.cam) return; this.cam.position.set(...at); this.cam.lookAt(...to); this.cam.updateMatrixWorld(); this.M.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse); this.wait = 0; }
  show(on) { this.on = on; if (this.mesh) this.mesh.visible = on; }
  shot() { const G = this.S.G, gl = G.renderer?.gl; if (!gl || !this.cam) return; const back = G.hotel.behind(this.cam, this.cam.position, V(), this.M, [-1, 1, -1, 1]); if (!back) return; const on = air.mirrorOn.value, map = air.mirrorT.value; air.mirrorOn.value = 0; air.mirrorT.value = null; air.flat.value = 1; gl.setRenderTarget(this.rt); gl.render(G.scene, this.cam); gl.setRenderTarget(null); air.flat.value = 0; air.mirrorOn.value = on; air.mirrorT.value = map; back(); }
  update(dt) { if (!this.on || !this.mat) return; this.mat.uniforms.s.value = Math.floor((this.S.G.time ?? 0) * 15); if ((this.wait -= dt) > 0) return; this.wait = this.every; this.shot(); }
  dispose() { this.mesh?.removeFromParent(); this.mesh?.geometry.dispose(); this.rt?.dispose(); this.mat?.dispose(); }
}
// is Sara beside him, or only on the radio?
export const beside = (S) => { const a = S.cast.get('sara'); return !!a?.here && Math.hypot(a.pos.x - S.P.pos.x, a.pos.z - S.P.pos.z) < 11 && Math.abs(a.pos.y - S.P.pos.y) < 3; };
export const yOf = (n) => -6.5 * (n - 1);
