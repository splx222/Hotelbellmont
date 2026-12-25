// The "Done when" list of phase 1, one test per point. Run together with the other test files, each in its own process.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import data from '../../src/data/rooms.json' with { type: 'json' };
import { fromData, H2 } from '../../src/world/layout.js';
import { buildRoom, Solids } from '../../src/world/build.js';
import { DROP } from '../../src/world/ceilings.js';
import { Mesher, rng } from '../../src/world/mesher.js';
import { Routes } from '../../src/world/routes.js';
import { FloorZero, pieceData, roomRect } from '../../src/world/floorzero.js';

const rooms = data.rooms, by = (f) => rooms.filter((r) => r.area === f && r.kind !== 'shaft' && r.kind !== 'well');
test('rooms.json is what the floor files say', () => { execFileSync(process.execPath, [fileURLToPath(new URL('../build-rooms.mjs', import.meta.url)), '--check']); });

test('all 86 numbers exist, once each, with a door that shows them; 713 and 714 are extra', () => {
  const want = []; const run = (a, b) => { for (let i = a; i <= b; i++) want.push(String(i)); }; run(201, 208); run(301, 332); run(401, 432); run(701, 712); run(715, 716); assert.equal(want.length, 86);
  const got = rooms.filter((r) => r.number && r.area !== 'f0'); assert.deepEqual(got.filter((r) => !r.extra).map((r) => String(r.number)).sort(), want); assert.deepEqual(got.filter((r) => r.extra).map((r) => String(r.number)).sort(), ['713', '714']);
  for (const r of got) { assert.equal(r.area, 'f' + String(r.number)[0]); assert.equal(data.links.filter((l) => l.kind === 'door' && String(l.n) === String(r.number) && l.b.split('#')[0] === r.id).length, 1, 'door of ' + r.number); }
  const odd = data.links.filter((l) => l.odd); assert.equal(odd.length, 1); assert.equal(odd[0].area, 'f3'); assert.equal(odd[0].n, '713');
  const n318 = data.links.find((l) => l.n === '318' || l.n === 318), n319 = data.links.find((l) => String(l.n) === '319'); assert.ok(odd[0].lo > Math.min(n318.lo, n319.lo) && odd[0].hi < Math.max(n318.hi, n319.hi), '713 stands between 318 and 319');
});

test('every room of the brief is there and has a purpose', () => {
  const need = { f1: 'hall lobby counter lifthall reading office switchboard cloakroom admin1 admin2 admin3 toilets A S', f2: 'dining bar kitchen cold pantry dish D staff wing 203 206', f3: 'ring 302 306 311 317 324 linen housekeeping end', f4: 'north south 404 408 412 418 421 427 linen lounge', f5: 'waiting ward treatment xray dispensary doctor records isolation bathroom', f6: 'foyer auditorium projection billiard music dance cloakroom toilets', f7: 'corridor 701 705 711 713 714 garden service linen', f8: 'changing1 changing2 showers pool baths sauna children observation pump towels', f9: 'lifthall switch records rest store bunks monitor generator fan workshop boiler b12door b12 archive B12 B', f10: 'manager recording dining laundry uniforms dorm1 standing defences long photographs linenend tunneldoor', f11: 'tunnels camp grips cavity O', out: 'causeway forecourt' };
  for (const [f, list] of Object.entries(need)) for (const id of list.split(' ')) assert.ok(rooms.some((r) => r.id === `${f}/${id}`), `${f}/${id}`); for (const r of rooms) assert.ok(r.purpose.length > 10, r.id);
  for (const n of ['302', '306', '311', '317', '324', '404', '408', '412', '418', '421', '427', '203', '206', '701', '705', '711', '713', '714']) assert.equal(rooms.find((r) => String(r.number) === n).kind, 'room', n + ' can be entered');
  assert.equal(data.zero.modules.length, 6); assert.equal(data.zero.rooms.filter((r) => /^z/.test(r.id)).length, 12); assert.ok(data.zero.rooms.some((r) => r.id === '418') && data.zero.rooms.some((r) => r.id === '713'));
  const pump = rooms.find((r) => r.id === 'f8/pump').cells[0].r, obs = rooms.find((r) => r.id === 'f8/observation').cells[0].r; assert.equal(pump[1], obs[3], 'the observation room is next to the pump station'); const b12 = data.links.find((l) => l.welded && l.area === 'f9'), door = data.links.find((l) => l.n === 'B-12'); assert.ok(b12.lo - door.hi > 0 || b12.lo > 14, 'the welded door is at the end of B-12');
});

