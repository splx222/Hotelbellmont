// How many triangles what is in a room has:  node --no-warnings tools/weigh.mjs f2/dining [f1/lobby …]   or   f2 (its heaviest rooms)
import { game } from './tests/headless.mjs';
import { Mesher } from '../src/world/mesher.js';
Mesher.draw = true; for (const a of process.argv.slice(2)) {
  const [area, id] = a.split('/'), G = game(area === 'out' ? 'arrival' : area), rooms = G.hotel.layout.areas.get(area).rooms, tri = (m) => (m.geometry?.index?.count ?? 0) / 3, of = (R) => { let n = tri(R.mesh ?? {}); R.things?.group.traverse((m) => { if (m.isMesh) n += tri(m); }); return Math.round(n); };
  if (!id) { console.log(area, rooms.filter((R) => R.things).map((R) => [of(R), R.id]).sort((p, q) => q[0] - p[0]).slice(0, 8).map((p) => p.join(' ')).join(' · ')); continue; }
  const R = rooms.find((q) => q.id === a), T = R.things, by = new Map(), add = (k, n) => { const e = by.get(k) ?? [0, 0]; e[0] += n; e[1]++; by.set(k, e); }; let own = 0; for (const p of T.pieces) { const n = (p.verts[2] - p.verts[1]) / 6; own += n; add(p.name === 'thing' ? 'thing:' + [].concat(p.o.t)[0] : p.name, n); } for (const d of T.devices) add('· ' + d.kind.replace(/\d+$/, ''), d.parts.reduce((s, q) => s + tri(q.m), 0));
  console.log(a, of(R), 'building', Math.round(tri(R.mesh) - own)); console.log('  ' + [...by].sort((p, q) => q[1][0] - p[1][0]).slice(0, 22).map(([k, [n, c]]) => `${k} ${Math.round(n)} (${c})`).join(' · '));
}
