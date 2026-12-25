// Places the plan doesn't know. The floor where the service lift sometimes stops (C9, EV-1): a piece of corridor that is built only for
// that ride, between two real floors, and taken down after it. What stands in a locked room that is suddenly open (EV-3). And the
// picture of another room on a television (EV-4).
import * as THREE from 'three';
import { Floor } from './floors/common.js';
import { compile } from './compile.js';
import { FLOORS } from './rooms/index.js';
import { OPP } from './layout.js';
import { rng } from './mesher.js';
import { air } from './materials.js';

const E = Math.PI / 2;
// ---------------- the floor that isn't on the panel ----------------
const LATTICE = (K) => { const c = '#6a5a34:brassy', w = 0.66, h = 2.04; K.hung = true; for (const y of [0.012, h]) K.box(-w, y - 0.012, 0.0, w, y + 0.012, 0.03, c); for (let i = 0; i <= 10; i++) { const x = -w + 0.012 + (i * (2 * w - 0.024)) / 10; K.box(x - 0.006, 0.024, 0.004, x + 0.006, h - 0.012, 0.016, c, 'tb'); } const n = 5, m = 8, u = (2 * w) / n, v = (h - 0.06) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x0 = -w + i * u, y0 = 0.03 + j * v; for (const [a, b] of [[0, 1], [1, 0]]) K.tube([[x0 + 0.01, y0 + a * v, 0.022], [x0 + u - 0.01, y0 + b * v, 0.022]], 0.0045, c, 4); } };
FLOORS.fx = { hall: { corridor: true, who: 'Кто-то только что выставил поднос за дверь.', find: 'nothing', second: 'никогда не видно дважды', up: 'плитка, как везде', switch: false, f(F) {
  F.build('lattice', F.n(-21.1), {}, LATTICE); F.runner(F.p(-21.5, -5.7, E), { w: 1.3, l: 7.9 }); F.lay(F.p(-20.35, -4.86, 0.3), 'tray', { on: true }); F.lay(F.p(-20.44, -4.88, 0.5, 0.02), 'cup', { c: 'white' }); F.lay(F.p(-20.24, -4.82, 0.2, 0.02), 'plate');
  const t = F.console?.(F.s(-22.4), { w: 0.8 }) ?? F.table(F.s(-22.4), { w: 0.8, d: 0.35, h: 0.78 }); F.lamp(t.on(0), { h: 0.42, shade: '#d88a4a' }); F.wallLamp(F.s(-19.2, 0, 1.75)); F.wallLamp(F.s(-23.9, 0, 1.75)); F.picture(F.s(-22.4, 0, 1.72), { p: 'paint2', w: 0.6 }); } } };
export function fxData(y) {
  const F = new Floor('x', 'Этаж, которого нет', y, { h: 2.4, ceil: 'tiles' }); F.room('hall', 'Коридор', 'Коридор, где лифт не должен останавливаться.', [-25.6, -7, -17.4, -4.4], { corridor: true }); F.shaft('S', 'Шахта', 'Шахта служебного лифта между этажами.', { h: 2.45 }); F.lift('S', 'hall'); F.dummy('hall', 's', -20.9, { n: '' }); F.dummy('hall', 's', -24.8, { n: '' }); F.dummy('hall', 's', -18.2, { n: '' }); return compile([F], null);
}
// at which height it can lie on the way from one stop to another: 3 m over the floor of the storey in the middle
export const fxHeight = (a, b) => { const lo = Math.min(a, b), n = Math.round((Math.max(a, b) - lo) / 6.5); return lo + 6.5 * Math.floor((n - 1) / 2) + 3.0; };

// ---------------- a locked room that is open now ----------------
// One bedroom without entry and bath, as the closed ones are on the plan. Each comes out a little different; in all of them the light is on and somebody has only just got up
export function leftRoom(R) {
  const c = R.cells[0], x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2; R.lamps ??= [[x, z]]; const door = ['n', 's', 'w', 'e'].find((e) => c.holes[e].some((h) => h.kind === 'door')); R.falseWindow ??= { edge: OPP[door] }; const r = rng('left ' + R.id), of = (l) => l[Math.floor(r() * l.length)], ink = R.number % 2;
  return { who: 'Гость встал с постели минуту назад: простыня смята, лампа горит, вода в стакане ещё качается.', find: 'story', what: 'счёт на имя, которого не разобрать', second: 'лампа погашена', up: 'плитка над кроватью сдвинута', f(F) {
    F.bed(F.B(2.2), { w: 1.3, how: 'open', dent: 0 }); const n = F.nightstand(F.B(1.05), { in: [['pills', 'letter']] }); F.lamp(n.on(-0.05), { h: 0.36, on: 1, then: 0 }); F.lay(n.on(0.16, 0.08), 'glass'); F.wardrobe(F.A(1.3), { w: 1, hang: [of(['#38485a', '#6a4a30', '#5a2c30']), null, of(['#2a2624', '#8a7a58'])], in: ['shoes'], on: 1 });
    const t = F.table(F.A(3.3), { w: 0.9, d: 0.45, back: true }); F.lay(t.on(-0.2, 0.02, 0.2), 'paper', { p: 'bill' }); F.lay(t.on(0.22), ink ? 'ashtray' : 'cup'); F.chair(F.at(1.05, 3.3, 'A', 0.4)); F.suitcase(F.at(1.6, 4.5, 'near', 0.2), { on: 1, c: of(['#6a4020', '#4a5a3c', '#7a2c28']), in: ['shirt', 'clothes'] }); F.lay(F.at(2.6, 3.4, 'B', 0.3), 'slippers'); F.rug(F.at(2.2, 2.6), { p: of(['persian', 'persian2', 'patch']), w: 1.6, d: 1.1 }); F.picture(F.B(3.4, 1.7), { p: of(['paint1', 'paint3', 'paint4']), w: 0.6 }); F.view({ shut: 1 }); } };
}

