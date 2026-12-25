// Noise brings it and quiet keeps it away; the ceiling shows where it goes; and the moment with the lamps (the owner, 25 Dec 2026).
//   node --test tools/tests/heard.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Wanderer } from './wanderer.mjs';
import { heard } from '../../src/creatures/heard.js';
import { across } from '../../src/creatures/above.js';
import { DREAD } from '../../src/creatures/dread.js';
import { trueSign } from '../../src/creatures/signs.js';
import { DIN, HEED } from '../../src/data/tuning.js';

const at = (x, z, yaw = 0, seed = 5) => { const w = new Wanderer('3.1', seed, { nerve: 'calm' }); w.run(0.5); w.S.runs.length = 0; const y = w.H.layout.areas.get('f3').cells[0].y; w.H.place({ x, y, z, yaw }); w.run(2.5); w.P.yaw = yaw; w.P.pitch = 0; const M = w.M; w.X.met = w.X.sceneAt = w.X.last = -1e6; w.X.others.think = () => {}; M.think = () => {}; M.act = null; M.settle(w.P.pos, 'f3'); return w; };
const run = (w, id, gen, sec, each) => { const M = w.M; w.X.talk = false; M.start(id, gen, { state: 2, hold: true }); const A = M.act; for (let t = 0; t < sec && M.act === A; t += w.dt) { w.tick(); each?.(t, A); } return A; };

