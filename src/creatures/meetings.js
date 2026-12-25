// What happens when they are near each other: it looks at him (C5.1, "Наблюдение"), or it has found him (C5.2). Everything here ends by
// itself, and standing still is always a safe answer. Each is a generator of an Act (mind.js); asked 'ready', it only says whether it could.
import { MIND as C, DIRECTOR } from '../data/tuning.js';
import { floorSpot, angle, Stay } from './places.js';
import { smear, mark } from './signs.js';
import { lunge } from './frights.js';

const at = (x, y, z) => ({ x, y, z }), wait = (f, max) => { let t = 0; return (dt) => (t += dt) >= max || f(dt); };
const inside = (M) => { const c = M.X.cell; return !!c && c.room.kind === 'room' && !c.room.safe && c.room.ceil !== 'sky'; };
const noted = (M) => { const F = M.X.field; F.saw('guest', 'up'); if (M.sights + M.meets > 0) F.saw('guest', 'react'); if (M.sights > 1) F.saw('guest', 'dark'); };
// it goes back the way it came; if he is still looking after that, the light has the last word
export function* back(M, w, v = 1.6, most = 12) { w.to(0, v); yield wait((dt) => w.step(dt), most); if (M.seen(0.9)) { M.dark(0.5); yield 0.22; } }
export function* gone(M, sec = 0.6) { M.dark(sec); yield 0.25; M.leaveBody(); yield Math.max(0.05, sec - 0.2); }

// ---------------- it looks at him from somewhere ----------------
export function* watch(M) {
  const S = C.see, q = (yield* M.spot({ near: S.far[0], far: S.far[1], max: S.retreat, view: 1, turn: 0.55, ok: (n) => M.flat(n) > S.keep })); if (!q) return null; /* ahead of him, and it comes out while he walks */ const w = yield* M.crawl(q.way); w.to(w.len, S.slow); let seen = 0, blind = 0;
  yield wait((dt) => { w.step(dt); if (M.seen(0.5)) { seen += dt; w.hold(); } else if (!seen) w.to(w.len, S.slow); blind = M.flat(M.head()) > S.lost || (w.s > w.len - 0.5 && M.G.world.rayBlocked(M.P.eyePos, M.head())) ? blind + dt : 0; return seen > S.look || blind > 4 || (seen > 0 && !M.seen(0.8)) || (M.flat(M.head()) < S.keep && !M.G.world.rayBlocked(M.P.eyePos, M.head())); }, S.wait);
  if (seen < S.glimpse || M.flat(M.head()) < S.keep - 0.5) { yield* back(M, w, M.flat(M.head()) < S.keep ? 1.7 : 0.9); return false; }
  noted(M); M.X.sign(false); if (M.D.body.on && M.lit > 0.5) M.X.field.saw('guest', 'light'); M.write({ what: 'взгляд', room: q.n.cell.room.id, d: +M.flat(M.head()).toFixed(1) }); yield wait(() => !M.seen(0.7) || M.flat(M.head()) < S.close, S.freeze); yield* back(M, w, M.flat(M.head()) < S.close ? 1.7 : 0.75, 14); return true;
}

// ---------------- it comes down from the ceiling and stops in front of him ----------------
export const down = (M, q) => (q === 'ready' ? inside(M) && M.X.cell.h < 2.9 && !M.D.hid : comesDown(M));
function* comesDown(M) {
  const P = M.P, room = M.X.cell.room, q = yield* M.spot({ near: 1.9, far: 3.7, room, view: -1, high: 2.95, max: 10 }); if (!q) return false; const w = yield* M.crawl(q.way), F = M.flesh; w.to(w.len, 1.7); yield wait((dt) => w.step(dt) || M.seen(0.7), 11); w.hold(); M.klak(0.6); let n = 0; const seen = { t: 0 };
  yield wait((dt) => { if (M.seen(0.6)) seen.t += dt; if ((n += dt) > 6) { n = -99; M.klak(0.7); } return seen.t > 0.5 || M.X.cell?.room !== room; }, C.meet.wait); if (seen.t < 0.5) { yield* back(M, w); return false; }
  noted(M); if (M.D.body.on) M.X.field.cross('guest', 'light'); const h = M.head(), a = Math.atan2(h.x - P.pos.x, h.z - P.pos.z), y = q.n.cell.y, place = (d) => { const x = P.pos.x + Math.sin(a) * d, z = P.pos.z + Math.cos(a) * d; return { x, y, z, yaw: Math.atan2(P.pos.x - x, P.pos.z - z), H: q.n.cell.h }; }, far = Math.max(1.6, Math.min(3, M.flat(h)));
  let p = place(far); const stay = (sec) => { if (F) F.pose('hang', p, sec); M.out = new Stay(at(p.x, y + 1.6, p.z)); }; stay(1.7); M.X.play('unfold', { pos: at(p.x, y + 2.2, p.z), vol: 0.3 }); yield 2.1; for (let d = far - 0.6; d > 1.5; d -= 0.6) { p = place(d); stay(1.1); yield 1.3; } p = place(1.5); stay(1.1); const breath = M.loop('guestBreath', { pos: at(p.x, y + 1.6, p.z), vol: 0.6, fade: 0.8 });
  let t = 0; const T = M.roll(4, 10); while (t < T && M.X.cell?.room === room) { yield 1.2; t += 1.2; const d = M.flat(M.out.p); if (d > 2.6 || d < 1.05) break; } breath?.stop?.(0.6); if (F) F.pose('ceiling', p, 1.3); yield 1.3; if (M.roll(0, 1) < C.fright.lunge && (yield* lunge(M))) return true; yield* gone(M); return true;
}

