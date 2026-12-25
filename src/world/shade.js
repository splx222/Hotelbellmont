// The shadow a body throws under lamps (F1.2: "from ceiling lamps, a soft dark blob that slides over wall and ceiling"). The room's own
// light is painted into its corners and can't know who walks in it, so whoever stands there brings a few soft flat patches: one where he
// touches the floor, and one for each of the two lamps that do most here, away from the lamp, longer the farther he is from it, and up the
// wall where the floor ends. No lights, no maps. The flashlight's shadows are real ones and need none of this (engine/renderer.js).
import * as THREE from 'three';
import { edgeOf, H2 } from './layout.js';

const real = typeof document !== 'undefined', UP = 0.0165 /* over a rug and a mat */, REACH = [9, 5.5, 5.5], MOST = 2.3; let map = null, geo = null;
// a soft square: dark inside, nothing at its rim
const soft = () => { if (map) return map; const n = 64, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = n; const D = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const e = (v) => Math.max(0, 1 - Math.min(v + 0.5, n - 0.5 - v) / (n * 0.4)), k = Math.max(0, 1 - Math.hypot(e(x), e(y))); D.data[(y * n + x) * 4 + 3] = 255 * k * k * (3 - 2 * k); } g.putImageData(D, 0, 0); map = new THREE.CanvasTexture(c); return map; };
// the shadow that goes away from him: firm at the feet (below), paler and softer the farther it gets
let away = null; const thrown = () => { if (away) return away; const w = 48, h = 96, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h; const D = g.createImageData(w, h), step = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 1 - (y + 0.5) / h, u = Math.abs((x + 0.5) / w - 0.5), s = 1 - step(0.13 - 0.05 * v, 0.33 + 0.16 * v, u); D.data[(y * w + x) * 4 + 3] = 255 * s * step(0, 0.16, v) * (1 - step(0.25, 1, v)) ** 0.8 * (1 - 0.2 * v); } g.putImageData(D, 0, 0); away = new THREE.CanvasTexture(c); return away; };
const flat = (g, map = soft()) => { const m = new THREE.Mesh((geo ??= Object.assign(new THREE.PlaneGeometry(1, 1), { userData: { shared: true } })), new THREE.MeshBasicMaterial({ map, color: '#070403', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, opacity: 0 })); m.visible = false; m.name = 'shade'; m.rotation.order = 'YXZ'; g.add(m); return m; };
const show = (m, o) => { m.material.opacity = o; m.visible = o > 0.015; };

