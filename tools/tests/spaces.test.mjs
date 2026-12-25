// The second "Done when" list (G2, phase 2): corridors that bend, and the space of every scene measured against its notes in
// part E. Sight lines are real rays through the walls of the game, at eye height. SHOW=1 prints the measures.
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../../src/data/rooms.json' with { type: 'json' };
import { fromData } from '../../src/world/layout.js';
import { runs } from '../../src/map/runs.js';
import { game } from './headless.mjs';
import { Bot } from '../bot.js';

const L = fromData(data), Y = Object.fromEntries(data.floors.map((f) => [f.area, f.y])), cache = new Map(), G = (a) => cache.get(a) ?? cache.set(a, game(a)).get(a), say = (...t) => process.env.SHOW && console.log(...t);
const see = (a, p, q, h = 1.6, k = h) => !G(a).world.rayBlocked({ x: p[0], y: Y[a] + h, z: p[1] }, { x: q[0], y: Y[a] + k, z: q[1] }), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const room = (id) => L.rooms.get(id), door = (a, b) => [...L.links.values()].find((l) => l.kind === 'door' && [l.A?.room.id, l.B?.room.id].includes(a) && [l.A?.room.id, l.B?.room.id].includes(b));
const line = (id, a, p, q, min, h, k) => { assert.ok(see(a, p, q, h, k), `${id}: something stands between ${p} and ${q}`); const d = far(p, q); say(`${id}: ${d.toFixed(1)} m in view`); assert.ok(d >= min, `${id}: only ${d.toFixed(1)} m`); };

