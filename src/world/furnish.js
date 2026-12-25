// The furniture of one room. Rooms, walls and doors stay in rooms.json, which is frozen; what stands in them is written in
// src/world/rooms/*.js and put up here, together with the devices that react and the second state a room has when the
// player comes back (C3.2).
import { decay, gone, unlit } from './decay.js';
import * as THREE from 'three';
import { Mesher, rng } from './mesher.js';
import { greyMaterial, glowMaterial, shineMaterial, stainMaterial, waterMaterial, cast } from './materials.js';
import { Kit, Frame } from './kit.js';
import { pool, floorSheet } from './reflect.js';
import { WET } from '../data/look.js';
import { skins } from './surfaces.js';
const shinyFloor = (R) => !/^(f11|out)\//.test(R.id) && (skins(R.area, R.id).floor[2] >= 0.3 || (WET.find(([re]) => re.test(R.id))?.[1] ?? 0) > 0.35);
import { H2, OPP, edgeOf, floorAt, EDGES } from './layout.js';
import { palette } from './palette.js';
import { THINGS } from './things.js';
import { KINDS, PAPERS, kindOf } from '../data/items.js';
import { Weight } from '../engine/motion.js';

const FACE = { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 };
// how a part moves (engine/motion.js): a switch snaps over, a drawer runs into its stop, a door swings out and falls shut
const SNAP = { land: 1.2 }, RUN = { land: 0.55, spring: 0.05 }, SWING = { land: 0.18, spring: 0.05 }, FALL = { land: 0.85, spring: 0.035 };

