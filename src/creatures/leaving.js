// He has kept quiet under it for long enough: it gives up. A joint, then its steps go off over the ceiling, away from him, and for some
// minutes it is far away (the owner, 25 Dec 2026). Noise brings it back sooner (mind.js, heed).
import * as THREE from 'three';
import { HEED } from '../data/tuning.js';
import { across } from './above.js';

const STEP = 0.4;
export function leaving(M) {
  const X = M.X, P = M.P, sec = M.roll(...HEED.gone), p = M.p.clone(), a = M.H.layout.cellAt(p.x, X.cell.y + 0.2, p.z, [M.area]), dx = p.x - P.pos.x, dz = p.z - P.pos.z, turn = Math.hypot(dx, dz) > 0.6 ? Math.atan2(dx, dz) : P.yaw; let way = null;
  // the longest way off over this piece of ceiling that does not lead back over his head
  if (a && a.h < 4.4 && a.room.ceil !== 'sky') for (const t of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const x = Math.sin(turn + t), z = Math.cos(turn + t); let d = 0; while (d < 8 && p.x + x * (d + STEP) > a.x0 + 0.4 && p.x + x * (d + STEP) < a.x1 - 0.4 && p.z + z * (d + STEP) > a.z0 + 0.4 && p.z + z * (d + STEP) < a.z1 - 0.4) d += STEP; if (!way || d > way.d + 0.8) way = { x: p.x + x * d, z: p.z + z * d, d }; }
  M.write({ what: 'ушло само', room: M.inRoom }); M.used['ушёл'] = (M.used['ушёл'] ?? 0) + 1; X.field.saw('guest', 'quiet'); X.sign(true);
  if (way?.d > 1.2) M.small.push(across(M, { x: p.x, z: p.z, cell: a }, way, { speed: 1.7, loud: 0.8, stop: 0.12, then: () => M.away(sec) }));
  else { const y = X.cell.y + X.cell.h; M.klak(0.5, p, 1700); for (let i = 0; i < 6; i++) X.play(`spur_${i % 3}`, { pos: new THREE.Vector3(p.x + Math.sin(turn) * i, y, p.z + Math.cos(turn) * i), vol: 0.5 * 0.84 ** i, delay: 0.7 + i * 0.24, lp: 1900, rand: 0.08 }); }
  M.away(sec); for (const k of ['fright', 'jump']) M.due[k] = Math.max(M.due[k] ?? 0, M.t + sec * 0.5);
}
