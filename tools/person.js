// A bot that plays phase 4 with its own hands: finds a place to stand, opens the drawer, takes the thing, reads the paper,
// mends the panel. It never reaches further than the player can, and presses E like everybody else.
import { Bot } from './bot.js';
import { REPAIRS } from '../src/data/progress.js';
import { PLACED, PAPERS } from '../src/data/items.js';

export class Person extends Bot {
  get me() { return this.G.me; }
  room(id) { return this.H.layout.rooms.get(id); }
  things(id) { const T = this.room(id)?.things; if (!T) throw new Error(id + ' has nothing in it'); return T; }
  tap(key) { this.G.input.pressedSet.add(key); this.step(); }
  // stands where `ok(aim)` is what E would do, looking at the point p() of the room
  reach(room, p, ok, what, l = null) {
    { const w = p(), c = this.H.layout.cellAt(w.x, this.p.y + 0.1, w.z, this.H.built.keys()); if (c && c.room.id === room && c !== this.H.locate()) this.go((k) => k === c, what); } // a long corridor has corners
    const q = p(), C = this.G.world.cols.filter((c) => c.solid && c.enabled && Math.hypot((c.minX + c.maxX) / 2 - q.x, (c.minZ + c.maxZ) / 2 - q.z) < 14), y = this.p.y; const tries = []; for (const d of [0.7, 0.95, 1.2, 0.5, 1.5, 1.8]) for (let a = 0; a < 16; a++) { const x = q.x + Math.cos((a * Math.PI) / 8) * d, z = q.z + Math.sin((a * Math.PI) / 8) * d, c = this.H.layout.cellAt(x, y + 0.1, z, this.H.built.keys()); if (!c || c.room.id !== room || C.some((b) => b.maxY > y + 0.38 && b.minY < y + 1.6 && Math.hypot(x - Math.max(b.minX, Math.min(x, b.maxX)), z - Math.max(b.minZ, Math.min(z, b.maxZ))) < 0.34)) continue; tries.push({ x, z, d: Math.hypot(x - this.p.x, z - this.p.z) * 0.2 + Math.abs(d - 0.8) }); }
    tries.sort((a, b) => a.d - b.d); let seen = null; for (const low of [false, true]) for (const t of tries.slice(0, 40)) { const e = { x: t.x, y: y + (low ? 0.95 : 1.62), z: t.z }, w = p(), L = Math.hypot(w.x - e.x, w.y - e.y, w.z - e.z); if (L > 2.05) continue; const k = (L - 0.14) / L; if (this.G.world.rayBlocked(e, { x: e.x + (w.x - e.x) * k, y: e.y + (w.y - e.y) * k, z: e.z + (w.z - e.z) * k }, this.own(l, e))) continue; try { this.walk(() => t, { near: 0.15, what }); } catch { continue; } if (this.G.player.crouching !== low) { this.tap('KeyC'); this.wait(0.5); } for (let i = 0; i < 12; i++) { const v = p(); this.look(v.x, v.y, v.z); this.step(); } const a = this.G.aimed; if (a && ok(a)) return a; if (a) seen = a.kind + ' ' + (a.loose?.id ?? a.device?.id ?? a.label ?? ''); }
    throw new Error(`${what}: nowhere to stand in ${room} (${tries.length} places, last saw ${seen}), at ${this.here()}`);
  }
  stand() { if (this.G.player.crouching) { this.tap('KeyC'); this.wait(0.5); } }
  world(T, v) { const o = this.H.built.get(T.R.area).g.position; return { x: v.x + o.x, y: v.y + o.y, z: v.z + o.z }; }
  own(l, e) { if (!l) return null; const o = this.H.built.get(l.room.R.area).g.position; return l.within([e.x - o.x, e.y - o.y, e.z - o.z]); }
  press1(room, p, ok, what, l) { this.reach(room, p, ok, what, l); this.tap('KeyE'); this.settle(what); this.stand(); }
  settle(what) { this.until(() => !this.me.work, 12, what); }
  device(room, d, what = d.id) { const T = this.things(room); this.press1(room, () => this.world(T, d.aimAt ?? d.heard), (a) => a.device === d, what); }
  open(room, l) { const d = l.holder ?? (l.parent && this.things(room).devices.find((q) => q.parts.some((s) => s.m === l.parent))); if (!l.there && l.holder) { this.device(room, l.holder, 'opening ' + l.holder.kind + ' for ' + l.id); if (!l.holder.state) this.device(room, l.holder, 'opening again'); this.wait(1); } return d; }
  take(id, room = id === 'keys-seven' ? 'f1/lobby' : PLACED[id]) { this.go(room); const T = this.things(room), l = T.loose.find((q) => q.id === id); if (!l) throw new Error(id + ' is not in ' + room); this.open(room, l); this.press1(room, () => this.world(T, l.at().clone()), (a) => a.loose === l, 'taking ' + id, l); if (!this.me.taken.has(id)) throw new Error(`${id}: not taken, he says "${this.me.last}"`); }
  readDoc(doc) { const room = PAPERS[doc][0]; this.go(room); const T = this.things(room), l = T.loose.find((q) => q.doc === doc); if (l) { this.open(room, l); this.press1(room, () => this.world(T, l.at().clone()), (a) => a.loose === l, 'reading ' + doc, l); } else { const d = T.devices.find((q) => q.doc === doc); if (!d) throw new Error(doc + ' is not in ' + room); this.device(room, d, 'reading ' + doc); } if (!this.me.read.has(doc)) throw new Error(doc + ' was not read'); }
  fix(key) { const r = REPAIRS[key]; this.go(r.room); const d = this.things(r.room).devices.find((q) => q.id === r.dev); for (let i = 0; i < 6 && !this.me.facts.has(key); i++) this.device(r.room, d, 'mending ' + key); if (!this.me.facts.has(key)) throw new Error(`${key}: not mended, he says "${this.me.last}"`); }
}
