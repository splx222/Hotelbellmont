// Down the linen shaft, or up and down in the kitchen's lift: no cut. He gets in, goes the real way through the real shaft while the
// other floor is put up, and climbs out there. What he sees meanwhile is a lining of its own, just inside the shaft's walls.
import * as THREE from 'three';
import { Mesher } from '../world/mesher.js';
import { palette } from '../world/palette.js';
import { ownMaterial, cast } from '../world/materials.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W = 0.385, sat = (v) => Math.min(1, Math.max(0, v));
export class Chute {
  constructor(hands, L, d, from) {
    const D = (this.D = hands.D), G = (this.G = D.G), H = (this.H = hands.H), c = L.B, s = L.dir, X = L.along === 'x'; this.hands = hands; this.to = L; this.from = from; this.d = d; this.box = d.shaft === 'D'; this.out = X ? V(0, 0, s) : V(s, 0, 0); this.yaw = X ? (s > 0 ? Math.PI : 0) : s > 0 ? -Math.PI / 2 : Math.PI / 2; this.t = 0; this.stage = 'in';
    this.x = (c.x0 + c.x1) / 2 - this.out.x * 0.14; this.z = (c.z0 + c.z1) / 2 - this.out.z * 0.14; this.y0 = from.Y0 + 0.44; this.y1 = L.Y0 + 0.44; this.y = this.y0; this.pace = 0; this.sign = Math.sign(this.y1 - this.y0); const far = Math.abs(this.y1 - this.y0); this.most = this.box ? Math.max(1.7, far / 7) : Math.max(3.1, far / 4.6); this.seam = 0; this.deep = Math.abs(X ? c.z1 - c.z0 : c.x1 - c.x0) / 2 - 0.115;
    this.group = new THREE.Group(); this.group.position.set((c.x0 + c.x1) / 2, 0, (c.z0 + c.z1) / 2); this.group.rotation.y = Math.atan2(this.out.x, this.out.z); this.mat = ownMaterial(); this.mat.uniforms.uAmb.value.set(0.17, 0.155, 0.14); this.wall([from.Y0, L.Y0], [from.Y1, L.Y1]); if (this.box) this.car(); H.root.add(this.group);
    // he turns round as he climbs in: his back goes first
    const P = G.player; this.seat = { pos: V(this.x, this.y0, this.z), yaw: this.yaw, yawRange: 0.6, pitchRange: 0.75 }; P.vel.set(0, 0, 0); P.crouchToggle = false; P.setSeat(this.seat, { sec: 1.7, first: 'down', nod: 0.12 }); P.pitch = -0.1; if (d.set && !d.state) d.set(1); G.audio.play?.('panel_door', { vol: 0.3 }); G.audio.play?.('cloth', { vol: 0.4, delay: 0.5 }); G.audio.play?.('metal_hit', { vol: 0.14, delay: 1.35, lp: 1400 }); this.work = { label: '', sec: 1, t: 0, chute: this };
  }
  wall(lo, hi) {
    const M = new Mesher(), D = this.deep; M.pal = palette({ area: 'f9', id: 'f9/chute' }); const a = Math.min(...lo) - 2.2, b = Math.max(...hi) + 1.6, T = this.box ? '#7c6a58:brick' : '#8a8f90:metal', o = lo.map((y, i) => [y, hi[i]]).sort((p, q) => p[0] - q[0]);
    const N = this.box ? 0.7 : 1.1; for (let y = a; y < b; y += N) { const e = Math.min(b, y + N); M.X(-W, -D, D, y, e, 1, T); M.X(W, -D, D, y, e, -1, T); M.Z(-D, -W, W, y, e, 1, T); if (!this.box) { for (const s of [-1, 1]) M.box(Math.min(s * W, s * (W - 0.012)), y - 0.022, -D, Math.max(s * W, s * (W - 0.012)), y + 0.022, D, 'trim', s < 0 ? 'w' : 'e'); M.box(-W, y - 0.022, -D, W, y + 0.022, -D + 0.012, 'trim', 'n'); } }
    // the side he looks at, with the two hatches left open in it
    let y = a; const strip = (p, q) => { for (; p < q - 1e-3; p += N) M.Z(D, -W, W, p, Math.min(q, p + N), -1, T); }; for (const [p, q] of o) { strip(y, p); for (const s of [-1, 1]) M.Z(D, s < 0 ? -W : 0.3, s < 0 ? -0.3 : W, p, q, -1, T); for (const h of [p, q]) M.box(-0.32, h - 0.02, D - 0.015, 0.32, h + 0.02, D + 0.02, 'trim'); y = q; } strip(y, b); if (this.box) for (const x of [-0.3, 0.3]) for (let y = a; y < b; y += 2) M.box(x - 0.018, y, -D, x + 0.018, Math.min(b, y + 2), -D + 0.03, 'trim', 'n'); M.Y(a, -W, W, -D, D, 1, 'dark'); M.Y(b, -W, W, -D, D, -1, 'dark');
    const m = cast(new THREE.Mesh(M.geometry(), this.mat)); m.frustumCulled = false; this.group.add(m);
  }
  // the kitchen's lift: a box of boards without a front
  car() { const M = new Mesher(), k = 0.355, e = this.deep - 0.02, h = 0.86, T = 'wood'; M.pal = palette({ area: 'f2', id: 'f2/kitchen' }); M.box(-k, -0.05, -e, k, 0, e, T); M.box(-k, h, -e, k, h + 0.03, e, T); M.box(-k, 0, -e, -k + 0.02, h, e, T); M.box(k - 0.02, 0, -e, k, h, e, T); M.box(-k, 0, -e, k, h, -e + 0.02, T); for (const y of [0.02, h - 0.05]) for (const s of [-1, 1]) M.box(s * (k - 0.012) - 0.01, y, e - 0.03, s * (k - 0.012) + 0.01, y + 0.03, e + 0.004, 'metal'); M.box(-0.02, h + 0.03, -0.02, 0.02, h + 2.4, 0.02, 'black'); this.cab = cast(new THREE.Mesh(M.geometry(), this.mat)); this.cab.frustumCulled = false; this.cab.position.y = this.y - 0.45; this.group.add(this.cab); }
  // where a save made on the way puts him
  get land() { const L = this.to, X = L.along === 'x', s = L.dir; return { x: X ? L.at : L.fixed + s * 0.75, y: L.A.y ?? L.A.room.cells[0].y, z: X ? L.fixed + s * 0.75 : L.at, yaw: this.yaw }; }
  // the floor he comes from stays until its hatch is well behind him (Hotel.update asks for this)
  get v() { return Math.abs(this.y - this.y0) > 1.9 ? 1 : 0; }
  hatch() { const T = this.to.A.room.things; return T?.devices.find((q) => q.kind === 'hatch' && q.shaft === this.d.shaft) ?? null; }
  update(dt) {
    const G = this.G, P = G.player, H = this.H, A = G.audio, area = this.to.A.area; this.t += dt; if (this.stage === 'in') { if (this.t < 1.75) return; this.stage = 'way'; this.t = 0; this.target = { area }; this.state = 'slide'; H.slide = this; this.run = A.play?.(this.box ? 'dumb_waiter' : 'cloth', { vol: this.box ? 0.45 : 0.3, loop: true, fade: 0.4 }); }
    if (this.stage === 'way') {
      const left = Math.abs(this.y1 - this.y), ok = H.ready(area), end = ok ? left : Math.max(0, left - 2.4), want = Math.min(this.most, Math.sqrt(Math.max(0, end) * (this.box ? 2 : 5)) + 0.05); this.pace += Math.max(-9 * dt, Math.min((this.box ? 1.4 : 4.2) * dt, want - this.pace)); if (!ok && this.t > 14) H.now(area); this.y += this.sign * Math.min(left, this.pace * dt); this.seat.pos.y = this.y + (this.box ? 0.0015 * Math.sin(this.t * 31) : 0); P.pos.set(this.x, this.y - 1.2, this.z); if (this.cab) this.cab.position.y = this.y - 0.45;
      const n = Math.floor(this.y / 1.1); if (n !== this.seam) { this.seam = n; if (!this.box && this.pace > 0.6) { P.kick(0.09 * this.pace); A.play?.('metal_hit', { vol: 0.05 + 0.03 * this.pace, lp: 900, rand: 0.25 }); G.dust?.grains(V(this.x + this.out.x * 0.2, this.y + 0.3, this.z + this.out.z * 0.2), 5); } else if (this.box) P.kick(0.05); }
      this.seat.roll = this.box ? 0 : 0.03 * Math.sin(this.t * 5) * sat(this.pace / 3); if (left > 0.004 || !ok) return; this.y = this.y1; this.stage = 'out'; this.t = 0; this.seat.roll = 0; this.run?.stop?.(0.3); if (this.box) A.play?.('wood', { vol: 0.3 }); const q = this.hatch(); q?.set?.(1); A.play?.('panel_door', { vol: 0.3 }); this.dev = q; return;
    }
    if (this.stage === 'out') { if (this.t < 0.45) return; const L = this.to, X = L.along === 'x', s = L.dir, c = L.A, y = c.y ?? c.room.cells[0].y; H.slide = null; P.pos.set(X ? L.at : L.fixed + s * 0.75, y, X ? L.fixed + s * 0.75 : L.at); P.yaw = this.yaw + Math.atan2(Math.sin(P.yaw - this.yaw), Math.cos(P.yaw - this.yaw)); P.stance.set(P.eyeStand * 0.72); P.setSeat(null, { sec: 1.35, first: 'out', nod: 0.1 }); A.play?.('cloth', { vol: 0.4 }); G.dust?.puff(V(P.pos.x, y + 0.02, P.pos.z), 0.6); this.stage = 'gone'; this.t = 0; return; }
    if (this.t > 0.4) this.work = null; if (this.t > 1.4) { for (const q of [this.dev]) q?.set?.(0); this.over(); this.hands.settle(); this.D.pending = 'shaft'; }
  }
  over() { this.hands.chute = null; if (this.H.slide === this) this.H.slide = null; this.run?.stop?.(0.2); this.group.removeFromParent(); this.group.traverse((o) => o.geometry?.dispose()); }
}
