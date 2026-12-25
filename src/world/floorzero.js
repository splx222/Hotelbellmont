// Floor Zero: a corridor that never ends. Six modules are joined one after another while the player walks, two on each side
// of the one he stands in; what is left behind is thrown away, and on the way back something else stands there. The way back
// never gets longer than ZERO.deepest pieces: then comes the lift again.
import { Floor } from './floors/common.js';
import { compile } from './compile.js';
import { ZERO as N } from '../data/tuning.js';

const Y = -78, HOME = [22, 7]; // the lift hall's place, so that its lift is the hotel's own shaft
const rect = (c, [x, z]) => [c[0] + x, c[1] + z, c[2] + x, c[3] + z];
const hit = (a, b) => a[0] < b[2] - 1e-3 && a[2] > b[0] + 1e-3 && a[1] < b[3] - 1e-3 && a[3] > b[1] + 1e-3;

// where a bedroom stands behind its door; `wall` = the side of the corridor the door is in
export function roomRect(v, [side, x, z], at) { const ud = v.bath ? (v.bath + v.w) / 2 : v.w / 2, z0 = z - (v.flip && v.bath ? v.w - ud : ud); return rect(side === 'w' ? [x - v.d, z0, x, z0 + v.w] : [x, z0, x + v.d, z0 + v.w], at); }

// one piece as rooms and ways, like a floor of rooms.json
export function pieceData(zero, piece) {
  const T = piece.type === 'hall' ? zero.hall : zero.modules.find((m) => m.id === piece.type), F = new Floor('z', T.name, Y, { h: zero.h, ceil: zero.ceil }); F.area = piece.area; const at = piece.at;
  F.room('way', T.name, T.purpose, T.cells.map((c) => rect(c, at)), { corridor: true, scenes: T.scenes, props: T.props, vents: false }); const R = F.rooms[0];
  piece.rooms.forEach((q) => { const v = zero.rooms.find((r) => r.id === q.id), [side, x, z] = T.slots[q.slot], r = roomRect(v, T.slots[q.slot], at), num = v.number ?? q.n;
    if (v.bath) F.guest(num, 'way', r, side === 'w' ? 'e' : 'w', { id: 'r' + q.slot, open: true, name: `Номер ${num}`, purpose: v.purpose + '.', bath: v.bath, flip: v.flip, scenes: v.scenes });
    else { F.room('r' + q.slot, `Номер ${num}`, v.purpose + '.', r, { number: num, scenes: v.scenes }); F.door('way', 'r' + q.slot, z + at[1], { n: num });
      if (v.next) { const n = side === 'w' ? [r[0] - 3.6, r[1], r[0], r[3]] : [r[2], r[1], r[2] + 3.6, r[3]]; F.room('n' + q.slot, 'Соседняя комната', v.next + '.', n, { scenes: v.scenes }); F.door('r' + q.slot, 'n' + q.slot, z + at[1] + 1); } }
    F.rooms.forEach((o) => { if (o.part || o.number) delete o.falseWindow; }); });
  piece.blind.forEach(([e, x, z, n]) => { const c = R.cells.findIndex((k) => Math.abs((e === 'w' ? k.r[0] : k.r[2]) - x - at[0]) < 1e-3 && z + at[1] > k.r[1] + 0.6 && z + at[1] < k.r[3] - 0.6); if (c >= 0) F.dummy('way', e, z + at[1], { n }); });
  const d = compile([F], null); d.rooms.forEach((r) => { delete r.vents; if (r.props) r.shift = at; const k = r.id.split('/')[1], q = piece.rooms.find((o) => o.slot === parseInt(k.slice(1), 10)); r.furnish = k === 'way' ? piece.type : k[0] === 'n' ? q.id + '-next' : q.id + (/-bath$/.test(k) ? '-bath' : ''); }); // what stands in it (rooms/f00.js)
  // its two ends: half of an opening each, joined to the neighbour's when that is there
  const end = (cell, edge, z, x) => ({ id: `${piece.area}:${edge}`, area: piece.area, kind: 'open', end: true, a: `${R.id}#${cell}`, edge, lo: x - 0.9, hi: x + 0.9, y0: 0, y1: zero.h });
  if (piece.type !== 'hall') d.links.push(end(0, 'n', at[1], at[0])); d.links.push(end(piece.type === 'hall' ? 0 : T.cells.length - 1, 's', at[1] + T.exit[1], at[0] + T.exit[0]));
  if (piece.type === 'hall') { const [, x, z] = T.lift; d.links.push({ id: 'f0:lift', area: piece.area, kind: 'lift', lift: 'O', a: `${R.id}#1`, b: 'f0/O#0', edge: 'e', lo: at[1] + z - 0.6, hi: at[1] + z + 0.6, y0: 0, y1: 2.05 }); }
  return d;
}

