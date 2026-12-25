// More of what the hotel does to frighten him (the owner, 25 Dec 2026: "much, much more scary"). Each is an Act like those of frights.js.
//   vanish    he looks at it, and it is gone. That is not the end of it
//   feet      a strip of light under a shut door, and two feet come and stand in it
//   shade     somebody's shadow falls into the dark room. In the doorway stands nobody
//   under     from under the bed something takes hold of his leg
//   sight     the lamps fail for a moment; for a moment they are on again, and it hangs from the ceiling; dark; and it is gone
//   blackout  every lamp of the floor goes out, and in the dark it comes nearer
import * as THREE from 'three';
import { can, NIGHT } from '../world/light.js';
import { settings } from '../systems/settings.js';
import { floorSpot, Stay } from './places.js';
import { dustfall } from './signs.js';
import { behind } from './noises.js';
import { lunge, jolt, lampsOn } from './frights.js';

const at = (x, y, z) => ({ x, y, z }), wait = (f, max) => { let t = 0; return (dt) => (t += dt) >= max || f(dt); }, V3 = (p) => new THREE.Vector3(p.x, p.y, p.z);
const still = (M, sec) => M.X.G.audio.still?.(sec), black = (R, sec) => { if (R?.light) R.light.black = sec; };
const spurs = (M, from, to, n, gap, vol = 0.9) => { const metal = /^f(9|10|11)$/.test(M.H.area); for (let i = 0; i < n; i++) { const u = i / Math.max(1, n - 1); M.X.play(`${metal ? 'grip_metal' : 'spur'}_${i % 3}`, { pos: at(from.x + (to.x - from.x) * u, from.y, from.z + (to.z - from.z) * u), vol, ref: 2.4, delay: i * gap, rand: 0.08 }); if (i % 2) M.X.play(`klak_${i % 8}`, { pos: at(from.x + (to.x - from.x) * u, from.y, from.z + (to.z - from.z) * u), vol: vol * 0.7, delay: i * gap, rand: 0.1 }); } };

// while it only gathers, the story may go on and end it (Mind.mustStop); once it is at him, it is finished first
const firm = (M, on) => { if (M.act) M.act.hold = on; };
const leap = function* (M, room, o) { firm(M, true); return yield* lunge(M, room, o); };
// ---------------- he looked at it, and it is gone ----------------
export function* vanish(M, why = 'взгляд') {
  const X = M.X, P = M.P, h = M.head(), c = X.cell; if (!h || !c) return false; const room = c.room, log = { what: 'исчез под взглядом', why, room: room.id, d: +M.flat(h).toFixed(1) };
  still(M, 3.4); M.klak(0.9, h); yield 0.12; if (!settings.calm) black(room, 0.13); X.play('lamp_strike', { vol: 0.5 }); yield 0.05; M.leaveBody(); if (room.ceil !== 'sky') M.small.push(dustfall(M, V3(h), 14)); X.sign(true); X.field.saw('guest', 'react'); M.sights++; M.mercy = M.t + 25; M.scared = M.t + 9;
  yield M.roll(1.3, 2.8); if (!X.cell || X.cell.room.safe) { M.write(log); return true; } const r = M.roll(0, 1); log.then = 'ничего';
  if (r < 0.34) { // it breathes behind him, until he turns round
    log.then = 'за спиной'; const back = (q) => { const b = behind(M, 0.95, 1.8).p; return q ? q.set(b.x, b.y, b.z) : b; }, b = M.loop('guestBreath', { pos: back, vol: 0.6, fade: 0.35, rate: 1.15 }), yaw = P.yaw; X.play('cloth', { pos: back(), vol: 0.4 }); let turned = false; yield wait(() => (turned = Math.abs(Math.atan2(Math.sin(P.yaw - yaw), Math.cos(P.yaw - yaw))) > 1.5), 5.5); b?.stop?.(0.06);
    if (turned && M.roll(0, 1) < 0.62) { M.write(log); yield* lunge(M, X.cell?.room, { hush: 0.1, show: 0.5 }); return true; } X.play('klak_fast', { pos: back(), vol: 0.45 });
  } else if (r < 0.66) { // over the ceiling, from there to over his head, and there it stops
    log.then = 'над головой'; const y = X.cell.y + X.cell.h - 0.05, d = Math.hypot(h.x - P.pos.x, h.z - P.pos.z), n = Math.max(5, Math.round(d * 1.4)); spurs(M, at(h.x, y, h.z), at(P.pos.x, y, P.pos.z), n, 0.07); yield n * 0.07 + 0.1; M.small.push(dustfall(M, V3(at(P.pos.x, y, P.pos.z)), 26)); X.play('dustTrickle', { pos: at(P.pos.x, y, P.pos.z), vol: 0.7 }); black(X.cell?.room, 0.2); yield 1.5; M.klak(1, at(P.pos.x, y, P.pos.z)); X.play('guestBreath', { pos: at(P.pos.x, y - 0.3, P.pos.z), vol: 0.8, dur: 2.2 }); let up = false; yield wait(() => (up = P.pitch > 0.7), 3.5); if (up && M.roll(0, 1) < 0.5) { M.write(log); yield* lunge(M, X.cell?.room, { hush: 0.1 }); return true; }
  } else if (r < 0.84) { // his own lamp and all others fail, and then it stands there, near
    const n = floorSpot(M, { near: 1.7, far: 4.5, from: 0, to: 0.7 }), F = M.flesh; if (n && F) { log.then = 'ближе'; yield* F.prepare([X.cell.room]); black(room, 0.7); M.D.body.fail = 0; X.play('lamp_dies', { vol: 0.8 }); yield 0.45; F.pose('stand', { x: n.x, y: n.y, z: n.z, yaw: Math.atan2(P.pos.x - n.x, P.pos.z - n.z), H: n.cell.h }); M.out = new Stay(at(n.x, n.y + 2, n.z)); M.bare = true; try { yield 0.25; M.D.body.fail = 1; X.play('low_hit', { vol: 0.9 }); M.klak(1); P.shake = 0.5; yield 0.55; } finally { M.D.body.fail = 1; M.bare = false; } black(room, 0.9); yield 0.05; M.leaveBody(); yield 0.8; }
  }
  M.write(log); yield 1; return true;
}

