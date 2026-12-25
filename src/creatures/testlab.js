// The creatures' test rooms at work (phase 6C): ?scene=guest, ?scene=listener, ?scene=mother. Nothing here thinks. The Guest makes its
// round for ever, or takes one shape after another at the press of a key. How they behave in the hotel is phase 7C.
import * as THREE from 'three';
import { LAB, vents } from '../world/lab.js';
import { Surface } from './surface.js';
import { Touch } from './touch.js';
import { Guest, SPEED } from './guest.js';
import { Loop } from './loop.js';
import { POSES } from './guestposes.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// everything solid in these rooms as it stands now
export function solids(H, area) { const b = H.built.get(area), out = []; b.g.updateMatrixWorld(true); for (const R of b.A.rooms) if (R.mesh) { out.push(R.mesh); R.things?.group.traverse((m) => m.isMesh && m.material.isRoom && !m.material.transparent && m.geometry.attributes.lamps && !m.isSkinnedMesh && out.push(m)); } for (const d of b.doors) d.group.traverse((m) => m.isMesh && m.material.isRoom !== false && !m.material.transparent && out.push(m)); return out; }
const E = Math.PI / 2, Y = LAB.y, at = (x, z, yaw, o = {}) => ({ p: V(x, o.y ?? Y, z), yaw, H: LAB.h, ...o });
// the shapes, where they are taken, and from where to look: key, name, shape, place, eye [x, z], what it looks at [x, z], pitch
export const SHAPES = [
  ['1', 'под потолком', 'ceiling', () => at(1, 8, 0), [1.1, 11.6], [1, 8], 0.3],
  ['2', 'вокруг трубы', 'pipe', () => at(-2.3, LAB.pipe.z, 0, { y: LAB.pipe.y, r: LAB.pipe.r }), [-2.0, 6.1], [-2.3, 4.4], 0.1],
  ['3', 'в вентиляции', 'vent', () => at(LAB.holes[0][0], LAB.holes[0][1], E, { y: Y + LAB.h }), [1.25, 7.0], [1.0, 9], 0.3],
  ['4', 'в дверной раме', 'frame', () => at(0, 11.6, E, { w: 0.95, h: 2.05 }), [1.65, 13.2], [0, 11.6], -0.12],
  ['5', 'стоит в коридоре', 'stand', () => at(1, 2.4, 0), [1, 14.4], [1, 2.4], 0],
  ['6', 'поднимает руку', 'raise', () => at(1, 6.4, 0), [1.2, 10.6], [1, 6.4], 0.02],
  ['7', 'на четырёх, голова набок', 'fours', () => at(1, 7, 0), [1.1, 10], [1, 7], -0.12],
  ['8', 'сидит, потом встаёт', 'sit', (L) => L.seat(), [-3.0, 10.1], null, -0.1],
  ['9', 'опускает руки', 'grab', () => at(1, 6.6, 0), [1.1, 8.9], [1, 6.6], 0.12],
  ['0', 'открывает рот', 'mouth', () => at(1, 6.6, 0), [1.25, 8.3], [1.1, 7], -0.02],
];
export class GuestLab {
  constructor(G) {
    this.G = G; const H = (this.H = G.hotel); { const d = H.built.get('flab').doors.find((q) => q.L.along === 'z' && Math.abs(q.L.at - 11.6) < 0.1); if (d) { d.open = d.want = 1; d.set(); } } this.S = new Surface(solids(H, 'flab')); this.guest = new Guest(this.S); H.root.add(this.guest.group); this.touch = new Touch(this.S, H); H.root.add(this.touch.group); this.touch.hang([...H.layout.rooms.values()].filter((R) => R.area === 'flab').flatMap((R) => R.light?.src.filter((s) => s.g === 0).map((s) => [s.x, R.cells[0].y + R.cells[0].h, s.z]) ?? [])); this.speeds = [SPEED.watch, SPEED.follow, SPEED.danger]; this.k = 1; this.t = 0; this.eye = V();
    this.guest.ready.then(() => { const c = this.guest.c; vents(H.layout); /* only now: the rooms are to have no grille there */ this.loop = new Loop(c, H.layout); this.loop.speed = this.speeds[this.k]; this.loop.start(); c.onBite = (g, L) => this.touch.bite(g, L); c.write(); this.light(1); });
  }
  // the edge of the bed, felt for from above
  seat() { if (this._seat) return this._seat; const p = V(), n = V(), z = 11.6, high = (x) => { const d = this.S.ray(V(x, Y + 1.6, z), V(0, -1, 0), 1.7, p, n); return d === null ? 0 : 1.6 - d; }; let x = -4.0; while (x > -6.8 && high(x) < 0.25) x -= 0.02; return (this._seat = at(x - 0.12, z, E, { h: high(x - 0.14) })); }
  // one shape, at once or (when it is already there) by moving into it
  pose(i, sec) { const [key, name, id, where, eye, to, pitch] = SHAPES[i], c = this.guest.c, a = where(this), again = this.posing === id, next = id === 'sit' && again ? 'stand' : id, P = next === 'stand' && id === 'sit' ? POSES.stand({ ...a, p: a.p.clone().add(V(0.72, 0, 0)) }) : POSES[next](a); const near = c.P.s8.distanceTo(P.spine[1].p) < 1.6; c.take(P, sec ?? (near && this.posing ? (next === 'stand' ? 1.9 : 1.3) : 0)); this.posing = next === id ? id : 'up'; void key; const t = to ?? [a.p.x, a.p.z]; if (!again) this.H.place({ x: eye[0], y: Y, z: eye[1], yaw: Math.atan2(eye[0] - t[0], eye[1] - t[1]), pitch }); this.touch.hands.clear(); this.say(`${name}`); }
  round() { this.posing = null; const c = this.guest.c; c.calm(); c.flat = 0; this.loop.i = 0; this.loop.marks = []; this.loop.start(); }
  say(t) { this.G.me?.say?.(`${t}. 1–0: позы, G: в путь, ещё раз G: быстрее`, 5); }
  // the room its chest is in lends it its light; in the duct hardly any
  light(dt) { const g = this.guest, c = g.c, H = this.H; if (!c?.track && !c?.pose) return; const p = c.P.s8, cell = H.layout.cellAt(p.x, p.y, p.z, ['flab']); if (cell) this.room = cell.room; const up = p.y > LAB.duct.y0; if (this.room?.light) g.shine(this.room.light, p, dt, up ? 0.12 : 1); }
  seen() { const c = this.guest.c, H = this.H; if (!c || !H.seen) return true; if (H.all) return true; for (const n of ['s1', 's8', 'head', 'AL4', 'AR4', 'LL4', 'LR4']) { const p = c.P[n], q = H.layout.cellAt(p.x, p.y, p.z, ['flab']); if (q && H.seen.has(q.room)) return true; } return false; }
  update(dt) {
    const g = this.guest, c = g.c, I = this.G.input; if (!this.loop) return; this.t += dt; if (!this.told) { this.told = true; this.say('Постоялец'); } if (I?.pressed?.('KeyG')) { if (this.posing) this.round(); else { this.k = (this.k + 1) % 3; this.loop.speed = this.speeds[this.k]; } this.say(['медленно', 'идёт следом', 'быстро'][this.k]); } SHAPES.forEach(([k], i) => I?.pressed?.('Digit' + k) && this.pose(i)); const P = this.G.player; if (P) c.see = this.eye.set(P.pos.x, P.pos.y + (P.eye ?? 1.65), P.pos.z); if (!this.posing) this.loop.update(dt); this.follow?.(dt);
    c.update(dt); this.light(dt); this.touch.update(dt, c); g.group.visible = this.seen();
  }
  dispose() { this.guest.dispose(); this.touch.dispose(); this.S.dispose(); }
}
