// More fear (the owner's wish, 25 Dec 2026): it is gone when he looks, the faster rush, wounds that show, rooms without light. Without a picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Pilot } from './pilot.mjs';
import { DREAD, vanish } from '../../src/creatures/dread.js';
import { consequence, wake, BEDS } from '../../src/creatures/danger.js';
import { Stay } from '../../src/creatures/places.js';
import { NIGHT } from '../../src/world/light.js';
import { unlit, decay } from '../../src/world/decay.js';
import { MIND, CHASE } from '../../src/data/tuning.js';

const world = (id = 'f3/317', seed = 3, scene = '4.1') => { const w = new Pilot(scene, seed), X = w.D.director, M = X.mind; M.think = () => {}; X.others.think = () => {}; M.noises.update = () => {}; const c = w.H.layout.rooms.get(id).cells[0]; w.H.place({ x: (c.x0 + c.x1) / 2, y: c.y, z: (c.z0 + c.z1) / 2, yaw: 0 }); w.run(1.5); return { w, X, M, B: w.D.body, P: w.P }; };
const before = (q, d = 5) => { const { M, P } = q, f = P.forward; M.out = new Stay({ x: P.pos.x + f.x * d, y: P.pos.y + 2, z: P.pos.z + f.z * d }); };
const play = (q, id, gen, sec = 60) => { const { w, M } = q; M.start(id, gen, { state: 2, hold: true }); let t = 0; for (; t < sec && M.act; t += w.dt) w.step(); return t; };
const whole = ({ M, B, P }, k) => { assert.ok(!M.act, `${k}: it comes to an end`); assert.equal(NIGHT.ghost ?? null, null, `${k}: no shadow is left`); assert.ok(!P.moveLocked, `${k}: he can walk`); assert.ok(!M.out, `${k}: nobody is left standing`); assert.ok(!M.bare, k); assert.equal(B.fail, 1, `${k}: his flashlight works again`); };

