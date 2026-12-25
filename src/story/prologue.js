// The Prologue after the drive (E1): the entrance, the front desk, the plan of the hotel, and the group that splits up.
import { data } from '../world/hotel.js';

import { V, E, N, W } from './bits.js';
export const Y = Object.fromEntries(data.floors.map((f) => [f.area, f.y]));
export const DESK = { x: 3.72, y: 0, z: 6.95, yaw: E }, DOORS = 'out:1';
// what stands in the forecourt when the car has stopped
export const CAR = { thomas: { x: 15.1, y: 0, z: 33.1, yaw: N }, elliot: { x: 17.2, y: 0, z: 32.3, yaw: N + 0.3 }, sara: { x: 14.6, y: 0, z: 35.4, yaw: N - 0.4 } };
const team = (S, at) => Object.entries(at).map(([id, p]) => { const a = S.cast.take(id); if (!a.here) a.put(p.x, p.y, p.z, p.yaw); return a; });
// everybody to their places, each a moment after the other
function* gather(r, at, max = 16) { const S = r.S, l = Object.entries(at); for (const [id, p] of l) { const a = S.cast.take(id); if (!a.here) a.put(p.x, p.y, p.z, p.yaw); else a.go(p, { yaw: p.yaw }); a.rove = 2.6; yield 0.35; } let t = 0; yield (dt) => (t += dt) > max || l.every(([id]) => !S.cast.get(id)?.walking); }
const windows = (S) => { const P = S.P, f = P.forward; return S.area === 'out' && f.y > 0.12 && P.pos.z < 44 && Math.abs(P.pos.x + f.x * ((P.pos.z - 21) / Math.max(0.1, -f.z)) - 14) < 16 && f.z < -0.3; };
const has = (S, w) => S.D.has(w);

