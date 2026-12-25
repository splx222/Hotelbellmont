// Noises nobody makes (the owner's wish, 25 Dec 2026: more of them, more often, more different ones). Every few seconds to half a minute
// something can be heard that belongs to nobody he can see: behind him, over him, behind the next door, along the wall, in the shaft.
// Each comes from a real place, no two of a kind in a row, and now and then there is a long nothing, which is worse. A few really move
// something: a door falls shut, a television comes on. Never while somebody speaks, he reads, or in a safe place (C8).
import * as THREE from 'three';
import { NOISES as N } from '../data/tuning.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const LOOSE = new Set(['television', 'radio', 'tap', 'bathTap', 'shower']); // what can come on by itself
const later = (sec, f) => ({ update: (dt) => { if ((sec -= dt) > 0) return false; f(); return true; } });

// ---------------- places ----------------
// behind his back, at most d metres off, this side of the next wall
export function behind(M, d, up = 1.5) { const f = M.P.forward, L = Math.hypot(f.x, f.z) || 1, x = -f.x / L, z = -f.z / L, p = M.P.pos, y = p.y + 1.4; let r = 0.35; while (r < d && !M.X.G.world.rayBlocked({ x: p.x, y, z: p.z }, { x: p.x + x * (r + 0.4), y, z: p.z + z * (r + 0.4) })) r += 0.25; return { r, p: V(p.x + x * r, p.y + up, p.z + z * r), x, z }; }
const ear = (M, s = M.roll(0, 1) < 0.5 ? -1 : 1) => { const f = M.P.forward, L = Math.hypot(f.x, f.z) || 1, k = 0.34; return (q) => { const e = M.P.eyePos; return q.set(e.x - (f.x / L) * 0.22 + (-f.z / L) * s * k, e.y, e.z - (f.z / L) * 0.22 + (f.x / L) * s * k); }; };
const above = (M, d = 0) => { const c = M.X.cell, a = M.roll(0, 6.283); return V(M.P.pos.x + Math.cos(a) * d, c.y + c.h + 0.35, M.P.pos.z + Math.sin(a) * d); };
const doors = (M, far = 9) => M.X.doors().filter((d) => d.L.kind === 'door' && !d.dead && M.flat(d.center) < far && M.flat(d.center) > 1.2);
const shut = (M, far) => doors(M, far).filter((d) => !d.open);
// the middle of a room next to his that he is not in
const next = (M) => { const c = M.X.cell, l = M.H.layout.areas.get(c.area).rooms.filter((R) => R !== c.room && R.kind === 'room' && !R.corridor && !R.safe).map((R) => { const q = R.cells[0]; return V((q.x0 + q.x1) / 2, q.y + 1.1, (q.z0 + q.z1) / 2); }).filter((p) => { const d = M.flat(p); return d > 2.5 && d < 9; }); return l.length ? M.pick(l) : null; };
const things = (M) => (M.X.cell.room.scenes?.length ? [] : M.X.cell.room.things?.devices ?? []);

