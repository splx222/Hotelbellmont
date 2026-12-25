// It has heard him (the owner, 25 Dec 2026: whether it comes has to depend on the noise he makes). It comes over the ceiling to where he is,
// stops above his head and listens. Who stands still now is not found, and it goes on. Who moves, or makes any other noise, is.
// mind.js (heed) decides when: after some seconds of real din, never twice in a short time.
import * as THREE from 'three';
import { HEED } from '../data/tuning.js';
import { settings } from '../systems/settings.js';
import { Stay, floorSpot } from './places.js';
import { dustfall } from './signs.js';
import { rush } from './rush.js';

const at = (x, y, z) => ({ x, y, z });
export const hearable = (M) => { const c = M.X.cell; return !!c && !c.room.safe && c.room.ceil !== 'sky' && c.h < 3.6 && !M.D.sat && !M.D.hid; };
export function* heard(M) {
  const X = M.X, P = M.P, c = X.cell; if (!hearable(M)) return false; const log = { what: 'услышало', room: c.room.id }, y = () => (X.cell ?? c).y + (X.cell ?? c).h - 0.05, metal = /^f(9|10|11)$/.test(M.H.area); X.G.audio.still?.(6);
  // from where it is, or from as far as one can hear it, straight to him
  const away = Math.min(11, Math.max(6, M.flat(M.p))), a = Math.atan2(M.p.x - P.pos.x, M.p.z - P.pos.z), n = Math.round(away * 1.5); X.sign(true); M.klak(0.7, at(P.pos.x + Math.sin(a) * away, y(), P.pos.z + Math.cos(a) * away), 1800); yield 0.7;
  for (let i = 0; i < n; i++) { const d = away * (1 - (i + 1) / n), x = P.pos.x + Math.sin(a) * d, z = P.pos.z + Math.cos(a) * d; X.play(`${metal ? 'grip_metal' : 'spur'}_${i % 3}`, { pos: at(x, y(), z), vol: 0.55 + 0.4 * (i / n), ref: 2.4, rand: 0.08 }); if (i % 3 === 1) X.play(`klak_${i % 8}`, { pos: at(x, y(), z), vol: 0.5, rand: 0.1 }); if (X.cell && d < 4) M.above.put(x, z, X.cell, 0); if (d < 3) M.small.push(dustfall(M, new THREE.Vector3(x, y(), z), 9)); yield 0.1 + 0.05 * (1 - i / n); }
  // over his head. Not a sound from it but its breath
  if (!hearable(M)) return true; X.play('dustTrickle', { pos: at(P.pos.x, y(), P.pos.z), vol: 0.7 }); P.shake = Math.max(P.shake ?? 0, 0.2); if (!settings.calm && X.cell.room.light) X.cell.room.light.black = 0.08; const x0 = P.pos.x, z0 = P.pos.z, N = M.D.noise; yield 0.45; const b = M.loop('guestBreath', { pos: at(x0, y() - 0.2, z0), vol: 0.75, fade: 0.4, rate: 0.9 }), from = N.t + 0.35, sec = M.roll(...HEED.listen); let t = 0, found = false;
  yield (dt) => { t += dt; if (X.cell) M.above.put(x0 + Math.sin(t * 0.8) * 0.3, z0 + Math.cos(t * 0.6) * 0.3, X.cell, 0); found = N.last.some((q) => q.t > from && q.r >= HEED.hears) || (N.t > from && P.running && P.moving); return found || t > sec || !hearable(M); }; b?.stop?.(0.1);
  if (!hearable(M)) return true; log.out = found ? 'нашло' : 'ушло'; M.write(log);
  if (!found) { M.klak(0.6, at(x0, y(), z0)); yield 0.6; for (let i = 0; i < 6; i++) { X.play(`spur_${i % 3}`, { pos: at(x0 - Math.sin(a) * i, y(), z0 - Math.cos(a) * i), vol: 0.6 * 0.85 ** i, delay: i * 0.22, rand: 0.08 }); } yield 1.4; return true; }
  // there he is
  M.klak(1, at(x0, y(), z0)); X.play('klak_fast', { pos: at(x0, y(), z0), vol: 0.8 }); const q = floorSpot(M, { near: 4, far: 9, from: 0, to: 1.1 }) ?? floorSpot(M, { near: 3, far: 9, from: 0, to: 3.2 }); yield 0.35; if (!q || !X.cell) return true; M.out = new Stay(at(q.x, q.cell.y + q.cell.h - 0.5, q.z)); return yield* rush(M, 'шум');
}
