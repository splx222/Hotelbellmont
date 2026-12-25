// The slow sheets of mist on floors 8, 9 and 11 (F1.2): three level layers that go with the player and drift. They lie in the
// world, thin out before they reach a wall, and the flashlight shows them. How thick, and how high, per room: MIST in data/look.js.
import * as THREE from 'three';
import { air, beam } from './materials.js';
import { MIST } from '../data/look.js';

const NONE = [0, 0.25, 0.6, 1.0], R = 15, N = 10, BOX = 10;
export class Mist {
  constructor() {
    const P = [], K = [], I = []; for (let k = 0; k < 3; k++) for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { P.push((i / N) * 2 * R - R, 0, (j / N) * 2 * R - R); K.push(k); if (i < N && j < N) { const a = k * (N + 1) * (N + 1) + j * (N + 1) + i; I.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('layer', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); this.h = new THREE.Vector3(...NONE.slice(1)); this.k = { value: 0 }; this.box = { value: Array.from({ length: BOX }, () => new THREE.Vector4(9e4, 9e4, 9e4, 9e4)) }; this.lit = { value: new THREE.Vector3() };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...air, beam, k: this.k, box: this.box, h: { value: this.h }, lit: this.lit },
      vertexShader: 'attribute float layer; uniform vec3 h; varying vec3 vW; varying float vL, vE; void main() { vec4 w = modelMatrix * vec4(position, 1.0); w.y += layer < 0.5 ? h.x : layer < 1.5 ? h.y : h.z; vW = w.xyz; vL = layer; vE = abs(cameraPosition.y - w.y); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform vec4 box[${BOX}]; uniform float k, time; uniform vec3 fogC, lit, beam, torchP, torchD; varying vec3 vW; varying float vL, vE;
float seed(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(seed(i), seed(i + vec2(1.0, 0.0)), f.x), mix(seed(i + vec2(0.0, 1.0)), seed(i + 1.0), f.x), f.y); }
void main() { vec2 d = vec2(cos(vL * 2.1 + 0.4), sin(vL * 2.1 + 0.4)), p = vW.xz * 0.34 + d * time * 0.035; float n = noise(p + 0.8 * noise(p * 1.7 - time * 0.02) + vL * 5.0) * 0.65 + noise(p * 2.9 - d.yx * time * 0.05) * 0.35; vec3 v = vW - cameraPosition; float r = length(v), a = k * smoothstep(0.34, 0.78, n) * smoothstep(0.05, 0.4, vE) * smoothstep(0.7, 2.4, r) * (1.0 - smoothstep(8.0, 14.5, r));
  float in_ = 0.0; for (int i = 0; i < ${BOX}; i++) { vec2 u = min(vW.xz - box[i].xy, box[i].zw - vW.xz); in_ = max(in_, min(u.x, u.y)); } a *= smoothstep(0.0, 0.55, in_); if (a < 0.004) discard;
  vec3 c = lit; if (beam.y > 0.0) { vec3 t = vW - torchP; float q = length(t); c += vec3(1.0, 0.95, 0.85) * beam.z * 0.3 * smoothstep(beam.x, mix(beam.x, 1.0, 0.7), dot(t / q, torchD)) * max(0.0, 1.0 - q / beam.y); } gl_FragColor = vec4(c, min(0.6, a)); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.mesh.name = 'mist'; this.mesh.onAfterRender = () => { this.warm = true; };
  }
  // where the walls are: the parts of the rooms in sight, each a little longer where it goes on into the next
  walls(seen, built, outside) {
    if (outside) return this.box.value.forEach((v) => v.set(-9e4, -9e4, 9e4, 9e4)); // no walls out here
    const L = []; for (const R of seen) { const o = built.get(R.area)?.g.position; if (o) for (const c of R.cells) { const b = [c.x0, c.z0, c.x1, c.z1], on = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0) > (a1 - a0) * 0.6; for (const q of R.cells) { if (q === c) continue; if (on(c.z0, c.z1, q.z0, q.z1)) { if (Math.abs(q.x1 - c.x0) < 0.05) b[0] -= 1.2; if (Math.abs(q.x0 - c.x1) < 0.05) b[2] += 1.2; } if (on(c.x0, c.x1, q.x0, q.x1)) { if (Math.abs(q.z1 - c.z0) < 0.05) b[1] -= 1.2; if (Math.abs(q.z0 - c.z1) < 0.05) b[3] += 1.2; } } L.push([b[0] + o.x, b[1] + o.z, b[2] + o.x, b[3] + o.z]); } }
    const e = this.mesh.position, far = (b) => Math.hypot(Math.max(b[0] - e.x, 0, e.x - b[2]), Math.max(b[1] - e.z, 0, e.z - b[3])); L.sort((a, b) => far(a) - far(b)); this.box.value.forEach((v, i) => (L[i] ? v.set(...L[i]) : v.set(9e4, 9e4, 9e4, 9e4)));
  }
  // R = the room he is in, floor = how high its floor lies, air = the colour of the air there
  update(dt, id, eye, floor, fog) {
    const want = MIST.find(([re]) => re.test(id ?? ''))?.[1] ?? NONE, q = Math.min(1, dt * 1.2); this.k.value += (want[0] - this.k.value) * q; if (want[0]) this.h.set(want[1], want[2], want[3]); this.mesh.visible = !this.warm || this.k.value > 0.01; /* once with the first picture, unseen: its shader is ready then */ this.lit.value.set(fog[0] * 1.9 + 0.03, fog[1] * 1.9 + 0.03, fog[2] * 1.9 + 0.032); this.mesh.position.set(eye.x, floor, eye.z);
  }
}
