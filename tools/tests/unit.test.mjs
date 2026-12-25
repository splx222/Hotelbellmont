import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Player } from '../../src/engine/player.js';
import { Collision } from '../../src/world/collision.js';
import { Saves, decode, VERSION } from '../../src/systems/saves.js';
import { trace, room, GOLDEN } from './movement.mjs';

test('movement equals The Third Voice, frame by frame', () => {
  const want = JSON.parse(fs.readFileSync(GOLDEN, 'utf8')), got = trace(Player, room(Collision));
  assert.equal(got.frames.length, want.frames.length); assert.deepEqual(got.steps, want.steps);
  // where he is, how fast, how loud: exactly the same. 3 to 10 are the head (height, sway, tilt, view angle): that is softer here on purpose
  got.frames.forEach((f, i) => f.forEach((v, k) => (k > 2 && k < 11 && k !== 8) || assert.ok(Math.abs(v - want.frames[i][k]) < 2e-6, `frame ${i}, value ${k}: ${v}, was ${want.frames[i][k]}`)));
  const sp = want.frames.map((f) => f[2]); assert.ok(Math.max(...sp) > 3.8, 'the script really runs'); assert.ok(want.frames.some((f) => f[3] < 1.06), 'and really crouches');
});

// a player in an empty world, one key held for a while; f looks at him after every picture
const alone = (sec, rest, f, { fps = 60, key = ['KeyW'], ground = () => 0 } = {}) => { let held = key; const G = { time: 0, fear: 0, ui: {}, input: { sens: 0, locked: true, take: () => [0, 0], down: (k) => held.includes(k), pressed: () => false }, world: { resolve() {}, groundAt: ground, surfaceAt: () => 'concrete' }, audio: { step() { G.landed = true; } } }, p = new Player(G); for (let i = 0; i < (sec + rest) * fps; i++) { if (i >= sec * fps) held = []; G.landed = false; G.time += 1 / fps; p.update(1 / fps); f(p, G, i / fps); } return p; };
test('the view sways with the steps and is still soon after a stop, however long the walk was', () => {
  for (const s of [3, 60, 301]) { let most = 0, rest = 0; alone(s, 2, (p, G, t) => { const o = Math.abs(p.camera.position.y - p.pos.y - p.eye); if (t < s) most = Math.max(most, o); if (t > s + 0.8) rest = Math.max(rest, o); }); assert.ok(most > 0.018 && most < 0.032, `sway ${most}`); assert.ok(rest < 0.004, `after ${s} s of walking the view still moves by ${rest}`); }
});
test('the head is at its lowest when a foot is heard to land', () => { let n = 0, off = 0; alone(8, 0, (p, G, t) => { if (t > 2 && G.landed) { n++; const q = p.phase - Math.round(p.phase); off = Math.max(off, Math.abs(q)); } }); assert.ok(n > 6); assert.ok(off < 0.06, `${off} of a step apart`); });
test('the view moves the same at 30, 60 and 144 pictures a second', () => { const h = [30, 60, 144].map((fps) => { const l = []; alone(1.6, 1, (p, G, t) => { if (Math.abs(t * 5 - Math.round(t * 5)) < 1e-6) l.push(p.camera.position.y - p.pos.y); }, { fps: fps === 144 ? 150 : fps }); return l; }); h[0].forEach((v, i) => { assert.ok(Math.abs(v - h[1][i]) < 0.012, `30/60 at ${i / 5} s: ${v} ${h[1][i]}`); assert.ok(Math.abs(h[2][i] - h[1][i]) < 0.008, `144/60 at ${i / 5} s`); }); });
test('stairs lift the eyes evenly, not step by step', () => { let last = null, v0 = null, jerk = 0; alone(3, 0, (p, G, t) => { const y = p.camera.position.y, v = last === null ? 0 : (y - last) * 60; if (v0 !== null && t > 0.2) jerk = Math.max(jerk, Math.abs(v - v0)); last = y; v0 = v; }, { ground: (x, z) => Math.max(0, Math.floor(-z / 0.28)) * 0.17 }); assert.ok(jerk < 0.8, `the speed of the eyes changes by ${jerk} m/s in one picture`); });

const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m }; };
const good = { scene: 'test', seed: 5, playtime: 61.5, player: { x: 1, y: 0, z: -2, yaw: 0.4, pitch: -0.1, crouch: true } };

test('three slots are separate, and a save comes back whole', () => {
  const s = new Saves(store()); assert.equal(s.latest(), null);
  assert.ok(s.write(2, good)); const r = s.read(2);
  assert.equal(r.state, 'ok'); assert.equal(r.data.version, VERSION); assert.deepEqual(r.data.player, good.player); assert.equal(r.data.playtime, 61.5);
  assert.deepEqual(s.list().map((x) => x.state), ['empty', 'empty', 'ok', 'empty'] /* slot 0 is the game's own */); assert.equal(s.latest().slot, 2);
  assert.throws(() => s.write(4, good));
});
test('a full or missing storage is reported, never thrown', () => {
  assert.equal(new Saves({ getItem: () => null, setItem: () => { throw new Error('quota'); } }).write(1, good), false);
  assert.equal(new Saves(null).read(1).state, 'empty');
});
test('damaged and newer saves are recognised', () => {
  const ok = { ...good, version: 1, savedAt: 1 };
  assert.equal(decode('{oops').state, 'damaged'); assert.equal(decode('null').state, 'damaged'); assert.equal(decode(JSON.stringify(good)).state, 'damaged');
  assert.equal(decode(JSON.stringify({ ...ok, player: { x: null } })).state, 'damaged');
  assert.equal(decode(JSON.stringify({ ...ok, version: 99 })).state, 'newer');
});
test('an old save is brought up step by step', () => {
  const old = JSON.stringify({ ...good, version: 1, savedAt: 1, seed: undefined, luck: 7 });
  const r = decode(old, 3, { 1: (d) => ({ ...d, seed: d.luck }), 2: (d) => ({ ...d, extra: true }) });
  assert.equal(r.state, 'ok'); assert.equal(r.data.version, 3); assert.equal(r.data.seed, 7); assert.equal(r.data.extra, true);
  assert.equal(decode(old, 3, { 1: (d) => d }).state, 'damaged'); // a missing step
});

test('a slow computer gets a lighter picture, a fast one keeps the best, and a step that does not help is taken back', async () => {
  const { Pace, STEPS } = await import('../../src/engine/pace.js'), run = (ms, sec = 60) => { const R = { lines: 720, pace: 0, gl: { getContext: () => ({ getExtension: () => null, getParameter: () => 'card' }) }, setPace(k) { this.pace = k; } }, P = new Pace(R); for (let t = 0; t < sec; ) { const d = ms(R.pace) / 1000; P.tick(d, true); t += d; } return [R.pace, P.wait > 0]; };
  assert.deepEqual(run(() => 16.7), [0, false]); assert.deepEqual(run((k) => [26, 21, 17, 15][k]), [2, false]); assert.deepEqual(run(() => 30), [0, true]); assert.equal(run((k) => 60 - 8 * k)[0], STEPS.length - 1);
  const R = { lines: 720, pace: 0, gl: { getContext: () => ({ getExtension: () => null, getParameter: () => 'card' }) }, setPace(k) { this.pace = k; } }, P = new Pace(R); for (let i = 0; i < 4000; i++) P.tick(0.04, false); assert.equal(R.pace, 0); // the pause says nothing
});
