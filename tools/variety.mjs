// How often one and the same model stands in the hotel, and which rooms are bare:  node --no-warnings tools/variety.mjs [f1 …]
// same shape = the same faces in the piece's own space; same look = also the same colours and materials.
// For rooms: things per 10 m2, how wide the largest empty round place on the floor is, and the longest empty stretch of wall.
import { game } from './tests/headless.mjs';
import { Mesher } from '../src/world/mesher.js';
import { edgeOf, EDGES } from '../src/world/layout.js';
Mesher.draw = true; const FL = process.argv.slice(2).length ? process.argv.slice(2) : ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11'], by = new Map(), rooms = [];
for (const a of FL) { const G = game(a); for (const R of G.hotel.layout.areas.get(a).rooms) { const T = R.things; if (!T) continue; let n = 0;
  const wall = [];
  for (const p of T.pieces) { if (!p.verts || p.verts[2] <= p.verts[1]) continue; n++; const [M, i0, i1] = p.verts, { x, y, z, yaw = 0 } = p.place, c = Math.cos(yaw), s = Math.sin(yaw); let h = 0, q = 0, X0 = 9e9, X1 = -9e9, Z0 = 9e9, Z1 = -9e9, Y1 = -9e9;
    for (let i = i0; i < i1; i += 3) { const u = M.p[i] - x, v = M.p[i + 1] - y, w = M.p[i + 2] - z, a = Math.round((u * c - w * s) * 50), b = Math.round(v * 50), d = Math.round((u * s + w * c) * 50); h = (h * 31 + a * 7 + b * 131 + d * 1009) | 0; q = (q * 31 + Math.round(M.c[i] * 60) * 7 + Math.round(M.c[i + 1] * 60) * 131 + Math.round(M.c[i + 2] * 60) * 17 + M.s[(i / 3) * 4 + 2] * 1009) | 0; X0 = Math.min(X0, M.p[i]); X1 = Math.max(X1, M.p[i]); Z0 = Math.min(Z0, M.p[i + 2]); Z1 = Math.max(Z1, M.p[i + 2]); Y1 = Math.max(Y1, M.p[i + 1]); }
    wall.push([X0, Z0, X1, Z1, Y1]); const k = p.name === 'thing' ? 'thing:' + [].concat(p.o.t)[0] : p.name, e = by.get(k) ?? { n: 0, shape: new Map(), look: new Map() }; e.n++; e.shape.set(h, (e.shape.get(h) ?? 0) + 1); e.look.set(h + ' ' + q, (e.look.get(h + ' ' + q) ?? 0) + 1); by.set(k, e); }
  if (R.kind !== 'room') continue; let area = 0, hole = 0, at = '', bare = 0, bw = ''; const inR = (x, z) => R.cells.some((c) => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1);
  for (const c of R.cells) { if (c.y2 != null) continue; area += (c.x1 - c.x0) * (c.z1 - c.z0); for (let x = c.x0 + 0.3; x < c.x1; x += 0.3) for (let z = c.z0 + 0.3; z < c.z1; z += 0.3) { let r = 9; for (const b of wall) { const dx = Math.max(b[0] - x, 0, x - b[2]), dz = Math.max(b[1] - z, 0, z - b[3]); r = Math.min(r, Math.hypot(dx, dz)); } for (let k = 0; k < 12 && r > 0; k++) { const A = k * 0.5236; let l = 0.3; while (l < r && inR(x + Math.cos(A) * l, z + Math.sin(A) * l)) l += 0.3; r = Math.min(r, l); } if (r > hole) { hole = r; at = x.toFixed(1) + ',' + z.toFixed(1); } }
    for (const e of EDGES) { const g = edgeOf(c, e), on = c.holes[e].map((h) => [h.lo, h.hi]); for (const b of wall) { const [lo, hi, n0, n1] = g.along === 'x' ? [b[0], b[2], b[1], b[3]] : [b[1], b[3], b[0], b[2]]; if (b[4] - c.y > 0.45 && Math.min(Math.abs(n0 - g.fixed), Math.abs(n1 - g.fixed)) < 0.3) on.push([lo, hi]); } on.sort((a, b) => a[0] - b[0]); let u = g.lo; for (const [a, b] of [...on, [g.hi, 9e9]]) { if (a - u > bare) { bare = a - u; bw = `${e} ${((a + u) / 2).toFixed(1)}`; } u = Math.max(u, b); } } }
  rooms.push({ id: R.id, area, n, per: (n / area) * 10, hole, at, bare, bw }); } }
const L = [...by].map(([k, e]) => ({ k, n: e.n, shapes: e.shape.size, looks: e.look.size, most: Math.max(...e.look.values()) }));
console.log(`${L.reduce((s, e) => s + e.n, 0)} things of ${L.length} kinds, ${L.reduce((s, e) => s + e.shapes, 0)} shapes, ${L.reduce((s, e) => s + e.looks, 0)} looks`);
console.log('REPEATED (uses / shapes / looks / most of one look): ' + L.filter((e) => e.most > 5).sort((a, b) => b.most - a.most).slice(0, 90).map((e) => `${e.k} ${e.n}/${e.shapes}/${e.looks}/${e.most}`).join(' · '));
console.log('WIDE EMPTY FLOOR: ' + rooms.filter((r) => r.hole > 1.5).sort((a, b) => b.hole - a.hole).slice(0, 45).map((r) => `${r.id} ${r.hole.toFixed(1)}m@${r.at}`).join(' · '));
console.log('BARE WALL: ' + rooms.filter((r) => r.bare > 2.2).sort((a, b) => b.bare - a.bare).slice(0, 45).map((r) => `${r.id} ${r.bare.toFixed(1)}m ${r.bw}`).join(' · '));
console.log('FEW THINGS per 10 m2: ' + rooms.sort((a, b) => a.per - b.per).slice(0, 45).map((r) => `${r.id} ${r.per.toFixed(1)}`).join(' · '));
