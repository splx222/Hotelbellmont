// What the hotel does when it is touched (D2, "details that sell it"): plaster dust under a spur, a ceiling tile that gives a centimetre
// or two, a lamp that swings, and the soft dark patch a body throws on what it hangs from (F1.2). No sound yet: phase 7D.
import * as THREE from 'three';
import { air } from '../world/materials.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), N = 140, GIVE = 0.016, _a = V(), _b = V(), _c = V(), Z = V(0, 0, 1);
let soft = null; const blot = () => { if (soft) return soft; const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 64; const q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(0,0,0,0.85)'); q.addColorStop(0.5, 'rgba(0,0,0,0.42)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return (soft = new THREE.CanvasTexture(c)); };
export class Touch {
  constructor(surface, H) {
    this.S = surface; this.H = H; this.group = new THREE.Group(); this.motes = Array.from({ length: N }, () => ({ p: V(0, -999, 0), v: V(), t: 0 })); this.next = 0; const g = (this.g = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3).fill(-999), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    this.dust = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.011, vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false })); this.dust.frustumCulled = false; this.group.add(this.dust); this.lamps = []; this.hands = new Map(); this.blots = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blot(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: 0 })); this.group.add(m); return m; }); air.touch.value = 1;
  }
  // hanging lamps of these rooms: [x, ceiling, z]
  hang(list) { for (const [x, y, z, r = 0.24] of list) this.lamps.push({ x, y, z, r, a: V(), v: V() }); }
  bite(g, L) {
    if (g.n.y > 0.5) return; const up = g.n.y < -0.6; for (let i = 0, n = up ? 5 + Math.floor(Math.random() * 5) : 3; i < n; i++) { const m = this.motes[(this.next = (this.next + 1) % N)]; m.p.copy(g.p).addScaledVector(g.n, 0.015).add(_a.set(Math.random() - 0.5, 0, Math.random() - 0.5).multiplyScalar(0.05)); m.v.set((Math.random() - 0.5) * 0.25, -Math.random() * 0.2, (Math.random() - 0.5) * 0.25).addScaledVector(g.n, 0.1); m.t = 1.6 + Math.random(); }
    if (up && L) this.hands.set(L.name, { g, k: this.hands.get(L.name)?.k ?? 0 });
  }
  update(dt, C) {
    const P = this.g.attributes.position, Q = this.g.attributes.color; for (let i = 0; i < N; i++) { const m = this.motes[i]; if (m.t > 0) { m.t -= dt; m.v.y = Math.max(-1.1 - (i % 5) * 0.16, m.v.y - 3.4 * dt); m.v.x *= 1 - dt; m.v.z *= 1 - dt; m.p.addScaledVector(m.v, dt); if (m.t <= 0) m.p.y = -999; } P.setXYZ(i, m.p.x, m.p.y, m.p.z); const k = Math.min(1, m.t) * 0.3; Q.setXYZ(i, k, k * 0.95, k * 0.84); } P.needsUpdate = Q.needsUpdate = true;
    // tiles under the hands that hold
    C.list.forEach((L, i) => { const h = this.hands.get(L.name), s = air.press.value[i]; if (!h) return; const on = L.state === 'hold' && L.g === h.g; h.k += ((on ? 1 : 0) - h.k) * Math.min(1, dt * (on ? 14 : 9)); s.set(h.g.p.x, h.g.p.y, h.g.p.z, h.k < 0.02 ? 0 : h.k * GIVE * (0.75 + 0.25 * i / 3)); });
    // lamps: pushed by whatever passes near, then they swing out
    for (const l of this.lamps) { for (const n of this.probes(C)) { const p = C.P[n], dx = p.x - l.x, dz = p.z - l.z, d = Math.hypot(dx, dz); if (d < 0.36 && p.y > l.y - 0.75 && p.y < l.y) { const k = (1 - d / 0.36) * dt * (3 + C.v * 14); l.v.x -= (dx / (d + 0.05)) * k; l.v.z -= (dz / (d + 0.05)) * k; if (k > 0.02 && !(l.quiet > 0)) { l.quiet = 4; this.onLamp?.(l); } } } l.quiet = Math.max(0, (l.quiet ?? 0) - dt); l.v.x += (-l.a.x * 26 - l.v.x * 0.7) * dt; l.v.z += (-l.a.z * 26 - l.v.z * 0.7) * dt; l.a.addScaledVector(l.v, dt); l.a.clampLength(0, 0.45); l.e = l.a.lengthSq() + l.v.lengthSq() * 0.04; }
    const top = this.lamps.filter((l) => l.e > 1e-6).sort((a, b) => b.e - a.e); for (let i = 0; i < 2; i++) { const l = top[i], A = air.lampAt.value[i]; if (l) { A.set(l.x, l.y, l.z, l.r); air.lampBy.value[i].set(l.a.x, l.a.z); } else A.w = 0; }
    this.shade(C);
  }
  probes(C) { return (this._p ??= [...C.list.flatMap((L) => [L.n[2], L.n[4]]), 's3', 's8', 's13', 'head'].filter((n) => C.P[n])); }
  // a patch behind the hips, the chest and the head: darker the nearer the body is to the ceiling or the wall
  shade(C) { const at = C.spec.blots ?? [['s3', 0.62, 0.8], ['s10', 0.62, 0.95], ['head', 0.34, 0.34]]; this.blots.forEach((m, i) => { const [n, w, h] = at[i] ?? []; const p = n && C.P[n]; let d = null; if (p) { const b = _a.set(0, 0, 1).applyQuaternion(C.Q[n === 'head' ? C.spec.spine.at(-1) : n]); d = this.S.ray(p, b, 0.75, _b, _c); } const o = d === null ? 0 : 0.85 * (1 - d / 0.75) ** 1.3; m.visible = o > 0.02; if (!m.visible) return; m.material.opacity = o; m.position.copy(_b).addScaledVector(_c, 0.004); m.quaternion.setFromUnitVectors(Z, _c); const t = _a.set(0, 1, 0).applyQuaternion(C.Q[n]).applyQuaternion(m.quaternion.clone().invert()); m.rotateZ(Math.atan2(-t.x, t.y)); m.scale.set(w * (1 + d), h * (1 + d), 1); }); }
  dispose() { this.group.removeFromParent(); this.g.dispose(); this.dust.material.dispose(); for (const m of this.blots) { m.geometry.dispose(); m.material.dispose(); } air.touch.value = 0; for (const s of air.press.value) s.w = 0; for (const s of air.lampAt.value) s.w = 0; }
}
