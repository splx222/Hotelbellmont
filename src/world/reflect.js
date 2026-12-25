// What a mirror shows (F1.6). One module for looking glasses, the steel wall, the lift's back wall and standing water: the rooms
// are drawn a second time from the other side of the surface, at half size, before the picture itself. Only one surface at a
// time: the one that takes most of the view. The others show a dull sheen until it is their turn.
// Layers: 0 = everywhere, 1 = throws a shadow in the flashlight, SHOWN = only in reflections, REAL = only before one's own eyes.
import * as THREE from 'three';
import { air, beam, evenLight } from './materials.js';
import { REFLECT } from '../data/look.js';

export const SHOWN = 2, REAL = 3;
export const sheets = new Set(); // every reflecting surface that stands somewhere
let glassy = null; const V3 = (...a) => new THREE.Vector3(...a);
const VERT = 'attribute vec4 sheet; varying vec3 vW, vN; varying vec2 vP; varying vec4 vH; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vP = uv; vH = sheet; gl_Position = projectionMatrix * viewMatrix * w; }';
// vP = metres from the middle, vH = half its width and height, how old, 1 = steel
const FRAG = `uniform sampler2D mirrorT; uniform mat4 mirrorM; uniform vec4 mirrorP; uniform float mirrorOn, age; uniform vec3 fogC, beam, torchP; uniform vec2 fogN; varying vec3 vW, vN; varying vec2 vP; varying vec4 vH;
float h1(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + 1.0), f.x), f.y); }
void main() { vec3 n = normalize(vN), eye = normalize(cameraPosition - vW), r = reflect(-eye, n); float far = length(cameraPosition - vW), here = mirrorOn * step(abs(dot(vW, mirrorP.xyz) + mirrorP.w), 0.02) * step(0.995, dot(n, mirrorP.xyz)) * (1.0 - smoothstep(${REFLECT.fade[0].toFixed(1)}, ${REFLECT.fade[1].toFixed(1)}, far));
  vec3 dull = fogC * (0.75 + 0.5 * r.y) + vec3(0.012), c = dull; vec4 q = mirrorM * vec4(vW, 1.0); vec2 p = q.xy / q.w; float edge = min(vH.x - abs(vP.x), vH.y - abs(vP.y)), old = vH.z + age * 0.5;
  if (vH.w > 0.5) { float line = vn(vec2(vP.x * 3.0, vP.y * 420.0)); if (here > 0.0) { vec3 s = vec3(0.0); for (int i = 0; i < 7; i++) { float k = float(i) - 3.0; s += texture2D(mirrorT, p + vec2((line - 0.5) * 0.0016, k * 0.0075)).rgb * (1.0 - abs(k) * 0.2); } c = mix(dull, s / 4.6, here); } c = c * vec3(0.6, 0.62, 0.64) * (0.86 + 0.24 * line) + fogC * 0.12; c *= 1.0 - 0.35 * smoothstep(0.55, 0.8, vn(vP * 5.0 + 3.0)) * old; }
  else { if (here > 0.0) { vec2 w = (vec2(vn(vP * 5.0), vn(vP * 5.0 + 9.0)) - 0.5) * 0.0022; c = mix(dull, texture2D(mirrorT, p + w).rgb, here); } c *= vec3(0.86, 0.9, 0.87); c += fogC * 0.05;
    // silver that has come off: brown along the edges, a few pinpricks, a breath of dust that thickens with the years
    float cloud = vn(vP * 13.0 + 5.0) * 0.55 + vn(vP * 37.0) * 0.45, rot = smoothstep(0.5, 1.0, cloud * 0.55 + (0.25 + old * 0.5) * exp(-edge * (34.0 - old * 16.0))), spot = smoothstep(0.93 - old * 0.03, 0.97, vn(vP * 95.0)) * smoothstep(0.55, 0.8, cloud); c = mix(c, c * 0.35 + fogC * vec3(0.34, 0.27, 0.18), min(0.8, rot * 0.9 + spot * 0.5)); c = mix(c, fogC * 0.9, old * (0.07 + 0.16 * smoothstep(0.35, 0.9, vn(vP * vec2(5.0, 2.6) + 11.0)))); }
  if (beam.y > 0.0) { vec3 d = normalize(torchP - vW); c += vec3(1.0, 0.94, 0.8) * beam.z * (vH.w > 0.5 ? 0.35 * pow(max(0.0, dot(r, d)), 60.0) : 1.7 * pow(max(0.0, dot(r, d)), 900.0) + 0.16 * pow(max(0.0, dot(r, d)), 40.0)); }
  gl_FragColor = vec4(mix(c, fogC, 1.0 - exp(-max(0.0, far - fogN.x) * fogN.y)), 1.0); }`;
