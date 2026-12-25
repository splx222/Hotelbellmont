// From one place to another along the Guest's roads (world/routes.js, D3.3): the cheapest way through ceilings, vents, gaps and walls,
// as points for a Track.
import * as THREE from 'three';
import { RIDE } from './guest.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function find(from, to, ok = null) { // A* over the nodes; ok: only these
  const open = [[0, from]], cost = new Map([[from, 0]]), back = new Map(), far = (n) => Math.hypot(n.x - to.x, n.y - to.y, n.z - to.z) * 0.8, done = new Set();
  while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, n] = open.splice(k, 1)[0]; if (n === to) { const w = [n]; while (back.has(w[0])) w.unshift(back.get(w[0])); return w; } if (done.has(n)) continue; done.add(n); for (const [m, c] of n.to) { if (ok && !ok(m)) continue; const g = cost.get(n) + c; if (g < (cost.get(m) ?? 1e9)) { cost.set(m, g); back.set(m, n); open.push([g + far(m), m]); } } }
  return null;
}
// nodes -> points with the distance the body keeps, straight through every gap and every grille
export function points(way) {
  const out = [], put = (x, y, z, n, o) => out.push({ p: V(x, y, z), n, ...o }); way.forEach((q, i) => {
    const a = way[i - 1], b = way[i + 1], n = V(...q.n);
    if (q.kind === 'gap') { const L = q.link, X = L.along === 'x', from = a ? (X ? a.z : a.x) - L.fixed : -((X ? b.z : b.x) - L.fixed), s = Math.sign(from) || 1; for (const k of [0.34, 0.14, 0, -0.14, -0.34]) put(X ? q.x : L.fixed + s * k, L.Y1 - 0.125 - (Math.abs(k) > 0.2 ? 0.02 : 0), X ? L.fixed + s * k : q.z, n, { off: 0, ride: RIDE.gap, tight: Math.abs(k) > 0.2 ? 0.8 : 1, pin: Math.abs(k) < 0.2 }); return; }
    if (q.kind === 'vent') { const T = q.y - 0.3, room = (k) => k && k.kind !== 'vent'; const hole = (d) => put(q.x, T + d, q.z, V(), { off: 0, ride: RIDE.vent, tight: 0.92, pin: 1 }); if (room(a)) { hole(-0.08); hole(0.03); } put(q.x, q.y, q.z, V(), { off: 0, ride: RIDE.vent, tight: 0.92 }); if (room(b)) { hole(0.03); hole(-0.08); } return; }
    if (q.kind === 'way') { const L = q.link; put(q.x, (L.kind === 'open' ? L.Y1 : q.y) , q.z, n, { ride: RIDE.way }); return; }
    if (q.kind === 'wall' && b?.kind === 'floor') { put(q.x, q.y, q.z, n, { ride: RIDE.wall }); put(q.x, b.y + 0.55, q.z, n, { ride: RIDE.wall + 0.05 }); return; } if (q.kind === 'wall' && a?.kind === 'floor') { put(q.x, a.y + 0.55, q.z, n, { ride: RIDE.wall + 0.05 }); put(q.x, q.y, q.z, n, { ride: RIDE.wall }); return; }
    put(q.x, q.y, q.z, n, { ride: RIDE[q.kind] ?? 0.2 });
  }); return out;
}
