// node tools/rooms-list.mjs [f3 …]: every open room with its cells (inner size), height and where its doors stand. For whoever furnishes.
import data from '../src/data/rooms.json' with { type: 'json' };
import { fromData } from '../src/world/layout.js';
const L = fromData(data), want = process.argv.slice(2), n = (v) => +v.toFixed(2);
for (const f of data.floors) { if (want.length && !want.includes(f.area)) continue; const A = L.areas.get(f.area); if (!A) continue; for (const R of A.rooms) { if (R.kind !== 'room') continue;
  console.log(`${R.id} «${R.name}»${R.corridor ? ' corridor' : ''} ${R.ceil}${R.props ? ' props' + R.props.length : ''}`); for (const c of R.cells) console.log(`   ${n(c.x0)},${n(c.z0)} – ${n(c.x1)},${n(c.z1)}${c.y - f.y ? ' y' + n(c.y - f.y) : ''} h${n(c.h)}  ${c.ways.map((l) => { const o = l.A === c ? l.B : l.A; const e = Object.entries(c.holes).find(([, h]) => h.includes(l))?.[0]; return `${l.kind[0]}${e}@${n(l.at)}${l.hi - l.lo > 1.3 ? '(' + n(l.lo) + '-' + n(l.hi) + ')' : ''}→${o?.room.id.split('/')[1] ?? '-'}`; }).join(' ')}`); } }