export const mirrorMaterial = () => { if (!glassy) { glassy = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...air, beam } }); glassy.userData.shared = true; } return glassy; };

const outline = { box: () => null, oval: (a, b) => Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * 2 * Math.PI) * a, Math.sin((i / 24) * 2 * Math.PI) * b]), arch: (a, b, k) => [[-a, -b], [a, -b], ...Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * Math.PI; return [Math.cos(t) * a, b - k + Math.sin(t) * k]; })] };
// a sheet 2a x 2b round the middle (x, y, z) of the frame f; f null = already in the space of its mesh
export function sheet(f, a, b, { x = 0, y = 0, z = 0.024, shape = 'box', k = 0, old = 0.25, steel = false } = {}) {
  const O = f ? (u, v) => f.out(x + u, y + v, z) : (u, v) => [x + u, y + v, z], N = f ? [f.s, 0, f.c] : [0, 0, 1], line = outline[shape](a, b, k), P = line ? [[0, 0], ...line] : [[-a, -b], [a, -b], [a, b], [-a, b]], I = line ? line.flatMap((_, i) => [0, i + 1, ((i + 1) % line.length) + 1]) : [0, 1, 2, 0, 2, 3], g = new THREE.BufferGeometry(), at = (n, v) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, v.length / P.length));
  at('position', P.flatMap(([u, v]) => O(u, v))); at('normal', P.flatMap(() => N)); at('uv', P.flat()); at('sheet', P.flatMap(() => [a, b, old, steel ? 1 : 0])); g.setIndex(I); g.computeBoundingBox(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mirrorMaterial()); m.name = steel ? 'steel' : 'mirror'; m.userData.corners = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => O(u, v)); m.userData.normal = N; sheets.add(m); return m;
}
// standing water: its mesh is there already
export function pool(m, w) { m.userData.corners = [[w.x0, w.y, w.z1], [w.x1, w.y, w.z1], [w.x1, w.y, w.z0], [w.x0, w.y, w.z0]]; m.userData.normal = [0, 1, 0]; m.userData.water = true; sheets.add(m); return m; }

// a floor that is polished or wet: nothing is drawn for it, its room's own material shows the picture (materials.js). It gives way to real mirrors and pools
export function floorSheet(c) { const m = new THREE.Object3D(); m.name = 'polished floor'; m.userData.floor = true; m.userData.k = 0.12; return pool(m, { x0: c.x0, z0: c.z0, x1: c.x1, z1: c.z1, y: c.y }); }

