// Chapter 5 (E7): behind the wallpaper. What the manager wrote, what Thomas kept to himself, thirty people with their faces to the wall,
// the man with the key, and somebody who hangs over him while he looks at photographs.
import { V, E, N } from './bits.js';
import { tape } from './ch3.js';

const Y = -58.5, turned = (S, yaw, by = 1.3) => Math.abs(Math.atan2(Math.sin(S.P.yaw - yaw), Math.cos(S.P.yaw - yaw))) > by, rows = (S) => S.H.layout.rooms.get('f10/standing')?.things?.standing ?? [];
export const CH5 = [
  { id: '5.1', type: 'context', talks: false, after: ['4.5'], when: (S) => S.in('f10/manager'), *play() { yield 0.5; } },
  // ---------------- 5.2 ----------------
  { id: '5.2', after: ['5.1'], gap: 3, when: (S) => S.D.read.has('diary') && S.area === 'f10' && !S.ui?.busy, *play(r, S) {
    yield 2.2; S.play('static', { vol: 0.08, dur: 0.5 }); yield* r.talk('5.2-01', '5.2-02', ['5.2-03', { gap: 1 }], ['5.2-04', { gap: 0.8 }], '5.2-05', '5.2-06', ['5.2-07', { gap: 2.2 }], ['5.2-08', { gap: 1 }], '5.2-09', '5.2-10', '5.2-11', ['5.2-12', { gap: 0.8 }], '5.2-13', '5.2-14', '5.2-15', '5.2-16', '5.2-17', ['5.2-18', { gap: 0.8 }], '5.2-19', '5.2-20', '5.2-21', ['5.2-22', { gap: 2.2 }], ['5.2-23', { gap: 0.8 }], '5.2-24', '5.2-25', '5.2-26', ['5.2-27', { gap: 0.2 }]); S.play('radio_lost', { vol: 0.28 }); S.play('click', { vol: 0.2 });
  } },
  // ---------------- 5.3: the tape of 14 October 1994 ----------------
  { id: '5.3', type: 'context', now: true, after: ['4.5'], when: (S) => S.v.tape === 'tape1994' && S.in('f10/recording'), *play(r, S) {
    const breath = function* (at) { S.play('breathing', { pos: at, vol: 0.4, dur: 3, lp: 2600 }); yield 2.6; }; yield* tape(r, S, S.device('f10/recording', 'recorder'), ['5.3-01', breath, ['5.3-02', { gap: 0.8 }], ['5.3-03', { vol: 0.6 }], '5.3-04', ['5.3-05', { vol: 0.6 }], '5.3-06', ['5.3-07', { vol: 0.6, gap: 3.4 }], ['5.3-08', { gap: 1 }], ['5.3-09', { vol: 0.6 }]]);
  } },
  // ---------------- 5.3a: thirty people with their faces to the wall. The seventh he passes whispers; a noise, and all of them hold their breath ----------------
  { id: '5.3a', type: 'context', talks: false, now: true, after: ['4.5'], when: (S) => S.in('f10/standing'), *play(r, S) {
    const L = rows(S), past = new Set(), N0 = S.D.noise, from = N0.t, c = V(-6.6, Y + 1.4, 9.1); r.b = S.play('standing_breath', { pos: c, vol: 0.5, loop: true, fade: 1.5, ref: 3 }); let held = 0, whole = 0; const mesh = () => S.H.layout.rooms.get('f10/standing')?.things?.group.getObjectByName('standing');
    r.tick = (dt) => { if (!S.in('f10/standing')) return; if (!held && N0.last.some((n) => n.t > from + 1 && n.t > (r.heard ?? 0) && n.r >= 7)) { r.heard = N0.t; held = 10; S.play('gasp30', { pos: c, vol: 0.46 }) ?? S.play('breathing', { pos: c, vol: 1, rate: 1.7, dur: 0.9 }); r.b?.stop?.(0.1); r.b = null; S.X.sign(true); } if (held > 0) { held = Math.max(0, held - dt); const m = mesh(); if (m) m.material.uniforms.hush && (m.material.uniforms.hush.value = held > 0 ? 1 : 0); if (!held) r.b = S.play('standing_breath', { pos: c, vol: 0.5, loop: true, fade: 2, ref: 3 }); } };
    let tell = null; yield () => { if (S.in('f10/standing')) whole = 0; else if (++whole > 200) return true; for (const [i, o] of L.entries()) if (Math.hypot(o.x - S.P.pos.x, o.z - S.P.pos.z) < 1.75 && !past.has(i)) { past.add(i); if (past.size === 7) tell = o; } return !!tell; };
    if (tell) { yield* r.say('5.3a-01', { from: V(tell.x, Y + 1.6, tell.z), via: 'person', vol: 0.5, lp: 3000 }); S.X.meet('f10/standing'); } let out = 0; yield (dt) => (out = S.in('f10/standing') ? 0 : out + dt) > 2 && !held;
  }, stop(r) { r.b?.stop?.(1); } },
  // ---------------- 5.4: the Duty ----------------
  { id: '5.4', after: ['5.2'], gap: 4, leave: (S) => S.in('f10/photographs', 'f10/tunneldoor') || S.area === 'f11', when: (S) => S.in('f10/long') && (S.P.pos.z > 3.5 || S.P.pos.x < 4), past(S) { S.D.taken.add('keys-own'); }, *play(r, S) {
    const D = (r.d = S.cast.take('duty', { pose: 'stand' })), P = S.P, end = { x: 7.0, z: -0.15 }, near = () => S.dist(D.pos.x, D.pos.z), sees = () => S.X.looks(D.pos.x, Y + 1.5, D.pos.z, 0.55, 24); D.rude = true; D.put(end.x, Y, end.z, 0); D.face('smile', 0.1); r.hush();
    if (!(yield* r.until(() => (sees() && near() < 16) || near() < 5, 1e9))) return; r.aloud(); S.X.sign(true); S.X.field.saw('duty', 'staff'); yield 1; yield* r.say('5.4-01', { gap: 2.4 }); yield* r.until(() => near() < 7.5, 12); yield* r.talk(['5.4-02', { gap: 1 }], '5.4-03', '5.4-04', '5.4-05', '5.4-06'); r.hush();
    // he goes on, and it is the same as always: whoever doesn't look has him closer
    if (!(yield* r.until(() => S.in('f10/long') === false || (P.pos.x > D.pos.x + 1.6 && P.pos.z < 1.3) || (near() > 3.5 && P.pos.z > 3), 60))) void 0; const back = () => { const f = P.forward, l = Math.hypot(f.x, f.z) || 1; return { x: P.pos.x - (f.x / l) * 1.5, z: P.pos.z - (f.z / l) * 1.5 }; };
    let blind = 0; const step = (dt) => { if (sees()) { blind = 0; return near() < 4; } if ((blind += dt) < 0.7 || near() < 2.1) return false; blind = 0; const q = back(), c = S.H.layout.cellAt(q.x, Y + 0.1, q.z, ['f10']); if (c?.room.id === 'f10/long') D.put(q.x, Y, q.z, Math.atan2(P.pos.x - q.x, P.pos.z - q.z)); return false; };
    let met = false; yield* r.until((dt) => (met = step(dt)) || !S.in('f10/long'), 60); const turnedTo = met; if (turnedTo) { S.X.field.saw('duty', 'closer'); r.aloud(); D.look(() => P.eyePos); yield 0.7; yield* r.talk('5.4-07', '5.4-08'); D.P?.hold?.('L', 'key713'); D.pose('serve', 0.9); yield* r.say('5.4-09', { gap: 1.6 }); yield* r.say('5.4-10'); yield* r.say('5.4-11', { gap: 1.2 }); } S.dark(0.55, 'f10/long'); S.play('tube', { vol: 0.3 }); yield 0.15; D.P?.drop?.('L'); D.away(); S.X.meet('f10/long');
  }, stop(r, S) { S.cast.drop('duty'); }, after_(S) { if (!S.D.taken.has('keys-own')) { S.D.taken.add('keys-own'); S.D.newNote = true; } } },
  // ---------------- 5.5 ----------------
  { id: '5.5', quiet: true, after: ['5.2'], now: true, leave: (S) => S.area === 'f11', when: (S) => S.in('f10/photographs') && S.D.been['f10/photographs'] > 2.5, *play(r, S) {
    const P = S.P, T = { from: () => { const f = P.forward; return V(P.pos.x - f.x * 0.9, Y + 1.9, P.pos.z - f.z * 0.9); }, via: 'person', lp: 3400, vol: 0.8 }; r.hush(); yield* r.until(() => S.dist(19.4, -0.6) < 2.6 || S.D.been['f10/photographs'] > 30, 1e9); r.aloud(); yield* r.say('5.5-01', { gap: 1.8 }); const g = (r.g = S.cast.shape('guest', ['f10/photographs'])), over = () => g.pose('ceiling', { x: Math.max(13.8, Math.min(19.2, P.pos.x) - 1.25), /* its head is over his, the rest behind it: so the glass shows it */ y: Y, z: Math.max(-3.4, Math.min(2.4, P.pos.z)), yaw: E, H: 2.6 }); over(); const yaw = P.yaw;
    yield* r.say('5.5-02', { ...T, gap: 0.8 }); yield* r.say('5.5-03'); yield* r.say('5.5-04', { ...T, gap: 2 }); if (S.dist(g.pos.x + 1.25, g.pos.z) > 0.7) over(); yield* r.say('5.5-05', { ...T, gap: 0.5 }); r.hush(); const saw = yield* r.until(() => S.X.looks(19.93, Y + 1.7, -0.6, 0.6, 5) || P.pitch > 0.6 || turned(S, yaw, 2.2), 10); r.aloud(); S.X.sign(true); if (saw) yield 1.1; yield* r.say('5.5-06', { ...T, gap: 1.2 }); if (g.body?.c && S.dist(g.pos.x, g.pos.z) < 2) g.pose('grab', { ...g.at }, 2.6); S.X.klak?.(); S.play('klak_2', { pos: V(g.pos.x, Y + 2.3, g.pos.z), vol: 0.7 }); yield 2.4; yield* r.say('5.5-07', { ...T, gap: 1 }); yield* r.say('5.5-08', { via: 'radio', gap: 0.1 }); S.dark(0.5, 'f10/photographs'); S.play('tube', { vol: 0.35 }); yield 0.15; g.hide(); S.X.meet('f10/photographs'); S.X.field.saw('guest', 'react');
  }, stop(r, S) { S.cast.unshape(r.g); } },
];
void N;
