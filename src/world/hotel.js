// The hotel as the player meets it: loads the floor he is on and the ones he can reach from it, a few milliseconds per frame;
// draws only what can be seen through open ways; owns doors, lifts and Floor Zero. The building comes from data/rooms.json,
// what stands in it from world/rooms/*.js.
import { Mist } from './mist.js';
import { decay, stageOf, ageOf, ajar } from './decay.js';
import { glass, panes, seenThrough } from './vista.js';
import { mirrorMaterial, sheets } from './reflect.js';
import { Figure } from './figure.js';
import { speck as someone, everybody } from '../people/people.js';
import { heads, crowd } from '../people/crowd.js';
import * as THREE from 'three';
import data from '../data/rooms.json' with { type: 'json' };
import { fromData, floorAt } from './layout.js';
import { buildRoom, Solids } from './build.js';
import { Mesher, rng } from './mesher.js';
import { greyMaterial, glowMaterial, shineMaterial, stainMaterial, waterMaterial, air, cast, beam, bodies } from './materials.js';
import { RoomLight, NIGHT, lightLeaf, can } from './light.js';
import { floorLook, DIM } from '../data/look.js';
import { palette } from './palette.js';
import { Furnished } from './furnish.js';
import { specOf, suiteOf } from './rooms/index.js';
import { Door } from '../interaction/doors.js';
import { Lift } from './lifts.js';
import { FloorZero, pieceData } from './floorzero.js';
import { DOORS, LOAD } from '../data/tuning.js';
import { labData, LAB } from './lab.js';
import { under as beneath, mist } from './tunnel.js';

const GHOSTS = ['f3:100', 'f7:253']; // doors that aren't always there: 713 on floor 3 (2.5) and 714 (C1.4)
const RAIN = 1500, SPLASH = 260, _v = new THREE.Vector4(), _m = new THREE.Matrix4(), SKY = new THREE.Color(0x0a0f17), OFF = { x: 0, y: 0, z: 0 };
export { data };

