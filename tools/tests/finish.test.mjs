// Phase 5: the slow decay, the things on the walls, the reflecting surfaces.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stageOf, ageOf, deadLamps, gone, decay } from '../../src/world/decay.js';
import { DRESS, SIZE, STANDS } from '../../src/data/dress.js';
import { MORE } from '../../src/world/rooms/more.js';
import { ratio } from '../../src/world/atlas.js';
import { pieces } from './names.mjs';

const { rooms } = JSON.parse(readFileSync(new URL('../../src/data/rooms.json', import.meta.url), 'utf8')), ids = new Set(rooms.map((r) => r.id));
test('decay follows the story and never runs backwards', () => {
  const S = [[], ['lower'], ['lower', 'main'], ['main', 'seven'], ['main', 'seven', 'tunnel']].map((f) => stageOf(new Set(f))); assert.deepEqual(S, [0, 0, 1, 2, 3]); for (let i = 1; i < 4; i++) assert.ok(ageOf(i) > ageOf(i - 1));
});
test('at the beginning the front desk is spotless, and no room is ever without a lamp', () => {
  const full = rooms.filter((r) => r.lamps?.length); for (const s of [0, 1, 2, 3]) { decay.stage = s; for (const r of full) { const d = deadLamps(r); assert.ok((d.size ?? d.length) < r.lamps.length, `${r.id} is dark at stage ${s}`); } } decay.stage = 0; assert.equal(gone(rooms.find((r) => r.id === 'f1/lobby')), 0);
});
test('every room named for dressing exists, and so does every thing and print', () => {
  for (const id of Object.keys(MORE)) assert.ok(ids.has(id), id);
  for (const [re, list] of DRESS) { assert.ok([...ids].some((id) => re.test(id)), String(re)); for (const it of list) { const [n, o = {}] = Array.isArray(it) ? it : [it]; assert.ok(SIZE[n] || STANDS[n], n); assert.ok(pieces().has(n), n + ' has no drawing'); if (o.p) assert.ok(ratio(o.p) > 0, o.p); } }
});
