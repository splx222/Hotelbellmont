// The rare moments when it really takes hold of him (C5.3, C5.4). First he hears it three times, then it comes over the ceiling. He can go
// where it loses him, hide, or stand still. If it reaches him, it costs something, never the game: a wound, something out of his bag, or
// he wakes in another part of the hotel.
import { MIND, BODY } from '../data/tuning.js';
import { PLACED, KINDS, kindOf } from '../data/items.js';
import { find, usable, Stay, clear, seenBy } from './places.js';
import { shoes } from './bits3d.js';

const C = MIND.danger, at = (x, y, z) => ({ x, y, z }), wait = (f, max) => { let t = 0; return (dt) => (t += dt) >= max || f(dt); };
export const BEDS = ['f4/418', 'f3/317', 'f4/404'];
export function* danger(M, why) {
  const X = M.X, P = M.P, log = { what: 'опасность', why, room: X.cell.room.id, signs: X.signs.filter((s) => X.t - s.t < 60).length, loud: X.signs.filter((s) => s.loud && X.t - s.t < 60).length, warned: 0 }; const was = X.dangerAt; M.due.danger = M.t + M.roll(...C.every); X.dangers++; X.dangerAt = X.t; M.dreads.push(log); let g = 0; const began = M.t; let i = 0;
  // three joints, quicker each time, while it finds its way out of the dark
  const call = { t: 0, update(dt) { if ((this.t -= dt) > 0) return false; M.klak(0.75 + i * 0.1); log.warned++; this.t = C.warn[i++]; return i >= 3; } }; M.small.push(call); let q = null; for (let k = 0; k < 4 && !q; k++) { q = X.cell && !X.cell.room.safe ? yield* M.spot({ near: 3.5, far: 13, max: 12 }) : null; if (!q) yield 1; } if (!q) { X.dangers--; X.dangerAt = was; M.due.danger = M.t + 240; M.dreads.pop(); M.write({ what: 'не нашло дороги', why }); return null; } // only its joints, this time
  const w = yield* M.crawl(q.way); g = M.t - began; if (g < 2.5) yield 2.5 - g; if (M.X.cell?.room.safe) { log.out = 'безопасное место'; return log.out; }
  const F = M.flesh, R = M.routes(M.H.area), up = R.nodes.filter((n) => (n.kind === 'ceiling' || n.kind === 'pipe') && usable(M, n)); let tock = 0, still = 0, lost = 0, out = null, think = 0, moved = 0, T = 0; w.to(w.len, C.speed); log.d = +M.flat(M.head() ?? M.p).toFixed(1);
  yield (dt) => {
    T += dt; if ((tock -= dt) <= 0 && M.head()) { const p = M.head(), k = Math.min(1, M.flat(p) / 9); tock = 0.2 + 0.5 * k; X.play(`klak_${i++ % 8}`, { pos: p, vol: 0.5, rand: 0.05 }); X.play(`${/^f(9|10|11)$/.test(M.H.area) ? 'grip_metal' : 'spur'}_${i % 3}`, { pos: p, vol: 0.35, delay: 0.07 }); } // quicker, the nearer it is
    const there = w.step(dt), h = M.head(), d = M.flat(h), room = X.cell?.room; moved = P.moving ? 0 : moved + dt; still = P.moving ? 0 : still + dt; if (!room || room.safe) { out = 'ушёл в безопасное место'; return true; }
    if (d < C.reach && !M.D.hid && moved < 0.45) { out = 'схватило'; return true; } if (still > C.still && d < 3.5) { out = 'он замер'; return true; } if (M.D.hid && (d < 4 || there)) { out = 'он спрятался'; return true; }
    lost = d > 8 && M.G.world.rayBlocked(P.eyePos, h) ? lost + dt : 0; if (lost > C.lost) { out = 'потеряло'; return true; } if (T > C.most) { out = 'время вышло'; return true; }
    if ((think -= dt) <= 0 && w.len - w.s < 2.4) { think = 0.12; const last = w.way.at(-1), near = up.filter((n) => n.cell.room === room), to = near.length ? near.reduce((a, b) => (M.flat(b) < M.flat(a) ? b : a)) : null; if (to && to !== last && (!F || F.skin.ready)) { const p = find(last, to, (n) => usable(M, n) && n.kind !== 'vent' && n.kind !== 'floor'); if (p) { const l = []; let m = 0; for (const n of p.slice(1)) { if (F && !F.rooms.includes(n.cell.room)) { F.want([room, n.cell.room, last.cell.room]); break; } m += Math.hypot(n.x - (l.at(-1) ?? last).x, n.y - (l.at(-1) ?? last).y, n.z - (l.at(-1) ?? last).z); l.push(n); if (m > 2.2 && n.kind !== 'gap') break; } if (l.length && l.at(-1).kind !== 'gap') { w.add(l); w.to(w.len, C.speed); } } } } return false;
  };
  log.out = out; log.sec = +T.toFixed(1); M.write({ ...log }); if (out === 'схватило') { yield* attack(M, log); return out; }
  if (out === 'он замер' || out === 'он спрятался') { w.hold(); const b = M.loop('guestBreath', { pos: M.head(), vol: 0.65, fade: 0.5 }); X.field.saw('guest', 'react'); yield wait(() => out === 'он замер' && P.moving && M.flat(M.head()) > 2.5, out === 'он замер' ? 3.6 : 6); b?.stop?.(0.7); } if (M.seen(0.95) || seenBy(M, { ...M.head(), n: [0, 0, 0], kind: 'x' })) { M.dark(0.6); yield 0.3; }
  M.leaveBody(); yield* search(M); return out;
}
// state 5: once to where it last heard him, slowly, over his head
function* search(M) { M.act.state = 5; const p = M.P.pos, near = [...M.vents()].filter((n) => M.flat(n, p) > 2).sort((a, b) => M.flat(a, p) - M.flat(b, p))[0]; M.go(near, 1.2); for (const s of [3.5, 4.2, 4.6]) { yield s; M.klak(0.35, M.p.clone(), 1500); } yield 2; M.away(); }

