// The lies of the map (C1.4). There are two records: the hotel itself (rooms.json) and what the sheet shows (shown.js). Only what stands
// here may make them differ. A lie comes while the folder is shut and is there when he opens it again, with a small sound of paper of its
// own. A lie only adds or renames: no room, door, stair or lift, and none of his own marks, ever goes missing (C1.5).
import { data, ROOMS } from './shown.js';
import { DIRECTOR } from '../data/tuning.js';
import { rng } from '../world/mesher.js';

const M = DIRECTOR.map, Y = Object.fromEntries(data.floors.map((f) => [f.area, f.y]));
export const LIES = [['MAP-1', 'Пометка в 713'], ['MAP-2', 'Рядом с 713 появился 714'], ['MAP-3', '714 уже исследован'], ['MAP-4', 'Новый коридор на четвёртом'], ['MAP-5', 'Крестик стоит не там'], ['MAP-6', 'Комната за стеной и три удара'], ['MAP-7', 'Чужой почерк'], ['MAP-8', 'Готовый лист нулевого этажа']].map(([id, name]) => ({ id, name }));
export const STRANGE = 'Не возвращаться', OUT = 'Так, всё, я выхожу.';
// rooms where he could go and sit down, for a cross that stands in the wrong one
const CROSS = { f6: ['f6/projection', 'f6/cloakroom', 'f6/billiard', 'f6/music', 'f6/dance'], f8: ['f8/changing1', 'f8/changing2', 'f8/towels', 'f8/sauna', 'f8/baths'] };
const mid = (id) => { const c = [...ROOMS.get(id).cells].sort((a, b) => (b.r[2] - b.r[0]) * (b.r[3] - b.r[1]) - (a.r[2] - a.r[0]) * (a.r[3] - a.r[1]))[0].r; return { x: +((c[0] + c[2]) / 2).toFixed(1), z: +((c[1] + c[3]) / 2).toFixed(1) }; };
// is there nothing at all on the true plan in this rectangle? A room may be drawn only there
export const empty = (area, x0, z0, x1, z1) => !data.rooms.some((r) => Math.abs(Y[r.area] - Y[area]) < 0.1 && r.cells.some((c) => c.r[0] < x1 - 0.12 && c.r[2] > x0 + 0.12 && c.r[1] < z1 - 0.12 && c.r[3] > z0 + 0.12));
// the wall at his back (or, if that won't do, beside him) with nothing behind it: the room that could be drawn there
export function behindWall(area, id, x, z, yaw) {
  const R = ROOMS.get(id), c = R?.cells.find((k) => x > k.r[0] && x < k.r[2] && z > k.r[1] && z < k.r[3]); if (!c) return null; const [bx, bz] = [Math.sin(yaw), Math.cos(yaw)]; /* backwards */ let best = null;
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const back = dx * bx + dz * bz; if (back < -0.3) continue; const far = dx > 0 ? c.r[2] - x : dx < 0 ? x - c.r[0] : dz > 0 ? c.r[3] - z : z - c.r[1]; if (far > 1.7) continue; const w = 1.7, d = 3.1, at = dx > 0 ? c.r[2] : dx < 0 ? c.r[0] : dz > 0 ? c.r[3] : c.r[1], b = dx ? [Math.min(at, at + dx * d), z - w, Math.max(at, at + dx * d), z + w] : [x - w, Math.min(at, at + dz * d), x + w, Math.max(at, at + dz * d)]; if (!empty(area, ...b)) continue; const k = back - far * 0.4; if (!best || k > best.k) best = { k, area, r: b.map((v) => +v.toFixed(2)), knock: { x: dx ? at + dx * 0.5 : x, z: dx ? z : at + dz * 0.5 } }; }
  return best && { area, r: best.r, knock: best.knock };
}
export class Lies {
  constructor(X) { this.X = X; this.open = false; this.since = {}; this.knock = 0; this.held = 0; this.fold = 0; }
  get D() { return this.X.D; }
  get map() { return this.X.D.map; }
  get rec() { return (this.map.lie ??= {}); }
  get used() { return this.X.used; }
  // a lie comes true on paper
  put(id) { this.X.count(id); this.X.why = `${id}: на листе`; this.fresh = true; }
  can(id) { return !this.used[id] && this.X.ask('lie', id); }
  // the folder is opened. Gives the sheet that lies on top, or null for the one he stands on
  opened() {
    const X = this.X, D = this.D, f = D.facts, m = this.map, L = this.rec, a = X.H?.area, zero = a === 'f0' || a?.[0] === 'z', id = X.cell?.room.id; this.open = true; this.held = 0; this.fresh = false; let top = null; if (D.free || this.quiet) return null;
    if (!this.looks) this.looks = 0; this.looks++; if (L.mark) { delete L.mark; delete L.extra?.['f7/713']; } /* one look, and it is gone */
    if (!this.used['MAP-1'] && X.flags.flap && this.can('MAP-1')) { this.mark713(); this.put('MAP-1'); top = 'f7'; } else if (!X.flags.flap && f.has('folder')) this.fold = DIRECTOR.map.flap;
    if (!this.used['MAP-2'] && D.been['f7/713'] > 2 && id !== 'f7/713' && this.can('MAP-2')) { this.extra('f7/714'); this.put('MAP-2'); if (!D.been['f7/713']) top = 'f7'; }
    else if (this.used['MAP-2'] && !this.used['MAP-3'] && this.since.two != null && X.t - this.since.two >= DIRECTOR.map.green && this.can('MAP-3')) { (L.green ??= {})['f7/714'] = 1; X.flags.want714 = 1; this.put('MAP-3'); }
    if (this.four) { this.four = false; if (this.can('MAP-4')) { this.extra('f4/unplanned'); this.put('MAP-4'); } }
    if (!this.used['MAP-5'] && CROSS[a] && X.chapter >= 4 && (D.been[id] ?? 0) > 6 && this.can('MAP-5')) this.cross(a, id);
    if (!this.used['MAP-7'] && D.taken.has('keys-manager') && this.looks > 0 && this.can('MAP-7')) { this.stranger(a, id); this.put('MAP-7'); }
    if (!this.used['MAP-8'] && zero && this.can('MAP-8')) this.put('MAP-8'); if (this.fresh) X.play('mapLie', { vol: 0.5, delay: 0.25 }); return top;
  }
  extra(id) { (this.rec.extra ??= {})[id] = 1; }
  mark713() { this.extra('f7/713'); this.rec.mark = { area: 'f7', ...mid('f7/713') }; }
  cross(a, id) { const D = this.D, all = CROSS[a].filter((r) => r !== id && !D.been[r]); if (!all.length) return false; const r = all[Math.floor(this.X.dice('MAP-5')() * all.length)]; this.rec.pos = { area: a, room: r, ...mid(r), yaw: 0.6 }; this.put('MAP-5'); return true; }
  // a note among his own, on the sheet he has been on most, in another hand
  stranger(a, id) { const r = ROOMS.has(id) && ROOMS.get(id).cells.length && /^f(\d|10)$/.test(a) ? id : 'f9/corridor', at = mid(ROOMS.has(r) ? r : 'f9/lifthall'); (this.rec.hand ??= []).push({ area: ROOMS.has(r) ? r.split('/')[0] : 'f9', x: at.x + 0.6, z: at.z + 0.4, text: STRANGE }); }
  turned(area) { if (area === 'f7' && this.used['MAP-2'] && this.since.two == null) this.since.two = this.X.t; }
  closed() {
    const X = this.X, D = this.D, w = this.rec.wall; this.open = false; this.fold = 0; if (this.knock && w) { this.knock = 0; const y = (Y[w.area] ?? X.P.pos.y) + 1.1; X.play('knock3', { vol: 0.75, delay: 0.9, pos: { x: w.knock.x, y, z: w.knock.z }, ref: 2.2 }); X.last = X.t; X.sign(true); X.knocked = X.t; }
    if (this.used['MAP-1'] && !X.flags.outLine && !D.story?.on) { X.flags.outLine = 1; D.say(OUT, 2.6); }
  }
  // he goes in where the cross stood, or away from that floor
  entered(id) { const p = this.rec.pos; if (p && (id === p.room || id.split('/')[0] !== p.area)) { if (id === p.room) this.X.flags.warm = id; delete this.rec.pos; } if (id === 'f7/714' && this.rec.green) delete this.rec.green; }
  // the chair in that room, once
  sat(room) { const X = this.X; if (X.flags.warm !== room) return null; delete X.flags.warm; return 'Сиденье тёплое.'; }
  passed(d) { if (/^f4:14[78]$/.test(d.id) && !this.used['MAP-4']) this.four = true; }
  update(dt) {
    const X = this.X, D = this.D, H = X.H, F = D.ui?.folder; if (D.free) return; if (X.flags.want714 && !X.flags.room714 && X.H?.area === 'f7') { const L = X.H.layout.links.get('f7:253'), x = L.along === 'x' ? L.at : L.fixed, z = L.along === 'x' ? L.fixed : L.at; /* the wall where the door will be is out of his sight */ if (!X.sees('f7/corridor') || (X.far(x, z) > 3 && !X.looks(x, L.Y0 + 1, z, 1.1, 60))) X.turn('room714'); } if (X.flags.want714 && X.H?.area && X.H.area !== 'f7') X.flags.room714 = 1;
    if (!this.open) return; if (this.fold > 0 && (this.fold -= dt) <= 0) { X.flags.flap = 1; F?.flap?.(); return; } // 0.4: the folder's flap falls shut by itself, the first time
    // 20 s over the plan in a dark room: for a moment the light on the paper is gone, and then there is a room behind his wall
    if (this.used['MAP-6'] || X.chapter < 4 || !(D.sat || D.hid) || !H.cell || F?.open !== 'map' || H.cell.room.safe) { this.held = 0; return; } const T = H.cell.room.things, dark = T && T.level !== 'full'; this.held = dark ? this.held + dt : 0; if (this.held < DIRECTOR.map.wall) return;
    if (!this.wall()) this.held = 0;
  }
  wall() { const X = this.X, P = X.P, c = X.cell, s = P.seat, at = s?.pos ?? P.pos, w = c && behindWall(c.area, c.room.id, at.x, at.z, s?.yaw ?? P.yaw); if (!w || !this.can('MAP-6')) return false; this.rec.wall = w; this.knock = 1; this.put('MAP-6'); X.play('mapLie', { vol: 0.5, delay: 0.3 }); X.D.ui?.folder?.gutter?.(c.area); return true; }
  force(id) {
    const X = this.X, D = this.D, go = (r) => X.put(r); D.facts.add('folder'); D.taken.add('folder'); X.flags.flap = 1; this.fold = 0;
    if (id === 'MAP-1') { this.mark713(); this.put(id); return this.look('f7'); } if (id === 'MAP-2') { D.been['f7/713'] = 5; go('f7/705'); this.extra('f7/714'); this.put(id); return this.look('f7'); } if (id === 'MAP-3') { D.been['f7/713'] = 5; this.used['MAP-2'] ??= 1; this.extra('f7/714'); (this.rec.green ??= {})['f7/714'] = 1; X.flags.want714 = 1; go('f7/705'); this.put(id); return this.look('f7'); }
    if (id === 'MAP-4') { go('f4/linen'); this.extra('f4/unplanned'); this.put(id); return this.look('f4'); } if (id === 'MAP-5') { if (!CROSS[X.H.area]) go('f6/foyer'); const a = X.H.area; for (const r of CROSS[a]) delete D.been[r]; this.cross(a, X.cell.room.id); return this.look(a); }
    if (id === 'MAP-7') { this.stranger(X.H.area, X.cell?.room.id); this.put(id); return this.look(X.H.area); } if (id === 'MAP-8') { X.H.place({ zero: true, x: 27.2, y: Y.f0, z: 11, yaw: Math.PI / 2 }); this.map.zero = 1; this.put(id); return this.look('f0'); }
    if (id === 'MAP-6') { go('f10/recording'); const c = X.H.cell, T = c.room.things; for (const d of T.devices) if (d.light) d.set(0); let w = null; for (const p of T.pieces) if (p.name === 'chair' && !w) { D.sit(p, T); w = behindWall(c.area, c.room.id, X.P.seat.pos.x, X.P.seat.pos.z, X.P.seat.yaw); } if (!w) return 'за этой стеной что-то есть'; this.rec.wall = w; this.knock = 1; this.put(id); return this.look(c.area); }
    return null;
  }
  look(area) { const F = this.D.ui?.folder; if (F?.show) { this.quiet = true; F.show('map', area); this.quiet = false; this.X.play('mapLie', { vol: 0.5, delay: 0.25 }); } this.open = true; this.turned(area); return 'на листе'; }
  snapshot() { return { since: { ...this.since }, looks: this.looks ?? 0, ...(this.knock && { knock: 1 }), ...(this.four && { four: 1 }) }; }
  restore(s = {}) { this.since = { ...s.since }; this.looks = s.looks ?? 0; this.knock = s.knock ?? 0; this.four = !!s.four; this.open = false; this.held = this.fold = 0; }
}
void rng;