test('looked at, it comes or it is gone; never gone three times running', () => {
  const q = world(), { M } = q, l = []; for (let i = 0; i < 60; i++) { before(q); M.act = null; M.start('hang', (function* () { yield 9; })(), {}); M.snap(); l.push(M.act.id); M.act.gen.return(); M.act = null; M.out = null; }
  const gone = l.filter((k) => k === 'исчез').length; assert.ok(gone >= 10 && gone <= 34, `${gone} of 60`); assert.ok(l.every((k) => k === 'исчез' || k === 'бросок')); assert.ok(!/(исчез,){3}/.test(l.join(',') + ','), 'three times running');
});
test('gone: each of its ends leaves him whole and free', () => { for (const [i, v] of [0.1, 0.5, 0.7, 0.95].entries()) { const q = world('f3/ring', 4 + i), { M } = q, r = M.roll; before(q); M.roll = (a, b) => (a === 0 && b === 1 ? v : r.call(M, a, b)); play(q, 'исчез', vanish(M), 30); whole(q, 'end ' + i); assert.equal(q.B.wound, 0); assert.ok(M.log.some((l) => /исчез/.test(l.what))); } });
test('the rush is fast: ten metres in about a second, and there is still a moment to look away', () => { const C = MIND.rush; assert.ok(C.speed >= 15 && C.gain >= 60); assert.ok(C.speed / C.gain + 10 / C.speed < 1); assert.ok(C.still > 0 && C.still <= 0.35); assert.ok(CHASE.quick > 6); });
test('whatever takes hold of him leaves its mark, and the drawing hears of it', () => {
  const seen = new Set(); for (let i = 0; i < 9; i++) { const q = world('f3/ring', 20 + i), { M, B } = q; assert.ok(!B.hit); consequence(M, ['wound', 'lost', 'elsewhere'][i % 3]); assert.ok(B.hit && B.marks[B.hit.part] >= 1, 'a part is marked'); assert.equal(B.wound, 1); seen.add(B.hit.part); } assert.ok(seen.size >= 3, [...seen].join());
  const { B } = world(); B.scratch('head'); assert.equal(B.wound, 1); assert.equal(B.hit.part, 'head'); const n = B.hit.n; B.scratch('legL'); assert.equal(B.wound, 1); assert.ok(B.hit.n > n); assert.equal(B.marks.legL, 1); for (let i = 0; i < 40; i++) B.scratch('legL'); assert.equal(B.marks.legL, 2, 'scratches never break a bone'); B.marks = {}; B.hurt(1, 'torso'); assert.equal(B.marks.torso, 1); B.marks = { torso: 1, legR: 2 }; const was = B.wound; assert.equal(was, 2);
});
test('carried off, he never wakes behind a locked door, and a save keeps it open', () => { for (const id of BEDS) { const q = world('f3/ring', 5), { w, M } = q; if (w.D.taken.has('keys-desk')) w.D.taken.delete('keys-desk'); wake(M, id); w.run(4); const R = w.H.layout.rooms.get(id), out = R.cells.flatMap((c) => c.ways).find((l) => l.kind === 'door' && (l.A.room === R ? l.B : l.A)?.room.corridor); assert.equal(w.D.lock(out), null, id); const s = JSON.parse(JSON.stringify(w.D.snapshot())); w.D.said.clear(); w.D.restore(s); assert.equal(w.D.lock(out), null, id + ' after loading'); } });
test('under the bed: it takes his leg, he falls, and he gets up again', () => {
  let n = 0; for (const id of ['f3/317', 'f4/404', 'f4/427']) { const q = world(id, 7), { w, M, B, P } = q, bed = w.H.layout.rooms.get(id).things.pieces.find((p) => /^(bed|bunk)$/.test(p.name)); if (!bed) continue; const b = bed.cols[0]; let ok = false; for (const [x, z] of [[b.minX - 0.5, (b.minZ + b.maxZ) / 2], [b.maxX + 0.5, (b.minZ + b.maxZ) / 2], [(b.minX + b.maxX) / 2, b.maxZ + 0.5], [(b.minX + b.maxX) / 2, b.minZ - 0.5]]) { P.pos.x = x; P.pos.z = z; w.run(0.1); if (DREAD.under.ok(M)) { ok = true; break; } } if (!ok) continue; n++; play(q, 'under', DREAD.under.go(M), 20); w.run(4); whole(q, 'under'); assert.equal(B.wound, 1); assert.ok(/^leg/.test(B.hit.part)); assert.ok(!w.D.faint.lies, 'he stands'); } assert.ok(n >= 1);
});
test('the power fails for half a minute, and comes back', () => { const q = world('f3/ring', 9), { M, w } = q; assert.ok(DREAD.blackout.ok(M)); const t = play(q, 'blackout', DREAD.blackout.go(M), 70); assert.ok(t > 15 && t < 60, `${t.toFixed(0)} s`); whole(q, 'blackout'); assert.ok(!DREAD.blackout.ok(M), 'not again at once'); w.run(4); for (const R of w.H.layout.areas.get('f3').rooms) if (R.light) assert.ok(!(R.light.black > 0), R.id); });
test('feet at the door and a shadow without a body: they end, also when he walks away', () => { for (const k of ['feet', 'shade']) for (const seed of [1, 2, 3]) { const q = world('f4/427', seed), { M, w } = q; const c = w.H.layout.rooms.get('f3/ring').cells[0]; let t = 0; M.start(k, DREAD[k].go(M), {}); for (; t < 40 && M.act; t += w.dt) { if (seed === 3 && t > 3 && t < 3.03) w.H.place({ x: (c.x0 + c.x1) / 2, y: c.y, z: (c.z0 + c.z1) / 2, yaw: 0 }); w.step(); } whole(q, k); } });
test('some rooms lie in the dark, more of them every chapter; never a safe one, a corridor or a room of the script', () => {
  const { w } = world(), n = []; for (const s of [0, 1, 2, 3]) { decay.force = s; let k = 0; for (const R of w.H.layout.rooms.values()) { const u = unlit(R); if (u) { k++; assert.ok(!R.safe && !R.corridor && !R.scenes?.length, R.id); assert.ok(!/^(f0|f1|f8|f9|f11|out)\//.test(R.id), R.id); } } n.push(k); } decay.force = null; assert.ok(n[0] >= 8 && n[3] > n[0] && n.every((k, i) => !i || k >= n[i - 1]), n.join());
});
