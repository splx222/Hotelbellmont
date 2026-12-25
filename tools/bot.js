// A bot that plays with the same keys as a person: turns the view, holds W, presses E at doors and buttons. It never
// teleports. Works in Node (fast) and in the page. Everything it knows about the hotel is the layout, that is rooms.json.
import { floorAt } from '../src/world/layout.js';
import { STAIR } from '../src/world/build.js';
const DT = 1 / 60;
export class Bot {
  constructor(G, { run = true, log = null } = {}) { this.G = G; this.run = run; this.time = 0; this.log = log; this.visited = new Set(); }
  get H() { return this.G.hotel; } get p() { return this.G.player.pos; }
  step() { if (!this.G.renderer) this.view(); this.G.step(DT); this.G.input.endFrame(DT); this.time += DT; const c = this.H.cell; if (c) this.visited.add(c.room.id); }
  // nothing is drawn, so nobody works out what is in view: this room and the ones next to it
  view() { const c = this.H.cell; if (c === this.vc && this.H.seen === this.vs) return; this.vc = c; this.vs = new Set(); if (c) for (const q of c.room.cells) { this.vs.add(q.room); for (const L of q.ways) for (const o of [L.A, L.B]) if (o) this.vs.add(o.room); } this.H.seen = this.vs; }
  wait(s) { for (let t = 0; t < s; t += DT) this.step(); }
  until(f, max, what) { for (let t = 0; t < max; t += DT) { if (f()) return; this.step(); } throw new Error(`${what}: not within ${max} s, at ${this.here()}`); }
  here() { const p = this.p, c = this.H.locate(); return `${c ? c.id : 'nowhere'} (${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`; }
  // a person walks round a counter or a column: a small grid search over what stands in the way. null = the straight line is free
  round(q, m = 3, S = 0.25) {
    const p = this.p, r = 0.33, C = this.G.world.cols.filter((c) => c.solid && c.enabled && c.maxY > p.y + 0.38 && c.minY < p.y + 1.6 && Math.abs((c.minX + c.maxX) / 2 - p.x) < 40 && Math.abs((c.minZ + c.maxZ) / 2 - p.z) < 40);
    const hit = (x, z) => { const k = Math.hypot(x - p.x, z - p.z) < 0.45 ? 0.27 : r; /* pressed against a wall he still gets away from it */ return C.some((c) => Math.hypot(x - Math.max(c.minX, Math.min(x, c.maxX)), z - Math.max(c.minZ, Math.min(z, c.maxZ))) < k); }, free = (a, b) => { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.1); for (let i = 1; i < n; i++) if (hit(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false; return true; };
    const flat = (o) => { const c = this.H.layout.cellAt(o.x, p.y + 0.1, o.z, this.H.built.keys()); return c && !((c.y ?? p.y) < Math.min(p.y, q.y ?? p.y) - 0.6); }; /* not into the empty pool */
    if (free(p, q)) return null; const x0 = Math.min(p.x, q.x) - m, z0 = Math.min(p.z, q.z) - m, nx = Math.ceil((Math.abs(p.x - q.x) + 2 * m) / S), nz = Math.ceil((Math.abs(p.z - q.z) + 2 * m) / S), at = (k) => ({ x: x0 + (k % nx) * S, z: z0 + Math.floor(k / nx) * S }), id = (o) => Math.round((o.x - x0) / S) + Math.round((o.z - z0) / S) * nx;
    const from = id(p), to = id(q), D = new Map([[from, 0]]), via = new Map(), rings = [[from]], H = this.H; for (let d = 0; d < rings.length && d < 4000; d++) for (const k of rings[d] ?? []) { if (D.get(k) !== d) continue; if (k === to) { const list = [q]; for (let c = via.get(k); c != null && c !== from; c = via.get(c)) list.unshift(at(c)); const out = []; let a = p; for (let i = 0; i < list.length;) { let j = list.length - 1; while (j > i && !free(a, list[j])) j--; out.push(list[j]); a = list[j]; i = j + 1; } return out; }
      const i = k % nx, j = Math.floor(k / nx); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { if ((!u && !v) || i + u < 0 || j + v < 0 || i + u >= nx || j + v >= nz) continue; const n = i + u + (j + v) * nx, o = at(n), e = d + (u && v ? 7 : 5); if (n !== to && (hit(o.x, o.z) || !flat(o))) continue; if (e < (D.get(n) ?? 1e9)) { D.set(n, e); via.set(n, k); (rings[e] ??= []).push(n); } } }
    return S > 0.2 ? this.round(q, m, 0.125) : m < 8 ? this.round(q, 8) : null; // a narrow gap, or a longer way round
  }
  // caught on a corner: once more from where he stands, this time without cutting any
  walk(to, o = {}) { try { this.walk1(to, o, 0.2); } catch (e) { if (o.direct || !/^stuck/.test(e.message)) throw e; this.walk1(to, o, 0.07); } }
  walk1(to, o, cut) { if (!o.direct) { const way = this.round(to()); if (way) for (const q of way.slice(0, -1)) this.straight(() => q, { near: cut, what: o.what }); } this.straight(to, o); }
  // to = () => ({ x, z }): asked again every step, because Floor Zero may move everything
  straight(to, { near = 0.12, what = '' } = {}) {
    const K = this.G.input.keys; let best = 1e9, still = 0, dodge = 0, tries = 0;
    for (let t = 0; t < 90; t += DT) {
      const q = to(), dx = q.x - this.p.x, dz = q.z - this.p.z, d = Math.hypot(dx, dz); if (d < near) { K.clear(); this.G.player.vel.set(0, 0, 0); return; }
      this.G.player.yaw = Math.atan2(-dx, -dz); this.G.player.pitch = 0; K.add('KeyW'); if (this.run && d > 0.9) K.add('ShiftLeft'); else K.delete('ShiftLeft');
      if (d < best - 0.02) { best = d; still = 0; } else still += DT; if (dodge > 0) { dodge -= DT; K.add(tries % 2 ? 'KeyA' : 'KeyD'); } else { K.delete('KeyA'); K.delete('KeyD'); }
      if (still > 0.8) { if (++tries > 6) { K.clear(); throw new Error(`stuck on the way to ${what} (${q.x.toFixed(2)}, ${q.z.toFixed(2)}) at ${this.here()}`); } still = 0; best = 1e9; dodge = 0.5; } this.step();
    } K.clear(); throw new Error(`never arrived at ${what}, at ${this.here()}`);
  }
  look(x, y, z) { const e = this.G.player.camera.position; this.G.player.yaw = Math.atan2(-(x - e.x), -(z - e.z)); this.G.player.pitch = Math.atan2(y - e.y, Math.hypot(x - e.x, z - e.z)); }
  press(x, y, z, kind) { for (let i = 0; i < 40; i++) { this.look(x, y, z); this.step(); } const a = this.H.aim(); if (!a || a.kind !== kind) throw new Error(`E would press ${a ? a.kind : 'nothing'}, not the ${kind}, at ${this.here()}`); this.G.input.pressedSet.add('KeyE'); this.step(); }
  passable(L) { if (L.kind === 'open' && L.B) { const [x, z] = L.along === 'x' ? [L.at, L.fixed] : [L.fixed, L.at]; if (Math.abs(floorAt(L.A, x, z) - floorAt(L.B, x, z)) > 0.5) return false; } return !(L.kind === 'hatch' || L.kind === 'window' || L.kind === 'dummy' || L.kind === 'lift' || L.welded || (L.shut && !this.H.allOpen) || this.G.me?.lock(L)); }
  // ways out of a cell: through openings, stairs up and down, lifts
  ways(c) {
    const out = []; for (const L of c.ways) { const o = L.A === c ? L.B : L.A; if (!o) continue; if (this.passable(L)) out.push({ kind: 'link', L, from: c, to: o, cost: 4 }); if (L.kind === 'lift' && L.A === c) { const l = this.H.lifts[L.lift]; for (const s of l.stops) if (s.L && s.L !== L && !this.G.me?.stop(l.id, s.area) && !this.G.me?.stop(l.id, c.area)) out.push({ kind: 'lift', l, L, stop: s, from: c, to: s.L.A, cost: 60 }); } }
    if (c.room.kind === 'stair') for (const [k, s] of [['up', c.room.above], ['down', c.room.below]]) if (s) out.push({ kind: k, from: c, to: s.cells[0], cost: 14 }); return out;
  }
  path(goal, avoid = () => false) {
    const start = this.H.locate(); if (!start) throw new Error('the bot is nowhere: ' + this.here()); const open = [{ c: start, d: 0 }], best = new Map([[start, 0]]), via = new Map();
    while (open.length) { open.sort((a, b) => b.d - a.d); const { c, d } = open.pop(); if (goal(c)) { const steps = []; for (let q = c; via.has(q); q = via.get(q).from) steps.unshift(via.get(q)); return steps; } if (d > best.get(c)) continue; for (const w of this.ways(c)) { if (avoid(w)) continue; const e = d + w.cost + Math.hypot((c.x0 + c.x1 - w.to.x0 - w.to.x1) / 2, (c.z0 + c.z1 - w.to.z0 - w.to.z1) / 2); if (e < (best.get(w.to) ?? 1e9)) { best.set(w.to, e); via.set(w.to, w); open.push({ c: w.to, d: e }); } } } return null;
  }
  // the spot on side c of a way, d metres off it, but inside the cell
  spot(L, c, d) { const q = this.H.layout.beside(L, c, d), m = 0.42; return { x: Math.max(c.x0 + m, Math.min(c.x1 - m, q.x)), z: Math.max(c.z0 + m, Math.min(c.z1 - m, q.z)) }; }
  through(w) {
    const { L, from, to } = w, name = `${from.id} -> ${to.id}`; if (L.kind === 'open') { if (L.hi - L.lo > 2.2) { const X = L.along === 'x', u = Math.max(L.lo + 0.6, Math.min(L.hi - 0.6, X ? this.p.x : this.p.z)) - L.at; const off = (c, d) => { const q = this.spot(L, c, d); if (X) q.x = Math.max(c.x0 + 0.42, Math.min(c.x1 - 0.42, L.at + u)); else q.z = Math.max(c.z0 + 0.42, Math.min(c.z1 - 0.42, L.at + u)); return q; }; this.walk(() => off(from, 0.4), { near: 0.3, what: name }); this.walk(() => off(to, 0.45), { near: 0.3, what: name }); return; } this.walk(() => this.spot(L, from, 0.45), { near: 0.25, what: name }); this.walk(() => this.spot(L, to, 0.45), { near: 0.25, what: name }); return; }
    const swings = (c) => (L.into === 'a' ? L.A : L.B) === c ? 1.45 : 0.75; this.walk(() => this.spot(L, from, swings(from)), { what: name }); const door = () => [...this.H.built.values()].flatMap((b) => b.doors).find((d) => d.L === L); this.until(() => door(), 3, 'door of ' + name); const d = door();
    if (d.want < 0.5) { const c = d.center; const two = d.leaves.length > 1; this.press(c.x, c.y + (two ? 0 : 0.2), c.z, 'door'); } this.until(() => d.open === 1, 2, 'opening ' + name); this.walk(() => this.spot(L, to, swings(to)), { what: name });
  }
  stairs(w) { // round the middle wall: down by the west flight and up by the east one
    const c = (w.kind === 'up' ? w.from : w.to), cx = (c.x0 + c.x1) / 2, zl = c.z1 - STAIR.land, zm = zl - STAIR.run, P = [[cx + 0.7, zl + 0.35], [cx + 0.7, zm - 0.7], [cx - 0.7, zm - 0.7], [cx - 0.7, zl + 0.45]]; if (w.kind === 'down') P.reverse(); for (const [x, z] of P) this.walk(() => ({ x, z }), { near: 0.15, what: 'stairs ' + w.kind, direct: true }); if (Math.abs(this.p.y - w.to.y) > 0.05) this.until(() => Math.abs(this.p.y - w.to.y) < 0.05, 6, 'end of the stairs');
  }
  ride(l, L, stop) { // call it, go in, press the floor, wait, go out
    this.walk(() => this.spot(L, L.A, 1), { what: 'lift ' + l.id }); if (!(l.state === 'idle' && l.at.L === L && l.open === 1)) { const u = L.hi + 0.22, n = L.fixed + L.dir * 0.11, X = L.along === 'x'; this.press(X ? u : n, L.Y0 + 1.1, X ? n : u, 'call'); this.until(() => l.state === 'idle' && l.at.L === L && l.open === 1, 60, `lift ${l.id} coming`); } this.enter(l, stop);
  }
  enter(l, stop) {
    const [x, z] = l.out(0, 0.05); this.walk(() => ({ x, z }), { near: 0.1, what: 'into the lift' }); const b = l.buttons.find((q) => q.stop === stop), [bx, bz] = l.out(b.p[0], b.p[2]); const go = () => this.press(bx, l.y + b.p[1], bz, 'button'), there = () => l.state === 'idle' && l.at === stop && l.open === 1, from = l.at; go();
    // something holds him just then (a blow, a faint): the press is lost, and he presses once more
    for (let i = 0; i < 4; i++) { for (let t = 0; t < 6 && !there() && l.state === 'idle' && l.at === from; t += DT) this.step(); if (there() || l.state !== 'idle' || l.at !== from) break; const M = this.G.me; this.again = `lift ${l.id} to ${stop.n}: pressed again, act ${M?.director?.mind?.act?.id}, others ${M?.director?.others?.act?.id}, faint ${M?.swoon}, work ${!!M?.work}, says ${M?.last}`; if (globalThis.process?.env?.SHOW) console.log('#', this.again); if (!l.holds(this.p)) break; go(); }
    this.until(there, 120, `lift ${l.id} to ${stop.n}`); this.leave(l);
  }
  leave(l) { this.walk(() => { const [x, z] = l.out(0, 2.1); return { x, z }; }, { what: 'out of the lift' }); }
  // fallen into the deep end of the pool: out by its steps, as a person would
  climb() { const c = this.H.cell; if (c?.room.id !== 'f8/pool') return; const y = c.room.cells[0].y; if (this.p.y > y - 0.8) return; for (const [x, z] of [[-4.05, 18.4], [-4.05, 10.2]]) this.straight(() => ({ x, z }), { near: 0.3, what: 'out of the pool' }); }
  go(goal, name = '', avoid) { this.climb(); const f = typeof goal === 'string' ? (c) => c.room.id === goal : goal, path = this.path(f, avoid); if (!path) throw new Error(`no way to ${name || goal} from ${this.here()}`); for (const w of path) { if (w.kind === 'link') this.through(w); else if (w.kind === 'lift') this.ride(w.l, w.L, w.stop); else this.stairs(w); } this.log?.(`${name || goal} at ${this.time.toFixed(0)} s`); return path; }
  // through a whole room, so that its middle is walked as well
  middle() { const c = this.H.locate(); if (!c || Math.min(c.x1 - c.x0, c.z1 - c.z0) < 1.6) return; const x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2; try { this.walk(() => ({ x, z }), { near: 0.3 }); } catch (e) { if (!/stuck/.test(e.message)) throw e; } }
}
