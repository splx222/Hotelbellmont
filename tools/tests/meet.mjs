// The creatures as he meets them, in the real picture: node tools/tests/meet.mjs out.jpg watch down stand … (or nothing: all of them).
// Each case stands him somewhere, makes one thing happen, and takes a picture when it is there. Says how long the slowest step took.
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const F3 = -13, F9 = -52, F10 = -58.5, F8 = -45.5;
// scene, where he stands [x, y, z, looks at x, y, z], what starts, when the picture is taken (M, w: seconds since it is out), where he looks then
const CASES = {
  watch: ['3.1', [0.4, F3, -2.5, 12, -11.2, -2], `start('2', T.watch(M), { state: 2 })`, 'M.head() && M.seen(0.7) && w > 1.5', 'head'],
  down: ['3.1', [-16.5, F3, 8.5, -16.5, -11.4, 6], `start('down', T.down(M), { state: 'C' })`, `F.pose_ === 'hang' && w2('hang', 6)`, 'head'],
  stand: ['3.1', [-16.5, F3, 8.5, -16.5, -11.4, 6], `start('stand', T.stand(M), { state: 'C' })`, `F.pose_ === 'stand' && w2('stand', 1.4)`, 'head'],
  block: ['3.1', [-15.4, F3, 8.2, -17.3, -11.6, 12.8], `start('block', T.block(M), { state: 'C' })`, `F.pose_ === 'frame' && w2('frame', 3)`, null],
  danger: ['3.1', [-16.5, F3, 8.5, -16.5, -11.4, 6], `X.sign(true); X.sign(true); start('4', Z.danger(M, 'picture'), { state: 4 })`, 'M.head() && w > 0.5 && M.seen(0.8)', 'head'],
  attack: ['3.1', [-16.5, F3, 8.5, -16.5, -11.4, 6], `X.sign(true); X.sign(true); start('4', Z.danger(M, 'picture'), { state: 4 })`, `/grab|mouth/.test(F.pose_) && w2(F.pose_, 0.4)`, null, `if (M.head()) { key('KeyW'); if (!F.pose_) P.yaw += 0.08; }`],
  up: ['3.1', [-8, F3, 3, -20, -11.4, 3], `key('KeyW'); start('E-UP', Y.up(M), { state: 1 })`, `F.pose_ === 'fours' && F.c.pose.t > 2.9`, 'head', `if (F.pose_) G.input.keys.clear();`],
  crawl: ['3.1', [-12.5, F3, 3, -24, -11.4, 3], `key('KeyW'); start('E-CRAWL', Y.crawl(M), { state: 2 })`, 'P.glance', null],
  traces: ['3.1', [-16.5, F3, 8.5, -16.5, -11.4, 6], `X.at = 60; start('traces', T.traces(M), { state: 'C' })`, 'M.marks.length > 1 && !M.act', 'mark'],
  listener: ['4.1', [2, F9, 9.4, 3, -51.6, 15], `O.start('listener', O.listener(H.layout.rooms.get('f9/boiler')))`, `later(9, () => D.noise.make(13, P.pos.clone())) && S.cast.shapes[0]?.pose_ === 'sit'`, 'shape'],
  duty: ['5.4', [-22.8, F10, -5.8, -13, -57, -5.8], `S.done['5.4'] = 1; O.start('duty', O.duty({ x: -14.6, y: ${F10}, z: -5.8, cell: H.layout.rooms.get('f10/corridor').cells[0] }, true))`, 'O.act && O.act.t > 3', null],
  mother: ['4.5', [2, F8, 10, 2, -46.2, 18], `S.done['4.3'] = 1; O.start('mother', O.mother())`, 'O.act && O.act.t > 4', null],
  wake: ['3.1', [-16.5, F3, 8.5, -16.5, -11.4, 6], `Z.wake(M, 'f4/418')`, 'elapsed > 3', null],
};
const root = fileURLToPath(new URL('../../', import.meta.url)), [out = 'meet.jpg', ...names] = process.argv.slice(2), todo = names.length ? names : Object.keys(CASES), files = [], t0 = Date.now();
const server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 5300 + (process.pid % 600), open: false, hmr: false }, logLevel: 'silent' }); await server.listen(); const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--force_high_performance_gpu'] }), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); let errors = 0; page.on('pageerror', (e) => { errors++; console.log('ERROR', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' ').slice(0, 500)); }); page.on('console', (m) => { if (m.type() === 'error') { errors++; console.log('console', m.text().slice(0, 200)); } });
setTimeout(() => { console.log('STUCK'); process.exit(2); }, 112000).unref(); let first = true;
for (const name of todo) {
  const [scene, at, go, when, aim, each = ''] = CASES[name]; if (first) { await page.goto(`${url}?scene=${scene}&seed=5&nosave`); await page.waitForFunction(() => window.G?.hotel); await page.evaluate(async () => { document.getElementById('title').hidden = true; const P = await import('/src/people/people.js'); await P.everybody(); }); first = false; } else await page.evaluate((id) => G.enter(id), scene);
  await page.waitForTimeout(500);
  const info = await page.evaluate(async ([at, go, when, aim, name, each]) => {
    const T = await import('/src/creatures/meetings.js'), Z = await import('/src/creatures/danger.js'), Y = await import('/src/creatures/setpieces.js'), { Flesh } = await import('/src/creatures/flesh.js'); const S = G.me.story, D = G.me, P = G.player, H = G.hotel, X = D.director, M = X.mind, O = X.others, dt = 1 / 30; S.poll = () => {}; for (const r of [...S.runs]) r.end(); S.runs.length = 0; X.poll = () => {}; M.think = () => {}; O.think = () => {}; if (M.act) M.drop(); D.body.on = true; G.input.locked = true; G.ui.show?.(null); let every;
    const [x, y, z, a, b, c] = at; H.place({ x, y, z, yaw: Math.atan2(x - a, z - c) }); const look = (q) => { const e = P.eyePos; P.yaw = Math.atan2(e.x - q.x, e.z - q.z); P.pitch = Math.atan2(q.y - e.y, Math.hypot(q.x - e.x, q.z - e.z)); }; look({ x: a, y: b, z: c }); let slow = 0; const tick = () => { const t = performance.now(); G.step(dt); G.input.endFrame(); slow = Math.max(slow, performance.now() - t); };
    for (let i = 0; i < 60; i++) { tick(); if (i % 15 === 0) await new Promise((ok) => setTimeout(ok, 30)); } M.flesh ??= new Flesh(M); for (let i = 0; i < 40 && !M.flesh.ok; i++) await new Promise((ok) => setTimeout(ok, 50)); P.pos.set(x, y, z); look({ x: a, y: b, z: c }); M.area = H.area; M.settle(P.pos, H.area); X.met = X.sceneAt = X.last = -1e6; const F = M.flesh, start = (id, gen, o) => M.start(id, gen, o), key = (k) => G.input.keys.add(k); let elapsed = 0, w = 0; const since = {}, w2 = (k, s) => { since[k] ??= elapsed; return elapsed - since[k] >= s; }, done = {}, later = (s, f) => { if (elapsed > s && !done[s]) { done[s] = 1; f(); } return elapsed > s; };
    slow = 0; let tries = 1, laid = [0, 0], ends = []; { const lay = F.lay.bind(F); F.lay = function* (w) { const q = yield* lay(w); laid[q ? 0 : 1]++; return q; }; } { const done = M.done, drop = M.drop; M.done = function () { ends.push(`${elapsed.toFixed(1)} ${this.act.result === null ? 'none' : this.act.result}`); return done.call(this); }; M.drop = function () { ends.push(`${elapsed.toFixed(1)} dropped${H.riding ? ' riding' : ''}${this.scenes() ? ' scene' : ''}`); return drop.call(this); }; } M.settle(P.pos, H.area); eval(go); every = eval(`() => { ${each} }`); const ok = eval(`() => (${when})`); let hit = false; for (; elapsed < 70 && !hit; elapsed += dt) { every(); tick(); if (!hit && !M.act && !O.act && /^start|start\(/.test(go) && name !== 'traces' && tries < 40 && elapsed % 0.5 < dt) { tries++; M.settle(P.pos, H.area); eval(go); } if (Math.round(elapsed / dt) % 6 === 0) H.look(P.camera, dt * 6); if (M.head()) w += dt; hit = !!ok(); if (aim === 'head' && M.head() && (F.pose_ || ['down', 'danger'].includes(name) || M.seen(1.2))) look(M.head()); if (aim === 'shape' && S.cast.shapes[0]) look({ x: S.cast.shapes[0].pos.x, y: S.cast.shapes[0].pos.y + 0.4, z: S.cast.shapes[0].pos.z }); if (aim === 'mark' && M.marks[0]) { const q = M.marks[0]; look({ x: q.p?.[0] ?? q.x, y: q.p?.[1] ?? q.y, z: q.p?.[2] ?? q.z }); } if (Math.round(elapsed / dt) % 20 === 0) await new Promise((ok) => setTimeout(ok, 0)); }
    if (aim === 'mark' && M.marks[0]) { const q = M.marks.find((m) => m.n[1] < 0.5 && Math.hypot(m.p[0] - x, m.p[2] - z) < 6) ?? M.marks[0]; P.pos.x = q.p[0] + q.n[0] * 1.5; P.pos.z = q.p[2] + q.n[2] * 1.5; P.update?.(0.001); look({ x: q.p[0], y: q.p[1], z: q.p[2] }); } if (aim === 'head' && M.head()) look(M.head()); H.look(P.camera, 0.1); const h = M.head(); G.step(0.0001); G.render?.(); G.input.keys.clear(); return `${hit ? 'yes' : 'NO'} after ${elapsed.toFixed(1)} s, ${H.cell?.room.id}, pose ${F.pose_ ?? '-'}, shown ${F.shown}, drawn ${F.guest.group.visible}, head ${h ? [h.x, h.y, h.z].map((v) => v.toFixed(1)) + ' at ' + M.flat(h).toFixed(1) : '-'}, slowest step ${slow.toFixed(0)} ms, he ${P.pos.x.toFixed(1)},${P.pos.z.toFixed(1)}, tries ${tries}, laid ${laid[0]} of ${laid[0] + laid[1]}, ${ends.slice(0, 4).join(' | ')}`;
  }, [at, go, when, aim, name, each]);
  await page.waitForTimeout(60); const f = `${root}tools/tests/shots/meet-${name}.jpg`; await page.screenshot({ path: f }); files.push(f); console.log(name, info);
}
await browser.close(); await server.close(); const cols = files.length > 4 ? 3 : 2;
execFileSync('python', ['-c', `import sys
from PIL import Image, ImageDraw
out,cols,names,*f=sys.argv[1:]; cols=int(cols); w=1800//cols; h=w*9//16; N=names.split(',')
S=Image.new('RGB',(cols*w,-(-len(f)//cols)*h))
for i,n in enumerate(f):
    m=Image.open(n).convert('RGB').resize((w,h)); ImageDraw.Draw(m).text((8,8),N[i],fill=(255,60,60)); S.paste(m,((i%cols)*w,(i//cols)*h))
S.save(out,quality=90)`, out, String(cols), todo.join(','), ...files]); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s, errors ' + errors); process.exit(errors ? 1 : 0);
