// A creature that a scene puts somewhere: the Guest in one of its shapes, the Mother, the Listener. It knows only the rooms it was made
// for, holds on to them, takes their light, and is drawn while one of them is in sight. Its own mind is in creatures/mind (phase 7C).
import * as THREE from 'three';
import { Surface } from './surface.js';
import { Guest } from './guest.js';
import { Listener, SHAPES } from './listener.js';
import { Mother } from './mother.js';
import { POSES } from './guestposes.js';
import { Track } from './track.js';
import { can } from '../world/light.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// everything solid in these rooms as it stands now
export function solidsOf(H, rooms) { const out = []; for (const R of rooms) { const b = H.built.get(R.area); if (!b || !R.mesh) continue; b.g.updateMatrixWorld(true); out.push(R.mesh); R.things?.group.traverse((m) => m.isMesh && m.visible && m.material.isRoom && !m.material.transparent && m.geometry.attributes.lamps && !m.isSkinnedMesh && out.push(m)); for (const d of b.doors) if (d.L.A.room === R || d.L.B?.room === R) d.group.traverse((m) => m.isMesh && m.material.isRoom !== false && !m.material.transparent && !out.includes(m) && out.push(m)); } return out; }
export class Shape {
  constructor(S, kind, rooms, o = {}) {
    this.S = S; this.o = o; this.kind = kind; const H = S.H; this.rooms = rooms.map((id) => H.layout.rooms.get(id)).filter(Boolean); this.pos = V(); this.shown = false; this.todo = null; this.wide = 1; this.at = null; if (!can.bake) return;
    if (kind !== 'mother') this.surface = new Surface(solidsOf(H, this.rooms)); this.body = kind === 'mother' ? new Mother(o) : kind === 'listener' ? new Listener(this.surface, o) : new Guest(this.surface, o); H.root.add(this.body.group); this.body.group.visible = false; this.body.ready.then(() => { this.ready = true; if (this.todo) { const f = this.todo; this.todo = null; f(); } });
  }
  get c() { return this.body?.c ?? null; }
  // at: { x, y, z, yaw, H (how high the room is), ... }. sec = how long it takes to get into that shape from the one before
  pose(name, at, sec = 0) { this.at = at; this.pos.set(at.x, at.y, at.z); this.name = name; this.shown = true; if (!this.body) return this; const go = () => { if (this.kind === 'mother') { this.body.pose = name; this.body.put(V(at.x, at.y, at.z), at.yaw ?? 0); return; } const P = (this.kind === 'listener' ? SHAPES : POSES)[name]({ p: V(at.x, at.y, at.z), yaw: at.yaw ?? 0, H: at.H ?? 2.5, w: 0.95, h: 2.05, r: 0.06, ...at.o }); this.c.take(P, sec); }; if (this.ready) go(); else this.todo = go; return this; }
  // off along the floor (or whatever the normals say): points [x, y, z]
  leave(points, speed = 3, ride = 0.42) { this.way = { l: points, i: 0 }; this.speed = speed; if (!this.c?.P) return this; const t = new Track(this.surface), a = this.pos, d = V(points[0][0] - a.x, 0, points[0][2] - a.z).normalize(); t.grow([{ p: a.clone().addScaledVector(d, -1.4), n: V(0, 1, 0), ride }, { p: a.clone(), n: V(0, 1, 0), ride }, ...points.map((p) => ({ p: V(...p), n: V(0, 1, 0), ride }))]); this.c.leave(t, t.from + 1.1, 1, 0.5); this.c.want = speed; return this; }
  hide() { this.shown = false; if (this.body) this.body.group.visible = false; return this; }
  update(dt) {
    const H = this.S.H; if (this.way) { const q = this.way.l[this.way.i]; if (q) { const d = V(q[0], q[1], q[2]).sub(this.pos), l = d.length(), s = Math.min(l, this.speed * dt); if (l > 1e-4) this.pos.addScaledVector(d, s / l); if (l - s < 0.05) this.way.i++; } else this.way = null; }
    const c = H.layout.cellAt(this.pos.x, this.pos.y + 0.1, this.pos.z, [...H.built.keys()]); if (c) this.room = c.room; this.seen = this.rooms.some((R) => H.cell?.room === R || H.seen?.has(R)); if (!this.body || !this.ready) return;
    const g = this.body.group; g.visible = this.shown && (this.seen || !!this.o.always); if (!this.shown) return; const e = this.S.P.eyePos; if (this.kind === 'mother') { this.body.update(dt, this.room?.light); if (this.body.goal) this.pos.copy(this.body.group.position); return; } const k = this.c; k.see = (this.eye ??= V()).copy(this.watch ?? e); if (k.track && k.want > 0 && k.s > k.track.to - 1.2) k.want = 0; this.body.update(dt, this.room?.light);
  }
  // is it in his sight?
  looked(off = 0.4, far = 20, up = 1.5) { return this.shown && this.S.X.looks(this.pos.x, this.pos.y + up, this.pos.z, off, far); }
  dispose() { this.body?.dispose(); this.surface?.dispose(); this.shown = false; }
}