const past1 = (S) => S.area !== 'f1' && S.area !== 'out' && S.area !== null; // he has gone on without the others
// in the car (story/ride.js); points in its own metres
const DAN = { x: -0.17, y: 1.22, z: -0.66 }, AHEAD = null, SEA_SIDE = { x: -9, y: 1.2, z: 6 }, ISLAND = { x: -5, y: 1.1, z: 9 }, RADIO = { x: 0, y: 0.83, z: 0.68 }, at = (id) => ({ thomas: { x: -0.37, y: 1.25, z: 0.1 }, elliot: { x: 0.37, y: 1.24, z: 0.1 }, sara: { x: 0.38, y: 1.17, z: -0.74 } })[id];
export const PROLOGUE = [
  // ---------------- 0.1 ----------------
  { id: '0.1', when: () => false, *play(r, S) {
    const F = S.G.film, { thomas: T, elliot: El, sara: Sa } = F.riders, radio = () => F.car.localToWorld(V(0, 0.83, 0.66)), from = { from: radio }, look = (...l) => () => { for (const [a, p] of l) a.look(p); };
    // the talk about the hotel's stories
    yield 4; El.look(at('thomas')); yield 0.5; yield* r.say('0.1-01', { gap: 0.6 }); yield* r.talk('0.1-02', look([El, { x: -0.1, y: 1.2, z: 0.6 }]), ['0.1-03', { gap: 0.6 }], look([Sa, at('elliot')]), '0.1-04', look([El, { x: 0.05, y: 1.18, z: -0.6 }]), '0.1-05', look([T, { x: 0.2, y: 1.2, z: 0.6 }]), '0.1-06', look([El, at('thomas')], [T, AHEAD]), ['0.1-07', { gap: 0.9 }], look([T, { x: 0.02, y: 1.38, z: 0.75 }]), ['0.1-08', { gap: 1 }]); for (const a of [T, El, Sa]) a.look(AHEAD); El.look({ x: 5, y: 1.1, z: 5 });
    // the photograph
    yield 2; F.held = true; yield 1.5; yield* r.talk('0.1-09', look([Sa, { x: -0.3, y: 1.05, z: -0.4 }]), '0.1-10', '0.1-11'); F.held = false; El.look({ x: 0, y: 1.2, z: -0.5 }); yield* r.say('0.1-12', { gap: 1 }); Sa.look({ x: 7, y: 1.2, z: 2 }); El.look(AHEAD);
    // while he goes on looking round the car
    { let t = 0, about = 0, last = S.P.yaw - F.at.yaw, hers = 0, his = 0; yield (dt) => { t += dt; const y = S.P.yaw - F.at.yaw; about += Math.abs(y - last); last = y; if (F.sees(at('sara'), 0.55)) hers += dt; if (F.sees(at('elliot'), 0.3)) his += dt; return t > 8 || (t > 2 && about > 0.5 && (hers > 0.8 || his > 1.6 || t > 5)); };
      if (about > 0.5) { /* the script has two of them, the second as «другой вариант»: whoever he looks at more (the owner, 25 Dec 2026: a shorter drive) */ if (hers >= his) { Sa.look(DAN); yield* r.talk('0.1-13', '0.1-14', ['0.1-15', { gap: 1 }]); Sa.look({ x: 7, y: 1.1, z: 3 }); } else { El.look(at('thomas')); yield* r.talk('0.1-16', '0.1-17', ['0.1-18', { gap: 1 }]); El.look({ x: 5, y: 1.1, z: 4 }); } } }
    // the island comes in sight
    F.arriveIn(['19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30'], 9); yield 1.6; El.look(ISLAND); yield 0.8; yield* r.talk('0.1-19', look([T, AHEAD]), '0.1-20', look([Sa, ISLAND]), '0.1-21', look([Sa, at('elliot')]), '0.1-22', '0.1-23', '0.1-24', look([El, AHEAD]), '0.1-25', look([Sa, at('thomas')]), ['0.1-26', { gap: 2 }], look([El, { x: 0, y: 1.2, z: -0.3 }]), '0.1-27', look([T, { x: 0.02, y: 1.38, z: 0.75 }]), '0.1-28', '0.1-29', look([T, AHEAD], [El, AHEAD]), '0.1-30');
    // rain and music, and then the wireless
    yield 1; Sa.look(SEA_SIDE); El.look(ISLAND); F.hold = F.line.E - 70; let t = 0; yield (dt) => (t += dt) > 6 && F.s > F.line.J + 25; F.music = 0; S.play('car_radio_shift', { pos: radio(), vol: 0.35, dur: 1.1 }); yield 0.9; for (const a of [El, T]) a.look(RADIO); Sa.look(RADIO); yield* r.say('0.1-31', { ...from, gap: 0.1 }); S.play('static', { pos: radio(), vol: 0.4, dur: 1.3 }); yield 1.2; yield* r.say('0.1-32', { ...from, gap: 0.3 }); S.play('static', { pos: radio(), vol: 0.3, dur: 0.8 }); yield 0.7; F.music = 1; yield 1.4;
    El.look(at('thomas')); yield* r.talk('0.1-33', look([T, AHEAD]), ['0.1-34', { gap: 1.2 }], look([Sa, { x: 0.03, y: 0.5, z: 0.55 }]), ['0.1-35', { gap: 1.4 }]); El.look({ x: 0.03, y: 0.55, z: 0.6 }); Sa.look(at('thomas')); yield 2.6; El.look(AHEAD); Sa.look(AHEAD); F.hold = 1e9;
    // through the rock, and behind it stands the hotel
    yield () => F.stage && F.s > 27; F.lit = 0; El.look({ x: 0.2, y: 1.3, z: 9 }); yield () => F.stopped; F.music = 0; yield 1.6;
    El.look({ x: 0.1, y: 1.35, z: 9 }); yield* r.say('0.1-36', { gap: 0.8 }); yield* r.talk('0.1-37', ['0.1-38', { gap: 2.6 }]); S.play('carDoor', { vol: 0.5 }); yield 0.5; S.play('carDoor', { vol: 0.35, rate: 0.95 }); F.over = true;
  } },
  // ---------------- 0.2 ----------------
  { id: '0.2', when: (S) => !S.G.film && (S.area === 'out' || S.in('f1/hall', 'f1/lobby')), first: (S) => team(S, CAR), with: null, *play(r, S) {
    r.hush(); const [T, El, Sa] = team(S, CAR); T.look(() => V(14, 3, 21)); yield 1.5; yield () => S.P.pos.z < 34.4 || r.t > 14 || S.in('f1/hall');
    T.look(null); T.go({ x: 13.5, y: 0, z: 23.2 }, { yaw: N }); yield 1.2; El.go({ x: 15.6, y: 0, z: 23.8 }, { yaw: N }); yield 1.4; Sa.go({ x: 12.2, y: 0, z: 24.6 }, { yaw: N - 0.5 }); let t = 0; yield (dt) => (t += dt) > 30 || (!T.walking && S.dist(14, 21) < 5.5) || S.in('f1/hall', 'f1/lobby');
    const d = S.door(DOORS); if (d && !d.want) { S.play('latch', { pos: V(14, 1.1, 21), vol: 0.5 }); d.want = 1; } S.play('dishes', { pos: V(9, 1, 2), vol: 0.5, lp: 2600, ref: 5 }); yield 0.8; yield* gather(r, { thomas: { x: 13.4, y: 0, z: 17.2, yaw: N }, elliot: { x: 15.4, y: 0, z: 18.3, yaw: N }, sara: { x: 12.1, y: 0, z: 18.8, yaw: N } }, 9);
    yield () => S.in('f1/hall', 'f1/lobby') || S.dist(14, 21) < 3; r.aloud(); S.play('dishes', { pos: V(9, 1, 2), vol: 0.45, lp: 2600, ref: 5 }); yield 1.2; El.look(V(9, 1, 2)); El.pose('listen', 0.6); yield* r.say('0.2-05', { gap: 0.7 }); El.look(Sa); Sa.turn(El).look(El); yield* r.say('0.2-06'); yield* r.say('0.2-07', { gap: 0.8 }); El.pose('stand', 0.6); T.turn(El).look(El); yield* r.say('0.2-08', { gap: 0.8 }); T.look(() => S.P.eyePos); yield* r.say('0.2-09', { gap: 1.4 }); T.look(null); yield* r.say('0.2-10');
  } },
  { id: '0.2 windows', type: 'context', until: '0.3', when: (S) => S.t > 6 && windows(S), *play(r) { yield 0.8; yield* r.say('0.2-01'); } },
  { id: '0.2 doors', type: 'context', until: '0.3', when: (S) => S.t > 4 && S.area === 'out' && S.looks(V(14, 1.4, 21.2), 0.16, 26), *play(r) { yield 0.6; yield* r.talk('0.2-02', '0.2-03'); } },
  { id: '0.2 late', type: 'context', until: '0.3', when: (S) => S.t > 55 && S.area === 'out', *play(r) { yield* r.say('0.2-04'); } },
  // ---------------- 0.3 ----------------
  { id: '0.3', after: ['0.2'], leave: past1, when: (S) => S.in('f1/lobby') && S.dist(6.2, 6.8) < 8, first: (S) => team(S, { thomas: { x: 13.4, y: 0, z: 17.2, yaw: N }, elliot: { x: 15.4, y: 0, z: 18.3, yaw: N }, sara: { x: 12.1, y: 0, z: 18.8, yaw: N } }), *play(r, S) {
    r.hush(); const R = S.cast.take('registrar', { pose: 'desk' }); if (!R.here) R.put(DESK.x, 0, DESK.z, DESK.yaw); if (R.rig) R.rig.blinks = false; R.face('smile', 0); yield* gather(r, { thomas: { x: 6.15, y: 0, z: 6.9, yaw: W }, elliot: { x: 6.7, y: 0, z: 5.3, yaw: W }, sara: { x: 6.8, y: 0, z: 8.5, yaw: W } }, 14); const T = S.cast.get('thomas'), El = S.cast.get('elliot'), Sa = S.cast.get('sara'); r.with = () => S.dist(5.5, 6.8) < 9 && S.area === 'f1'; r.aloud();
    R.look(T); for (const a of [T, El, Sa]) a.look(R); yield* r.talk('0.3-01', '0.3-02', '0.3-03', '0.3-04', '0.3-05', ['0.3-06', { gap: 0.6 }]);
    S.X.turn('regopen'); R.look(V(4.4, 1.1, 6.5)); S.play('paper', { pos: V(4.4, 1.1, 6.5), vol: 0.5 }); yield 1.1; S.play('paper', { pos: V(4.4, 1.1, 6.5), vol: 0.4 }); yield 1; R.look(T); yield* r.say('0.3-07', { gap: 0.9 }); R.look(Sa); yield* r.talk('0.3-08', ['0.3-09', { gap: 0.7 }]); yield 0.4; R.look(El); yield* r.say('0.3-10', { gap: 1.1 }); yield* r.talk('0.3-11', ['0.3-12', { gap: 1 }]);
    R.look(() => S.P.eyePos); yield* r.say('0.3-13', { gap: 0.4 }); if (R.rig) { R.rig.blink(); R.rig.blinks = true; } yield 0.7; yield* r.talk('0.3-14', ['0.3-15', { gap: 0.8 }]); yield* r.say('0.3-16', { gap: 0.6 }); R.look(Sa); yield 1.2; yield* r.say('0.3-17', { gap: 3 });
    R.look(T); yield* r.talk('0.3-18', '0.3-19'); R.look(El); yield* r.talk('0.3-20', ['0.3-21', { gap: 0.9 }]);
    // the title of the game in one gesture: he looks up, and the smile goes
    R.look(V(DESK.x + 0.5, 4.2, DESK.z)); yield 0.9; R.face('', 0.5); yield 2; yield* r.say('0.3-22', { gap: 0.7 }); R.look(() => S.P.eyePos); yield* r.say('0.3-23', { gap: 0.6 }); R.face('smile', 0.4); yield* r.say('0.3-24', { gap: 0.5 });
    for (const a of [T, El, Sa]) a.look(null); T.turn({ x: 14, z: 0 }); El.look(T); const at = V(DESK.x, 1.5, DESK.z), P = S.P; let t = 0; yield (dt) => !S.looks(at, 0.95, 30) || (t += dt) > 2.2;
    if (S.looks(at, 0.95, 30)) { const e = P.eyePos, y = P.yaw; void y; const aside = V(e.x + 3, 1.5, e.z - 6); P.lookAtPoint?.(aside, 0.7); let k = 0; yield (dt) => !S.looks(at, 0.95, 30) || (k += dt) > 1.4; if (S.looks(at, 0.95, 30)) { S.dark(0.4, 'f1/lobby'); yield 0.12; } } S.cast.drop('registrar'); r.v = 1;
  }, after_(S) { S.v.desk = S.t; S.cast.drop('registrar'); } },
  { id: '0.3 empty', type: 'context', after: ['0.3'], until: '1.1', when: (S) => S.in('f1/lobby') && S.dist(5.6, 6.6) < 2 && S.t - S.v.desk > 4, *play(r, S) { yield* r.say('0.3-25', { gap: 1.6 }); yield* r.say('0.3-26', { from: V(3.9, 0.7, 6.6) }); void S; } },
  // the book: shut at the first return, a new line at the second
  { id: '0.3 shut', type: 'context', talks: false, after: ['0.3', '0.4'], when: (S) => { if (!S.in('f1/lobby')) { S.v.off1 = 1; return false; } return S.v.off1 && !S.X.sees('f1/office') && S.dist(4.4, 6.5) > 4 && !S.looks(V(4.4, 1.1, 6.5), 0.5, 20); }, *play(r, S) { S.X.turn('regshut'); S.v.shutAt = S.t; } },
  { id: '0.3 line', type: 'context', talks: false, after: ['0.3 shut'], when: (S) => { const here = S.in('f1/lobby'); if (here && S.dist(5.4, 6.5) < 3) S.v.near1 = 1; if (!here && S.v.near1) S.v.off2 = 1; return S.v.off2 && here && S.dist(4.4, 6.5) > 4; }, *play(r, S) { S.X.turn('regshut', false); S.X.turn('regline'); } },
  { id: '0.3 read', type: 'context', after: ['0.3 line'], when: (S) => S.D.read.has('register1') && !S.ui?.busy, *play(r) { yield* r.say('0.3-27', { soft: 1 }); } },
  // ---------------- 0.4 ----------------
  { id: '0.4', after: ['0.3'], leave: past1, when: (S) => S.area === 'f1' && !S.H.riding, first: (S) => team(S, { thomas: { x: 6.15, y: 0, z: 6.9, yaw: W }, elliot: { x: 6.7, y: 0, z: 5.3, yaw: W }, sara: { x: 6.8, y: 0, z: 8.5, yaw: W } }), past(S) { const D = S.D; D.taken.add('folder'); D.facts.add('folder'); D.said.add('k:folder'); S.X.flags.flap = 1; S.X.used['MAP-1'] ??= 1; S.X.flags.outLine = 1; }, *play(r, S) {
    r.hush(); yield* gather(r, { thomas: { x: 20.9, y: 0, z: -4.3, yaw: N }, elliot: { x: 23.2, y: 0, z: -3.9, yaw: N + 0.5 }, sara: { x: 19.1, y: 0, z: -4.2, yaw: N - 0.5 } }, 30); const T = S.cast.get('thomas'), El = S.cast.get('elliot'), Sa = S.cast.get('sara'); r.with = () => S.dist(20.8, -4) < 9; yield () => S.dist(20.8, -4) < 4.2; r.aloud(); T.look(V(20.7, 0.8, -5.8)); yield 0.5; T.turn({ x: S.P.pos.x, z: S.P.pos.z }); T.look(() => S.P.eyePos);
    yield* r.say('0.4-01', { gap: 0.2 }); if (!has(S, 'folder')) { T.turn({ x: 20.72, z: -5.55 }); yield 0.75; /* he turns to it and shows it with the open hand */ T.rig?.arm('R', () => V(20.72, 0.95, -5.4), { dir: [0.05, -0.12, 1], palm: [0.3, 0.9, 0.15], flat: 0.5, sec: 0.8 }); } r.hush(); yield* r.until(() => has(S, 'folder') && !S.ui?.busy, 90); T.rig?.armDown('R'); if (!has(S, 'folder')) return; r.aloud(); T.turn({ x: S.P.pos.x, z: S.P.pos.z }); yield 0.6;
    yield* r.talk('0.4-02', '0.4-03'); Sa.look(() => S.P.eyePos); yield* r.talk('0.4-04', '0.4-05', '0.4-06'); El.look(() => S.P.eyePos); yield* r.say('0.4-07');
  } },
  // the plan opened again after its flap fell shut, and folded once more: there was a mark in 713
  { id: '0.4 mark', type: 'context', after: ['0.4'], small: true, now: true, when: (S) => S.X.used['MAP-1'] && !S.X.lies.open && !S.ui?.busy && !S.X.flags.said713 && !S.X.flags.outLine, *play(r, S) {
    S.X.flags.said713 = 1; const Sa = S.cast.get('sara'), near = Sa?.here && Math.hypot(Sa.pos.x - S.P.pos.x, Sa.pos.z - S.P.pos.z) < 14 && S.area === 'f1', by = near ? {} : { via: 'radio' }; if (near) Sa.look(() => S.P.eyePos); yield 0.5; yield* r.say('0.4-08', { gap: 0.6 }); yield* r.say('0.4-09', by); yield* r.say('0.4-10'); yield* r.say('0.4-11', by); yield* r.say('0.4-12', { gap: 0.8 }); yield* r.say('0.4-13', by); Sa?.look(null); yield 1.4; S.X.flags.outLine = 1; yield* r.say('0.4-14');
  } },
  // ---------------- 0.5 ----------------
  { id: '0.5', after: ['0.4'], leave: past1, gap: 2.5, when: (S) => S.area === 'f1' && !S.H.riding && !S.ui?.busy, first(S) { team(S, { thomas: { x: 20.9, y: 0, z: -4.3, yaw: N }, elliot: { x: 23.2, y: 0, z: -3.9, yaw: N }, sara: { x: 19.1, y: 0, z: -4.2, yaw: N } }); }, past(S) { S.D.taken.add('multimeter'); S.D.said.add('k:multimeter'); S.v.with = 1; S.v.split = -99; }, *play(r, S) {
    r.hush(); yield* gather(r, { thomas: { x: 2.3, y: 0, z: -4.5, yaw: 0.6 }, elliot: { x: 3.9, y: 0, z: -4.0, yaw: -0.8 }, sara: { x: 0.8, y: 0, z: -4.4, yaw: 0.9 } }, 40); const T = S.cast.get('thomas'), El = S.cast.get('elliot'), Sa = S.cast.get('sara'); r.with = () => S.dist(2.3, -4.4) < 9 && S.area === 'f1'; yield () => S.dist(2.3, -4.2) < 5; r.aloud(); for (const a of [T, El, Sa]) a.turn({ x: S.P.pos.x, z: S.P.pos.z }); T.look(El); El.look(T);
    yield* r.talk('0.5-01', '0.5-02'); T.look(Sa); Sa.look(T); yield* r.talk('0.5-03', '0.5-04'); T.look(() => S.P.eyePos); if (!has(S, 'multimeter')) { yield* r.say('0.5-12', { gap: 0.4 }); if (T.rig) { T.P?.hold?.('R', 'multimeter'); T.rig.arm('R', () => V(T.pos.x + Math.sin(T.yaw) * 0.45, 1.13, T.pos.z + Math.cos(T.yaw) * 0.45), { dir: [0.15, 0.05, 1], palm: [0, 1, 0], pole: [-0.4, -1, -0.3] }); } /* he holds it out on his open hand */ yield 1.5; const D = S.D; D.taken.add('multimeter'); D.said.add('k:multimeter'); D.refresh(); D.think(); T.P?.drop?.('R'); if (D.ui?.examine) { D.ui.examine('multimeter'); yield () => !S.ui.busy; } T.rig?.armDown('R'); }
    yield* r.talk('0.5-05', '0.5-06', '0.5-07'); S.v.split = S.t; T.look(null); T.go({ x: -17, y: 0, z: -2 }, { pace: 1.45 }); El.go({ x: -3.0, y: 0, z: 5.4 }, { yaw: W }); S.sara.join(); yield 3;
  }, after_(S) { S.v.split ??= S.t; S.cast.free('thomas'); S.cast.free('elliot'); S.v.with = S.done['1.2'] ? 0 : 1; if (S.v.with && !S.sara.on) { S.sara.join(); S.sara.near(); } if (S.area !== 'f1') for (const id of ['thomas', 'elliot']) S.cast.get(id)?.away(); } },
  { id: '0.5 wait', type: 'context', after: ['0.5'], until: '1.1', when: (S) => S.t - S.v.split > 40 && S.area === 'f1' && !S.H.lifts.P.holds(S.P.pos), *play(r) { yield* r.say('0.5-08'); } },
  { id: '0.5 long', type: 'context', after: ['0.5 wait'], until: '1.1', when: (S) => S.t - S.v.split > 110 && S.area === 'f1' && !S.H.lifts.P.holds(S.P.pos), *play(r) { yield* r.say('0.5-09'); } },
  { id: '0.5 check', type: 'context', after: ['0.5'], until: '1.2', when: (S) => S.t - S.v.split > 9 && (S.area === 'f1' || S.H.riding) && !S.running('1.1'), *play(r) { yield* r.talk('0.5-10', '0.5-11'); } },
  { id: '0.5 dust', type: 'context', after: ['0.5'], until: '1.1', when: (S) => S.t - S.v.split > 5 && S.in('f1/lifthall') && S.dist(0, -5.6) < 3.4, *play(r) { yield* r.talk('0.5-13', '0.5-14', ['0.5-15', { gap: 0.7 }], ['0.5-16', { gap: 0.9 }], '0.5-17'); } },
];
