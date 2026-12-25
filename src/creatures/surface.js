// Everything a creature can touch: the triangles of the rooms round it in one tree (three-mesh-bvh), asked by rays and by "what is nearest".
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const ray = new THREE.Ray(), hit = { point: new THREE.Vector3(), distance: 0, faceIndex: 0 }, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
export class Surface {
  // meshes = what is solid; triangles without an area are left out
  constructor(meshes, from = 0, to = Infinity) { // from, to: only these triangles of each
    const out = []; for (const m of meshes) { m.updateWorldMatrix(true, false); const g = m.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count; for (let i = from * 3; i < Math.min(n, to * 3); i += 3) { [A, B, C].forEach((v, k) => v.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m.matrixWorld)); if (_n.subVectors(B, A).cross(_e.subVectors(C, A)).lengthSq() > 1e-12) out.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z); } }
    this.g = new THREE.BufferGeometry(); this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(out), 3)); this.g.setIndex(Array.from({ length: out.length / 3 }, (_, i) => i)); this.count = out.length / 9; this.box = new THREE.Box3(); if (!this.count) return; this.bvh = new MeshBVH(this.g, { maxLeafSize: 6 }); this.g.computeBoundingBox(); this.box.copy(this.g.boundingBox);
  }
  normal(face, from, out) { const ix = this.g.index, p = this.g.attributes.position; A.fromBufferAttribute(p, ix.getX(face * 3)); B.fromBufferAttribute(p, ix.getX(face * 3 + 1)); C.fromBufferAttribute(p, ix.getX(face * 3 + 2)); out.subVectors(B, A).cross(_e.subVectors(C, A)).normalize(); if (out.dot(_e.subVectors(from, A)) < 0) out.negate(); return out; }
  // first thing from o along d (a unit vector): fills p and n (n looks back to where the ray came from), gives the distance or null
  ray(o, d, far, p, n) { ray.origin.copy(o); ray.direction.copy(d); const h = this.bvh.raycastFirst(ray, THREE.DoubleSide, 0, far); if (!h) return null; p?.copy(h.point); if (n) this.normal(h.faceIndex, o, n); return h.distance; }
  blocked(a, b, skin = 0.004) { _d.subVectors(b, a); const l = _d.length(); if (l < 1e-5) return false; ray.origin.copy(a); ray.direction.copy(_d.multiplyScalar(1 / l)); return !!this.bvh.raycastFirst(ray, THREE.DoubleSide, skin, Math.max(skin, l - skin)); }
  // the nearest point of all, no further than far: its distance or null
  near(q, far, p) { const h = this.bvh.closestPointToPoint(q, hit, 0, far); if (!h || h.distance > far) return null; /* the library's limit is only a hint */ p?.copy(h.point); return h.distance; }
  dispose() { this.g.dispose(); }
}
const _n = new THREE.Vector3(), _e = new THREE.Vector3(), _d = new THREE.Vector3();
