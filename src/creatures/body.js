// The skin of a creature: its model, its material and the light of the room it is in, taken six ways round like a person's (people.js).
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { model, six } from '../people/people.js';
import { Shade } from '../world/shade.js';
import { floorAt } from '../world/layout.js';
import { SHOWN } from '../world/reflect.js';
import { roomLight, personMaterial, cast } from '../world/materials.js';

const L6 = new Float32Array(24);
export class Body {
  // o: held (lit for the viewer), layer (REAL, SHOWN), shine
  constructor(id, o = {}) { this.id = id; this.o = o; this.group = new THREE.Group(); this.group.name = id; this.group.userData.creature = this; this.u = roomLight(); this.wait = 0; this.cube = null; this.ready = model(id).then((m) => { const root = clone(m.scene); root.userData = m.scene.userData; root.traverse((q) => { if (q.isSkinnedMesh) this.mesh = q; }); this.mat = personMaterial(m.map, this.u, { held: o.held, shine: o.shine ?? 0.5 }); this.cube = this.mat.uniforms.cube.value; this.mesh.material = this.mat; this.mesh.frustumCulled = false; /* D2: a stretched body would vanish at the edge of the picture */ if (o.layer === SHOWN) this.mat.uniforms.haunt.value = 1; if (o.layer) this.mesh.layers.set(o.layer); else cast(this.mesh); this.group.add(root); this.root = root; this.made?.(); return this; }); this.ready.catch((e) => console.error('creature ' + id, e)); }
  // the light of the room at the point p
  shine(light, p, dt, dim = 1) {
    if (!light || !this.cube) return; this.castShade(light, dt, dim); for (const k in this.u) this.mat.uniforms[k] = light.u[k]; this.mat.uniforms.worn = this.u.worn; this.mat.uniforms.flesh.value = this.id === 'guest' ? 1 : 0.8; if ((this.wait -= dt) > 0) return; this.wait = 0.1; six(light, p.x, p.y, p.z, L6); if (dim < 1) for (let i = 0; i < 24; i++) L6[i] *= dim; const w = this.lit === light ? 0.45 : 1; this.lit = light; this.cube.forEach((v, i) => { v.x += (L6[i * 4] - v.x) * w; v.y += (L6[i * 4 + 1] - v.y) * w; v.z += (L6[i * 4 + 2] - v.z) * w; v.w += (L6[i * 4 + 3] - v.w) * w; });
  }
  // what the lamps throw of it on the floor, when it is on the floor. On ceilings and walls: touch.js
  castShade(light, dt, dim) {
    const P = this.c?.P; if (this.o.layer || !P?.s3) return; if (!this.shade) { this.shade = new Shade(this.id === 'listener' ? { wide: 0.4, foot: [0.8, 0.8] } : { wide: 0.55, foot: [1.05, 1.05] }); this.group.add(this.shade.g); }
    const q = P.s3, c = light.R.cells.find((c) => q.x > c.x0 && q.x < c.x1 && q.z > c.z0 && q.z < c.z1), y = c ? floorAt(c, q.x, q.z) : 0; if (!c || dim < 0.5) return this.shade.off(); let lo = 9e9, hi = -9e9; this.sure ??= Object.keys(P).filter((n) => /^(s\d+|n\d+|head|[AL][LR]\d)$/.test(n)); /* the small loose bones are kept in another measure */ for (const n of this.sure) { const v = P[n].y; if (v < lo) lo = v; if (v > hi) hi = v; } this.shade.lift = Math.max(0, lo - y); this.shade.g.position.set(q.x, y, q.z); if (this.shade.lift > 1) return this.shade.off(); this.shade.update(dt, light, q.x, y, q.z, hi - y, 1 - this.shade.lift);
  }
  dispose() { this.shade?.dispose(); this.group.removeFromParent(); this.mat?.dispose(); }
}
