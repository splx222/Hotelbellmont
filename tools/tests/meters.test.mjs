// The two small drawings in the corner (ui/hud.js) say what is true: where he is hurt and how badly, and how far he is heard.
//   node --test tools/tests/meters.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { game } from './headless.mjs';

const step = (G, sec, dt = 1 / 30) => { for (let t = 0; t < sec; t += dt) { G.step(dt); G.input.endFrame(); } };
const worst = (B) => Math.max(0, ...Object.values(B.marks));
test('a wound has its place: yellow, then red, and white again after dressings', () => {
  const G = game('f5'), B = G.me.body; step(G, 0.5); assert.deepEqual(B.marks, {});
  B.hurt(1, 'armL'); assert.deepEqual(B.marks, { armL: 1 }); B.hurt(1, 'legR'); assert.deepEqual(B.marks, { armL: 1, legR: 1 }, 'each part has a state of its own'); B.hurt(1, 'legR'); assert.deepEqual(B.marks, { armL: 1, legR: 2 }); assert.equal(B.worst, 'legR');
  B.wound = 1; step(G, 0.1); assert.deepEqual(B.marks, { armL: 1, legR: 1 }); B.wound = 0; step(G, 0.1); assert.deepEqual(B.marks, {});
});
test('whatever sets the wound, the worst part is as bad as the wound; a save keeps it', () => {
  const G = game('f5'), B = G.me.body; for (const w of [2, 1, 3, 1, 0, 1, 2, 3]) { B.wound = w; step(G, 0.1); assert.equal(worst(B), w); }
  const s = JSON.parse(JSON.stringify(B.snapshot())), was = { ...B.marks }; B.wound = 0; step(G, 0.1); B.restore(s); assert.deepEqual(B.marks, was); delete s.marks; s.wound = 3; B.restore(s); assert.equal(worst(B), 3, 'a save from before the parts');
});
test('each part hampers him in its own way, and more with every state; the painkiller takes one off', () => {
  const G = game('f5'), B = G.me.body, pace = () => B.pace; step(G, 0.5); const free = pace(); let was = [free, B.slow]; for (const w of [1, 2, 3]) { B.marks = { legL: w }; assert.ok(B.pace < was[0], 'legs ' + w); assert.equal(B.slow, 1); was[0] = B.pace; B.marks = { armR: w }; assert.equal(B.pace, free); assert.ok(B.slow > was[1], 'arms ' + w); was[1] = B.slow; B.marks = { head: w }; B.haze = 0; step(G, 0.1); const h = B.haze; assert.ok(h > 0); B.marks = { torso: w }; B.haze = 0; step(G, 0.1); assert.equal(B.haze, 0); assert.equal(B.pace, free); }
  let more = 0; for (let i = 0; i < 300; i++) { B.marks = { torso: 2 }; B.hurt(1, 'legL'); if (B.marks.legL === 2) more++; } assert.ok(more > 170 && more < 250, more + ' of 300 blows cost one state more'); B.marks = { torso: 3 }; B.hurt(1, 'armL'); assert.equal(B.marks.armL, 2);
  B.marks = { legL: 2 }; const p = B.pace; G.me.taken.add('painkiller-1'); assert.ok(B.pill()); assert.ok(B.pace > p); assert.equal(B.marks.legL, 2, 'it is still there');
});
test('where it comes is chance, and nobody stays broken in two places', () => {
  const G = game('f5'), B = G.me.body, D = G.me; step(G, 0.5); const n = {}; for (let i = 0; i < 600; i++) { B.marks = {}; B.hurt(1); for (const k in B.marks) n[k] = (n[k] ?? 0) + 1; } assert.equal(Object.keys(n).length, 6); for (const k in n) assert.ok(n[k] > 60 && n[k] < 150, k + ' ' + n[k]);
  B.marks = { legL: 3 }; const f = D.falls; B.hurt(1, 'legL'); assert.equal(D.falls, f + 1); assert.ok(B.wound <= 1); B.marks = { legL: 3, armL: 2 }; B.hurt(1, 'armL'); assert.equal(D.falls, f + 2); assert.ok(B.wound <= 1);
});
test('the meter: silence, a crouched step, a step, a run, each louder than the one before', () => {
  const G = game('f5'), N = G.me.noise; step(G, 1); assert.equal(N.now(), 0); const heard = []; for (const r of [N.R.crouch, N.R.carpet, N.R.tile, N.R.run]) { step(G, 1); N.make(r); heard.push(N.now()); } assert.deepEqual([...heard].sort((a, b) => a - b), heard); assert.ok(heard[0] > 0 && new Set(heard).size === 4); step(G, 1); assert.equal(N.now(), 0);
});