// about two seconds: the arms, a weight, darkness, breath
export function* attack(M, log = {}, { room = M.X.cell.room, only = null, quiet = false, quick = false } = {}) {
  const X = M.X, P = M.P, F = M.flesh, f = P.forward, l = Math.hypot(f.x, f.z) || 1; if (!quiet && !M.used.attack) X.loud++; M.used.attack = 1; X.met = X.t; P.moveLocked = true; let x = P.pos.x + (f.x / l) * 0.85, z = P.pos.z + (f.z / l) * 0.85; if (!clear(M, x, P.pos.y, z, 0.05, 1.2)) { x = P.pos.x + (f.x / l) * 0.45; z = P.pos.z + (f.z / l) * 0.45; } const c = X.cell ?? room.cells[0], low = (c.h ?? 2.5) < 3.2;
  if (F) F.pose(low && !quick ? 'grab' : 'mouth', { x, y: P.pos.y, z, yaw: Math.atan2(P.pos.x - x, P.pos.z - z), H: c.h ?? 2.5 }, quick ? 0.09 : 0.22); M.out = new Stay(at(x, P.pos.y + 1.7, z)); if (F?.c.pose) F.c.pose.t = 1.7; P.lookAtPoint?.(at(x, P.pos.y + 1.75, z), 0.2); X.play('klak_3', { vol: 1, pos: at(x, P.pos.y + 2, z) }); try { yield quick ? 0.34 : 0.62;
  P.shake = 1; X.play('thud', { vol: 1, lp: 600 }); X.play('throat', { vol: 0.9 }); X.play('guest_attack', { vol: 1 }); X.play('guestBreath', { vol: 0.8, dur: 2.2 }); X.play('ears_ringing', { vol: 0.4, delay: 1 }); M.D.faint.down({ hard: true }); X.play('bodyFall', { vol: 0.7, delay: 0.42 }); yield 1.5; } finally { P.moveLocked = false; } M.leaveBody(); const kind = only ?? cost(M); log.cost = kind; consequence(M, kind, log); if (M.D.faint.lies && !M.D.faint.acts) M.D.faint.rise({ wait: 0.4 }); M.away(); M.D.pending = 'body'; yield 0.1;
}
function cost(M) { if (M.D.body.wound >= 3) return 'elsewhere'; const r = M.roll(0, 1), A = MIND.after; return r < A.wound ? 'wound' : r < A.wound + A.lost && spare(M) ? 'lost' : r < A.wound + A.lost ? 'wound' : 'elsewhere'; }
// something of his that lies again where he once found it, on a floor he can reach
const spare = (M) => { const D = M.D, l = [...D.taken].filter((id) => PLACED[id] && ['battery', 'bandage'].includes(kindOf(id)) && D.count(kindOf(id)) > 0); return l.length ? l.at(-1) : null; };
export function consequence(M, kind, log = {}) {
  const D = M.D, X = M.X, H = M.H; D.up?.(); const part = D.body.any(); if (kind === 'wound') { D.body.hurt(1, part); return; } /* whatever else it costs, it has had hold of him, and one sees where */ D.body.scratch(part); D.body.exhaust();
  if (kind === 'lost') { const id = spare(M), room = PLACED[id]; D.taken.delete(id); D.refresh(); const r = D.map.rooms[room]; if (r) r.l = (r.l ?? 0) + 1; /* that room is yellow again on his plan, and nothing says why */ log.lost = id; D.say(`Сумка расстёгнута. ${KINDS[kindOf(id)].name}: одной не хватает.`, 5); return; }
  const open = BEDS.filter((id) => id !== X.cell?.room.id && (D.been[id.split('/')[0]] || id[1] === '3')), id = open[Math.floor(M.roll(0, open.length))] ?? BEDS[1]; log.to = id; wake(M, id);
}
// he wakes beside a bed that has been made, his shoes side by side, the door open
export function wake(M, id) { const X = M.X, D = M.D, H = M.H; X.put(id); const R = H.layout.rooms.get(id), bed = R.things?.pieces.find((p) => p.name === 'bed'); for (const d of X.doors(R)) if (!/-bath$/.test(d.L.B?.room.id ?? '') && !d.dead && !d.shut) { if (D.lock(d.L)) D.said.add('let ' + d.id); /* it carried him in through this door: he must never lie behind a lock whose key he hasn't got */ d.open = d.want = 1; d.set(); } if (bed) { const s = shoes(M, bed, R), y = R.cells[0].y, e = s.pos ?? bed.place, l = []; M.small.push(s); for (let d = 0.75; d < 1.9; d += 0.25) for (let a = 0; a < 6.28; a += 0.39) { const x = e.x + Math.sin(a) * d, z = e.z + Math.cos(a) * d; if (H.layout.cellAt(x, y + 0.1, z, [R.area])?.room === R && clear(M, x, y, z, 0.32)) l.push({ x, z, k: Math.abs(d - 1.2) - 0.25 * Math.hypot(x - bed.place.x, z - bed.place.z) }); } const p = l.sort((a, b) => a.k - b.k)[0]; if (p) { H.place({ x: p.x, y, z: p.z, yaw: Math.atan2(p.x - e.x, p.z - e.z) }); M.P.pitch = -0.62; D.faint.lay(bed, { x: p.x, y, z: p.z, yaw: Math.atan2(p.x - e.x, p.z - e.z), pitch: -0.62 }); D.faint.rise({ wait: 0.9 }); } } M.woke = id; D.map.t = 0; D.say('Кровать застелена. Ботинки стоят рядом. Я их не снимал.', 6); D.pending = 'fall'; void BODY; }
