// What the hotel does to frighten him between the scenes, apart from the meetings of C5.2. Each is an Act of the Guest's mind (mind.js) like
// those: it is really there, it ends by itself, and none of them costs him anything but nerves. Asked 'ready', it says whether it could.
//   wave     the lamps of a corridor go out one after another, towards him, and stop two steps before him
//   blink    it stands at the end of the corridor; every time the light fails it stands nearer
//   torch    his flashlight dies in his hand, and when it comes back he isn't alone
//   over     something gallops over the ceiling above his head and is gone
//   handles  the handles of all doors round him go down together
//   glass    in the mirror somebody stands behind him
//   drop     it lets itself fall from the ceiling, two steps before him
//   charge, cross, hang   the Maid (maid.js): she runs at him, runs across before him, or her face hangs there upside down
// And three that wait for something he does (mind.js, feel):
//   door     he opens a door, and it stands behind it
//   paper    he folds the map away, and it is there where the paper was
//   turn     he turns round quickly, and looks it in the face
import * as THREE from 'three';
import { can } from '../world/light.js';
import { settings } from '../systems/settings.js';
import { MIND } from '../data/tuning.js';
import { SHOWN, sheets } from '../world/reflect.js';
import { ahead, reach } from './setpieces.js';
import { clear, Stay, angle } from './places.js';
import { dustfall } from './signs.js';
import { swing } from '../story/bits.js';
import { FACES } from './maid.js';

const at = (x, y, z) => ({ x, y, z }), wait = (f, max) => { let t = 0; return (dt) => (t += dt) >= max || f(dt); };
const M3 = new THREE.Vector3(), V3 = (p) => new THREE.Vector3(p.x, p.y, p.z);
export const lampsOn = (R) => !can.bake || !!R.light && !R.light.dim && (R.light.now?.[0] ?? 0) > 0.5, facing = (M, x, z) => Math.atan2(M.P.pos.x - x, M.P.pos.z - z);
const body = (M) => !!M.flesh || !can.bake; // a test without a picture has no body for it
// is the room dark for so long; k = how it is told
const black = (R, sec) => { if (R.light) R.light.black = sec; };
// everything at once: the blow, its throat, his own knees; whoever stands near starts too
export function jolt(M, p, k = 1) { const X = M.X; if (!settings.calm) M.P.punch = Math.max(M.P.punch ?? 0, k); M.scared = M.t + 11; X.play('low_hit', { vol: 0.9 * k }); X.play('guest_shriek', { pos: p, vol: 1.05 * k, ref: 3, rand: 0.05 }); X.play('guest_attack', { vol: 0.75 * k }); X.play('ears_ringing', { vol: 0.3 * k, delay: 0.7 }); M.P.shake = Math.max(M.P.shake ?? 0, 0.9 * k); M.S.cast.bang?.(M.P.pos, k); M.S.G.flash?.(); X.sign(true); }

