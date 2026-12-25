// Measures the map, for people: node tools/measure.mjs   Straight runs of every corridor with the doors on each side.
import data from '../src/data/rooms.json' with { type: 'json' };
import { fromData } from '../src/world/layout.js';
import { runs } from '../src/map/runs.js';
const L = fromData(data);
for (const f of data.floors) { if (f.n === 0) continue; for (const r of runs(L, f.area)) if (r.len > 9) console.log(`${f.area}  ${r.id.padEnd(16)} ${r.axis}  ${r.len.toFixed(1).padStart(5)} m long, ${r.wide.toFixed(1)} wide, doors ${r.a}+${r.b}${r.len > 12 && r.a > 1 && r.b > 1 ? '   <- a tube with doors on both sides' : ''}${r.facing.length ? '   opposite: ' + r.facing.join(', ') : ''}`); }
