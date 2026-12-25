// A door: frame and wall belong to the room, this is the leaf that swings. E opens and closes it. Doors marked `shut` only
// rattle; the debug key O (with ?debug) opens every door that has a room behind it.
import * as THREE from 'three';
import { Mesher } from '../world/mesher.js';
import { Kit } from '../world/kit.js';
import { greyMaterial, cast } from '../world/materials.js';
import { palette } from '../world/palette.js';
import { DOORS, HANDS } from '../data/tuning.js';
import { Soft, Weight, smooth, unsmooth } from '../engine/motion.js';
import { roomLight, litMaterial } from '../world/materials.js';

const cache = new Map(), PI = Math.PI;
// How the leaves of a floor are made. p = how far its panels stand out (the number sits on them), h = the handle, hue = its metal
const LEAF = {
  f1: { p: 0.012, look: 'six', h: 'lever', hue: 'brass', plate: 'long' }, f2: { p: 0.012, look: 'four', h: 'knob', hue: 'brass', plate: 'long' }, f3: { p: 0.006, look: 'inlay', h: 'lever', hue: 'brass', plate: 'rose' }, f4: { p: 0.01, look: 'ladder', h: 'knob', hue: 'brass', plate: 'rose' },
  f5: { p: 0.004, look: 'ward', h: 'pull', hue: 'metal', plate: 'push' }, f6: { p: 0.012, look: 'studs', h: 'bar', hue: 'brass', plate: 'push' }, f7: { p: 0.014, look: 'six', h: 'lever', hue: 'brass', plate: 'long' }, f8: { p: 0.004, look: 'ward', h: 'pull', hue: 'metal', plate: 'push' },
  f9: { p: 0.008, look: 'steel', h: 'bow', hue: 'metal', plate: 'rose' }, f10: { p: 0.008, look: 'ply', h: 'lever', hue: 'metal', plate: 'long' }, f11: { p: 0.012, look: 'boards', h: 'bow', hue: 'metal', plate: 'rose' }, out: { p: 0.012, look: 'four', h: 'bar', hue: 'brass', plate: 'push' }, f0: { p: 0.006, look: 'inlay', h: 'knob', hue: 'metal', plate: 'rose' },
};
// one face of the leaf, drawn in its own space: x from the hinge, y up, z out of the face
function face(K, w, h, F, numbered) {
  const d = F.p, field = (x0, y0, x1, y1) => { if (y1 - y0 < 0.08 || x1 - x0 < 0.05) return; const e = 0.012, g = 0.034; for (const [a, b, c, f] of [[x0, y0, x1, y0 + e], [x0, y1 - e, x1, y1], [x0, y0 + e, x0 + e, y1 - e], [x1 - e, y0 + e, x1, y1 - e]]) K.box(a, b, 0, c, f, d * 0.7, 'door', 'n'); K.box(x0 + e, y0 + e, 0, x1 - e, y1 - e, 0.0008, 'groove', 'nwetb'); K.box(x0 + g, y0 + g, 0, x1 - g, y1 - g, d, 'door', 'n'); }, m = w / 2, a = 0.1, z = w - 0.1, top = h - 0.12;
  if (F.look === 'six' || F.look === 'four') { const rows = F.look === 'six' ? [[0.2, 0.86], [1.0, 1.42], [1.42 + 0.34, top]] : [[0.2, 0.92], [1.06, top]]; for (const [y0, y1] of rows) if (w > 0.6 && !(numbered && y0 > 1 && y0 < 1.1 && F.look === 'four')) { field(a, y0, m - 0.03, y1); field(m + 0.03, y0, z, y1); } else field(a, y0, z, y1); }
  else if (F.look === 'inlay') { for (const [x0, y0, x1, y1] of [[a, 0.24, z, 0.246], [a, h - 0.206, z, h - 0.2], [a, 0.246, a + 0.006, h - 0.206], [z - 0.006, 0.246, z, h - 0.206]]) K.box(x0, y0, 0, x1, y1, 0.0012, 'brass', 'n'); K.box(a + 0.03, 0.276, 0, z - 0.03, h - 0.236, 0.0008, 'door', 'nwetb'); }
  else if (F.look === 'ladder') { const n = 5, s = (top - 0.18) / n; for (let i = 0; i < n; i++) field(a, 0.18 + i * s, z, 0.18 + (i + 1) * s - 0.05); }
  else if (F.look === 'ward') { K.box(0.02, 0.03, 0, w - 0.02, 0.32, 0.003, 'metal', 'n'); for (const x of [0.035, w - 0.035]) for (const y of [0.045, 0.305]) K.block(x, y - 0.005, 0.0036, 0.01, 0.01, 0.0012, 'metal', 'n'); if (h > 1.9 && !numbered && w > 0.55) { const n = 18, R = 0.13, y = 1.62; for (let i = 0; i < n; i++) { const q = (i / n) * 2 * PI, u = ((i + 1) / n) * 2 * PI, P = (t, r, e) => [m + Math.cos(t) * r, y + Math.sin(t) * r, e]; K.quad(P(q, R + 0.022, 0.0), P(u, R + 0.022, 0.0), P(u, R + 0.018, 0.01), P(q, R + 0.018, 0.01), 'metal'); K.quad(P(q, R + 0.018, 0.01), P(u, R + 0.018, 0.01), P(u, R, 0.003), P(q, R, 0.003), 'metal'); if (i % 2 === 0) K.quad([m, y, 0.0025], P(q, R, 0.0025), P(u, R, 0.0025), P(((i + 2) / n) * 2 * PI, R, 0.0025), '#4a5a58:glass'); } } }
  else if (F.look === 'studs') { K.box(0.05, 0.05, 0, w - 0.05, h - 0.06, 0.009, 'cloth:padding', 'n'); for (let y = 0.07; y < h - 0.07; y += 0.115) for (const x of [0.058, w - 0.058]) K.block(x, y, 0.0105, 0.013, 0.013, 0.003, 'brass', 'n'); for (let x = 0.12; x < w - 0.08; x += 0.115) for (const y of [0.052, h - 0.075]) K.block(x, y, 0.0105, 0.013, 0.013, 0.003, 'brass', 'n'); }
  else if (F.look === 'steel') { for (const y of [0.0 + 0.02, h * 0.5 - 0.04, h - 0.1]) K.box(0.01, y, 0, w - 0.01, y + 0.07, 0.007, 'door', 'n'); for (const x of [0.01, w - 0.06]) for (const [y0, y1] of [[0.09, h * 0.5 - 0.04], [h * 0.5 + 0.03, h - 0.1]]) K.box(x, y0, 0, x + 0.05, y1, 0.0066, 'door', 'n'); for (const y of [0.055, h * 0.5 - 0.005, h - 0.065]) for (let x = 0.05; x < w - 0.03; x += 0.14) K.block(x, y - 0.007, 0.0085, 0.014, 0.014, 0.004, 'metal', 'n'); }
  else if (F.look === 'ply') { K.box(0.03, 0.03, 0, w - 0.03, 0.26, 0.002, 'metal', 'n'); K.box(0.1, 1.02, 0, w - 0.24, 1.1, 0.0015, 'metal', 'n'); K.box(0.05, h - 0.5, 0, w - 0.05, h - 0.494, 0.0008, 'black', 'nwetb'); }
  else { const n = Math.max(3, Math.round(w / 0.14)); for (let i = 1; i < n; i++) K.box((i * w) / n - 0.004, 0.01, 0, (i * w) / n + 0.004, h - 0.01, 0.0008, 'black', 'nwetb'); for (const y of [0.22, h - 0.4]) K.box(0.02, y, 0, w - 0.02, y + 0.12, 0.011, 'door', 'n'); }
  // the handle, at the height of a hand
  const x = w - 0.075, y = 1.0, t = F.hue, on = F.look === 'studs' ? 0.009 : 0.002; if (w < 0.4) return; if (F.plate === 'long') { K.box(x - 0.022, y - 0.13, 0, x + 0.022, y + 0.09, 0.004, t, 'n'); K.block(x, y - 0.1, 0.0045, 0.006, 0.018, 0.001, 'black', 'n'); K.block(x, y - 0.088, 0.0045, 0.011, 0.011, 0.0012, 'black', 'n'); } else if (F.plate === 'rose') { K.bar('z', 0, 0.007, y, x, 0.026, t, 14); K.bar('z', 0, 0.004, y - 0.09, x, 0.015, t, 10); K.block(x, y - 0.099, 0.0045, 0.005, 0.016, 0.001, 'black', 'n'); } else { K.box(x - 0.04, y - 0.16, 0, x + 0.04, y + 0.2, on + 0.002, t, 'n'); }
  const from = K.M.p.length / 3; if (F.h === 'lever') { K.bar('z', 0.004, 0.038, y, x, 0.009, t, 8); K.tube([[x, y, 0.036], [x - 0.03, y + 0.002, 0.041], [x - 0.08, y - 0.004, 0.04], [x - 0.115, y - 0.001, 0.036]], 0.0085, t, 6); } else if (F.h === 'knob') { K.bar('z', 0.004, 0.026, y, x, 0.009, t, 8); for (const [r0, z0, r1, z1] of [[0.012, 0.024, 0.027, 0.032], [0.027, 0.032, 0.026, 0.045], [0.026, 0.045, 0.001, 0.051]]) for (let i = 0; i < 12; i++) { const q = (i / 12) * 2 * PI, u = ((i + 1) / 12) * 2 * PI, l = Math.hypot(r1 - r0, z1 - z0), n1 = (z1 - z0) / l, n2 = (r0 - r1) / l, P = (e, r, k) => [x + Math.cos(e) * r, y + Math.sin(e) * r, k], N = (e) => [Math.cos(e) * n1, Math.sin(e) * n1, n2]; K.quad(P(q, r0, z0), P(u, r0, z0), P(u, r1, z1), P(q, r1, z1), t, null, { n: [N(q), N(u), N(u), N(q)] }); } }
  if (F.h === 'lever' || F.h === 'knob') (K.M.grips ??= []).push([from, K.M.p.length / 3]); /* what turns when a hand is on it */ else { const H = F.h === 'bar' ? 0.17 : 0.09; K.tube([[x, y - H, on], [x, y - H, 0.04], [x, y - H + 0.02, 0.047], [x, y + H - 0.02, 0.047], [x, y + H, 0.04], [x, y + H, on]], 0.0085, t, 7); }
  if (numbered) K.bar('z', 0, 0.004, 1.44, m, 0.009, t, 9), K.block(m, 1.4375, 0.0045, 0.005, 0.005, 0.0008, 'black', 'n');
}
export function leafGeometry(w, h, side, plate, text, area, odd) { // hinge at x = 0, the leaf runs along +x; side = where its thickness goes in z; plate = the side the number is on
  const key = [w.toFixed(3), h.toFixed(3), side, plate, text, area, odd].join(); if (cache.has(key)) return cache.get(key); const M = new Mesher(), t = 0.045, z0 = side > 0 ? 0 : -t, z1 = z0 + t, F = LEAF[area] ?? LEAF.f1, K = new Kit(M);
  // the two faces are two groups, each lit like the room it looks into: first +z with the edges, then -z
  M.pal = palette({ area, id: area + '/door' }); let cut = 0; M.box(0, 0.006, z0, w, h - 0.004, z1, 'door', 'n'); for (const y of [0.22, h / 2 - 0.05, h - 0.32]) K.at({}).lathe(-0.001, side > 0 ? 0.0 : 0.0, [[0.0065, y], [0.0065, y + 0.1]], F.hue, { n: 7, cap: 'tb' }); K.at({}).box(w - 0.001, 0.9, (z0 + z1) / 2 - 0.011, w + 0.001, 1.08, (z0 + z1) / 2 + 0.011, F.hue, 'w');
  for (const s of [1, -1]) { if (s < 0) { if (text && plate > 0) label(M); cut = M.i.length; M.Z(z0, 0, w, 0.006, h - 0.004, -1, 'door'); } half(M, s, () => face(K.at({}), w, h, F, !!text && s === plate)); }
  if (text && plate < 0) label(M); function label(M) { const z = plate > 0 ? z1 + F.p : z0 - F.p, z2 = z + plate * 0.007, e = 0.006; M.box(w / 2 - 0.17 - e, 1.52 - e, Math.min(z - plate * F.p, z + plate * 0.004), w / 2 + 0.17 + e, 1.7 + e, Math.max(z - plate * F.p, z + plate * 0.004), 'trim', plate > 0 ? 'n' : 's'); M.box(w / 2 - 0.17, 1.52, Math.min(z, z2), w / 2 + 0.17, 1.7, Math.max(z, z2), 'plate', plate > 0 ? 'n' : 's'); M.text(text, [w / 2, 1.61, z2 + plate * 0.002], [plate, 0, 0], 0.15, 'plate' /* the letters are dark on white already */, odd ? 0.3 : 0); }
  // what is drawn for the front at z = 0, moved to the face on side s; for the back it is mirrored in z
  function half(M, s, f) { const a = M.p.length, j = M.i.length; f(); for (let v = a; v < M.p.length; v += 3) { M.p[v + 2] = s > 0 ? z1 + M.p[v + 2] : z0 - M.p[v + 2]; if (s < 0) M.n[v + 2] = -M.n[v + 2]; } if (s < 0) for (let k = j; k < M.i.length; k += 3) [M.i[k + 1], M.i[k + 2]] = [M.i[k + 2], M.i[k + 1]]; }
  const g = M.geometry(); g.addGroup(0, cut, 0); g.addGroup(cut, M.i.length - cut, 1); g.userData.shared = true; if (M.grips) g.userData.grip = { of: M.grips, x: w - 0.075, y: 1.0, turn: F.h === 'lever' ? 0.62 : 1.1 }; cache.set(key, g); return g;
}

