// Many rooms on one sheet, quickly: the game is loaded once and walked through.  node tools/tests/sheet.mjs out.jpg f1/office f2/bar 302 …
// `zero` = the rooms behind the first doors of Floor Zero; `f7` = every room of the floor that can be entered; `room!` = seen from the far side, back to the door. Prints the cost of each view.
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), [out, ...args] = process.argv.slice(2), t0 = Date.now(), rooms = JSON.parse(readFileSync(root + 'src/data/rooms.json', 'utf8')).rooms, dir = mkdtempSync(tmpdir() + '/bellmont-');
const zero = args.includes('zero'), list = args.filter((a) => a !== 'zero').flatMap((a) => (/^f\d+$/.test(a) ? rooms.filter((r) => r.area === a && !/\/[A-Z]\d*$/.test(r.id)).map((r) => r.id) : [a])).map((a) => { const back = a.endsWith('!'), k = a.replace('!', ''), r = rooms.find((q) => q.id === k || q.id.split('/')[1] === k); if (!r) { console.log('no such room: ' + a); return null; } return { id: r.id, back }; }).filter(Boolean);
const server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 5300 + (process.pid % 600), open: false, hmr: false }, logLevel: 'silent' }); await server.listen();
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--force_high_performance_gpu'] }), page = await browser.newPage({ viewport: { width: 800, height: 450 } }), files = []; page.on('pageerror', (e) => console.log('ERROR', e.message)); page.on('console', (m) => m.type() === 'error' && console.log('ERROR', m.text().slice(0, 300)));
await page.goto(server.resolvedUrls.local[0] + '?scene=arrival&seed=5&free&debug'); await page.waitForFunction(() => window.G?.hotel);
await page.evaluate(async () => { window.SPOT = (await import('/src/story/scenes.js')).spot; G.debug = false; G.ui.debug(); document.getElementById('title').hidden = true; document.getElementById('notice').hidden = true; });
if (zero) { await page.evaluate(() => G.hotel.now('f0')); list.push(...(await page.evaluate(() => G.hotel.zero.pieces.flatMap((p) => G.hotel.built.get(p.area).A.rooms.filter((r) => r.kind !== 'stair').map((r) => ({ id: r.id, z: true, as: r.furnish }))))).filter((r) => !/-bath$/.test(r.as)).slice(0, 20)); }
for (const [i, { id, back, z, as }] of list.entries()) {
  const info = await page.evaluate(async ([id, back, z]) => { const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), at = z && [...G.hotel.built.values()].flatMap((b) => b.A.rooms).find((r) => r.id === id), s = at ? { x: (at.cells[0].x0 + at.cells[0].x1) / 2, y: at.cells[0].y, z: (at.cells[0].z0 + at.cells[0].z1) / 2, yaw: 0, pitch: 0 } : { pitch: 0, ...SPOT(id) }; G.hotel.place(s);
    if (back || z) { const R = G.hotel.cell.room, c = R.cells.reduce((a, b) => ((b.x1 - b.x0) * (b.z1 - b.z0) > (a.x1 - a.x0) * (a.z1 - a.z0) ? b : a)), P = [[c.x0, c.z0], [c.x1, c.z0], [c.x0, c.z1], [c.x1, c.z1]].map(([x, z]) => ({ x: x + Math.sign((c.x0 + c.x1) / 2 - x) * 0.55, z: z + Math.sign((c.z0 + c.z1) / 2 - z) * 0.55 })).sort((a, b) => Math.hypot(b.x - s.x, b.z - s.z) - Math.hypot(a.x - s.x, a.z - s.z))[0]; G.hotel.place({ ...s, ...P, pitch: -0.08, yaw: Math.atan2(-((c.x0 + c.x1) / 2 - P.x), -((c.z0 + c.z1) / 2 - P.z)) }); }
    await wait(450); return `${G.renderer.stats.calls} calls, ${G.renderer.stats.tris} triangles`; }, [id, back, z]);
  files[i] = `${dir}/${i}.jpg`; await page.screenshot({ path: files[i], type: 'jpeg', quality: 92 }); if (as) list[i].id = as; console.log(`${i} ${list[i].id}${back ? '!' : ''} | ${info}`);
}
await browser.close(); await server.close();
execFileSync('python', ['-c', `import sys
from PIL import Image, ImageDraw
out,*f=sys.argv[1:]; f=[x.split('=',1) for x in f]; c=4 if len(f)>9 else 3; w=1840//c; h=w*9//16
S=Image.new('RGB',(c*w,-(-len(f)//c)*h))
for i,(t,n) in enumerate(f):
    m=Image.open(n).convert('RGB').resize((w,h)); d=ImageDraw.Draw(m); d.rectangle((0,0,8+6*len(t),14),fill=(0,0,0)); d.text((4,1),t,fill=(255,200,60)); S.paste(m,((i%c)*w,(i//c)*h))
S.save(out,quality=88)`, out, ...files.map((f, i) => `${list[i].id}${list[i].back ? '!' : ''}=${f}`)]);
rmSync(dir, { recursive: true }); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