export class Shade {
  // o: wide = how broad the body is, tall = how high, foot = [w, d] of the patch it stands in, k = how dark
  constructor(o = {}) { this.o = { wide: 0.5, tall: 1.65, foot: [0.78, 0.78], k: 1, ...o }; this.g = new THREE.Group(); this.g.name = 'shades'; this.long = 0; this.turn = 0; this.lift = 0; if (!real) return; this.foot = flat(this.g); this.casts = [0, 1].map(() => ({ s: null, o: 0, floor: flat(this.g, thrown()), wall: flat(this.g) })); this.wait = 0; this.best = []; }
  // light = the RoomLight he stands in; x, y, z = where, in the room's own measure (y = the floor); this.g has to stand there, not turned
  update(dt, light, x, y, z, tall = this.o.tall, k = 1) {
    if (!this.foot) return; const { wide, foot } = this.o, d = this.o.k * k, near = 1 / (1 + this.lift * 3); this.foot.rotation.set(-Math.PI / 2, this.turn, 0); this.foot.position.set(0, UP, 0); this.foot.scale.set(foot[0] * (1 + this.lift * 0.4), foot[1] * (1 + this.lift * 0.4), 1); show(this.foot, 0.86 * d * near);
    if ((this.wait -= dt) <= 0) { // which two lamps do most here
      this.wait = 0.11; const L = [], n = light?.now, S = light?.src ?? []; let all = 0.16; if (n) for (const s of S) { if (s.g > 2) continue; const H = s.y - y, r2 = (s.x - x) ** 2 + (H - tall * 0.5) ** 2 + (s.z - z) ** 2, R = REACH[s.big ? 0 : s.g]; if (r2 > R * R) continue; let a = 1 - r2 / (R * R); a = (a * a * s.k * n[s.g] * (s.big && s.g ? light.sickNow ?? 1 : s.g ? 0.7 : light.fire ?? 1)) / (0.5 + 0.2 * r2); if (a < 0.004) continue; all += a; if (H > 1.25) L.push([a, s]); }
      L.sort((a, b) => b[0] - a[0]); this.best = L.slice(0, 2).map(([a, s]) => [s, a / all]);
    }
    const q = Math.min(1, dt * 7), c = light?.R.cells.find((c) => x > c.x0 - 0.05 && x < c.x1 + 0.05 && z > c.z0 - 0.05 && z < c.z1 + 0.05); for (const t of this.casts) {
      let b = this.best.find(([s]) => s === t.s); if (!b && t.o < 0.02) { const f = this.best.find(([s]) => !this.casts.some((u) => u.s === s)); t.s = f?.[0] ?? null; b = f; } t.o += ((b && c && tall > 0.12 ? Math.min(0.66, b[1] * 0.95) : 0) - t.o) * q; if (!t.s || !c || t.o < 0.015) { show(t.floor, 0); show(t.wall, 0); continue; }
      const s = t.s, H = s.y - y, h = Math.min(tall, H - 0.35), D = Math.hypot(x - s.x, z - s.z), u = D > 0.03 ? [(x - s.x) / D, (z - s.z) / D] : [0, 1], long = Math.min(MOST, D * (H / (H - h) - 1)) * (1 + this.long * 0.35) + this.long * 0.35, W = this.wall(c, x, z, u), l = Math.min(long, W.d), a = d * (1 - (1 - t.o) ** 3.6);
      t.floor.rotation.set(-Math.PI / 2, Math.atan2(-u[0], -u[1]), 0); t.floor.position.set((u[0] * l) / 2, UP + 0.0012, (u[1] * l) / 2); t.floor.scale.set(wide * (1.65 + 0.2 * l), Math.max(wide * 1.6, l * 1.12 + wide * 1.1), 1); show(t.floor, a / (1 + 0.08 * Math.min(l, 1.6)));
      const D2 = D + W.d, top = D > 0.2 ? H - ((H - h) * D2) / D : 0; if (long > W.d + 0.04 && top > 0.18 && !W.gap) { const w = wide * 1.7 * Math.min(1.9, D2 / D), t2 = Math.min(top, H) * 1.22; t.wall.rotation.set(0, Math.atan2(W.n[0], W.n[1]), 0); t.wall.position.set(u[0] * W.d + W.n[0] * 0.012, t2 / 2 - 0.12, u[1] * W.d + W.n[1] * 0.012); t.wall.scale.set(w, t2 + 0.24, 1); show(t.wall, (a * 0.85) / (1 + 0.25 * W.d)); } else show(t.wall, 0);
    }
  }
  // how far the wall is that way, which way it looks, and whether there is a way through just there
  wall(c, x, z, u) {
    let d = 9e9, e = null; const at = (v, to, k) => { if (Math.abs(v) < 1e-4) return; const t = to / v; if (t >= 0 && t < d) { d = t; e = k; } }; at(u[0], (u[0] > 0 ? c.x1 - H2 : c.x0 + H2) - x, u[0] > 0 ? 'e' : 'w'); at(u[1], (u[1] > 0 ? c.z1 - H2 : c.z0 + H2) - z, u[1] > 0 ? 's' : 'n'); if (!e) return { d: 9, n: [0, 1], gap: true };
    const g = edgeOf(c, e), m = g.along === 'x' ? x + u[0] * d : z + u[1] * d, gap = c.holes[e].some((h) => m > h.lo - 0.05 && m < h.hi + 0.05 && h.Y0 < c.y + 0.4); return { d: gap ? d + 0.7 : d, n: g.along === 'x' ? [0, g.dir] : [g.dir, 0], gap };
  }
  off() { if (!this.foot) return; show(this.foot, 0); for (const t of this.casts) { t.o = 0; show(t.floor, 0); show(t.wall, 0); } }
  dispose() { this.g.removeFromParent(); if (this.foot) for (const m of this.g.children) m.material.dispose(); }
}
