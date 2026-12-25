// Two hours in the hotel (G2, 7C): many sightings, few contacts, one or two dangers; every danger fair (D3.5); nobody is sent back to a
// save. NIGHT=0|1|2|3: one player each, about a minute; without it all of them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Wanderer } from './wanderer.mjs';
import { MIND, DIRECTOR } from '../../src/data/tuning.js';

const P = (...l) => l.map((a) => ['P', a]), PARTS = [['2.1', 25, P('f1', 'f2', 'f3', 'f4', 'f9')], ['3.1', 35, P('f1', 'f2', 'f3', 'f4', 'f9')], ['4.1', 40, P('f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f8', 'f9')], ['5.1', 20, [['S', 'f10'], ['S', 'f1'], ['S', 'f9'], ['S', 'f5']]]];
const WHO = [['normal', 11], ['calm', 12], ['nervous', 13], ['normal', 14]], only = process.env.NIGHT ? [+process.env.NIGHT] : [0, 1, 2, 3];
for (const k of only) test(`a night of a ${WHO[k][0]} player (seed ${WHO[k][1]})`, () => {
  const [nerve, seed] = WHO[k], all = { sights: 0, meets: 0, dreads: [], voices: [], log: [], wakes: 0, seen: 0 }; let keep = null, enters = 0;
  for (const [scene, min, floors] of PARTS) {
    const w = new Wanderer(scene, seed, { nerve }), G = w.G, X = w.X; for (const f of ['enter', 'load', 'restart']) if (typeof G[f] === 'function') { const was = G[f].bind(G); G[f] = (...a) => { enters++; return was(...a); }; }
    if (keep) { X.restore(structuredClone(keep.X)); w.D.body.wound = keep.wound; } const S = w.S, speak = S.speak.bind(S); S.speak = (l, o) => { if (/^D8-/.test(l.id) && !S.runs.some((r) => r.prio === 3)) all.voices.push({ id: l.id, t: X.t }); return speak(l, o); }; const put = w.H.place.bind(w.H); w.H.place = (...a) => { all.wakes++; return put(...a); };
    w.run(1); w.play(min, floors); const M = X.mind; if (M.act) M.drop(); all.sights = M.sights; all.meets = M.meets; all.dreads = M.dreads; all.log.push(...M.log.map((l) => ({ ...l, scene })), ...X.others.log.map((l) => ({ ...l, scene }))); all.seen += w.seen.length; all.met = X.others.met; all.used = M.used; all.odd = X.odd.length; all.loud = X.loud; keep = { X: X.snapshot(), wound: Math.min(1, w.D.body.wound) };
  }
  console.log(`# ${nerve}: ${all.sights} sightings, ${all.meets} contacts, ${all.dreads.length} dangers (${all.dreads.map((d) => `${d.why}: ${d.out}${d.cost ? ' > ' + d.cost : ''}`).join('; ')}), ${all.voices.length} voices, woke elsewhere ${all.wakes}, others ${JSON.stringify(all.met)}, E-UP ${all.used.up ?? 0}, E-CRAWL ${all.used.crawl ?? 0}, loud ${all.loud}, frights ${Object.entries(all.used).filter(([k]) => /^fright /.test(k)).map(([k, v]) => k.slice(7) + ' ' + v).join(', ')}`); { const n = Object.entries(all.used).filter(([k]) => /^fright /.test(k)).reduce((s, [, v]) => s + v, 0); assert.ok(n >= 6, 'the hotel frightens him: ' + n); } if (process.env.SHOW) for (const l of all.log) console.log('#', JSON.stringify(l));
  const looks = all.sights + all.met.duty + (all.used.crawl ?? 0) + (all.used.up ?? 0); assert.ok(looks >= 8, `many sightings: ${looks}`); assert.ok(all.meets >= 2 && all.meets <= 20 && all.meets <= looks, `few contacts: ${all.meets}`); const rushes = new Set(all.log.filter((l) => l.what === 'бросок на взгляд').map((l) => l.t)).size; assert.ok(all.dreads.length <= 2, `at most two dangers: ${all.dreads.length}`); assert.ok(all.dreads.length + rushes >= 1, `it does attack: ${all.dreads.length} + ${rushes}`); /* since 25 Dec 2026 the rush at a look is its usual attack */ assert.equal(enters, 0, 'no scene was loaded again');
  for (const d of all.dreads) { assert.ok(d.signs >= 2, 'two signs before it'); assert.ok(d.loud >= 1, 'one of them audible'); assert.ok(d.warned === 3 || d.out === 'безопасное место', 'three joints first'); assert.ok(d.why && d.out, 'a reason and an end'); }
  for (let i = 1; i < all.voices.length; i++) assert.ok(all.voices[i].t - all.voices[i - 1].t >= DIRECTOR.voiceEvery - 1, 'one free line in eight minutes'); assert.ok(all.odd <= DIRECTOR.oddMost); assert.ok(all.loud <= DIRECTOR.loudMost); void MIND;
});