// A long corridor is one mesh for everything that works with it, but it is drawn in stretches of 8 m, so what lies behind the
// player or round the corner costs nothing. The stretches share the corners of the whole; only the lists of triangles are theirs.
function stretches(m, at) {
  const g = m.geometry, I = g.index.array, P = g.attributes.position.array; g.computeBoundingBox(); const B = g.boundingBox; const long = Math.max(B.max.x - B.min.x, B.max.z - B.min.z), size = Math.max(8, long / 7); /* out of doors they are longer, or there would be hundreds */ if (I.length < 27000 || long < 14) { g.setIndex(new THREE.BufferAttribute(inOrder([...I], at, m), 1)); return; } const by = new Map();
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, k = Math.floor((P[a] + P[b] + P[c]) / 3 / size) * 1000 + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / size); let e = by.get(k); if (!e) by.set(k, (e = { i: [], box: new THREE.Box3() })); for (const v of [a, b, c]) { e.i.push(v / 3); e.box.expandByPoint(_p.set(P[v], P[v + 1], P[v + 2])); } }
  for (const e of by.values()) { const q = new THREE.BufferGeometry(); for (const n in g.attributes) q.setAttribute(n, g.attributes[n]); const c = cast(new THREE.Mesh(q, m.material)); q.setIndex(new THREE.BufferAttribute(inOrder(e.i, at, c), 1)); q.boundingBox = e.box; q.boundingSphere = e.box.getBoundingSphere(new THREE.Sphere()); c.name = 'stretch'; m.add(c); (m.userData.parts ??= []).push(c); } m.layers.disableAll();
}
// The triangles of a room in the order of how far they are seen: first the building and what is taller than a door's gap, then the
// furniture, last what fits into a hand. A room seen only through the gap over a shut door is drawn to the second mark (from some way
// off only the building), one far off to the third, and nothing has to be drawn twice. at = for each corner 0 to 3, and 4 for what faces out of the hotel's front, which no eye behind that front can see (Furnished.order)
function inOrder(I, at, m) { const ends = (m.userData.ends = [I.length, I.length, I.length, I.length, I.length]); if (!at) return new Uint32Array(I); const L = [[], [], [], [], []]; for (let i = 0; i < I.length; i += 3) L[at[I[i]]].push(I[i], I[i + 1], I[i + 2]); for (let k = 0, n = 0; k < 4; k++) ends[k] = n += L[k].length; return new Uint32Array(L.flat()); }
const inFrame = (b, o, M, F) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < 8; i++) { _v.set((i & 1 ? b.max.x : b.min.x) + o.x, (i & 2 ? b.max.y : b.min.y) + o.y, (i & 4 ? b.max.z : b.min.z) + o.z, 1).applyMatrix4(M); if (_v.w < 0.02) return true; const x = _v.x / _v.w, y = _v.y / _v.w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x0 < F[1] + 0.02 && x1 > F[0] - 0.02 && y0 < F[3] + 0.02 && y1 > F[2] - 0.02; };
const ROOM_FAR = 15, FAR = 8, FAR_IN = 11.5, gap = (b, e) => Math.hypot(Math.max(b.min.x - e.x, 0, e.x - b.max.x), Math.max(b.min.y - e.y, 0, e.y - b.max.y), Math.max(b.min.z - e.z, 0, e.z - b.max.z));
const _p = new THREE.Vector3();
export class Hotel {
  constructor(G) {
    this.G = G; this.layout = fromData(data); this.root = new THREE.Group(); this.root.name = 'hotel'; this.mat = greyMaterial(); this.built = new Map(); this.jobs = new Map(); this.opened = new Set(); this.allOpen = false; this.area = null; this.cell = null; this.riding = null; this.rooms = new Map(); /* what he did to each room: { been, left, d } */ this.zero = new FloorZero(data.zero); for (const id of GHOSTS) this.layout.links.get(id).ghost = true; this.redoing = null; this.creatures = []; /* what else lives here: { update(dt), dispose() } */
    this.lifts = Object.fromEntries(data.lifts.map((l) => [l.id, new Lift(l.id, { ...l, zeroY: data.zero.floor.y }, this.layout)])); for (const l of Object.values(this.lifts)) { this.root.add(l.group); G.world.use('lift ' + l.id, l.S); }
    this.near = new Map(); const pair = (a, b) => { if (!this.near.has(a)) this.near.set(a, new Set()); this.near.get(a).add(b); }; for (const L of this.layout.links.values()) if (L.B && L.B.area !== L.A.area) { pair(L.A.area, L.B.area); pair(L.B.area, L.A.area); }
    for (const k of ['A', 'B']) { const st = [...this.layout.rooms.values()].filter((r) => r.kind === 'stair' && r.id.endsWith('/' + k)); for (const a of st) for (const b of st) if (Math.abs(a.cells[0].y - b.cells[0].y - 6.5) < 0.01) { pair(a.area, b.area); pair(b.area, a.area); a.below = b; b.above = a; } }
    // one speck of every material, so that nothing has to be compiled in the middle of a walk
    const speck = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2], ['surf', 4], ['lamps', 4], ['sheet', 4]]) speck.setAttribute(k, new THREE.Float32BufferAttribute(new Array(3 * n).fill(0), n)); this.specks = new THREE.Group(); for (const m of [greyMaterial(), glowMaterial(), shineMaterial(), stainMaterial(), waterMaterial(), glass(), mirrorMaterial()]) { const q = new THREE.Mesh(speck, m); q.frustumCulled = false; cast(q); this.specks.add(q); } this.root.add(this.specks); if (can.bake) { this.figure = new Figure(); this.root.add(this.figure.group); someone().then((l) => this.specks.add(...l)).then(everybody).catch((e) => console.error(e)); this.mist = new Mist(); this.root.add(this.mist.mesh); }
    const drops = new THREE.BufferGeometry(); drops.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RAIN + SPLASH * 2) * 6), 3)); drops.setAttribute('color', new THREE.BufferAttribute(new Float32Array((RAIN + SPLASH * 2) * 6), 3)); /* each drop is brighter at its foot */ this.rain = new THREE.LineSegments(drops, new THREE.LineBasicMaterial({ color: 0x9fb0c4, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.rain.frustumCulled = false; this.rain.name = 'rain'; this.fallen = 0; this.root.add(this.rain);
    G.scene.background = new THREE.Color(0); /* behind the walls: single pixels between large faces must not sparkle, so it is as dark as the air */ G.player.camera.far = 260; G.player.camera.updateProjectionMatrix();
  }

  // ---------------- loading ----------------
  ready(area) { return area === 'f0' ? this.zero.pieces.length > 0 && this.built.has('f0') && this.zero.pieces.every((p) => this.built.has(p.area)) : this.built.has(area); }
  need(area) { if (this.ready(area)) return; if (area === 'f0' && !this.zero.pieces.length) this.startZero(); for (const a of area === 'f0' ? ['f0', ...this.zero.pieces.map((p) => p.area)] : [area]) if (!this.built.has(a) && !this.jobs.has(a)) this.jobs.set(a, this.make(a)); }
  now(area) { this.need(area); for (const a of area === 'f0' ? ['f0', ...this.zero.pieces.map((p) => p.area)] : [area]) this.finish(a); }
  finish(a) { const j = this.jobs.get(a); if (j) { while (!j.next().done); this.jobs.delete(a); } }
  *make(area) {
    decay.stage = this.G.me?.free ? 0 : area === 'f1' && this.G.me?.facts?.has('zero') ? 4 : stageOf(this.G.me?.facts ?? new Set()); air.age.value = ageOf(Math.min(3, decay.force ?? decay.stage)); const A = this.layout.areas.get(area), g = new THREE.Group(), S = new Solids(), doors = [], landings = []; g.name = area;
    for (const R of A.rooms) yield* this.raise(R, g, S);
    for (const R of A.rooms) for (const c of R.cells) for (const L of c.ways) if (L.A === c && (L.kind === 'door' || L.kind === 'dummy')) { const d = new Door(L, S, this.opened.has(L.id) || ajar(L) ? 1 : 0); if (this.allOpen) d.force(true); doors.push(d); g.add(d.group); if (can.bake) this.lightDoor(d); }
    for (const L of A.links) if (L.kind === 'lift') { const l = this.lifts[L.lift], s = l.stops.find((q) => q.area === area || (q.area === 'f0' && area[0] === 'z')); if (area[0] === 'z') s.L = L; const p = l.landing(s.area, S); if (can.bake) l.lightLanding(p); landings.push({ l, p, area: s.area }); g.add(p.g); }
    this.built.set(area, { g, S, doors, landings, A }); this.root.add(g); this.G.world.use(area, S); this.ghosts(); this.G.me?.director?.arrived(area);
  }
  // one room: walls, what stands in it, its light
  *raise(R, g, S) {
    { const M = new Mesher(), spec = this.G.me?.director?.spec(R) ?? specOf(R); M.pal = palette(R); M.planes = new Map(); R.things = null; R.ghosts = null; const from = S.cols.length, was = [from, S.floors.length, S.ramps.length]; R.light = can.bake ? new RoomLight(R) : null; buildRoom(R, M, S); yield 'walls'; const walls = S.cols.slice(from); yield 'big'; if (!M.empty) { if (spec) { const T = new Furnished(R, M, S, spec, this.rooms.get(R.id), this, true); for (const s of T.steps) yield s ?? 'things'; T.steps = null; R.things = T; yield 'big'; } const m = cast(new THREE.Mesh(M.geometry(), R.light?.mats.solid ?? this.mat)); yield 'shape'; m.name = R.id; m.matrixAutoUpdate = true; m.userData.R = R; R.mesh = m; yield 'big'; stretches(m, R.things?.order(M)); yield 'order'; if (R.things) { for (const q of R.ghosts?.values() ?? []) for (const k of ['open', 'shut']) { const w = cast(new THREE.Mesh(q[k].geometry(), m.material)); w.userData.own = w.userData.building = true; w.name = 'wall ' + k; q[k + 'Mesh'] = w; R.things.group.add(w); } m.add(R.things.group); this.G.me?.dress(R.things); } g.add(m); if (R.light) { yield 'big'; R.light.gather(M, R.things); yield* R.light.bake(m, M, R.things, walls); this.sleepers(R); } if (R.things) { for (const q of R.things.meshers()) { q.slim(); if (q.p.length > 30000) yield 'slim'; } R.things.thinKits = R.things.kits = null; } else M.slim(); } R.own = ['cols', 'floors', 'ramps'].map((k, i) => S[k].slice(was[i])); yield; }
  }
  // a room nobody can see is put up anew, a few milliseconds at a time; then() when it stands
  redo(R, then) { const b = this.built.get(R.area); if (!b || this.redoing || this.seen?.has(R) || this.cell?.room === R) return false; this.redoing = this.again(R, b, then); this.redoing.area = R.area; return true; }
  *again(R, b, then) {
    const [cols, floors, ramps] = R.own.map((l) => new Set(l)); this.clear(R); for (const [k, s] of [['cols', cols], ['floors', floors], ['ramps', ramps]]) b.S[k] = b.S[k].filter((c) => !s.has(c)); yield* this.raise(R, b.g, b.S); if (R.mesh) R.mesh.visible = false; for (const d of b.doors) if (can.bake && (d.L.A.room === R || d.L.B?.room === R)) this.lightDoor(d); for (const { l, p } of b.landings) if (can.bake && p.s.L.A.room === R) l.lightLanding(p); this.G.world.join(); then?.();
  }
  clear(R) { if (!R.mesh) return; const g = R.mesh.parent; R.mesh.traverse((o) => { panes.delete(o); sheets.delete(o); if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); g?.remove(R.mesh); this.G.audio.quiet?.(R.id); R.light?.dispose(); R.light = null; R.mesh = null; R.things = null; }
  // doors that are there or aren't: the wall behind them is changed with them
  ghosts() { for (const id of GHOSTS) { const L = this.layout.links.get(id); L.gone = !!this.G.me?.director?.gone(id); const q = L.A.room.ghosts?.get(id); if (!q) continue; for (const [k, on] of [['open', !L.gone], ['shut', L.gone]]) { if (q[k + 'Mesh']) q[k + 'Mesh'].visible = on; for (const c of q[k + 'Cols']) c.enabled = on; } } }
  // who lies in the beds: their heads come as soon as the models are there (crowd.js)
  sleepers(R) { const T = R.things, L = R.light; if (T?.asleep.length) heads(T.asleep, L).then((l) => { if (R.light === L) T.group.add(...l); }).catch((e) => console.error(e)); if (T?.standing.length) crowd(T.standing, L).then((m) => { if (R.light === L) { m.name = 'standing'; T.group.add(m); } }).catch((e) => console.error(e)); }
  // a door is lit from both sides, and lets the light of one room into the other
  lightDoor(d) { const L = d.L, a = L.A.room, b = L.B?.room, X = L.along === 'x', y = L.Y0 + 1.15; for (const f of d.leaves) lightLeaf(f.m, f.m.geometry.groups[1].start, f.front ? b : a, f.front ? a : b); for (const [r, o, s] of [[a, b, L.dir], [b, a, -L.dir]]) if (r?.light && o) (r.light.doors = r.light.doors.filter((q) => q[0] !== d)).push([d, o, X ? L.at : L.fixed + s * 0.25, y, X ? L.fixed + s * 0.25 : L.at, s]); }
  unload(area) {
    this.jobs.delete(area); const b = this.built.get(area); if (!b) return; this.keepDoors(b); this.keepRooms(b, true); this.root.remove(b.g); if (this.redoing?.area === area) this.redoing = null; for (const R of b.A.rooms) this.clear(R); b.g.traverse((o) => { panes.delete(o); sheets.delete(o); if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); /* the doors: each has its light in its own shape */ for (const d of b.doors) d.dispose(); for (const { l, area: a } of b.landings) l.forget(a); this.G.world.drop(area); this.built.delete(area);
  }
  keepDoors(b) { for (const d of b.doors) if (d.want && !this.allOpen) this.opened.add(d.id); else this.opened.delete(d.id); }

  // what the player did in the rooms of one floor. A floor that is left behind is a floor nobody watches: its rooms change
  keepRooms(b, gone) { for (const R of b.A.rooms) { const T = R.things; if (!T) continue; if (gone && !this.still && !T.turned && (this.rooms.get(suiteOf(R.id))?.been ?? 0) >= LOAD.been && !this.inside(R)) T.second(); const s = T.snapshot(), o = this.rooms.get(R.id); if (Object.keys(s).length || o) this.rooms.set(R.id, { ...(o?.been && { been: o.been }), ...s }); } }
  inside(R) { return this.cell && suiteOf(this.cell.room.id) === suiteOf(R.id); }
  // rooms he has been in change once he is out of them and can't see them any more (C3.2, point 4)
  live(dt, time) {
    const here = this.cell && suiteOf(this.cell.room.id); if (here) { let o = this.rooms.get(here); if (!o) this.rooms.set(here, (o = {})); o.been = Math.min(LOAD.been + 1, (o.been ?? 0) + dt); }
    for (const b of this.built.values()) { let suites = null; /* `still`: a test that follows a planned way needs every chair where it was planned */ for (const R of b.A.rooms) { const T = R.things; if (!T) continue; if (this.seen?.has(R)) T.update(dt, time); if (T.turned || this.still) continue; const s = suiteOf(R.id); if (s === here || (this.rooms.get(s)?.been ?? 0) < LOAD.been) continue; suites ??= new Set(); suites.add(s); } if (suites) for (const s of suites) { const all = b.A.rooms.filter((R) => R.things && suiteOf(R.id) === s); if (!all.some((R) => this.seen?.has(R))) for (const R of all) if (!R.things.turned) { R.things.second(); this.G.audio.changed?.(R); } } }
  }

  // ---------------- Floor Zero ----------------
  chance() { return (this._r ??= rng('zero' + this.G.state.seed)); }
  addPiece(p) { const d = pieceData(data.zero, p); this.layout.add(p.area, data.zero.floor.y, d.rooms, d.links); this.layout.connect(p.area); }
  join() { // neighbours know each other
    const P = this.zero.pieces, end = (p, e) => this.layout.links.get(`${p.area}:${e}`); P.forEach((p, i) => { const s = end(p, 's'), n = end(p, 'n'), b = P[i + 1] && end(P[i + 1], 'n'), a = P[i - 1] && end(P[i - 1], 's'); s.B = b ? b.A : null; if (n) n.B = a ? a.A : null; });
  }
  startZero(deep) { this._r = null; this.addPiece(deep ? this.zero.deep(this.chance(), deep) : this.zero.start(this.chance())); this.shiftZero(this.zero.pieces[0].area, true); }
  shiftZero(area, later) {
    const r = this.zero.around(area, this.chance()); if (!r) return; for (const p of r.drop) { this.unload(p.area); for (const k of [...this.rooms.keys()]) if (k.startsWith(p.area + '/')) this.rooms.delete(k); this.layout.remove(p.area); this.opened.forEach((id) => id.startsWith(p.area + ':') && this.opened.delete(id)); }
    if (r.move) this.moveZero(...r.move, r.add.map((p) => p.area)); for (const p of r.add) this.addPiece(p); this.join(); if (!later) for (const p of r.add) { this.jobs.set(p.area, this.make(p.area)); this.finish(p.area); }
  }
  // the corridor, and he in it, are moved together to where the lift is. Nobody can see that.
  moveZero(dx, dz, skip) {
    for (const p of this.zero.pieces) { if (skip.includes(p.area)) continue; const b = this.built.get(p.area), A = this.layout.areas.get(p.area); if (!A) continue;
      for (const c of A.cells) { c.x0 += dx; c.x1 += dx; c.z0 += dz; c.z1 += dz; } for (const l of A.links) { const [u, n] = l.along === 'x' ? [dx, dz] : [dz, dx]; l.lo += u; l.hi += u; l.at += u; l.fixed += n; }
      if (b) { b.g.position.x += dx; b.g.position.z += dz; for (const k of ['cols', 'floors', 'ramps']) for (const c of b.S[k]) { c.minX += dx; c.maxX += dx; c.minZ += dz; c.maxZ += dz; } for (const d of b.doors) { d.center.x += dx; d.center.z += dz; } } }
    const P = this.G.player; P.pos.x += dx; P.pos.z += dz; P.camera.position.x += dx; P.camera.position.z += dz; this.G.me?.story?.cast.shift(dx, dz); this.moved = (this.moved ?? 0) + 1;
  }
  leaveZero() { for (const p of this.zero.pieces) { this.unload(p.area); for (const k of [...this.rooms.keys()]) if (k.startsWith(p.area + '/')) this.rooms.delete(k); this.layout.remove(p.area); } this.zero.reset(); this.lifts.O.stops.find((s) => s.area === 'f0').L = undefined; }

  where() { const c = this.cell, zero = this.area?.[0] === 'z' || this.area === 'f0', f = data.floors.find((q) => q.area === (zero ? 'f0' : this.area)); return `этаж ${f?.n ?? '-'}   ${c ? c.room.id + '  ' + c.room.name : '-'}   rooms drawn ${this.seen?.size ?? 0}`; }

  // the test rooms of the creatures (phase 6C): built only for ?scene=guest, listener, mother
  addLab() { const d = labData(); this.layout.add('flab', LAB.y, d.rooms, d.links); this.layout.connect('flab'); }

  // ---------------- every frame ----------------
  // how deep the water is where he stands
  water(p) { const w = this.cell?.room.things?.waters.find((q) => p.x > q.x0 && p.x < q.x1 && p.z > q.z0 && p.z < q.z1); return w ? Math.max(0, w.y - p.y) : 0; }
  locate() { const p = this.G.player.pos; return this.layout.cellAt(p.x, p.y + 0.1, p.z, this.built.keys()); }
  update(dt) {
    this.fallen += dt * 9;
    const P = this.G.player; this.riding = null; for (const l of Object.values(this.lifts)) l.update(dt, this.G, this); if (this.slide) this.riding = this.slide; /* in a shaft (systems/chute.js) */ for (const b of this.built.values()) for (const d of b.doors) d.update(dt, P.pos, this.G);
    let want; if (this.riding) { want = new Set([this.riding.target.area]); if (this.riding.v > 0.5 || !this.area) this.area = null; else want.add(this.area); this.cell = null; if (this.zero.pieces.length && this.riding.target.area !== 'f0' && !this.area) this.leaveZero(); }
    else { const c = this.locate(); if (c) { this.cell = c; if (c.area !== this.area) { this.area = c.area; air.age.value = c.area === 'f1' && this.G.me?.facts?.has('zero') ? 0 : ageOf(Math.min(3, decay.force ?? (this.G.me?.free ? 0 : stageOf(this.G.me?.facts ?? new Set())))); } } if (!this.area) return; const zero = this.area === 'f0' || this.area[0] === 'z'; if (zero) { if (this.area[0] === 'z' && this.area !== this.zeroAt) { this.zeroAt = this.area; this.shiftZero(this.area); } want = new Set(['f0', ...this.zero.pieces.map((p) => p.area)]); } else { want = new Set([this.area, ...(this.near.get(this.area) ?? [])]); if (this.zero.pieces.length && !Object.values(this.lifts).some((l) => l.state !== 'idle')) this.leaveZero(); } }
    if (this.riding && this.zero.pieces.length) for (const p of this.zero.pieces) want.add(p.area), want.add('f0');
    for (const l of Object.values(this.lifts)) if (l.state === 'closing' && l.target && l.holds(P.pos)) want.add(l.target.area); /* begun before the doors are shut */
    for (const l of Object.values(this.lifts)) if (l.state === 'idle' && l.open > 0 && this.near.get(this.area)?.has(l.at.area)) want.add(l.at.area);
    this.live(dt, this.G.time ?? 0); for (const c of this.creatures) c.update(dt);
    for (const a of [...this.built.keys(), ...this.jobs.keys()]) if (!want.has(a)) this.unload(a); for (const a of want) this.need(a);
    const t = performance.now(), shut = this.riding && this.riding !== this.slide && this.riding.open === 0, ms = shut ? (this.riding.state === 'settle' ? LOAD.wait : LOAD.shut) : LOAD.ms * Math.max(1, Math.min(2.5, dt * 60)); /* in a shut cabin there is little to draw, so the floor he is going to gets the time */ out: for (const [a, j] of this.jobs) { while (performance.now() - t < ms) { const s = j.next(); if (s.done) { this.jobs.delete(a); break; } if (s.value === 'big' && performance.now() - t > 3) break out; /* a big step begins in a picture of its own */ } if (performance.now() - t >= ms) break; }
    if (this.redoing && !this.jobs.size) while (performance.now() - t < LOAD.ms) if (!this.redoing || this.redoing.next().done) { this.redoing = null; break; }
  }

  // ---------------- what can be seen ----------------
  // From the room the camera is in, through every opening, with the view cut down to that opening each time.
  // rings in the water round his legs, stronger the faster he wades
  wake(dt) { const P = this.G.player, w = air.wade.value, v = P.wet > 0.02 ? Math.min(1, 0.12 + Math.hypot(P.vel.x, P.vel.z) * 0.7) : 0; w.z += (v - w.z) * Math.min(1, dt * (v > w.z ? 5 : 1.2)); w.x = P.pos.x; w.y = P.pos.z; w.w = this.area === 'out' ? 1 : 0; air.time.value = this.G.time ?? 0; }
  // rain: the same drops for ever, in a box that goes with him; none under the porch or behind the front wall
  pour(e, open) {
    const g = this.rain.geometry, p = g.attributes.position, c = g.attributes.color; if (this.dry) open = false; /* the drive brings its own rain */ g.setDrawRange(0, open ? (RAIN + SPLASH * 2) * 2 : 0); if (!open) return; const wrap = (v, n) => ((v % n) + n) % n, tone = (i, a, b) => { c.setXYZ(i, a, a, a); c.setXYZ(i + 1, b, b, b); }, under = (x, z, y) => z < 21.3 || beneath(x, z) || (x > 9.9 && x < 18.1 && z < 24.1 && y < 3.8);
    for (let i = 0; i < RAIN; i++) { const x = e.x + wrap(i * 7.31 - e.x, 22) - 11, z = e.z + wrap(i * 11.93 - e.z, 22) - 11, y = e.y + wrap(i * 3.77 - this.fallen * (1.1 + (i % 7) * 0.05) - e.y, 9) - 2.5, dry = y < 0 || under(x, z, y), d = Math.hypot(x - e.x, z - e.z), k = Math.min(1, Math.max(0, (d - 0.5) / 2)) * (0.05 + 0.1 * Math.max(0, 1 - d / 13)); p.setXYZ(i * 2, x, dry ? -9 : y, z); p.setXYZ(i * 2 + 1, x + 0.025, dry ? -9 : y + 0.3 + (i % 5) * 0.05, z + 0.01); tone(i * 2, k, k * 0.25); }
    // where drops hit the ground: two short strokes that spring up and are gone
    const f = this.G.player.pos.y; for (let i = 0; i < SPLASH; i++) { const t = this.fallen * 0.42 + i * 0.618, n = Math.floor(t), s = t - n, r = (k) => { const v = Math.sin((n * 131 + i) * k) * 43758.5; return v - Math.floor(v); }, x = e.x + r(1.37) * 14 - 7, z = e.z + r(2.71) * 14 - 7, dry = under(x, z, 1), up = s * 0.055, k = dry ? 0 : (1 - s) * 0.12; for (const [j, q] of [[0, -1], [1, 1]]) { const v = (RAIN + i * 2 + j) * 2; p.setXYZ(v, x + q * s * 0.02, f + 0.006 + up * 0.4, z); p.setXYZ(v + 1, x + q * (0.008 + s * 0.045), f + 0.012 + up, z); tone(v, k, k * 0.5); } } p.needsUpdate = c.needsUpdate = true;
  }
  // who may stand in the light that comes through a door: somebody the hotel sends, a creature, and he himself
  shadows(e) { const P = this.G.player, X = this.G.me?.director, b = bodies.value, l = []; if (NIGHT.ghost) l.push(NIGHT.ghost); const F = X?.mind?.flesh, o = X?.mind?.out?.p; if (F?.shown && o && o.y < P.pos.y + 2.3 && Math.abs(o.y - e.y) < 3) l.push({ x: o.x, z: o.z, r: 0.27, h: 2.45 }); const m = X?.others?.maid; if (m?.shown) l.push({ x: m.pos.x, z: m.pos.z, r: 0.22, h: 1.6 }); l.push({ x: P.pos.x, z: P.pos.z, r: 0.24, h: (P.eyePos?.y ?? P.pos.y + 1.66) - P.pos.y + 0.1 }); for (let i = 0; i < 2; i++) { const q = l[i]; if (q) b[i].set(q.x, q.z, q.r, q.h); else b[i].z = 0; } }
  // the light of every room in sight, and the air: as bright as the room he stands in
  shine(e, at, outside, dt) {
    NIGHT.room = at?.room ?? null; NIGHT.torch += ((beam.value.z > 0 ? 1 : 0) - NIGHT.torch) * Math.min(1, dt * 14); const t = this.G.time ?? 0, near = at?.room.light?.doors ?? [], now = [...new Set([...this.seen, ...(this.mirrored ?? []), ...near.filter((q) => q[1].light && (!q[1].light.set || !at.room.corridor)).map((q) => q[1])])].filter((R) => R.light && R.mesh); this.shadows(e); for (const R of now) { const g = this.built.get(R.area)?.g; R.light.tick(dt, t, e, g ? g.position : OFF); } const R = at?.room, l = R?.light, L = floorLook(R?.area ?? this.area ?? 'f1'), k = l ? (R.area === 'out' ? Math.min(1, 0.22 + l.glow * 1.05) : Math.min(1, l.glow * 1.6)) : 0.6, f = (this.haze ??= { c: [...L.fog], n: [L.from, L.thick] }), q = Math.min(1, dt * 3); for (let i = 0; i < 3; i++) f.c[i] += (L.fog[i] * k * DIM.fog - f.c[i]) * q; f.n[0] += (L.from - f.n[0]) * q; f.n[1] += (L.thick - f.n[1]) * q; air.fogC.value.fromArray(f.c); air.fogN.value.fromArray(f.n); seenThrough.room.value.fromArray(f.c);
    (this.G.scene.background ??= new THREE.Color()).setRGB(f.c[0] * 0.6, f.c[1] * 0.6, f.c[2] * 0.6); if (outside) this.G.scene.background.lerp(SKY, 1); if (this.mist?.mesh.visible) this.mist.walls(this.seen, this.built, outside); if (this.mist) this.mist.update(dt, R?.id, e, at ? floorAt(at, e.x, e.z) + (this.built.get(at.area)?.g.position.y ?? 0) : this.G.player.pos.y, f.c); if (R || this.area) this.G.renderer?.setFloor?.(R?.area ?? this.area, dt);
  }
  // every room that is in sight of the eye e through the part r of its picture, from the cell `start` on; _m = what the eye sees
  sight(e, start, r0) {
    const seen = new Set(), full = (seen.full = new Set()), frames = (this.frames = seen.frames = new Map()) /* in which part of the picture each room is */; let left = 4000;
    const window = (L, r, whole = false) => { const near = Math.abs((L.along === 'x' ? e.z : e.x) - L.fixed) < 0.35; if (near) return r; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const u of [L.lo, L.hi]) for (const y of [L.closed && !whole ? L.Y0 + L.leaf : L.Y0, L.Y1]) for (const n of [L.fixed - 0.12, L.fixed + 0.12]) { /* as deep as its frame */ _v.set(L.along === 'x' ? u : n, y, L.along === 'x' ? n : u, 1).applyMatrix4(_m); if (_v.w < 0.02) return r; const a = _v.x / _v.w, b = _v.y / _v.w; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } const q = [Math.max(r[0], x0 - 0.01), Math.min(r[1], x1 + 0.01), Math.max(r[2], y0 - 0.01), Math.min(r[3], y1 + 0.01)]; return q[0] < q[1] && q[2] < q[3] ? q : null; };
    seen.eye = e; seen.m = _m.clone(); const visit = (c, r, path, up = false) => {
      seen.add(c.room); if (!up) full.add(c.room); const w = frames.get(c.room); if (w) { w[0] = Math.min(w[0], r[0]); w[1] = Math.max(w[1], r[1]); w[2] = Math.min(w[2], r[2]); w[3] = Math.max(w[3], r[3]); } else frames.set(c.room, [...r]); if (--left < 0) return; for (const L of c.ways) { const o = L.A === c ? L.B : L.A; if (!o || L.gone || path.includes(o) || !this.built.has(o.area)) continue; const side = ((L.along === 'x' ? e.z : e.x) - L.fixed) * (L.A === c ? L.dir : -L.dir); if (side < -0.05 && path.length > 1) continue; const q = window(L, r); if (!q) { if (L.closed && c === L.B && window(L, r, true)) seen.add(o.room); /* a shut door: its frame is the first room's */ continue; } if (L.kind === 'lift' && !L.isOpen) { const k = o.room.id.split('/')[1]; for (const b of this.built.values()) for (const R of b.A.rooms) if (R.kind === 'shaft' && R.id.split('/')[1] === k) seen.add(R); } /* shut: nothing behind it, but the far half of the frame is the shaft's */ else visit(o, q, [...path, o], up || (L.closed && e.y < L.Y0 + L.leaf)); }
      if (c.room.kind === 'stair' && path.length < 24) for (const s of [c.room.above, c.room.below]) if (s && !path.includes(s.cells[0]) && this.built.has(s.area)) visit(s.cells[0], r, [...path, s.cells[0]], up);
    };
    if (start) visit(start, r0, [start]); return seen;
  }
  show(seen, all, outside) { for (const b of this.built.values()) { for (const R of b.A.rooms) if (R.mesh) { if ((R.mesh.visible = all || seen.has(R) || (R.area === 'out' && outside))) this.depth(R, all ? (this.riding ? 0 : 2) : (R.area === 'out' && !this.inGlass && this.cell?.room.area === 'out') || (R.kind === 'stair' && this.cell?.room === R) ? 2 : seen.full.has(R) ? 1 : 0, seen.eye, b.g.position, all || this.inShadow || this.cell?.room.area === 'out' ? null : seen); } for (const d of b.doors) { d.group.visible = !d.L.gone && (all || seen.has(d.L.A.room) || (d.L.B && seen.has(d.L.B.room))); if (d.group.visible) d.light(d.L.A.room.light?.mats.solid ?? this.mat, d.L.B?.room.light?.mats.solid ?? d.L.A.room.light?.mats.solid ?? this.mat); } for (const { p } of b.landings) p.g.visible = all || seen.has(p.s.L.A.room) || seen.has(p.s.L.B?.room); } }
  // how much of a room is drawn: 0 = what one sees over a shut door, 1 = everything near enough (of another room, nothing but the building beyond 15 m), 2 = everything
  // a long room's stretches that lie beside the opening he sees it through are left out (seen; null = none are)
  depth(R, k, eye, off, seen = null) {
    const near = R.area === 'out' && !this.inGlass ? 1.6 /* out of doors one sees further */ : this.inShadow ? 0.55 : this.inGlass ? 0.4 : 1 /* a reflection is half as sharp, and small things far off throw no shadow one could see */, m = R.mesh, e = _p.set(eye.x - off.x, eye.y - off.y, eye.z - off.z), top = R.area === 'out' && e.z > 21 ? 4 : 3; if (this.inGlass && k === 0) { m.visible = false; return; } /* in a mirror nobody looks over a shut door */ const F = seen && m.userData.parts && seen.frames.get(R); for (const q of m.userData.parts ?? [m]) { q.visible = !F || inFrame(q.geometry.boundingBox, off, seen.m, F); if (!q.visible) continue; const E = q.userData.ends, d = k < 2 || R.area === 'out' ? gap(q.geometry.boundingBox, e) : 0; q.geometry.setDrawRange(0, E[k === 2 && d > 45 ? 2 /* small things at the other end of the causeway */ : k === 0 ? (d > 7 ? 0 : 1) : k === 2 ? top : d > ROOM_FAR * near && (near < 1 || this.cell?.room !== R) ? (this.inGlass && !this.inShadow && this.glassRoom !== R ? 0 : 1) /* of another room far behind a glass, only the building */ : d > (d > 0 && q !== m ? FAR_IN : FAR) * near ? 2 : top]); }
    const T = R.things, up = k === 0 || (R.area !== 'out' && this.cell?.room !== R && gap(m.geometry.boundingBox, e) > ROOM_FAR); if (T && T.over !== up) { T.over = up; for (const q of T.lowParts()) if (up) q.layers.disable(0); else q.layers.enable(0); }
  }
  // before and after the flashlight's shadow is drawn (renderer.js)
  thin(on) { if (!this.seen || this.all) return; this.inShadow = this.inGlass = on; this.show(this.seen, false, this.outside); }
  // the same for the picture in a mirror (reflect.js): p = a point of the glass, n = where it looks, M and r = what its eye sees
  behind(E, p, n, M, r) {
    const back = this.seen, all = this.all, frames = this.frames; this.mirrored = null; const c = this.layout.cellAt(p.x + n.x * 0.3, p.y + n.y * 0.3 - (n.y ? 0 : 0.6), p.z + n.z * 0.3, this.built.keys()); if (!c) return null; _m.copy(M); const seen = this.sight(E.position, c, r); this.frames = frames; this.mirrored = seen; this.glassRoom = c.room; this.inGlass = true; this.show(seen, false, false); return () => { this.inGlass = false; this.show(back, all, this.outside); };
  }
  look(camera, dt = 1 / 60) {
    camera.updateMatrixWorld(); _m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); const e = camera.position, foot = this.locate(), start = this.layout.cellAt(e.x, e.y - 0.3, e.z, this.built.keys()) ?? (foot && (foot.area === 'out' || this.G.player.seat) ? foot : null); /* outside the walls end below his eyes */
    const seen = (this.seen = this.sight(e, start, [-1, 1, -1, 1])), outside = (this.outside = !start || [...seen].some((r) => r.area === 'out')); this.all = !start; this.open = [...seen].some((r) => r.area === 'out'); this.riding = !start && Object.values(this.lifts).some((l) => l.state !== 'idle' && Math.abs(l.x - e.x) < 1.3 && Math.abs(l.z - e.z) < 1.3); /* in a closed cabin nobody sees the floors go by; they are drawn all the same, but thinly, so that they are ready when the doors open */ this.show(seen, !start, outside);
    const open = start && start.area === 'out'; this.shine(e, foot ?? start, outside && start, dt); this.specks.position.copy(e); this.pour(e, open); this.figure?.update(this.G.player, (foot ?? start)?.room.light, !!this.G.player.seat, dt); this.wake(dt); if (open || this.open) { if (!this.fog) this.G.scene.add((this.fog = mist())); this.fog.material.uniforms.time.value = air.time.value; } if (this.fog) this.fog.visible = !!(open || this.open);
  }

  // ---------------- using things ----------------
  // the thing in front of the eyes that E would act on: a button, a call plate or a door
  aim() {
    const P = this.G.player, e = P.camera.position, f = P.forward, to = new THREE.Vector3(); let best = null; const ray = (x, y, z, reach, wide) => { to.set(x - e.x, y - e.y, z - e.z); const t = to.dot(f); if (t < 0.05 || t > reach) return null; const off = Math.sqrt(Math.max(0, to.lengthSq() - t * t)); return off < wide ? { t, off } : null; };
    for (const l of Object.values(this.lifts)) {
      if (l.holds(P.pos)) { for (const b of l.buttons) { if (b.off) continue; const [x, z] = l.out(b.p[0], b.p[2]), h = ray(x, l.y + b.p[1], z, 1.9, 0.07); if (h && (!best || h.off < best.off)) best = { ...h, kind: 'button', stop: b.stop, act: () => (this.G.me ? this.G.me.lift(l, b.stop) : l.go(b.stop)) }; } if (best) return best; }
      for (const p of l.panels.values()) { const L = p.s.L, u = L.hi + 0.22, n = L.fixed + L.dir * 0.11, h = ray(L.along === 'x' ? u : n, L.Y0 + 1.1, L.along === 'x' ? n : u, DOORS.reach, 0.16); if (h) best = { ...h, kind: 'call', label: 'Вызвать лифт', act: () => (this.G.me ? this.G.me.call(l, p.s) : l.go(p.s)) }; }
    }
    if (best) return best;
    for (const b of this.built.values()) for (const d of b.doors) {
      const L = d.L; if (L.gone || Math.abs(d.center.y - e.y) > 1.6 || Math.hypot(d.center.x - e.x, d.center.z - e.z) > DOORS.reach + 0.9) continue; const X = L.along === 'x'; const pl = [[X ? 'z' : 'x', L.fixed, X ? 'x' : 'z', L.lo, L.hi]]; if (d.open > 0.5) { const n = L.fixed + d.s * 0.1, w = d.leaves.length > 1 ? (L.hi - L.lo) / 2 : L.hi - L.lo; for (const u of d.leaves.length > 1 ? [L.lo, L.hi] : [L.hinge === 'hi' ? L.hi : L.lo]) pl.push([X ? 'x' : 'z', u, X ? 'z' : 'x', Math.min(n, n + d.s * w), Math.max(n, n + d.s * w)]); }
      for (const [n, at, u, lo, hi] of pl) { if (Math.abs(f[n]) < 0.02) continue; const t = (at - e[n]) / f[n]; if (t < 0 || t > DOORS.reach || (best && t > best.t)) continue; const a = e[u] + f[u] * t, y = e.y + f.y * t; if (a < lo || a > hi || y < L.Y0 || y > d.top + 0.1) continue; const k = Math.max(0, t - 0.16); to.set(e.x + f.x * k, e.y + f.y * k, e.z + f.z * k); if (this.G.world.rayBlocked(e, to)) continue; best = { t, kind: 'door', door: d, act: () => (this.G.me ? this.G.me.door(d) : d.use()) }; }
    }
    for (const b of this.built.values()) { const o = b.g.position, E = [e.x - o.x, e.y - o.y, e.z - o.z], D = [f.x, f.y, f.z]; for (const R of b.A.rooms) { if (!R.things || (this.seen && !this.seen.has(R))) continue; let near = null; for (const l of R.things.loose) { if (!l.there) continue; const t = l.hit(E, D, DOORS.reach); if (t == null || (near && t > near.t)) continue; near = { t, l }; } if (near) { const k = Math.max(0, near.t - 0.12); to.set(e.x + f.x * k, e.y + f.y * k, e.z + f.z * k); if ((!best || near.t < best.t + (best.device === near.l.holder ? 1 : 0.25)) && !this.G.world.rayBlocked(e, to, near.l.within(E))) { const l = near.l; best = { t: Math.max(0, near.t - 0.4), kind: 'item', loose: l, act: () => (l.doc ? this.G.me?.open(l.doc) : this.G.me?.take(l)) }; } }
      for (const d of R.things.devices) { if (best?.loose && (best.loose.holder === d || d.parts.some((q) => q.m === best.loose.parent))) continue; /* what lies in an open drawer or locker comes before the drawer itself */ if (Math.abs(d.heard.x - E[0]) + Math.abs(d.heard.z - E[2]) > 7) continue; const t = d.hit(E, D, DOORS.reach); if (t == null || (best && t > best.t)) continue; const k = Math.max(0, t - 0.03); to.set(e.x + f.x * k, e.y + f.y * k, e.z + f.z * k); if (this.G.world.rayBlocked(e, to)) continue; best = { t, kind: d.kind, device: d, act: () => (this.G.me ? this.G.me.use(d) : this.useThing(d)) }; } } }
    return best;
  }
  toggle(d, on) { if (d.noCurrent) { this.G.audio.play?.('click', { vol: 0.35 }); d.touched = true; return 0; } return this.useThing(d, on); }
  useThing(d, on) { this.lastUsed = d; const was = d.state, now = on == null ? d.use() : (d.set(on), d.state); d.touched = true; this.G.audio.device?.(d, now, was); this.G.dust?.device(d, now); return now; }
  toggleAll() { this.allOpen = !this.allOpen; if (!this.allOpen) this.opened.clear(); for (const b of this.built.values()) for (const d of b.doors) d.force(this.allOpen); return this.allOpen; }

  // ---------------- scenes and saves ----------------
  // put the player somewhere: everything he can see from there is built before the first frame
  place(at) {
    const P = this.G.player; if (at.zero) { this.startZero(at.deep); if (at.deep) { const p = this.zero.pieces.find((q) => q.depth === at.deep); at = { ...at, x: p.at[0], z: p.at[1] + 1.6, yaw: Math.PI }; } this.now('f0'); this.lifts.O.put('f0', true); }
    P.restore(at); const c = this.layout.cellAt(P.pos.x, P.pos.y + 0.1, P.pos.z); this.area = c ? c.area : null; if (this.area && this.area[0] !== 'z' && this.area !== 'f0') for (const a of [this.area, ...(this.near.get(this.area) ?? [])]) this.now(a); this.update(0); this.look(P.camera);
  }
  snapshot() { for (const b of this.built.values()) { this.keepDoors(b); this.keepRooms(b); } return { opened: [...this.opened], rooms: Object.fromEntries([...this.rooms].map(([k, o]) => [k, { ...o, ...(o.been && { been: Math.round(o.been * 10) / 10 }) }])), lifts: Object.fromEntries(Object.entries(this.lifts).map(([k, l]) => [k, l.snapshot(l.holds(this.G.player.pos) && this.G.me?.story?.runs.some((r) => r.prio === 3 && r.talks))])), ...(this.zero.pieces.length && { zero: this.zero.snapshot(), zeroAt: this.zeroAt }) }; }
  restore(s, player) { // in a moving lift, the save puts him where the lift was going (or where it came from: lifts.js)
    this.opened = new Set(s.opened); this.rooms = new Map(Object.entries(s.rooms ?? {}).map(([k, o]) => [k, { ...o }])); let p = { ...player }; if (s.zero) { this.zero.restore(s.zero); this._r = null; for (const q of this.zero.pieces) this.addPiece(q); this.join(); this.now('f0'); this.zeroAt = s.zeroAt; }
    for (const [k, v] of Object.entries(s.lifts ?? {})) { const l = this.lifts[k], stop = l?.stops.find((q) => q.area === v.area); if (!stop) continue; const inside = Math.abs(p.x - l.x) < 1 && Math.abs(p.z - l.z) < 1; l.put(v.area, v.open || inside); if (inside) p.y = stop.y; } this.place(p);
  }
  dispose() { for (const c of this.creatures) c.dispose(); for (const a of [...this.built.keys()]) this.unload(a); for (const id of Object.keys(this.lifts)) this.G.world.drop('lift ' + id); }
}