export class Door {
  static heard = null; // (door, 'open' | 'shut' | 'rattle')
  constructor(L, S, open = 0) {
    this.L = L; this.id = L.id; this.group = new THREE.Group(); this.open = open; this.want = open; this.rattle = 0; this.leaves = []; this.go = new Weight(smooth(open)); this.at = open; this.grip = new Soft(0, 0.13); this.held = 0; this.latch = 0; this.stuck = 0; this.press = null; this.shut = !!L.shut; this.dead = !!L.welded || L.kind === 'dummy';
    const s = L.kind === 'dummy' || L.into === 'a' ? L.dir : -L.dir, along = L.along === 'x', two = L.hi - L.lo > 1.3, lo = L.lo + 0.05, hi = L.hi - 0.05, off = L.fixed + s * (L.kind === 'dummy' ? 0.085 : 0.095); this.s = s;
    const list = two ? [[lo, 1, (hi - lo) / 2], [hi, -1, (hi - lo) / 2]] : L.hinge === 'hi' ? [[hi, -1, hi - lo]] : [[lo, 1, hi - lo]];
    for (const [u, d, w] of list) {
      const yaw = (dx, dz) => Math.atan2(-dz, dx), y0 = along ? yaw(d, 0) : yaw(0, d), y1 = along ? yaw(0, s) : yaw(s, 0); let turn = y1 - y0; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      const nz = along ? Math.cos(y0) * s : Math.sin(y0) * s; // is the leaf's own +z on the side it opens to?
      const m = cast(new THREE.Mesh(leafGeometry(w - 0.004, L.leaf - 0.002, nz > 0 ? -1 : 1, nz * s * L.dir > 0 ? 1 : -1, L.n != null ? String(L.n) : '', L.A.area[0] === 'z' ? 'f0' : L.A.area, !!L.odd), [greyMaterial(), greyMaterial()])); const front = (nz > 0) === (s * L.dir > 0) ? 0 : 1; /* which of its faces looks into the first room */
      m.position.set(along ? u : off, L.Y0, along ? off : u); this.group.add(m);
      const tip = u + d * w, a = off, b = off + s * w, P = (u0, n0, u1, n1) => { const [p, q] = [Math.min(u0, u1), Math.max(u0, u1)], [k, l] = [Math.min(n0, n1), Math.max(n0, n1)]; return along ? S.box(p, L.Y0, k, q, L.Y0 + L.leaf, l) : S.box(k, L.Y0, p, l, L.Y0 + L.leaf, q); };
      this.leaves.push({ m, front, y0, turn, w, hx: along ? u : off, hz: along ? off : u, grip: m.geometry.userData.grip ?? null, turned: 0, closed: P(u, L.fixed - 0.05, tip, L.fixed + 0.05), swung: P(u, a, u + d * 0.045, b) });
    }
    this.top = L.Y0 + L.leaf; this.center = new THREE.Vector3(along ? L.at : L.fixed, L.Y0 + 1.1, along ? L.fixed : L.at); this.c0 = this.center.clone(); this.set();
  }
  // open runs from 0 to 1; how far the leaf has really turned is that, eased
  set() { this.L.closed = this.open === 0; /* then one only sees through above it (hotel.sight) */ const k = smooth(this.open) + this.go.knock, u = this.rattle > 0 ? 1 - this.rattle / 0.5 : 0, j = this.rattle > 0 ? Math.max(0, Math.sin(u * 4 * PI)) * 0.011 * (1.15 - u) : this.nudge ?? 0; for (const f of this.leaves) { f.m.rotation.y = f.y0 + f.turn * Math.max(0, k) + Math.sign(f.turn) * j; f.closed.enabled = this.open < 0.5; f.swung.enabled = this.open >= 0.98; if (f.grip && f.turned !== this.grip.x) this.twist(f, this.grip.x); } }
  // the handle: its corners are part of the leaf (so that a door is one thing to draw), and are turned about the spindle while a hand is on it
  twist(f, k) {
    f.turned = k; if (!f.m.parent) return; let g = f.m.geometry; if (!f.own || f.own.g !== g) { const P = g.attributes.position, N = g.attributes.normal; if (g.userData.shared) { const c = g.clone(); c.userData = {}; f.m.geometry = g = c; } g.setAttribute('position', P.clone()); g.setAttribute('normal', N.clone()); f.own = { g, p: P.array, n: N.array }; }
    const { of, x, y, turn } = f.grip, C = Math.cos(turn * k), S = Math.sin(turn * k), P = g.attributes.position, N = g.attributes.normal, p = f.own.p, n = f.own.n; for (const [a, b] of of) for (let v = a; v < b; v++) { const i = v * 3, dx = p[i] - x, dy = p[i + 1] - y; P.array[i] = x + dx * C - dy * S; P.array[i + 1] = y + dx * S + dy * C; N.array[i] = n[i] * C - n[i + 1] * S; N.array[i + 1] = n[i] * S + n[i + 1] * C; } P.needsUpdate = N.needsUpdate = true;
  }
  // a, b = the materials of the two rooms: each face is lit like the room it looks into; swung open, both look into the same one
  // Half open, the face that turns away from its own room goes over from the one light to the other little by little.
  light(a, b) {
    const into = this.L.kind === 'dummy' || this.L.into === 'a' ? a : b, k = smooth((this.open - 0.3) / 0.5), one = (own) => { if (own === into || k <= 0) return own; if (k >= 1) return into; if (!this.mix) { this.mixed = roomLight(); this.mix = litMaterial(this.mixed); } for (const n in this.mixed) { if (n[0] === 'g') { this.mixed[n].value = own.uniforms[n]?.value ?? this.mixed[n].value; continue; } const q = this.mixed[n].value, x = own.uniforms[n]?.value, y = into.uniforms[n]?.value; if (!x || !y) continue; if (Array.isArray(q)) q.forEach((v, i) => v.lerpVectors(x[i], y[i], k)); else q.lerpVectors(x, y, k); } return this.mix; };
    const A = one(a), B = one(b); for (const f of this.leaves) { f.m.material[f.front] = A; f.m.material[1 - f.front] = B; }
  }
  dispose() { this.mix?.dispose(); this.mix = null; }
  // its handle goes down and up again, slowly, and nobody is seen doing it
  turnHandle(sec = 1.6) { this.press = { t: 0, sec }; }
  use() { if (this.shut) { this.rattle = 0.5; Door.heard?.(this, 'rattle'); return 'shut'; } this.want = this.want > 0.5 ? 0 : 1; /* one that stands ajar is opened first */ return this.want ? 'open' : 'close'; }
  force(open) { if (this.dead) return; this.shut = open ? false : !!this.L.shut; this.want = open ? 1 : 0; }
  // Somebody stands where the leaf has to go: he takes a step back with it, as one does. false: he can't
  shove(p, G) {
    if (!p || !G?.world || Math.abs(p.y - this.L.Y0) > 1) return true; let free = true; for (const f of this.leaves) { const a = f.m.rotation.y, C = Math.cos(a), S = Math.sin(a), s = Math.sign(f.turn), x = p.x - this.center.x - f.hx + this.c0.x, z = p.z - this.center.z - f.hz + this.c0.z, along = x * C - z * S, off = (-x * S - z * C) * s, room = 0.34; if (along < 0.05 || along > f.w + 0.2 || off < -0.12 || off > room) continue;
      const d = Math.min(room - off, 0.05), was = [p.x, p.z]; p.x += -S * s * d; p.z += -C * s * d; G.world.resolve?.(p, 0.3, 1.6); if (off + ((p.x - was[0]) * -S + (p.z - was[1]) * -C) * s < 0.16) free = false; } return free;
  }
  // a leaf never closes on the player: it waits
  update(dt, p, G) {
    const R = this.grip; if (this.at !== this.open) { this.at = this.open; this.go.set(smooth(this.open)); } let down = 0; if (this.rattle > 0) { this.rattle = Math.max(0, this.rattle - dt); const u = 1 - this.rattle / 0.5; down = u < 0.72 ? (Math.sin(u * 4 * PI) > -0.35 ? 1 : 0.45) : 0; }
    if (this.press) { const q = this.press, u = (q.t += dt) / q.sec; if (u >= 1) this.press = null; down = u < 0.5 ? smooth(u / 0.5) : u < 0.72 ? 1 : 1 - smooth((u - 0.72) / 0.28); this.nudge = u > 0.44 && u < 0.76 ? 0.0035 * Math.sin((u - 0.44) / 0.32 * PI) : 0; }
    const W = this.go, goal = smooth(this.want), opens = goal > W.x, moving = this.open !== this.want; if (!moving && W.still && !this.rattle && !this.press && !down && R.x === 0) { if (this.loose) { this.loose = false; this.set(); } return; } this.loose = true; let on = true;
    if (moving) {
      if (!opens && p) { const c = this.center, a = this.L.along === 'x' ? Math.abs(p.x - c.x) : Math.abs(p.z - c.z), n = this.L.along === 'x' ? Math.abs(p.z - c.z) : Math.abs(p.x - c.x); if (a < 0.85 && n < 0.4 && Math.abs(p.y - this.L.Y0) < 1) on = false; }
      if (opens && W.x === 0) { if (!this.latch) Door.heard?.(this, 'open'); this.latch += dt; down = 1; if (this.latch < (this.slow ? DOORS.latch * 3 : DOORS.latch)) on = false; } else { this.latch = 0; if (opens && W.x < 0.12) down = 1; if (!opens && W.x < 0.1) down = 0.75; }
      if (opens && W.w > 0) { if (this.shove(p, G)) this.stuck = 0; else if ((this.stuck += dt) < 0.7) on = false; }
      if (on || W.w) { if (!opens && W.w >= 0) this.hard = !!(G?.player?.running || this.bang); const sec = this.slow ? HANDS.slowDoor : opens ? DOORS.swing : this.hard ? DOORS.slam : DOORS.close, there = W.to(goal, dt, sec, opens ? { land: 0.2, spring: 0.05, on } : { land: this.slow ? 0.25 : 0.7, spring: 0.012, on }); this.open = there ? this.want : unsmooth(W.x); if (there) { this.stuck = 0; if (!this.want) Door.heard?.(this, 'shut'); this.bang = false; } }
    } else W.to(goal, dt, 1);
    R.to(down, dt, this.slow || this.press ? 0.24 : 0.12); if (!down && R.x < 1e-3) R.set(0); this.at = this.open; this.set();
  }
}