test('no corridor is a straight tube with doors on both sides', () => {
  for (const f of data.floors) { if (!f.n || f.n === 'out') continue; for (const r of runs(L, f.area)) { assert.deepEqual(r.facing, [], `${r.id}: doors right opposite each other`); if (r.a > 1 && r.b > 1) assert.ok(r.len <= 17, `${r.id}: ${r.len.toFixed(1)} m straight with doors on both sides`); assert.ok(r.len < 30, `${r.id}: ${r.len.toFixed(1)} m`); } }
});
test('0.3 and 7.3: the desk is seen from the entrance, can be lost from view, and the lobby is long', () => {
  line('0.3 entrance to desk', 'f1', [14, 14.4], [5.2, 8], 9); assert.ok(!see('f1', [6, -6], [3.2, 7]) || !see('f1', [31, 6.4], [3.2, 7]), 'the desk can be out of view'); assert.ok(!see('f1', [31, 6.4], [3.2, 7])); line('7.3 desk to the far end', 'f1', [6, 8], [25, 8], 18); assert.equal(room('f1/lobby').cells[0].h, 4.2);
});
test('1.7: the bunk corridor shows a figure 14 m away that can vanish round a corner, off the direct way', () => {
  line('1.7', 'f9', [-29.1, -5.2], [-29.1, 9.6], 14); assert.ok(!see('f9', [-29.1, -5.2], [-26, 10.3]), 'it can vanish round the corner'); const B = new Bot(game('f9')); for (const g of ['f9/b12', 'f9/rest', 'f9/switch', 'f9/records', 'f9/generator', 'f9/monitor']) assert.ok(!B.path((c) => c.room.id === g).some((w) => w.to.room.id === 'f9/bunks'), g);
});
test('2.4: the end of the residential corridor: a figure far off in the shadow, with a door to vanish behind', () => { line('2.4', 'f3', [25, 6.8], [25, 21.4], 13); assert.ok([...L.links.values()].some((l) => (l.kind === 'door' || l.kind === 'dummy') && [l.A?.room.id, l.B?.room.id].includes('f3/end')), 'a door there'); });
test('3.3: B-12 is 22 m long, narrow, low, with two niches', () => { const c = room('f9/b12').cells; line('3.3', 'f9', [14.9, -6.7], [14.9, 14.6], 21); assert.equal(c.length, 3); assert.ok(c[0].x1 - c[0].x0 < 1.81 && c[0].h <= 2.1); for (const n of c.slice(1)) { const p = [(n.x0 + n.x1) / 2, (n.z0 + n.z1) / 2]; assert.ok(!see('f9', [14.9, -6.7], [p[0] + Math.sign(p[0] - 14.9) * 0.25, p[1]]), 'a niche hides'); } });
test('4.2: the opposite edge of the pool is in view and the hall is high', () => { line('4.2 across the water', 'f8', [3, 10.4], [3, 24], 12); assert.equal(room('f8/pool').cells[0].h, 5.5); const low = room('f8/pool').cells.filter((c) => c.lo < Y.f8 - 0.3 && c.lo > Y.f8 - 0.6 || c.y < Y.f8 - 0.3 && c.y > Y.f8 - 0.6); assert.ok(low.length >= 2, 'half of the deck lies lower, for water at the knee'); });
test('5.3a: thirty people fit, with 80 cm to walk through', () => { const c = room('f10/standing').cells[0], w = c.x1 - c.x0 - 0.2, d = c.z1 - c.z0 - 0.2, rows = Math.floor((d - 0.8) / 0.95), cols = Math.floor(w / 0.75); say(`5.3a: ${w.toFixed(1)} x ${d.toFixed(1)} m, ${rows * cols} places`); assert.ok(rows * cols >= 30, `${rows} x ${cols}`); });
test('5.4: the man at the end of the long service corridor', () => line('5.4', 'f10', [-11.6, 13.1], [7.2, 13.1], 18));
test('5.5: the Guest hangs within reach in the photograph room', () => { const c = room('f10/photographs').cells[0]; assert.ok(c.h <= 2.7 && c.x1 - c.x0 > 5); });
test('6.3 and 6.7: Floor Zero never shows more than one bend, and 140 m of chase fit', () => {
  const len = (m) => { let d = 0, p = [0, 0]; for (const c of m.cells.slice(1)) { const r = c.r ?? c, k = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]; d += Math.abs(k[0] - p[0]) + Math.abs(k[1] - p[1]); p = k; } return d + Math.abs(m.exit[0] - p[0]) + Math.abs(m.exit[1] - p[1]); }, all = data.zero.modules.map(len).sort((a, b) => a - b), n = Math.ceil(140 / all[0]); say(`6.7: pieces of ${all.map((v) => v.toFixed(0)).join(', ')} m; ${n} of them are always 140 m or more`); assert.ok(n <= 9);
});
test('E-UP, EV-6 and E10.2: straight stretches of 12 and 15 m, and 6 m to the door of 412', () => {
  for (const a of ['f2', 'f3', 'f4', 'f9']) assert.ok(runs(L, a).some((r) => r.len >= 12), a + ' has a stretch of 12 m'); for (const a of ['f3', 'f4', 'f9', 'f10']) assert.ok(runs(L, a).some((r) => r.len >= 15), a + ' has a stretch of 15 m');
  const l = door('f4/north', 'f4/412') , c = room('f4/412').cells[1], p = [(c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2]; const d = Math.abs(p[0] - l.at) + Math.abs(p[1] - l.fixed); say(`E10.2: ${d.toFixed(1)} m from the bed to the door`); assert.ok(d < 7 && d > 3);
});
test('safe places are dead ends: nobody has to walk through them', () => { for (const id of ['f1/reading', 'f9/rest', 'f5/doctor']) { const r = room(id); assert.ok(r?.safe, id); const out = new Set(r.cells.flatMap((c) => c.ways).filter((l) => l.kind !== 'window').map((l) => (l.A.room === r ? l.B : l.A)?.room).filter((q) => q && q !== r)); assert.equal(out.size, 1, `${id}: ${out.size} ways out`); } });
// 90 s of running; floor 11 lies 65 m down and may take a little longer
test('every ring of the hotel has a short way back to reception', () => {
  const far = []; for (const [ring, from] of [[1, 'f9/rest'], [2, 'f2/bar'], [2, 'f3/311'], [2, 'f4/418'], [3, 'f9/archive'], [4, 'f5/doctor'], [4, 'f6/auditorium'], [4, 'f8/children'], [5, 'f7/713'], [6, 'f10/photographs'], [7, 'f11/tunnels']]) { const a = from.split('/')[0], B = new Bot(game(a)); B.go(from); const t = B.time; B.go('f1/lobby'); const s = B.time - t; say(`ring ${ring}, ${from}: ${s.toFixed(0)} s to reception, running`); if (s > (ring === 7 ? 110 : 90)) far.push(`${from} ${s.toFixed(0)} s`); } assert.deepEqual(far, []);
});
