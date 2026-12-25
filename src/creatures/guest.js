// The Guest: its numbers (D2, D3.2), its mouth and its breath. How it moves is in crawler.js, the shapes it can take in guestposes.js.
import * as THREE from 'three';
import { Body } from './body.js';
import { Crawler } from './crawler.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = Math.PI / 180, X = V(1, 0, 0), _q = new THREE.Quaternion();
export const SPEED = { watch: 0.5, follow: 1.6, danger: 4.2, floor: 3.2 };
export const GUEST = {
  spine: Array.from({ length: 14 }, (_, i) => `s${i + 1}`), neck: ['n1', 'n2', 'n3', 'head'], share: [0.24, 0.5, 0.77, 1], twist: 150, turn: 4.5, skull: [[[0, 0.13, 0.0], 0.1], [[0, 0.03, 0.03], 0.075]], girdle: 0.05,
  // where hands and feet like to hold, measured from the shoulders and the hips: [in the open, in a narrow place, lying flat]
  home: { arm: { s: [0.5, 1.36, 0.55], u: [0.54, 0.24, 0.8] }, leg: { s: [-0.4, -1.27, -0.5], u: [0.52, 0.22, 0.78] } },
  stride: [0.9, 0.17], lead: [0.12, 0.5], swing: [0.1, 0.14], lift: 0.11, pause: 0.22, apart: 0.2, probe: 0.85, brake: 2.2, front: 0.55, back: 0.55, elbow: 0.032,
  // which way elbows and knees go: to the side, towards the head, towards the belly
  pole: { arm: { open: [0.8, -0.25, -0.6], tight: [1, 0, -0.15], flat: [1, -0.35, -0.12] }, leg: { open: [0.75, 0.3, -0.62], tight: [1, 0, -0.15], flat: [1, 0.4, -0.12] } },
  hand: { flat: [-2, 4, 10], arch: [9, 7, 56] }, // degrees: hand, first and second bone of the fingers
};
export const RIDE = { ceiling: 0.21, pipe: 0.24, wall: 0.2, floor: 0.4, gap: 0.118, way: 0.2, vent: 0.2, flat: 0.135 };
export class Guest extends Body {
  constructor(surface, o = {}) { super('guest', o); this.surface = surface; }
  made() { this.c = new Crawler(this.root, GUEST, this.surface); this.c.own = new Set(['jaw', 'throat', 'ribs', 'belly']); this.c.extra = () => this.breathe(); this.at0 = Object.fromEntries([...this.c.own].map((n) => [n, this.c.b[n].position.clone()])); }
  // seven breaths a minute, through a wide throat
  breathe() {
    const c = this.c, b = c.b, P = this.at0, w = Math.sin(c.time * 0.7) * 0.5 + 0.5, o = c.open; b.ribs.scale.set(1 + 0.03 * w, 1 + 0.01 * w, 1 + 0.05 * w); b.belly.scale.set(1 - 0.04 * w, 1, 1 - 0.09 * w); b.belly.position.copy(P.belly).z -= 0.006 * w;
    // shut, the lips lie on each other; open, the throat opens with the mouth
    b.jaw.quaternion.setFromAxisAngle(X, (o * 46 - 3) * D); b.jaw.position.copy(P.jaw).y += 0.0045 - o * 0.018; b.throat.quaternion.setFromAxisAngle(X, -o * 24 * D); b.throat.position.copy(P.throat); b.throat.position.y += o * 0.012 - 0.0035 * (1 - o); b.throat.position.z += o * 0.012; b.throat.scale.set(1 + o * 0.12, 1, 1 + o * 0.15);
  }
  get p() { return this.c.P.s8; }
  update(dt, light) { if (!this.c?.track && !this.c?.pose) return; this.c.update(dt); this.shine(light, this.p, dt, this.o.dim ?? 1); }
}