// ---------------- another room, live ----------------
const V3 = (...a) => new THREE.Vector3(...a); let live = null;
// grey and full of lines, like everything that comes through the hotel's cameras
export function liveMaterial() { if (!live) { live = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, s: { value: 0 } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D t; uniform float s; varying vec2 vU; float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + s) * 43758.5453); } void main() { vec2 u = vU + vec2((h(vec2(floor(vU.y * 112.0), 1.0)) - 0.5) * 0.006, 0.0); float g = dot(texture2D(t, u).rgb, vec3(0.35, 0.5, 0.15)); g = pow(clamp(g * 2.6, 0.0, 1.0), 0.8); g = g * 0.72 + 0.02 + (h(floor(vU * vec2(150.0, 112.0))) - 0.5) * 0.09; g *= 0.8 + 0.2 * step(0.5, fract(vU.y * 56.0)); gl_FragColor = vec4(vec3(0.8, 0.95, 0.88) * max(g, 0.0), 1.0); }', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); live.userData.shared = true; } return live; }
export class LivePicture {
  // set = the television, R = the room that is shown
  constructor(G, set, R) {
    this.G = G; this.R = R; this.wait = 0; this.rt = new THREE.WebGLRenderTarget(200, 150, { type: THREE.HalfFloatType }); const part = set.parts.find((q) => q.p.frame === 0).m, g = part.geometry.clone(), u = g.attributes.uv; let a = [9, -9, 9, -9]; for (let i = 0; i < u.count; i++) a = [Math.min(a[0], u.getX(i)), Math.max(a[1], u.getX(i)), Math.min(a[2], u.getY(i)), Math.max(a[3], u.getY(i))]; const q = new Float32Array(u.count * 2); for (let i = 0; i < u.count; i++) { q[i * 2] = (u.getX(i) - a[0]) / (a[1] - a[0]); q[i * 2 + 1] = (u.getY(i) - a[2]) / (a[3] - a[2]); } g.setAttribute('uv', new THREE.BufferAttribute(q, 2));
    liveMaterial().uniforms.t.value = this.rt.texture; this.mesh = new THREE.Mesh(g, liveMaterial()); this.mesh.position.copy(part.position); this.mesh.rotation.copy(part.rotation); part.parent.add(this.mesh);
    const c = [...R.cells].sort((p, o) => (o.x1 - o.x0) * (o.z1 - o.z0) - (p.x1 - p.x0) * (p.z1 - p.z0))[0], o = G.hotel.built.get(R.area).g.position, K = (this.cam = new THREE.PerspectiveCamera(78, 4 / 3, 0.1, 40)); K.position.set(c.x0 + 0.4 + o.x, c.y + c.h - 0.32 + o.y, c.z0 + 0.4 + o.z); K.lookAt(c.x1 - 0.5 + o.x, c.y + 0.5 + o.y, c.z1 - 0.5 + o.z); K.updateMatrixWorld(); this.M = new THREE.Matrix4().multiplyMatrices(K.projectionMatrix, K.matrixWorldInverse); this.shot();
  }
  // a few pictures a second are enough for a camera like that
  shot() { const G = this.G, gl = G.renderer?.gl; if (!gl || !this.R.mesh) return; const back = G.hotel.behind(this.cam, this.cam.position, V3(0, 0, 0), this.M, [-1, 1, -1, 1]); if (!back) return; const on = air.mirrorOn.value, map = air.mirrorT.value; air.mirrorOn.value = 0; air.mirrorT.value = null; air.flat.value = 1; gl.setRenderTarget(this.rt); gl.render(G.scene, this.cam); gl.setRenderTarget(null); air.flat.value = 0; air.mirrorOn.value = on; air.mirrorT.value = map; back(); this.shots = (this.shots ?? 0) + 1; }
  update(dt) { live.uniforms.s.value = Math.floor((this.G.time ?? 0) * 15); if ((this.wait -= dt) > 0) return; this.wait = 0.3; this.shot(); }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.rt.dispose(); live.uniforms.t.value = null; }
}

