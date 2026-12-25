// The people of the hotel (F2.1, B5): nine persons and a crowd of 6 bodies and 8 heads, all from assets-src/people. A Person is a
// group with a skeleton (rig.js), a face and a material of its own that takes the light of the room it stands in.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { roomLight, personMaterial, litMaterial, heldMaterial, cast } from '../world/materials.js';
import { Shade } from '../world/shade.js';
import { Mesher } from '../world/mesher.js';
import { Kit, Frame } from '../world/kit.js';
import { THINGS } from '../world/things.js';
import { palette } from '../world/palette.js';
import { Rig } from './rig.js';
import { HOLD, grip } from './grip.js';
import { styleOf } from './style.js';

const got = new Map(), waiting = new Map(); let files = null, told = null; const known = new Promise((ok) => (told = ok));
export const PEOPLE = ['daniel', 'sara', 'sara-ceiling', /* -bed: only the head, for a pillow */ 'sara-bed', 'elliot-bed', 'elliot', 'thomas', 'registrar', 'duty', 'man412', 'double', 'maid'];
export const BODIES = 6, HEADS = 8;
export const give = (list) => { files = list; told(); };
export const has = () => !!files;
const bytes = (url) => { const b = atob(url.slice(url.indexOf(',') + 1)), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o.buffer; };
// the trousers under a long jacket are cut off above its hem, behind (in front the jacket is open): when he sits they came through the cloth. u: where the trousers lie in the picture of the clothes
const TUCK = { elliot: { u: 0.835, y: 0.8, front: [0.7, 0.085] } }; // front: above this height only what shows in the opening of the jacket is kept
function tuck(g, { u, y, front }) { const p = g.attributes.position, t = g.attributes.uv, ix = g.index, out = []; for (let i = 0; i < ix.count; i += 3) { const v = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!v.every((k) => t.getX(k) > u && ((p.getY(k) > y && p.getZ(k) < 0.045) || (front && p.getY(k) > front[0] && Math.abs(p.getX(k)) > front[1])))) out.push(...v); } g.setIndex(out); }
// one model, decoded once: { scene, mesh, map, height }
export async function model(id) {
  if (waiting.has(id)) return waiting.get(id); const p = known.then(async () => { const g = await new GLTFLoader().parseAsync(bytes(files[id]), ''); let mesh; g.scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o; }); const map = mesh.material.map; if (map) { map.anisotropy = 2; map.minFilter = THREE.LinearMipmapLinearFilter; map.userData = { shared: true }; } mesh.geometry.userData.shared = true; mesh.geometry.computeBoundingBox(); if (TUCK[id]) tuck(mesh.geometry, TUCK[id]); const m = { id, scene: g.scene, mesh, map, height: mesh.geometry.boundingBox.max.y }; got.set(id, m); return m; });
  waiting.set(id, p); return p;
}
const thing = (name, o, mat) => { const M = new Mesher(); M.pal = palette({ area: 'f1', id: 'f1/lobby' }); const K = new Kit(M).at(new Frame()); K.fine = true; if (name === 'penciltool') K.tilt(0, 0, 0, Math.PI / 2, 0, 0, (K) => { K.lathe(0, 0, [[0.0038, -0.068], [0.0038, 0.07]], '#8a3a1c:enamel', { n: 6 }); K.lathe(0, 0, [[0.0038, 0.07], [0.0014, 0.084]], '#c8a070', { n: 6 }); K.lathe(0, 0, [[0.0014, 0.084], [0.0003, 0.088]], '#1c1a18', { n: 6 }); }); else THINGS[name](K, o ?? {}); if (name === 'tray') K.quad([-0.21, 0.0005, -0.15], [0.21, 0.0005, -0.15], [0.21, 0.0005, 0.15], [-0.21, 0.0005, 0.15], '#5c3a22'); /* its underside */ if (name === 'open') K.quad([-0.155, 0, -0.106], [0.155, 0, -0.106], [0.155, 0, 0.106], [-0.155, 0, 0.106], '#5a2420'); /* its cover, seen from below */ return new THREE.Mesh(M.geometry(), mat); };

