// How the other people hold a thing: every finger closes until it lies on it, the thumb comes from its own side, and what somebody
// writes with stands on the paper (Daniel's own hands in his own sight are src/arms). Directions are given as [along the fingers, out of
// the palm, towards the thumb], in metres where they are places.
import * as THREE from 'three';

const D = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _q = new THREE.Quaternion(), _p = V(), _a = V(), _b = V();
// thing = its name in world/things.js; up, along = where its top and its z axis look; mid = the point of the thing that lies at `at`; bend = the most each finger joint may close; thumb = [first direction, last direction, where it bends to]
export const HOLD = {
  tray: { thing: 'tray', opt: { c: 'brass' }, up: [0, 1, 0], along: [1, 0, 0], at: [0.182, 0.021, 0], bend: [24, 18, 12], thumb: [[0.55, -0.1, 0.8], [0.6, 0.35, 0.75], [0.6, 1, 0.4]] },
  notebook: { thing: 'open', k: 0.62, up: [0, 1, 0], along: [0, 0, -1], at: [0.163, 0.0125, 0.004], bend: [26, 22, 16], thumb: [[0.45, 0.85, 0.42], [0.86, 0.3, 0.3], [0.5, -1, 0]] },
  flashlight: { thing: 'torch', up: [-0.66, 0, 0.75], along: [0.75, 0, 0.66], mid: [0, 0.0285, -0.028], at: [0.078, 0.031, 0.004], round: 0.0185, bend: [92, 100, 70], thumb: [[0.45, 0.62, 0.7], [0.78, 0.62, 0.1], [0.75, -0.2, -0.75]] },
  pencil: { thing: 'penciltool', along: [0.24, 0.8, -0.54], up: [0.6, -0.5, 0.6], mid: [0, 0, 0.036], at: [0.1, 0.051, 0.006], round: 0.0038, bend: [63, 66, 35], rest: [70, 78, 42], thumb: [[0.6, 0.3, 0.7], [0.89, 0.75, -0.28], [0.5, 0.22, -0.8]] },
  key713: { thing: 'bunch', opt: { n: '713' }, up: [0, 1, 0], along: [1, 0, 0], mid: [-0.02, 0, 0], at: [0.12, 0.02, 0], bend: [30, 26, 18], thumb: [[0.55, 0, 0.8], [0.62, 0.45, 0.65], [0.6, 1, 0]] },
  multimeter: { thing: 'multimeter', up: [0, 1, 0], along: [-1, 0, 0], at: [0.1, 0.0125, 0], bend: [30, 26, 18], thumb: [[0.5, 0.1, 0.86], [0.6, 0.7, 0.4], [0.6, 0.2, -0.8]] },
};
const side = (h) => _a.crossVectors(h.palm, h.d).multiplyScalar(h.s === 'L' ? 1 : -1).normalize(), out = (h, v, o = V()) => { const t = side(h).clone(); return o.set(0, 0, 0).addScaledVector(h.d, v[0]).addScaledVector(h.palm, v[1]).addScaledVector(t, v[2]); };

// lays the thing into the hand and closes the fingers round it. Returns { q: the turn of every finger bone, tip: the front end of the thing in the hand's space }
export function grip(rig, s, m, H) {
  const h = { ...rig.hand[s], s }, z = out(h, H.along).normalize(), y = out(h, H.up); y.addScaledVector(z, -y.dot(z)).normalize(); const x = V().crossVectors(y, z), k = H.k ?? 1; m.scale.setScalar(k); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); m.position.copy(out(h, H.at)).sub(_b.fromArray(H.mid ?? [0, 0, 0]).multiplyScalar(k).applyQuaternion(m.quaternion));
  m.geometry.computeBoundingBox(); const B = m.geometry.boundingBox, inv = m.quaternion.clone().invert(), c = B.getCenter(V()), e = B.getSize(V()).multiplyScalar(0.5), mid = H.mid ?? [0, 0, 0];
  const far = (p) => { _p.copy(p).sub(m.position).applyQuaternion(inv).divideScalar(k); if (H.round) { const l = Math.max(B.min.z - _p.z, 0, _p.z - B.max.z), r = Math.hypot(_p.x - mid[0], _p.y - mid[1]) - H.round; return Math.hypot(l, Math.max(r, 0)) + Math.min(r, 0); } const a = Math.abs(_p.x - c.x) - e.x, b = Math.abs(_p.y - c.y) - e.y, d = Math.abs(_p.z - c.z) - e.z; return (Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(0, Math.max(a, b, d))) * k; };
  const q = {}, P = [V(), V(), V(), V()], hinge = V().crossVectors(h.d, h.palm).normalize(), off = (f, j) => rig.off[`finger${f}_${j}${s}`], bones = [1, 2, 3].map(() => new THREE.Quaternion());
  const chain = (f) => { P[0].copy(off(f, 1)); for (let j = 0; j < 3; j++) { const l = j < 2 ? off(f, j + 2) : _b.copy(off(f, 3)).multiplyScalar(f === 1 ? 0.8 : 0.85); P[j + 1].copy(l).applyQuaternion(bones[j]).add(P[j]); } };
  const hits = (f, from) => { chain(f); const pad = f === 1 ? 0.0095 : f === 5 ? 0.0072 : 0.0082; for (let j = from; j < 3; j++) for (const u of [0.3, 0.6, 0.85, 1]) if (far(_a.lerpVectors(P[j], P[j + 1], u)) < pad * (j === 2 ? 0.9 : 1)) return true; return false; };
  const keep = (f) => { let w = new THREE.Quaternion(); for (let j = 0; j < 3; j++) { q[`finger${f}_${j + 1}${s}`] = w.clone().invert().multiply(bones[j]); w = bones[j].clone(); } };
  for (let f = 2; f <= 5; f++) {
    const l = [2, 3, 3].map((j) => off(f, j).clone().normalize()), st = l[0].clone().addScaledVector(h.palm, -l[0].dot(h.palm)).normalize().lerp(h.d, 0.5).normalize(), base = l.map((v) => new THREE.Quaternion().setFromUnitVectors(v, st)), a = [-6, 4, 4], most = H.rest && f > 3 ? H.rest : H.bend;
    const set = () => { let t = 0; for (let j = 0; j < 3; j++) { t += a[j]; bones[j].setFromAxisAngle(hinge, t * D).multiply(base[j]); } }; for (let j = 0; j < 3; j++) for (set(); a[j] < most[j]; a[j] += 2, set()) if (hits(f, j)) break; set(); keep(f);
  }
  const T = H.thumb.map((v) => out(h, v).normalize()), l = [off(1, 2), off(1, 3), off(1, 3)].map((v) => v.clone().normalize()), dir = V(), to = (d) => { for (let j = 0; j < 3; j++) bones[j].setFromUnitVectors(l[j], d); }; for (let k2 = 0; k2 <= 1; k2 += 0.04) { to(dir.lerpVectors(T[0], T[1], k2).normalize()); if (hits(1, 0)) break; }
  for (const j of [1, 2]) { const axis = V().crossVectors(dir, T[2]).normalize(); for (let n = 0; n < 26 && !hits(1, j); n++) for (let i = j; i < 3; i++) bones[i].premultiply(_q.setFromAxisAngle(axis, 2 * D)); } keep(1);
  return { q, tip: V(mid[0], mid[1], B.max.z).multiplyScalar(k).applyQuaternion(m.quaternion).add(m.position) };
}