// no two pieces came out of the same tin of polish: each is a shade lighter, darker, warmer or colder than the next
const SAME = new Set(['mirror', 'steelWall', 'pane', 'runner', 'water', 'keys', 'monitors', 'box3', 'cinemaSeats', 'peeling paper']);
const hueOf = (p, name) => { const r = rng(`hue ${name} ${(p.x ?? 0).toFixed(2)} ${(p.z ?? 0).toFixed(2)}`), v = 0.84 + r() * 0.28, w = (r() - 0.5) * 0.11; return [v * (1 + w), v * (1 + w * 0.15), v * (1 - w)]; };
const SHUTS = new Set(['drawer', 'cupboard', 'cabinet', 'locker', 'wardrobe', 'suitcase', 'box', 'safe', 'fridge', 'grille']), BOOK = { book: ['open', {}] }, _v = new THREE.Vector3();
// something small that can be picked up, or a paper that can be read (id 'd:...'). It lies in the room or goes with a drawer.
export class Loose {
  constructor(room, id, f, parent = null, holder = null) {
    this.room = room; this.id = id; this.holder = holder; this.piece = room.piece ?? null; this.doc = id.startsWith('d:') ? id.slice(2) : null; const P = this.doc && PAPERS[this.doc], k = !this.doc && KINDS[kindOf(id)]; if (this.doc ? !P : !k?.thing) throw new Error(`${room.R.id}: nothing called ${id}`);
    const M = new Mesher(); M.pal = room.pal; M.hue = room.hue; if (!parent) { M.planes = room.M[0].planes; M.place = new Frame(f); } const K = new Kit(M); K.fine = true; if (P) (BOOK[P[1]] ? THINGS[BOOK[P[1]][0]](K, BOOK[P[1]][1]) : THINGS.paper(K, { p: P[1], w: P[2] ?? 0.16 })); else THINGS[k.thing](K, { ...(id === 'keys-seven' && { n: '713' }), ...(k.prints && { p: k.prints[id] }), ...k.opt });
    this.wide = this.doc ? Math.max(0.1, (P[2] ?? 0.16) * 0.55) : (k.wide ?? 0.1); const m = (this.m = cast(new THREE.Mesh(M.geometry(), room.mats.solid))); m.userData.own = true; m.position.set(f.x, f.y, f.z); m.rotation.y = f.yaw; m.name = id; (parent ?? room.group).add(m); this.parent = parent; room.loose.push(this); this.refresh();
  }
  get there() { return this.m.visible && (!this.holder || (this.holder.state === 1 && this.holder.t > 0.55)); }
  refresh() { const p = this.room.ctx.G?.me; this.m.visible = !p || p.lies(this.id); }
  // where it is now, in the space of its floor
  at() { _v.set(0, 0.015, 0); this.m.updateMatrix(); _v.applyMatrix4(this.m.matrix); if (this.parent) { this.parent.updateMatrix(); _v.applyMatrix4(this.parent.matrix); } return _v; }
  // what it lies in doesn't hide it from somebody who stands in front of that: the colliders are whole boxes, the shelves aren't
  within(e) { const p = this.piece, c = p?.cols; if (!c?.length || p.place.yaw == null) return null; const y = this.at().y; if (!c.some((b) => b.maxY > y + 0.05)) return c; return (e[0] - p.place.x) * Math.sin(p.place.yaw) + (e[2] - p.place.z) * Math.cos(p.place.yaw) > 0.1 ? c : null; }
  hit(e, d, reach) { const p = this.at(), x = p.x - e[0], y = p.y - e[1], z = p.z - e[2], t = x * d[0] + y * d[1] + z * d[2]; return t > 0.05 && t < reach && x * x + y * y + z * z - t * t < this.wide * this.wide ? t : null; }
}
// one thing that reacts to E: a lamp, a tap, a drawer. Its moving parts are small meshes of their own.
export class Device {
  constructor(room, f, o) {
    this.room = room; this.f = f; this.kind = o.kind; this.id = o.id; this.box = o.box; this.sound = o.sound ?? {}; this.light = o.light; this.push = o.push; this.box0 = o.box0; this.sec = o.sec ?? 0.35; this.then = o.then; this.tick = o.tick; this.doc = o.doc; this.shaft = o.shaft; this.first = o.on ? 1 : 0; this.state = this.first; this.t = this.state; this.go = new Weight(this.state); this.pace = this.state; this.clock = 0; this.parts = []; this.heard = new THREE.Vector3(...f.out((o.box[0] + o.box[3]) / 2, (o.box[1] + o.box[4]) / 2, (o.box[2] + o.box[5]) / 2));
    for (const p of o.parts ?? []) { const M = new Mesher(), K = new Kit(M), lie = []; M.planes = room.M[0].planes; { const at = p.at ?? [0, 0, 0], q = f.out(...at); M.place = new Frame({ x: q[0], y: q[1], z: q[2], yaw: f.yaw + (p.yaw ?? 0) }); } M.pal = room.pal; M.hue = room.hue; K.all = true; /* it moves, so its underside is seen: the inside of a lid */ K.loose = (id, fr) => lie.push([id, fr]); p.draw(K); const m = new THREE.Mesh(M.geometry(), p.glow ? glowMaterial() : p.shine ? shineMaterial() : room.mats.solid); m.userData.own = !p.glow && !p.shine; if (m.userData.own) cast(m); const at = p.at ?? [0, 0, 0]; m.position.set(...f.out(...at)); m.rotation.order = 'YXZ'; m.rotation.y = f.yaw + (p.yaw ?? 0); if (p.more) m.add(p.more()); this.parts.push({ m, p, at }); room.group.add(m); for (const [id, fr] of lie) new Loose(room, id, fr, m, SHUTS.has(this.kind) ? this : null); }
    this.pose();
  }
  pose() {
    const k = this.t === 1 ? 1 + Math.min(0.01, this.go.knock) : Math.max(0, this.t + this.go.knock); for (const { m, p, at } of this.parts) {
      if (p.show != null) m.visible = this.state === p.show && (!p.show || !p.pics || p.pics === (this.pic ?? 'main')); if (p.frame > 0 && !this.state) m.visible = false; if (p.slide) m.position.set(...this.f.out(at[0] + p.slide[0] * k, at[1] + p.slide[1] * k, at[2] + p.slide[2] * k)); if (p.turn) { const [axis, a] = p.turn; if (axis === 'y') m.rotation.y = this.f.yaw + (p.yaw ?? 0) + a * k; else m.rotation[axis] = a * k; } if (p.grow) m.scale[p.grow[0]] = p.grow[1] + (p.grow[2] - p.grow[1]) * k; }
  }
  set(v, now = false) { this.state = v && !this.noCurrent ? 1 : 0; if (now) { this.t = this.pace = this.state; this.go.set(this.state); } this.pose(); if (this.light) this.room.relight(); }
  use() { this.set(this.push ? 1 : !this.state); return this.state; }
  update(dt, time) {
    const G = this.go; if (this.t !== this.state || !G.still) { const turns = this.parts.some((q) => q.p.turn), quick = this.sec < 0.2; G.to(this.state, dt, quick ? this.sec : this.sec * 1.15, quick ? SNAP : !turns ? RUN : this.state ? SWING : FALL); this.t = Math.max(0, Math.min(1, G.x)); this.pose(); if (this.push && this.t === 1) this.state = 0; }
    // what turns needs time to run up and to run out: a fan, a record, the reels of a tape
    if (this.tick) { this.pace = this.state > this.pace ? Math.min(1, this.pace + dt / 1.1) : Math.max(this.state, this.pace - dt / 2.4); if (this.pace > 0) { this.clock += dt * this.pace * this.pace * (3 - 2 * this.pace); this.tick(this, this.clock, time); } }
  }
  // how far along the look this thing is hit, or null. e and d = eye and direction, in the world of the room's group
  // what it lies in doesn't hide it from somebody who stands in front of that: the colliders are whole boxes, the shelves aren't
  within(e) { const p = this.piece, c = p?.cols; if (!c?.length || p.place.yaw == null) return null; const y = this.at().y; if (!c.some((b) => b.maxY > y + 0.05)) return c; return (e[0] - p.place.x) * Math.sin(p.place.yaw) + (e[2] - p.place.z) * Math.cos(p.place.yaw) > 0.1 ? c : null; }
  hit(e, d, reach) { if (this.key && !this.room.flagged(this.key)) return null; const f = this.f, o = f.in(...e), q = [d[0] * f.c - d[2] * f.s, d[1], d[0] * f.s + d[2] * f.c]; const B = !this.state && this.box0 ? this.box0 : this.box; let a = 0, b = reach; for (let i = 0; i < 3; i++) { const lo = B[i] - 0.012, hi = B[i + 3] + 0.012; if (Math.abs(q[i]) < 1e-9) { if (o[i] < lo || o[i] > hi) return null; continue; } let u = (lo - o[i]) / q[i], v = (hi - o[i]) / q[i]; if (u > v) [u, v] = [v, u]; a = Math.max(a, u); b = Math.min(b, v); if (a > b) return null; } return a; }
}

