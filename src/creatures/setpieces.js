// The two moments of D4 that belong to the ceiling. E-UP: he had been looking up, and has stopped; it stands on the floor behind him.
// E-CRAWL: a door opens behind his back, nobody is there; and for a tenth of a second he sees what he has been walking under.
import { MIND } from '../data/tuning.js';
import { settings } from '../systems/settings.js';
import { can } from '../world/light.js';
import { clear, retreat, usable, angle, Stay, seenBy } from './places.js';
import { strip, patch } from './signs.js';
import { gone, back } from './meetings.js';
import { lunge } from './frights.js';

const at = (x, y, z) => ({ x, y, z }), wait = (f, max) => { let t = 0; return (dt) => (t += dt) >= max || f(dt); };
// how far one can see from him along this direction, and whether the floor is free
export const reach = (M, dx, dz, far) => { const p = M.P.pos, y = p.y + 1.2; let d = 0; while (d < far) { d += 0.5; if (M.G.world.rayBlocked(at(p.x, y, p.z), at(p.x + dx * d, y, p.z + dz * d))) return d - 0.5; } return far; };
export const ahead = (M) => { const f = M.P.forward, X = Math.abs(f.x) > Math.abs(f.z); return X ? [Math.sign(f.x), 0] : [0, Math.sign(f.z)]; };
// ---------------- E-UP ----------------
export const up = (M, q) => (q === 'ready' ? upReady(M) : upGo(M));
function upReady(M) {
  const C = MIND.up, U = M.ups, n = 2 * C.last; if (M.used.up || M.X.chapter > 3 || U.length < 2 * C.over || !M.X.cell?.room.corridor || M.X.cell.h > 2.9 || !M.P.moving) return false; const late = U.slice(-n), early = U.slice(0, -n), share = (l) => l.reduce((a, b) => a + b, 0) / l.length; if (share(early) < C.much || share(late) > C.few) return false;
  const [x, z] = ahead(M); return reach(M, x, z, 12) + reach(M, -x, -z, 12) >= C.line && reach(M, -x, -z, 7) >= 4;
}
function* upGo(M) {
  const C = MIND.up, X = M.X, P = M.P, F = M.flesh, room = X.cell.room, [dx, dz] = ahead(M), c = X.cell; const p = at(P.pos.x + dx * 3.2, c.y + c.h - 0.02, P.pos.z + dz * 3.2); const s = strip(M, p); M.small.push(s); X.play('dustTrickle', { pos: p, vol: 0.6 }); X.play('tileShift', { pos: p, vol: 0.3 }); X.play('insulation_falls', { pos: p, vol: 0.4 }); X.sign(true); if (F) yield* F.prepare([room]);
  let walked = 0; const T = M.roll(4, 7), ok = yield* (function* () { yield wait((dt) => { if (P.moving) walked += dt; return walked > T; }, 25); return walked > T; })(); if (!ok || X.cell?.room !== room) return false; const [ex, ez] = ahead(M), far = Math.min(C.near, reach(M, -ex, -ez, C.near + 0.5) - 0.4); if (far < 3.4) return false; const q = at(P.pos.x - ex * far, c.y, P.pos.z - ez * far); if (!clear(M, q.x, q.y, q.z, 0.4) || X.looks(q.x, q.y + 1.2, q.z, 1, 12)) return false;
  const yaw = Math.atan2(P.pos.x - q.x, P.pos.z - q.z), H = { ...q, yaw, H: c.h }; if (F) F.pose('fours', H); M.out = new Stay(at(q.x, q.y + 1.4, q.z)); const snd = at(q.x, q.y + 0.5, q.z); for (const g of [1.1, 0.8, 0]) { M.klak(0.9, snd); yield g; }
  let t = 0; yield wait((dt) => { t = X.looks(q.x, q.y + 1.2, q.z, 0.7, 14) ? t + dt : 0; if (F?.c.pose && F.c.pose.t > 1.8 && t < 0.2) F.c.pose.t = 1.2; return t > 1; }, 14); if (t < 1) { yield* gone(M, 0.5); return false; }
  if (F?.c.pose) F.c.pose.t = 2.45; yield 0.35; M.S.speak(M.S.line('D4.4-01'), { from: at(q.x, q.y + 1.3, q.z), via: 'person', vol: 1 }); X.voiceAt = X.t; X.field.saw('guest', 'voice'); yield 2.7; if (!(yield* lunge(M, room, { soft: true, hush: 0.8, show: 0.45, after: 1.3 }))) { M.dark(C.dark); yield 0.3; M.leaveBody(); } hole(M, at(q.x, c.y + c.h - 0.035, q.z)); X.play('tileFall', { pos: at(q.x, c.y + c.h, q.z), vol: 0.45, delay: 0.5 }); M.write({ what: 'E-UP', room: room.id }); yield C.dark; return true;
}
// one ceiling tile is open, and stays so while he is on this floor
function hole(M, p) { if (!can.bake) return; const area = M.H.area, m = patch(M, 0.6, 0.6); m.material.map = null; m.material.color.set('#050404'); m.material.opacity = 1; m.material.needsUpdate = true; m.position.set(p.x, p.y, p.z); m.rotation.x = Math.PI / 2; M.small.push({ update: () => M.H.area !== area, dispose() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }); }

