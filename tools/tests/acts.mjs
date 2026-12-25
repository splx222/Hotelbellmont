// Phase 7A in the real browser: starts each lie, event and safe place by hand, as ?debug does, looks for errors and frozen pictures, and
// puts a picture of each on one sheet.   node tools/tests/acts.mjs out.jpg [EV-1 MAP-6 …]
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), [out = root + 'tools/tests/shots/acts.jpg', ...pick] = process.argv.slice(2), dir = root + 'tools/tests/shots/', t0 = Date.now();
// what: seconds to wait, then where he looks: [x, y, z] of the world, or a key to press
const JOBS = { 'EV-1': { until: "G.hotel.lifts.S.open === 1", s: 1.2 }, 'EV-2': { s: 1.5, at: "(() => { const d = G.hotel.cell.room.things.devices.find((q) => q.dead); return [d.heard.x, d.heard.y, d.heard.z]; })()", torch: true }, 'EV-3': { s: 1, walk: 0 }, 'EV-4': { s: 2, at: "(() => { const d = G.hotel.cell.room.things.devices.find((q) => q.kind === 'television'); return [d.heard.x, d.heard.y, d.heard.z]; })()", near: 1.5 }, 'EV-5': { s: 2.2 }, 'EV-8': { s: 0.6, at: '[3.15, 1.25, 17.3]' }, 'EV-9': { s: 2 }, 'EV-11': { s: 1 }, 'EV-12': { s: 0.8 }, 'EV-14': { s: 1 }, 'EV-15': { s: 0.4, at: '[3.5, 1.5, 4.45]', until: "G.me.director.run?.state === 'smile'", late: { until: "G.me.director.run?.state === 'inside' && G.hotel.lifts.P.open > 0.95", at: '[0, 1.5, -8.2]' } },
  'MAP-1': { s: 1 }, 'MAP-2': { s: 1 }, 'MAP-3': { s: 1 }, 'MAP-4': { s: 1 }, 'MAP-5': { s: 1 }, 'MAP-6': { s: 1.3 }, 'MAP-7': { s: 1, key: 'Digit2' }, 'MAP-8': { s: 1 }, 'SAFE-1': { s: 0.6 }, 'SAFE-2': { s: 0.6, at: '[30.2, 0.6, 2.6]' }, 'SAFE-3': { s: 0.8, at: "(() => { const d = G.hotel.cell.room.things.devices.find((q) => q.kind === 'computer'); return [d.heard.x, d.heard.y + 0.1, d.heard.z]; })()", near: 1.1 }, 'SAFE-4': { s: 0.6, at: '[-2.95, -51.3, 3.7]', near: 1.1 }, 'SAFE-5': { s: 0.6, at: '[23.4, -25.2, 6.3]', near: 1 } };
const list = (pick.length ? pick : Object.keys(JOBS)).filter((k) => JOBS[k]), files = []; let bad = 0;
const server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 5900 + (process.pid % 90), open: false, hmr: false }, logLevel: 'silent' }); await server.listen(); const url = server.resolvedUrls.local[0], browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--force_high_performance_gpu'] }), jobs = [...list];
setTimeout(() => { console.log('STUCK'); process.exit(2); }, 112000).unref();
await Promise.all([0, 1].map(async () => {
  while (jobs.length) {
    const id = jobs.shift(), J = JOBS[id], page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; page.on('pageerror', (e) => errors.push(e.message + (e.stack ?? '').split('\n').slice(1, 3).join(' '))); page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 400)));
    await page.goto(`${url}?scene=f9&seed=5&nosave`); await page.waitForFunction(() => window.G?.hotel); await page.click('#btnStart'); await page.waitForTimeout(300);
    const look = (J) => page.evaluate(([at, near, torch]) => { const P = G.player, q = at && (0, eval)(at); if (q) { if (near) { const c = G.hotel.cell, dx = (c.x0 + c.x1) / 2 - q[0], dz = (c.z0 + c.z1) / 2 - q[2], l = Math.hypot(dx, dz) || 1; P.pos.x = q[0] + (dx / l) * near; P.pos.z = q[2] + (dz / l) * near; } P.yaw = Math.atan2(P.pos.x - q[0], P.pos.z - q[2]); P.pitch = Math.atan2(q[1] - P.pos.y - 1.62, Math.hypot(q[0] - P.pos.x, q[2] - P.pos.z)); } if (torch) G.me.body.on = true; }, [J.at, J.near, J.torch]), until = (s) => page.waitForFunction((s) => (0, eval)(s), s, { timeout: 20000 });
    const shoot = async (n) => { const f = `${dir}acts-${id}${n}.jpg`; await page.screenshot({ path: f }); files.push([id + n, f]); };
    try { const r = await page.evaluate((id) => { G.me.upTo(7); G.me.director.sceneAt = -1e6; G.me.refresh(); return G.me.director.start(id); }, id); await look(J); if (J.until) await until(J.until); await page.waitForTimeout(J.s * 1000); if (J.key) { await page.keyboard.press(J.key); await page.waitForTimeout(300); } await shoot(''); if (J.late) { await look({}); await until(J.late.until); await look(J.late); await page.waitForTimeout(150); await shoot('b'); } const n = await page.evaluate(() => `${G.renderer.stats.calls} calls, ${G.fps.toFixed(0)} FPS, ${G.hotel.cell?.room.id}`); console.log(errors.length ? 'FAIL' : 'ok  ', id, r, '|', n, errors.slice(0, 2).join(' | ')); if (errors.length) bad++; } catch (e) { bad++; console.log('FAIL', id, e.message.split('\n')[0], errors.slice(0, 2).join(' | ')); } await page.close();
  }
}));
await browser.close(); await server.close(); files.sort((a, b) => list.indexOf(a[0].replace(/b$/, '')) - list.indexOf(b[0].replace(/b$/, '')));
if (files.length) execFileSync('python', ['-c', `import sys
from PIL import Image, ImageDraw
out,*f=sys.argv[1:]; n=len(f)//2; cols=min(4,n) if n>4 else min(2,n); w=1920//cols; h=w*9//16
S=Image.new('RGB',(cols*w,-(-n//cols)*h))
for i in range(n):
    m=Image.open(f[2*i+1]).convert('RGB').resize((w,h)); ImageDraw.Draw(m).text((8,h-16),f[2*i],fill=(255,80,80)); S.paste(m,((i%cols)*w,(i//cols)*h))
S.save(out,quality=88)`, out, ...files.flat()]); console.log(`${files.length} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(bad ? 1 : 0);
