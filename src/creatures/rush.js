// "Don't look at the ceiling" (the owner, 25 Dec 2026): it hangs up there and does nothing, until he looks at it, or towards it. Then it
// comes, at once and as fast as it can, over the ceiling or on all four, and takes hold of him. What saves him: a shut door between them,
// a place that is safe, or to look away in the first moment and stand still: then it gallops on over his head.
// mind.js counts how long he has looked (eyes) and breaks off whatever it was doing for this (snap).
import * as THREE from 'three';
import { MIND } from '../data/tuning.js';
import { settings } from '../systems/settings.js';
import { Stay, angle, clear, floorSpot } from './places.js';
import { attack } from './danger.js';
import { jolt, lunge } from './frights.js';
import { dustfall } from './signs.js';

const C = MIND.rush, at = (x, y, z) => ({ x, y, z });
// may it run in a straight line from a to b? over the ceiling only while the ceiling is one and the same
function same(M, a, b) { const L = M.H.layout, c = M.X.cell, n = Math.max(2, Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.5)); for (let i = 0; i <= n; i++) { const q = L.cellAt(a.x + ((b.x - a.x) * i) / n, c.y + 0.2, a.z + ((b.z - a.z) * i) / n, [M.H.area]); if (!q || Math.abs(q.h - c.h) > 0.05 || Math.abs(q.y - c.y) > 0.05 || q.room.ceil === 'sky') return false; } return true; }
function free(M, a, b) { const n = Math.max(2, Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.35)); for (let i = 0; i < n; i++) if (!clear(M, a.x + ((b.x - a.x) * i) / n, M.P.pos.y, a.z + ((b.z - a.z) * i) / n, 0.12, 1.1)) return false; return true; }
const door = (M, a) => M.X.doors().filter((d) => d.L.kind === 'door' && d.open < 0.35).map((d) => [d, Math.abs(d.center.x - a.x) + Math.abs(d.center.z - a.z)]).sort((p, q) => p[1] - q[1])[0]?.[0] ?? null;

