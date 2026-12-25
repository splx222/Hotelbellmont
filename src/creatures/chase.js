// Two places where the script gives it to him: the man on the bed of 412 (E10.2), and the one big chase, 6.7. The chase can't be lost: what
// catches up pulls at his bag or his sleeve, says something, and lets go.
import * as THREE from 'three';
import { CHASE as C } from '../data/tuning.js';
import { Routes } from '../world/routes.js';
import { find } from './roads.js';
import { Act } from './mind.js';
import { lunge } from './frights.js';
import { Crawl } from './places.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), GRABS = ['D8-56', 'D8-54', 'D8-49', 'D8-39', 'D8-59'];
const _run = new THREE.Vector3();
// 412: he twitches, and the light is gone. It comes back for a blink: the thing that sat there stands before his face, it screams
// with a stolen voice, and it is dark again. When the lamps burn once more there is a bed, and nobody
export function* in412(M, r, S, bed) {
  const X = M.X, P = M.P, room = S.H.layout.rooms.get('f4/412'), at = { x: bed.x, y: bed.y + 1.2, z: bed.z }, log = { what: 'испуг', why: 'комната 412', room: 'f4/412' }, d = S.H.built.get('f4')?.doors.find((q) => [q.L.A.room, q.L.B?.room].includes(room) && [q.L.A.room, q.L.B?.room].some((R) => R?.corridor)); X.loud++; // Sara stays where she is (the owner, 25 Dec 2026): she hears it over the radio (story/optional.js)
  // the first twitch
  S.play('klak_3', { pos: at, vol: 1 }); r.a?.pose('unfold', 0.16); S.play('lamp_strike', { pos: { ...at, y: bed.y + 2.4 }, vol: 0.9 }); yield 0.13; if (room.light) room.light.black = 1.2; M.D.body.fail = 0; S.play('unfold', { pos: at, vol: 1.1 }); S.play('klak_fast', { pos: at, vol: 0.9, delay: 0.12 }); yield 0.05;
  const got = yield* lunge(M, room, { soft: true, hush: 0.95, show: 0.62, after: 2.7, dark() { r.a?.away(); if (d && !d.shut) { d.want = 1; d.open = 1; d.at = 1; d.set?.(); S.play('door_slam', { pos: d.center.clone(), vol: 0.35 }); } },
    cry() { S.play('scream412', { pos: { x: P.pos.x, y: P.pos.y + 1.7, z: P.pos.z }, vol: 1.1 }); S.v.cried412 = S.t; log.cried = 1; } }); void got;
  r.a?.away();
  // it leaves over the ceiling while he sees nothing; then the tubes try, and catch
  for (let i = 0; i < 8; i++) S.play(`spur_${i % 3}`, { pos: { x: bed.x - i * 0.35, y: bed.y + 2.5, z: bed.z - i * 0.5 }, vol: 0.7 * 0.88 ** i, delay: i * 0.075 }); S.play('grilleRattle', { pos: { ...at, y: bed.y + 2.5 }, vol: 0.6, delay: 0.65 });
  if (room.light) { for (const [off, on] of [[0.9, 0.06], [0.3, 0.05], [0.7, 0.09]]) { room.light.black = off; yield off + on; S.play('lamp_strike', { pos: { ...at, y: bed.y + 2.4 }, vol: 0.6 }); } } S.play('tube', { vol: 0.35 }); M.D.body.fail = 1; M.away(); log.out = 'исчезло'; M.write(log); X.met = X.t;
}
export const chase = (M, S) => { S.v.grabs ??= 0; return new Act(M, '6.7', pursue(M, S), { area: M.H.area }); };
function* pursue(M, S) {
  const H = M.H, P = M.P, F = M.flesh; let graph = null, key = ''; const map = () => { const l = H.zero.pieces.map((p) => p.area).filter((a) => H.built.has(a)), k = l.join() + (H.moved ?? 0); if (k !== key) { key = k; graph = new Routes(H.layout, l); graph.up = graph.nodes.filter((n) => n.kind === 'ceiling' && n.cell.room.corridor); } return graph; };
  const from = (p) => map().up.reduce((a, b) => (dist(b, p) < dist(a, p) ? b : a), map().up[0]), may = (n) => (n.kind === 'ceiling' || n.kind === 'way') && n.cell.room.corridor;
  // it begins behind him, where the corridor goes deeper and it is dark
  while (true) {
    S.v.chase = null; M.out = null; if (H.riding || !map().up.length) { yield 0.5; continue; } const at = { x: P.pos.x, y: P.pos.y + 2.2, z: P.pos.z }, me = from(at), deep = H.zero.pieces, i = deep.findIndex((p) => p.area === S.area); if (i < 0) { yield 0.5; continue; }
    const back = map().up.filter((n) => { const d = dist(n, at), k = deep.findIndex((p) => p.area === n.cell.room.area); return d > C.from[0] && d < C.from[1] && k >= i && !(M.X.looks(n.x, n.y - 0.3, n.z, 0.9, 30)); }).sort((a, b) => dist(b, at) - dist(a, at)); let way = null; for (const n of back.slice(0, 5)) { const w = find(n, me, may); if (!w) continue; const l = []; let m = 0; for (const q of w) { if (l.length) m += dist(q, l.at(-1)); l.push(q); if (m > C.lay) break; } if (m > C.lay) { way = l; break; } } if (!way) { yield 0.4; continue; }
    const moved = H.moved ?? 0; if (F) { yield* F.prepare([...new Set([...way, me].map((n) => n.cell.room))]); if ((H.moved ?? 0) !== moved || !(yield* F.lay(way))) { F.hide(); F.skin.dispose(); yield 0.3; continue; } }
    const w = new Crawl(M, way); M.out = w; const run = S.play('guest_chase', { pos: () => { const h = M.head() ?? P.pos; return _run.set(h.x, h.y, h.z); }, vol: 0.4, loop: true, fade: 0.3 }); let end = false, think = 0, slow = 0, tock = 0, beat = 0;
    yield (dt) => {
      if ((H.moved ?? 0) !== moved || H.riding) { end = 'moved'; return true; } const h = M.head(), d = M.flat(h); S.v.chase = { x: h.x, y: h.y, z: h.z }; w.to(w.len, d > C.far ? C.quick : Math.max(C.slow, Math.min(C.quick, P.speed * 0.94))); w.step(dt); if ((tock -= dt) <= 0) { tock = 0.18 + Math.min(0.5, d * 0.05); S.play(`klak_${beat++ % 8}`, { pos: h, vol: 0.6, rand: 0.05 });  } slow = d > C.lost ? slow + dt : 0; if (slow > 4 && !M.seen(0.9)) { end = 'left'; return true; }
      if (d < C.reach && P.pos.y > h.y - 3) { end = 'grab'; return true; }
      if ((think -= dt) <= 0 && w.len - w.s < 2.4 && (!F || F.skin.ready)) { think = 0.12; const last = from(w.way.at(-1)), to = from({ x: P.pos.x, y: P.pos.y + 2.2, z: P.pos.z }), p = last === to ? null : find(last, to, may), l = []; let m = 0; for (const n of p?.slice(1) ?? []) { if (F && !F.rooms.includes(n.cell.room)) { F.want([n.cell.room, last.cell.room, M.X.cell?.room ?? n.cell.room]); break; } m += dist(n, l.at(-1) ?? last); l.push(n); if (m > 2.2) break; } if (l.length) w.add(l); } return false;
    };
    run?.stop?.(0.2); if (end === 'grab') { S.v.grabs++; P.shake = 0.8; S.play('cloth', { vol: 0.5 }); S.play('thud', { vol: 0.6, lp: 700 }); P.vel.x *= 0.1; P.vel.z *= 0.1; if (S.v.grabs === 1 && S.D.body.wound < 1) S.D.body.hurt(1, 'armL'); else S.D.body.struck('torso'); /* one wound at most in here */ const id = GRABS[(S.v.grabs - 1) % GRABS.length], h = { ...M.head() }; if (!S.now && !S.heard[id]) S.speak(S.line(id), { from: { x: h.x, y: h.y, z: h.z }, via: 'person', vol: 1.1 }); S.dark(0.35); yield 0.3; }
    M.out = null; F?.hide(); if (end === 'moved' && F) F.skin.dispose(); S.v.chase = null; yield end === 'grab' ? C.rest : 0.4;
  }
}