// ---------------- two feet under the door ----------------
const shutDoor = (M) => { const c = M.X.cell; if (!c || c.room.corridor || c.room.safe || c.room.scenes?.length || M.D.hid) return null; return M.X.doors().find((d) => { const o = d.L.A.room === c.room ? d.L.B?.room : d.L.A.room, f = M.flat(d.center); return d.L.kind === 'door' && !d.dead && !d.open && !d.want && o?.corridor && o.mesh !== undefined && f > 1.7 && f < 7 && (!can.bake || (o.light?.glow ?? 0) > (c.room.light?.glow ?? 1) * 1.6); }) ?? null; };
function* feet(M) {
  const d = shutDoor(M), X = M.X, room = X.cell.room; if (!d) return false; const L = d.L, ax = L.along === 'x', n = (L.A.room === room ? 1 : -1) * L.dir, w = M.roll(0, 1) < 0.5 ? -1 : 1, g = (u, k) => (ax ? at(L.at + u, L.Y0, L.fixed - n * k) : at(L.fixed - n * k, L.Y0, L.at + u)), ghost = { x: 0, z: 0, r: 0.27, h: 2.45 }; firm(M, false); const go = (u, k) => { const p = g(u, k); ghost.x = p.x; ghost.z = p.z; return p; }; still(M, 9); yield 0.8;
  try {
    let u = 4.6; for (let i = 0; u > 0.3; i++) { X.play(`step_carpet_${i % 4}`, { pos: go(w * u, 0.7), vol: 0.55, rate: 0.68, ref: 2.6 }); X.play('thud', { pos: go(w * u, 0.7), vol: 0.2, lp: 420, rate: 0.8 }); u -= 0.72; if (u < 1.6) NIGHT.ghost = ghost; yield 0.74; if (X.cell?.room !== room || d.open) return true; }
    { let t = 0; yield (dt) => { t += dt; go(w * 0.3 * (1 - Math.min(1, t / 0.5)), 0.7 - 0.35 * Math.min(1, t / 0.5)); return t > 0.5; }; } X.sign(true); const door = () => d.center.clone(); X.play('step_carpet_1', { pos: door(), vol: 0.8, rate: 0.7 }); yield 2.2; const b = M.loop('guestBreath', { pos: door(), vol: 0.75, fade: 0.8, lp: 1500 }); yield 2.4; M.klak(0.7, door()); yield 0.9; X.play('handleTurn', { pos: door(), vol: 1.5, ref: 3 }); d.turnHandle?.(2.6); yield 2.6; if (X.cell?.room !== room || d.open) { b?.stop?.(0.1); return true; } b?.stop?.(0.1);
    const mad = M.roll(0, 1) < 0.55; if (!mad) { NIGHT.ghost = null; X.play('klak_fast', { pos: door(), vol: 0.5 }); yield 2.5; return true; /* the feet are gone, and nobody has walked away */ } yield 1.1;
    for (let i = 0; i < 5; i++) { X.play('door_slam', { pos: door(), vol: 1.25, rand: 0.08 }); X.play('thud', { pos: door(), vol: 1.2 }); d.rattle = 0.5; M.P.shake = 0.55; M.S.cast.bang?.(M.P.pos, 0.7); black(room, 0.06); yield [0.34, 0.3, 0.26, 0.5, 0.2][i]; } NIGHT.ghost = null;
    if (!d.shut && !M.D.lock(L) && !M.D.hands.wedged(d) && body(M)) { d.want = 1; d.slow = false; X.play('door_slam', { pos: door(), vol: 1.2, rate: 0.85 }); black(L.A.room === room ? L.B.room : L.A.room, 5); yield 0.75; if (M.flat(d.center) < 5 && M.roll(0, 1) < 0.6) yield* leap(M, room, { hush: 0.35 }); } return true;
  } finally { NIGHT.ghost = null; }
}
// ---------------- a shadow, and nobody ----------------
const openDoor = (M) => { const c = M.X.cell; if (!can.bake || !c || c.room.safe || c.room.scenes?.length || M.D.hid || !c.room.light) return null; return M.X.doors().find((d) => { const o = d.L.A.room === c.room ? d.L.B?.room : d.L.A.room, f = M.flat(d.center); return d.L.kind === 'door' && d.open > 0.6 && o?.light && f > 1.4 && f < 6 && o.light.glow > c.room.light.glow * 1.8 && !!o.light.lampNear(d) && !M.X.looks(d.center.x, d.center.y, d.center.z, 0.7, 9); }) ?? null; };
function* shade(M) {
  const d = openDoor(M), X = M.X, room = X.cell.room; if (!d) return false; const L = d.L, ax = L.along === 'x', n = (L.A.room === room ? 1 : -1) * L.dir, w = M.roll(0, 1) < 0.5 ? -1 : 1, ghost = { x: 0, z: 0, r: 0.27, h: 2.4 }, go = (u, k) => { ghost.x = ax ? L.at + u : L.fixed - n * k; ghost.z = ax ? L.fixed - n * k : L.at + u; }; still(M, 7); firm(M, false);
  try { NIGHT.ghost = ghost; let t = 0; const sees = () => X.looks(d.center.x, d.center.y + 0.3, d.center.z, 0.55, 9); yield (dt) => { t += dt; const u = Math.min(1, t / 3.2); go(w * 0.75 * (1 - u), 0.5); return t > 3.2 || sees() || X.cell?.room !== room; }; X.sign(true); M.klak(0.75, d.center); t = 0; yield (dt) => { t += dt; ghost.r = 0.27 + 0.05 * Math.sin(t * 1.4); return (t > 0.5 && sees()) || t > 7 || X.cell?.room !== room; }; NIGHT.ghost = null; const turned = sees(); yield 0.9; if (turned && M.roll(0, 1) < 0.6) yield* leap(M, X.cell?.room, { hush: 0.12, show: 0.48 }); else if (!turned) { const b = behind(M, 1, 1.7).p; X.play('guestBreath', { pos: b, vol: 0.6, dur: 1.8 }); yield 2; } return true; } finally { NIGHT.ghost = null; }
}
// ---------------- under the bed ----------------
const body = (M) => !!M.flesh || !can.bake;
const bedBy = (M) => { const c = M.X.cell; if (!c || c.room.safe || c.room.scenes?.length || M.D.sat || M.D.hid || M.D.faint.busy || !body(M)) return null; const p = M.P.pos; for (const q of c.room.things?.pieces ?? []) { if (!/^(bed|sickbed|bunk)$/.test(q.name) || !q.cols.length || (q.mode ?? 0) > 0) continue; const b = q.cols[0], x = Math.max(b.minX, Math.min(b.maxX, p.x)), z = Math.max(b.minZ, Math.min(b.maxZ, p.z)), d = Math.hypot(x - p.x, z - p.z); if (d < 0.8 && d > 0.05) return { x, z, d }; } return null; };
function* under(M) {
  const q = bedBy(M), X = M.X, P = M.P, F = M.flesh, room = X.cell.room, B = M.D.body; if (!q) return false; if (F) yield* F.prepare([room]); still(M, 4); yield 0.7; const b = bedBy(M); if (!b || X.cell?.room !== room) return false; const e = at(b.x, P.pos.y + 0.2, b.z), leg = M.roll(0, 1) < 0.5 ? 'legL' : 'legR', away = Math.atan2(b.x - P.pos.x, b.z - P.pos.z);
  X.play('cloth', { pos: e, vol: 1 }); X.play('klak_fast', { pos: e, vol: 1 }); P.shake = 0.9; P.moveLocked = true; black(room, 0.25); B.fail = 0.2; let t = 0; const y0 = P.yaw, want = away + Math.PI; yield (dt) => { t += dt; P.yaw = y0 + Math.atan2(Math.sin(want - y0), Math.cos(want - y0)) * Math.min(1, t / 0.22); P.pitch += (-0.9 - P.pitch) * Math.min(1, dt * 9); return t > 0.24; };
  try {
    M.bare = true; if (B.wound < 1) B.hurt(1, leg); else B.scratch(leg); M.D.faint.down({ hard: true, shut: 0.12, sharp: true, low: 0.3 }); X.play('bodyFall', { vol: 0.8, delay: 0.3 }); yield 0.66; /* its head goes where he looks: he lies there and can't turn away */ const see = P.camera, mid = () => { const e = see.position, f = new THREE.Vector3(0, 0, -1).applyQuaternion(see.quaternion); return at(e.x + f.x * 0.36, e.y + f.y * 0.36, e.z + f.z * 0.36); }, m = mid(), p = at(m.x, m.y - 1.8, m.z), yaw = Math.atan2(see.position.x - p.x, see.position.z - p.z), pose = (sec) => { F?.pose('mouth', { ...p, yaw, H: 2.5 }, sec); if (F?.c.pose) { F.c.pose.t = 1.7; F.c.open = 1; } }; pose(0); if (F) F.dim = 1.3; M.out = new Stay(m);
    /* put right again and again, gently, so that the head stays before his eyes while the throat opens */ const fit = function* (sec, k) { for (let t = 0; t < sec; t += 0.034) { yield 0.034; const h = F?.c.P.head, q = mid(); if (h) { p.x += (q.x - h.x) * k; p.y += (q.y + 0.1 - h.y) * k; p.z += (q.z - h.z) * k; pose(0); } } }; yield* fit(0.17, 0.6); if (room.light) { room.light.black = 0; room.light.surge = settings.calm ? 1.001 : 1.8; } B.fail = 1; jolt(M, m, 1); yield* fit(0.62, 0.3); if (M.D.faint.lies) M.D.faint.lies.sharp = false; black(room, 2.6); B.fail = 0; X.play('lamp_dies', { vol: 0.8 }); yield 0.05; M.leaveBody(); X.play('dragFar', { pos: e, vol: 0.9 }); yield 1.5;
  } finally { P.moveLocked = false; M.bare = false; B.fail = 1; if (F) F.dim = 1; if (room.light) room.light.surge = 1; if (M.out) M.leaveBody(); }
  if (M.D.faint.lies && !M.D.faint.acts) M.D.faint.rise({ wait: 0.3 }); X.field.saw('guest', 'react'); X.meet(room.id); M.D.pending = 'body'; yield 3; return true;
}
// ---------------- dark, there, dark, gone (the owner, 25 Dec 2026) ----------------
// a place under the ceiling before him, one and the same ceiling, with nothing in between
const top = (M) => { const P = M.P, c = M.X.cell, f = P.forward, l = Math.hypot(f.x, f.z) || 1; if (!c) return null; for (const [d, u] of [[3.3, 0], [2.7, 0], [3.9, 0.12], [3.9, -0.12], [2.3, 0], [4.8, 0]]) { const x = P.pos.x + (f.x / l) * d - (f.z / l) * u * d, z = P.pos.z + (f.z / l) * d + (f.x / l) * u * d, q = M.H.layout.cellAt(x, c.y + 0.2, z, [M.H.area]); if (!q || q.room !== c.room || Math.abs(q.h - c.h) > 0.05 || Math.abs(q.y - c.y) > 0.05 || x < q.x0 + 0.5 || x > q.x1 - 0.5 || z < q.z0 + 0.5 || z > q.z1 - 0.5) continue; if (!M.G.world.rayBlocked(P.eyePos, at(x, q.y + q.h - 0.55, z))) return at(x, q.y, z); } return null; };
function* sight(M) {
  const X = M.X, P = M.P, F = M.flesh, B = M.D.body, c = X.cell, room = c.room, calm = settings.calm; if (F) yield* F.prepare([room]); let go = false; firm(M, false); yield wait(() => (go = P.moving && P.pitch > -0.35 && !!top(M)) || X.cell?.room !== room, 7); if (!go || X.cell?.room !== room || room.safe) return false; firm(M, true);
  const dark = new Set(), all = (sec) => { for (const R of [room, X.cell?.room, ...(M.H.seen ?? [])]) if (R) dark.add(R); for (const R of dark) black(R, sec); }; /* whatever was put out is lit again, wherever he has got to */ still(M, 3.5); X.play('lamp_flicker', { vol: 0.5 }); if (!calm) { all(0.07); yield 0.16; }
  try {
    all(9); B.fail = 0; X.play('lamp_dies', { vol: 0.8 }); X.sign(true); yield calm ? 0.7 : 0.5; const p = top(M); if (!p) { all(0.05); return true; } const yaw = Math.atan2(P.pos.x - p.x, P.pos.z - p.z), H = X.cell?.h ?? c.h, m = { p: V3(p), yaw, u: 0.2, up: -1, H }; M.bare = true; const hang = M.roll(0, 1) < 0.4 && H > 2.35;
    F?.pose(hang ? 'hang' : 'rush', { ...p, yaw, H, o: hang ? {} : { mover: m } }); if (F) { F.c.open = 1; F.dim = 0.85; } M.out = new Stay(at(p.x, p.y + H - 0.6, p.z)); yield 0.1;
    all(0.001); B.fail = 1; X.play('lamp_strike', { vol: 0.6 }); X.play('low_hit', { vol: 0.8 }); X.play('klak_fast', { pos: at(p.x, p.y + H - 0.5, p.z), vol: 1 }); P.shake = Math.max(P.shake ?? 0, 0.35); let t = 0; const sec = calm ? 0.85 : 0.55; yield (dt) => { t += dt; m.u += dt * 0.35; m.p.x += Math.sin(yaw) * dt * 0.5; m.p.z += Math.cos(yaw) * dt * 0.5; return t > sec; };
    X.field.saw('guest', 'up'); M.sights++; all(9); B.fail = 0; X.play('lamp_dies', { vol: 0.9 }); yield 0.05; M.leaveBody(); M.small.push(dustfall(M, new THREE.Vector3(p.x, p.y + H - 0.05, p.z), 20)); const w = M.roll(0, 1) < 0.5 ? 1 : -1; for (let i = 0; i < 5; i++) X.play(`spur_${i % 3}`, { pos: at(p.x - Math.sin(yaw) * i * w, p.y + H - 0.1, p.z - Math.cos(yaw) * i * w), vol: 0.8 * 0.82 ** i, delay: 0.05 + i * 0.09, rand: 0.08 }); yield calm ? 0.8 : 0.6;
  } finally { all(0.001); B.fail = 1; M.bare = false; if (F) F.dim = 1; if (M.out) M.leaveBody(); } X.play('tube', { vol: 0.4 }); X.meet(room.id); yield 1.2; return true;
}
// ---------------- all of the floor in the dark ----------------
const rooms = function* (M) { for (const b of M.H.built.values()) for (const R of b.A.rooms) if (R.light) yield R; };
function* blackout(M) {
  const X = M.X, P = M.P, S = M.S; M.nightAt = M.t; firm(M, false); let on = true; const T = M.roll(24, 36), hold = { update() { if (on) for (const R of rooms(M)) R.light.black = Math.max(R.light.black ?? 0, 0.25); return !on; }, dispose() { on = false; } }; still(M, T + 1);
  for (const s of settings.calm ? [0.4] : [0.1, 0.35, 0.07, 0.6]) { for (const R of rooms(M)) black(R, s); X.play('lamp_strike', { vol: 0.5 }); yield s + 0.12; } M.small.push(hold); X.play('breaker', { vol: 0.6, rate: 0.8 }); X.play('lamp_dies', { vol: 1 }); X.play('low_hit', { vol: 0.5 }); S.cast.bang?.(P.pos, 0.4); X.sign(true); let came = false;
  try {
    yield 3.6; const n = 5, y = () => (X.cell ? X.cell.y + Math.min(2.5, X.cell.h) - 0.1 : P.pos.y + 2.3); let a = M.roll(0, 6.283); X.play('far_scream', { vol: 0.5, rate: 0.85 });
    for (let i = 0; i < n; i++) { // every time nearer, and never from where he looks
      yield M.roll(2.6, 4.4); const d = 11 * (1 - i / n) + 1.6, f = Math.atan2(P.forward.x, P.forward.z) + Math.PI + M.roll(-1, 1), p = at(P.pos.x + Math.sin(f) * d, y(), P.pos.z + Math.cos(f) * d); a = f; if (X.cell?.room.safe) return true;
      if (i < n - 1) { spurs(M, at(P.pos.x + Math.sin(f + 0.5) * (d + 2), p.y, P.pos.z + Math.cos(f + 0.5) * (d + 2)), p, 4, 0.12, 0.8); yield 0.7; M.klak(0.7 + 0.1 * i, p); if (M.D.body.on && !settings.calm) for (const [k, s] of [[0.3, 0.07], [1, 0.12], [0.15, 0.08 + i * 0.05]]) { M.D.body.fail = k; yield s; } M.D.body.fail = 1; }
      else { const b = M.loop('guestBreath', { pos: at(p.x, P.pos.y + 1.8, p.z), vol: 0.65, fade: 0.3, rate: 1.2 }); yield M.roll(2, 3.4); b?.stop?.(0.05); yield 0.5; }
    } void a;
    came = M.roll(0, 1) < 0.7; if (came && X.cell && !X.cell.room.safe) { if (M.flesh) yield* M.flesh.prepare([X.cell.room]); on = false; yield* leap(M, X.cell.room, { hush: 0.15, show: 0.55, after: 1.8 }); }
  } finally { on = false; M.D.body.fail = 1; /* the lamps come back one after another, the nearest last */ for (const R of rooms(M)) { const c = R.cells[0]; black(R, 0.35 + 2.4 / (1 + 0.25 * Math.hypot((c.x0 + c.x1) / 2 - P.pos.x, (c.z0 + c.z1) / 2 - P.pos.z))); } X.play('breaker', { vol: 0.5 }); X.play('tube', { vol: 0.5 }); }
  yield 2; return true;
}

export const DREAD = {
  feet: { most: 6, from: 1, go: feet, ok: (M) => !M.D.sat && !!shutDoor(M) },
  shade: { most: 6, from: 1, go: shade, ok: (M) => !!openDoor(M) },
  under: { most: 4, from: 2, go: under, ok: (M) => !!bedBy(M) },
  sight: { most: 10, from: 2, go: sight, ok: (M) => { const c = M.X.cell; return !!c && body(M) && c.h < 3.4 && c.h > 2 && !c.room.safe && !['sky', 'stair', 'none'].includes(c.room.ceil) && !M.D.sat && !M.D.hid && M.P.moving && lampsOn(c.room) && !!top(M); } },
  blackout: { most: 5, from: 2, go: blackout, ok: (M) => { const c = M.X.cell; return !!c && !c.room.safe && !M.D.sat && !M.D.hid && /^f([2-7]|10)$/.test(M.H.area) && M.t - (M.nightAt ?? -999) > 420; } },
};
