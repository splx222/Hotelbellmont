// One picture of every room, side by side with the last version (F7.4): node tools/tests/pictures.mjs base|compare [f1 f7 …]
//   base    = keep how it looks now (tools/tests/base/*.jpg)      compare = take them again; what differs goes to tools/tests/shots/changed.jpg, old on the left
import fs from 'node:fs'; import { chromium } from 'playwright-core'; import { createServer } from 'vite'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const root = fileURLToPath(new URL('../../', import.meta.url)), [mode = 'compare', ...only] = process.argv.slice(2), t0 = Date.now(), base = root + 'tools/tests/base/', now = mode === 'base' ? base : root + 'tools/tests/shots/now/'; fs.mkdirSync(now, { recursive: true });
const server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 5300 + (process.pid % 600), open: false, hmr: false }, logLevel: 'silent' }); await server.listen(); const url = server.resolvedUrls.local[0], names = [];
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--force_high_performance_gpu'], env: { ...process.env, SHIM_MCCOMPAT: '0x800000001' } }), FLOORS = only.length ? only : ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'out'];
await Promise.all([0, 1].map(async () => { const page = await browser.newPage({ viewport: { width: 640, height: 360 } }); page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exitCode = 1; });
  while (FLOORS.length) { const f = FLOORS.shift(); await page.goto(url + `?scene=${f === 'out' ? 'arrival' : f}&seed=5&free&nosave&mute&lamps`); await page.waitForFunction(() => window.G?.hotel, null, { timeout: 60000 });
    const list = await page.evaluate((f) => { const H = G.hotel; G.renderer.gl.setAnimationLoop(null); document.querySelectorAll('body > *:not(canvas)').forEach((e) => { if (!e.querySelector?.('canvas')) e.style.visibility = 'hidden'; }); H.still = true; H.now(f); return H.built.get(f).A.rooms.filter((r) => r.kind !== 'closed' && r.kind !== 'stair' && r.cells.length).map((r) => r.id); }, f);
    for (const id of list) for (const k of [0, 1]) { const name = `${id.replace('/', '-')}-${k}`; const data = await page.evaluate(([id, k]) => { const H = G.hotel, R = H.layout.rooms.get(id), c = R.cells.reduce((a, b) => ((a.x1 - a.x0) * (a.z1 - a.z0) >= (b.x1 - b.x0) * (b.z1 - b.z0) ? a : b)), X = k ? c.x1 - 0.5 : c.x0 + 0.5, Z = k ? c.z1 - 0.5 : c.z0 + 0.5, cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2; H.place({ x: cx, y: c.y, z: cz, yaw: 0 }); const m = G.player.camera; m.position.set(X, c.y + 1.65, Z); m.rotation.set(-0.12, Math.atan2(X - cx, Z - cz), 0, 'YXZ'); m.updateMatrixWorld(true); G.renderer.time = 7; G.renderer.dt = 0; G.renderer.black = G.renderer.dim = 0; G.renderer.hotel = H; H.look(m, 9); for (let i = 0; i < 12; i++) G.renderer.render(G.scene, m); return G.renderer.gl.domElement.toDataURL('image/jpeg', 0.9); }, [id, k]); fs.writeFileSync(now + name + '.jpg', Buffer.from(data.split(',')[1], 'base64')); names.push(name); } } await page.close(); }));
await browser.close(); await server.close(); console.log(`${names.length} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s`); if (mode === 'base') process.exit();
const out = execFileSync('python', ['-c', `import sys,os
from PIL import Image,ImageChops,ImageStat,ImageFilter,ImageDraw
base,now,out=sys.argv[1:4]; bad=[]; n=0; lost=[]; worst=0
for f in sorted(os.listdir(now)):
    if not os.path.exists(base+f): lost.append(f); continue
    a,b=[Image.open(p+f).convert('RGB').filter(ImageFilter.BoxBlur(2)).resize((160,90)) for p in (base,now)]; n+=1
    d=ImageChops.difference(a,b).convert('L'); m=ImageStat.Stat(d).mean[0]; h=d.histogram(); big=sum(h[24:])/(160*90); worst=max(worst,m)
    if m>1.2 or big>0.004: bad.append((m,big,f))
bad.sort(reverse=True)
for m,big,f in bad[:24]: print('CHANGED %s  on average %.2f of 255, %.1f%% of it clearly'%(f,m,big*100))
if lost: print('new, without an old picture:',' '.join(lost[:12]))
if bad:
    L=bad[:12]; S=Image.new('RGB',(1280,360*len(L)))
    for i,(m,big,f) in enumerate(L):
        for k,p in enumerate((base,now)): S.paste(Image.open(p+f).convert('RGB').resize((640,360)),(k*640,i*360))
        ImageDraw.Draw(S).text((8,i*360+8),f,fill=(255,60,60))
    S.save(out,quality=85)
print('%s  %d pictures compared, %d changed, the largest difference %.2f'%('FAIL' if bad else 'PASS',n,len(bad),worst))`, base, now, root + 'tools/tests/shots/changed.jpg'], { encoding: 'utf8' }); console.log(out.trim()); fs.rmSync(now, { recursive: true, force: true }); process.exit(/^FAIL/m.test(out) ? 1 : 0);
