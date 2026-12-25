// node tools/build-rooms.mjs          writes src/data/rooms.json and the printable plan in docs/plan/
// node tools/build-rooms.mjs --check  only says whether rooms.json is up to date
import fs from 'node:fs';
import { compile } from '../src/world/compile.js';
import { ZERO } from '../src/world/floors/f00.js';
const PITCH = 6.5, names = ['outside', ...Array.from({ length: 11 }, (_, i) => 'f' + String(i + 1).padStart(2, '0'))];
const floors = []; for (const n of names) { const F = (await import(`../src/world/floors/${n}.js`)).default; F.y = F.n === 'out' ? 0 : -(F.n - 1) * PITCH; floors.push(F); }
// Floor Zero has only the old lift's shaft in a fixed place
const { Floor } = await import('../src/world/floors/common.js'); const Z = new Floor(0, ZERO.floor.name, ZERO.floor.y, {}); Z.shaft('O', 'Старый служебный лифт', 'Стоит здесь с открытой дверью.'); floors.push(Z);
const data = compile(floors, ZERO); data.lifts.find((l) => l.id === 'O').stops.push({ n: 0, area: 'f0', link: 'f0:lift' });
export const text = '{\n' + Object.entries(data).map(([k, v]) => Array.isArray(v) ? `"${k}": [\n${v.map((x) => JSON.stringify(x)).join(',\n')}\n]` : `"${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n';
const file = new URL('../src/data/rooms.json', import.meta.url);
if (process.argv.includes('--check')) { const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text; console.log(same ? 'rooms.json is up to date' : 'rooms.json is OLD: run npm run rooms'); process.exit(same ? 0 : 1); }
fs.writeFileSync(file, text); console.log(`${data.rooms.length} rooms, ${data.links.length} ways, ${(text.length / 1024).toFixed(0)} KB`);
const plan = new URL('../src/map/truth.js', import.meta.url);
if (fs.existsSync(plan)) { const { planPage } = await import(plan.href); fs.writeFileSync(new URL('../docs/plan/plan.html', import.meta.url), planPage(data)); }
