// Pictures for the eye, not a test: node tools/tests/shots.mjs f3 f8 plan …   -> tools/tests/shots/*.png (needs npm run dev:quiet or starts its own server)
// a shot is "scene" or "scene:yaw:pitch" or "x,y,z:yaw:pitch"
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 5198, open: false, hmr: false }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] }), list = process.argv.slice(2);
await Promise.all(Array.from({ length: Math.min(4, list.length) }, async () => { const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.on('pageerror', (e) => console.log('ERROR', e.message)); page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
  while (list.length) { const a = list.shift(), [s, yaw, pitch] = a.split(':'), file = fileURLToPath(new URL(`./shots/${a.replace(/[:/,]/g, '_')}.png`, import.meta.url));
    if (s.startsWith('plan')) { await page.setViewportSize({ width: 1500, height: 1000 }); await page.goto(pathToFileURL(root + 'docs/plan/plan.html').href); const n = +s.slice(4) || 0; await page.locator('section').nth(n).screenshot({ path: file }); await page.setViewportSize({ width: 1280, height: 720 }); continue; }
    const xyz = s.includes(',') ? s.split(',').map(Number) : null; await page.goto(`http://127.0.0.1:5198/?scene=${xyz ? (xyz[1] < -77 ? 'f0' : 'arrival') : s}&seed=5`); await page.waitForFunction(() => window.G?.hotel);
    await page.evaluate(([p, y, k]) => { document.getElementById('title').hidden = true; document.getElementById('notice').hidden = true; const P = G.player, at = p ? { x: p[0], y: p[1], z: p[2], yaw: y ?? 0 } : P.snapshot(); if (y != null) at.yaw = y; at.pitch = k ?? 0; if (p) G.hotel.place(at); else P.restore(at); }, [xyz, yaw ? +yaw : null, pitch ? +pitch : null]); await page.waitForTimeout(250); await page.screenshot({ path: file }); } }));
await browser.close(); await server.close();
