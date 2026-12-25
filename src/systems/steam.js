// The steam at the leaking joint, to be seen as well as heard: thin wisps while it hisses, then a white jet.
// It uses the material of the shine round lamps, so nothing new has to be compiled.
import * as THREE from 'three';
import { shineMaterial } from '../world/materials.js';
import { WHITE } from '../world/atlas.js';

const N = 14, LIFE = 0.9, STEPS = 5;
// a round puff, bright in the middle and black (= nothing, the light is added) at the rim
function puff(k) {
  const p = [0, 0, 0], c = [k, k, k * 0.96], n = [0, 0, 1], uv = [...WHITE], i = [], S = 12;
  for (let a = 0; a < S; a++) { p.push(Math.cos((a / S) * 6.2832), Math.sin((a / S) * 6.2832), 0); c.push(0, 0, 0); n.push(0, 0, 1); uv.push(...WHITE); i.push(0, a + 1, ((a + 1) % S) + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(i); return g;
}
export class Steam {
  constructor(scene) { this.group = new THREE.Group(); this.group.visible = false; this.shades = Array.from({ length: STEPS }, (_, k) => puff(0.2 * (1 - k / STEPS))); this.puffs = Array.from({ length: N }, (_, k) => { const m = new THREE.Mesh(this.shades[0], shineMaterial()); m.userData.t = -1; m.userData.turn = k * 1.7; this.group.add(m); return m; }); this.next = 0; this.wait = 0; scene.add(this.group); }
  // power: 0 nothing, about 0.3 the warning, 1 the jet
  update(dt, at, power, camera) {
    this.wait -= dt; if (power > 0 && at && this.wait <= 0) { const m = this.puffs[this.next]; this.next = (this.next + 1) % N; Object.assign(m.userData, { t: 0, power, x: at.x, y: at.y, z: at.z, dx: at.dx, dz: at.dz }); this.wait = power > 0.5 ? LIFE / N : LIFE / 4; }
    let any = false; for (const m of this.puffs) { const u = m.userData; if (u.t < 0) { m.visible = false; continue; } u.t += dt / LIFE; if (u.t >= 1) { u.t = -1; m.visible = false; continue; } any = m.visible = true; const far = u.power * 0.95 * (1 - (1 - u.t) ** 2); m.position.set(u.x + u.dx * far + Math.sin(u.turn * 3) * 0.1 * u.t, u.y + 0.45 * u.t * u.t, u.z + u.dz * far + Math.cos(u.turn * 3) * 0.1 * u.t); m.quaternion.copy(camera.quaternion); m.scale.setScalar((0.06 + 0.42 * u.t) * (0.45 + 0.55 * u.power)); m.geometry = this.shades[Math.min(STEPS - 1, Math.floor(u.t * STEPS))]; }
    this.group.visible = any;
  }
  dispose() { this.group.removeFromParent(); for (const g of this.shades) g.dispose(); }
}
