// What a ceiling shows while it goes over it (the owner, 25 Dec 2026: there has to be something to see). Four hands and feet press from
// above, one after the other: the tiles bend down under them and spring back, a grille gives and rattles, dust falls, the nearest lamps
// swing. Used by the Guest itself whenever it is over a room he can see (follow), and by everything that crosses a ceiling unseen.
import * as THREE from 'three';
import { can } from '../world/light.js';
import { air } from '../world/materials.js';
import { dustfall } from './signs.js';

const GIVE = { tiles: 0.2, padded: 0.14, drapes: 0.18, boards: 0.1, stucco: 0.1, rails: 0.11, beams: 0.1 }; // m; the others are too hard: there it is only dust and lamps
const HOME = [[0.38, 0.62], [-0.38, 0.5], [0.4, -0.5], [-0.4, -0.66]], V = (x, y, z) => new THREE.Vector3(x, y, z);
export class Above {
  constructor(M) { this.M = M; this.feet = HOME.map(() => ({ x: 0, z: 0, k: 0, on: false })); this.lamps = []; this.at = null; this.k = 0; this.yaw = 0; this.t = 0; this.next = 0; this.quiet = 0; this.steps = 0; }
  // it is over this point now; for as long as this is called. loud: how clearly its steps are heard
  put(x, z, cell, loud = 0.5) { this.want = { x, z, cell, loud }; }
  follow() {
    const M = this.M, c = M.X.cell; if (!c || M.out || M.act?.id === 'бросок' || !M.on || M.state === 0 || M.moving || M.area !== M.H.area || c.h > 4.4 || M.flat(M.p) > 9) return;
    const q = M.H.layout.cellAt(M.p.x, c.y + 0.2, M.p.z, [M.area]); if (q && (q.room === c.room || M.H.seen?.has(q.room)) && q.room.ceil !== 'sky') this.put(M.p.x, M.p.z, q, 0.4);
  }
  update(dt) {
    const M = this.M, w = this.want; this.want = null; this.t += dt; this.quiet -= dt; const body = !!M.flesh?.shown; let moved = 0;
    if (w) { if (!this.at || Math.hypot(w.x - this.at.x, w.z - this.at.z) > 2.5) { this.at = { x: w.x, z: w.z }; for (const f of this.feet) f.k = 0, f.on = false; } const dx = w.x - this.at.x, dz = w.z - this.at.z; moved = Math.hypot(dx, dz) / Math.max(dt, 0.001); if (moved > 0.1) { const a = Math.atan2(dx, dz); this.yaw += Math.atan2(Math.sin(a - this.yaw), Math.cos(a - this.yaw)) * Math.min(1, dt * 6); } this.at.x = w.x; this.at.z = w.z; this.cell = w.cell; }
    this.k += ((w ? 1 : 0) - this.k) * Math.min(1, dt * (w ? 5 : 2.2)); if (this.k < 0.01 && !w) { if (this.at) { this.at = null; this.clear(body); } return; }
    const c = this.cell, top = c.y + c.h, give = GIVE[c.room.ceil] ?? 0, s = Math.sin(this.yaw), co = Math.cos(this.yaw); let stepping = this.feet.some((f) => !f.on);
    this.feet.forEach((f, i) => {
      const hx = this.at.x + HOME[i][0] * co + HOME[i][1] * s, hz = this.at.z - HOME[i][0] * s + HOME[i][1] * co, far = Math.hypot(hx - f.x, hz - f.z);
      if (f.on && far > 0.42 && !stepping) { f.on = false; f.up = 0.09; stepping = true; } // one after the other
      if (!f.on) { f.up = (f.up ?? 0) - dt; if (f.up <= 0 && w) { f.on = true; f.x = hx + s * 0.16 * Math.min(1, moved); f.z = hz + co * 0.16 * Math.min(1, moved); this.step(f, top, w.loud, give); } }
      f.k += ((f.on ? 1 : 0) - f.k) * Math.min(1, dt * (f.on ? 13 : 16));
      if (can.bake && !body) { const inside = f.x > c.x0 + 0.1 && f.x < c.x1 - 0.1 && f.z > c.z0 + 0.1 && f.z < c.z1 - 0.1; air.touch.value = 1; air.press.value[i].set(f.x, top, f.z, inside ? give * this.k * f.k * (0.72 + 0.28 * Math.sin(this.t * 1.7 + i * 1.9)) * (i < 2 ? 1 : 0.75) : 0); }
    });
    if (!body) this.swing(dt);
  }
  step(f, top, loud, give) {
    const M = this.M, p = V(f.x, top - 0.02, f.z); this.steps++; if (this.quiet > 0) return; this.quiet = 0.16; M.small.push(dustfall(M, p, give ? 7 : 12)); const metal = /^f(9|10|11)$/.test(M.H.area), n = this.steps;
    if (loud > 0) { M.X.play(metal ? `grip_metal_${n % 3}` : give > 0.06 && n % 2 ? 'tileShift' : `spur_${n % 3}`, { pos: p, vol: 0.5 * loud, ref: 2.2, lp: metal ? 1300 : 1900, rand: 0.1 }); if (n % 5 === 0) M.X.play(`klak_${n % 8}`, { pos: p, vol: 0.5 * loud, lp: 1700, rand: 0.06 }); }
    // the grille in this piece of the ceiling
    const g = this.grille(f); if (g) { M.X.play('grilleRattle', { pos: V(g[0], top, g[1]), vol: 0.55 * Math.max(0.5, loud) }); M.small.push(dustfall(M, V(g[0], top - 0.04, g[1]), 16)); }
    for (const [x, z] of this.cell.room.lamps ?? []) { const d = Math.hypot(x - f.x, z - f.z); if (d > 1.7) continue; let l = this.lamps.find((q) => q.x === x && q.z === z); if (!l) { l = { x, z, y: top, a: 0, t: 0, dx: 1, dz: 0 }; this.lamps.push(l); } l.dx = (x - f.x) / (d + 0.01); l.dz = (z - f.z) / (d + 0.01); l.a = Math.min(0.2, l.a + 0.09 * (1 - d / 1.9)); if (l.a > 0.09 && !(l.said > 0)) { l.said = 5; M.X.play('lamp_swing', { pos: V(x, top - 0.3, z), vol: 0.35 }); } }
  }
  grille(f) { for (const v of this.cell.room.vents ?? []) { const x = v.x ?? v[0], z = v.z ?? v[1]; if (Math.hypot(x - f.x, z - f.z) < 0.55) return [x, z]; } return null; }
  swing(dt) { for (const l of this.lamps) { l.t += dt; l.a *= Math.exp(-dt * 0.35); l.said -= dt; } this.lamps = this.lamps.filter((l) => l.a > 0.004); if (!can.bake) return; const top = [...this.lamps].sort((a, b) => b.a - a.a); for (let i = 0; i < 2; i++) { const l = top[i], A = air.lampAt.value[i]; if (l) { const q = l.a * Math.sin(l.t * 5.1); A.set(l.x, l.y, l.z, 0.24); air.lampBy.value[i].set(l.dx * q, l.dz * q); } else A.w = 0; } }
  clear(body) { this.lamps = []; if (!can.bake || body) return; for (const s of air.press.value) s.w = 0; for (const s of air.lampAt.value) s.w = 0; }
  dispose() { this.clear(false); this.at = null; this.k = 0; }
}
// it crosses the ceiling of the room he is in, from a to b, and stops for a moment on the way (a sign: signs.js). A small thing of the mind
export function across(M, a, b, { speed = 1.15, loud = 0.8, stop = 0.5, then = null } = {}) {
  const c = a.cell, L = Math.hypot(b.x - a.x, b.z - a.z); let s = 0, hold = 0, held = false; return { update(dt) { if (M.X.cell === null || M.H.area !== c.room.area || M.out) return true; if (!held && s > L * stop) { held = true; hold = 1.5; M.klak(0.5 * loud, V(a.x + (b.x - a.x) * stop, c.y + c.h, a.z + (b.z - a.z) * stop), 1700); } if (hold > 0) hold -= dt; else s += speed * dt; const u = Math.min(1, s / Math.max(0.1, L)); M.above.put(a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u, c, loud); if (u < 1) return false; M.settle(V(b.x, c.y + c.h, b.z)); M.knownAt = M.t; then?.(); return true; } };
}