// ---------------- it stands before him, and then it doesn't ----------------
export const stand = (M, q) => (q === 'ready' ? inside(M) && M.X.cell.h < 5 && !M.D.sat && !M.D.hid && !!floorSpot(M) : stands(M));
function* stands(M) {
  const room = M.X.cell.room, F = M.flesh; yield Math.min(5, M.flat(M.p) / 1.6); if (M.X.cell?.room !== room) return false; if (F) yield* F.prepare([room]); const n = floorSpot(M); if (!n) return false; const yaw = () => Math.atan2(M.P.pos.x - n.x, M.P.pos.z - n.z), here = () => angle(M, at(n.x, M.P.eyePos.y, n.z)); if (here() < 1.05 || M.flat(n) < 1.7 || M.X.cell?.room !== room) return false;
  if (F) F.pose('stand', { x: n.x, y: n.y, z: n.z, yaw: yaw(), H: n.cell.h }); M.out = new Stay(at(n.x, n.y + 2.2, n.z)); yield 0.8; M.klak(0.7); let t = 0, k = 0; const saw = () => M.X.looks(n.x, n.y + 1.5, n.z, 0.62, 12); yield wait((dt) => { if (saw()) t += dt; if ((k += dt) > 5) { k = -99; M.klak(0.8); } return t > 0.4 || M.flat(n) > 9 || M.X.cell?.room !== room; }, C.meet.wait);
  if (t < 0.4) { if (saw()) yield* gone(M, 0.5); return false; } noted(M); M.X.sign(false); if (M.D.body.on) M.X.field.cross('guest', 'light'); yield wait(() => M.flat(n) < 1.45, M.roll(1.8, 3.2)); if (M.roll(0, 1) < C.fright.lunge && (yield* lunge(M))) return true; yield* gone(M, 0.6); return true;
}

// ---------------- it is in the doorway ----------------
const doorway = (M) => { const c = M.X.cell; if (!inside(M) || c.room.corridor) return null; return M.X.doors().find((d) => { const o = d.L.A.room === c.room ? d.L.B?.room : d.L.A.room, f = M.flat({ x: d.center.x, z: d.center.z }); return d.L.kind === 'door' && !d.dead && !d.shut && o && o.kind === 'room' && !/-bath$/.test(o.id) && d.L.hi - d.L.lo < 1.3 && f > 2 && f < 8 && !M.D.hands.wedged(d) && !M.D.lock(d.L); }) ?? null; };
export const block = (M, q) => (q === 'ready' ? !!doorway(M) : blocks(M));
function* blocks(M) {
  const d = doorway(M); if (!d) return false; const L = d.L, room = M.X.cell.room, F = M.flesh, X = L.along === 'x', s = (L.A.room === room ? 1 : -1) * -L.dir, sideways = (v) => (X ? at(L.at, L.Y0, L.fixed + v) : at(L.fixed + v, L.Y0, L.at)); void s; if (F) yield* F.prepare([room, L.A.room === room ? L.B.room : L.A.room]); yield Math.hypot(d.center.x - M.p.x, d.center.z - M.p.z) / 1.6 + 1.6;
  const p = sideways(0), view = () => M.X.looks(p.x, p.y + 1.3, p.z, 0.95, 14); if (d.open > 0) yield wait(() => !view(), 12); if ((d.open > 0 && view()) || M.X.cell?.room !== room || M.flat(p) < 1.6) return false; const c = room.cells[0], cx = X ? 0 : Math.sign((c.x0 + c.x1) / 2 - L.fixed), cz = X ? Math.sign((c.z0 + c.z1) / 2 - L.fixed) : 0;
  if (F) F.pose('frame', { ...p, yaw: Math.atan2(cx, cz), H: L.leaf, o: { w: L.hi - L.lo - 0.06, h: L.leaf - 0.02 } }); M.out = new Stay(at(p.x, p.y + 1.45, p.z)); M.X.wall?.({ minX: p.x - (X ? 0.6 : 0.2), maxX: p.x + (X ? 0.6 : 0.2), minZ: p.z - (X ? 0.2 : 0.6), maxZ: p.z + (X ? 0.2 : 0.6), minY: p.y, maxY: p.y + 2.1 }); M.klak(0.6); M.X.play('gapSqueeze', { pos: at(p.x, p.y + 1.9, p.z), vol: 0.5 }); yield 0.5; if (!d.open) { M.X.play('handleTurn', { pos: d.center.clone(), vol: 0.6 }); yield 0.7; d.slow = true; d.want = 1; }
  let t = 0; const T = M.roll(20, 40); yield wait((dt) => { t += dt; if (M.seen(0.6)) { noted(M); if (M.D.body.on) M.X.field.cross('guest', 'light'); } return M.X.cell?.room !== room; }, T); M.X.wall?.(null); if (M.seen(0.95)) yield* gone(M, 0.5); else M.klak(0.4); return true;
}

