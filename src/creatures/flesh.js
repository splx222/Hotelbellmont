// The body of the Guest's mind: one for the whole game, holding on to whatever rooms it is in now (skin.js). It is laid along a way piece
// by piece while nobody sees it, moves by its own hands, and takes the shapes of guestposes.js.
import * as THREE from 'three';
import { Skin } from './skin.js';
import { Guest } from './guest.js';
import { Track } from './track.js';
import { Touch } from './touch.js';
import { points } from './roads.js';
import { POSES } from './guestposes.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PARTS = ['s1', 's8', 'head', 'AL4', 'AR4', 'LL4', 'LR4'];
export class Flesh {
  constructor(M) { this.M = M; this.skin = new Skin(); this.shown = false; this.laid = null; this.head = V(); this.eye = V(); this.touch = null; this.rest = 0; const g = (this.guest = new Guest(this.skin)); g.group.visible = false; M.H.root.add(g.group); g.ready.then(() => { this.ok = true; }); }
  get c() { return this.guest.c; }
  get H() { return this.M.H; }
  // the rooms it is going to touch. Waits until they can be held on to
  *prepare(rooms) { const l = rooms.filter((R) => R.mesh); this.skin.want(this.H, l); this.rooms = l; let t = 0; yield (dt) => (t += dt) > 5 || (this.ok && this.skin.ready); this.lamps(l); }
  want(rooms) { this.rooms = [...new Set(rooms)].filter((R) => R?.mesh); this.skin.want(this.H, this.rooms); }
  lamps(l) { if (!this.touch) { this.touch = new Touch(this.skin, this.H); this.H.root.add(this.touch.group); this.touch.onLamp = (l) => this.M.X.play('lamp_swing', { pos: { x: l.x, y: l.y - 0.3, z: l.z }, vol: 0.35, rand: 0.05 }); this.c.onBite = (g, L) => { this.touch.bite(g, L); if (g.n.y < -0.6 && Math.random() < 0.12) this.M.X.play('tileShift', { pos: g.p.clone(), vol: 0.22 }); }; } this.touch.lamps = []; this.touch.hang(l.flatMap((R) => R.light?.src.filter((s) => s.g === 0).map((s) => [s.x, R.cells[0].y + R.cells[0].h, s.z]) ?? [])); }
  // along a way of roads, from its hidden end: two or three metres in a frame
  *lay(way) {
    if (!this.ok || !this.skin.ready) return false; const p = points(way), t = new Track(this.skin); let i = 0; while (i < p.length) { const l = [p[i++]]; let d = 0; while (i < p.length && (d < 1.8 || l.length < 2 || p[i].pin || p[i - 1].pin)) { d += p[i].p.distanceTo(p[i - 1].p); l.push(p[i++]); } if (!t.q.length && l.length < 2 && i < p.length) l.push(p[i++]); if (t.q.length) t.grow(l, 1, Math.min(1.1, t.to - t.from - 0.6)); else t.grow(l); yield 0.001; }
    const c = this.c; if (t.to - t.from < c.long + 1.4) return false; c.calm(); c.flat = 0; this.t = t; c.put(t, t.from + c.long + c.spec.back + 0.02); c.stop = null; c.want = 0; this.laid = way; this.shown = true; this.stuck = 0; this.pose_ = null; this.touch.hands.clear(); this.head.copy(c.P.head); return true;
  }
  get lo() { return this.t.from + this.c.long + this.c.spec.back; } get hi() { return this.t.to - this.c.spec.front; }
  get k() { return Math.max(0, Math.min(1, (this.c.s - this.lo) / Math.max(0.1, this.hi - this.lo))); }
  // to the part k of its way, forwards or, hips first, back again
  to(k, v) { const c = this.c; if (!c?.track) return; const s = this.lo + k * (this.hi - this.lo); c.dir = s >= c.s ? 1 : -1; c.stop = s; c.want = Math.abs(s - c.s) < 0.05 ? 0 : v; this.aim = s; }
  grow(nodes) { const p = points(nodes); if (!p.length) return; const c = this.c; this.t.grow(p, 1, Math.max(0, Math.min(1.6, this.t.to - c.s - 0.8))); this.t.trim(c.s - 3.2, 1e9); c.stop = null; }
  // a shape at a place, in so many seconds from the one before
  pose(name, at, sec = 0) { const c = this.c; if (!this.ok || !this.skin.ready) return false; const up = V(), y = this.skin.ray(V(at.x, at.y + 1.3, at.z), V(0, 1, 0), 8, up) !== null ? up.y - at.y : at.H ?? 2.5; c.take(POSES[name]({ p: V(at.x, at.y, at.z), yaw: at.yaw, H: y, w: 0.95, h: 2.05, r: 0.06, ...at.o }), this.shown ? sec : 0); this.pose_ = name; this.laid = null; if (!this.shown || sec <= 0) this.head.copy(c.P.head); this.shown = true; this.touch?.hands.clear(); return true; }
  // from a shape back onto a way: from its end to its beginning
  hide() { this.shown = false; this.laid = null; this.pose_ = null; this.guest.group.visible = false; if (this.c) { this.c.track = null; this.c.pose = null; } this.rest = 3; }
  update(dt) {
    this.skin.step(this.shown ? 2 : 5); const g = this.guest, c = g.c, H = this.H; if (!c || dt <= 0) return; if (!this.shown) { if (this.rest > 0 && this.touch) { this.rest -= dt; this.touch.update(dt, c); for (const b of this.touch.blots) b.visible = false; } return; }
    c.see = this.eye.copy(this.watch ?? this.M.P.eyePos); if (c.track && c.want > 0) { const was = c.s; c.update(dt); this.stuck = Math.abs(c.s - was) < 0.02 * dt && Math.abs(c.s - (this.aim ?? c.s)) > 0.12 ? (this.stuck ?? 0) + dt : 0; } else c.update(dt);
    this.head.copy(c.P.head); const p = c.P.s8, cell = H.layout.cellAt(p.x, p.y, p.z, [...H.built.keys()]) ?? H.layout.cellAt(p.x, p.y - 0.4, p.z, [...H.built.keys()]); if (cell?.room.light) this.room = cell.room; if (this.room?.light) g.shine(this.room.light, p, dt, this.dim ?? 1); this.touch?.update(dt, c); g.group.visible = H.all || PARTS.some((n) => { const q = c.P[n], k = H.layout.cellAt(q.x, q.y, q.z, [...H.built.keys()]); return k && (H.seen?.has(k.room) || H.cell?.room === k.room); });
  }
  dispose() { this.guest.dispose(); this.touch?.dispose(); this.skin.dispose(); this.shown = false; }
}
