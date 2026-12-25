// How far everything he does is heard (C7). The creatures ask loud(point); the Guest also goes by `din`, how loud he has been of late (mind.js, heed).
import { NOISE, HANDS, LOUD, DIN } from '../data/tuning.js';

export class Noise {
  constructor(D) { this.D = D; this.R = NOISE; this.last = []; this.t = 0; this.din = 0; }
  // sec: how long it goes on; step: a footstep, there are many of those
  make(r, at = null, sec = 0.45, step = false) { const p = at ?? this.D.G.player.pos; if (!(r > 0)) return; this.din = Math.min(1, this.din + DIN.gain * (step ? 1 : DIN.deed) * Math.min(1.2, r / DIN.full) ** 1.6); this.last.push({ x: p.x, y: p.y, z: p.z, r, t: this.t, sec }); if (this.last.length > HANDS.keepNoises) this.last.shift(); }
  // he opens it, shuts it, switches it on
  thing(kind, at = null, k = 1) { this.make((LOUD.find(([q]) => q.test(kind ?? ''))?.[1] ?? NOISE.thing) * k, at, 0.6); }
  step(surface, running) { const P = this.D.G.player, N = NOISE; this.make(surface === 'water' ? N.wade : P.crouching ? N.crouch : running ? (surface === 'carpet' ? N.runCarpet : N.run) : surface === 'carpet' ? N.carpet : N.tile, null, 0.3, true); }
  // what is left of a noise at a point: a closed door in between halves how far it goes, a wall leaves a third
  reach(n, p) {
    const W = this.D.G.world, H = this.D.G.hotel; let k = 1; const a = { x: n.x, y: n.y + 1.1, z: n.z }, b = { x: p.x, y: p.y + 1.1, z: p.z }; if (Math.abs(a.y - b.y) > 2.6) return 0; if (!W.rayBlocked(a, b)) return n.r;
    for (const s of H?.built.values() ?? []) for (const d of s.doors) if (d.open < 0.5 && Math.abs(d.center.y - a.y) < 2 && this.cross(d.L, a, b)) { k *= NOISE.shut; for (const l of d.leaves) l.closed.enabled = false; const wall = W.rayBlocked(a, b); d.set(); if (!wall) return n.r * k; }
    return n.r * k * NOISE.wall;
  }
  cross(L, a, b) { const X = L.along === 'x', n0 = (X ? a.z : a.x) - L.fixed, n1 = (X ? b.z : b.x) - L.fixed; if (n0 * n1 > 0) return false; const t = n0 / (n0 - n1), u = X ? a.x + (b.x - a.x) * t : a.z + (b.z - a.z) * t; return u > L.lo && u < L.hi; }
  // the clearest noise of the last seconds at a point, or null
  loud(p, sec = 1) { let best = null; for (const n of this.last) { if (this.t - n.t > sec) continue; const d = Math.hypot(n.x - p.x, n.z - p.z), r = this.reach(n, p); if (d < r && (!best || r - d > best.over)) best = { ...n, over: r - d }; } return best; }
  // how far he is heard at this moment, in metres (the small meter of ui/hud.js)
  // several at once are louder than one
  now(sec = 0) { let r = 0; for (const n of this.last) if (this.t - n.t <= Math.max(sec, n.sec ?? 0.3)) r += n.r * n.r; return Math.sqrt(r); }
  update(dt) { this.t += dt; this.din *= Math.exp(-dt * DIN.fade); if (this.din < 0.001) this.din = 0; }
}
