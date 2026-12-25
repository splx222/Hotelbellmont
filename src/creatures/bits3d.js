// A small thing that is left for him to find: his shoes, side by side, beside a bed he doesn't remember.
import * as THREE from 'three';
import { can } from '../world/light.js';
import { Mesher } from '../world/mesher.js';
import { Kit, Frame } from '../world/kit.js';
import { THINGS } from '../world/things.js';
import '../world/small.js';
import { cast } from '../world/materials.js';

export function shoes(M, bed, R) {
  const T = R.things, area = R.area, c = bed.cols[0]; if (!can.bake || !T?.mats || !c) return { update: () => true }; const Q = new Mesher(); Q.pal = T.pal; Q.hue = T.hue; const K = new Kit(Q); K.f = new Frame(); K.fine = true; THINGS.shoes(K, { c: '#4a2a18' });
  const yaw = bed.place.yaw ?? 0, along = Math.abs(Math.sin(yaw)) > 0.7 ? 'x' : 'z', m = cast(new THREE.Mesh(Q.geometry(), T.mats.solid)), y = R.cells[0].y, sides = along === 'z' ? [[c.maxX + 0.24, 0], [c.minX - 0.24, 0]] : [[0, c.maxZ + 0.24], [0, c.minZ - 0.24]]; const spots = sides.map(([x, z]) => (along === 'z' ? { x, z: (c.minZ + c.maxZ) / 2 + 0.25 } : { x: (c.minX + c.maxX) / 2 + 0.25, z })), p = spots.find((q) => M.H.layout.cellAt(q.x, y + 0.1, q.z, [area])?.room === R && !M.G.world.cols.some((b) => b.enabled && b.solid && q.x > b.minX - 0.15 && q.x < b.maxX + 0.15 && q.z > b.minZ - 0.15 && q.z < b.maxZ + 0.15 && b.maxY > y + 0.1 && b.minY < y + 1)) ?? spots[0];
  m.position.set(p.x, y + 0.004, p.z); m.rotation.y = along === 'z' ? Math.PI / 2 * Math.sign(p.x - bed.place.x || 1) : p.z > bed.place.z ? 0 : Math.PI; T.group.add(m); return { pos: m.position, update: () => M.H.area !== area, dispose() { m.removeFromParent(); m.geometry.dispose(); } };
}
