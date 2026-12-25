// Daniel's own arms: the model of assets-src/arms, one skeleton per arm (upper arm, forearm, cuff, twist of the wrist, hand and
// fifteen finger joints). Every joint's frame comes with the file, in the hand's space: fingers -z, back of the hand +y, thumb -x for
// the right hand. Started as src/engine/arms.js of The Third Voice; the picture and the light on it are new.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const BONES = ['upper', 'fore', 'cuff', 'twist', 'hand', ...[1, 2, 3, 4, 5].flatMap((f) => [1, 2, 3].map((j) => `f${f}${j}`))];
export const UPPER = 0.29, FORE = 0.31, SHOULDER = [0.19, -0.25, 0.05]; // metres, from the eye
const bytes = (url) => { const b = atob(url.slice(url.indexOf(',') + 1)), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o.buffer; };
let file = null; export const giveArm = (url) => { file = url; }; // main.js hands it over
export async function load() { const g = await new GLTFLoader().parseAsync(bytes(file), ''); let q; g.scene.traverse((o) => { if (o.isMesh) q = o; }); const map = q.material.map; map.minFilter = THREE.LinearMipmapLinearFilter; map.anisotropy = 4; map.userData = { shared: true }; q.geometry.userData.shared = true; return { geo: q.geometry, map, x: g.scene.userData }; }

const FLIP = new THREE.Matrix4().makeScale(-1, 1, 1), X = new THREE.Vector3(1, 0, 0);
// the left arm is a mirrored copy of its own (a negative scale on a skeleton would turn its faces inside out)
function mirrored(geo) { const g = geo.clone(); for (const n of ['position', 'normal']) { const a = geo.attributes[n], k = a.itemSize, o = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { o[i * 3] = -a.getX(i); o[i * 3 + 1] = a.getY(i); o[i * 3 + 2] = a.getZ(i); } void k; g.setAttribute(n, new THREE.BufferAttribute(o, 3)); } const ix = g.index.clone(); for (let i = 0; i < ix.count; i += 3) { const b = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, b); } g.setIndex(ix); g.userData.shared = true; return g; }
// one arm. root: camera space; fore: the forearm (its origin is the elbow, the wrist at z = -FORE); hand: the hand on it
export function build(src, side, mat, { root, fore, hand }) {
  const L = side === 'L', F = {}; for (const k in src.x.frames) { const m = new THREE.Matrix4().fromArray(src.x.frames[k]); F[k] = L ? FLIP.clone().multiply(m).multiply(FLIP) : m; }
  const bone = { hand }, B = (n, par) => { const b = new THREE.Bone(); b.name = side + n; par.add(b); return (bone[n] = b); }; B('upper', root); for (const n of ['fore', 'cuff', 'twist']) B(n, fore).position.set(0, 0, -FORE);
  const inv = {}; for (const n of BONES) inv[n] = F[n].clone().invert(); inv.fore.premultiply(new THREE.Matrix4().makeScale(1, 1, FORE / src.x.fore)); inv.upper.premultiply(new THREE.Matrix4().makeScale(1, 1, 1 / src.x.upper));
  // finger joints: base = the finger straight, with its own splay and roll; curling turns about x
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), rel = new THREE.Matrix4(), digits = [];
  for (let f = 1; f <= 5; f++) { const js = []; let par = hand, PF = F.hand; for (let j = 1; j <= 3; j++) { const n = `f${f}${j}`, b = B(n, par); rel.copy(PF).invert().multiply(F[n]).decompose(p, q, s); b.position.copy(p); let base = q.clone(); if (f > 1 || j > 1) { const d = new THREE.Vector3(0, 0, -1).applyQuaternion(q), h = X.clone().applyQuaternion(q); if (j === 1) { const z = new THREE.Vector3(-h.z, 0, h.x).normalize(), y = new THREE.Vector3().crossVectors(z, h).normalize(); base = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(h, y, z)); } else base = new THREE.Quaternion().setFromAxisAngle(X, Math.atan2(-d.y, -d.z)).multiply(q); } b.quaternion.copy(q); js.push({ b, base, bind: q.clone(), at: p.clone() }); par = b; PF = F[n]; } digits.push(js); }
  const skel = new THREE.Skeleton(BONES.map((n) => bone[n]), BONES.map((n) => inv[n])), mesh = new THREE.SkinnedMesh(L ? (src.left ??= mirrored(src.geo)) : src.geo, mat); mesh.bind(skel, new THREE.Matrix4()); mesh.frustumCulled = false; mesh.name = 'arm ' + side; root.add(mesh);
  const hx = new THREE.Vector3().setFromMatrixColumn(F.upper, 0).transformDirection(F.fore.clone().invert()); return { bone, digits, mesh, hinge: Math.atan2(hx.y, hx.x), tip: [0, 1, 2, 3, 4, 5].map((f) => src.x.tip[f] ?? 0) };
}
