// "Nobody gets lost for more than two minutes on floors 1 to 4" (G2, phase 2). A guest who has never been here looks for a room:
// walks, never runs, knows only what lay in view so far (a corridor is seen to its next bend), reads the numbers on that stretch,
// tries doors without a number, and picks the next way by nearness, mood and, when looking for a number, by where the numbers come closer. Lost = the time beyond the direct walk.
// What this cannot test: a real person's eyes, and the plan in Daniel's hands, which makes it easier.
import test from 'node:test';
import assert from 'node:assert/strict';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { game } from './headless.mjs';
import { Mesher } from '../../src/world/mesher.js';
Mesher.draw = false; // hundreds of hotels are built here, and nobody looks at them
import { Bot } from '../bot.js';
import { rng } from '../../src/world/mesher.js';
import { runs } from '../../src/map/runs.js';

export function search(area, want, seed) {
  const G = game(area, seed), B = new Bot(G, { run: false }), H = G.hotel, r = rng('lost' + seed + want), lift = (w) => w.kind !== 'link' || w.to.area !== area;
  if (area === 'f1') B.go('f1/lifthall'); const line = runs(H.layout, area), known = new Set(), see = (c) => { known.add(c); for (const q of line) if (q.cells.includes(c)) for (const k of q.cells) known.add(k); }; let t0 = B.time;
  const numbered = H.layout.rooms.get(want).number, doorOn = (c) => numbered && c.ways.find((l) => l.kind === 'door' && (l.A === c ? l.B : l.A)?.room.id === want);
  const D = new Bot(game(area, seed), { run: false }); if (area === 'f1') D.go('f1/lifthall'); const d0 = D.time, stay = (w) => w.kind !== 'link' || w.to.area !== area; if (numbered) { D.go((c) => c.ways.some((l) => l.kind === 'door' && (l.A === c ? l.B : l.A)?.room.id === want) && c.room.corridor, '', stay); const c = D.H.locate(), l = c.ways.find((q) => q.kind === 'door' && (q.A === c ? q.B : q.A)?.room.id === want); D.walk(() => D.spot(l, c, 0.9)); } else D.go(want, '', stay); t0 += D.time - d0; // what the direct walk takes
  for (let k = 0; k < 80; k++) {
    const here = H.locate(); see(here); if (here.room.id === want) return { t: B.time - t0 };
    const goal = [...known].find(doorOn); if (goal) { B.go((c) => c === goal, '', (w) => lift(w) || !known.has(w.to)); B.walk(() => B.spot(doorOn(goal), goal, 0.9)); return { t: B.time - t0 }; } // the right number is on this stretch
    const front = [...known].flatMap((c) => B.ways(c)).filter((w) => !lift(w) && !known.has(w.to) && !w.to.room.number); if (!front.length) throw new Error(`${want} was never found, last at ${B.here()}`);
    const N = Number(H.layout.rooms.get(want).number), near = (c) => { const n = c.ways.map((l) => Number((l.A === c ? l.B : l.A)?.room.number)).filter(Boolean); return N && n.length ? Math.min(...n.map((q) => Math.abs(q - N))) : null; }; // how close the numbers on this stretch are
    const cost = (w) => { const q = B.spot(w.L, w.from, 0.5), d = Math.hypot(q.x - B.p.x, q.z - B.p.z); return (d + (w.L.kind === 'door' ? 4 : 0) + 2) * (0.5 + r()) * (near(w.from) == null ? 1 : 0.6 + Math.min(near(w.from), 16) / 10); }; // an open way is more inviting than a shut door
    const w = front.map((f) => [cost(f), f]).sort((a, b) => a[0] - b[0])[0][1]; B.go((c) => c === w.from, '', (q) => lift(q) || !known.has(q.to)); B.through(w);
  } throw new Error(`${want}: gave up`);
}
const FLOORS = ['f1', 'f2', 'f3', 'f4'], MOODS = [1, 2, 3, 4, 5, 6];
const roomsOf = (a) => [...game(a).hotel.layout.areas.get(a).rooms].filter((r) => (r.kind === 'room' || r.kind === 'closed') && !r.id.endsWith('/lifthall') && !r.corridor && !/bath/.test(r.id)).map((r) => r.id);
if (!isMainThread) { const { a, mood } = workerData, out = []; for (const id of roomsOf(a)) { try { const q = search(a, id, mood); out.push({ id, mood, t: q.t }); } catch (e) { out.push({ id, mood, t: 1e9, e: e.message }); } } parentPort.postMessage(out); }
else { // every floor and mood is on its own, so several run side by side
  const jobs = ['f3', 'f4', 'f1', 'f2'].flatMap((a) => MOODS.map((mood) => ({ a, mood }))), got = Object.fromEntries(FLOORS.map((a) => [a, []])), side = Math.max(2, Math.min(6, Math.floor(availableParallelism() / 2)));
  const done = Promise.all(Array.from({ length: side }, async () => { while (jobs.length) { const j = jobs.shift(); got[j.a].push(...await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: j }).on('message', ok).on('error', no))); } }));
  for (const a of FLOORS) test(`floor ${a.slice(1)}: a guest who has never been here is never lost for more than two minutes`, async () => { await done; const all = got[a].map((q) => q.t).sort((x, y) => x - y);
    if (process.env.SHOW) console.log(`${a}: ${all.length / MOODS.length} rooms, ${MOODS.length} searches each, half within ${all[all.length >> 1].toFixed(0)} s, slowest ${all.at(-1).toFixed(0)} s`); assert.ok(all.length >= 50); assert.deepEqual(got[a].filter((q) => q.t > 120).map((q) => `${q.id} ${q.e ?? q.t.toFixed(0) + ' s'} (mood ${q.mood})`), []); });
}