const still = (M, sec) => M.X.G.audio.still?.(sec);
// ---------------- into his face ----------------
// dark, then for a blink it is a hand's breadth before him with its throat open, then dark again and nothing
export function* lunge(M, room = M.X.cell?.room, { hush = 0.55, show = 0.42, after = 1.1, cry = null, dark = null, soft = false } = {}) {
  const P = M.P, F = M.flesh, X = M.X; if (!room || !body(M)) return false; if (F) yield* F.prepare([...new Set([room, X.cell?.room ?? room])]); /* without it there would be nothing to see */ still(M, hush + 1.4); const all = (s, surge = 1) => { for (const R of new Set([room, X.cell?.room])) if (R?.light) { R.light.surge = surge; black(R, s); if (surge > 1) R.light.hot = R.light.fire = surge; } }, B = M.D.body; let held = false; try { all(hush + 0.06); M.D.body.fail = 0; X.play('lamp_dies', { vol: 0.8 }); yield Math.max(0.1, hush - 0.12); dark?.();
  const f = P.forward, l = Math.hypot(f.x, f.z) || 1, c = X.cell; let d = 0.56; while (d > 0.45 && !clear(M, P.pos.x + (f.x / l) * d, P.pos.y, P.pos.z + (f.z / l) * d, 0.04, 1.2)) d -= 0.12; const x = P.pos.x + (f.x / l) * d, z = P.pos.z + (f.z / l) * d; if (!c) return false;
  M.bare = true; F?.pose('mouth', { x, y: P.pos.y, z, yaw: facing(M, x, z), H: c.h }); if (F?.c.pose) { F.c.pose.t = 1.7; F.c.open = 1; } M.out = new Stay(at(x, P.pos.y + 1.7, z)); M.D.body.fail = 1; const pitch = P.pitch, aim = (sec) => { let t = 0; return (dt) => { t += dt; const h = F?.c.P.head ?? at(x, P.pos.y + 1.85, z), e = P.eyePos, k = 1 - Math.exp(-dt * 34), a = Math.atan2(h.x - e.x, h.z - e.z), p = Math.atan2(h.y - 0.24 - e.y, Math.hypot(h.x - e.x, h.z - e.z)); const w = Math.atan2(P.forward.x, P.forward.z); P.yaw += Math.atan2(Math.sin(a - w), Math.cos(a - w)) * k; P.pitch += (p - P.pitch) * k; return t >= sec; }; }; yield aim(0.12);
  all(0, settings.calm ? 1.001 : 2); if (F) F.dim = 1.35; jolt(M, at(x, P.pos.y + 1.7, z)); cry?.(); if (settings.calm) yield aim(show); else { yield aim(show * 0.45); all(0.05, 2); yield aim(0.05); yield aim(show * 0.55); }
  all(after); M.D.body.fail = 0; M.bare = false; { let t = 0; held = true; M.small.push({ update(dt) { t += dt; if (t > after * 0.8) B.fail = 1; return t > after; }, dispose() { B.fail = 1; } }); } X.play('lamp_dies', { vol: 0.9 }); yield 0.05; M.leaveBody(); if (F) F.dim = 1; { let t = 0; M.small.push({ update(dt) { t += dt; P.pitch += (pitch - P.pitch) * Math.min(1, dt * 5); return t > 0.9; } }); } if (cry || soft || !nick(M)) M.D.body.exhaust(); X.field.saw('guest', 'react'); X.meet(room.id); M.write({ what: 'бросок', room: room.id }); yield after * 0.55; X.play(`klak_${M.t & 7}`, { pos: at(x - f.x * 4, P.pos.y + 2, z - f.z * 4), vol: 0.5 }); X.play('tube', { vol: 0.3 }); yield after * 0.45; return true;
  } finally { if (!held) B.fail = 1; M.bare = false; if (F) F.dim = 1; for (const R of new Set([room, X.cell?.room])) if (R?.light) R.light.surge = 1; }
}

