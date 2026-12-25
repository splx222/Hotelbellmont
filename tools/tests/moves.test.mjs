// What his hands do to the hotel: chairs and boxes carried, heavy things pushed, both always come to stand again and are kept in the
// save; the ride down a shaft and the fall with its waking up end where they should (systems/moves.js, chute.js, faint.js).
//   node --test tools/tests/moves.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { game } from './headless.mjs';

const step = (G, sec, dt = 1 / 30) => { for (let t = 0; t < sec; t += dt) { G.step(dt); G.input.endFrame(); } };
const spotBy = (G, T, h) => { const b = G.me.hands.moves.span(h.p), y = T.R.cells[0].y, P = G.player; for (const [x, z] of [[(b[0] + b[1]) / 2, b[3] + 0.55], [(b[0] + b[1]) / 2, b[2] - 0.55], [b[1] + 0.55, (b[2] + b[3]) / 2], [b[0] - 0.55, (b[2] + b[3]) / 2]]) { const q = P.pos.clone().set(x, y, z); G.world.resolve(q, P.radius, 1.7); if (Math.hypot(q.x - x, q.z - z) < 0.02 && G.hotel.layout.cellAt(x, y + 0.1, z, [T.R.area])?.room === T.R) return { x, y, z, yaw: Math.atan2(x - (b[0] + b[1]) / 2, z - (b[2] + b[3]) / 2) }; } return null; };

test('whatever he carries or pushes can be set down again, and nothing is left without its place', () => {
  let n = 0, first = 0; const bad = [], kinds = new Set();
  for (const f of ['f1', 'f2', 'f3', 'f7', 'f10']) {
    const G = game(f), M = G.me.hands.moves; G.hotel.still = true; const rooms = [...G.hotel.built.get(f).A.rooms].filter((R) => R.things);
    for (const R of rooms) for (const h of M.list(R.things).filter((q) => q.what === 'carry' || q.what === 'push').slice(0, 3)) {
      const at = spotBy(G, R.things, h); if (!at) continue; G.hotel.place(at); step(G, 0.1); M.grab(R.things, h); if (!M.load) continue; n++; kinds.add(h.p.name); G.input.keys.add('KeyW'); step(G, 0.5); G.input.keys.clear(); if (M.load) G.player.yaw += 0.9; step(G, 0.4);
      if (M.load && !M.load.down) M.down(); step(G, 1); if (!M.load) first++; else { M.down(true); step(G, 1.2); } if (M.load) { bad.push(`${R.id} ${h.p.name} stays in his hands`); M.load = null; } if (h.p.cols.some((c) => !c.enabled)) bad.push(`${R.id} ${h.p.name} has no body any more`);
      const P = G.player, q = P.pos.clone(); G.world.resolve(q, P.radius, 1.7); if (Math.hypot(q.x - P.pos.x, q.z - P.pos.z) > 0.05) bad.push(`${R.id} ${h.p.name} stands in him by ${Math.hypot(q.x - P.pos.x, q.z - P.pos.z).toFixed(2)}`);
    }
  }
  console.log(`   ${n} things moved, ${kinds.size} kinds; ${first} set down at the first try`); assert.deepEqual(bad, []); assert.ok(n > 40, String(n)); assert.ok(first / n > 0.8, `${first} of ${n}`);
});

test('a moved chair stands where he left it after saving and loading', () => {
  const G = game('f2'), M = G.me.hands.moves; let done = null; for (const R of G.hotel.built.get('f2').A.rooms) { if (done || !R.things) continue; for (const h of M.list(R.things).filter((q) => q.what === 'carry')) { const at = spotBy(G, R.things, h); if (!at) continue; G.hotel.place(at); step(G, 0.1); M.grab(R.things, h); if (!M.load) continue; G.player.yaw += 0.5; step(G, 0.8); M.down(true); step(G, 1); const i = h.i, v = M.left[R.id]?.[i]; if (v?.length === 3 && Math.hypot(v[0], v[1]) > 0.1) { done = { R, i, v }; break; } } }
  assert.ok(done, 'nothing could be moved'); const s = JSON.parse(JSON.stringify({ me: G.me.snapshot(), world: G.hotel.snapshot(), player: G.player.snapshot() })); const G2 = game('f2'); G2.enter('f2', s); assert.deepEqual(G2.me.hands.moves.left[done.R.id][done.i], done.v); const T = G2.hotel.layout.rooms.get(done.R.id).things, a = done.R.things.pieces[done.i].cols[0], b = T.pieces[done.i].cols[0]; assert.ok(Math.abs(a.minX - b.minX) < 0.01 && Math.abs(a.minZ - b.minZ) < 0.01, 'its body stands elsewhere');
});

test('down a shaft and up again without a cut: he arrives, and his hands are free', () => {
  for (const [f, shaft] of [['f3', 'L'], ['f2', 'D'], ['f7', 'D'], ['f7', 'L']]) {
    const G = game(f), D = G.me, H = G.hotel; G.renderer = {}; for (const k of ['hoist', 'lower', 'main', 'seven', 'ten']) D.facts.add(k); let d = null; for (const R of H.built.get(f).A.rooms) d ??= R.things?.devices.find((q) => q.kind === 'hatch' && q.shaft === shaft); assert.ok(d, `${f} has no hatch ${shaft}`); const L = D.hands.stopOf(d), to = D.hands.stops(d).find(Boolean); assert.ok(to, `${f} ${shaft} leads nowhere`); const X = L.along === 'x', y = L.A.y ?? L.A.room.cells[0].y; H.place({ x: X ? L.at : L.fixed + L.dir * 0.8, y, z: X ? L.fixed + L.dir * 0.8 : L.at, yaw: 0 }); D.hands.travel(to, d); let t = 0; for (; D.hands.chute && t < 30; t += 1 / 30) step(G, 1 / 30);
    assert.ok(!D.hands.chute, `${f} ${shaft}: still on the way`); step(G, 0.2); assert.equal(H.cell?.room.id, to.A.room.id); assert.ok(!G.player.seat && !H.riding && t < 12, `${f} ${shaft}: ${t.toFixed(1)} s`); assert.ok(Math.abs(G.player.pos.y - (to.A.y ?? to.A.room.cells[0].y)) < 0.1);
  }
});

test('he falls, and gets up in the ward with open eyes; and after a blow he gets up where he lay', () => {
  const G = game('f3'), D = G.me, F = D.faint; G.renderer = {}; D.collapse(); assert.ok(D.swoon); let shut = 0, t = 0; for (; D.swoon && t < 30; t += 1 / 30) { step(G, 1 / 30); shut = Math.max(shut, F.lid); } assert.ok(shut > 0.99, 'his eyes never closed'); assert.ok(t < 14, `${t.toFixed(1)} s`); assert.equal(G.hotel.cell?.room.id, 'f5/ward'); assert.ok(!G.player.seat && F.lid === 0 && !D.swoon);
  const at = G.player.pos.clone(); F.down({ hard: true }); step(G, 1.5); F.rise(); for (t = 0; D.swoon && t < 15; t += 1 / 30) step(G, 1 / 30); assert.ok(!D.swoon && !G.player.seat); assert.ok(G.player.pos.distanceTo(at) < 0.05);
});
