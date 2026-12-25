// Floor descriptions (floors/*.js) -> the plain data of rooms.json. Everything that can be wrong in a plan is refused here:
// overlapping rooms, a door that is not on a shared wall, a room without a purpose, a ceiling without a way for the Guest.
import { T, H2, E, EDGES, OPP, edgeOf, shared, low, top, TRANSOM, BAR } from './layout.js';

const box = (c, y = 0) => ({ x0: c.r[0], z0: c.r[1], x1: c.r[2], z1: c.r[3], y: y + c.y, y2: c.y2 != null ? y + c.y2 : undefined, axis: c.axis, h: c.h });
const r3 = (v) => Math.round(v * 1000) / 1000;
const DOOR = { w: 0.95, leaf: 2.05 };

// places along a line, `step` apart and centred, at least one
export const spread = (lo, hi, step) => { const n = Math.max(1, Math.round((hi - lo) / step)); return Array.from({ length: n }, (_, i) => r3(lo + (hi - lo) * (i + 0.5) / n)); };

// grilles and lamps for one room, in the floor's coordinates
export function fittings(room, { vents = true } = {}) {
  const V = [], M = []; if (['sky', 'none', 'stair'].includes(room.ceil)) return { vents: V, lamps: M };
  const noVent = !vents || ['rock', 'glass', 'padded', 'ribs', 'boards'].includes(room.ceil);
  for (const c of room.cells) {
    const [x0, z0, x1, z1] = c.r, w = x1 - x0, d = z1 - z0, lx = w >= d, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, len = Math.max(w, d), wide = Math.min(w, d);
    if (Math.min(w, d) < 1.4) continue;
    const vs = []; if (!noVent && (len >= 4 || room.cells.length === 1)) for (const s of spread(lx ? x0 : z0, lx ? x1 : z1, 10)) vs.push(room.corridor ? s : s + 0.9);
    const off = wide > 3 ? wide * 0.22 : 0; for (const s of vs) V.push(lx ? [r3(s), r3(mz + off)] : [r3(mx + off), r3(s)]);
    const step = c.h > 3.4 ? 5 : 4; if (room.ceil === 'rock' && room.corridor && len < 6) continue;
    const across = wide > 7 ? spread(lx ? z0 : x0, lx ? z1 : x1, 5) : [lx ? mz : mx];
    for (const s of spread(lx ? x0 : z0, lx ? x1 : z1, step)) for (const a of across) { let p = s; for (const v of vs) if (Math.abs(p - v) < 0.85 && Math.abs(a - (lx ? mz : mx) - off) < 0.8) p = v + (p >= v ? 0.95 : -0.95); M.push(lx ? [r3(p), r3(a)] : [r3(a), r3(p)]); }
  }
  return { vents: V, lamps: M };
}

