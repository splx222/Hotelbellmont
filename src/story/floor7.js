// Floor 7, room 713 (E6): the owner's scariest scene. Whoever stands at the window has Sara's body and Sara's voice, and nothing is
// wrong with her. The real one is outside. Nothing here can touch him.
import { V, E, N, W, swing, klak, knocks } from './bits.js';

const Y = -39, DOOR = V(0.7, Y + 1.2, 17), out = { from: V(0.7, Y + 1.5, 15.9), via: 'door' }, inside = (S) => S.in('f7/713') && S.P.pos.z > 19.5;
export const FLOOR7 = [
  { id: 'E6 lamp', type: 'context', talks: false, until: 'E6', after: ['4.5'], when: (S) => S.area === 'f7', *play(r, S) { S.D.body.charge = Math.min(S.D.body.charge, 0.08); } },
  { id: 'E6', quiet: true, after: ['4.5'], now: true, leave: (S) => S.area === 'f10', when: (S) => S.area === 'f7' && S.dist(DOOR.x, DOOR.z) < 6.5, past(S) { S.v.lost7 = 1; S.X.turn('notebook'); S.D.been['f7/713'] ??= 20; S.D.facts.add('keys-manager'); S.D.taken.add('keys-manager'); }, *play(r, S) {
    const A = (r.a = S.cast.take('sara713', { model: 'sara' })), H = (r.c = S.cast.take('sara-ceiling', { model: 'sara-ceiling', pose: 'ceiling' })), d = S.door('f7:251'), at = { x: -0.6, y: Y, z: 22.95 }, R = S.H.layout.rooms.get('f7/713'), me = { actor: 'sara713', via: 'person' }; A.put(at.x, at.y, at.z, 0); H.put(0.4, Y, 21.4, 0); H.shown = false; S.X.D.talk713 = 1; yield 0.6; yield* r.say('E6-01', { from: V(0.7, Y + 1.5, 18.4), via: 'door' }); r.hush(); let n = 0; yield* r.until((dt) => { n += dt; return inside(S) || S.area !== 'f7'; }, 1e9); if (S.area !== 'f7') { yield () => inside(S); }
    r.aloud(); yield 1.4; yield* r.say('E6-02', me); r.hush(); yield* r.until(() => S.dist(at.x, at.z) < 2.3, 1e9); r.aloud(); yield 1.2; yield* r.say('E6-03', me); yield* r.say('E6-04', { gap: 1.6 }); A.turnTo = null; const to = Math.atan2(S.P.pos.x - at.x, S.P.pos.z - at.z), from = A.yaw; let t = 0; r.tick = (dt) => { if (t < 1) { t = Math.min(1, t + dt / 3.2); let k = Math.atan2(Math.sin(to - from), Math.cos(to - from)); A.yaw = from + k * t * t * (3 - 2 * t); } }; A.look(() => S.P.eyePos); yield 2; yield* r.say('E6-05', { ...me, gap: 0.2 });
    // from outside, with real fear in it
    yield* r.say('E6-06', { ...out, vol: 1.5, gap: 1.2 }); A.face('smile', 1.6); yield 2.4; yield* r.say('E6-07', { ...me, gap: 1.6 });
    // the blink: two tenths of a second, and she isn't standing on the floor
    const P = S.P, f = P.forward, l = Math.hypot(f.x, f.z) || 1, light = R.light; if (light) light.black = 0.11; yield 0.1; if (light) light.surge = 2; A.away(); H.put(P.pos.x + (f.x / l) * 0.62, Y + 0.36, P.pos.z + (f.z / l) * 0.62, Math.atan2(-f.x, -f.z)); H.shown = true; const pitch = P.pitch; P.lookLocked = true; P.pitch = Math.min(1.2, pitch + 0.42); S.play('blink713', { vol: 1 }); S.play('klak_3', { pos: V(P.pos.x, Y + 2.3, P.pos.z), vol: 1 }); S.play('low_hit', { vol: 0.9 }); S.play('guest_shriek', { pos: V(P.pos.x, Y + 1.9, P.pos.z), vol: 0.6 }); P.shake = 0.8; yield 0.34; if (light) { light.surge = 1; light.black = 1.6; } H.away(); yield 0.45; P.pitch = pitch; P.lookLocked = false; S.X.sign(true); S.X.meet('f7/713'); S.X.loud++;
    // an empty room, and the door
    yield 1.6; if (d) { if (d.open < 0.3) { d.open = d.want = 0.9; d.set(); } yield* swing(d, 0, 3.4); } yield 6; yield* r.say('E6-08', { ...out, gap: 2.2 }); yield* r.say('E6-09', { ...out, gap: 0.8 }); S.dark(60, 'f7/corridor'); S.play('handleTurn', { pos: DOOR.clone(), vol: 0.8, rate: 0.45 }); d?.turnHandle(7); yield 5; if (d) yield* swing(d, 0.16, 2.2); yield 1.5;
  }, stop(r, S) { S.cast.drop('sara713'); S.cast.drop('sara-ceiling'); S.P.lookLocked = false; }, after_(S) { S.v.lost7 = 1; S.X.turn('notebook'); S.X.flags.handles = 1; S.X.field.saw('guest', 'rooms'); } },
];
void E; void N; void W; void klak; void knocks;
