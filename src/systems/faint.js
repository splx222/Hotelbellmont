// He falls, and he comes to. No black picture is put over the game: his knees give way, his head lies on the floor, his own lids
// close over his eyes; and later they open again, twice, on another ceiling, and he sits up and gets to his feet.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), sat = (v) => Math.min(1, Math.max(0, v)), soft = (t) => t * t * (3 - 2 * t);
export class Faint {
  constructor(D) { this.D = D; this.lid = 0; this.want = 0; this.rate = 4; this.acts = null; this.t = 0; this.daze = 0; this.lies = null; this.work = null; }
  // without a picture (the tests) everything is over at once
  get real() { return !!this.D.G.renderer; }
  get busy() { return !!this.acts || !!this.lies; }
  lids(to, sec) { this.want = to; this.rate = 1 / Math.max(0.02, sec); }
  run(gen) { this.acts = gen; this.t = 0; }
  update(dt) {
    const d = this.want - this.lid; this.lid += Math.sign(d) * Math.min(Math.abs(d), this.rate * dt); if (this.acts) { this.t -= dt; while (this.acts && this.t <= 0) { const r = this.acts.next(); if (r.done) this.acts = null; else this.t += r.value; } }
    this.daze = Math.max(0, this.daze - dt / 5); const R = this.D.G.renderer; if (R) { R.lid = soft(this.lid); R.daze = this.lies?.sharp ? 0 : this.lies || this.daze > 0 ? Math.max(this.lies ? 0.8 : 0, soft(this.daze)) : 0; } if (this.work) this.work.t += dt;
  }
  // he goes down where he stands: hard = something throws him down, otherwise his knees give way first
  down({ hard = false, low = 0.17, shut = true, sharp = false } = {}) {
    const D = this.D, G = D.G, P = G.player, A = G.audio; if (!this.real) return 0; D.up?.(); D.work = null; D.ui?.ring?.(0); if (D.hands.moves.load) D.hands.moves.down(true); P.vel.set(0, 0, 0); P.crouchToggle = false; const y = P.pos.y, side = this.room(P, y), roll = side.r, sec = hard ? 0.62 : 0.75; this.lies = { y, roll, sharp }; const lie = () => { P.setSeat({ pos: V(side.x, y + low, side.z), yaw: P.yaw, yawRange: 0.3, pitchRange: 0.3, roll }, { sec, first: 'fall' }); };
    if (hard) { lie(); this.lids(shut === true ? 1 : shut === false ? 0.55 : shut, 0.5); return 0.62; }
    const self = this; P.setSeat({ pos: V(P.pos.x, y + 0.82, P.pos.z), yaw: P.yaw, yawRange: 0.5, pitchRange: 0.5 }, { sec: 0.85, first: 'side', nod: 0.3 }); A.play?.('cloth', { vol: 0.4 }); A.play?.('thud', { vol: 0.35, delay: 0.62, lp: 500 }); this.lids(0.45, 0.9); this.run((function* () { yield 0.95; lie(); A.play?.('bodyFall', { vol: 0.6, delay: 0.45 }); yield 0.35; self.lids(1, 0.6); yield 0.75; })()); return 2.05;
  }
  // which way there is room for his head
  room(P, y) { const W = this.D.G.world, c = Math.cos(P.yaw), s = Math.sin(P.yaw), a = V(P.pos.x, y + 0.3, P.pos.z), b = V(); for (const [d, x, z] of [[0.55, c, -s], [0.55, -c, s], [0.4, -s, -c], [0.35, s, c], [0.3, c, -s], [0.3, -c, s]]) { b.set(a.x + x * (d + 0.2), a.y, a.z + z * (d + 0.2)); if (!W.rayBlocked(a, b)) return { x: a.x + x * d, z: a.z + z * d, r: x === -c && z === s ? 1.2 : -1.2 }; } return { x: a.x, z: a.z, r: -0.9 }; }
  // he lies somewhere else with his eyes shut. bed: a piece of the room; stand: where his feet come to be
  lay(bed, stand) {
    const P = this.D.G.player, y = P.pos.y; if (!this.real) return; this.lid = this.want = 1; this.daze = 1; if (bed) { const q = bed.place, r = q.r ?? q.yaw ?? 0, h = Math.sin(r), c = Math.cos(r), w = (bed.o?.w ?? 1.45) > 1.1 ? 0.3 : 0, X = (x, z) => V(q.x + x * c + z * h, 0, q.z - x * h + z * c), near = X(w, 1).distanceTo(V(stand.x, 0, stand.z)) < X(-w, 1).distanceTo(V(stand.x, 0, stand.z)) ? 1 : -1, e = X(w * near, 0.36), s = X(w * near, 0.62); this.lies = { bed: true, y, eye: V(e.x, y + 0.72, e.z), sit: V(s.x, y + 1.2, s.z), yaw: Math.atan2(-h, -c), roll: 0, up: 1.1 }; } else this.lies = { y, eye: V(P.pos.x, y + 0.16, P.pos.z), sit: V(P.pos.x, y + 0.72, P.pos.z), yaw: P.yaw, roll: -1.2, up: 0 };
    const L = this.lies; P.setSeat({ pos: L.eye, yaw: L.yaw, yawRange: 0.5, pitchRange: 0.35, up: L.up, roll: L.roll }); P.pitch = L.up; this.stand = stand;
  }
  // the lids open, he sits up, he stands. say: what he thinks then
  rise({ wait = 0.5, say = null, stand = this.stand ?? null } = {}) {
    const D = this.D, G = D.G, P = G.player, A = G.audio, self = this; this.stand = null; if (!this.real) return say?.(); if (!this.lies) return void say?.(); const L = this.lies, sit = L.sit ?? V(P.pos.x, L.y + 0.72, P.pos.z);
    this.run((function* () {
      yield wait; self.lids(0.5, 0.5); yield 0.6; self.lids(1, 0.22); yield 0.42; self.lids(0.22, 0.45); yield 0.75; self.lids(0.9, 0.14); yield 0.18; self.lids(0, 0.6); yield 0.7;
      const yaw = P.yaw; A.play?.(L.bed ? 'bed_sit' : 'cloth', { vol: 0.4 }); self.daze = 1; if (!L.bed) self.work = { label: '', sec: 1, t: 0, floor: L.y }; P.setSeat({ pos: sit, yaw, yawRange: 0.9, pitchRange: 0.7 }, { sec: 1.35, first: 'up', nod: 0.12 }); P.pitch = -0.3; yield 1.65;
      if (stand) { P.pos.set(stand.x, stand.y ?? L.y, stand.z); P.vel.set(0, 0, 0); } if (stand && L.bed && stand.yaw !== undefined) P.yaw = yaw + Math.atan2(Math.sin(stand.yaw - yaw), Math.cos(stand.yaw - yaw)); const y = P.yaw; self.lies = null; P.setSeat(null, { sec: 1.45, first: 'up', nod: 0.13 }); P.yaw = y; P.pitch = stand?.pitch ?? 0; A.play?.('stand_up_slow', { vol: 0.45 }); yield 0.5; self.work = null; yield 0.7; say?.();
    })());
  }
  // everything at once back to normal: a scene is opened, a save is loaded
  clear() { this.acts = null; this.lies = null; this.work = null; this.lid = this.want = this.daze = 0; const R = this.D.G.renderer; if (R) R.lid = R.daze = 0; }
}
void sat; void UP;
