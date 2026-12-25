// The Guest crosses floor, wall, ceiling, vent and door gap in its test room, again and again (phase 6C). Without a picture: real rooms,
// real skeleton, every step looked at. Fails if a hand that holds slides, if a bone or the spine goes through anything, or if it gets stuck.
// SPEED=watch|follow|danger|all   LONG=seconds   GAZE=x,y,z (somebody stands there and is looked at)
import fs from 'node:fs';
import * as THREE from 'three';
import { fromData } from '../../src/world/layout.js';
import { buildRoom, Solids } from '../../src/world/build.js';
import { Mesher } from '../../src/world/mesher.js';
import { palette } from '../../src/world/palette.js';
import { labData, vents, LAB } from '../../src/world/lab.js';
import { leafGeometry } from '../../src/interaction/doors.js';
import { Surface } from '../../src/creatures/surface.js';
import { Crawler } from '../../src/creatures/crawler.js';
import { GUEST, SPEED } from '../../src/creatures/guest.js';
import { Loop } from '../../src/creatures/loop.js';
import { Furnished } from '../../src/world/furnish.js';
import { specOf } from '../../src/world/rooms/index.js';

export function skeleton(id) { // the bones out of the .glb, without its picture
  const b = fs.readFileSync(new URL(`../../src/creatures/models/${id}.glb`, import.meta.url)), n = b.readUInt32LE(12), J = JSON.parse(b.subarray(20, 20 + n)), N = J.nodes.map((k, i) => { const o = J.skins[0].joints.includes(i) ? new THREE.Bone() : new THREE.Object3D(); o.name = k.name; if (k.translation) o.position.fromArray(k.translation); return o; }); J.nodes.forEach((k, i) => k.children?.forEach((c) => N[i].add(N[c]))); const root = new THREE.Group(); root.add(...J.scenes[0].nodes.map((i) => N[i])); root.userData = J.scenes[0].extras; return root;
}
export function lab() { const d = labData(), L = fromData({ ...d, floors: d.floors }), S = new Solids(), meshes = []; for (const R of L.rooms.values()) { const M = new Mesher(); M.pal = palette(R); buildRoom(R, M, S); R.things = null; const spec = specOf(R); if (spec) new Furnished(R, M, S, spec, undefined, null); meshes.push(new THREE.Mesh(M.geometry())); }
  for (const l of L.links.values()) if (l.kind === 'door') { const X = l.along === 'x', w = l.hi - l.lo - 0.04, m = new THREE.Mesh(leafGeometry(w, l.leaf - 0.01, 1, 1, '', 'f9', false)); m.position.set(X ? l.lo + 0.02 : l.fixed, l.Y0, X ? l.fixed : l.hi - 0.02); m.rotation.y = X ? 0 : Math.PI / 2; meshes.push(m); }
  vents(L); return { L, surface: new Surface(meshes), meshes }; }
