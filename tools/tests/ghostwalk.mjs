// A person's walk through the double-click version, in real time and with real key and mouse events, run by the ghost-test skill
// (hidden, muted, the owner's mouse stays free):   node tools/tests/ghostwalk.mjs [f3 f8 route …]
// The way is worked out first by the bot; the page then has to follow it by looking and walking. It stops in every room for a picture.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { game } from './headless.mjs';
import { Bot } from '../bot.js';
const root = fileURLToPath(new URL('../../', import.meta.url)), runner = process.env.GHOST ?? 'C:/Coding/ghost-test skill/bin/ghost-test.mjs';
const ALL = ['route', 'f3', 'f4', 'f1', 'f2', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11'], want = process.argv.slice(2).length ? process.argv.slice(2) : ALL;

class Scout extends Bot { // writes down what it does: p = a point, e = press E at, l = wait for a lift, s = stop for a picture
  constructor(G) { super(G); this.way = []; this.seen = new Set(); this.last = null; }
  step() { super.step(); const p = this.p; if (!this.last || Math.hypot(p.x - this.last.x, p.z - this.last.z) > 0.2) { this.last = { x: p.x, z: p.z }; this.way.push({ p: [+p.x.toFixed(2), +p.z.toFixed(2)], r: this.G.input.keys.has('ShiftLeft') ? 1 : 0 }); } }
  press(x, y, z, kind) { super.press(x, y, z, kind); this.way.push({ e: [x, y, z].map((v) => +v.toFixed(3)), k: kind }); }
  until(f, max, what) { super.until(f, max, what); const m = /^lift (\w)/.exec(what); if (m) this.way.push({ l: m[1], n: this.H.lifts[m[1]].at.n }); }
  stop(n = this.H.locate().room.id) { if (this.seen.has(n)) return; this.seen.add(n); const c = this.H.locate(); this.way.push({ s: n, at: [(c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2] }); }
  through(w) { super.through(w); if (!/-bath/.test(w.to.room.id)) this.stop(); }
}
function plan(id) {
  const G = game(id === 'route' ? 'arrival' : id); G.hotel.still = true; const B = new Scout(G), H = G.hotel, start = B.p; B.way.push({ p: [start.x, start.z], r: 0 }); const from = { x: start.x, z: start.z };
  if (id === 'route') { for (const r of ['f1/lobby', 'f1/lifthall', 'f9/lifthall', 'f9/corridor']) B.go(r); B.go('f10/corridor', '', (w) => w.kind === 'lift'); for (const r of ['f10/long', 'f10/photographs', 'f11/tunnels', 'f11/cavity']) B.go(r); }
  else { const own = (w) => w.kind !== 'link', todo = new Set(H.layout.areas.get(id).rooms.filter((r) => r.kind === 'room').map((r) => r.id)); while (todo.size) { const p = B.path((c) => todo.has(c.room.id), own); const rid = p.length ? p.at(-1).to.room.id : H.locate().room.id; B.go(rid, '', own); if (/-bath/.test(rid) === false) B.stop(rid); todo.delete(rid); } }
  return { way: B.way, from, time: B.time };
}
// this runs in the page
function walker(WAY) {
  const W = (window.__walk = { i: 0, stop: -1, name: '', done: false, stuck: [], frames: [], lost: 0, stops: 0 }), wait = (ms) => new Promise((r) => setTimeout(r, ms)), frame = () => new Promise((r) => requestAnimationFrame(r));
  const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true })), held = new Set(), hold = (code, on) => { if (on !== held.has(code)) { on ? held.add(code) : held.delete(code); key(code, on); } };
  G.hotel.still = true; const P = G.player, look = (x, z, y, most = 0.35) => { const e = P.camera.position, yaw = Math.atan2(-(x - e.x), -(z - e.z)), pitch = y == null ? 0 : Math.atan2(y - e.y, Math.hypot(x - e.x, z - e.z)); let d = yaw - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const c = (v) => Math.max(-most, Math.min(most, v)), s = G.input.sens; document.dispatchEvent(new MouseEvent('mousemove', { movementX: Math.round(-c(d) / s), movementY: Math.round(-c(pitch - P.pitch) / s), bubbles: true })); return Math.abs(d) + Math.abs(pitch - P.pitch); };
  let t0 = performance.now(); const tick = (t) => { if (!W.pausing) W.frames.push(t - t0); t0 = t; if (!W.done) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  (async () => { for (; W.i < WAY.length; W.i++) { const q = WAY[W.i]; if (!G.hotel.locate() && !Object.values(G.hotel.lifts).some((l) => l.state !== 'idle')) W.lost++;
    if (q.p) { let next = 0; while (WAY[W.i + next + 1]?.p && next < 1) next++; const since = performance.now(); let best = 1e9, still = since;
      for (;;) { const d = Math.hypot(q.p[0] - P.pos.x, q.p[1] - P.pos.z), now = performance.now(); if (d < (WAY[W.i + 1]?.p ? 0.28 : 0.1)) break; if (d < best - 0.01) { best = d; still = now; } if (now - still > 1500) { W.stuck.push([W.i, +P.pos.x.toFixed(2), +P.pos.z.toFixed(2), +d.toFixed(2)]); break; } const off = look(q.p[0], q.p[1]); hold('KeyW', off < 0.9); hold('ShiftLeft', !!q.r); await frame(); }
      if (!WAY[W.i + 1]?.p) { hold('KeyW', false); hold('ShiftLeft', false); await wait(60); } }
    else if (q.e) { for (let k = 0; k < 60 && look(q.e[0], q.e[2], q.e[1]) > 0.01; k++) await frame(); await frame(); await frame(); if (G.aim?.kind !== q.k) W.stuck.push([W.i, 'E would press ' + (G.aim?.kind ?? 'nothing') + ', not the ' + q.k]); key('KeyE', true); await wait(50); key('KeyE', false); await wait(q.k === 'door' ? 750 : 100); }
    else if (q.l) { const l = G.hotel.lifts[q.l], t = performance.now(); while (!(l.state === 'idle' && l.open === 1 && l.at.n === q.n)) { if (performance.now() - t > 90000) { W.stuck.push([W.i, `lift ${q.l} never came to ${q.n}`]); break; } await wait(50); } }
    else if (q.s) { hold('KeyW', false); hold('ShiftLeft', false); for (let k = 0; k < 40 && look(q.at[0], q.at[1], P.camera.position.y + 0.15) > 0.02; k++) await frame(); await wait(80); W.name = q.s; W.pausing = true; W.stop = W.stops++; while (W.stop >= 0) await wait(20); W.pausing = false; }
  } hold('KeyW', false); hold('ShiftLeft', false); W.done = true; })().catch((e) => { W.stuck.push([W.i, String(e)]); W.done = true; });
}
const clients = want.map((id) => { const { way, time } = plan(id), stops = way.filter((q) => q.s); console.log(`${id}: ${way.length} points, ${stops.length} stops, about ${time.toFixed(0)} s`);
  const actions = [{ type: 'waitForFunction', expression: '!!window.G?.hotel', timeoutMs: 60000 }, { type: 'click', selector: '#btnStart' }, { type: 'waitForFunction', expression: 'G.started && G.input.locked', timeoutMs: 10000 }, { type: 'eval', expression: `(${walker})(${JSON.stringify(way)}); 'walking'` }];
  stops.forEach((s, k) => actions.push({ type: 'waitForFunction', expression: `__walk.stop === ${k} || __walk.done`, timeoutMs: 120000 }, { type: 'screenshot', name: `${String(k).padStart(2, '0')}-${s.s.replace('/', '_')}.png`, fullPage: false }, { type: 'eval', expression: '__walk.stop = -1' }, ...(k === 0 && id === 'f1' ? [{ type: 'audioStats', sampleMs: 1500, expectMinPeak: 0.0005, expectNoClipping: true }] : [])));
  actions.push({ type: 'waitForFunction', expression: '__walk.done', timeoutMs: 120000 }, { type: 'eval', saveAs: 'walk', expression: `(() => { const W = __walk, f = W.frames.slice(5).sort((a, b) => a - b), gl = G.renderer.gl.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return JSON.stringify({ GHOST: '${id}', at: G.hotel.locate()?.id, stuck: W.stuck, lost: W.lost, stops: W.stops, seconds: +(f.reduce((s, v) => s + v, 0) / 1000).toFixed(0), fps: +(1000 / (f.reduce((s, v) => s + v, 0) / f.length)).toFixed(0), p99: +f[Math.floor(f.length * 0.99)].toFixed(1), worst: +f.at(-1).toFixed(0), over50: f.filter((v) => v > 50).length, gpu: x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL) }); })()` });
  return { name: id, url: pathToFileURL(root + 'index.html').href + `?scene=${id === 'route' ? 'arrival' : id}&seed=5`, actions }; });