// what was that near him has often scratched him: a light wound, where the drawing in the corner shows it (ui/hud.js). Never a second one
function nick(M) { const B = M.D.body; if (B.wound > 2 || M.X.chapter < 2 || M.roll(0, 1) > MIND.fright.nick * (B.wound ? 0.6 : 1)) return false; B.hurt(1, B.any()); M.D.pending = 'body'; return true; }
// ---------------- the lamps go out towards him ----------------
const corridor = (M) => { const c = M.X.cell; return !!c && c.room.corridor && c.h < 3.3 && !M.D.sat && !M.D.hid && lampsOn(c.room); };
const line = (M, far) => { const [dx, dz] = ahead(M); return { dx, dz, L: reach(M, dx, dz, far) }; };
function* wave(M, q) {
  const X = M.X, P = M.P, c = X.cell, room = c.room, F = M.flesh, { dx, dz, L } = line(M, 24), S = M.S, V = P.pos, end = at(V.x + dx * L, c.y + 1.6, V.z + dz * L); void q; if (F) yield* F.prepare([room]);
  const pall = (S.cast.pall = { ...end, r: 0.1, k: 0 }), along = () => Math.abs((V.x - end.x) * dx + (V.z - end.z) * dz), front = (d) => at(end.x - dx * d, c.y + c.h - 0.2, end.z - dz * d); let d = 0, step = 0.62, n = 0;
  try {
    while (d < along() - 2.3 && n < 16) { const from = d; d = Math.min(along() - 1.9, d + 2.3); n++; pall.k = 0.985; X.play('lamp_dies', { pos: front(d), vol: 0.75, ref: 3.5, rand: 0.04 }); let t = 0; yield (dt) => { t += dt; pall.r = (from + (d - from) * Math.min(1, t / 0.08)) + 0.2; return t > step; }; step = Math.max(0.2, step * 0.86); if (X.cell?.room !== room) return true; }
    X.sign(true); yield 1.5; const near = Math.max(d - 1.5, 0.5), p = front(near), stands = F && clear(M, p.x, c.y, p.z, 0.3) && along() - near > 2.2; M.D.body.fail = 0.12; const breath = M.loop('guestBreath', { pos: at(p.x, c.y + 1.9, p.z), vol: 0.8, fade: 0.5 });
    if (stands) { F.dim = 0.07; F.pose('stand', { x: p.x, y: c.y, z: p.z, yaw: Math.atan2(-dx, -dz), H: c.h }); M.out = new Stay(at(p.x, c.y + 2, p.z)); } yield 1.7; M.klak(0.9, at(p.x, c.y + 1.9, p.z)); yield 1.1; M.klak(1, at(p.x, c.y + 1.9, p.z)); yield 0.5;
    // the tubes try to catch, and between two blinks one sees what stands in the dark
    M.bare = true; for (const [on, off] of settings.calm ? [[0.5, 0.2]] : [[0.09, 0.3], [0.16, 0.12], [0.07, 0.36]]) { X.play('lamp_strike', { pos: front(near), vol: 0.8 }); pall.k = 0; if (F) F.dim = 1; M.D.body.fail = 1; yield on; pall.k = 0.985; if (F) F.dim = 0.07; M.D.body.fail = 0.1; yield off; } M.bare = false;
    if (stands && F) { if (X.looks(p.x, c.y + 1.6, p.z, 0.8, 9)) { X.field.saw('guest', 'dark'); X.meet(room.id); } M.leaveBody(); } breath?.stop?.(0.15); yield 0.9;
  } finally { S.cast.pall = null; M.D.body.fail = 1; M.bare = false; if (F) F.dim = 1; } X.play('tube', { vol: 0.35 }); return true;
}
// ---------------- nearer with every blink ----------------
function* blink(M) {
  const X = M.X, P = M.P, F = M.flesh, c = X.cell, room = c.room, { dx, dz, L } = line(M, 15); if (!body(M)) return false; if (F) yield* F.prepare([room]); const o = { x: P.pos.x, z: P.pos.z }, y = c.y, D = [Math.min(L - 0.7, 12.5), 8, 4.8, 2.6].filter((d, i, l) => !i || d < l[0] - 1.5), shapes = ['stand', 'stand', 'fours', 'stand']; let i = 0;
  try {
    for (const far of D) {
      const px = P.pos.x - o.x, pz = P.pos.z - o.z, on = px * dx + pz * dz, x = o.x + dx * (on + far), z = o.z + dz * (on + far); if (X.cell?.room !== room) return i > 0; if (!clear(M, x, y, z, 0.25)) { i++; continue; }
      black(room, i ? 0.3 : 0.45); X.play('lamp_dies', { pos: at(x, y + 2.2, z), vol: 0.6 + i * 0.12, ref: 3 }); if (i) M.D.body.fail = 0.1; yield 0.12; F?.pose(shapes[i], { x, y, z, yaw: facing(M, x, z), H: c.h }); M.out = new Stay(at(x, y + 1.9, z)); yield i ? 0.16 : 0.31; M.D.body.fail = 1; if (i) M.klak(0.7 + i * 0.1); X.play('lamp_strike', { vol: 0.35 });
      let t = 0, k = 0; const need = [0.9, 0.7, 0.55, 0.5][i] ?? 0.5; yield wait((dt) => { k += dt; if (X.looks(x, y + 1.7, z, 0.62, 16)) t += dt; return t > need || M.flat(at(x, y, z)) < 1.7; }, i ? 5 : 8); if (!i && !t) { yield* off(M, room); return false; } if (!t && k > 4.9) { yield* off(M, room); return true; } if (!i) X.sign(false); i++;
    }
  } finally { M.D.body.fail = 1; } X.field.saw('guest', 'react'); yield* lunge(M, room, { hush: 0.75 }); return true;
}
function* off(M, room, sec = 0.5) { black(room, sec); M.X.play('lamp_dies', { vol: 0.5 }); yield 0.15; M.leaveBody(); yield sec; }
// ---------------- out of the ceiling ----------------
function* drop(M) {
  const X = M.X, P = M.P, F = M.flesh, c = X.cell, room = c.room, [dx, dz] = ahead(M); if (!body(M)) return false; if (F) yield* F.prepare([room]); if (X.cell !== c) return false; let d = 2.3; while (d > 1.5 && !clear(M, P.pos.x + dx * d, c.y, P.pos.z + dz * d, 0.3)) d -= 0.2; if (d <= 1.5) return false;
  still(M, 3.2); yield 1.1; const [ax, az] = ahead(M), x = P.pos.x + ax * d, z = P.pos.z + az * d, up = at(x, c.y + c.h - 0.2, z); if (X.cell?.room !== room || !clear(M, x, c.y, z, 0.28)) return false; X.play('tileFall', { pos: up, vol: 0.9 }); M.small.push(dustfall(M, V3(up), 30)); black(room, 0.1); yield 0.05;
  const yaw = facing(M, x, z), o = (way, u) => ({ x, y: c.y, z, yaw, H: c.h, o: { mover: { p: new THREE.Vector3(x, c.y, z), yaw, u, up: way, H: c.h } } }), low = o(1, 0.1), m = low.o.mover; M.bare = true; try { F?.pose('rush', o(-1, 0.3)); M.out = new Stay(at(x, c.y + 1.4, z)); M.klak(1, up); yield 0.24; F?.pose('rush', low, 0.16); yield 0.14; X.play('thud', { pos: at(x, c.y, z), vol: 1.4 }); X.play('door_slam', { pos: at(x, c.y, z), vol: 0.7, rate: 0.7 }); jolt(M, at(x, c.y + 1.3, z)); /* only his own lamp is left, and his eyes go to it by themselves */ if (M.D.body.on && !(M.D.body.charge <= 0)) black(room, 1.4); if (F) F.c.open = 1; const pull = { t: 0, update(dt) { this.t += dt; const h = F?.c.P.head ?? at(m.p.x, c.y + 0.9, m.p.z), e = P.eyePos, w = Math.atan2(P.forward.x, P.forward.z), a = Math.atan2(h.x - e.x, h.z - e.z), q = 1 - Math.exp(-dt * 11); P.yaw += Math.atan2(Math.sin(a - w), Math.cos(a - w)) * q; P.pitch += (Math.atan2(h.y - e.y, Math.hypot(h.x - e.x, h.z - e.z)) - P.pitch) * q; return this.t > 0.6; } }; M.small.push(pull); yield 0.4; { let t = 0; yield (dt) => { t += dt; const ex = P.pos.x - m.p.x, ez = P.pos.z - m.p.z, l = Math.hypot(ex, ez) || 1, k = Math.max(0, Math.min(l - 0.95, dt * 8)); m.p.x += (ex / l) * k; m.p.z += (ez / l) * k; m.u += k / 2.2; return t > 0.24; }; } } finally { M.bare = false; } X.field.saw('guest', 'up'); yield* lunge(M, room, { hush: 0.13, show: 0.36 }); return true;
}
// ---------------- behind the door he opens ----------------
export function* door(M, d, other) {
  const X = M.X, P = M.P, F = M.flesh, here = X.cell.room, L = d.L, c = d.center; if (!body(M)) return false; const side = Math.sign(L.along === 'x' ? c.z - P.pos.z : c.x - P.pos.x) || 1; still(M, 2.4); if (other.light) black(other, 4); if (F) yield* F.prepare([here, other]); if ((d.want ?? 0) < 0.5 || M.flat(c) > 3) return false; const spot = (k) => (L.along === 'x' ? at(c.x, X.cell.y, c.z + side * k) : at(c.x + side * k, X.cell.y, c.z)); let k = 0.62; while (k < 1.1 && !clear(M, spot(k).x, spot(k).y, spot(k).z, 0.12, 1.6)) k += 0.16; if (k >= 1.1) return false; const p = spot(k);
  black(here, 0.12); yield 0.04; M.bare = true; try { F?.pose('mouth', { ...p, y: p.y - 0.36, yaw: facing(M, p.x, p.z), H: X.cell.h }); if (F?.c.pose) { F.c.pose.t = 1.7; F.c.open = 1; } if (F) F.dim = 0.85; M.out = new Stay(at(p.x, p.y + 1.7, p.z)); yield wait(() => (d.open ?? 0) > 0.42 && X.looks(p.x, p.y + 1.6, p.z, 0.7, 5), 1.5); if ((d.open ?? 0) < 0.3) return false; X.play('low_hit', { vol: 1 }); M.klak(1, at(p.x, p.y + 1.8, p.z)); P.shake = Math.max(P.shake ?? 0, 0.4); yield 0.3; } finally { M.leaveBody(); M.bare = false; if (F) F.dim = 1; }
  yield* lunge(M, here, { hush: 0.1, show: 0.4 }); for (let i = 0; i < 6; i++) X.play(`spur_${i % 3}`, { pos: at(p.x, p.y + 2.2, p.z), vol: 0.8 * 0.8 ** i, delay: i * 0.09, lp: 3000 - i * 380 }); X.field.saw('guest', 'react'); X.meet(other.id); M.D.body.exhaust(); yield 0.8; return true;
}
// ---------------- where he looks next ----------------
export function* sudden(M) { const room = M.X.cell?.room; if (!room || !body(M)) return false; if (M.flesh) yield* M.flesh.prepare([room]); if (M.X.cell?.room !== room) return false; yield* lunge(M, room, { hush: 0.08, show: 0.46 }); return true; }
// ---------------- the flashlight ----------------
function* torch(M) {
  const X = M.X, B = M.D.body, room = X.cell.room, F = M.flesh; if (!body(M)) return false; if (F) yield* F.prepare([room]); const back = () => { const f = M.P.forward, p = M.P.pos; return at(p.x - f.x * 0.9, p.y + 1.75, p.z - f.z * 0.9); };
  try {
    for (const [k, s] of settings.calm ? [[0.4, 0.5], [0.15, 0.5]] : [[0.25, 0.08], [1, 0.3], [0.1, 0.06], [0.8, 0.1], [0.3, 0.05], [1, 0.55], [0.06, 0.1], [0.5, 0.05]]) { B.fail = k; if (k < 0.3) X.play('lamp_strike', { vol: 0.35 }); yield s; if (!B.on || X.cell?.room !== room) return false; }
    B.fail = 0; X.play('lampOff', { vol: 0.5 }); black(room, 9); X.play('lamp_dies', { vol: 0.5 }); yield 1.1; const b = M.loop('guestBreath', { pos: back(), vol: 0.95, fade: 0.25, rate: 1.25 }); yield 1.9; M.klak(0.9, back()); yield 0.7; b?.stop?.(0.05); yield 0.55; if (X.cell?.room !== room) return true; yield* lunge(M, room, { hush: 0.2, after: 1.6 });
  } finally { B.fail = 1; if ((room.light?.black ?? 0) > 1.7) room.light.black = 0.4; } return true;
}
// ---------------- over his head ----------------
function* over(M) {
  const X = M.X, P = M.P, c = X.cell, room = c.room, { dx, dz, L } = line(M, 12), back = Math.min(10, reach(M, -dx, -dz, 10)), metal = /^f(9|10|11)$/.test(M.H.area), v = 7.4; let s = -back, beat = 0, n = 0, passed = false; const o = at(P.pos.x, c.y + c.h - 0.05, P.pos.z), p = (u) => at(o.x + dx * u, o.y, o.z + dz * u); X.play('grilleRattle', { pos: p(s), vol: 0.5 }); yield 0.7;
  yield wait((dt) => { s += v * dt; if ((beat -= dt) <= 0) { beat = 0.085 + (n % 4 === 3 ? 0.07 : 0); n++; const q = p(s); X.play(`${metal ? 'grip_metal' : 'spur'}_${n % 3}`, { pos: q, vol: 0.85, ref: 2.4, rand: 0.08 }); if (n % 2) X.play(`klak_${n % 8}`, { pos: q, vol: 0.55, rand: 0.1 }); X.play('thud', { pos: q, vol: 0.5, lp: 500, rand: 0.1 }); if (Math.abs(s) < 3) M.small.push(dustfall(M, V3(q), 16)); } if (!passed && s > -0.6) { passed = true; P.shake = 0.45; black(room, 0.16); X.play('lamp_swing', { pos: p(0.8), vol: 0.5 }); X.play('dustTrickle', { pos: p(0), vol: 0.6 }); M.S.cast.bang?.(P.pos, 0.6); } return s > L; }, 4);
  X.sign(true); X.play('tileFall', { pos: p(L), vol: 0.5 }); X.play('grilleRattle', { pos: p(L), vol: 0.6, delay: 0.15 }); M.settle(p(L)); M.knownAt = M.t; X.field.saw('guest', 'up'); return true;
}
// ---------------- all the handles ----------------
const near = (M) => M.X.doors().filter((d) => d.L.kind === 'door' && !d.open && !d.dead && M.flat(d.center) < 9);
function* handles(M) {
  const X = M.X, room = X.cell.room, l = near(M), r = () => M.roll(0, 1); if (l.length < 3) return false; yield 0.8;
  for (const round of [0, 1, 2]) { for (const d of l) { if (d.open) continue; const at0 = r() * (round ? 0.25 : 0.5); X.play(round < 2 ? 'handleTurn' : 'door_locked', { pos: d.center.clone(), vol: 0.75, delay: at0, rand: 0.08 }); d.turnHandle(round < 2 ? 1.1 : 0.5); } yield [1.7, 1.2, 0.5][round]; if (X.cell?.room !== room) return true; }
  for (const d of l) X.play('thud', { pos: d.center.clone(), vol: 0.9, delay: r() * 0.05 }); X.play('low_hit', { vol: 0.5 }); M.P.shake = 0.5; black(room, 0.5); M.S.cast.bang?.(M.P.pos, 0.8); X.sign(true); yield 2.4;
  const d = l.filter((q) => !q.open && !q.shut && !M.D.lock(q.L) && !M.D.hands.wedged(q) && M.flat(q.center) > 1.6).sort((a, b) => M.flat(a.center) - M.flat(b.center))[0]; if (d) { X.play('door_creak', { pos: d.center.clone(), vol: 0.7 }); yield* swing(d, 0.42, 3.4); const o = d.L.A.room === room ? d.L.B?.room : d.L.A.room; if (o?.light) black(o, 6); M.settle(at(d.center.x, d.center.y + 1.2, d.center.z)); M.knownAt = M.t; X.play('breathing', { pos: d.center.clone(), vol: 0.5, dur: 5, rate: 0.72, lp: 1300 }); yield 3; } return true;
}
// ---------------- behind him, in the mirror ----------------
const roomOf = (o) => { for (; o; o = o.parent) if (o.userData.R) return o.userData.R; return null; };
const mirror = (M) => { if (!can.bake) return null; const R = M.X.cell.room, e = M.P.eyePos; for (const m of sheets) { if (m.userData.water || m.userData.floor || m.name !== 'mirror' || roomOf(m) !== R) continue; m.updateWorldMatrix(true, false); const p = new THREE.Vector3(); for (const c of m.userData.corners) p.add(M3.set(...c)); p.multiplyScalar(0.25).applyMatrix4(m.matrixWorld); const n = new THREE.Vector3(...m.userData.normal).transformDirection(m.matrixWorld), d = p.distanceTo(e); if (d < 2.4 && M3.copy(e).sub(p).dot(n) > 0.35) return { p, n }; } return null; };
function* glass(M) {
  const X = M.X, F = M.flesh, P = M.P, c = X.cell, room = c.room, g = mirror(M); if (!g || !F) return false; yield* F.prepare([room]); let t = 0; const sees = () => X.cell?.room === room && angle(M, g.p) < 0.5 && M.flat(g.p) < 2.4; yield wait((dt) => { t = sees() ? t + dt : 0; return t > 0.7 || X.cell?.room !== room; }, 14); if (t < 0.7) return false;
  const e = P.pos; let d = 0.7; while (d > 0.42 && !clear(M, e.x + g.n.x * d, e.y, e.z + g.n.z * d, 0.1, 1.4)) d -= 0.12; const x = e.x + g.n.x * d + g.n.z * 0.36, z = e.z + g.n.z * d - g.n.x * 0.36, G = F.guest.group, kept = []; G.traverse((q) => { kept.push([q, q.layers.mask]); q.layers.set(SHOWN); });
  try { black(room, 0.14); X.play('lamp_strike', { vol: 0.5 }); yield 0.07; F.pose('mouth', { x, y: c.y - 0.26, z, yaw: Math.atan2(-g.n.x, -g.n.z), H: c.h }); F.dim = 2.4; if (F.c.pose) F.c.pose.t = 1.2; M.out = new Stay(at(x, c.y + 1.7, z)); M.bare = true; t = 0; yield wait((dt) => { if (sees()) t += dt; return t > 0.9 || X.cell?.room !== room || angle(M, g.p) > 1.2; }, 6); if (t > 0.3) { M.klak(1, at(x, c.y + 1.9, z)); X.play('low_hit', { vol: 0.55 }); X.field.saw('guest', 'rooms'); yield wait(() => angle(M, g.p) > 1.1, 0.8); X.sign(true); X.meet(room.id); } black(room, 0.8); X.play('lamp_dies', { vol: 0.8 }); yield 0.1; }
  finally { M.leaveBody(); M.bare = false; F.dim = 1; for (const [q, m] of kept) q.layers.mask = m; } X.play('breathing', { pos: at(x, c.y + 1.7, z), vol: 0.7, dur: 1.6, rate: 0.7 }); yield 0.8; return true;
}

