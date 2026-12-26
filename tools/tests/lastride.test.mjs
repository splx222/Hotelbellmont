import test from 'node:test';
import assert from 'node:assert/strict';
import { game } from './headless.mjs';
import { Saves } from '../../src/systems/saves.js';

// ---------------- the last ride (7.1, 7.1a): the owner pressed 1 as he got in, and stood behind shut doors for ever (25 Dec 2026) ----------------
{ const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; }, dt = 1 / 30, O = (G) => G.hotel.lifts.O;
  const start = () => { const G = game('7.1', 1, { free: false, story: true }), l = O(G); G.hotel.place({ x: l.x, y: l.y, z: l.z, yaw: 0 }); return G; };
  const ride = (G, press, max = 170) => { const l = O(G); let t = 0, third = false; const todo = press.map((q) => [...q]); while (t < max && !(G.hotel.area === 'f1' && l.open > 0.95 && !l.firm)) { while (todo.length && t >= todo[0][0]) { const to = todo.shift()[1]; G.me.lift(l, l.stops.find((s) => s.area === to)); } G.step(dt); t += dt; third ||= l.at.area === 'f3' && l.open > 0.95; } return { t, third, out: G.hotel.area === 'f1' && l.open > 0.95 && !l.firm }; };
  const reopen = (G) => { const s = new Saves(store()); G.saves = s; assert.ok(G.save(1), 'saved'); const N = game(G.state.scene, G.state.seed, { free: false, story: true }); N.audio.start = async () => {}; N.ui = { ...N.ui, show() {} }; N.input.lock = () => {}; N.input.enterFullscreen = () => {}; N.saves = s; assert.ok(N.load(1), 'opened'); return N; };
  test('the last ride: whatever button he presses and whenever, it stops on the third floor and lets him out on the first', () => { for (const p of [[], [[0.1, 'f1']], [[0.5, 'f1'], [40, 'f1'], [80, 'f1']], [[0.5, 'f3']], [[1.5, 'f11'], [2, 'f0']], [[20, 'f0'], [95, 'f1'], [110, 'f0']]]) { const r = ride(start(), p); assert.ok(r.out, 'shut in after ' + JSON.stringify(p)); assert.ok(r.third, 'no third floor after ' + JSON.stringify(p)); assert.ok(r.t < 150, r.t.toFixed(0) + ' s'); } });
  test('a save from the lift that stood shut on the first floor goes on, and so does one from any moment of the ride', () => {
    { const G = start(), l = O(G); for (let t = 0; t < 5; t += dt) G.step(dt); l.target = l.stops.find((s) => s.area === 'f1'); for (let t = 0; t < 200 && l.state !== 'settle'; t += dt) { l.crawl = 3; G.step(dt); } assert.equal(l.y, 0); for (let t = 0; t < 20; t += dt) G.step(dt); assert.equal(l.open, 0, 'this is how it stood'); assert.ok(ride(reopen(G), [[0.5, 'f1']]).out, 'the save of the fault'); }
    for (const s of [3, 40, 85, 110]) { const G = start(); for (let t = 0; t < s; t += dt) G.step(dt); assert.ok(ride(reopen(G), [[0.5, 'f1']]).out, 'saved after ' + s + ' s'); } });
}
