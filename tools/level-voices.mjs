// A wireless, a wall or a small loudspeaker changes how loud a voice seems, and each voice differently: one with much in the middle comes out 6 dB louder
// than another. So every line is played through every way it can be heard (the game's own chain, src/audio/voices.js) and measured, and what is needed to
// bring it back stands beside it in public/assets/audio/voice/index.js: [pack, seconds, { radio: -4.2, … }] in dB. tools/import-voices.mjs calls this.
//   node tools/level-voices.mjs
import { createServer } from 'vite'; import { chromium } from 'playwright-core'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import { readLines } from './voice-lines.mjs';
const root = fileURLToPath(new URL('../', import.meta.url)), file = path.join(root, 'public/assets/audio/voice/index.js'), t0 = Date.now(), g = {};
// how it should sound against the same line said in the room: a wall and a shaft take something away, and are meant to
const WAYS = { radio: 0, phone: 0, speaker: 0, television: -1, tape: 0, vent: -2, door: -2.5 };
new Function('HB_VOICE', fs.readFileSync(file, 'utf8').replace('globalThis.HB_VOICE ??= {}', 'HB_VOICE'))(g);
const plain = new Set(readLines().filter((l) => l.who === 'Даниэль' && l.type !== 'imitation').map((l) => l.id)), ids = Object.keys(g.index).filter((id) => !plain.has(id) && id !== '7.1a-04');
const server = await createServer({ root, configFile: root + 'vite.config.js', server: { port: 5300 + (process.pid % 600), open: false, hmr: false }, logLevel: 'silent' }); await server.listen(); const url = server.resolvedUrls.local[0], browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
const work = async (list) => { const page = await browser.newPage(); await page.route('**/level.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>.</title>' })); await page.goto(url + 'level.html'); await page.addScriptTag({ content: fs.readFileSync(root + 'tools/loudness.js', 'utf8') });
  return page.evaluate(async ([list, ways]) => {
    const { Voices } = await import('/src/audio/voices.js'), R = 48000, V = new Voices({ ctx: new OfflineAudioContext(1, 1, R), deep: 0 }), out = {}; await V.open(); for (const id in V.index) V.index[id].length = 2;
    const run = async (b, q) => { const c = new OfflineAudioContext(1, b.length + 4800, R), s = c.createBufferSource(), a = c.createGain(), l = c.createBiquadFilter(); s.buffer = b; a.gain.value = q.vol; l.type = 'lowpass'; l.Q.value = 0.5; l.frequency.value = q.lp ?? 20000; (q.fx ? q.fx(c, s) : s).connect(a); a.connect(l); l.connect(c.destination); s.start(); return LOUD.whole((await c.startRendering()).getChannelData(0), R); };
    for (const id of list) { const b = await V.buffer(id); if (!b) continue; const dry = await run(b, V.manner(id, {})), o = {}; for (const [via, off] of Object.entries(ways)) { const d = dry + off - (await run(b, V.manner(id, { via }))); if (Number.isFinite(d) && Math.abs(d) >= 0.5) o[via] = +Math.max(-12, Math.min(9, d)).toFixed(1); } out[id] = o; }
    return out;
  }, [list, WAYS]); };
const n = 3, all = Object.assign({}, ...(await Promise.all(Array.from({ length: n }, (_, k) => work(ids.filter((_, i) => i % n === k)))))); await browser.close(); await server.close();
for (const id in g.index) { g.index[id].length = 2; if (all[id] && Object.keys(all[id]).length) g.index[id].push(all[id]); }
fs.writeFileSync(file, `(globalThis.HB_VOICE ??= {}).index = ${JSON.stringify(g.index)}; HB_VOICE.sounds = ${JSON.stringify(g.sounds)};\n`);
for (const via in WAYS) { const v = Object.values(all).map((o) => o[via] ?? 0).sort((a, b) => a - b); console.log(via.padEnd(11), 'corrected by', v[0], '…', v.at(-1), 'dB, half of them around', v[v.length >> 1]); } console.log(Object.keys(all).length, 'lines,', ((Date.now() - t0) / 1000).toFixed(0), 's');