test('lifts and stairs stop where the brief says', () => {
  const stops = Object.fromEntries(data.lifts.map((l) => [l.id, l.stops.map((s) => s.n).sort((a, b) => a - b).join()])); assert.equal(stops.P, '1,2,3,4,5,6,7,8,9'); assert.equal(stops.S, '1,2,5,9,10'); assert.equal(stops.O, '0,1,3,11');
  const has = (k) => rooms.filter((r) => r.id.endsWith('/' + k) && r.kind !== 'room').map((r) => r.area.slice(1)).join(); assert.equal(has('A'), '1,2,3,4,5,6'); assert.equal(has('B'), '8,9,10'); assert.equal(has('D'), '2,3,4,5,6,7'); assert.equal(has('B12'), '9,10,11');
  const hatch = (k) => data.links.filter((l) => l.kind === 'hatch' && l.b.endsWith(`/${k}#0`)).map((l) => l.area.slice(1)).join(); assert.equal(hatch('D'), '2,3,4,5,6,7'); assert.equal(hatch('L'), '3,4,7,8,9,10');
});

test('heights: lobby 4.2, corridors 2.5, rooms 2.6, technical 2.1 to 2.3, pool 5.5, cavity over 30', () => {
  const h = (id) => rooms.find((r) => r.id === id).cells[0].h; assert.equal(h('f1/lobby'), 4.2); for (const id of ['f3/ring', 'f4/north', 'f4/south']) assert.equal(h(id), 2.5); assert.equal(h('f4/408'), 2.6); assert.equal(h('f8/pool'), 5.5); assert.ok(h('f11/cavity') > 30); assert.equal(h('f7/corridor'), 2.8); for (const id of ['f9/corridor', 'f9/b12', 'f10/long']) assert.ok(h(id) >= 2.1 && h(id) <= 2.3, id);
  for (const l of data.links.filter((q) => q.kind === 'door' || q.kind === 'dummy')) { assert.ok(Math.abs(l.y1 - l.y0 - l.leaf - 0.3) < 0.002, l.id + ' has its 25 cm gap'); assert.ok(l.leaf >= 1.7, l.id + ' is high enough to walk through'); }
});

// all faces of the hotel and of every kind of piece of Floor Zero
function faces(R) { const M = new Mesher(); M.rects = []; buildRoom(R, M, new Solids()); return M.rects.map((q) => [...q, R.id]); }
function overlaps(list) { // faces in one plane, looking the same way, on top of each other: they would flicker
  const planes = new Map(), bad = []; for (const q of list) { const k = `${q[0]}${q[2]}${Math.round(q[1] * 500)}`; (planes.get(k) ?? planes.set(k, []).get(k)).push(q); }
  for (const [k, a] of planes) { const n = +k.slice(k[1] === '-' ? 3 : 2), c = planes.get(k.slice(0, k[1] === '-' ? 3 : 2) + (n + 1)) ?? []; a.sort((p, q) => p[3] - q[3]); const pair = (p, q) => { const u = Math.min(p[4], q[4]) - Math.max(p[3], q[3]), v = Math.min(p[6], q[6]) - Math.max(p[5], q[5]); if (u > 0.004 && v > 0.004 && u * v > 2e-4) bad.push(`${p[8]} ${p[7]} / ${q[8]} ${q[7]}: ${p[0]} = ${p[1].toFixed(3)}, ${u.toFixed(2)} x ${v.toFixed(2)} m at ${Math.max(p[3], q[3]).toFixed(2)}, ${Math.max(p[5], q[5]).toFixed(2)}`); }; for (let i = 0; i < a.length; i++) { for (let j = i + 1; j < a.length && a[j][3] < a[i][4]; j++) pair(a[i], a[j]); for (const q of c) pair(a[i], q); } } return bad;
}
test('no two walls, floors or ceilings lie in one plane', () => { const L = fromData(data), bad = overlaps([...L.rooms.values()].flatMap(faces)); assert.equal(bad.length, 0, `${bad.length}:\n` + bad.slice(0, 25).join('\n')); });

