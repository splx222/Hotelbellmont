// People who only stand or lie and breathe (F1.4): posed once, then one still mesh for a whole room. A body and a head of the crowd
// (6 and 8) make 48 different people; each stands a little differently. All of them breathe together: the shader lifts their chests.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { model, cut, BODIES, HEADS } from './people.js';
import { personMaterial, cast } from '../world/materials.js';
import { Rig } from './rig.js';

const X = [1, 0, 0], Y = [0, 0, -1], Z = [0, 1, 0], CHEST = /spine0[123]|clavicle/, _v = new THREE.Vector3(), _n = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _t = new THREE.Matrix4();
// a room full of people is a lot of work: a few milliseconds of it, then a picture, then on
const pace = (ms = 4) => { let t = performance.now(); return () => (performance.now() - t < ms ? null : new Promise((ok) => setTimeout(() => { t = performance.now(); ok(); }, 9))); };
const SINK = 16, rigs = new Map(); // SINK: degrees by which a sleeper's trunk goes down from the pillow, under the sheet
async function stand(id, only) { const k = id + (only ?? ''); if (rigs.has(k)) return rigs.get(k); const m = await model(id); if (rigs.has(k)) return rigs.get(k); const g = new THREE.Group(), root = clone(m.scene), rig = new Rig(g); let mesh; root.traverse((o) => { if (o.isSkinnedMesh) mesh = o; }); if (only) mesh.geometry = cut(mesh, only); g.add(root); rig.breath = 0; rig.blinks = false; rig.attach(root); rig.mesh = mesh; rigs.set(k, rig); return rig; }
// one posed model into the lists. place = its own space -> the room; lid = how far the eyes are shut; rise = how much a breath lifts all of it
function bake(rig, place, out, { lid = 0, rise = 0 } = {}) {
  const mesh = rig.mesh, g = mesh.geometry, P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, S = g.attributes.skinIndex, W = g.attributes.skinWeight, b = g.morphAttributes.position?.[mesh.morphTargetDictionary?.blink], at = out.p.length / 3, sk = mesh.skeleton, chest = sk.bones.map((q) => CHEST.test(q.name)), used = new Map();
  rig.fig.updateMatrixWorld(true); const M = sk.bones.map((q, i) => new THREE.Matrix4().copy(place).multiply(q.matrixWorld).multiply(sk.boneInverses[i]).multiply(mesh.bindMatrix)), ix = g.index;
  for (let k = 0; k < ix.count; k++) { const v = ix.getX(k); let to = used.get(v); if (to === undefined) { used.set(v, (to = at + used.size)); const e = _m.elements.fill(0); let c = 0, sum = 0; for (let q = 0; q < 4; q++) { const w = W.getComponent(v, q); if (!w) continue; const j = S.getComponent(v, q); sum += w; if (chest[j]) c += w; for (let i = 0; i < 16; i++) e[i] += M[j].elements[i] * w; } for (let i = 0; i < 16; i++) e[i] /= sum;
    _v.fromBufferAttribute(P, v); if (lid && b) _v.addScaledVector(_s.fromBufferAttribute(b, v), lid); _v.applyMatrix4(_m); _n.fromBufferAttribute(N, v).transformDirection(_m); out.p.push(_v.x, _v.y, _v.z); out.n.push(_n.x, _n.y, _n.z); out.uv.push(UV.getX(v), UV.getY(v)); c /= sum; out.w.push(_n.x * 0.011 * c, c * 0.004 + rise + _n.y * 0.011 * c, _n.z * 0.011 * c, 0); } out.i.push(to); }
}
const lists = () => ({ p: [], n: [], uv: [], w: [], i: [] });
async function mesh(L, map, light, held, rest) {
  const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(L.p, 3)); g.setAttribute('normal', f(L.n, 3)); g.setAttribute('uv', f(L.uv, 2)); g.setAttribute('swell', f(L.w, 4)); const n = L.p.length / 3, C = new Float32Array(n * 4); await rest(); if (light?.src.length) for (let i = 0; i < n; i++) { if (i % 200 === 199) await rest(); const o = i * 4; light.sample(L.p[i * 3], L.p[i * 3 + 1], L.p[i * 3 + 2], L.n[i * 3], L.n[i * 3 + 1], L.n[i * 3 + 2], null, null, C, o); C[o] = Math.min(1.6, C[o] * (light.scale ?? 1)); if (!light.win) C[o + 3] *= light.scale ?? 1; } g.setAttribute('lamps', new THREE.BufferAttribute(C, 4)); await rest(); g.setIndex(L.i); g.computeBoundingSphere();
  const mat = personMaterial(map, light ? { ...light.u, worn: { value: new THREE.Vector4() } } : {}, { crowd: true, held, shine: 0.12 }), m = cast(new THREE.Mesh(g, mat)); if (light) light.mats['crowd ' + map.uuid] = mat; m.name = 'people'; return m;
}
// list: [{ body, head, x, y, z, yaw, pose, seed, lid }]
export async function crowd(list, light = null, held = false) {
  const rest = pace(), L = lists(), rnd = (s, k) => { const v = Math.sin(s * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v) - 0.5; }; for (const [i, o] of list.entries()) {
    const s = o.seed ?? i + 1, B = await stand('crowd-b' + (o.body % BODIES)), H = await stand('crowd-h' + (o.head % HEADS)), loose = [['spine05', Y, rnd(s, 1) * 5], ['spine02', Z, rnd(s, 2) * 8], ['spine01', X, rnd(s, 3) * 6], ['neck01', X, rnd(s, 4) * 10], ['neck03', Z, rnd(s, 5) * 14], ['head', Y, rnd(s, 6) * 16], ['upperarm01L', X, rnd(s, 7) * 9], ['upperarm01R', X, rnd(s, 8) * 9], ['lowerarm01L', X, rnd(s, 9) * 12 - 4], ['lowerarm01R', X, rnd(s, 10) * 12 - 4]];
    for (const r of [B, H]) { r.extra = loose; r.pose(o.pose ?? 'bowed', 0); r.update(0, true); } const k = o.k ?? 1 + rnd(s, 11) * 0.07; _t.makeRotationY(o.yaw ?? 0).setPosition(o.x, o.y ?? 0, o.z).scale(_s.setScalar(k)); const place = _t.clone(); bake(B, place, L, { lid: o.lid }); B.posOf('neck01', _v).sub(H.posOf('neck01', _n)); bake(H, place.clone().multiply(_t.makeTranslation(_v.x, _v.y, _v.z)), L, { lid: o.lid ?? 1 }); await rest();
  } const map = (await model('crowd-b0')).map; return mesh(L, map, light, held, rest);
}
// where a head comes to lie on its pillow: out of the bed's own space, for somebody whose head is in h there
const lies = (o, h, k = 1) => o.m.clone().multiply(new THREE.Matrix4().makeTranslation(o.x - h.x * k, 0.6 - h.y * k, 0.43 - h.z * k).scale(_s.setScalar(k))).multiply(_t.makeTranslation(h.x, h.y, h.z)).multiply(_t.makeRotationX((SINK * Math.PI) / 180)).multiply(_t.makeTranslation(-h.x, -h.y, -h.z));
// the same sleeper as a living person, who can open the eyes and speak (6.4)
export function wake(P, o) { const r = P.rig, t = o.turn ?? 0; r.extra = [['neck01', Z, t * 0.4], ['neck03', Z, t * 0.25], ['head', Z, t * 0.35], ['neck01', X, -SINK * 0.6], ['head', X, 6 - SINK * 0.4]]; r.pose('sleep', 0); r.lid = 1; r.blinks = false; const g = P.group; g.matrixAutoUpdate = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); r.update(0, true); const h = r.posOf('head', new THREE.Vector3()); lies(o, h, o.k ?? 1).decompose(g.position, g.quaternion, g.scale); return P; }
// heads on pillows. list: [{ who: a number of the crowd or the name of a person, m: Matrix4 of the bed (z from the pillow to the feet), x, k, turn }]
export async function heads(list, light = null, held = false) {
  const rest = pace(), by = new Map(); for (const o of list) { const id = typeof o.who === 'number' ? 'crowd-h' + (o.who % HEADS) : o.who, r = await stand(id, 'pillow'), t = o.turn ?? 0; r.extra = [['neck01', Z, t * 0.4], ['neck03', Z, t * 0.25], ['head', Z, t * 0.35], ['neck01', X, -SINK * 0.6], ['head', X, 6 - SINK * 0.4]]; r.pose('sleep', 0); r.update(0, true); const h = r.posOf('head', new THREE.Vector3()), k = o.k ?? 1, place = lies(o, h, k), key = typeof o.who === 'number' ? 'crowd' : id; if (!by.has(key)) by.set(key, { L: lists(), map: (await model(key === 'crowd' ? 'crowd-b0' : id)).map }); bake(r, place, by.get(key).L, { lid: 1, rise: 0.003 }); await rest(); }
  const all = []; for (const q of by.values()) all.push(await mesh(q.L, q.map, light, held, rest)); return all;
}