test('everything he opens, shuts, takes and switches is heard, and the bigger the thing the louder', () => {
  const w = at(-16.5, 8.5), N = w.D.noise, loud = (f) => { w.run(3); f(); return N.now(); }; const a = ['document', 'switch', 'drawer', 'wardrobe', 'washing machine'].map((k) => loud(() => N.thing(k))); assert.deepEqual([...a].sort((x, y) => x - y), a); assert.equal(new Set(a).size, 5); assert.ok(a[0] > 0);
  assert.equal(loud(() => {}), 0); const d = w.X.doors().find((q) => q.L.kind === 'door' && !q.shut); assert.ok(loud(() => w.D.door(d)) >= N.R.door); const R = w.H.cell.room.things.devices.find((q) => q.kind === 'drawer'); if (R) assert.ok(loud(() => w.D.touch(R)) > 5);
  assert.ok(loud(() => { N.make(8); N.make(8); }) > 11, 'two at once are louder than one'); assert.ok(DIN.high < N.R.run && DIN.high > N.R.runCarpet, 'running on tile turns it red, on carpet not yet');
});
test('its clocks run when he is loud and drag when he is quiet', () => {
  const gone = (din) => { const w = at(-16.5, 8.5), M = w.M; M.first = false; M.state = 1; M.huntAt = M.t; for (const k of ['sign', 'see', 'meet', 'fright']) M.due[k] = M.t + 100; const t0 = M.t; for (let i = 0; i < 300; i++) { w.D.noise.din = din; w.tick(); } return 100 - (M.due.meet - M.t) - 0 * t0; }; const q = gone(0), m = gone(0.25), l = gone(0.95); assert.ok(q < m && m < l, [q, m, l].join(' ')); assert.ok(l > 3 * m);
});
test('loud: it comes nearer, soon there is a sign; and after some seconds of din it comes for him', () => {
  const w = at(-4, -2), M = w.M; M.first = false; M.due = { sign: M.t + 90, see: M.t + 900, meet: M.t + 900, fright: M.t + 900, jump: M.t + 900, roam: M.t + 900 }; M.away(300); let t = 0; for (; t < 3; t += w.dt) { w.D.noise.din = 0.75; w.tick(); } assert.ok(M.until - M.t < 4, 'it is no longer away'); assert.ok(M.due.sign - M.t < 8, 'a sign soon'); w.X.met = w.X.last = -1e6; w.X.talk = false; for (; t < 14 && M.act?.id !== 'шум'; t += w.dt) { w.D.noise.din = 1; w.tick(); } assert.equal(M.act?.id, 'шум'); assert.ok(t > HEED.hunt - 0.5);
});
test('it stops above him and listens: who stands still is not found', () => {
  const w = at(-4, -2, -Math.PI / 2), M = w.M, A = run(w, 'шум', heard(M), 30); assert.ok(A.result); const l = M.log.find((q) => q.what === 'услышало'); assert.equal(l.out, 'ушло'); assert.equal(M.out, null); assert.equal(w.D.body.wound, 0);
});
test('it is over him and he keeps quiet: after a while it goes somewhere else; if he makes noise, it does not', () => {
  const under = (din) => { const w = at(-4, -2, -Math.PI / 2), M = w.M; M.moving = null; M.settle(w.P.pos, 'f3'); M.first = false; M.state = 1; M.huntAt = M.t; M.calledAt = M.t; M.due = { sign: M.t + 900, see: M.t + 900, meet: M.t + 900, fright: M.t + 900, jump: M.t + 900, roam: 0 }; let t = 0, went = null; for (; t < 40; t += w.dt) { w.D.noise.din = din; w.tick(); if (went == null && M.used['ушёл']) went = t; } return { w, M, went }; };
  const { w, M, went } = under(0); assert.ok(went >= HEED.patience[0] - 1 && went <= HEED.patience[1] + 2, 'after ' + went); assert.equal(M.state, 0); assert.ok(M.until - M.t > 60, 'for minutes'); assert.ok(M.flat(M.p) > HEED.over, 'it is ' + M.flat(M.p).toFixed(1) + ' m off'); assert.equal(M.used['ушёл'], 1); assert.ok(M.log.some((q) => q.what === 'ушло само')); assert.equal(w.D.body.wound, 0);
  assert.equal(under(0.3).went, null, 'he is not quiet'); const l = under(0); for (let i = 0; i < 90 / l.w.dt && l.M.t < l.M.until; i++) { l.w.D.noise.din = 1; l.w.tick(); } assert.ok(l.M.until - l.M.t < 1, 'noise brings it back');
});
test('who makes a noise under it is found, and a shut door or a still moment can still save him', () => {
  const w = at(-4, -2, -Math.PI / 2), M = w.M; run(w, 'шум', heard(M), 40, () => w.D.noise.make(6)); const l = M.log.find((q) => q.what === 'услышало'); assert.equal(l.out, 'нашло'); assert.ok(M.log.some((q) => q.what === 'бросок на взгляд' && q.why === 'шум')); assert.equal(M.out, null); assert.equal(w.P.moveLocked, false);
});
test('a ceiling shows it: hands press one after the other, dust falls, and it ends where it went', () => {
  const w = at(-4, -2, -Math.PI / 2), M = w.M, c = w.X.cell, a = { x: -2.8, z: -2, cell: w.H.layout.cellAt(-2, c.y + 0.2, -2, ['f3']) }, b = { x: 2.5, z: -2, cell: c }; const small = across(M, a, b); M.small.push(small); let most = 0, dust = 0; for (let t = 0; t < 12 && M.small.includes(small); t += w.dt) { w.tick(); most = Math.max(most, ...M.above.feet.map((f) => f.k)); dust = Math.max(dust, M.small.length); } assert.ok(!M.small.includes(small)); assert.ok(M.above.steps > 8, 'steps ' + M.above.steps); assert.ok(most > 0.9 && dust > 1); assert.ok(M.flat(M.p, b) < 9); w.run(4); M.state = 0; w.run(4); assert.equal(M.above.at, null, 'and nothing stays bent');
  M.state = 1; let n = 0; for (let i = 0; i < 24; i++) { M.above.dispose(); M.settle(w.P.pos, 'f3'); M.lastSign = null; if (trueSign(M) === 'cross') n++; M.small.length = 0; } assert.ok(n >= 3, n + ' of 24 signs cross the ceiling');
});
test('dark, there, dark, gone: seen from under it while he walks, the lamps are on again, nothing is lost', () => {
  const w = at(-3.5, -2, -Math.PI / 2), M = w.M; w.key('KeyW', true); w.run(0.6); assert.ok(DREAD.sight.ok(M)); let there = 0, up = 0; const A = run(w, 'sight', DREAD.sight.go(M), 14, () => { const h = M.head(); if (h) { there += w.dt; up = Math.max(up, h.y - w.P.pos.y); } }); w.stop(); assert.ok(A.result); assert.ok(there > 0.3 && there < 1.2, 'seconds ' + there); assert.ok(up > 1.5, 'under the ceiling'); assert.equal(M.out, null); assert.equal(M.bare, false); assert.equal(w.D.body.fail, 1); assert.equal(w.D.body.wound, 0); assert.equal(w.P.moveLocked, false);
});
test('after any scare there is peace, and a room that had one has no second for five minutes', () => {
  const w = at(-16.5, 8.5), M = w.M; M.settle(w.P.pos, 'f3'); M.first = false; M.state = 1; delete M.think; M.inRoom = 'f3/324'; assert.ok(M.rested && !M.spent); M.shock(); assert.ok(!M.rested && M.spent); let n = 0; const s = M.scare.bind(M); M.scare = (...a) => { n++; return s(...a); };
  for (let t = 0; t < 250; t += 1) { M.due.fright = M.due.see = M.due.meet = M.due.jump = 0; w.D.noise.din = 0; w.tick(); M.t += 1; w.X.t += 1; } assert.equal(n, 0, 'not in this room'); assert.ok(M.rested); assert.notEqual(M.act?.id, '2'); M.t += 120; assert.ok(!M.spent, 'after five minutes it may again'); const q = JSON.parse(JSON.stringify(M.snapshot())); assert.ok(q.shocks['f3/324'] > 0);
});
test('the seventh floor: the spare keys of the desk do not fit and he is told so; the key 713 does, also after loading', async () => {
  const { game } = await import('./headless.mjs'), G = game('f1', 1, { free: false }), D = G.me, l = G.hotel.lifts.P, s = l.stops.find((q) => q.n === 7), said = []; D.say = (t) => said.push(t); for (const k of ['lower', 'main']) D.facts.add(k); D.taken.add('keys-desk'); assert.equal(D.lift(l, s), false); assert.match(said.at(-1), /не подходят/); assert.ok(D.goals().some((g) => g.id === 'other' && !g.done) && !D.goals().some((g) => g.id === 'desk')); assert.ok(!D.lies('keys-seven'));
  D.fact('seven'); assert.ok(D.lies('keys-seven'), 'now it is on the front desk'); assert.ok(D.goals().some((g) => g.id === 'desk' && !g.done)); D.taken.add('keys-seven'); D.restore(JSON.parse(JSON.stringify(D.snapshot()))); assert.equal(D.stop('P', 'f7'), null); assert.ok(D.lift(l, s)); assert.equal(l.target ?? l.queue ?? l.at, s);
});
