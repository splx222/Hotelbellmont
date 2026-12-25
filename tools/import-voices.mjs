// The finished recordings become the voices of the game: node tools/import-voices.mjs [NAME …]
// Reads recording/Voices/NAME.mp3 (or .wav, .m4a, .ogg; NAME_1, NAME_2 … are parts of one recording, NAME_take2 … other takes), finds the lines in
// it, brings all voices to one loudness (a whisper stays under it, a shout above), and writes public/assets/audio/voice/NAME.js. Chrome does the
// reading and packing: nothing else has to be installed. recording/cuts.json says where each line stands, in seconds of its recording:
// { "0.1-09": [12.4, 15.1], "1.1-02": { "take": 2 } }. A line that isn't in it is looked for by its length (audio-cut.mjs).
// recording/check.html plays every line beside its text.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { islands, align } from './audio-cut.mjs';
import { readLines } from './voice-lines.mjs';
import { SPOKEN } from '../src/story/montage-text.js';

const root = fileURLToPath(new URL('../', import.meta.url)), args = process.argv.slice(2), dir = args.find((a) => a.startsWith('--from='))?.slice(7) ?? (fs.existsSync(root + 'recording/Voices') ? root + 'recording/Voices' : root + 'recording/finished/voices'), out = args.find((a) => a.startsWith('--to='))?.slice(5) ?? root + 'public/assets/audio/voice', only = args.filter((a) => !a.startsWith('--')), RATE = 24000, LEVEL = -21;
// what the owner's files are called, where that isn't the name of the voice
const ALSO = { DANIELMORROW: 'DANIEL', TAPEVISITOR: 'TAPE_VISITOR', TAPEWOMAN: 'TAPE_WOMAN', TAPECHILD: 'TAPE_CHILD', MAN311: 'MAN_311', MAN412: 'MAN_412', POOL_COLLEGUE: 'POOL_COLLEAGUE', NARRATOR_IN_THE_BEGGINING: 'NARRATOR' };
// how it is spoken (voice-direction.json) decides how far a line may lie from that loudness, in dB
const TAGS = JSON.parse(fs.readFileSync(root + 'tools/voice-direction.json', 'utf8')), meant = (id) => { const t = TAGS[id] ?? ''; return /whisper/.test(t) ? -4 : /shout|scream/.test(t) ? 3.5 : /faint|weak|sleepy/.test(t) ? -2.5 : /quiet|soft|gentle|tender|lullaby/.test(t) ? -1.5 : /calling|angry|desperate|terrified|alarmed/.test(t) ? 1.5 : 0; }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const files = fs.readdirSync(dir).filter((f) => /\.(mp3|wav|m4a|ogg|flac)$/i.test(f)), names = new Map(), lines = readLines(), byVoice = {};
for (const l of lines) (byVoice[l.voice] ??= []).push(l.id === '0.0-01' ? SPOKEN.map((q, i) => ({ id: `0.0-01#${i}`, text: q[1] })) : l); for (const k in byVoice) byVoice[k] = byVoice[k].flat();
for (const f of files) { const n = path.parse(f).name, m = n.match(/^(.+?)(?:_take(\d+))?(?:_(\d+))?$/i), say = m[1].toUpperCase().replace(/ /g, '_'), key = Object.keys(byVoice).find((k) => k === (ALSO[say] ?? say)); if (/breath/i.test(n)) continue; /* those are sounds */ if (!key) { console.log(`? ${f}: no voice of this name`); continue; } if (only.length && !only.includes(key)) continue; const T = names.get(key) ?? new Map(); names.set(key, T); const t = +(m[2] ?? 1); (T.get(t) ?? T.set(t, []).get(t)).push([+(m[3] ?? 0), path.join(dir, f)]); }
if (!names.size) { console.log(`No recordings yet in ${path.relative(root, dir) || dir}. The game goes on with subtitles.`); process.exit(0); }
let fix = {}; if (!args.some((a) => a.startsWith('--from='))) try { fix = JSON.parse(fs.readFileSync(root + 'recording/cuts.json', 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] }), page = await browser.newPage(); await page.route('http://localhost:1/**', (r) => { const u = decodeURIComponent(new URL(r.request().url()).pathname.slice(1)); return u ? r.fulfill({ body: fs.readFileSync(u), contentType: 'application/octet-stream' }) : r.fulfill({ body: '<title>-</title>', contentType: 'text/html' }); }); await page.goto('http://localhost:1/');
for (const f of ['loudness', 'audio-pack']) await page.addScriptTag({ content: fs.readFileSync(root + `tools/${f}.js`, 'utf8') }); const report = [], index = readIndex();
function readIndex() { try { const g = {}; new Function('globalThis', 'HB_VOICE', fs.readFileSync(path.join(out, 'index.js'), 'utf8').replace('globalThis.HB_VOICE ??= {}', 'HB_VOICE')).call(null, g, (g.HB_VOICE = {})); return { index: g.HB_VOICE.index ?? {}, sounds: g.HB_VOICE.sounds ?? {} }; } catch (e) { return { index: {}, sounds: {} }; } }
for (const [name, takes] of names) {
  const L = byVoice[name], pack = {}, cuts = new Map(); let pieces = '';
  for (const [t, parts] of [...takes].sort((a, b) => a[0] - b[0])) {
    const rms = await page.evaluate(([urls, key, rate]) => PACK.open(key, urls, rate), [parts.sort((a, b) => a[0] - b[0]).map((q) => 'http://localhost:1/' + encodeURIComponent(q[1])), name + t, RATE]), isles = islands(rms), given = L.every((l) => Array.isArray(fix[l.id])), a = given ? { cuts: L.map((l) => [...fix[l.id], 0]) } : align(isles, L.map((l) => l.text)); pieces += ` take ${t}: ${(rms.length / 100).toFixed(0)} s, ${isles.length} pieces;`;
    if (!a.cuts) { console.log(`! ${name} take ${t}: ${a.why}`); continue; } L.forEach((l, i) => (cuts.get(l.id) ?? cuts.set(l.id, []).get(l.id)).push({ take: t, cut: a.cuts[i] }));
  }
  if (!cuts.size) continue; const jobs = L.map((l) => { const F = fix[l.id]; if (Array.isArray(F)) return { id: l.id, key: name + 1, from: F[0], to: F[1], doubt: 0 }; const all = cuts.get(l.id), first = all[0], q = (F?.take && all.find((c) => c.take === F.take)) || (first.cut[2] > 0.9 && [...all].sort((a, b) => a.cut[2] - b.cut[2])[0]) || first; return { id: l.id, key: name + q.take, from: Math.max(0, q.cut[0] - 0.03), to: q.cut[1] + 0.09, doubt: F ? 0 : q.cut[2] }; });
  const loud = await page.evaluate(([q, rate]) => PACK.loud(q, rate), [jobs, RATE]), sorted = [...loud].sort((a, b) => a - b), mid = sorted[sorted.length >> 1]; jobs.forEach((j, i) => { const m = meant(j.id); j.gain = LEVEL + m + clamp((loud[i] - mid - m) * 0.25, -1.5, 1.5) - loud[i]; });
  for (let i = 0; i < jobs.length; i += 12) for (const [id, sec, data, at] of await page.evaluate(([q, rate]) => PACK.cut(q, rate), [jobs.slice(i, i + 12), RATE])) { pack[id] = data; jobs.find((j) => j.id === id).at = at; index.index[id] = [`voice/${name}`, +sec.toFixed(2)]; }
  const code = `(globalThis.HB_VOICE ??= {})['voice/${name}'] = ${JSON.stringify(pack)};\n`; fs.writeFileSync(path.join(out, name + '.js'), code); const bad = jobs.filter((j) => j.doubt > 0.9); console.log(`${name}: ${jobs.length} lines, ${(code.length / 1024).toFixed(0)} KB;${pieces} loudness ${Math.min(...jobs.map((j) => j.at)).toFixed(1)} … ${Math.max(...jobs.map((j) => j.at)).toFixed(1)}; to listen to: ${bad.length ? bad.map((j) => j.id).join(' ') : 'none'}`); for (const j of jobs) report.push({ ...j, name, text: L.find((l) => l.id === j.id).text });
  await page.evaluate(() => PACK.close());
}
fs.writeFileSync(path.join(out, 'index.js'), `(globalThis.HB_VOICE ??= {}).index = ${JSON.stringify(index.index)}; HB_VOICE.sounds = ${JSON.stringify(index.sounds)};\n`); await browser.close();
if (!args.some((a) => a.startsWith('--to='))) {
  const row = (j) => `<tr${j.doubt > 0.9 ? ' class=bad' : ''}><td>${j.id}<td><button data-p="${j.name}" data-i="${j.id}">▶</button><td>${j.text}<td>${j.from.toFixed(2)} – ${j.to.toFixed(2)}`;
  fs.writeFileSync(root + 'recording/check.html', `<!doctype html><meta charset=utf-8><title>Check the cuts</title><style>body{font:16px Georgia,serif;background:#f3ecdd;color:#2a2019;max-width:900px;margin:24px auto;padding:0 16px}td{border-top:1px solid #d5c8b0;padding:5px 8px;vertical-align:top}.bad{background:#f0d5c5}button{font:inherit;cursor:pointer}</style><h1>Check the cuts</h1><p>Every line as the game will play it. Coloured rows fit their text badly: listen to those first.</p>${[...names.keys()].map((n) => `<h2>${n}</h2><table>${report.filter((j) => j.name === n).map(row).join('')}</table>`).join('')}<script>const A=new Audio(),load=p=>new Promise(ok=>{if(globalThis.HB_VOICE?.['voice/'+p])return ok();const s=document.createElement('script');s.src='../public/assets/audio/voice/'+p+'.js';s.onload=ok;document.head.append(s)});document.onclick=async e=>{const b=e.target.closest('button');if(!b)return;await load(b.dataset.p);A.src='data:audio/ogg;base64,'+HB_VOICE['voice/'+b.dataset.p][b.dataset.i];A.play()}</script>`);
  const { execFileSync } = await import('node:child_process'); execFileSync(process.execPath, ['--no-warnings', root + 'tools/level-voices.mjs'], { stdio: 'inherit' }); // each line as loud over the wireless as in the room
  console.log(`${report.length} lines. Listen: recording/check.html. Then: npm run build:file`);
}