export function compile(floors, zero) {
  const out = { version: 1, wall: T, floors: [], rooms: [], links: [], lifts: [], zero }, cellsOf = new Map(), Y = new Map(), bad = [];
  for (const F of floors) { out.floors.push({ n: F.n, area: F.area, name: F.name, y: F.y }); Y.set(F.area, F.y); }
  for (const F of floors) for (const r of F.rooms) {
    if (cellsOf.has(r.id)) bad.push(`${r.id}: twice`); if (!r.purpose || !/[.!?…]$/.test(r.purpose)) bad.push(`${r.id}: no purpose`);
    const o = { id: r.id, area: F.area, name: r.name, purpose: r.purpose, kind: r.kind }; for (const k of ['number', 'extra', 'corridor', 'safe', 'part', 'scenes', 'ceil', 'missing', 'capTop', 'capBottom', 'topH', 'top', 'bottom', 'falseWindow', 'props']) if (r[k] != null) o[k] = r[k];
    if (F.look.missing && r.kind === 'room' && r.ceil === 'tiles') o.missing = F.look.missing;
    const f = r.kind === 'room' ? fittings(r, { vents: r.vents !== false }) : { vents: [], lamps: [] }; if (f.vents.length) o.vents = f.vents; if (f.lamps.length) o.lamps = f.lamps;
    o.cells = r.cells; out.rooms.push(o); cellsOf.set(r.id, r.cells.map((c, i) => ({ ...box(c, F.y), id: `${r.id}#${i}`, room: r, F })));
  }
  // rooms may touch, never overlap, also between floors
  const all = [...cellsOf.values()].flat(); for (const c of all) { c.sloped = c.room.ceil === 'rock'; c.lo = low(c); c.hi = top(c); }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.x0 < b.x1 - E && a.x1 > b.x0 + E && a.z0 < b.z1 - E && a.z1 > b.z0 + E && a.lo < b.hi - E && a.hi > b.lo + E) bad.push(`${a.id} overlaps ${b.id}`); }

  let n = 0; const push = (F, l, A, B, e, lo, hi, y0, y1, more) => {
    out.links.push({ id: `${F.area}:${n++}`, area: F.area, kind: l.kind, a: A.id, ...(B && { b: B.id }), edge: e, lo: r3(lo), hi: r3(hi), y0: r3(y0 - F.y), y1: r3(y1 - F.y), ...more });
  };
  for (const F of floors) {
    for (const r of F.rooms) { const cs = cellsOf.get(r.id); for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) { const s = shared(cs[i], cs[j]); if (s && s.hi - s.lo > T + 0.1) { const a = r.arch ? 0.14 : 0, y = Math.max(endY(cs[i], s), endY(cs[j], s)); push(F, { kind: 'open' }, cs[i], cs[j], s.e, s.lo + H2 + a, s.hi - H2 - a, y, Math.min(cs[i].hi, cs[j].hi, joinTop(cs[i], cs[j], s), a ? y + r.arch : Infinity), { join: true }); } } }
    for (const l of F.links) {
      const As = cellsOf.get(l.a), Bs = l.b ? cellsOf.get(l.b) : null; if (!As || (l.b && !Bs)) { bad.push(`${F.area}: unknown room in ${l.kind} ${l.a} - ${l.b}`); continue; }
      const name = `${l.kind} ${l.a} - ${l.b ?? 'wall'} at ${l.at}`;
      if (l.kind === 'dummy') {
        const w = DOOR.w, c = As.find((q) => { const g = edgeOf(q, l.edge); return l.at - w / 2 > g.lo + H2 - E && l.at + w / 2 < g.hi - H2 + E && !Bs; }); // the first cell whose wall is long enough; checked against doors below
        if (!c) { bad.push(name + ': no such wall'); continue; }
        const pick = As.filter((q) => { const g = edgeOf(q, l.edge); return l.at - w / 2 > g.lo + H2 - E && l.at + w / 2 < g.hi - H2 + E; }).find((q) => !all.some((o) => o !== q && Math.abs(o.lo - q.lo) < 3 && (() => { const s = shared(q, o); return s && s.e === l.edge && l.at > s.lo - 0.6 && l.at < s.hi + 0.6; })()));
        if (!pick) { bad.push(name + ': something is behind it'); continue; }
        const leaf = Math.min(DOOR.leaf, pick.h - 0.35); push(F, l, pick, null, l.edge, l.at - w / 2, l.at + w / 2, pick.y, pick.y + leaf + BAR + TRANSOM, { leaf: r3(leaf), n: l.n ?? '', shut: true, ...(l.odd && { odd: true }), ...(l.scene && { scene: l.scene }) }); continue;
      }
      let best = null; find: for (const A of As) for (const B of Bs) { const s = shared(A, B); if (!s || Math.min(A.hi, B.hi) - Math.max(A.lo, B.lo) < 0.3) continue; if (l.at != null && (l.at < s.lo || l.at > s.hi)) continue; if (l.from != null && (l.from < s.lo - E || l.to > s.hi + E)) continue; best = { A, B, s }; break find; }
      if (!best) { bad.push(name + ': the rooms share no such wall'); continue; }
      const { A, B, s } = best, base = Math.max(endY(A, s), endY(B, s)), roof = Math.min(A.hi, B.hi, joinTop(A, B, s));
      if (l.kind === 'open') { const lo = l.from ?? s.lo + H2, hi = l.to ?? s.hi - H2; if (lo < s.lo + H2 - E || hi > s.hi - H2 + E) bad.push(name + ': runs into a corner'); push(F, l, A, B, s.e, lo, hi, base, l.h ? Math.min(base + l.h, roof) : roof, {}); continue; }
      const w = l.w ?? DOOR.w, lo = l.at - w / 2, hi = l.at + w / 2; if (lo < s.lo + H2 - E || hi > s.hi - H2 + E) { bad.push(`${name}: off the wall ${r3(s.lo)}..${r3(s.hi)}`); continue; }
      if (l.kind === 'door') { const leaf = Math.min(l.h ?? DOOR.leaf, roof - base - 0.35 + (l.h ? 0.3 : 0)); push(F, l, A, B, s.e, lo, hi, base, base + leaf + BAR + TRANSOM, { leaf: r3(leaf), into: l.into ?? 'b', ...(l.hinge === 'hi' && { hinge: 'hi' }), ...(l.n != null && { n: l.n }), ...(l.shut && { shut: true }), ...(l.welded && { welded: true }) }); if (leaf < 1.7) bad.push(name + ': too low'); }
      else if (l.kind === 'lift') push(F, l, A, B, s.e, lo, hi, base, base + 2.05, { lift: l.lift });
      else push(F, l, A, B, s.e, lo, hi, base + l.y, base + l.y + l.h, {}); // hatch, window
    }
  }
  // no two openings in the same piece of wall
  const by = new Map(); for (const l of out.links) for (const [c, e] of [[l.a, l.edge], [l.b, OPP[l.edge]]]) if (c) { const k = c + e; for (const q of by.get(k) || []) if (l.lo < q.hi + 0.05 && l.hi > q.lo - 0.05 && l.y0 < q.y1 && l.y1 > q.y0) bad.push(`${l.id} and ${q.id} share a piece of wall in ${k}`); by.set(k, [...(by.get(k) || []), l]); }
  for (const key of ['P', 'S', 'O']) { const stops = out.links.filter((l) => l.lift === key).map((l) => { const f = out.floors.find((q) => q.area === l.area); return { n: f.n, area: f.area, link: l.id }; }); out.lifts.push({ id: key, stops }); }
  if (bad.length) throw new Error('The plan has mistakes:\n  ' + bad.join('\n  ')); return out;
}
// floor height of a cell where it meets shared wall s (the end of a slope), and the roof there
function endY(c, s) { if (c.y2 == null) return c.y; if ((s.along === 'x') !== (c.axis === 'z')) return Math.max(c.y, c.y2); const near = Math.abs(s.fixed - (c.axis === 'z' ? c.z0 : c.x0)) < E; return near ? c.y : c.y2; }
function joinTop(a, b, s) { return Math.min(endY(a, s) + a.h, endY(b, s) + b.h, ...[a, b].map((c) => (c.y2 != null && !c.sloped ? c.y + c.h : Infinity))); }
