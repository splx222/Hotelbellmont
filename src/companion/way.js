// How a person of the story finds the way: from room to room through doors and openings, and round what stands in each of them.
import { floorAt } from '../world/layout.js';
import { STAIR } from '../world/build.js';

const R = 0.27, mid = (c) => ({ x: (c.x0 + c.x1) / 2, z: (c.z0 + c.z1) / 2 });
// a straight line, or a small grid search over what stands between a and b. null = no way
export function round(world, H, a, b, y, r = R) {
  const C = world.cols.filter((c) => c.solid && c.enabled && !c.leaf && c.maxY > y + 0.35 && c.minY < y + 1.6 && Math.abs((c.minX + c.maxX) / 2 - a.x) < 30 && Math.abs((c.minZ + c.maxZ) / 2 - a.z) < 30), hit = (x, z) => C.some((c) => Math.hypot(x - Math.max(c.minX, Math.min(x, c.maxX)), z - Math.max(c.minZ, Math.min(z, c.maxZ))) < r);
  const free = (p, q) => { const d = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(d / 0.12); for (let i = 1; i < n; i++) if (hit(p.x + ((q.x - p.x) * i) / n, p.z + ((q.z - p.z) * i) / n)) return false; return true; }; if (free(a, b)) return [b];
  const S = 0.25, m = 2.5, x0 = Math.min(a.x, b.x) - m, z0 = Math.min(a.z, b.z) - m, nx = Math.ceil((Math.abs(a.x - b.x) + 2 * m) / S), nz = Math.ceil((Math.abs(a.z - b.z) + 2 * m) / S), at = (k) => ({ x: x0 + (k % nx) * S, z: z0 + Math.floor(k / nx) * S }), id = (o) => Math.round((o.x - x0) / S) + Math.round((o.z - z0) / S) * nx, from = id(a), to = id(b), D = new Map([[from, 0]]), via = new Map(), rings = [[from]], keys = [...H.built.keys()];
  for (let d = 0; d < rings.length && d < 900; d++) for (const k of rings[d] ?? []) {
    if (D.get(k) !== d) continue; if (k === to) { const l = [b]; for (let c = via.get(k); c != null && c !== from; c = via.get(c)) l.unshift(at(c)); const out = []; let p = a; for (let i = 0; i < l.length;) { let j = l.length - 1; while (j > i && !free(p, l[j])) j--; out.push(l[j]); p = l[j]; i = j + 1; } return out; }
    const i = k % nx, j = Math.floor(k / nx); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { if ((!u && !v) || i + u < 0 || j + v < 0 || i + u >= nx || j + v >= nz) continue; const n = i + u + (j + v) * nx, o = at(n), e = d + (u && v ? 7 : 5); if (n !== to && (hit(o.x, o.z) || !H.layout.cellAt(o.x, y + 0.1, o.z, keys))) continue; if (e < (D.get(n) ?? 1e9)) { D.set(n, e); via.set(n, k); (rings[e] ??= []).push(n); } }
  } return null;
}
const doorOf = (H, L) => H.built.get(L.A.area)?.doors.find((d) => d.L === L);
// which openings a person may use: open ones and doors that aren't locked
const pass = (H, L) => !(L.kind === 'hatch' || L.kind === 'window' || L.kind === 'dummy' || L.kind === 'lift' || L.welded || L.gone || (L.shut && !doorOf(H, L)?.want)) && !!H.built.get(L.A.area) && !!(L.B && H.built.get(L.B.area)) && !(L.kind === 'open' && Math.abs(floorAt(L.A, L.along === 'x' ? L.at : L.fixed, L.along === 'x' ? L.fixed : L.at) - floorAt(L.B, L.along === 'x' ? L.at : L.fixed, L.along === 'x' ? L.fixed : L.at)) > 0.5);
// points { x, y, z, L (a door to open on the way) } from one place of the hotel to another. null: there is no way now
export function route(G, a, b) {
  const H = G.hotel, keys = [...H.built.keys()], from = H.layout.cellAt(a.x, a.y + 0.1, a.z, keys), to = H.layout.cellAt(b.x, b.y + 0.1, b.z, keys); if (!from || !to) return null;
  const best = new Map([[from, 0]]), via = new Map(), open = [{ c: from, d: 0 }]; let found = false; while (open.length) {
    open.sort((p, q) => q.d - p.d); const { c, d } = open.pop(); if (c === to) { found = true; break; } if (d > best.get(c)) continue; const p = mid(c), next = [];
    for (const L of c.ways) { const o = L.A === c ? L.B : L.A; if (o && pass(H, L)) next.push({ o, L }); } if (c.room.kind === 'stair') for (const s of [c.room.above, c.room.below]) if (s && H.built.has(s.area)) next.push({ o: s.cells[0], stair: s === c.room.above ? 'up' : 'down' });
    for (const { o, L, stair } of next) { const q = mid(o), e = d + (stair ? 12 : 2) + Math.hypot(p.x - q.x, p.z - q.z); if (e < (best.get(o) ?? 1e9)) { best.set(o, e); via.set(o, { c, L, stair }); open.push({ c: o, d: e }); } }
  } if (!found) return null; const steps = []; for (let c = to; via.has(c); c = via.get(c).c) steps.unshift({ to: c, ...via.get(c) });
  const out = []; let p = { x: a.x, y: a.y, z: a.z }; const go = (q, y, o) => { const l = round(G.world, H, p, q, y) ?? [q]; l.forEach((s, i) => out.push({ x: s.x, y, z: s.z, ...(i === l.length - 1 && o) })); p = q; };
  for (const s of steps) {
    if (s.stair) { const c = s.stair === 'up' ? s.c : s.to, cx = (c.x0 + c.x1) / 2, zl = c.z1 - STAIR.land, zm = zl - STAIR.run, y = s.c.y, P = [[cx + 0.7, zl + 0.35], [cx + 0.7, zm - 0.7], [cx - 0.7, zm - 0.7], [cx - 0.7, zl + 0.45]]; if (s.stair === 'down') P.reverse(); for (const [x, z] of P) out.push((p = { x, z, y })); continue; }
    const L = s.L, X = L.along === 'x', u = L.kind === 'open' && L.hi - L.lo > 1.8 ? Math.max(L.lo + 0.5, Math.min(L.hi - 0.5, X ? p.x : p.z)) : L.at, off = (c, d) => { const g = ((X ? (c.z0 + c.z1) / 2 : (c.x0 + c.x1) / 2) > L.fixed ? 1 : -1) * d; return X ? { x: u, z: L.fixed + g } : { x: L.fixed + g, z: u }; }, k = L.kind === 'door' ? 0.55 : 0.3; go(off(s.c, k), s.c.y, L.kind === 'door' ? { L } : null); const q = off(s.to, k); out.push({ ...q, y: s.to.y }); p = q;
  } go({ x: b.x, z: b.z }, to.y); return out;
}
export const openDoor = (H, L) => { const d = L && doorOf(H, L); if (d && !d.want && !d.dead) { d.slow = false; d.want = 1; } return !d || d.open > 0.7; };
