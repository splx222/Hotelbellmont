// Every sound of recording/sounds.txt has a key in the game, every key can be made and is a sound, and something in the game plays it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from '../../src/audio/sounds.js';
import { MAP } from '../sound-map.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url)), names = [...fs.readFileSync(root + 'recording/sounds.txt', 'utf8').matchAll(/^([a-z0-9_]+)\.mp3/gm)].map((m) => m[1]);
const src = []; const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js') && !/[\\/]audio[\\/](sounds|beings|more|recipes)\.js$/.test(p)) src.push(fs.readFileSync(p, 'utf8')); } }; walk(root + 'src'); const all = src.join('\n');
const keys = (n) => { const k = MAP[n] ?? n; if (k.endsWith('*')) return S.keys().filter((q) => q.startsWith(k.slice(0, -1))); return S.has(k) ? [k] : S.keys().filter((q) => q.replace(/_\d$/, '') === k); };
test('every sound can be made: numbers all through, loud enough, never over the top', () => { for (const k of S.keys()) { const d = S.generate(k); let m = 0; for (const v of d) { assert.ok(Math.abs(v) <= 1.001, k + ' breaks'); m = Math.max(m, Math.abs(v)); } assert.ok(m > 0.05, k + ' is silent'); } });
test('every sound of the list has its place', () => { assert.ok(names.length > 190); const no = names.filter((n) => !keys(n).length); assert.deepEqual(no, []); });
test('something in the game plays each of them', () => { const no = names.filter((n) => { const k = MAP[n] ?? n, base = k.replace(/_?\*$/, ''); if (base.startsWith('step_')) return !all.includes('`step_${surface}_'); return !(new RegExp(`['"\`]${base}(['"\`]|_)|\\b${base}: 0\\.`).test(all)); }); assert.deepEqual(no, []); });