// ---------------- a voice, once, from the wrong place (D3.4) ----------------
const ODD = ['05', '06', '07', '08', '09', '10', '11', '12'].map((n) => 'D8-' + n), LISTS = { Эллиот: { ok: (M) => M.S.did('1.6'), ids: ['01', '03', '57', '58', '59', '60', '61', '62', '63'] }, Сара: { ok: (M) => !M.S.v.with && !M.S.v.false, ids: ['04', '47', '48', '49', '50', '51', '52', '53', '54', '55', '56'] }, Даниэль: { ok: (M) => M.S.did('2.2'), ids: ['37', '38', '39', '40', '41', '42', '43', '44', '45', '46'] }, Томас: { ok: (M) => M.S.did('5.2'), ids: ['02'] }, 'Неизвестный голос': { ok: (M) => /^f[2-6]$/.test(M.H.area), ids: ['64', '65', '66', '67', '68', '69', '70'] } };
// { id, list }: a line nobody has heard yet, not from the list of the last one. The unusual ones: each once, three in all, in a quiet moment
export function pickLine(M) {
  const X = M.X, quiet = M.still > C.calls.quiet || X.t - (M.D.readAt ?? -99) < 25, odd = X.odd.length < DIRECTOR.oddMost && X.chapter >= 3 && quiet ? ODD.filter((id) => !X.odd.includes(id)) : []; if (odd.length && M.lastVoice !== 'odd' && M.roll(0, 1) < 0.5) return { id: M.pick(odd), list: 'odd' };
  const l = Object.entries(LISTS).filter(([k, q]) => k !== M.lastVoice && q.ok(M)).map(([k, q]) => [k, q.ids.map((n) => 'D8-' + n).filter((id) => !M.S.heard[id])]).filter(([, v]) => v.length); if (!l.length) return null; const [list, ids] = M.pick(l); return { id: M.pick(ids), list };
}
const FLAWS = ['height', 'echo', 'again', 'name']; // every imitation has exactly one thing wrong with it
export const voice = (M, q) => (q === 'ready' ? M.X.t - M.X.voiceAt >= DIRECTOR.voiceEvery && M.flat(M.p) < 14 && !!M.n : speaks(M));
function* speaks(M) {
  const q = pickLine(M), X = M.X, S = M.S; if (!q) return false; const here = M.n.cell.room, own = here === X.cell.room, door = own ? null : X.doors().filter((d) => d.L.kind === 'door' && (d.L.A.room === here || d.L.B?.room === here))[0], line = S.line(q.id), flaw = door ? (M.roll(0, 1) < 0.6 ? 'echo' : 'again') : 'height', from = door ? at((M.n.x + door.center.x) / 2, M.n.cell.y + 1.6, (M.n.z + door.center.z) / 2) : at(M.p.x, M.p.y - 0.2, M.p.z); void FLAWS;
  X.voiceAt = X.t; M.lastVoice = q.list; if (q.list === 'odd') X.odd.push(q.id); S.speak(line, { from, via: door ? 'door' : 'vent', flaw, vol: 0.75 }); X.field.saw('guest', 'voice'); M.write({ what: 'голос', id: q.id, flaw, room: here.id }); const d0 = M.flat(from), harmless = M.roll(0, 1) < C.calls.harmless; yield wait(() => !S.now, 8);
  let came = false; yield wait(() => (came = M.flat(from) < Math.min(2.4, d0 - 1.5)), C.calls.answer); if (came) { M.deaf = 0; if (!harmless) M.klak(0.4, M.p.clone(), 1500); } else M.deaf++; return true;
}

// ---------------- nobody comes; but it has been here ----------------
export const traces = (M, q) => (q === 'ready' ? inside(M) && !M.X.cell.room.corridor && M.X.at > 6 : leaves(M));
function* leaves(M) {
  const room = M.X.cell.room; yield M.roll(4, 9); let n = smear(M, room, 3); const bed = room.things?.pieces.find((p) => p.name === 'bed' && p.cols.length); if (bed) { const c = bed.cols[0], p = at(bed.place.x, c.maxY + 0.01, bed.place.z); if (!M.X.looks(p.x, p.y, p.z, 0.9, 12)) { mark(M, p, at(0, 1, 0)); n++; } } for (const d of M.X.doors(room)) { const o = d.L.A.room === room ? d.L.B?.room : d.L.A.room; if (o?.corridor && o.mesh !== undefined) { n += smear(M, o, 2); break; } } M.X.flags.bagmark = 1; M.X.sign(false); return n > 0;
}