export const FRIGHTS = {
  ...FACES,
  wave: { most: 7, go: wave, ok: (M) => corridor(M) && M.P.moving && line(M, 24).L > 12 },
  blink: { most: 5, go: blink, ok: (M) => corridor(M) && body(M) && line(M, 15).L > 9 },
  torch: { most: 5, from: 2, go: torch, ok: (M) => { const c = M.X.cell; return body(M) && !!c && M.D.body.on && M.D.body.charge > 0.1 && !M.D.sat && !M.D.hid && !c.room.safe && c.h < 3.3 && c.h > 2; } },
  over: { most: 12, from: 1, go: over, ok: (M) => { const c = M.X.cell; return !!c && c.h < 3.3 && c.room.ceil !== 'sky' && !c.room.safe && line(M, 12).L + reach(M, ...ahead(M).map((v) => -v), 10) > 9; } },
  handles: { most: 4, from: 1, go: handles, ok: (M) => corridor(M) && !M.P.running && near(M).length >= 4 },
  drop: { most: 5, go: drop, ok: (M) => { const c = M.X.cell; return body(M) && !!c && !c.room.safe && !M.D.sat && !M.D.hid && c.room.ceil !== 'sky' && c.h < 3.3 && c.h > 2.2 && reach(M, ...ahead(M), 4) > 2.6; } },
  glass: { most: 6, go: glass, ok: (M) => { const c = M.X.cell; return !!M.flesh && !!c && !c.room.safe && !!mirror(M); } },
};
export const pickFright = (M) => { const l = Object.entries(FRIGHTS).filter(([k, q]) => (k !== M.lastFright || M.t - (M.frightAt ?? 0) > 360) && (M.used['fright ' + k] ?? 0) < q.most && M.X.chapter >= (q.from ?? 2) && q.ok(M)); if (!l.length) return null; if (l.some(([k]) => k === 'sight') && M.roll(0, 1) < (M.used['fright sight'] ? 0.3 : 0.6)) return 'sight'; const rare = l.filter(([k]) => RARE.has(k)); /* what needs a certain place goes first, when there is one */ return (rare.length && M.roll(0, 1) < 0.75 ? M.pick(rare) : M.pick(l))[0]; };
const RARE = new Set(['glass', 'under', 'shade', 'feet']);