// ---------------- E-CRAWL ----------------
export const crawl = (M, q) => (q === 'ready' ? crawlReady(M) : crawlGo(M));
const door = (M, dx, dz) => M.X.doors().find((d) => { const x = d.center.x - M.P.pos.x, z = d.center.z - M.P.pos.z, b = -(x * dx + z * dz); return d.L.kind === 'door' && !d.open && !d.dead && !d.shut && !M.D.lock(d.L) && !M.D.hands.wedged(d) && b > 1.8 && b < 9 && !/713|714/.test((d.L.B?.room.id ?? '')); }) ?? null;
function crawlReady(M) { const c = M.X.cell; if ((M.used.crawl ?? 0) >= MIND.crawl.most || !c.room.corridor || c.h > 2.9 || !M.P.moving || M.P.running || M.D.sat) return false; const [x, z] = ahead(M); return reach(M, -x, -z, 10) > 6.5 && reach(M, x, z, 8) > 5 && !!door(M, x, z); }
function* crawlGo(M) {
  const C = MIND.crawl, X = M.X, P = M.P, F = M.flesh, room = X.cell.room, [dx, dz] = ahead(M), behind = (n) => -((n.x - P.pos.x) * dx + (n.z - P.pos.z) * dz), away = () => X.cell?.room !== room || P.seat; const R = M.routes(M.H.area), l = R.nodes.filter((n) => (n.kind === 'ceiling' || n.kind === 'pipe') && n.cell.room === room && usable(M, n) && behind(n) > C.behind[0] && behind(n) < C.behind[1] && Math.abs((n.x - P.pos.x) * dz) + Math.abs((n.z - P.pos.z) * dx) < 1.2); if (!l.length) { return false; } const n = M.pick(l), memo = new Map(), way = retreat(M, n, { memo, max: 13 }); if (!way) { return false; }
  const w = yield* M.crawl(way), h = () => M.head(), turned = () => angle(M, h()) < 1.15, up2 = (q) => (q.kind === 'ceiling' || q.kind === 'pipe') && q.cell.room === room;
  // it follows at his pace, five to nine metres behind; when he turns it lies still against the ceiling
  const follow = (dt) => {
    w.step(dt); if (turned()) return w.hold(); const b = behind(h()), last = w.way.at(-1); if (w.len - w.s < 1.6 && behind(last) > 5.4) { const side = (q) => Math.abs(q.x - last.x) * Math.abs(dz) + Math.abs(q.z - last.z) * Math.abs(dx), q = last.to.map((t) => t[0]).filter((t) => up2(t) && behind(t) < behind(last) - 0.3).sort((p, t) => side(p) - side(t))[0]; if (q) w.add([q]); } return w.to(w.len, b > 8.6 ? 3.6 : b > 6 ? (P.moving ? 2 : 0.8) : 0);
  };
  w.to(w.len, 3.2); let near = false; yield wait((dt) => { follow(dt); const b = behind(h()); return (near = b > 3 && b < C.behind[1] + 0.4 && h().y > P.pos.y + 1.6 && w.s > 2) || away() || turned(); }, 16); if (!near || away() || turned()) {  yield* back(M, w); return false; } const d = door(M, dx, dz); if (!d) { yield* back(M, w); return false; }
  d.slow = true; d.want = 1; X.sign(false); let walked = 0; const T = M.roll(...C.walk); yield wait((dt) => { follow(dt); if (!turned() && P.moving) walked += dt; return (walked > T && !turned() && !M.G.world.rayBlocked(P.eyePos, h())) || away(); }, 30);
  let shown = false; if (!away() && !turned() && walked > T && M.flat(h()) < 12) {
    shown = true; if (settings.calm) { const s = can.bake ? patch(M, 1.6, 0.8) : null; let t = 0; if (s) { s.rotation.x = -Math.PI / 2; M.small.push({ update(dt) { t += dt; s.position.set(P.pos.x + dx * (t * 2.6 - 0.5), P.pos.y + 0.012, P.pos.z + dz * (t * 2.6 - 0.5)); s.material.opacity = 0.7 * Math.sin(Math.min(1, t / 1.6) * Math.PI); return t > 1.6; }, dispose() { s.removeFromParent(); s.geometry.dispose(); s.material.dispose(); } }); } }
    else { const e = P.eyePos, q = h(); P.glance = { yaw: Math.atan2(e.x - q.x, e.z - q.z), pitch: Math.atan2(q.y - e.y, Math.hypot(q.x - e.x, q.z - e.z)) }; let t = 0; try { yield (dt) => (t += dt) >= C.flash; } finally { P.glance = null; } } M.shownCrawl = { d: M.flat(h()), y: h().y - P.pos.y }; }
  // if he looks round and up now, it is there; then it goes
  yield wait((dt) => { w.step(dt); return (M.seen(0.6) && (w.hold(), true)) || M.flat(h()) > 13; }, 5); if (M.seen(0.7)) { M.X.field.saw('guest', 'up'); yield 0.7; if (M.roll(0, 1) < 0.5 && (yield* lunge(M, undefined, { hush: 0.45 }))) return true; } yield* back(M, w, 1.4, 12); void seenBy; return shown;
}
