// Nothing may start, stop or turn round from one picture to the next: the doors and drawers, the people, the Guest and the Listener, bone by
// bone, at 60 pictures a second. (The player himself: unit.test.mjs. How it all measures: motion.mjs, jolts.mjs, gait.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Weight, Soft } from '../../src/engine/motion.js';
import { Crawler } from '../../src/creatures/crawler.js';
import { GUEST, SPEED } from '../../src/creatures/guest.js';
import { POSES } from '../../src/creatures/guestposes.js';
import { Listener, SHAPES } from '../../src/creatures/listener.js';
import { Loop } from '../../src/creatures/loop.js';
import { Actor } from '../../src/companion/actor.js';
import { LAB } from '../../src/world/lab.js';
import { skeleton, lab } from './crawl.mjs';
import { Watch } from './jolts.mjs';

const dt = 1 / 60, V = (x, y, z) => new THREE.Vector3(x, y, z), { L, surface } = lab(), LIMBS = ['AL2', 'AR2', 'LL2', 'LR2', 'AL4', 'AR4', 'LL4', 'LR4'];
const most = (W, names) => Math.max(...names.map((n) => { const r = W.r[W.n.indexOf(n)]; let m = 0; for (let i = 1; i < r.length; i++) m = Math.max(m, r[i].angleTo(r[i - 1]) * 57.3); return m; }));
test('what a hand moves is set going, runs and is slowed down, at any number of pictures a second', () => {
  for (const fps of [30, 60, 144]) { const w = new Weight(0); let t = 0, was = 0, top = 0, jump = 0; while (w.x < 1 && t < 3) { w.to(1, 1 / fps, 0.9); const v = w.x; top = Math.max(top, (v - was) * fps); jump = Math.max(jump, Math.abs(w.w - (w.old ?? 0)) / fps * 60 / 60); w.old = w.w; was = v; t += 1 / fps; } assert.ok(t > 0.6 && t < 1.3, `${fps} pictures: ${t.toFixed(2)} s`); assert.ok(top < 2.4, 'never faster than ' + top.toFixed(2)); }
  const s = new Soft(0, 0.3); let over = 0; for (let i = 0; i < 200; i++) over = Math.max(over, s.to(1, dt)); assert.ok(over <= 1 + 1e-6 && over > 0.999);
});
test('the Guest from shape to shape: no bone jumps', () => {
  const c = new Crawler(skeleton('guest'), GUEST, surface), W = new Watch(c, ['head', 'n2', 's1', 's8', 's14', ...LIMBS]), o = { p: V(1, LAB.y, 7), yaw: 0, H: LAB.h }, l = ['stand', 'raise', 'mouth', 'fours', 'ceiling', 'grab', 'stand']; c.see = V(1, LAB.y + 1.65, 11); c.take(POSES.stand(o), 0); let n = 0; for (let t = 0; t < l.length * 2.4; t += dt) { const k = Math.floor(t / 2.4); if (k !== n) c.take(POSES[l[(n = k)]](o), 1.3); c.update(dt); W.look(l[n]); } assert.ok(W.done('shapes') <= 1); assert.ok(most(W, ['head', 's8']) < 14);
});
test('the Guest on its way: hands never turn over in one picture, the head never snaps round', () => {
  for (const [sp, T, hand, head] of [['watch', 40, 45, 16], ['follow', 30, 55, 18], ['danger', 16, 72, 24]]) { const c = new Crawler(skeleton('guest'), GUEST, surface), W = new Watch(c, ['head', 's8', ...LIMBS]), loop = new Loop(c, L); loop.speed = SPEED[sp]; loop.start(); for (let t = 0; t < T; t += dt) { loop.update(dt); c.update(dt); W.look(loop.where()); } const h = most(W, LIMBS.slice(4)), k = most(W, ['head']); console.log(`${sp}: a hand turns at most ${h.toFixed(0)}° in a picture, the head ${k.toFixed(0)}°`); assert.ok(h < hand, sp + ' hand ' + h); assert.ok(k < head, sp + ' head ' + k); }
});
test('the Listener from shape to shape: no bone jumps', () => {
  const B = Object.create(Listener.prototype); B.wind = 0; B.rate = 0.23; B.root = skeleton('listener'); B.surface = surface; B.made(); const c = B.c, W = new Watch(c, ['head', 's1', 's4', 's7', ...LIMBS]), p = V(1, LAB.y, 8); let n = 0; c.take(SHAPES.listen({ p, yaw: 0 }), 0); for (let t = 0; t < 14; t += dt) { const k = Math.floor(t / 2.2); if (k !== n) { n = k; c.take(SHAPES[['listen', 'sit', 'coil'][k % 3]]({ p, yaw: k * 0.4 }), 0.8); } c.update(dt); W.look(k); } assert.equal(W.done('listener'), 0);
});
test('somebody who turns round and goes: slow at first, slow at the end, on the spot where he was sent', () => {
  const H = { lifts: {}, layout: { cellAt: () => null }, built: new Map(), seen: new Set() }, cast = { G: { hotel: H, player: { pos: { x: 50, y: 0, z: 0 } }, world: { groundAt: () => 0, surfaceAt: () => 'carpet' } }, S: {}, canSee: () => true }, a = new Actor(cast, 'sara', {}), no = () => {}; a.P = { group: new THREE.Group(), update: no, write: no, hold: no, drop: no, rig: { ik: {}, walk: no, advance: no, shuffle: no, pose: no, blink: no, head: {}, eye: { yaw: 0, pitch: 0 } } }; a.put(0, 0, 0, 0); a.turn({ x: Math.sin(Math.PI * 0.9), z: Math.cos(Math.PI * 0.9) }); let was = a.yaw, v = 0, jerk = 0, top = 0, t = 0; while (a.turnTo !== null && t < 4) { a.update(dt); const w = (a.yaw - was) / dt; jerk = Math.max(jerk, Math.abs(w - v)); top = Math.max(top, Math.abs(w)); v = w; was = a.yaw; t += dt; } assert.ok(Math.abs(Math.atan2(Math.sin(a.yaw - Math.PI * 0.9), Math.cos(a.yaw - Math.PI * 0.9))) < 0.05, 'turned to ' + a.yaw); assert.ok(jerk < top * 0.25, `${jerk.toFixed(2)} of ${top.toFixed(2)}`);
  a.path = [{ x: 0, y: 0, z: 2 }, { x: 2, y: 0, z: 2 }]; a.pace = 1.35; a.end = null; let p = [a.at.x.x, a.at.z.x], sp = 0, hard = 0; for (let i = 0; i < 60 * 8; i++) { a.update(dt); const q = [a.at.x.x, a.at.z.x], s = Math.hypot(q[0] - p[0], q[1] - p[1]) / dt; hard = Math.max(hard, Math.abs(s - sp)); sp = s; p = q; } assert.ok(Math.hypot(a.pos.x - 2, a.pos.z - 2) < 0.12, `${a.pos.x} ${a.pos.z}`); assert.ok(hard < 0.35, 'a step of speed of ' + hard.toFixed(2)); assert.ok(sp < 0.01);
});
