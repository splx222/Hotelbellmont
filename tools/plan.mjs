// A room from above in letters, half a metre each:  node --no-warnings tools/plan.mjs f2/kitchen f5/waiting …
// # wall · D way or door · letters = what stands there · . = free floor
import { game } from './tests/headless.mjs';
import { Mesher } from '../src/world/mesher.js';
import { buildRoom, Solids } from '../src/world/build.js';
import { Furnished } from '../src/world/furnish.js';
import { palette } from '../src/world/palette.js';
import { specOf } from '../src/world/rooms/index.js';
import { edgeOf } from '../src/world/layout.js';

const G = await game('302'); for (const id of process.argv.slice(2)) {
  const R = G.hotel.layout.rooms.get(id), M = new Mesher(), S = new Solids(); M.pal = palette(R); buildRoom(R, M, S); const T = new Furnished(R, M, S, specOf(R), null, {}), s = 0.5, x0 = Math.min(...R.cells.map((c) => c.x0)), z0 = Math.min(...R.cells.map((c) => c.z0)), x1 = Math.max(...R.cells.map((c) => c.x1)), z1 = Math.max(...R.cells.map((c) => c.z1)), names = new Map(), out = [];
  for (let z = z0; z < z1; z += s) { let l = z.toFixed(1).padStart(6) + ' '; for (let x = x0; x < x1; x += s) { const X = x + s / 2, Z = z + s / 2, c = R.cells.find((q) => X > q.x0 && X < q.x1 && Z > q.z0 && Z < q.z1); let k = ' '; if (c) { k = '.'; for (const e of ['n', 's', 'w', 'e']) { const g = edgeOf(c, e), a = g.along === 'x' ? X : Z, b = g.along === 'x' ? Z : X; if (Math.abs(b - g.fixed) < s * 0.75) k = c.holes[e].some((h) => a > h.lo - 0.1 && a < h.hi + 0.1 && h.Y0 - c.y < 0.3) ? 'D' : k === 'D' ? k : ','; } for (const p of T.pieces) if (!p.mode && p.cols.some((b) => b.minY < c.y + 1.9 && b.minX < X + 0.2 && b.maxX > X - 0.2 && b.minZ < Z + 0.2 && b.maxZ > Z - 0.2)) { if (!names.has(p.name)) names.set(p.name, String.fromCharCode(97 + names.size)); k = names.get(p.name); } } l += k; } out.push(l); }
  console.log(`${id}  x from ${x0}, height ${R.cells[0].h}\n${out.join('\n')}\n${[...names].map(([n, k]) => k + ' ' + n).join(', ')}\n`); } process.exit(0);