// ---------------- the noises: w how often, from the chapter, ok a place for it, go ----------------
const one = (keys, where, o = {}) => ({ w: o.w ?? 3, from: o.from ?? 1, ok: (M) => (M.noiseAt = where(M)), go(M) { const k = typeof keys === 'string' ? keys : M.pick(keys); M.X.play(k, { pos: M.noiseAt, vol: o.vol ?? 0.6, rate: M.roll(...(o.rate ?? [0.9, 1.1])), lp: o.lp, dur: o.dur, fade: o.fade, ref: o.ref ?? (where === next ? 4.5 : undefined) }); } });
const steps = (M, l) => { for (const [t, k, o] of l) M.small.push(later(t, () => M.X.play(k, o))); };
export const LIST = {
  // at his ear and behind his back
  ear: one(['whisper_0', 'whisper_1', 'whisper_2', 'whisper_3', 'whisper_4', 'whisper_5'], (M) => ear(M), { from: 2, vol: 0.46, rate: [0.86, 1.02], w: 4 }),
  breath: one('breathing', (M) => ear(M), { from: 2, vol: 0.3, rate: [0.68, 0.8], dur: 3.4, fade: 0.5, w: 3 }),
  sniff: one('gasp30', (M) => behind(M, 1.4).p, { from: 3, vol: 0.12, rate: [0.7, 0.85], lp: 2400, dur: 1.8, w: 2 }),
  follow: { w: 5, from: 1, ok: (M) => (M.noiseAt = behind(M, 6)).r > 3.2, go(M) { const { r, p, x, z } = M.noiseAt, n = 3 + Math.floor(M.roll(0, 3)), pace = M.roll(0.42, 0.66); for (let i = 0; i < n; i++) M.small.push(later(i * pace, () => M.X.play(`step_${floor(M)}_${i % 4}`, { pos: V(p.x - x * (i / n) * (r - 1.6), M.P.pos.y + 0.05, p.z - z * (i / n) * (r - 1.6)), vol: 0.62, rate: 0.86 }))); } },
  drag: { w: 3, from: 2, ok: (M) => (M.noiseAt = behind(M, 8)).r > 4, go(M) { const s = M.noiseAt; M.X.play('dragFar', { pos: s.p.setY(M.P.pos.y + 0.2), vol: 0.75, rate: M.roll(0.85, 1.05) }); } },
  cloth: one(['cloth', 'duty_cloth'], (M) => behind(M, 1.8, 1.2).p, { vol: 0.5, rate: [0.8, 1], w: 2 }),
  // over his head
  run: { w: 5, from: 1, ok: (M) => M.X.cell.room.ceil !== 'sky', go(M) { const a = M.roll(0, 6.283), n = 7 + Math.floor(M.roll(0, 5)), c = above(M); for (let i = 0; i < n; i++) { const u = (i / n - 0.5) * 9; M.small.push(later(i * M.roll(0.1, 0.14), () => M.X.play(i % 3 ? 'thud' : 'tileShift', { pos: V(c.x + Math.cos(a) * u, c.y, c.z + Math.sin(a) * u), vol: i % 3 ? 0.2 : 0.26, rate: M.roll(1.25, 1.5), lp: 1500 }))); } } },
  roll: { w: 2, from: 1, ok: (M) => M.X.cell.room.ceil !== 'sky', go(M) { const p = above(M, 1.5); steps(M, [[0, 'billiard', { pos: p, vol: 0.5, rate: 0.9 }], [0.55, 'billiard', { pos: p, vol: 0.34, rate: 0.96 }], [0.9, 'billiard', { pos: p, vol: 0.24, rate: 1 }], [1.1, 'billiard', { pos: p, vol: 0.15, rate: 1.03 }]]); } },
  fall: one(['bodyFall', 'thud'], (M) => (M.X.cell.room.ceil === 'sky' ? null : above(M, 2)), { from: 2, vol: 0.7, rate: [0.75, 0.95], lp: 1400, w: 3 }),
  chair: one(['chair_move', 'squeak'], (M) => (M.X.cell.room.ceil === 'sky' ? null : above(M, 2)), { vol: 0.5, rate: [0.75, 0.95], lp: 1700, w: 3 }),
  dust: one(['dustTrickle', 'tileShift'], (M) => (M.X.cell.room.ceil === 'tiles' ? above(M, 0.6) : null), { vol: 0.65, w: 2 }),
  // in the shaft
  vent: one(['guest_in_vent', 'grilleRattle'], (M) => (M.X.cell.room.ceil === 'sky' ? null : above(M, 3)), { vol: 0.8, rate: [0.8, 1], w: 3 }),
  climb: { w: 3, from: 1, ok: (M) => (M.noiseAt = M.X.cell.room.ceil === 'sky' ? null : above(M, 2.5)), go(M) { const s = M.noiseAt, n = 4 + Math.floor(M.roll(0, 3)), a = M.roll(0, 6.283); for (let i = 0; i < n; i++) M.small.push(later(i * M.roll(0.4, 0.55), () => M.X.play(`grip_metal_${i % 3}`, { pos: V(s.x + Math.cos(a) * i * 0.7, s.y, s.z + Math.sin(a) * i * 0.7), vol: 0.6, rand: 0.08 }))); } },
  pipe: one('pipeKnock', (M) => (M.X.cell.room.ceil === 'sky' ? null : above(M, 3)), { vol: 0.6, rate: [0.8, 1], w: 3 }),
  laugh: one(['laughWrong', 'laughRight'], (M) => (M.X.cell.room.ceil === 'sky' ? null : above(M, 5)), { from: 3, vol: 0.85, rate: [0.8, 0.95], lp: 1500, w: 2 }),
  child: one(['childHum', 'childCry'], next, { from: 2, vol: 0.55, rate: [0.86, 0.98], dur: 6, fade: 0.8, lp: 1500, w: 3 }),
  // the doors
  knock: { w: 4, from: 1, ok: (M) => (M.noiseAt = M.pick(shut(M))), go(M) { const p = M.noiseAt.center.clone(), n = 1 + Math.floor(M.roll(0, 3)); for (let i = 0; i < n + (n === 3); i++) M.small.push(later(i * M.roll(0.35, 0.6), () => M.X.play('wood', { pos: p, vol: 0.85, rate: 0.82, rand: 0.04, ref: 3 }))); /* one, two or four: three belong to somebody else */ } },
  bang: { w: 3, from: 2, ok: (M) => (M.noiseAt = M.pick(shut(M, 7))), go(M) { const d = M.noiseAt, p = d.center.clone(); M.X.play('boltHit', { pos: p, vol: 0.8, rate: 0.8 }); M.X.play('thud', { pos: p, vol: 0.95, rate: 0.8 }); d.rattle = 0.5; M.X.sign(true); } },
  handle: { w: 4, from: 1, ok: (M) => (M.noiseAt = M.pick(shut(M, 7))), go(M) { const d = M.noiseAt, n = M.roll(0, 1) < 0.4 ? 2 : 1; for (let i = 0; i < n; i++) M.small.push(later(i * 1.5, () => { M.X.play(i ? 'doorLocked' : 'handleTurn', { pos: d.center.clone(), vol: 1.7, ref: 3 }); d.turnHandle(1.2); })); } },
  nails: { w: 3, from: 2, ok: (M) => (M.noiseAt = M.pick(shut(M, 6))), go(M) { const c = M.noiseAt.center; M.X.play('guest_scratch', { pos: V(c.x, c.y - 0.5, c.z), vol: 0.75, rate: M.roll(0.8, 1), dur: 3.5, ref: 3 }); } },
  slam: { w: 4, from: 1, ok: (M) => (M.noiseAt = M.pick(doors(M, 12).filter((d) => d.open === 1 && d.want === 1 && !M.X.looks(d.center.x, d.center.y, d.center.z, 0.8, 14) && !M.D.hands.wedged(d) && !M.S.runs.length))), go(M) { const d = M.noiseAt; d.bang = true; d.slow = false; d.want = 0; M.X.sign(true); } },
  // the next room
  glass: one('glassBreak', next, { vol: 0.75, rate: [0.85, 1.05], lp: 3200, w: 2 }),
  piano: one('piano', next, { vol: 0.6, rate: [0.6, 1.1], lp: 2600, w: 2 }),
  bell: one('bell', next, { vol: 0.9, rate: [0.4, 0.48], lp: 3400, w: 2 }),
  metal: one(['metal_hit', 'clank', 'metalCreak'], next, { vol: 0.5, rate: [0.7, 1], w: 3 }),
  castors: one(['castors', 'squeak'], next, { vol: 0.6, rate: [0.7, 0.95], w: 2 }),
  type: { w: 2, from: 1, ok: (M) => (M.noiseAt = next(M)), go(M) { let t = 0; const p = M.noiseAt, n = 5 + Math.floor(M.roll(0, 7)); for (let i = 0; i < n; i++) { M.small.push(later(t, () => M.X.play('typekey', { pos: p, vol: 0.7, rand: 0.08, ref: 4.5 }))); t += M.roll(0.12, 0.34); } } },
  till: one(['till', 'locker', 'cupboardShut', 'wardrobeShut'], next, { vol: 0.65, w: 3 }),
  sob: one('sara_scream', next, { from: 3, vol: 0.95, rate: [0.72, 0.9], lp: 900, w: 2 }),
  scream: one(['far_scream', 'far_groan'], next, { from: 2, vol: 1.1, rate: [0.78, 1], w: 3 }),
  wake: one('guest_voice_bed', next, { from: 3, vol: 1.1, dur: 4, fade: 0.6, lp: 900, w: 2 }),
  // along the wall, beside him
  wall: { w: 4, from: 1, ok: (M) => (M.noiseAt = side(M)), go(M) { const s = M.noiseAt, t0 = M.t, sec = 3.6; M.X.play('guest_scratch', { pos: (q) => { const u = Math.min(1, (M.t - t0) / sec) - 0.5; return q.set(s.x + s.ax * u * 5, s.y, s.z + s.az * u * 5); }, vol: 1.1, rate: 0.9, dur: sec, ref: 2 }); } },
  // what comes on by itself
  self: { w: 3, from: 2, ok: (M) => (M.noiseAt = M.pick(things(M).filter((d) => LOOSE.has(d.kind) && !d.state && !d.noCurrent && !M.X.looks(d.heard.x, d.heard.y, d.heard.z, 0.9, 12)))), go(M) { const d = M.noiseAt, was = d.touched; M.H.useThing(d, 1); M.H.lastUsed = null; d.touched = was; } },
  radio: { w: 3, from: 1, ok: (M) => !M.S.talking?.(), go(M) { M.X.play('radio_open', { vol: 0.2 }); M.small.push(later(0.12, () => M.X.play('breathing', { vol: 0.16, rate: 0.75, dur: 2.2, fade: 0.2, lp: 1800 }))); M.small.push(later(0.1, () => M.X.play('static', { vol: 0.05, dur: 2.4 }))); M.small.push(later(2.7, () => M.X.play('radio_close', { vol: 0.2 }))); } },
};
// a wall within arm's length or two of him, and the way along it
function side(M) { const p = M.P.pos, y = p.y + 1.35, l = []; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let r = 0.4; r < 2.6; r += 0.2) if (M.X.G.world.rayBlocked({ x: p.x, y, z: p.z }, { x: p.x + dx * r, y, z: p.z + dz * r })) { l.push({ x: p.x + dx * (r + 0.1), y, z: p.z + dz * (r + 0.1), ax: dz, az: dx }); break; } return l.length ? M.pick(l) : null; }

