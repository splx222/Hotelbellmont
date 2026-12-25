// A paper he really holds: the plan with its folder and the list of the bag, a letter, a photograph. What stands on it is a piece of the
// page (index.html), copied onto it (ui/copy.js), so everything on it still works: the pencil in his hand clicks what it points at.
// All in the space of his eyes, in metres. The sheets fold along their creases, bend, and turn over the top edge.
import * as THREE from 'three';
import { copy } from '../ui/copy.js';
import { SHAPES } from './shapes.js';
import { smoother, damp } from '../engine/motion.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, sat = (x) => Math.max(0, Math.min(1, x)), part = (k, a, b) => smoother(sat((k - a) / (b - a))), _a = V(), _b = V(), _q = new THREE.Quaternion();
export const paperMaterial = (map, o = {}) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, light: o.light, front: { value: new THREE.Color(o.front ?? '#cdb98c') }, back: { value: new THREE.Color(o.back ?? '#d8ccae') }, plain: { value: o.plain ? 1 : 0 }, dark: o.dark },
  vertexShader: 'varying vec2 vU; varying vec3 vN, vP; void main() { vU = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform sampler2D map; uniform vec3 light, front, back; uniform float plain; uniform vec4 dark[3]; varying vec2 vU; varying vec3 vN, vP; void main() { vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec4 t = texture2D(map, vU); if (t.a < 0.45 && plain < 0.5) discard; vec3 c = plain > 0.5 ? front : t.rgb / max(t.a, 0.01); if (!gl_FrontFacing) c = back * (0.93 + 0.07 * sin(vU.x * 90.0) * sin(vU.y * 70.0));
    float l = 0.42 + 0.66 * max(0.0, dot(N, normalize(vec3(0.18, 0.62, 0.76)))), s = 1.0; for (int i = 0; i < 3; i++) { vec3 d = vP - dark[i].xyz; d.z *= 2.2; s *= 1.0 - 0.5 * smoothstep(dark[i].w, dark[i].w * 0.25, length(d)); } gl_FragColor = vec4(c * light * l * s, 1.0); }` });

// one sheet: r = where it lies on the page [x0, y0, x1, y1] in metres, uv = the same in parts of the picture, cx, cy = its creases in metres from its upper left corner
class Sheet {
  constructor(r, uv, mat, cx = [], cy = [], fine = 5) {
    Object.assign(this, { r, cx, cy, ax: cx.map(() => 0), ay: cy.map(() => 0), bow: 0, turn: 0, w: r[2] - r[0], h: r[3] - r[1] }); const cut = (c, l) => { const e = [0, ...c, l], o = []; for (let i = 0; i + 1 < e.length; i++) { const n = Math.max(2, Math.round((fine * (e[i + 1] - e[i])) / l) + 1), q = []; for (let j = 0; j <= n; j++) q.push(e[i] + ((e[i + 1] - e[i]) * j) / n); o.push(q); } return o; };
    const P = [], U = [], I = []; for (const X of cut(cx, this.w)) for (const Y of cut(cy, this.h)) { const n0 = P.length / 2, m = X.length; for (const y of Y) for (const x of X) { P.push(x, y); U.push(uv[0] + ((uv[2] - uv[0]) * x) / this.w, 1 - (uv[1] + ((uv[3] - uv[1]) * y) / this.h)); } for (let j = 0; j + 1 < Y.length; j++) for (let i = 0; i + 1 < m; i++) { const a = n0 + j * m + i; I.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); } }
    this.at = P; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((P.length / 2) * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((P.length / 2) * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.lay();
  }
  // where a point of the sheet is now. x, y in metres from its upper left corner
  point(x, y, out = V()) {
    const run = (t, c, a) => { let p = 0, z = 0, g = 0, l = 0; for (let i = 0; i < c.length && c[i] < t - 1e-6; i++) { p += (c[i] - l) * Math.cos(g); z += (c[i] - l) * Math.sin(g); g += a[i]; l = c[i]; } return [p + (t - l) * Math.cos(g), z + (t - l) * Math.sin(g), g]; };
    const [X, zx, gx] = run(x, this.cx, this.ax); let [Y, zy] = run(y, this.cy, this.ay); if (this.turn) { /* its lower end is lifted and rolled up over the sheet, over the top edge and away behind */ const R = 0.034, k = this.turn, y0 = this.h * (1 - smoother(sat(k / 0.72))) - 0.02, more = PI * smoother(sat((k - 0.5) / 0.5)), n = Math.max(1, Math.round(y / 0.012)), d = y / n; Y = 0; zy = 0; for (let i = 0; i < n; i++) { const g = Math.min(PI * 0.96, Math.max(0, ((i + 0.5) * d - y0) / R)) + more; Y += Math.cos(g) * d; zy += Math.sin(g) * d; } }
    const b = this.bow * ((2 * x) / this.w - 1) ** 2 + this.bow * 0.35 * ((2 * y) / this.h - 1) ** 2; return out.set(this.r[0] + X - zy * Math.sin(gx), -this.r[1] - Y, zx + zy * Math.cos(gx) + b + (this.up ?? 0));
  }
  lay() { const p = this.mesh.geometry.attributes.position, A = this.at; for (let i = 0; i < p.count; i++) { this.point(A[i * 2], A[i * 2 + 1], _a); p.setXYZ(i, _a.x, _a.y, _a.z); } p.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); }
}

export class Page {
  // el: what stands on it; m: metres for one point of the page; k: points of its picture for one of the page
  constructor(arms, el, { w, h, m, k = 1.7, kind = 'leaf', far = 0.44, low = 0.02, wide = 0.74, high = 0.76 }) {
    Object.assign(this, { A: arms, el, w, h, m, k, kind, W: w * m, H: h * m, far, low, wide, high }); const c = (this.canvas = document.createElement('canvas')); c.width = Math.round(w * k); c.height = Math.round(h * k); this.g = c.getContext('2d'); const T = (this.map = new THREE.CanvasTexture(c)); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter;
    this.light = { value: V(1, 1, 1) }; this.dark = { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 9, 0.05)) }; this.group = new THREE.Group(); this.pos = V(0, -0.5, -far); this.rot = new THREE.Euler(-0.2, 0, 0); this.open = 0; this.sheets = []; this.t = 0; this.dirty = true; this.over_ = kind === 'leaf' ? [] : null; const S = (r, cx, cy, o = {}) => { const px = r.map((v, i) => v * m - (i % 2 ? this.H / 2 : this.W / 2)), s = new Sheet(px, [r[0] / w, r[1] / h, r[2] / w, r[3] / h], paperMaterial(o.map ?? T, { light: this.light, dark: this.dark, ...o }), cx.map((v) => v * m), cy.map((v) => v * m), o.fine); this.group.add(s.mesh); this.sheets.push(s); return s; }; this.add = S;
  }
  // the folder: a board with its three tabs, the plan folded twice across and once down on it, and the list of the bag on the flap
  folder(main, head, bag) { this.board = this.add([0, 0, main, head], [], [], { front: '#cdb98c' }); this.back = this.add([-7, head - 3, main + 7, this.h + 7], [], [], { plain: true, front: '#b9a273', back: '#a8905f' }); this.back.up = -0.0022; this.board.up = -0.0014; this.flap = this.add([bag, head, this.w, this.h], [], [], { back: '#b9a273' }); this.sheet = this.add([0, head, main, this.h], [main / 3, (main * 2) / 3], [(this.h - head) / 2], { fine: 9 }); this.main = main; this.head = head; this.bag = bag; return this; }
  leaf(creases = 1) { this.sheet = this.add([0, 0, this.w, this.h], [], creases ? Array.from({ length: creases }, (_, i) => (this.h * (i + 1)) / (creases + 1)) : [], { fine: 9, back: '#d9cfb4' }); return this; }
  paint() { this.dirty = false; copy(this.el, this.g, this.k, this.over_); this.map.needsUpdate = true; }
  // the old picture goes over the top edge, the new one lies under it (back: it comes from there again)
  turnOver(back = false) {
    const c = document.createElement('canvas'), y = Math.round((this.head ?? 0) * this.k), w = Math.round((this.main ?? this.w) * this.k); c.width = w; c.height = this.canvas.height - y; c.getContext('2d').drawImage(this.canvas, 0, -y); this.done(this.over); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4;
    const s = new Sheet(this.sheet.r, [0, 0, 1, 1], paperMaterial(T, { light: this.light, dark: this.dark }), [], [], 22); s.up = 0.0016; this.group.add(s.mesh); this.over = { s, T, k: 0, back }; s.bow = this.sheet.bow; if (back) { /* the sheet below stays as it was until the other one has come down on it */ s.mesh.material.uniforms.map.value = this.map; this.over.old = T; this.sheet.mesh.material.uniforms.map.value = T; this.swap(s, this.sheet); }
  }
  swap(a, b) { const u = a.mesh.geometry.attributes.uv, v = b.mesh.geometry.attributes.uv; const y1 = this.head ? this.head / this.h : 0, x1 = this.main ? this.main / this.w : 1; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * x1, u.getY(i) * (1 - y1)); this.was = v.array.slice(); for (let i = 0; i < v.count; i++) v.setXY(i, v.getX(i) / x1, v.getY(i) / (1 - y1)); u.needsUpdate = v.needsUpdate = true; }
  done(o) { if (!o) return; if (o.back) { this.sheet.mesh.material.uniforms.map.value = this.map; const v = this.sheet.mesh.geometry.attributes.uv; v.array.set(this.was); v.needsUpdate = true; } this.group.remove(o.s.mesh); o.s.mesh.geometry.dispose(); o.s.mesh.material.dispose(); o.T.dispose(); this.over = null; }
  // u, v = parts of the page -> the place in the space of his eyes
  at(u, v, out = V(), up = 0) { const x = (u - 0.5) * this.W, y = (v - 0.5) * this.H, s = this.sheets.find((q) => q !== this.back && x >= q.r[0] && x <= q.r[2] && y >= q.r[1] && y <= q.r[3]) ?? this.sheet; s.point(x - s.r[0], y - s.r[1], out); out.z += up; return out.applyEuler(this.rot).add(this.pos); }
  spot(s, x, y, out = V(), up = 0) { s.point(x, y, out); out.z += up; return out.applyEuler(this.rot).add(this.pos); }
  get turned() { return _q.setFromEuler(this.rot); }
  // how far away it is held: as large as it may be with the room still round it
  reach(cam) { const t = Math.tan((cam.fov * PI) / 360), only = this.alone ? (this.w - this.bag) * this.m : this.W; return Math.max(this.H / (2 * t * this.high), only / (2 * t * cam.aspect * this.wide), 0.3); }
  // k: 0 folded, 1 open
  fold(k) {
    const S = this.sheet, max = PI * 0.968; if (this.flap) { S.ax[0] = max * (1 - part(k, 0.2, 0.62)); S.ax[1] = -max * (1 - part(k, 0.3, 0.72)); S.ay[0] = max * (1 - part(k, 0.66, 0.97)); S.up = 0.0006; const f = part(k, 0, 0.3), F = this.flap, g = F.mesh; const hinge = F.r[0] - 0.004; g.rotation.y = -max * (1 - f); g.position.set(0, 0, 0); _a.set(hinge, 0, 0).applyAxisAngle(_b.set(0, 1, 0), g.rotation.y); g.position.set(hinge - _a.x, 0, -_a.z + 0.004 * (1 - f)); }
    else S.ay.forEach((_, i) => { S.ay[i] = (i % 2 ? -1 : 1) * max * (1 - part(k, 0.3 * i, 0.72 + 0.28 * i)); }); S.bow = (this.flap ? 0.004 : 0.009) + 0.0015 * Math.sin(this.t * 0.7); S.lay();
  }
  flapEdge(y, out = V()) { const F = this.flap; out.set(F.r[2], -F.r[1] - y, 0).applyAxisAngle(_b.set(0, 1, 0), F.mesh.rotation.y).add(F.mesh.position); return out.applyEuler(this.rot).add(this.pos); }
  update(dt, cam, lit) {
    this.t += dt; const o = this.over; if (o) { o.k += dt / 0.55; const e = sat(o.k); o.s.turn = o.back ? 1 - e : e; o.s.lay(); if (o.k >= 1) this.done(o); } if (this.open !== this.last || Math.floor(this.t * 20) !== this.beat) { this.last = this.open; this.beat = Math.floor(this.t * 20); this.fold(this.open); } const L = this.light.value, a = this.A.amb; const s = Math.max(0.2, (a.x + a.y + a.z) / 3); this.lit = damp(this.lit ?? lit, lit, 12, dt); const b = 0.13 + 0.74 * this.lit; L.set(b * (0.9 + 0.1 * a.x / s), b * (0.9 + 0.1 * a.y / s), b * (0.88 + 0.1 * a.z / s)); if (this.dirty) this.paint(); this.group.position.copy(this.pos); this.group.rotation.copy(this.rot);
  }
  shade(i, p, r) { const d = this.dark.value[i]; if (p) d.set(p.x, p.y, p.z, r); else d.set(0, 0, 9, 0.05); }
  dispose() { this.done(this.over); for (const s of this.sheets) { s.mesh.geometry.dispose(); s.mesh.material.dispose(); } this.map.dispose(); this.group.removeFromParent(); }
}
// a hand that holds the edge of a sheet: the thumb on it, the fingers behind; the sheet goes in as far as the root of the thumb
export function edge(M, s) { void M; return { S: SHAPES.sheet, c: V(-0.012 * s, -0.0455, -0.066) }; }
