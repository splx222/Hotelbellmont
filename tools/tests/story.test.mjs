// The whole script, scene by scene (story.mjs plays it): every line of the brief is heard, in its order, every variant too; nothing gets stuck.
//   STORY=1 … 5 plays one part of it (the parts run side by side); without it all of them.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PARTS, play } from './story.mjs';
import { line } from '../../src/story/story.js';
import { Montage, SHOTS, SPOKEN, TOLD } from '../../src/story/montage.js';
import { SCENES } from '../../src/story/scenes.js';
import { ORDER } from '../../src/story/script.js';

const G = process.env.STORY, heard = new Set(), read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')), LINES = Object.values(read('../../src/data/lines.json')).flat(), WHO = read('./story.heard.json'), num = (id) => +id.split('-').at(-1), scene = (id) => id.slice(0, id.lastIndexOf('-'));
// lines whose place is not the one in the list: variants, and talk that goes on beside something else
const FREE = /^(D8|E11|E10\.2|4\.3-01|0\.1-1[3-8]|0\.5-(08|09|1[0-7])|1\.2-(04|0[5-8])|1\.1-19|3\.6|2\.2|1\.6|2\.4|4\.3-15|6\.2-10)/;
for (const q of PARTS) if (!G || +G === q.group) test(q.name, () => {
  const { lines, bad, starts } = play(q); assert.deepEqual(bad, []); lines.forEach((l) => heard.add(l)); assert.deepEqual((WHO[q.name] ?? []).filter((id) => !lines.includes(id)), [], 'lines that were heard before'); const twice = lines.filter((l, i) => starts === 1 && lines.indexOf(l) !== i); assert.deepEqual(twice, [], 'said twice');
  const last = {}; for (const id of lines) { if (FREE.test(id)) continue; const s = scene(id); assert.ok(!(num(id) < last[s]) || starts > 1, `${id} after ${last[s]}`); last[s] = num(id); }
});
if (!G || G === '1') {
  test('every line of the script is said in one of these parts', () => { const all = new Set(Object.values(WHO).flat()), left = LINES.map((l) => l.id).filter((id) => !all.has(id) && !/^(D8|D4|0\.0)/.test(id)); assert.deepEqual(left, []); });
  test('the voice in the opening says its line whole', () => { assert.equal(SPOKEN.map((s) => s[1]).join(' '), line('0.0-01').text); });
  // slow: how much longer a recording is than planned
  for (const slow of [0, 1, 1.35]) test(`the opening is told in order and nobody talks over anybody (${slow ? 'recordings ' + slow + ' times as long' : 'only subtitles'})`, () => {
    const heard = [], plan = Object.fromEntries([...TOLD.map((q) => [q[1], q[2]]), ...SPOKEN.map((q, i) => ['0.0-01#' + i, q[2]])]), key = (id, part) => (part == null ? id : id + '#' + part), M = new Montage({ audio: { speech: { length: (id, part) => (slow ? plan[key(id, part)] * slow : null) }, say: (id, o) => heard.push([key(id, o.part), M.t]) }, ui: null }); M.ready = true; while (!M.done && M.t < 120) M.step(1 / 30);
    assert.deepEqual(heard.map((q) => q[0]), Object.keys(plan)); heard.forEach(([id, t], i) => { if (i) assert.ok(t >= heard[i - 1][1] + plan[heard[i - 1][0]] * (slow || 1), id + ' begins too early'); }); const at = heard.find((q) => q[0] === '0.0-05')[1]; assert.ok(at > SHOTS.paper && at < SHOTS.house, 'the closing over the newspaper'); assert.ok(M.t < 76, 'as long as ' + M.t.toFixed(1)); });
  test('every scene of the script can be opened by itself', () => { assert.deepEqual(['0.0', ...ORDER].filter((s) => !SCENES[s]), []); });
}
after(() => { if (process.env.KEEP) console.log(JSON.stringify([...heard])); });