const dir = path.join(root, '.ghost-test', 'walk'); fs.mkdirSync(dir, { recursive: true }); const side = +(process.env.SIDE ?? 4), groups = Array.from({ length: Math.ceil(clients.length / side) }, (_, i) => clients.slice(i * side, i * side + side)); let bad = 0;
for (const [i, g] of groups.entries()) {
  const cfg = path.join(dir, `config-${g[0].name}.json`), out = path.join(dir, `out-${g[0].name}`); fs.rmSync(out, { recursive: true, force: true }); fs.writeFileSync(cfg, JSON.stringify({ timeoutMs: 0, gpuMode: process.env.GPU ?? 'auto', viewport: '1280x720', failFast: false, clients: g }));
  let text = ''; const code = await new Promise((ok) => { const p = spawn(process.execPath, [runner, 'multi', cfg, '--timeout', '0', '--out', out, '--json'], { windowsHide: true, cwd: root }); p.stdout.on('data', (d) => (text += d)); p.stderr.on('data', (d) => (text += d)); p.on('close', ok); }); fs.writeFileSync(path.join(out, 'console.txt'), text);
  const got = new Set(); for (const m of text.matchAll(/\{\\+"GHOST\\+":.*?\\+"gpu\\+":\\+".*?\\+"\}/g)) { const o = JSON.parse(m[0].replace(/\\+"/g, '"')); if (got.has(o.GHOST)) continue; got.add(o.GHOST); const fine = !o.stuck.length && !o.lost; if (!fine) bad++; console.log(`${fine ? 'PASS' : 'FAIL'}  ${o.GHOST}: ${o.stops} places, ${o.seconds} s, ${o.fps} FPS (99 of 100 frames under ${o.p99} ms, worst ${o.worst}, over 50 ms: ${o.over50}), ends in ${o.at}${fine ? '' : '  ' + JSON.stringify(o.stuck).slice(0, 600) + ' lost ' + o.lost}\n        ${o.gpu}`); }
  for (const c of g) if (!got.has(c.name)) { bad++; console.log(`FAIL  ${c.name}: no result`); } if (code) { bad++; console.log(`FAIL  ghost-test ended with ${code}`); } void i;
}
console.log(bad ? `${bad} problems` : 'All walks passed.'); process.exit(bad ? 1 : 0);