export class FloorZero {
  constructor(zero) { this.zero = zero; this.reset(); }
  reset() { this.pieces = []; this.n = 0; this.last = []; this.walked = 0; }
  size(type) { return type === 'hall' ? this.zero.hall : this.zero.modules.find((m) => m.id === type); }
  rects(p) { const T = this.size(p.type), out = T.cells.map((c) => rect(c, p.at)); for (const q of p.rooms) { const v = this.zero.rooms.find((r) => r.id === q.id), r = roomRect(v, T.slots[q.slot], p.at); if (v.next) { if (T.slots[q.slot][0] === 'w') r[0] -= 3.6; else r[2] += 3.6; } out.push(r); } return out; }
  // make a piece whose entrance (or, going back, exit) is at `at`
  make(depth, at, back, rnd) {
    const near = this.pieces.map((p) => p.type).slice(back ? 0 : -2, back ? 2 : undefined), types = depth <= 0 ? ['hall'] : this.zero.modules.map((m) => m.id).filter((t) => !near.includes(t)), type = types[Math.floor(rnd() * types.length)], T = this.size(type), p = { area: `z${this.n++}`, type, depth, at: back ? [at[0] - T.exit[0], at[1] - T.exit[1]] : [...at], rooms: [], blind: [] };
    const used = new Set(this.pieces.flatMap((q) => q.rooms.map((r) => r.id))), taken = this.pieces.flatMap((q) => this.rects(q)); const must = !back && depth === 2 && !this.seen?.has('418') ? '418' : !back && depth === 4 && !this.seen?.has('713') ? '713' : null; this.seen ??= new Set();
    const num = () => String(100 + Math.floor(rnd() * 900)); T.slots.forEach((s, slot) => {
      const pool = this.zero.rooms.filter((v) => !used.has(v.id) && (!v.number || v.id === must)).sort(() => rnd() - 0.5).sort((a, b) => (b.id === must) - (a.id === must)); const own = [...taken, ...this.rects(p)];
      const v = pool.find((q) => { const r = roomRect(q, s, p.at); if (q.next) { if (s[0] === 'w') r[0] -= 3.6; else r[2] += 3.6; } return !own.some((o) => hit(o, r)); }); if (v) { used.add(v.id); this.seen.add(v.id); p.rooms.push({ slot, id: v.id, n: num() }); } else p.blind.push([...s, num()]); });
    for (const b of T.blind) p.blind.push([...b, num()]); return p;
  }
  // keep `around` pieces on both sides of the one called `area`; returns what to add, what to drop, and how far everything moves
  around(area, rnd) {
    const P = this.pieces, add = [], drop = []; let i = P.findIndex((p) => p.area === area); if (i < 0) return null; let move = null;
    while (P.length - 1 - i < N.around) { const e = P.at(-1), T = this.size(e.type), p = this.make(e.depth + 1, [e.at[0] + T.exit[0], e.at[1] + T.exit[1]], false, rnd); P.push(p); add.push(p); }
    if (P[i].depth > N.deepest) { const d = P[i].depth - N.deepest; for (const p of P) p.depth -= d; } // the way back stops growing
    while (i < N.around && P[0].type !== 'hall') { const d = Math.max(0, P[0].depth - 1), p = this.make(d, P[0].at, true, rnd); P.unshift(p); add.push(p); i++; if (p.type === 'hall') move = [HOME[0] - p.at[0], HOME[1] - p.at[1]]; }
    while (i > N.around) { drop.push(P.shift()); i--; } while (P.length - 1 - i > N.around) drop.push(P.pop());
    if (move && Math.abs(move[0]) + Math.abs(move[1]) < 1e-9) move = null; if (move) for (const p of P) p.at = [p.at[0] + move[0], p.at[1] + move[1]];
    return { add: add.filter((p) => P.includes(p)), drop: drop.filter((p) => !add.includes(p)), move };
  }
  start(rnd) { this.reset(); this.seen = new Set(); const h = { area: `z${this.n++}`, type: 'hall', depth: 0, at: [...HOME], rooms: [], blind: this.zero.hall.blind.map((b) => [...b, String(100 + Math.floor(rnd() * 900))]) }; this.pieces.push(h); return h; }
  // somewhere deep inside, without the hall: the piece with that room (depth 2: 418, 4: 713)
  deep(rnd, depth) { this.reset(); this.seen = new Set(); let p; for (let i = 0; i < 40; i++) { p = this.make(depth, [22, 40], false, rnd); if (p.rooms.some((r) => r.id === (depth === 2 ? '418' : '713'))) break; this.seen.clear(); } this.pieces.push(p); return p; }
  snapshot() { return { pieces: this.pieces, n: this.n, seen: [...(this.seen ?? [])] }; }
  restore(s) { this.pieces = structuredClone(s.pieces); this.n = s.n; this.seen = new Set(s.seen); }
}
