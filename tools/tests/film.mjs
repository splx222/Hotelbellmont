// Pictures of the opening and of any scene as it plays, several on one sheet:  node tools/tests/film.mjs out.jpg 0.1 "12:0:0" "60:1.2:-0.4" …
// also: "#2.4" goes on with another scene; "=S.D.facts.add('main')" does something (G S D P H X); "12@25,-13,7.5>25,-12,21" stands him there at
// 12 s, looking at that point ("12@>x,y,z": only turns him); "12|text" writes beside it what it is.
// each = seconds from the start : how far he has turned from where he was looking : up or down. The game is stepped on quickly in between.
import fs from 'node:fs'; import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), [out, scene, ...list] = process.argv.slice(2), t0 = Date.now(), n = list.filter((a) => !"#=".includes(a[0])).length, cols = n > 9 ? 4 : n > 4 ? 3 : Math.min(2, n), files = [];
const server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 5300 + (process.pid % 600), open: false, hmr: false }, logLevel: 'silent' }); await server.listen(); const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--force_high_performance_gpu'] }), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.on('pageerror', (e) => { console.log('ERROR', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' ')); process.exit(1); }); page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 900)) || m.type() === 'log' && console.log('  ', m.text().slice(0, 600)));
setTimeout(() => { console.log('STUCK'); process.exit(2); }, 110000).unref();
await page.goto(`${url}?scene=${scene}&seed=5&nosave`); await page.waitForFunction(() => window.G?.hotel); await page.click('#btnStart'); await page.evaluate(async () => { const P = await import('/src/people/people.js'); await P.everybody(); G.T = 0; G.dark = 0; G.renderer.shade = 0; G.started = true; G.base = G.player.yaw - (G.film?.at?.yaw ?? 0); await new Promise((ok) => setTimeout(ok, 900)); });
const look = async (at, eye) => page.evaluate(([at, eye]) => { const P = G.player; if (at) { G.me.up?.(); const c = G.hotel.layout.cellAt(at[0], at[1] + 0.4, at[2]); if (!c || c.area !== G.hotel.area) G.hotel.place({ x: at[0], y: at[1], z: at[2], yaw: P.yaw }); else P.pos.set(...at); } G.aimAt = eye; }, [at, eye]);
const shots = []; for (const a of list) {
  if (a[0] === '#') { await page.evaluate((id) => { G.enter(id); G.T = 0; G.aimAt = null; G.film ?? (G.base = 0); }, a.slice(1)); await page.waitForTimeout(700); continue; }
  if (a[0] === '=') { await page.evaluate((c) => { const S = G.me.story, D = G.me, P = G.player, H = G.hotel, X = D.director; const go = (furnish, dx = 0, dz = 0) => { for (const b of H.built.values()) for (const R of b.A.rooms) if (R.furnish === furnish || R.id === furnish) { const c = R.cells[0]; P.pos.set((c.x0 + c.x1) / 2 + dx, c.y, (c.z0 + c.z1) / 2 + dz); return R; } throw new Error('no room ' + furnish); }, to = (n) => { const p = H.cell.room.things.pieces.find((q) => q.name === n)?.place; G.aimAt = p ? [p.x, p.y + 0.6, p.z] : null; }; return void new Function('go', 'to', 'G', 'S', 'D', 'P', 'H', 'X', c)(go, to, G, S, D, P, H, X); }, a.slice(1)); continue; }
  const m = a.match(/^([\d.]+)@([^>]*)(?:>(.*))?$/); if (m) await look(m[2] ? m[2].split(',').map(Number) : null, m[3]?.split(',').map(Number) ?? null); const i = shots.length; shots.push(a);
  const [t, y = 0, p = 0] = m ? [+m[1], NaN, NaN] : a.split(':').map(Number); const info = await page.evaluate(async ([t, y, p]) => { const aim = () => { const q = G.aimAt, P = G.player; if (!q || G.film) return; const e = P.eyePos; P.yaw = Math.atan2(e.x - q[0], e.z - q[2]); P.pitch = Math.atan2(q[1] - e.y, Math.hypot(q[0] - e.x, q[2] - e.z)); }; const dt = 1 / 30; while (G.T < t) { aim(); G.step(dt); G.input.endFrame?.(); if (Math.floor(G.T / dt) % 6 === 0 && !G.film?.own) G.hotel.look(G.player.camera, dt * 6); G.T += dt; if (Math.floor(G.T / dt) % 240 === 0) await new Promise((ok) => setTimeout(ok, 0)); } const turn = () => { if (G.player.seat) G.player.yaw = G.player.seat.yaw + y; }; if (G.film) turn(); else if (y) G.player.yaw += y; if (p === p) G.player.pitch = p; for (let k = 0; k < 3; k++) { aim(); G.step(dt); G.T += dt; } if (G.film) turn(); if (p === p) G.player.pitch = p; aim(); G.step(1 / 60); await new Promise((ok) => setTimeout(ok, 350)); const R = G.renderer.stats; return `${G.film ? G.film.kind + ' ' + (G.film.stage ?? '') + ' s ' + (G.film.s | 0) : G.hotel.cell?.room.id} calls ${R.calls} tris ${R.tris} fps ${G.fps.toFixed(0)} | ${document.getElementById('subs').hidden ? '' : document.getElementById('subs').textContent.slice(0, 60)}`; }, [t, y, p]);
  files[i] = `${root}tools/tests/shots/film-${process.pid}-${i}.jpg`; await page.screenshot({ path: files[i] }); console.log(i, a, info);
}
await browser.close(); await server.close();
execFileSync('python', ['-c', `import sys
from PIL import Image, ImageDraw
out,cols,*f=sys.argv[1:]; cols=int(cols); w=1800//cols; h=w*9//16
S=Image.new('RGB',(cols*w,-(-len(f)//cols)*h))
for i,n in enumerate(f):
    m=Image.open(n).convert('RGB').resize((w,h)); ImageDraw.Draw(m).text((8,8),str(i),fill=(255,60,60)); S.paste(m,((i%cols)*w,(i//cols)*h))
S.save(out,quality=90)`, out, String(cols), ...files]); for (const f of files) fs.rmSync(f, { force: true }); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s'); process.exit(0);
