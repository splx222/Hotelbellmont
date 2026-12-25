// Scene 0.1, the drive. While it lasts the game shows this instead of the hotel (G.film): first the coast road and the causeway, which lie in
// the world outside the windows; it leads into a tunnel through the rock, and
// in the middle of that, unseen, the hotel's own world takes over (rooms/out.js): behind the tunnel lies the forecourt.
// What is said, and when, stands in prologue.js; here is only what is seen and heard.
import * as THREE from 'three';
import { Person } from '../people/people.js';
import { can } from '../world/light.js';
import { Soft } from '../engine/motion.js';
import { beam } from '../world/materials.js';
import { cabin, cabinLight, windows, wiper, rain, SEATS, EYE, WHEEL, WIPE } from '../world/cabin.js';
import { line, place, build, lampsAhead } from '../world/road.js';
import { SEA, coast, overcast } from '../world/vista.js';
import { carried, LIFT } from '../world/yard.js';
import { under, LAMPS, DEAD } from '../world/tunnel.js';
import { length, line as said } from './story.js';
import { photograph } from './album.js';
import { CAR } from './prologue.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const TUNNEL = LAMPS.filter((_, i) => i !== DEAD), PACE = 10.2, _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _v = V(), _w = V();
// the last stretch, in the hotel's own metres: along the causeway, then in a bend to where the car stands afterwards
export const PARK = { x: 18.1, z: 35.2, yaw: PI };
const LAST = (() => { const P = [], put = (x, z) => { const l = P.at(-1); P.push({ x, y: 0, z, s: l ? l.s + Math.hypot(l.x - x, l.z - z) : 0 }); }; for (let z = 80; z > 53; z -= 1.5) put(14, z); /* from the middle of the tunnel (world/tunnel.js) */ for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t, w = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3], B = [[14, 52], [14, 45], [18.1, 44], [PARK.x, PARK.z]]; put(w.reduce((s, k, j) => s + k * B[j][0], 0), w.reduce((s, k, j) => s + k * B[j][1], 0)); } return { P, E: P.at(-1).s }; })();

// somebody in a seat: as much of an Actor (companion/actor.js) as the script needs to let them speak and look
class Rider {
  constructor(R, id) { this.R = R; this.id = id; this.nod = [new Soft(0, 0.42), new Soft(0, 0.36), new Soft(0, 0.7)]; this.at = SEATS[id]; this.pos = V(); this.here = true; this.eyes = null; this.yaw = 0; if (can.bake) { this.P = new Person(id, { pose: id === 'thomas' ? 'drive' : 'sit' }); this.P.group.position.set(...this.at); R.car.add(this.P.group); } this.put(); }
  get rig() { return this.P?.rig ?? null; }
  get tall() { return id2(this.id); }
  head(out = V()) { return out.set(this.at[0], id2(this.id), this.at[2]).applyMatrix4(this.R.car.matrixWorld); }
  put() { this.pos.set(...this.at).applyMatrix4(this.R.car.matrixWorld); }
  look(at) { this.eyes = at; return this; }
  face(n, s) { this.rig?.face(n, s); return this; }
  speak(done) { this.rig?.speak(done); }
  away() { return this; }
  // eyes: a point in the car's own metres, or null for straight on
  update(dt) { this.put(); const r = this.rig; if (!this.P) return; const e = typeof this.eyes === 'function' ? this.eyes() : this.eyes; let y = 0, q = 0; if (e) { const dx = e.x - this.at[0], dy = e.y - id2(this.id), dz = e.z - this.at[2]; y = clamp(Math.atan2(dx, dz), -1.25, 1.25); q = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.7, 0.7); } if (this.id === 'thomas') y = clamp(y, -0.6, 0.6); const [A, B, C] = this.nod, R = this.R, k = 1 - Math.exp(-dt * 24); r.head.yaw = A.to(y, dt); r.head.pitch = B.to(q + (R.bump ?? 0) * 0.06, dt); r.eye.yaw += (clamp(y - A.x, -0.42, 0.42) - r.eye.yaw) * k; r.eye.pitch += (clamp(q - B.x, -0.28, 0.28) - r.eye.pitch) * k; /* the bends press them to the side, the brakes forward */ this.P.group.rotation.z = C.to(-(R.lean ?? 0) * 0.9, dt); this.P.group.rotation.x = (R.dive ?? 0) * 1.6; this.P.update(dt, this.R.L); }
  dispose() { this.P?.dispose(); }
}
const id2 = (id) => (id === 'sara' ? 1.17 : id === 'elliot' ? 1.24 : 1.25);