const zeroLayout = (seed, walk) => { const Z = new FloorZero(data.zero), L = fromData(data), r = rng('t' + seed); const put = (p) => { const d = pieceData(data.zero, p); L.add(p.area, data.zero.floor.y, d.rooms, d.links); L.connect(p.area); }; Z.start(r); let i = 0; for (const s of [0, ...walk]) { i = Math.max(0, i + s); const all = Z.pieces.map((p) => p.area); void all; const a = Z.around(Z.pieces[Math.min(i, Z.pieces.length - 1)].area, r); i = Z.pieces.findIndex((p) => p.area === (a.at ?? Z.pieces[Math.min(i, Z.pieces.length - 1)].area)); } Z.pieces.forEach(put); Z.pieces.forEach((p, k) => { const s = L.links.get(p.area + ':s'), n = Z.pieces[k + 1] && L.links.get(Z.pieces[k + 1].area + ':n'); if (n) { s.B = n.A; n.B = s.A; } }); return { Z, L }; };
test('Floor Zero: pieces fit in every order, nothing overlaps, nothing flickers', () => {
  const seen = new Set(), pairs = new Set(); let filled = 0, slots = 0; for (let seed = 0; seed < 60; seed++) { const { Z, L } = zeroLayout(seed, []); const cells = Z.pieces.flatMap((p) => L.areas.get(p.area).cells); for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) { const a = cells[i], b = cells[j]; assert.ok(!(a.x0 < b.x1 - 1e-3 && a.x1 > b.x0 + 1e-3 && a.z0 < b.z1 - 1e-3 && a.z1 > b.z0 + 1e-3), `seed ${seed}: ${a.id} (${a.room.name}) in ${b.id} (${b.room.name})`); } Z.pieces.forEach((p, k) => { seen.add(p.type); if (k) pairs.add(Z.pieces[k - 1].type + p.type); p.rooms.forEach((q) => seen.add(q.id)); if (p.type !== 'hall') { slots += 2; filled += p.rooms.length; } }); if (seed < 12) { const bad = overlaps(Z.pieces.flatMap((p) => L.areas.get(p.area).rooms.flatMap(faces))); assert.equal(bad.length, 0, bad.slice(0, 10).join('\n')); } }
  assert.equal([...seen].filter((s) => /^m/.test(s)).length, 6); assert.ok(filled / slots > 0.9, `${filled} of ${slots} rooms fit`); void roomRect;
});

test('every ceiling has a road for the Guest, and all roads are one net', () => {
  const L = fromData(data), areas = data.floors.map((f) => f.area).filter((a) => a !== 'out' && a !== 'f0'), R = new Routes(L, areas); const start = R.of.get(L.rooms.get('f4/north').cells[0]).ceil[0], got = R.from(start); const cut = [];
  for (const a of areas) for (const r of L.areas.get(a).rooms) if (r.kind !== 'shaft') for (const c of r.cells) { const k = R.of.get(c); const own = r.kind === 'room' || r.kind === 'closed' ? k.ceil : k.well; if (!own.length || !own.every((n) => got.has(n))) cut.push(c.id); }
  assert.deepEqual(cut, []); assert.ok(R.nodes.length < 40000, R.nodes.length + ' nodes'); const { Z, L: LZ } = zeroLayout(3, []); const Q = new Routes(LZ, Z.pieces.map((p) => p.area)), g = Q.from(Q.nodes[0]); for (const p of Z.pieces) for (const c of LZ.areas.get(p.area).cells) assert.ok(Q.of.get(c).ceil.length && Q.of.get(c).ceil.every((n) => g.has(n)), c.id);
});

test('no ceiling is a flat lid, and none hangs into the way of the head', () => {
  for (const r of rooms) { if (r.kind === 'room') { assert.ok(r.ceil in DROP || r.ceil === 'sky', `${r.id}: ${r.ceil}`); const c = r.cells[0]; if (r.ceil !== 'sky') assert.ok(c.h - DROP[r.ceil] > 1.72, `${r.id}: only ${(c.h - DROP[r.ceil]).toFixed(2)} m under the ceiling`); } }
  for (const R of fromData(data).rooms.values()) if (R.kind === 'room' && R.area !== 'out' && R.area !== 'f11') for (const q of faces(R)) if (q[0] === 'y' && q[2] < 0 && q[7] === 'lamp' && !(R.id === 'f6/auditorium' && q[1] < R.cells[0].y)) assert.ok(q[1] - R.cells[0].y > 1.85, `${R.id}: a lamp only ${(q[1] - R.cells[0].y).toFixed(2)} m up`);
  const g = rooms.filter((r) => r.corridor && r.ceil === 'tiles' && /^f[34]$/.test(r.area)); for (const r of g) { const len = r.cells.reduce((s, c) => s + Math.max(c.r[2] - c.r[0], c.r[3] - c.r[1]), 0); if (len > 8) assert.ok(r.vents?.length >= Math.floor(len / 14), `${r.id}: ${r.vents?.length} vents on ${len} m`); }
});
void H2; void by;

test('the map is frozen: rooms.json has the fingerprint that docs/decisions.md names', async () => {
  const { createHash } = await import('node:crypto'), fs = await import('node:fs'), read = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const now = createHash('sha256').update(read('src/data/rooms.json')).digest('hex').slice(0, 16), noted = read('docs/decisions.md').match(/Fingerprint of `rooms\.json`: `(\w+)`/)?.[1]; assert.equal(now, noted, `the map has changed: write down why in docs/decisions.md, then set the fingerprint to ${now}`);
});
