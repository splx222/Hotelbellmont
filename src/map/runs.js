// The straight runs of a floor's corridors: how far one can see along them, and how many doors stand on each side. A run goes
// on through the next cell of the same corridor (or another corridor) as long as at least 0.7 m of width stays in view.
export function runs(L, area) {
  const out = [], cells = L.areas.get(area).cells.filter((c) => c.room.corridor);
  for (const axis of ['x', 'z']) { const used = new Set(), K = axis === 'x' ? ['x0', 'x1', 'z0', 'z1'] : ['z0', 'z1', 'x0', 'x1'];
    for (const s of cells) { const [a0, a1, b0, b1] = K; if (used.has(s) || s[a1] - s[a0] < s[b1] - s[b0]) continue; let lo = s[b0] + 0.1, hi = s[b1] - 0.1; const list = [s]; used.add(s);
      for (const dir of [a1, a0]) for (let c = s; ;) { const n = c.ways.filter((l) => l.kind === 'open' && l.along !== axis && Math.abs(l.fixed - c[dir]) < 1e-3).map((l) => ({ l, o: l.A === c ? l.B : l.A })).find(({ l, o }) => o && o.room.corridor && !list.includes(o) && Math.min(hi, l.hi) - Math.max(lo, l.lo) > 0.7); if (!n) break; lo = Math.max(lo, n.l.lo); hi = Math.min(hi, n.l.hi); list.push(n.o); used.add(n.o); c = n.o; }
      const from = Math.min(...list.map((c) => c[a0])), to = Math.max(...list.map((c) => c[a1])), doors = (side) => list.filter((c) => Math.min(Math.abs(c[side] - lo), Math.abs(c[side] - hi)) < 1.2).flatMap((c) => c.ways.filter((l) => (l.kind === 'door' || l.kind === 'dummy') && l.along === axis && Math.abs(l.fixed - c[side]) < 1e-3)).length;
      const D = (side) => list.flatMap((c) => c.ways.filter((l) => (l.kind === 'door' || l.kind === 'dummy') && l.along === axis && Math.abs(l.fixed - c[side]) < 1e-3).map((l) => ({ at: l.at, fixed: l.fixed, id: (l.A === c ? l.B : l.A)?.room.id ?? 'dummy' })));
      const facing = D(b0).flatMap((p) => D(b1).filter((q) => Math.abs(p.at - q.at) < 0.9 && Math.abs(p.fixed - q.fixed) < 3).map((q) => `${p.id} / ${q.id}`)); // doors right opposite each other
      out.push({ id: s.id, axis, from, to, len: to - from - 0.2, wide: hi - lo, a: doors(b0), b: doors(b1), facing, cells: list }); } }
  return out;
}
