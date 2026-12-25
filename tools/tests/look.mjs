// Pictures for judging the look, several at once, on one sheet:  node tools/tests/look.mjs out.jpg "3.4" "302:1.2:-0.2+torch" "4,-13,-2:1.57+dark" …
// place = a scene, a room or x,y,z; then yaw and pitch; +torch +far = flashlight; +dark = ceiling lamps off; +unlit = every lamp off; +open = all doors open; +second = the room's second state; +tv, +calm = settings
import fs from 'node:fs'; import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), [out, ...list] = process.argv.slice(2), dir = root + 'tools/tests/shots/', now = new Set(), cols = list.length > 4 ? 3 : Math.min(2, list.length), t0 = Date.now();
const server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 5300 + (process.pid % 600), open: false, hmr: false }, logLevel: 'silent' }); await server.listen(); const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--force_high_performance_gpu'] }), jobs = list.map((a, i) => [a, i]), files = [];
setTimeout(() => { console.log('STUCK at', [...now].join('  ')); process.exit(2); }, 65000).unref();
const known = new Set(JSON.parse((await import('node:fs')).readFileSync(new URL('../../src/data/rooms.json', import.meta.url), 'utf8')).rooms.map((r) => r.id));
await Promise.all(Array.from({ length: Math.min(3, list.length) }, async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); const stop = (t) => { if (!stop.said) { stop.said = true; console.log('ERROR', t.slice(0, 900)); } process.exit(1); }; page.on('pageerror', (e) => stop(e.message + ' ' + (e.stack ?? '').split('\n').slice(1, 4).join(' '))); page.on('console', (m) => m.type() === 'error' && stop(m.text()));
  while (jobs.length) {
    const [a, i] = jobs.shift(); now.add(a); const [where, ...flags] = a.split('+'), [s, yaw, pitch] = where.split(':'), at = s.includes(',') ? s.split(',').map(Number) : null; if (!at && s.includes('/') && !known.has(s)) { console.log(`${i} ${a}: there is no such room`); continue; } await page.goto(`${url}?scene=${at ? (at[1] < -77 ? 'f0' : 'arrival') : s.includes('/') ? 'arrival' : s}&seed=5&free&debug`); await page.waitForFunction(() => window.G?.hotel);
    const info = await page.evaluate(async ([p, y, k, F, room]) => { const G = window.G; if (room) { const { spot } = await import('/src/story/scenes.js'); G.hotel.place({ pitch: 0, ...spot(room) }); } G.debug = false; G.ui.debug(); const { settings } = await import('/src/systems/settings.js'); const age = F.find((f) => /^age\d$/.test(f)); if (age) { const D = await import('/src/world/decay.js'); D.decay.force = +age[3]; const H = G.hotel, ids = [...H.built.keys()].filter((a) => a !== 'out'); for (const a of ids) if (/^f\d+$/.test(a) && a !== 'f0') { H.unload(a); H.now(a); } } settings.tv = F.includes('tv'); settings.calm = F.includes('calm'); document.getElementById('title').hidden = true; document.getElementById('notice').hidden = true; const P = G.player, at = p ? { x: p[0], y: p[1], z: p[2], yaw: y ?? 0 } : P.snapshot(); if (y != null) at.yaw = y; at.pitch = k ?? 0; if (p) G.hotel.place(at); else P.restore(at);
      const T = G.hotel.cell?.room.things; if (F.includes('second')) T?.second(); if (F.includes('pink')) { G.scene.background?.set(0xff00ff); for (const k of ['background']) { const b = G.scene[k]; if (b) b.set = () => b; } } if (T) for (const d of T.devices) if (d.light && (F.includes('unlit') || (F.includes('dark') && d.light === 'main'))) d.set(0, true); if (F.includes('open')) G.hotel.toggleAll(); if (F.some((f) => f === 'torch' || f === 'far')) { G.me.body.on = true; G.me.body.mode = F.includes('far') ? 1 : 0; }
      await new Promise((ok) => setTimeout(ok, 700)); const R = G.renderer; return `${G.hotel.cell?.room.id} calls ${R.stats.calls}+${R.stats.shadow} tris ${R.stats.tris} fps ${G.fps.toFixed(0)}`; }, [at, yaw ? +yaw : null, pitch ? +pitch : null, flags, s.includes('/') ? s : null]);
    files[i] = `${dir}look-${process.pid}-${i}.jpg`; await page.screenshot({ path: files[i] }); now.delete(a); console.log(i, a, '|', info);
  }
}));
await browser.close(); await server.close();
execFileSync('python', ['-c', `import sys
from PIL import Image, ImageDraw
out,cols,*f=sys.argv[1:]; cols=int(cols); w=1800//cols; h=w*9//16
S=Image.new('RGB',(cols*w,-(-len(f)//cols)*h))
for i,n in enumerate(f):
    m=Image.open(n).convert('RGB').resize((w,h)); ImageDraw.Draw(m).text((8,8),str(i),fill=(255,60,60)); S.paste(m,((i%cols)*w,(i//cols)*h))
S.save(out,quality=90)`, out, String(cols), ...files]); for (const f of files) fs.rmSync(f, { force: true }); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
