// The places between the scenes (E10), and what the group says besides (E11). None of it is needed to finish the game.
import { V, E, N, W, klak, beside } from './bits.js';
import { SHOWN } from '../world/reflect.js';
import { in412 } from '../creatures/chase.js';

const F2 = -6.5, F4 = -19.5, F9 = -52;
export const OPTIONAL = [
  // ---------------- E10.1: room 206. Look up ----------------
  { id: 'E10.1', quiet: true, type: 'imitation', until: '3.6', after: ['1.2'], when: (S) => S.area === 'f2' && S.dist(22, -11.95) < 3.2, leave: (S) => S.v.f206 && S.area !== 'f2', *play(r, S) {
    S.v.f206 = 1; yield* r.say('E10.1-01', { from: V(24.5, F2 + 1.5, -11.6), via: 'door' }); r.hush(); if (!(yield* r.until(() => S.in('f2/206') && S.P.pos.x > 23, 90))) return; yield 1.6; const bath = V(23.4, F2 + 1.5, -9.6), room = S.H.layout.rooms.get('f2/206-bath'); r.aloud(); yield* r.say('E10.1-02', { from: bath, via: 'door' }); r.hush(); if (!(yield* r.until(() => S.in('f2/206-bath'), 120))) return; r.aloud();
    // in the big mirror somebody stands behind him, whom the room doesn't have
    const A = (r.a = S.cast.take('elliot206', { model: 'elliot', layer: SHOWN, always: true })); A.put(24.45, F2, -9.0, W); A.look(() => S.P.eyePos); if (room.light) { S.device('f2/206-bath', 'lamp')?.set?.(true); room.light.black = 0.12; } S.X.sign(false); let t = 0; yield* r.until((dt) => { t = S.looks(V(22.55, F2 + 1.5, S.P.pos.z), 0.75, 3) ? t + dt : t; return t > 2.6; }, 40); A.rig?.arm('R', () => V(24.1, F2 + 2.42, -9.15), { sec: 2.2, point: true }); yield 3.4; klak(S, V(23.6, F2 + 2.45, -9.7), 0.4); S.play('tileShift', { pos: V(23.6, F2 + 2.45, -9.7), vol: 0.5 }) ?? S.play('thud', { pos: V(23.6, F2 + 2.45, -9.7), vol: 0.16, lp: 900 }); S.X.turn('tile206'); S.X.sign(true); const tile = S.device('f2/206-bath', 'tile'); tile?.set(true); yield* r.until(() => S.P.pitch > 0.5, 9); yield 2.2; tile?.set(false); A.away(); S.v.up206 = 1;
  }, stop(r, S) { S.cast.drop('elliot206'); } },
  // ---------------- E10.2: the man on the bed of 412 ----------------
  { id: 'E10.2', quiet: true, until: '4.1', after: ['1.2'], first(S) { void S; }, when: (S) => S.area === 'f4' && S.dist(-18, -3) < 14 && S.X.can412 !== false, leave: (S) => S.v.f412 && S.area !== 'f4', past(S) { S.X.turn('made412'); }, *play(r, S) {
    const A = (r.a = S.cast.take('man412', { pose: 'sit' })), bed = { x: -18.55, y: F4, z: -1.0, yaw: Math.PI }; A.put(bed.x, bed.y, bed.z, bed.yaw); A.pose('sit', 0); A.look(V(-18.7, F4 + 0.4, -3)); r.hush(); if (!(yield* r.until(() => S.in('f4/412') && S.P.pos.z > -2.4, 400))) return; S.v.f412 = 1; r.aloud(); const m = { actor: 'man412', via: 'person' }, there = () => S.in('f4/412') && S.dist(bed.x, bed.z) < 4.2;
    yield 1; A.look(() => S.P.eyePos); for (const q of ['02', '03', '04', '05']) { if (!there()) break; yield* r.say('E10.2-' + q, { ...m, gap: 2.4 }); A.look(q === '03' ? V(-19.6, F4 + 0.4, -3) : () => S.P.eyePos); } if (!there()) { yield* r.until(() => S.in('f4/412'), 60); if (!S.in('f4/412')) return; }
    A.look(V(-18.5, F4 + 0.3, -2.6)); yield 3; A.look(() => S.P.eyePos); if (S.X.mind.flesh) yield* S.X.mind.flesh.prepare([S.H.layout.rooms.get('f4/412')]); yield 1.6; if (!S.in('f4/412')) yield* r.until(() => S.in('f4/412'), 60); if (!S.in('f4/412')) return; yield* r.say('E10.2-01', { ...m, gap: 1 }); r.hush(); S.X.sign(true); yield 0.9; yield* in412(S.X.mind, r, S, bed); A.away(); S.X.meet('f4/412');
  }, stop(r, S) { S.cast.drop('man412'); }, after_(S) { S.v.off412 = 1; } },
  { id: 'E10.2 made', type: 'context', talks: false, after: ['E10.2'], when: (S) => !S.X.sees('f4/412'), *play(r, S) { S.X.turn('made412'); } },
  // she has heard it over the open radio, and calls him from wherever she is
  { id: 'E10.2 radio', type: 'context', after: ['E10.2'], until: 'E6', now: true, when: (S) => S.v.cried412 && S.t - S.v.cried412 > 3 && !S.v.lost7 && !S.X.flags.notebook, *play(r, S) { S.play('static', { vol: 0.25, dur: 1.1 }); yield 0.9; yield* r.say('E11-06', { via: 'radio', gap: 2.4 }); yield* r.say('E11-07', { via: 'radio' }); } },
  // ---------------- E10.3: an old radio on the floor of the generator room ----------------
  { id: 'E10.3', until: '3.6', after: ['1.2'], when: (S) => !!S.v.oldradio && S.in('f9/generator'), *play(r, S) {
    yield 0.8; const at = V(-9.9, F9 + 0.5, 12.9); S.play('static', { pos: at, vol: 0.3, dur: 1.2 }); yield 0.9; yield* r.say('E10.3-01', { from: () => S.P.eyePos, via: 'radio', gap: 2 }); yield* r.say('E10.3-02', { from: V(-9.7, F9 + 1.7, 13.6), via: 'person', gap: 0.4 }); const v = S.vent('f9/generator'), g = (r.g = S.cast.shape('guest', ['f9/generator'])); g.pose('vent', { x: v.x, y: F9, z: v.z, yaw: Math.atan2(S.P.pos.x - v.x, S.P.pos.z - v.z), H: v.y - F9 + 0.1 }); klak(S, v, 0.7); S.X.sign(true); let t = 0; yield* r.until((dt) => { t = S.looks(v, 0.6, 14) ? t + dt : t; return t > 0.45; }, 7); klak(S, v, 0.6); g.hide(); if (t) { S.X.field.saw('guest', 'up'); S.X.meet('f9/generator'); }
  }, stop(r, S) { S.cast.unshape(r.g); } },
];
// ---------------- E11: once each, only from somebody who is really there, or really on the radio ----------------
const said = (id, who, when, o = {}) => OPTIONAL.push({ id: 'E11 ' + id, type: 'random', small: true, gap: 20, ...o, when, *play(r, S) { yield 1.4; const near = who === 'sara' && beside(S); yield* r.say('E11-' + id, { via: near ? 'person' : 'radio' }); } });
const read = (S, ...ids) => ids.some((id) => S.D.read.has(id)) && !S.ui?.busy, been = (S, sec, ...rooms) => rooms.some((id) => S.in(id) && (S.D.been[id] ?? 0) > sec), her = (S) => beside(S) || !S.X.flags.notebook, him = (S) => !S.did('5.2');
said('04', 'sara', (S) => S.area !== 'f3' || S.dist(-3, 21) > 14, { after: ['2.4'], until: 'E6' });
said('01', 'sara', (S) => her(S) && (S.has('photo-corridor') || S.has('photo-dinner') || been(S, 12, 'f8/observation')), { after: ['1.5'], until: 'E6' });
said('02', 'sara', (S) => her(S) && been(S, 9, 'f5/treatment', 'f5/xray', 'f5/ward', 'f5/dispensary'), { after: ['2.1'], until: 'E6' });
said('03', 'sara', (S) => her(S) && ((S.area === 'f4' && S.dist(7, 5) < 5) || been(S, 16, 'f8/children')), { after: ['2.1'], until: 'E6' });
said('05', 'sara', (S) => her(S) && been(S, 4, 'f1/lobby', 'f1/hall'), { after: ['3.6'], until: 'E6' });
OPTIONAL.push({ id: 'E11 06', type: 'random', small: true, after: ['1.6'], until: 'E6', when: (S) => her(S) && !S.heard['E11-06'] && !S.running('E10.2') && S.t - S.last > 240 && !S.in('f9/b12'), *play(r) { yield* r.say('E11-06', { gap: 3 }); yield* r.say('E11-07'); } });
said('08', 'thomas', (S) => him(S) && read(S, 'n4', 'bell1', 'bell2', 'bell3', 'bell4', 'security', 'n2'), { after: ['1.3'], until: '5.2' });
said('09', 'thomas', (S) => him(S) && Object.values(S.X.tries).reduce((a, b) => a + b, 0) >= 5, { after: ['1.6'], until: '5.2' });
said('10', 'thomas', (S) => him(S) && read(S, 'n2', 'n6', 'n4'), { after: ['3.6'], until: '5.2' });
said('11', 'thomas', (S) => him(S) && S.in('f9/archive') && S.D.been['f9/archive'] > 5, { after: ['3.2', '3.3'], until: '5.2' });
said('12', 'elliot', (S) => been(S, 5, 'f1/lobby', 'f1/reading') && S.dist(29.6, 6) < 4, { after: ['0.5'], until: '3.5' });
said('13', 'elliot', (S) => S.has('main') && S.t - (S.v.mainAt ?? S.t) > 20 && S.did('3.2 laugh'), { after: ['3.2'], until: '3.5' });
said('14', 'elliot', (S) => S.v.bat != null, { after: ['3.3'], until: '3.5', gap: 1, now: true });
said('15', 'elliot', (S) => S.X.t - (S.X.spookAt ?? -99) < 25 || S.area === 'f2', { after: ['1.6'], until: '3.5' });
void E; void N;