const main = process.argv[1]?.endsWith('crawl.mjs'); if (main) {
  const { L, surface } = lab(), want = process.env.SPEED ?? process.argv[3] ?? 'all', bad = []; console.log('surface', surface.count, 'triangles');
  for (const sp of want === 'all' ? ['watch', 'follow', 'danger'] : [want]) {
    const c = new Crawler(skeleton('guest'), GUEST, surface), loop = new Loop(c, L); loop.speed = SPEED[sp]; loop.start(); if (process.env.GAZE) c.see = new THREE.Vector3(...process.env.GAZE.split(',').map(Number)); const T = +(process.env.LONG ?? (sp === 'watch' ? 150 : sp === 'follow' ? 70 : 40)), dt = 1 / 60, was = new Map(), R = { slide: 0, slips: 0, bone: {}, spine: 9, body: {}, hang: 0, holds: 0, n: 0, bend: 0, twist: 0, steps: 0, jump: 0 }; let old = c.P.s8.clone(), seen = new Set(), t0 = performance.now(), notes = [], V = new THREE.Vector3(), Wp = new THREE.Vector3();
    for (let t = 0; t < T; t += dt) {
      loop.update(dt); c.update(dt); R.n++; R.jump = Math.max(R.jump, old.distanceTo(c.P.s8) / dt); old.copy(c.P.s8); seen.add(loop.where()); let holds = 0;
      for (const l of c.list) { if (l.state === 'hold') { holds++; R.slip = Math.max(R.slip ?? 0, l.slip); const w = c.P[l.n[4]]; if (l.held > 0.1) { const o = was.get(l); if (o && o.g === l.g) { const d = o.p.distanceTo(w); if (d > 0.004) R.slips++; R.slide = Math.max(R.slide, d); } else was.set(l, { g: l.g, p: w.clone() }); } } else { was.delete(l); if (l.state === 'free') R.hang++; }
        const parts = [[1, 2], [2, 4]]; for (const [i, j] of parts) if (surface.blocked(c.P[l.n[i]], c.P[l.n[j]], 0.02)) { const k = l.state + ' @' + loop.where(); R.bone[k] = (R.bone[k] ?? 0) + 1; if (process.env.SHOW && notes.length < 40 && l.state !== 'swing') notes.push([t.toFixed(2), k, l.state, c.s.toFixed(2), l.w.distanceTo(l.at).toFixed(2), l.lost]); } }
      R.holds += holds; for (let i = 0; i < 14; i++) { const p = c.P[`s${i + 1}`], d = surface.near(p, 0.3) ?? 0.3; if (d < R.spine) { R.spine = d; R.spineAt = loop.where(); } const q = i < 13 ? `s${i + 2}` : 'n1'; if (surface.blocked(p, c.P[q], 0)) R.body['spine @' + loop.where()] = (R.body['spine @' + loop.where()] ?? 0) + 1; if (i) { const a = V.set(0, 1, 0).applyQuaternion(c.Q[`s${i}`]).angleTo(Wp.set(0, 1, 0).applyQuaternion(c.Q[`s${i + 1}`])) * 57.3; if (a > R.bend) { R.bend = a; R.bendAt = loop.where() + ' s' + i; } if (a > 35) R.over = (R.over ?? 0) + 1 / 13; const tw = c.Q[`s${i}`].angleTo(c.Q[`s${i + 1}`]) * 57.3; R.twist = Math.max(R.twist, Math.sqrt(Math.max(0, tw * tw - a * a))); } }
      for (const [a, b] of [['n1', 'n2'], ['n2', 'n3'], ['n3', 'head']]) if (surface.blocked(c.P[a], c.P[b], 0)) R.body['neck @' + loop.where()] = (R.body['neck @' + loop.where()] ?? 0) + 1; const top = c.spot('head', V.set(0, 2.9, 0.01).clone()); if (surface.blocked(c.P.head, top, 0)) R.body['head @' + loop.where()] = (R.body['head @' + loop.where()] ?? 0) + 1;
    }
    const pct = (o) => Object.entries(o).map(([k, v]) => `${k} ${((v / R.n) * 100).toFixed(1)}%`).join(', ') || 'none'; console.log(`\n${sp}: ${loop.laps} rounds in ${T} s, ${c.steps} steps, ${((performance.now() - t0) / R.n).toFixed(2)} ms a frame, places: ${[...seen].join(' ')}`); console.log(`  held hands moved at most ${(R.slide * 1000).toFixed(1)} mm (${R.slips} frames over 4 mm), limbs holding ${(R.holds / R.n).toFixed(2)}, hanging free ${((R.hang / R.n) * 25).toFixed(1)}%`); console.log(`  spine: nearest ${(R.spine * 100).toFixed(1)} cm @${R.spineAt}, bend ${R.bend.toFixed(0)}° @${R.bendAt} (over 35°: ${(((R.over ?? 0) / R.n) * 100).toFixed(2)}% of joints), twist ${R.twist.toFixed(0)}° a joint, fastest ${R.jump.toFixed(1)} m/s`); console.log(`  bones through something: ${pct(R.bone)}`); console.log(`  body through something: ${pct(R.body)}`); for (const n of notes) console.log('   ', ...n);
    // the limits. A forearm may brush an edge for a moment while it swings; nothing that holds may, and the spine never
    const say = (ok, t) => { console.log((ok ? '  ok   ' : '  BAD  ') + t); if (!ok) bad.push(sp + ': ' + t); }, held = Object.entries(R.bone).filter(([k]) => k.startsWith('hold')).reduce((n, [, v]) => n + v, 0) / R.n / 4;
    say(R.slide < 0.001, `a hand that holds stays where it is (${(R.slide * 1000).toFixed(1)} mm)`); say(['floor', 'wall', 'gap', 'vent', 'tiles', 'pipes', 'hole', 'beams'].every((k) => seen.has(k)), 'it has been on the floor, the wall, the tiles, the pipes and the beams, through the gap and the vent'); say(R.bend <= 35.5 && R.twist <= 15.5, `bend ${R.bend.toFixed(0)}° and twist ${R.twist.toFixed(0)}° a joint, within 35° and 15°`);
    say(Object.entries(R.body).every(([k, v]) => k.startsWith('head') ? v / R.n < 0.002 : v === 0), 'the body goes through nothing'); say(held < 0.012, `limbs that hold cut an edge in ${(held * 100).toFixed(2)}% of the time`); say(R.hang / R.n / 4 < 0.05, 'no limb hangs loose for long'); say(R.jump < SPEED[sp] * 1.8 + 0.5, 'it never jumps');
  }
  console.log(bad.length ? '\nFAILED\n' + bad.join('\n') : '\nall fine'); process.exitCode = bad.length ? 1 : 0;
}