const _m = new THREE.Matrix4(), _p = V3(), _n = V3(), _v = new THREE.Vector4(), _a = V3(), _b = V3(), _q = new THREE.Vector4(), HALF = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
const shows = (o) => { for (; o; o = o.parent) { if (!o.visible) return false; if (o.isScene) return true; } return false; };
const roomOf = (o) => { for (; o; o = o.parent) if (o.userData.R) return o.userData.R; return null; };
export class Reflections {
  constructor() { this.eye = new THREE.PerspectiveCamera(); this.eye.matrixWorldAutoUpdate = false; this.eye.layers.enable(SHOWN); this.now = null; this.on = 0; this.stats = { calls: 0, tris: 0 }; }
  resize(w, h) { this.rt?.dispose(); this.w = Math.round(w * REFLECT.size); this.h = Math.round(h * REFLECT.size); this.rt = new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.fresh = true; }
  // the part of the picture a surface takes [x0, x1, y0, y1], or null; and its plane into _n (looking out) and _p
  part(m, camera, M) {
    const C = m.userData.corners; _n.fromArray(m.userData.normal).transformDirection(m.matrixWorld); _p.fromArray(C[0]).applyMatrix4(m.matrixWorld); _a.copy(camera.position).sub(_p); if (_a.dot(_n) < 0.02) return null; const q = [9, -9, 9, -9]; let behind = 0; for (const c of C) { _a.fromArray(c).applyMatrix4(m.matrixWorld); _v.set(_a.x, _a.y, _a.z, 1).applyMatrix4(M); if (_v.w < 0.05) { behind++; continue; } const x = _v.x / _v.w, y = _v.y / _v.w; q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); q[2] = Math.min(q[2], y); q[3] = Math.max(q[3], y); }
    if (behind === 4) return null; if (behind) { q[0] = -1; q[1] = 1; q[2] = -1; q[3] = m.userData.water ? Math.min(1, q[3]) : 1; if (!m.userData.water && behind > 2) return null; } const r = [Math.max(-1, q[0]), Math.min(1, q[1]), Math.max(-1, q[2]), Math.min(1, q[3])]; return r[0] < r[1] && r[2] < r[3] ? r : null;
  }
  // which surface is it this time? What lies in the same plane is one surface
  choose(camera, hotel) {
    _m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); let best = null; const planes = [];
    for (const m of sheets) { if (!shows(m) || (m.userData.floor && !(air.fine.value > 1.5))) continue; m.updateWorldMatrix(true, false); const r = this.part(m, camera, _m); if (!r) continue; const R = roomOf(m); if (R && !hotel.all) { const f = hotel.frames.get(R); if (!f) continue; r[0] = Math.max(r[0], f[0]); r[1] = Math.min(r[1], f[1]); r[2] = Math.max(r[2], f[2]); r[3] = Math.min(r[3], f[3]); if (r[0] >= r[1] || r[2] >= r[3]) continue; } let far = 0; if (!m.userData.water) { _a.set(0, 0, 0); for (const c of m.userData.corners) _a.add(_b.fromArray(c)); _a.multiplyScalar(0.25).applyMatrix4(m.matrixWorld); far = _a.distanceTo(camera.position); if (far > REFLECT.fade[1]) continue; }
      const d = -_n.dot(_p), same = planes.find((q) => q.n.dot(_n) > 0.9999 && Math.abs(q.d - d) < 0.004), big = (r[1] - r[0]) * (r[3] - r[2]) * (m.userData.k ?? 1); if (same) { same.big += big; same.r = [Math.min(same.r[0], r[0]), Math.max(same.r[1], r[1]), Math.min(same.r[2], r[2]), Math.max(same.r[3], r[3])]; same.list.push(m); } else planes.push({ n: _n.clone(), d, p: _p.clone(), r, big, list: [m] }); }
    for (const q of planes) { const mine = this.now && this.now.n.dot(q.n) > 0.9999 && Math.abs(this.now.d - q.d) < 0.03; if (mine) q.mine = true; if (q.big < (mine ? 0.007 : 0.01)) continue; /* a glint at the far end of a hall isn't worth a second picture */ if (!best || q.big * (mine ? 1.35 : 1) > best.big * (best.mine ? 1.35 : 1)) best = q; } return best;
  }
  // drawn before the picture itself. hotel.behind() shows what the mirror sees and gives back how to undo that
  render(gl, scene, camera, hotel, dt = 1 / 60) {
    this.stats.calls = this.stats.tris = 0; const best = this.choose(camera, hotel), k = dt / REFLECT.turn; if (!this.warm) { this.warm = true; return this.draw(gl, scene, camera, { n: V3(0, 0, 1), d: -camera.position.z + 9, p: V3(0, 0, camera.position.z - 9), r: [-0.01, 0.01, -0.01, 0.01], list: [] }, null); } /* its shaders are ready with the first picture */
    if (!best) { this.now = null; this.on = 0; air.mirrorOn.value = 0; return; } if (this.now && !best.mine && this.on > 0 && !this.fresh) { const still = this.now, r = still.list.some((m) => sheets.has(m) && shows(m)) ? this.part(still.list[0], camera, _m) : null; if (r) { this.on = Math.max(0, this.on - k); still.r = r; } else this.on = 0; if (this.on > 0) { air.mirrorOn.value = this.on; return this.draw(gl, scene, camera, still, hotel); } }
    if (!best.mine) this.on = this.now || this.fresh === false ? 0 : 1; this.fresh = false; this.now = best; this.on = Math.min(1, this.on + k); air.mirrorOn.value = this.on; this.draw(gl, scene, camera, best, hotel);
  }
  draw(gl, scene, camera, s, hotel) {
    const E = this.eye, n = s.n, T = this.rt, I = gl.info.render, c0 = I.calls, t0 = I.triangles, side = n.dot(camera.position) + s.d; // how far the eye is before the plane
    // the eye on the other side of the glass, turned so that left stays left on the screen
    const e = camera.matrixWorld.elements, flip = (i, q) => { q.set(e[i], e[i + 1], e[i + 2]); return q.addScaledVector(n, -2 * q.dot(n)); }; E.position.copy(camera.position).addScaledVector(n, -2 * side); const X = flip(0, V3()).negate(), Y = flip(4, V3()), Z = flip(8, V3()); E.matrixWorld.makeBasis(X, Y, Z).setPosition(E.position); E.matrixWorldInverse.copy(E.matrixWorld).invert(); E.projectionMatrix.copy(camera.projectionMatrix); _m.multiplyMatrices(E.projectionMatrix, E.matrixWorldInverse); air.mirrorM.value.multiplyMatrices(HALF, _m); air.mirrorP.value.set(n.x, n.y, n.z, s.d);
    const back = hotel?.behind(E, s.p, n, _m.clone(), [-s.r[1], -s.r[0], s.r[2], s.r[3]]);
    // nothing on the wrong side of the glass: the near plane is laid into it (Lengyel's oblique frustum)
    _q.set(n.x, n.y, n.z, 0); _a.copy(n).transformDirection(E.matrixWorldInverse); _b.copy(s.p).addScaledVector(n, -0.004).applyMatrix4(E.matrixWorldInverse); const C = _q.set(_a.x, _a.y, _a.z, -_a.dot(_b)), P = E.projectionMatrix.elements, qx = (Math.sign(C.x) + P[8]) / P[0], qy = (Math.sign(C.y) + P[9]) / P[5], qw = (1 + P[10]) / P[14], f = 2 / (C.x * qx + C.y * qy - C.z + C.w * qw); P[2] = C.x * f; P[6] = C.y * f; P[10] = C.z * f + 1; P[14] = C.w * f; E.projectionMatrixInverse.copy(E.projectionMatrix).invert();
    const px = (v, m) => (v * 0.5 + 0.5) * m, pad = 4, x0 = Math.max(0, Math.floor(px(-s.r[1], T.width)) - pad), x1 = Math.min(T.width, Math.ceil(px(-s.r[0], T.width)) + pad), y0 = Math.max(0, Math.floor(px(s.r[2], T.height)) - pad), y1 = Math.min(T.height, Math.ceil(px(s.r[3], T.height)) + pad); T.scissorTest = true; T.scissor.set(x0, y0, x1 - x0, y1 - y0);
    gl.setRenderTarget(T); air.mirrorT.value = null; air.flat.value = 1; gl.render(scene, E); air.flat.value = 0; air.mirrorT.value = T.texture; back?.(); this.stats.calls = I.calls - c0; this.stats.tris = I.triangles - t0; void evenLight;
  }
}