const inside = (d, p) => { const [x, y, z] = d.f.in(p.x, p.y, p.z), B = d.box; return x > B[0] && x < B[3] && y > B[1] - 0.03 && y < B[4] && z < B[5] && z > (d.kind === 'box' || d.kind === 'suitcase' ? B[2] : B[2] - 0.62); };
const FRONT = new Set(['windowFrame', 'cornice', 'quoins', 'lit window', 'downpipe']); // on the outside of the hotel's front wall
export class Furnished {
  // R = the room, M = its mesher (walls are in it already), S = colliders, spec = its entry in rooms/*.js, saved = { left, d }
  constructor(R, M, S, spec, saved = null, ctx = {}, later = false) {
    this.R = R; this.S = S; this.spec = spec; this.ctx = ctx; this.pal = palette(R); this.mats = R.light?.mats ?? { solid: greyMaterial(), stain: stainMaterial(), water: waterMaterial() }; this.group = new THREE.Group(); this.group.name = 'things in ' + R.id; this.devices = []; this.level = spec.level ?? 'full'; this.rnd = rng('furniture ' + R.id); this.pieces = []; this.count = {}; this.mode = 0; this.turned = false; this.waters = []; this.sources = []; this.loose = []; this.asleep = []; this.standing = []; this.touches = [];
    this.M = [M, new Mesher(), new Mesher()]; this.mGlow = new Mesher(); this.mShine = new Mesher(); this.mStain = new Mesher(); for (const m of [...this.M, this.mGlow, this.mShine, this.mStain]) m.pal = this.pal; this.M[1].planes = this.M[2].planes = this.mGlow.planes = this.mStain.planes = M.planes; this.mShine.planes = M.planes; this.mStain.quiet = this.mShine.quiet = true; /* one list of faces for the room and all that stands in it (Mesher.above) */ this.cols = [[], [], []]; this.whens = [];
    const kit = (this.kit = (m, k) => new Kit(m, (x0, y0, z0, x1, y1, z1) => { const c = S.box(x0, y0, z0, x1, y1, z1, { view: y1 - y0 > 1.45, thing: true }); this.cols[k].push(c); this.piece?.cols.push(c); })); this.prints = new Set(); this.kits = this.M.map(kit); for (const [i, k] of this.kits.entries()) this.fit(k, i); this.thin = { glow: [this.mGlow], shine: [this.mShine], stain: [this.mStain] }; this.thinKits = { glow: [new Kit(this.mGlow)], shine: [new Kit(this.mShine)], stain: [new Kit(this.mStain)] }; this.thinOnly = [];
    const steps = this.fill(saved); if (later) this.steps = steps; else for (const s of steps) void s; // later: hotel.js puts it up piece by piece, so that the picture never stands still
  }
  *fill(saved) {
    const R = this.R, spec = this.spec; decay.now = gone(R); { const g = spec.f?.(this); /* a very full room (*f) is set up in several goes */ if (g?.next) while (!g.next().done) { yield 'big'; decay.now = gone(R); } } yield 'big'; decay.now = gone(R); spec.more?.(this); yield 'big'; decay.now = gone(R); this.hatches(); for (const l of this.loose) if (!l.parent) l.holder = this.devices.find((d) => SHUTS.has(d.kind) && inside(d, l.m.position)) ?? null; if (R.falseWindow && !this.hasWindow) this.view(); this.wear?.(); if (spec.switch !== false) this.mainSwitch(spec.lit !== false && !spec.dead && !unlit(R), spec.litThen); if (spec.dead) for (const d of this.devices) if (d.light) { d.noCurrent = true; d.then = 0; d.set(0, true); }
    yield 'big'; decay.now = gone(R); this.swings(); const add = (m, mat, own) => { if (m.empty) return null; const q = new THREE.Mesh(m.geometry(), mat); q.userData.own = own; if (own) cast(q); this.group.add(q); return q; }; this.only = [null, add(this.M[1], this.mats.solid, true), add(this.M[2], this.mats.solid, true)]; for (let i = 3; i < this.M.length; i++) this.only[i] = add(this.M[i], this.mats.solid, true); add(this.mGlow, glowMaterial(), false); add(this.mShine, shineMaterial(), false); const st = (this.stains = add(this.mStain, this.mats.stain, false)); if (st) st.renderOrder = 1; for (const [k, mat] of [['glow', glowMaterial()], ['shine', shineMaterial()], ['stain', this.mats.stain]]) this.thin[k].forEach((M, i) => { const m = i && add(M, mat, false); if (!m) return; if (k === 'stain') m.renderOrder = 1; (this.thinOnly[i] ??= []).push(m); }); for (const w of this.waters) { w.mesh = add(w.M, this.mats.water, false); w.mesh.renderOrder = 2; pool(w.mesh, w); delete w.M; if (R.light) { R.light.u.wet.value.x = w.y; R.light.u.wet.value.y = (w.x1 - w.x0) * (w.z1 - w.z0) > 4 ? 1 : 0; } }
    if (R.light && shinyFloor(R)) for (const c of R.cells) if (c.y2 == null) this.group.add(floorSheet(c)); /* it gives back the room (materials.js) */ this.puddles = this.mPuddle?.map((M) => { if (!M || M.empty) return null; const m = add(M, this.mats.water, false), [x0, z0, x1, z1] = M.at; m.name = 'puddles'; return pool(m, { x0, z0, x1, z1, y: M.y }); });
    if (saved?.left) this.second(); if (saved?.d) for (const d of this.devices) if (d.id in saved.d) d.set(saved.d[d.id], true); this.showOnly(); this.relight();
  }
  // for each corner of the room's mesh: 0 = the building, 1 = tall enough to be seen over a shut door, 2 = furniture, 3 = small (hotel.js draws no more than it needs)
  order(M) {
    const at = new Uint8Array(M.p.length / 3); for (const p of this.pieces) { if (!p.verts || p.verts[0] !== M || p.verts[2] <= p.verts[1]) continue; const [, a, b] = p.verts, q = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]; for (let i = a; i < b; i += 3) for (let k = 0; k < 3; k++) { const v = M.p[i + k]; if (v < q[k]) q[k] = v; if (v > q[k + 3]) q[k + 3] = v; }
      const c = p.place.cell ?? this.R.cells[0], tall = q[4] > floorAt(c, p.place.x, p.place.z) + 1.95; at.fill(FRONT.has(p.name) ? 4 : tall ? 1 : Math.max(q[3] - q[0], q[4] - q[1], q[5] - q[2]) < 0.34 ? 3 : 2, a / 3, b / 3); } for (const [a, b] of M.fine ?? []) at.fill(3, a / 3, b / 3); return at;
  }
  lowParts() { const y = this.R.cells[0].y + 1.3; return (this._low ??= [...this.devices.filter((d) => d.f.y + d.box[4] < y + 0.6 && d.kind !== 'curtains').flatMap((d) => d.parts.map((p) => p.m)), ...this.loose.filter((l) => !l.parent && l.m.position.y < y).map((l) => l.m)]); }
  // a piece that is pushed away takes its shadow with it
  // a cupboard door opens as far as there is room: not through the bedside table, not into the wall
  swings() {
    const R = this.R, v = new THREE.Vector3(); this.tight = []; for (const d of this.devices) for (const q of d.parts) {
      const t = q.p.turn; if (!t || t[0] !== 'y' || Math.abs(t[1]) < 0.5) continue; const g = q.m.geometry; g.computeBoundingBox(); const b = g.boundingBox, w = b.max.x - b.min.x, h = b.max.y - b.min.y; if (h < 0.2 || w < 0.15) continue; const cols = this.pieces.filter((p) => p !== d.piece && p !== d.piece?.on).flatMap((p) => p.cols), P = []; for (const x of [b.min.x, b.max.x]) for (let i = 1; i <= 6; i++) for (const y of [b.min.y + 0.02, (b.min.y + b.max.y) / 2, b.max.y - 0.02]) P.push([(x * i) / 6, y]);
      const yaw = d.f.yaw + (q.p.yaw ?? 0), hits = (a) => P.some(([x, y]) => { const s = Math.sin(yaw + a), c = Math.cos(yaw + a); v.set(q.m.position.x + x * c, q.m.position.y + y, q.m.position.z - x * s); return cols.some((k) => v.x > k.minX - 0.012 && v.x < k.maxX + 0.012 && v.y > k.minY && v.y < k.maxY && v.z > k.minZ - 0.012 && v.z < k.maxZ + 0.012) || !R.cells.some((k) => v.x > k.x0 + 0.02 && v.x < k.x1 - 0.02 && v.z > k.z0 + 0.02 && v.z < k.z1 - 0.02); });
      if (hits(0)) { this.tight.push([d, t[1], 0]); continue; } let a = 0; for (let k = 1; k <= 24; k++) { if (hits((t[1] * k) / 24)) break; a = k; } if (a < 24) { const full = t[1]; q.p = { ...q.p, turn: ['y', (full * a) / 24] }; this.tight.push([d, full, (full * a) / 24]); }
    }
    for (const [d] of this.tight) d.pose();
  }
  unshade(p) { const s = this.mStain.shadeAt?.get(p), q = this.stains?.geometry.attributes.position; if (!s || !q) return; this.mStain.shadeAt.delete(p); for (let v = s[0]; v < s[1]; v++) q.setY(v, -900); q.needsUpdate = true; }
  meshers() { return new Set([...this.M, ...Object.values(this.thin).flat(), ...(this.mPuddle ?? [])].filter(Boolean)); }
  get K() { return this.kits[this.mode]; }
  // what shines, the glass and what lies on the walls: each state of the room has its own, so a lamp comes and goes with the thing it belongs to
  kitOf(k) { const i = this.mode; return (this.thinKits[k][i] ??= new Kit((this.thin[k][i] = Object.assign(new Mesher(), { pal: this.pal })))); }
  get gk() { return this.kitOf('glow'); } get sk() { return this.kitOf('shine'); } get tk() { return this.kitOf('stain'); }
  get color() { return this.pal; }
  // ---------------- places ----------------
  cell(i = 0) { return this.R.cells[i]; }
  wall(e, u, i = 0, y = 0, d = 0) { const c = this.cell(i), g = edgeOf(c, e), f = g.fixed + g.dir * (H2 + d), [x, z] = g.along === 'x' ? [u, f] : [f, u]; return { x, z, y: floorAt(c, x, z) + y, yaw: FACE[e], wall: e, cell: c }; }
  n(u, i, y, d) { return this.wall('n', u, i, y, d); } s(u, i, y, d) { return this.wall('s', u, i, y, d); } w(u, i, y, d) { return this.wall('w', u, i, y, d); } e(u, i, y, d) { return this.wall('e', u, i, y, d); }
  // free in the room; yaw: 0 looks south, PI/2 east, PI north, -PI/2 west
  p(x, z, yaw = 0, y = 0) { const c = this.R.cells.find((k) => x >= k.x0 && x <= k.x1 && z >= k.z0 && z <= k.z1) ?? this.cell(0); return { x, z, y: floorAt(c, x, z) + y, yaw, cell: c }; }
  // A guest room seen from its door: u = metres from the wall on the entry's side (A) towards the bathroom's side (B),
  // v = metres from the near wall towards the window. So a room can be written down once, whichever way it is turned.
  get g() {
    if (this._g) return this._g; const [en, c = this.R.cells[0]] = this.R.cells, e = EDGES.find((k) => en.holes[k].some((h) => h.kind === 'door' && h.n != null)) ?? EDGES.find((k) => en.holes[k].some((h) => h.kind === 'door')), X = e === 'n' || e === 's', low = X ? en.x0 + en.x1 < c.x0 + c.x1 : en.z0 + en.z1 < c.z0 + c.z1, A = X ? (low ? 'w' : 'e') : low ? 'n' : 's', first = e === 'n' || e === 'w', H = H2;
    const U = (q, u) => (low ? (X ? q.x0 : q.z0) + H + u : (X ? q.x1 : q.z1) - H - u), V = (q, v) => (first ? (X ? q.z0 : q.x0) + H + v : (X ? q.z1 : q.x1) - H - v); return (this._g = { A, B: OPP[A], near: e, far: OPP[e], U, V, X, W: (X ? c.x1 - c.x0 : c.z1 - c.z0) - 0.2, D: (X ? c.z1 - c.z0 : c.x1 - c.x0) - 0.2, c, en });
  }
  A(v, y, d) { const g = this.g; return this.wall(g.A, g.V(g.c, v), g.c.i, y, d); } B(v, y, d) { const g = this.g; return this.wall(g.B, g.V(g.c, v), g.c.i, y, d); } far(u, y, d) { const g = this.g; return this.wall(g.far, g.U(g.c, u), g.c.i, y, d); } near(u, y, d) { const g = this.g; return this.wall(g.near, g.U(g.c, u), g.c.i, y, d); }
  hall(v, y, d) { const g = this.g; return this.wall(g.A, g.V(g.en, v), 0, y, d); } // the entry's own wall
  // free in the bedroom; dir = which wall its front looks at (A B near far), turn = a little off that
  at(u, v, dir = 'near', turn = 0, y = 0) { const g = this.g, a = g.U(g.c, u), b = g.V(g.c, v), face = FACE[{ A: g.B, B: g.A, near: g.far, far: g.near }[dir]]; return this.p(g.X ? a : b, g.X ? b : a, face + turn, y); }
  // something that is always heard from one place: a loudspeaker, a pipe
  // the ones who sleep on floor 0 breathe as one: one sound for each room
  source(key, p, vol = 0.2) { const q = p instanceof Frame ? p : new Frame(p); this.sources.push({ key, vol, heard: new THREE.Vector3(...q.out(0, 0, 0.1)) }); }
  // standing water over a rectangle, y = its surface in the world. It breathes a little; one can wade in it (hotel.water).
  water(x0, z0, x1, z1, y, c = '#4fa6a4') { const M = new Mesher(); M.pal = this.pal; const nx = Math.ceil((x1 - x0) / 2), nz = Math.ceil((z1 - z0) / 2); for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const a = x0 + ((x1 - x0) * i) / nx, b = x0 + ((x1 - x0) * (i + 1)) / nx, e = z0 + ((z1 - z0) * k) / nz, f = z0 + ((z1 - z0) * (k + 1)) / nz; M.quad([a, y, f], [b, y, f], [b, y, e], [a, y, e], c); } this.waters.push({ x0, z0, x1, z1, y, M }); }
  // a puddle on the floor, r x rz metres, with an edge of its own. All of a room's puddles lie in one plane and are one mirror
  puddle(p, { r = 0.8, rz = r * 0.7, c = '#1c2126' } = {}) { const M = (this.mPuddle ??= [null, null, null])[this.mode] ??= Object.assign(new Mesher(), { pal: this.pal, y: p.y + 0.0065, at: [9e3, 9e3, -9e3, -9e3] }), d = rng(`puddle ${p.x} ${p.z}`), n = 26, w = [0, 1, 2, 3].map(() => d() * 6.28), P = (i) => { const t = -((i % n) / n) * 2 * Math.PI, k = 0.78 + 0.13 * Math.sin(t * 2 + w[0]) + 0.08 * Math.sin(t * 3 + w[1]) + 0.045 * Math.sin(t * 7 + w[2]), a = Math.cos(t) * r * k, b = Math.sin(t) * rz * k, C = Math.cos(p.yaw), S = Math.sin(p.yaw); return [p.x + a * C + b * S, M.y, p.z - a * S + b * C]; }; for (let i = 0; i < n; i += 2) M.quad([p.x, M.y, p.z], P(i), P(i + 1), P(i + 2), c); const a = M.at, R = Math.max(r, rz); a[0] = Math.min(a[0], p.x - R); a[1] = Math.min(a[1], p.z - R); a[2] = Math.max(a[2], p.x + R); a[3] = Math.max(a[3], p.z + R); }
  // everything put up inside f is there only until the player has left (first), or only from then on (then)
  // when(key): there only while the director says so (systems/director.js): 'coat', or '!coat' for what stands there otherwise
  when(key, f) { let i = this.whens.indexOf(key, 3); if (i < 0) { i = this.M.length; this.M.push(Object.assign(new Mesher(), { pal: this.pal, planes: this.M[0].planes })); this.cols.push([]); this.whens[i] = key; this.kits.push(this.fit(this.kit(this.M[i], i), i)); } this.mode = i; f(); this.mode = 0; }
  // something that says a word when he looks at it closely; key: as in when()
  // event: what the story hears of it (story/story.js, v)
  // people who only stand and breathe (5.3a): [{ x, z, yaw, body, head, seed }]
  people(list) { for (const o of list) this.standing.push({ pose: 'bowed', y: floorAt(this.p(o.x, o.z).cell, o.x, o.z), ...o }); }
  touch(p, text, { wide = 0.1, up = 0.04, label = 'Потрогать', key = null, event = null } = {}) { this.touches.push({ x: p.x, y: p.y + up, z: p.z, text, wide, label, key, event }); }
  fit(k, i) { k.prints = this.prints; k.loose = (id, fr) => { if (i) throw new Error(`${this.R.id}: ${id} can't come or go with the room`); new Loose(this, id, fr); }; return k; }
  flagged(key) { const no = key[0] === '!'; return !!this.ctx.G?.me?.director?.flag(no ? key.slice(1) : key) !== no; }
  first(f) { this.mode = 1; f(); this.mode = 0; } after(f) { this.mode = 2; f(); this.mode = 0; }
  // ---------------- building ----------------
  build(name, place, o, draw) {
    const K = this.K; K.at(place); K.f.wall = place.wall; const outer = this.piece; if (!outer) this.hue = K.M.hue = SAME.has(name) ? null : hueOf(place, name); const piece = (this.piece = { name, place, o, cols: [], mode: this.mode, on: outer }); if (!outer) this.pieces.push(piece); this.count[name] = (this.count[name] ?? 0) + 1; const from = K.M.p.length; const back = draw(K, o, this, K.f); this.piece = outer; piece.verts = [K.M, from, K.M.p.length]; if (!outer) { this.hue = K.M.hue = null; piece.top = K.top; piece.mid = K.mid; }
    const f = K.f, top = K.top, mid = K.mid; return { f, top, dev: back, piece, on: (x = 0, z = 0, yaw = 0) => ({ ...f.rel(x, top, mid + z, yaw), top: true }), rel: (x, y, z, yaw) => f.rel(x, y, z, yaw), seat: (d = 0.32, x = 0, turn = 0) => f.rel(x, 0, (o.d ?? 0.6) + d, Math.PI + turn) };
  }
  dev(f, o) { if (o.light === 'lamp' && o.on !== 0 && unlit(this.R) > 1) o = { ...o, on: 0 }; if (this.R.area?.[0] === 'z' && /Run$/.test(o.sound?.loop ?? '')) o = { ...o, sound: { on: 'squeak', off: 'squeak' }, parts: o.parts.filter((p) => p.show == null) }; /* Floor Zero: the taps turn, nothing comes */ const key = this.mode > 2 && !o.parts?.length ? this.whens[this.mode] : null; if (this.mode && !key) throw new Error(`${this.R.id}: a device can't come or go with the room's state`); const k = o.kind, n = this.devices.filter((d) => d.kind === k).length; const d = new Device(this, f instanceof Frame ? f : new Frame(f), { ...o, id: o.id ?? (n ? k + (n + 1) : k) }); d.piece = this.piece; d.key = key; this.devices.push(d); return d; }
  // the flap of a dumb waiter or a linen shaft
  hatches() { for (const c of this.R.cells) for (const e of EDGES) for (const L of c.holes[e]) if (L.kind === 'hatch' && L.B) { const p = this.wall(e, (L.lo + L.hi) / 2, c.i), w = (L.hi - L.lo) / 2, y = L.Y0 - p.y; this.dev(p, { kind: 'hatch', shaft: L.B.room.id.split('/')[1], push: true, sec: 0.2, sound: { on: 'metalDoor' }, box: [-w, y, -0.16, w, y + L.Y1 - L.Y0, 0.05] }); } }
  // the ceiling lamps' switch, beside the door on the side of its handle
  mainSwitch(on, then) {
    let best = null; for (const c of this.R.cells) for (const e of EDGES) for (const L of c.holes[e]) { if (L.kind === 'hatch' || L.kind === 'window' || L.kind === 'dummy' || (best && best.L.kind === 'door' && L.kind !== 'door')) continue; const g = edgeOf(c, e), sides = L.kind === 'lift' ? [L.lo - 0.24] : L.hinge === 'hi' ? [L.lo - 0.2, L.hi + 0.2] : [L.hi + 0.2, L.lo - 0.2]; for (const u of sides) { if (u < g.lo + 0.2 || u > g.hi - 0.2 || c.holes[e].some((h) => u > h.lo - 0.12 && u < h.hi + 0.12)) continue; if (!best || (L.kind === 'door' && best.L.kind !== 'door')) best = { L, e, u, i: c.i }; } }
    if (!best) return; const p = this.wall(best.e, best.u, best.i, 1.16), f = new Frame(p); this.kits[0].at(f).box(-0.04, -0.06, 0, 0.04, 0.06, 0.008, 'plate', 'n'); this.dev(f, { kind: 'switch', box: [-0.05, -0.07, 0, 0.05, 0.07, 0.03], on, then, light: 'main', sec: 0.08, sound: { on: 'switch', off: 'switch' }, parts: [{ at: [0, 0, 0.008], turn: ['x', -0.5], draw: (K) => K.box(-0.012, -0.016, 0, 0.012, 0.016, 0.014, 'white', 'n') }] });
  }
  update(dt, time) { for (const d of this.devices) d.update(dt, time); for (const w of this.waters) w.mesh.position.y = Math.sin(time * 0.7) * 0.008 - (w.sunk ?? 0); if (this.sinking) this.drain(dt); }
  // the water goes down by itself, and with it whatever swims on it
  ebb(by, sec) { if (!this.waters.length || this.sunk === by) return; this.sunk = by; for (const w of this.waters) { w.y0 ??= w.y; w.goal = -by; w.sunk ??= 0; } this.sinking = sec > 0 ? -by / sec : 0; if (!this.sinking) { for (const w of this.waters) { w.sunk = w.goal; w.y = w.y0 - w.sunk; w.mesh.position.y = -w.sunk; } this.float(-by); } }
  drain(dt) { let on = false; for (const w of this.waters) { if (w.sunk < w.goal) { w.sunk = Math.min(w.goal, w.sunk + this.sinking * dt); w.y = w.y0 - w.sunk; on = true; } } this.float(this.waters[0].sunk); if (!on) this.sinking = 0; }
  float(d) { this.rafts ??= this.pieces.filter((p) => p.verts && p.verts[2] > p.verts[1] && p.mode === 0 && this.waters.some((w) => Math.abs(p.place.y - w.y0) < 0.06 && p.place.x > w.x0 && p.place.x < w.x1 && p.place.z > w.z0 && p.place.z < w.z1)); const H = this.ctx.G?.me?.hands; if (H) for (const p of this.rafts) { H.shift(this, p, 0, 0); p.free.position.y = -d; } }
  // which of its lamps are on, in one word: how well he can read here, and what the tests ask. The light itself is in light.js
  relight() {
    if (this.spec.level) return; const main = this.devices.filter((d) => d.light === 'main'), small = this.devices.some((d) => d.light === 'lamp' && d.state), v = this.spec.levels ? this.spec.levels[small ? 1 : 0] : main.length && !main.some((d) => d.state) ? (small ? 'lamps' : 'dark') : 'full'; if (v === this.level && this.lit) return; this.level = v; this.lit = true;
  }
  showOnly() { const k = this.turned ? 2 : 1; this.thinOnly.forEach((l, i) => { for (const m of l) m.visible = i < 3 ? i === k : this.flagged(this.whens[i]); }); for (const i of [1, 2]) { if (this.puddles?.[i]) this.puddles[i].visible = i === k; if (this.only[i]) this.only[i].visible = i === k; for (const c of this.cols[i]) c.enabled = i === k; } for (let i = 3; i < this.M.length; i++) { const on = this.flagged(this.whens[i]); if (this.only[i]) this.only[i].visible = on; for (const c of this.cols[i]) c.enabled = on; } }
  // what is different when he comes back
  second() { this.turned = true; for (const d of this.devices) if (d.then != null) d.set(d.then, true); this.showOnly(); this.relight(); }
  snapshot() { const d = {}; for (const q of this.devices) if (!q.push && q.state !== (this.turned && q.then != null ? +!!q.then : q.first)) d[q.id] = q.state; return { ...(this.turned && { left: 1 }), ...(Object.keys(d).length && { d }) }; }
}