export class Ride {
  constructor(G) {
    this.G = G; this.kind = 'ride'; this.t = 0; this.v = PACE * 0.8; this.own = true; /* a picture of its own, not the hotel's */ this.line = line(); this.car = new THREE.Group(); this.car.rotation.order = 'YXZ'; this.stage = 0; this.black = 1; this.dim = 0; this.hold = 1e9; this.flood = 0; this.bump = 0; this.handles = []; this.over = false;
    // so far from the causeway that they get there when the talk on the coast is over
    const talk = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30'].reduce((s, k) => s + length(said('0.1-' + k).text) + 0.5, 0) + 14; this.s0 = Math.max(60, this.line.J - talk * PACE); this.s = this.s0; this.until = talk;
    this.L = can.bake ? cabinLight() : null; if (can.bake) this.picture(); this.move(0); this.riders = {}; const S = G.me.story; for (const id of ['thomas', 'elliot', 'sara']) { const r = (this.riders[id] = new Rider(this, id)); S.cast.all.set(id, r); S.cast.held.add(id); }
    this.yaw0 = this.at.yaw; G.player.setSeat({ pos: this.eye(V()), yaw: this.at.yaw + PI, yawRange: 1.78, pitchRange: 1.05 }); G.player.fov = G.player.fovBase; for (const k of Object.keys(S.heard)) if (k.startsWith('0.1')) delete S.heard[k]; delete S.done['0.1'];
  }
  // nobody may shorten the journey (the owner, 25 Dec 2026): only the workshop can, with ?debug
  get may() { return !!this.G.debug && !this.over; }
  skip() { this.over = this.skipped = true; this.S.hush(); }
  next() {
    const G = this.G; if (this.off == null) return G.open('arrival', 1.3); // skipped: the usual beginning of a scene
    // nothing is put up anew: the car he sat in becomes the one that stands there, behind his back, and its door falls shut
    const S = this.S, X = G.me.director, P = G.player; G.film = null; this.dispose(true); G.hotel.dry = false; X.turn('riding', false); G.state.scene = 'arrival'; S.done['0.1'] = 1; S.v.start = 'arrival'; G.audio.play?.('carDoor', { vol: 0.5, pos: V(19.05, 0.8, 35.7) }); P.lookAtPoint(V(14.5, 2.6, 21), 1.9); G.me.pending = 'arrival';
  }
  get S() { return this.G.me.story; }
  get eyePos() { return this.G.player.camera.position; }
  picture() {
    const c = cabin(this.L), w = windows(this.L); this.wipers = c.arms; this.pane = w.U; this.car.add(c.group, w.group); this.door = c.door; c.door.add(w.his); w.his.position.copy(c.door.position).negate(); const R = build(this.line, this.s0 - 60); this.road = R; this.mat = R.mat; this.scene = new THREE.Scene(); this.scene.add(R.group, this.car); this.drops = rain(); this.scene.add(this.drops); this.cam = new THREE.PerspectiveCamera(62, 1, 0.06, 6000); overcast.value = 1;
    this.photo = photograph(); this.photo.position.set(-0.045, 0.524, -0.66); this.photo.rotation.set(-PI / 2, 0, PI + 0.12); this.photo0 = { p: this.photo.position.clone(), q: this.photo.quaternion.clone() }; this.car.add(this.photo);
    // the windows of the real hotel are dark until somebody walks through its rooms
    const p = [], ix = []; for (const x of [26, 23, 20, 17, 14, 11, 8, 5, 2]) this.blind(p, ix, x, 5, 2); for (const x of [26, 23, 20, 17, 11, 8, 5, 2]) this.blind(p, ix, x, 1.1, 1.8); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); this.blinds = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x05070a })); this.blinds.frustumCulled = false;
  }
  blind(p, ix, x, y, h) { const b = p.length / 3, z = 21.215; p.push(x - 0.72, y - 0.02, z, x + 0.72, y - 0.02, z, x + 0.72, y + h + 0.02, z, x - 0.72, y + h + 0.02, z); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  eye(out) { out.set(...EYE).applyMatrix4(this.car.matrixWorld); return out; }
  // where the car is, how it leans and shakes
  move(dt) {
    const L = this.stage ? LAST : this.line, a = (this.at = place(L, this.s)), b = place(L, this.s + 6), turn = wrap(b.yaw - a.yaw) / 6, t = this.t, k = this.v / 9, rough = this.stage || this.s > this.line.J ? 1.4 : 1; this.lean = (this.lean ?? 0) + (clamp(turn * this.v * this.v * 0.028, -0.05, 0.05) - (this.lean ?? 0)) * Math.min(1, dt * 2); this.turn = (this.turn ?? 0) + (turn - (this.turn ?? 0)) * Math.min(1, dt * 3);
    const n = (f, o) => Math.sin(t * f + o) + 0.6 * Math.sin(t * f * 1.73 + o * 2), y = 0.006 * k * rough * (n(9.1, 0) + 0.5 * n(23, 1)) - this.bump * 0.035; this.bump *= Math.exp(-dt * 5); this.car.position.set(a.x, a.y + y, a.z); this.car.rotation.set(-(a.up ?? 0) + 0.0035 * k * rough * n(7.3, 2) + (this.dive ?? 0), a.yaw, this.lean + 0.003 * k * rough * n(5.7, 4)); this.car.updateMatrixWorld(true);
  }
  step(dt) {
    const G = this.G, P = G.player, S = this.S; this.t += dt; const was = this.at.yaw, L = this.stage ? LAST : this.line, end = L.E ?? 0;
    // he drives so that he arrives in time; where the story isn't ready he goes slower, but he never stops before the door
    { let want = PACE; if (!this.stage) { const left = this.line.J - this.s; if (left > 0) want = clamp(left / Math.max(4, this.until - this.t), 7, 11.5); else want = 8.6; want *= 1 - 0.32 * smooth(0.008, 0.05, Math.abs(this.turn ?? 0)); want = Math.min(want, Math.max(3.2, (this.hold - this.s) * 0.35)); } else want = Math.min(7.5, Math.max(0, Math.sqrt(Math.max(0, end - this.s - 0.15) * 2.4))); const acc = clamp((want - this.v) * 1.4, -3, 1.6); this.dive = (this.dive ?? 0) + (clamp(-acc * 0.006, -0.012, 0.02) - (this.dive ?? 0)) * Math.min(1, dt * 5); this.v = Math.max(0, this.v + acc * dt); this.s = Math.min(end, this.s + this.v * dt); }
    if (!this.stage && this.s >= this.line.E - 1) this.arrive(); if (this.stage && !this.braked && end - this.s < 9) { this.braked = true; if (G.audio?.has?.('car_stop')) G.audio.play('car_stop', { vol: 0.4, echo: 0 }); /* gravel under braked wheels, then the engine is off */ } this.stopped = !!this.stage && this.v < 0.12 && this.s > end - 1.5; this.move(dt); const d = wrap(this.at.yaw - was); if (this.off == null) { P.yaw += d; if (P.seat) { P.seat.yaw += d; this.eye(P.seat.pos); } P.headTilt = this.lean * 0.6; P.pos.copy(this.car.position); G.audio?.base?.copy(this.car.position); }
    // sometimes a hole in the road
    if ((this.hole ??= 3) < this.t && this.v > 4) { this.hole = this.t + 2.5 + Math.random() * 7; this.bump = 0.4 + Math.random() * 0.6; S.play('thud', { vol: 0.09 * this.bump, lp: 300, rand: 0.2 }); }
    this.black = clamp(this.black - dt / 2.2); if (this.off != null || (this.over && !this.skipped && this.scene && this.stopped)) this.leave(dt); else if (this.over) this.dim = Math.min(1, this.dim + dt / 1.1); this.sound(dt); this.light(dt); if (this.lit != null) { this.lit += dt; if (this.blinds) this.blinds.geometry.setDrawRange(0, 6 * Math.max(0, 17 - Math.floor(this.lit / 1.15))); }
    if (!this.began) { this.began = true; if (S.on) S.begin('0.1'); if (this.may) G.ui?.notice?.('Пробел: пропустить дорогу (только ?debug).', 5); } if (!S.on && this.stopped) this.over = true;
    if (this.over && this.dim >= 1) { this.over = false; this.done = true; }
  }
  // does he look at this point of the car?
  sees(p, off) { _v.set(p.x, p.y, p.z).applyMatrix4(this.car.matrixWorld).sub(this.eyePos).normalize(); const f = this.G.player.forward; return _v.dot(f) > Math.cos(off); }
  // the road left before the causeway shall last as long as these lines
  arriveIn(ids, more) { this.until = this.t + more + ids.reduce((s, k) => s + length(said('0.1-' + k).text) + 0.45, 0); }
  // out of the road's world and into the hotel's, in the middle of the tunnel, which is the same in both
  arrive() { this.stage = 1; this.s = Math.max(0, 80 - this.car.position.z); const G = this.G; this.own = false; if (this.scene) { G.scene.add(this.car, this.drops, this.blinds); if (G.hotel) G.hotel.dry = true; } this.move(0); const P = G.player, y = P.yaw - P.seat.yaw; P.seat.yaw = this.at.yaw + PI; P.yaw = P.seat.yaw + y; }
  light(dt) {
    if (!this.L) return; const u = this.L.u, U = this.pane, p = this.car.position; vistaClock(this, dt); let best = 1e9, dir = 0; const q = this.stage ? [...TUNNEL.map(([z, e]) => [14 + e * 1.5, 3, z]), [4, 3.2, 38], [24, 3.2, 38], [24, 3.2, 28]] : this.posts ??= Array.from({ length: 13 }, (_, i) => { const x = 20 + i * 27; return [x, SEA + 5.2, coast(x) + 9]; }).concat(TUNNEL.map(([z, e]) => [14 + e * 1.5, SEA + 6.2, z])); for (const [x, y, z] of q) { const d = Math.hypot(x - p.x, y - p.y - 1, z - p.z); if (d < best) { best = d; dir = (x - p.x) * Math.cos(this.at.yaw) - (z - p.z) * Math.sin(this.at.yaw); } } void dir; const k = 1 / (1 + (best / 7) ** 3); u.uB.value.set(1.5 * k, 0.9 * k, 0.34 * k);
    U.time.value = this.t; U.flood.value = this.flood; U.speed.value = 0.25 + this.v / 9; this.flood = Math.max(0, this.flood - dt * (this.stage ? 0.8 : 0.5)); const w = wiper(this.t); this.wipers.forEach((m) => (m.rotation.z = 0.875 - 0.18 - w * WIPE.sweep + 0.18)); const e = this.car.matrixWorld; for (const [i, s] of [[0, 0.68], [1, -0.68]]) lampsAhead.p.value[i].set(s, 0.67, 2.2).applyMatrix4(e); lampsAhead.d.value.set(0, -0.045, 1).transformDirection(e); carried.hk.value = 1; carried.hd.value.copy(lampsAhead.d.value); for (const i of [0, 1]) { carried.hp.value[i].copy(lampsAhead.p.value[i]); if (this.stage) carried.hp.value[i].y += LIFT; } this.roof = under(p.x, p.z); this.drops.visible = !this.roof;
    const D = this.drops.material.uniforms; D.time.value = this.t; D.inv.value.copy(e).invert(); D.hp.value.set(0, 0.67, 2.2).applyMatrix4(e); D.hd.value.copy(lampsAhead.d.value); D.wind.value.set(0, 0, this.v * 0.9).transformDirection(e).multiplyScalar(this.v * 0.9); D.lamp.value.copy(u.uB.value);
  }
  // after his eyes have moved with the car: what he holds before them stays there (one picture late it would slide to and fro at 10 metres a second)
  late(dt) { this.seePhoto(dt); }
  // the photograph lies between them; for a moment he holds it before his eyes
  seePhoto(dt) { this.look = clamp((this.look ?? 0) + (this.held ? dt : -dt) / 0.9); if (!this.photo) return; const k = smooth(0, 1, this.look), P = this.photo, f = this.photo0; if (!k) { P.position.copy(f.p); P.quaternion.copy(f.q); return; } const c = this.G.player.camera; c.updateMatrixWorld(); _v.set(0.02, -0.055, -0.3).applyMatrix4(c.matrixWorld); this.car.worldToLocal(_v); _q.copy(this.car.quaternion).invert().multiply(c.quaternion).multiply(new THREE.Quaternion().setFromEuler(_e.set(-0.18, 0.05, 0.03))); P.position.lerpVectors(f.p, _v, k); P.quaternion.slerpQuaternions(f.q, _q, k); }
  sound(dt) {
    const A = this.G.audio; if (!A?.ctx) return; const h = (this.h ??= {}), on = (k, key, o) => { if (!h[k]) h[k] = A.play(key, { loop: true, fade: 1.2, echo: 0, ...o }); return h[k]; }, set = (v, k) => v && v.fade && Math.abs((v.is ?? -1) - k) > 0.02 && (v.fade(k, 0.3), (v.is = k)); /* four people talk in here: together about 10 dB under them (tools/tests/spoken.mjs) */ set(on('car', 'carRun', { vol: 0.22 }), 0.1 + 0.15 * (this.v / 11)); set(on('tyres', 'carTyres', { vol: 0.08 }), 0.1 * (this.v / 11)); set(on('rain', 'rainRoof', { vol: 0.25 }), this.roof ? 0.015 : 0.25); const by = this.roof ? 0.06 : this.stage || this.s > this.line.J ? 0.3 : 0.12; set(on('sea', 'sea', { vol: by, lp: 900 }), by);
    if (this.music == null) this.music = 1; const m = on('radio', 'waltz', { vol: 0.12, lp: 2600 }); set(m, 0.14 * this.music); const w = Math.floor(this.t / WIPE.T); if (w !== this.swish) { this.swish = w; A.play('wiper', { vol: 0.13, rand: 0.05 }); } void dt;
  }
  silence(sec = 0.6) { for (const v of Object.values(this.h ?? {})) v?.stop?.(sec); this.h = {}; }
  // he gets out himself: he turns to his door, pushes it open and stands up beside the car, in the same forecourt it has driven into
  leave(dt) {
    const G = this.G, P = G.player, A = G.audio, S = this.S, a = this.at.yaw, was = this.off ?? -1, u = (this.off = was < 0 ? 0 : was + dt), now = (t) => was < t && u >= t; this.over = false; this.car.updateMatrixWorld(true);
    if (now(0)) { P.setSeat({ pos: this.car.localToWorld(V(-0.4, 1.2, -0.6)), yaw: Math.atan2(Math.cos(a), -Math.sin(a)), yawRange: 0.28, pitchRange: 0.4 }, { sec: 1.35, first: 'side', nod: 0.05 }); P.pitch = -0.12; P.headTilt = 0; A.play?.('cloth', { vol: 0.35 }); this.silence2 = false; }
    // while he looks at the door the others stop sitting and stand where the next scene wants them
    for (const [i, id] of ['thomas', 'elliot', 'sara'].entries()) if (now(1.1 + i * 0.22)) { const r = this.riders[id], p = CAR[id]; S.cast.all.delete(id); S.cast.held.delete(id); r.dispose(); S.cast.take(id).put(p.x, p.y, p.z, p.yaw); }
    if (now(1.0)) this.work = { label: '', sec: 1, t: 0, door: this.door }; if (now(1.5)) { A.play?.('latch', { vol: 0.6 }); A.play?.('metal_hit', { vol: 0.1, lp: 1800 }); } if (now(1.62)) { const h = this.h ?? {}; h.rain?.fade?.(0.1, 0.8); for (const k of ['car', 'tyres', 'radio']) h[k]?.fade?.(0, 0.6); } this.door.rotation.y = 1.2 * smooth(1.55, 2.4, u) + 0.03 * Math.sin(Math.max(0, u - 2.4) * 9) * Math.exp(-Math.max(0, u - 2.4) * 5);
    if (now(2.25)) { const p = this.car.localToWorld(V(-1.72, 0, -0.5)); P.pos.set(p.x, 0, p.z); P.vel.set(0, 0, 0); const y = P.yaw; P.stance.set(P.eyeStand); P.setSeat(null, { sec: 1.9, first: 'out', nod: 0.1 }); P.yaw = y; P.pitch = 0; } if (now(2.6)) { this.work = null; A.play?.('cloth', { vol: 0.35 }); }
    if (u > 3.62) this.done = true;
  }
  // how it is drawn. True: there is nothing left to do for the game
  draw(R, time) {
    if (!this.scene) return false; const c = this.G.player.camera; R.shade = Math.max(this.black, this.dim); if (!this.own) { beam.value.set(0.9, 46, 1.5); const L = (R.lampAt ??= { p: V(), d: V() }); L.p.set(0, 0.72, 2.35).applyMatrix4(this.car.matrixWorld); L.d.copy(lampsAhead.d.value); return false; } const k = this.cam; k.fov = c.fov; k.aspect = c.aspect; k.position.copy(c.getWorldPosition(_w)); k.quaternion.copy(c.getWorldQuaternion(_q)); k.updateProjectionMatrix(); k.updateMatrixWorld(); this.road.near(k.position); R.render(this.scene, k, null, 'road'); void time; return true;
  }
  dispose(stay = false) { overcast.value = 0; carried.hk.value = 0; this.silence(0.3); this.car.removeFromParent(); this.drops?.removeFromParent(); this.blinds?.removeFromParent(); this.scene?.traverse((o) => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); this.car.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) o.geometry.dispose(); }); this.blinds?.geometry.dispose(); if (this.G.renderer) { this.G.renderer.shade = 0; this.G.renderer.lampAt = null; } if (!stay) this.G.player.setSeat(null); this.G.player.headTilt = 0; }
}
const vistaClock = (R) => { R.mat.uniforms.time.value = R.t; };
export { WHEEL };
