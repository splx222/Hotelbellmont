// Sara walking with Daniel (C10.3): she goes where he went, a metre and a half to three behind him, never through a door before him,
// never in one. She looks at what he looks at, has something to do in every room, and hardly speaks.
import * as THREE from 'three';
import { round } from './way.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), BACK = 1.9, FAR = 3;
export class Sara {
  constructor(cast) { this.cast = cast; this.on = false; this.trail = []; this.still = 0; this.what = 0; this.false_ = false; this.idle = null; }
  get G() { return this.cast.G; }
  get S() { return this.cast.S; }
  get a() { return this.cast.get('sara'); }
  // she joins him: from where she stands, or, when she is nowhere yet, from behind his back
  join(o = {}) { this.on = true; this.trail = []; this.still = 0; this.limit = o.stay ?? null; const a = this.cast.take('sara', { pose: 'stand' }); if (!a.here || o.near) this.near(); a.look(null); return a; }
  // from now on a scene, or nobody, moves her
  leave() { this.on = false; this.limit = null; }
  gone() { this.leave(); this.cast.get('sara')?.away(); this.cast.free('sara'); }
  // behind him, on a free spot of the same room
  near() {
    const G = this.G, P = G.player, H = G.hotel, a = this.cast.take('sara'), y = P.pos.y, bad = (x, z) => G.world.cols.some((c) => c.solid && c.enabled && c.maxY > y + 0.3 && c.minY < y + 1.6 && x > c.minX - 0.27 && x < c.maxX + 0.27 && z > c.minZ - 0.27 && z < c.maxZ + 0.27), cell = H.locate?.();
    for (const d of [1.6, 1.2, 2.2, 0.85]) for (const t of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1]) { const w = P.yaw + t, x = P.pos.x + Math.sin(w) * d, z = P.pos.z + Math.cos(w) * d, c = H.layout.cellAt(x, y + 0.1, z, [...H.built.keys()]); if (c && (!cell || c.room === cell.room) && !bad(x, z) && round(G.world, H, P.pos, { x, z }, y)?.length === 1) { a.put(x, y, z, P.yaw + Math.PI); return true; } }
    a.put(P.pos.x + Math.sin(P.yaw) * 0.7, y, P.pos.z + Math.cos(P.yaw) * 0.7, P.yaw + Math.PI); return false;
  }
  // his steps, so that she can go in them
  mark() { const p = this.G.player.pos, l = this.trail.at(-1); if (!l || l.distanceTo(p) > 0.3) { if (l && l.distanceTo(p) > 4) this.trail = []; this.trail.push(p.clone()); if (this.trail.length > 90) this.trail.shift(); } }
  along() { let d = 0, q = this.G.player.pos; for (let i = this.trail.length - 1; i >= 0; i--) { d += this.trail[i].distanceTo(q); q = this.trail[i]; if (d >= BACK) return i; } return 0; }
  update(dt) {
    const a = this.a, G = this.G, P = G.player, H = G.hotel; if (!this.on || !a?.here || !H) return; if (!H.riding) this.mark(); const far = Math.hypot(P.pos.x - a.pos.x, P.pos.z - a.pos.z), up = Math.abs(P.pos.y - a.pos.y), ride = H.riding ?? Object.values(H.lifts).find((l) => l.holds(P.pos));
    a.shadowLong = this.false_;
    if (ride) return this.lift(ride, a, dt, far); this.boarded = false;
    if (far > 14 || up > 4) { if (!a.seen && !this.limit) this.near(); return; }
    if (this.false_ && H.area?.[0] === 'z' && !H.cell?.room.corridor) { if (a.walking) a.stop(); a.turn(P.pos); a.look(() => P.eyePos); return; } // Floor Zero: she never goes through one of those doors
    if (this.limit && !this.limit.includes(H.cell?.room.id)) { if (!a.walking) a.turn(P.pos); this.look(a, dt); return; } // she waits by the last door
    // he comes towards her: she steps out of his way
    const f = P.forward, to = [a.pos.x - P.pos.x, a.pos.z - P.pos.z], ahead = P.moving && far < 1.25 && (f.x * to[0] + f.z * to[1]) / (far || 1) > 0.5; if (ahead && !a.walking) { const s = this.aside(a, f); if (s) { a.go({ x: s[0], y: a.pos.y, z: s[1] }, { pace: 1.7 }); this.still = 0; return; } }
    if (far > (P.moving ? BACK + 0.25 : FAR) && up < 3) { this.idle = null; const i = this.along(); this.follow(a, i, dt, far); } else { if (a.walking && this.following) { a.stop(); this.following = false; } this.still += dt; if (!a.walking) this.busy(a, dt, far); } this.look(a, dt);
  }
  follow(a, i, dt, far) {
    this.still = 0; if (a.poseName !== 'stand') a.pose('stand', 0.4); if ((this.again = (this.again ?? 0) - dt) > 0 && a.walking) { a.pace = far > 5 ? 3.4 : far > 3 ? 2.2 : 1.7; return; } this.again = 0.35; const T = this.trail, goal = T[i]; if (!goal) return; this.following = true;
    let k = 0, m = 1e9; for (let j = 0; j <= i; j++) { const d = Math.hypot(T[j].x - a.pos.x, T[j].z - a.pos.z) + Math.abs(T[j].y - a.pos.y) * 2; if (d < m + 0.05) { m = d; k = j; } } if (m < 0.9 && k <= i) { a.path = T.slice(Math.min(k + 1, i), i + 1).map((p) => ({ x: p.x, y: p.y, z: p.z })); a.end = null; } else a.go(goal, {}); a.pace = far > 5 ? 3.4 : far > 3 ? 2.2 : 1.7;
  }
  aside(a, f) { const G = this.G, y = a.pos.y; for (const [s, d] of [[1, 0.9], [-1, 0.9], [1, 0.6], [-1, 0.6]]) { const x = a.pos.x - f.z * s * d, z = a.pos.z + f.x * s * d, w = round(G.world, G.hotel, a.pos, { x, z }, y); if (w?.length === 1 && G.hotel.layout.cellAt(x, y + 0.1, z, [...G.hotel.built.keys()])) return [x, z]; } return null; }
  // into the cabin with him, to the corner he isn't in; the doors wait for her (Story.board)
  lift(l, a, dt, far) { if (this.boarded || (Math.abs(a.pos.x - l.x) < 0.95 && Math.abs(a.pos.z - l.z) < 0.95 && up_(a, l))) { this.boarded = true; if (!a.walking) this.look(a, dt); return; } if (l.state === 'ride' || l.state === 'settle') { const [x, z] = l.out(-0.5, -0.4); if (!a.seen || far > 4) a.put(x, l.y, z, l.yaw); this.boarded = true; return; } if (a.walking && this.toLift) return; const P = this.G.player.pos, s = [[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.35], [0.55, 0.35]].map(([x, z]) => l.out(x, z)).sort((p, q) => Math.hypot(q[0] - P.x, q[1] - P.z) - Math.hypot(p[0] - P.x, p[1] - P.z))[0], d = l.out(0, 1.25); a.stop(); if (a.poseName !== 'stand') a.pose('stand', 0.3); if (Math.hypot(a.pos.x - d[0], a.pos.z - d[1]) > 0.9 && Math.hypot(a.pos.x - l.x, a.pos.z - l.z) > 1.3) a.go({ x: d[0], y: l.y, z: d[1] }); a.path = [...(a.path ?? []), { x: s[0], y: l.y, z: s[1] }]; a.pace = far > 4 ? 3 : 1.9; a.end = l.yaw; a.rude = true; this.toLift = true; this.still = 0; }
  get aboard() { const a = this.a, l = Object.values(this.G.hotel.lifts).find((q) => q.holds(this.G.player.pos)); return !this.on || !a?.here || !l || (Math.abs(a.pos.x - l.x) < 0.95 && Math.abs(a.pos.z - l.z) < 0.95 && up_(a, l)); }
  // two seconds on one thing, and she looks there too. Now and then, for no reason, at the ceiling
  look(a, dt) {
    a.rude = false; this.toLift = false; const P = this.G.player, f = P.forward; this.turn = (this.turn ?? 0) + dt; if (!this.fix || this.fix.dot(f) < 0.985) { this.fix = f.clone(); this.held = 0; } else this.held = (this.held ?? 0) + dt;
    if (this.S.now?.actor === a || this.S.now?.who === 'Даниэль') { a.look(() => P.eyePos.clone()); return; } if (this.held > 2 && !P.moving) { const e = P.eyePos.clone(); a.look(e.addScaledVector(f, 2.4)); return; } if (this.up > 0) { this.up -= dt; return; } if (this.turn > 26) { this.turn = Math.random() * 8; if (this.S.done['1.6']) { this.up = 2.2; const p = a.pos.clone().add(V(Math.sin(a.yaw) * 0.8, 2.6, Math.cos(a.yaw) * 0.8)); a.look(p); } return; } a.look(null);
  }
  // something to do while he searches a room
  busy(a, dt, far) {
    if (this.still < 2.2) return; const R = this.G.hotel.cell?.room, T = R?.things; if (this.idle && this.idle.room !== R) this.idle = null;
    if (!this.idle) { this.idle = { room: R, t: 6 + Math.random() * 7 }; if (this.false_) { a.turn(this.G.player.pos); return; } const kind = this.what++ % 3; if (kind === 0 || !T) { a.turn(this.G.player.pos); a.pose('write', 0.7); this.note(a, true); return; } this.note(a, false); const E = T.pieces.filter((p) => /sheet|framed|desk|table|shelf|panel|files|basin|picture|clip|board/i.test(p.name) && Math.hypot(p.place.x - a.pos.x, p.place.z - a.pos.z) < 4.5 && Math.hypot(p.place.x - a.pos.x, p.place.z - a.pos.z) > 0.8); const p = E[Math.floor(Math.random() * E.length)]; if (!p) return; const y = p.place.yaw ?? 0, x = p.place.x + Math.sin(y) * 0.85, z = p.place.z + Math.cos(y) * 0.85, w = round(this.G.world, this.G.hotel, a.pos, { x, z }, a.pos.y); if (!w || w.length > 4 || this.G.hotel.layout.cellAt(x, a.pos.y + 0.1, z, [...this.G.hotel.built.keys()])?.room !== R) return; a.go({ x, y: a.pos.y, z }, { yaw: y + Math.PI, pace: 1.1 }); this.following = false; return; }
    if ((this.idle.t -= dt) < 0) { this.idle = null; if (a.poseName === 'write') { a.pose('stand', 0.7); this.note(a, false); } } void far;
  }
  note(a, on) { a.P?.write(on); }
}
const up_ = (a, l) => Math.abs(a.pos.y - l.y) < 0.8;
