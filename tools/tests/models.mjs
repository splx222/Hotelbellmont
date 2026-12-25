// A picture of the viewer page (index.html?models):  node tools/tests/models.mjs out.jpg items [w=300] [only=fuse,cable] [v=<wide>x<high>]
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), [out, group, ...more] = process.argv.slice(2), o = Object.fromEntries(more.map((s) => s.split('='))), [W, H] = (o.v ?? '1840x1200').split('x').map(Number), t0 = Date.now();
const server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 5900 + (process.pid % 90), open: false, hmr: false }, logLevel: 'silent' }); await server.listen();
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--force_high_performance_gpu'] }), page = await browser.newPage({ viewport: { width: W, height: H } }); page.on('pageerror', (e) => { console.log('ERROR', e.stack?.slice(0, 700)); setTimeout(() => process.exit(1), 300); }); page.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 400)));
await page.goto(`${server.resolvedUrls.local[0]}?models=${group}&w=${o.w ?? 300}${o.only ? '&only=' + o.only : ''}`); await page.waitForFunction(() => window.SHOWS, null, { timeout: 14000 }); await page.waitForTimeout(700); console.log((await page.evaluate(() => SHOWS.map((s) => s.join(' ')).join(' · ')))); await page.screenshot({ path: out, type: 'jpeg', quality: 90 }); await browser.close(); await server.close(); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
