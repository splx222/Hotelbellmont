// Pictures of a creature in its test room:  node tools/tests/creature.mjs out.jpg guest "t=3,eye=1:1.6:15:0:0.1" "pose=2,eye=…,torch,far=0,fov=40"
// t = seconds that pass first; dark = the ceiling lamps are off, dark=all: every lamp
// eye = x:height:z:yaw:pitch, or follow=side:up:back (a camera that goes with it)
import fs from 'node:fs'; import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), [out, scene, ...list] = process.argv.slice(2), t0 = Date.now(), files = []; setTimeout(() => { console.log('STUCK'); process.exit(2); }, 75000).unref();
const server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 6500 + (process.pid % 300), open: false, hmr: false }, logLevel: 'silent' }); await server.listen(); const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--force_high_performance_gpu'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.on('pageerror', (e) => console.log('ERROR', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' '))); page.on('console', (m) => (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('X3595'))) && !m.text().includes('NETWORK_CHANGED') && console.log(m.type(), m.text().slice(0, 1500)));
const load = async () => { await page.goto(`${server.resolvedUrls.local[0]}?scene=${scene}&seed=5&free&debug`); await page.waitForFunction(() => { const c = window.G?.hotel?.creatures[0]; return c && (c.isReady?.() ?? !!c.loop); }, null, { timeout: 12000 }); }; await load().catch(load); // once more, if the network of the computer changed meanwhile
await page.evaluate(() => { document.getElementById('title').hidden = document.getElementById('notice').hidden = true; G.debug = false; G.ui.debug(); });
for (const [i, a] of list.entries()) {
  const o = Object.fromEntries(a.split(',').map((q) => { const k = q.indexOf('='); return k < 0 ? [q, true] : [q.slice(0, k), q.slice(k + 1)]; })), info = await page.evaluate(async (o) => {
    const H = G.hotel, L = H.creatures[0], C = L.guest?.c ?? L.c, cam = G.player.camera; if (o.speed) { L.k = +o.speed; L.loop.speed = L.speeds[L.k]; } if (o.pose !== undefined) L.pose(+o.pose); if (o.dark) for (const id of H.layout.rooms.keys()) if (id.startsWith('flab/')) { const T = H.layout.rooms.get(id).things; for (const d of T?.devices ?? []) if (o.dark === true ? d.light === 'main' : d.light) d.set?.(0, true); } const T = +(o.t ?? 0); for (let t = 0; t < T; t += 1 / 60) { G.time += 1 / 60; H.update(1 / 60); }
    document.getElementById('notice').style.display = 'none'; if (o.fov) { cam.fov = +o.fov; cam.updateProjectionMatrix(); } G.me.body.on = !!o.torch; G.me.body.mode = o.torch === 'far' ? 1 : 0; const eye = o.eye?.split(':').map(Number), fol = o.follow?.split(':').map(Number);
    if (eye) H.place({ x: eye[0], y: 60 + eye[1] - 1.65, z: eye[2], yaw: eye[3], pitch: eye[4] }); const raf = () => new Promise((ok) => requestAnimationFrame(ok));
    if (fol) { const p = C.P.s8 ?? C.P.s4, look = H.look.bind(H); H.look = (c, dt) => { if (o.fov) { c.fov = +o.fov; c.updateProjectionMatrix(); } c.position.set(p.x + fol[0], p.y + fol[1], p.z + fol[2]); c.lookAt(p.x + (fol[3] ?? 0), p.y + (fol[4] ?? 0), p.z + (fol[5] ?? 0)); look(c, dt); }; await raf(); await raf(); await raf(); H.look = look; } else { if (o.zoom) { const [f, dy = 0, dx = 0] = o.zoom.split(':').map(Number); cam.fov = f; cam.updateProjectionMatrix(); G.player.pitch += dy; G.player.yaw += dx; } for (let k = 0; k < 30; k++) await raf(); }
    const R = G.renderer; return `${L.loop?.where?.() ?? ''} calls ${R.stats.calls}+${R.stats.shadow} tris ${R.stats.tris} fps ${G.fps.toFixed(0)}`; }, o);
  files[i] = `${root}tools/tests/shots/creature-${process.pid}-${i}.jpg`; await page.screenshot({ path: files[i] }); console.log(i, a, '|', info);
}
await browser.close(); await server.close();
execFileSync('python', ['-c', `import sys
from PIL import Image
out,*f=sys.argv[1:]; c=1 if len(f)<2 else 2 if len(f)<5 else 3; w=1800//c; h=w*9//16
S=Image.new('RGB',(c*w,-(-len(f)//c)*h))
for i,n in enumerate(f): S.paste(Image.open(n).convert('RGB').resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
S.save(out,quality=90)`, out, ...files]); for (const f of files) fs.rmSync(f, { force: true }); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