export class Person {
  // o: pose, held (lit for the viewer), layer (0; SHOWN = only in mirrors), only (bones whose skin is kept: 'head', 'arms'), prop [hand, name]
  constructor(id, o = {}) {
    this.id = id; this.o = o; const g = (this.group = new THREE.Group()); g.name = id; g.rotation.order = 'YXZ'; this.rig = new Rig(g); this.rig.poseName = o.pose ?? 'stand'; this.rig.calm = id === 'registrar' || id === 'duty'; this.rig.style = styleOf(id); this.u = roomLight(); this.wait = 0; this.cube = null; g.userData.person = this;
    this.ready = model(id).then((m) => this.dress(m)); this.ready.catch((e) => console.error('person ' + id, e));
  }
  dress(m) {
    const root = clone(m.scene), o = this.o; root.traverse((q) => { if (q.isSkinnedMesh) this.mesh = q; }); const q = this.mesh; this.mat = personMaterial(m.map, this.u, { held: o.held }); this.cube = this.mat.uniforms.cube.value; q.material = this.mat; q.frustumCulled = false; if (o.only) q.geometry = cut(q, o.only); if (o.layer) q.layers.set(o.layer); else cast(q);
    this.group.add(root); this.group.updateMatrixWorld(true); this.rig.attach(root); if (o.prop) this.hold(...o.prop); return this;
  }
  // a thing in the hand, and the fingers closed round it (grip.js)
  hold(s, name, opt) {
    const H = HOLD[name]; if (!H) console.error('nobody can hold ' + name); if (!H || !this.mesh) return null; const m = thing(H.thing, opt ?? H.opt, this.o.held ? heldMaterial() : litMaterial(this.u)); (this.props ??= {})[s]?.removeFromParent(); this.rig.grips[s] = { ...grip(this.rig, s, m, H), m, k: 0 }; m.layers.mask = this.mesh.layers.mask; m.name = name; this.rig.b['wrist' + s].add(m); this.props[s] = m; return m;
  }
  drop(s) { this.props?.[s]?.removeFromParent(); if (this.props) delete this.props[s]; const g = this.rig.grips[s]; if (g) g.m = null; }
  // she writes: the notebook on one hand, and the point of the pencil on its right page, line after line
  write(on) {
    if (!this.rig.ready || !this.mesh) return; if (on && !this.props?.L) { const b = this.hold('L', 'notebook'), R = this.rig; this.hold('R', 'pencil'); R.nib = { pose: 'write', tip: R.grips.R.tip, at: () => { const u = (R.tm / 3.1) % 1, l = Math.floor(R.tm / 3.1) % 5, go = u < 0.8 ? u / 0.8 : 1 - (u - 0.8) / 0.2, up = u < 0.8 ? 0.0012 * Math.abs(Math.sin(R.tm * 5.3)) : 0.012 * Math.sin(((u - 0.8) / 0.2) * Math.PI); return b.localToWorld(new THREE.Vector3(0.03 + 0.085 * go, 0.006 + up, (l + (u < 0.8 ? 0 : (u - 0.8) / 0.2)) * 0.013 - 0.05 + 0.004 * Math.sin(R.tm * 11) * (u < 0.8 ? 1 : 0))); } }; }
    for (const m of Object.values(this.props ?? {})) m.visible = on;
  }
  // light = the RoomLight of the room he is in. Six looks round him, a few times a second; the colours of the lamps come every frame
  update(dt, light) {
    this.rig.update(dt); if (this.shade) { const s = this.shade, g = this.group, p = g.position, h = this.rig.b.head; s.g.quaternion.copy(g.quaternion).invert(); s.turn = g.rotation.y; if (h) { h.getWorldPosition(H3); const y = g.parent ? g.parent.worldToLocal(H3).y : H3.y; s.high = y - p.y + 0.12; } const tall = s.high > 0.2 ? s.high : 1.65; s.update(dt, light, p.x, p.y, p.z, tall < 0.75 ? 0 : tall, tall < 0.75 ? 0.5 : 1); } if (!light || !this.cube) return; for (const k in this.u) this.mat.uniforms[k] = light.u[k]; this.mat.uniforms.worn = this.u.worn; /* people gather no dust */ for (const m of Object.values(this.props ?? {})) for (const k in this.u) if (k !== 'worn') m.material.uniforms[k] = light.u[k];
    if ((this.wait -= dt) > 0) return; this.wait = 0.12; const p = this.group.position; six(light, p.x, p.y + 1.25, p.z, L6); const w = this.lit === light ? 0.4 : 1; this.lit = light; this.cube.forEach((v, i) => { v.x += (L6[i * 4] - v.x) * w; v.y += (L6[i * 4 + 1] - v.y) * w; v.z += (L6[i * 4 + 2] - v.z) * w; v.w += (L6[i * 4 + 3] - v.w) * w; });
  }
  // what the lamps throw: the patch he stands in and the shadow that goes with him (world/shade.js)
  shadow() { this.shade = new Shade(); this.group.add(this.shade.g); return this.shade; }
  dispose() { this.shade?.dispose(); this.group.removeFromParent(); this.mat?.dispose(); }
}
const H3 = new THREE.Vector3(), L6 = new Float32Array(24), SIX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export function six(light, x, y, z, out) { for (let i = 0; i < 6; i++) { light.sample(x, y, z, ...SIX[i], null, null, out, i * 4); const s = light.scale ?? 1; out[i * 4] = Math.min(1.6, out[i * 4] * s); if (light.sick) out[i * 4 + 2] = Math.min(1.6, out[i * 4 + 2] * s); if (!light.win) out[i * 4 + 3] *= s; } if (!light.src.length) for (let i = 0; i < 6; i++) out[i * 4] = 0.45; }
// only the triangles that hang on some of the bones (his own arms in his own sight; a head on a pillow)
const KEEP = { pillow: /head|jaw|eye|neck|spine01|clavicle/, head: /head|jaw|eye|neck/, arms: /upperarm|lowerarm|wrist|finger/ };
export function cut(mesh, what) {
  const g = mesh.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, on = mesh.skeleton.bones.map((b) => KEEP[what].test(b.name)), a = (v) => { let k = 0, n = 0; for (let c = 0; c < 4; c++) { const w = sw.getComponent(v, c); n += w; if (on[si.getComponent(v, c)]) k += w; } return k / n; }, ix = g.index, out = [];
  for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (Math.min(...t.map(a)) > 0.45) out.push(...t); } const q = new THREE.BufferGeometry(); for (const n in g.attributes) q.setAttribute(n, g.attributes[n]); q.morphAttributes = g.morphAttributes; q.morphTargetsRelative = g.morphTargetsRelative; q.setIndex(out); q.boundingSphere = g.boundingSphere; return q;
}
// one triangle of a person and of a crowd, for the shaders to be ready before anybody comes in (hotel.js)
export async function speck() { const m = await model('daniel'), root = clone(m.scene); let q; root.traverse((o) => { if (o.isSkinnedMesh) q = o; }); const g = new THREE.BufferGeometry(), a = q.geometry; for (const n in a.attributes) g.setAttribute(n, a.attributes[n]); g.morphAttributes = a.morphAttributes; g.morphTargetsRelative = true; g.setIndex([0, 0, 0]); g.boundingSphere = new THREE.Sphere(); q.geometry = g; q.material = personMaterial(m.map, roomLight()); q.frustumCulled = false; cast(q); const c = new THREE.BufferGeometry(); for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2], ['lamps', 4], ['swell', 4]]) c.setAttribute(n, new THREE.Float32BufferAttribute(new Array(3 * k).fill(0), k)); const s = cast(new THREE.Mesh(c, personMaterial(m.map, roomLight(), { crowd: true }))); s.frustumCulled = false; return [root, s]; }
// all the others, one after another, while the title is on the screen: nobody may appear late
export async function everybody() { for (const id of Object.keys(files)) { await model(id); await new Promise((ok) => setTimeout(ok, 0)); } }