const floor = (M) => { const s = M.X.G.world.surfaceAt?.(M.P.pos.x, M.P.pos.z); return ['carpet', 'tile', 'metal', 'wood'].includes(s) ? s : 'concrete'; };

export class Noises {
  constructor(M) { this.M = M; this.at = null; this.last = []; this.n = 0; this.log = []; this.wait = 0; }
  // may there be one now?
  free() { const M = this.M, X = M.X, c = X.cell; return !!c && X.chapter >= 1 && M.S.did('1.4') && N.floors.includes(M.H.area) && !c.room.safe && !M.H.riding && !M.act && !X.others?.act && M.quiet() && !M.scenes() && M.t - (M.frightAt ?? -99) > 7; }
  update(dt) {
    if ((this.wait -= dt) > 0) return; this.wait = 0.25; const M = this.M, ch = Math.min(M.X.chapter, N.every.length - 1); this.at ??= M.t + M.roll(...N.every[ch]); if (M.t < this.at) return; if (!this.free()) { this.at = Math.max(this.at, M.t + 0.8); return; }
    const l = Object.entries(LIST).filter(([k, q]) => q.from <= M.X.chapter && !this.last.includes(k)); let s = null; for (let i = 0; i < 6 && !s; i++) { let r = M.roll(0, l.reduce((a, q) => a + q[1].w, 0)); const e = l.find(([, q]) => (r -= q.w) <= 0) ?? l[0]; if (e && e[1].ok(M)) s = e; else if (e) l.splice(l.indexOf(e), 1); if (!l.length) break; }
    if (!s) { this.at = M.t + 1; return; } s[1].go(M); this.n++; this.last.push(s[0]); if (this.last.length > N.apart) this.last.shift(); this.log.push(s[0]); if (this.log.length > 60) this.log.shift();
    this.at = M.t + (this.n % N.lull === 0 ? M.roll(...N.nothing) : M.roll(...N.every[ch]));
  }
}
