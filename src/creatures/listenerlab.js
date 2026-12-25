// ?scene=listener: the Listener in its dark room (phase 6C). Keys 1 to 4: its shapes. T: a noise where one looks, for its ears.
import * as THREE from 'three';
import { LAB } from '../world/lab.js';
import { Surface } from './surface.js';
import { Touch } from './touch.js';
import { Track } from './track.js';
import { Listener, SHAPES, CRAWL, RIDE } from './listener.js';
import { solids } from './testlab.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Y = LAB.y, HOME = V(6.9, Y, 4.7), NAMES = ['слушает', 'ползёт', 'сидит и дышит', 'бросается'];
export class ListenerLab {
  constructor(G) { this.G = G; const H = (this.H = G.hotel); this.S = new Surface(solids(H, 'flab')); const g = (this.guest = this.it = new Listener(this.S)); g.floor = Y; H.root.add(g.group); this.touch = new Touch(this.S, H); H.root.add(this.touch.group); this.eye = V(); g.ready.then(() => { this.pose(0, 0); this.light(1); this.on = true; }); }
  isReady() { return !!this.on; }
  // round and round on the floor
  way() { const t = new Track(this.S), pt = (a) => ({ p: V(5 + Math.cos(a) * 1.55, Y, 3.3 + Math.sin(a) * 1.35), n: V(0, 1, 0), ride: RIDE }); this.a = 1.2; const next = (n) => Array.from({ length: n }, () => pt((this.a += 0.3))); t.grow(next(7)); this.more = () => { while (t.to - this.it.c.s < 1.6) t.grow(next(4), 1, Math.max(0, Math.min(0.5, t.to - this.it.c.s - 0.4))); t.trim(this.it.c.s - 1.2, 1e9); }; return t; }
  pose(i, sec = 0.7) {
    const g = this.it, c = g.c, here = c.P.s3; this.k = i; const near = this.on, at = { p: near ? V(here.x, Y, here.z) : HOME.clone(), yaw: near ? Math.atan2(this.eye.x - here.x, this.eye.z - here.z) : -2.4 };
    if (i === 0) c.take(SHAPES.listen(at), near ? sec : 0); if (i === 2) c.take(SHAPES.sit(at), near ? sec : 0); if (i === 1) { const t = this.way(); c.leave(t, t.from + c.long + 0.1, 1, near ? 0.6 : 0); c.want = CRAWL; } if (i === 3) { const f = V(Math.sin(at.yaw), 0, Math.cos(at.yaw)), z = at.p.clone().addScaledVector(f, 2.6); z.x = Math.max(2.8, Math.min(7.1, z.x)); z.z = Math.max(0.8, Math.min(5, z.z)); g.lunge(z); } this.G.me?.say?.(`Слушатель ${NAMES[i]}. 1–4: позы, T: шум там, куда вы смотрите`, 5);
  }
  light(dt) { const g = this.it, p = g.p, q = this.H.layout.cellAt(p.x, p.y + 0.1, p.z, ['flab']); if (q) this.room = q.room; if (this.room?.light) g.shine(this.room.light, p, dt); }
  update(dt) {
    if (!this.on) return; const g = this.it, c = g.c, I = this.G.input, P = this.G.player; if (P) c.see = this.eye.set(P.pos.x, P.pos.y + (P.eye ?? 1.65), P.pos.z); for (let i = 0; i < 4; i++) if (I?.pressed?.('Digit' + (i + 1))) this.pose(i);
    if (I?.pressed?.('KeyT') && P) { const d = V(0, 0, -1).applyQuaternion(P.camera.quaternion), n = V(), p = V(); if (this.S.ray(this.eye, d, 9, p, n) !== null) g.hear(p); } if (P && Math.hypot(P.vel?.x ?? 0, P.vel?.z ?? 0) > 1) { if (!g.sound || g.sound.distanceTo(this.eye) > 0.6) g.hear(this.eye); }
    if (this.k === 1 && c.track) { this.more(); c.want = CRAWL; } if (c.pose?.low) (c.gaze ??= V()).copy(c.P.head).add(V(Math.sin(this.turn ?? 0), -0.25, Math.cos(this.turn ?? 0)).normalize()); const to = g.sound ?? this.eye, w = Math.atan2(to.x - c.P.head.x, to.z - c.P.head.z); this.turn ??= w; this.lag = g.sound ? (this.lag ?? 0) + dt : 0; /* the ears first, then the head */ this.turn += Math.atan2(Math.sin(w - this.turn), Math.cos(w - this.turn)) * (this.lag > 0.3 ? 1 - Math.exp(-dt * 2.5) : 0);
    g.update(dt); this.light(dt); this.touch.update(dt, c); g.group.visible = this.H.all || !this.room || !this.H.seen || this.H.seen.has(this.room);
  }
  dispose() { this.it.dispose(); this.touch.dispose(); this.S.dispose(); }
}