export function* rush(M, why = 'взгляд') {
  const X = M.X, P = M.P, F = M.flesh, S = M.S, h = M.head(), log = { what: 'бросок на взгляд', why, room: X.cell?.room.id }; if (!h || !X.cell) return false; const room = X.cell.room, metal = /^f(9|10|11)$/.test(M.H.area); log.d = +M.flat(h).toFixed(1);
  // for a blink it is quite still. Then the head comes round, and it screams
  M.klak(1, h); X.play('klak_fast', { pos: h, vol: 0.9, delay: 0.05 }); P.shake = Math.max(P.shake ?? 0, 0.25); yield settings.calm ? 0.35 : 0.2; X.play('guest_shriek', { pos: at(h.x, h.y, h.z), vol: 1.25, ref: 4.5, rand: 0.06 }); X.play('low_hit', { vol: 0.8 }); S.cast.bang?.(P.pos, 0.8); M.D.body.jump?.(); X.sign(true);
  const c = X.cell; let up = c.h < 3.4 && h.y > c.y + 1.7 && same(M, h, P.pos), from = at(h.x, c.y, h.z), blocked = false;
  if (!up && !(Math.abs(h.y - P.eyePos.y) < 2.6 && free(M, h, P.pos))) { /* no straight way: the light fails, and it is much nearer */ if (room.light) room.light.black = 0.34; X.play('lamp_dies', { vol: 0.8 }); const n = floorSpot(M, { near: 3.2, far: 8, from: 0, to: 0.8 }) ?? floorSpot(M, { near: 2.2, far: 8, from: 0, to: 3.2 }); yield 0.16; if (!n) { M.leaveBody(); if (!X.cell) return true; yield* seize(M, log); return true; } from = at(n.x, n.y, n.z); }
  const m = { p: new THREE.Vector3(from.x, c.y, from.z), yaw: Math.atan2(P.pos.x - from.x, P.pos.z - from.z), u: 0, up: up ? -1 : 1, H: c.h }, stay = (M.out = new Stay(at(from.x, c.y + (up ? c.h - 0.7 : 1), from.z)));
  if (F) { yield* F.prepare([...new Set([room, M.H.layout.cellAt(from.x, c.y + 0.2, from.z, [M.H.area])?.room ?? room])]); F.pose('rush', { x: m.p.x, y: m.p.y, z: m.p.z, yaw: m.yaw, H: c.h, o: { mover: m } }, F.shown ? 0.12 : 0); F.c.open = 1; }
  let v = 5, beat = 0, away = 0, blind = 0, t = 0, out = null, was = 1e9; const scream = M.loop('guest_chase', { pos: () => _p.copy(m.p).setY(m.p.y + 1.6), vol: 0.8, fade: 0.05 }); void scream;
  yield (dt) => {
    t += dt; v = Math.min(C.speed, v + dt * C.gain); const dx = P.pos.x - m.p.x, dz = P.pos.z - m.p.z, d = Math.hypot(dx, dz), k = Math.min(d, v * dt); if (d > 0.01) { m.p.x += (dx / d) * k; m.p.z += (dz / d) * k; const a = Math.atan2(dx, dz); m.yaw += Math.atan2(Math.sin(a - m.yaw), Math.cos(a - m.yaw)) * Math.min(1, dt * 14); } m.u += k / 4.2; stay.p.x = m.p.x; stay.p.z = m.p.z;
    if ((beat -= dt) <= 0) { beat = 0.055 + 0.03 * Math.random(); const q = at(m.p.x, m.p.y + (up ? c.h - 0.1 : 0.1), m.p.z); X.play(`${metal ? 'grip_metal' : 'spur'}_${Math.floor(t * 10) % 3}`, { pos: q, vol: 1, ref: 2.6, rand: 0.1 }); X.play(`klak_${Math.floor(t * 17) % 8}`, { pos: q, vol: 0.75, rand: 0.12 }); X.play('thud', { pos: q, vol: 0.7, lp: 520, rand: 0.12 }); if (up) M.small.push(dustfall(M, new THREE.Vector3(q.x, q.y, q.z), 10)); if (!settings.calm && room.light && Math.random() < 0.5) room.light.black = 0.045; P.shake = Math.max(P.shake ?? 0, Math.min(0.5, 1.6 / Math.max(2, d))); }
    // his eyes: away from it in the first moment, and his feet still
    const off = angle(M, at(m.p.x, m.p.y + (up ? c.h - 0.5 : 1.2), m.p.z)) > C.away || (up && P.pitch < -0.5); away = off && !P.running && t < 1.2 ? away + dt : off ? away : 0; if (!X.cell || X.cell.room.safe) { out = 'безопасное место'; return true; } if (M.D.hid) { out = 'спрятался'; return true; }
    const wall = M.G.world.rayBlocked(P.eyePos, at(m.p.x, P.eyePos.y, m.p.z)); blind = wall ? blind + dt : 0; if (wall && d > 1) { const q = door(M, P.pos); if (q && M.flat(q.center, m.p) < 1.6) { blocked = q; out = 'дверь'; return true; } if (blind > 1.1) { out = 'потеряло'; return true; } } was = Math.min(was, d);
    if (d < C.reach) { out = away > C.still ? 'мимо' : 'схватило'; return true; } return t > 5 && !!(out = 'потеряло');
  };
  log.out = out; log.sec = +t.toFixed(1); X.met = X.t; M.mercy = M.t + C.mercy; X.field.saw('guest', 'look'); M.hush();
  if (out === 'схватило') { yield* seize(M, log); return true; }
  if (out === 'мимо') { /* over his head and on */ const f = at(Math.sin(m.yaw), 0, Math.cos(m.yaw)); if (room.light) room.light.black = 0.7; X.play('lamp_dies', { vol: 0.8 }); P.shake = 0.8; yield 0.06; M.leaveBody(); for (let i = 0; i < 9; i++) X.play(`spur_${i % 3}`, { pos: at(P.pos.x + f.x * i * 0.95, c.y + c.h - 0.1, P.pos.z + f.z * i * 0.95), vol: 0.95 * 0.86 ** i, delay: i * 0.1 }); X.play('guestBreath', { pos: at(P.pos.x, c.y + 2, P.pos.z), vol: 0.9, dur: 0.8, rate: 1.4 }); M.write(log); X.meet(room.id); M.D.body.exhaust(); yield 1.6; return true; }
  if (blocked) { /* it hits the door from the other side, three times */ if (F) M.leaveBody(); for (let i = 0; i < 3; i++) { X.play('door_slam', { pos: blocked.center.clone(), vol: 1.1 - i * 0.12, rand: 0.08 }); X.play('thud', { pos: blocked.center.clone(), vol: 1 }); X.play('door_locked', { pos: blocked.center.clone(), vol: 0.9 }); P.shake = 0.7 - i * 0.12; yield [0.42, 0.5, 0.9][i]; } blocked.turnHandle?.(1.2); X.play('handleTurn', { pos: blocked.center.clone(), vol: 0.9 }); X.play('guestBreath', { pos: blocked.center.clone(), vol: 0.9, dur: 2.6, lp: 1600 }); M.write(log); X.meet(room.id); yield 2.4;
    if (X.chapter >= 3 && X.cell && !X.cell.room.safe && M.roll(0, 1) < C.over) { /* there is a gap above every door */ const p = blocked.center, o = P.pos, y = X.cell.y + X.cell.h - 0.1; X.play('gapSqueeze', { pos: at(p.x, p.y + 1.1, p.z), vol: 1 }); M.klak(0.9, at(p.x, p.y + 1.1, p.z)); yield 1.5; for (let i = 0; i < 6; i++) X.play(`spur_${i % 3}`, { pos: at(p.x + ((o.x - p.x) * i) / 5, y, p.z + ((o.z - p.z) * i) / 5), vol: 0.9, delay: i * 0.13 }); yield 1.4; yield* lunge(M, X.cell?.room, { hush: 0.12 }); } return true; }
  if (M.seen(0.95)) { M.dark(0.6); yield 0.2; } M.write(log); M.leaveBody(); yield 0.8; return true;
}
const _p = new THREE.Vector3();
function* seize(M, log) { const p = M.head() ?? M.P.eyePos; jolt(M, at(p.x, p.y, p.z), 1); yield* attack(M, log, { quick: true, quiet: true }); M.write(log); }
