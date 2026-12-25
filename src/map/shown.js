// The map in Daniel's folder: what he has been given, seen and written (C1). It is a record of its own, beside the true plan in
// rooms.json. Only the events of C1.4 (anomalies.js) ever make the two differ, and all they add stands in one place: `lie`.
import data from '../data/rooms.json' with { type: 'json' };
import { HINTS, REPAIRS, LOCKS, STOPS } from '../data/progress.js';

export const COLORS = { white: 'известно, ещё не был', green: 'осмотрено', yellow: 'осмотрено не всё', red: 'опасность, необычная активность', grey: 'доступа нет', black: 'неизвестная область' };
export const NOTES = ['Слышал шаги', 'Нужен ключ', 'Возможно, вентиляция', 'Не возвращаться', 'Неизвестный голос'], MOST = 60;
export const ROOMS = new Map(data.rooms.map((r) => [r.id, r]));
const hash = (s) => { let h = 7; for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h; };
// about half of the hotel is printed on the plan Thomas hands over: halls, stairs, lifts and some of the rooms
const GIVEN = new Set(['f1/lobby', 'f1/hall', 'f1/counter', 'f1/lifthall', 'f9/switch', 'f9/lifthall', 'f2/dining', 'f8/pool', 'f6/auditorium', 'f9/b12door']), NEVER = /^(f11|f0|out)\/|tunneldoor|unplanned|children|linenend|defences|standing|f7\/71[34]/;
export const printed = (id) => { const r = ROOMS.get(id); if (!r || r.extra || NEVER.test(id)) return false; if (GIVEN.has(id) || r.kind === 'stair' || r.kind === 'shaft' || r.corridor || /lifthall$|corridor$/.test(id)) return true; return r.kind === 'closed' ? hash(id) % 10 < 6 : hash(id) % 10 < 4; };

// what can hold something. Pictures, taps, lamps and all the small things don't count: they are there for whoever likes them
const CASES = /^(drawer|wardrobe|locker|suitcase|refrigerator|crate|safe|till|cupboard|cabinet|box|door|oven|washing machine|violin case)$/;
// these stand where nobody can get at them, behind a bed or a chair: they don't count (tools/tests/rules.test.mjs)
export const FAR = new Set(['f2/203 drawer', 'f2/203 drawer2', 'f3/302 suitcase', 'f4/427 box']);
export class Shown {
  constructor(D) { this.D = D; this.rooms = {}; this.marks = []; this.locks = {}; this.t = 0; this.pos = null; this.lie = {}; /* extra: rooms drawn though he was never there · green: shown as explored · pos: his cross in the wrong room · mark: a pencil mark · wall: a room behind his wall · hand: notes that aren't his */ }
  // ---------------- what he has seen ----------------
  // rooms[id] = { p: { index of a piece he looked at: its outline in dm }, o: what he has opened, c: how many things open, l: how many of the things and papers that lie open he has not taken or read, red }
  at(id) { return (this.rooms[id] ??= { p: {} }); }
  get panels() { return Object.values(REPAIRS).some((r) => this.rooms[r.room]); }
  get shafts() { return !!this.vents || Object.keys(this.rooms).some((id) => data.links.some((l) => l.kind === 'hatch' && l.a.split('#')[0] === id)); }
  known(id) { return !!this.rooms[id] || printed(id) || !!this.lie.extra?.[id]; }
  // every door, lift and hatch that is drawn on a sheet. A lie may only make this list longer (C1.5; the tests compare it)
  doors(area) { return data.links.filter((l) => { if (l.area !== area || !['door', 'lift', 'dummy', 'hatch'].includes(l.kind)) return false; const a = l.a.split('#')[0], b = l.b?.split('#')[0], on = (id) => { const r = ROOMS.get(id); return r.area === area && r.kind !== 'well' && this.known(id); }; return (on(a) || (!!b && on(b))) && !(l.odd && !this.rooms[a] && !(b && this.rooms[b])); }); }
  // where the sheet says he is
  get cross() { return this.lie.pos ?? this.pos; }
  locked(L) { this.locks[L.id] = 1; } unlocked(L) { delete this.locks[L.id]; }
  // The owner's rule (25 Dec 2026): a room he has been in is yellow while something in it is still shut that can hold a thing, or a paper or a
  // thing lies there; else it is green. What it is and where, the sheet does not say
  rest(id) { const r = this.rooms[id]; return !!r && ((r.c ?? 0) > Object.keys(r.o ?? {}).length || r.l > 0); }
  color(id) {
    const r = this.rooms[id]; if (r?.red) return 'red'; if (!r && !this.lie.green?.[id] && HINTS.some((h) => h.room === id && this.D.has(h.when) && !this.D.has(h.done))) return 'yellow'; if (this.lie.green?.[id]) return 'green'; if (!r) { if (this.lie.extra?.[id]) return 'white'; for (const l of data.links) if (this.locks[l.id] && (l.b?.split('#')[0] === id || (l.a.split('#')[0] === id && !l.b))) return 'grey'; return printed(id) ? 'white' : 'black'; }
    return this.rest(id) ? 'yellow' : 'green';
  }
  update(dt, c) {
    if (c.area === 'fx') return; this.t += dt; if (this.t < 0.25 && c.room.id === this.last) return; this.t = 0; const D = this.D, G = D.G, P = G.player, T = c.room.things, id = c.room.id, a = c.area; this.pos = { area: a[0] === 'z' ? 'f0' : a, x: +P.pos.x.toFixed(1), z: +P.pos.z.toFixed(1), yaw: P.yaw }; if (a[0] === 'z' || a === 'f0' || a === 'out') { if (a !== 'out') this.zero = 1; return; }
    this.last = id;
    const r = this.at(id); if (!T) return; const list = (T.seenList ??= T.pieces.map((p, i) => [p, i]).filter(([p]) => p.mode === 0)); this.count(r, T); const e = P.camera.position, f = P.forward, sees = (x, y, z, far) => { const dx = x - e.x, dy = y - e.y, dz = z - e.z, d = Math.hypot(dx, dy, dz); return d < 0.7 || (d < far && (dx * f.x + dy * f.y + dz * f.z) / d > (d < 2.2 ? 0.75 : 0.88)); };
    for (const [p, i] of list) if (!r.p[i] && sees(p.place.x, p.place.y + 0.4, p.place.z, 7)) { const b = p.cols.filter((q) => q.maxY - q.minY > 0.25); r.p[i] = b.length ? [Math.min(...b.map((q) => q.minX)), Math.min(...b.map((q) => q.minZ)), Math.max(...b.map((q) => q.maxX)), Math.max(...b.map((q) => q.maxZ))].map((v) => Math.round(v * 10)) : 0; }
  }
  // what is still to do in this room. A thing in a shut drawer doesn't count by itself: the drawer does
  count(r, T) { const D = this.D, l = (T.cases ??= T.devices.filter((d) => (CASES.test(d.kind) || T.loose.some((q) => q.holder === d)) && !d.first && !d.noCurrent && d.box && !FAR.has(`${T.R.id} ${d.id}`))); r.c = l.length; for (const d of l) if (d.state && !r.o?.[d.id]) (r.o ??= {})[d.id] = 1; r.l = T.loose.filter((q) => q.there && D.lies(q.id) && !(q.doc && D.read.has(q.doc))).length + T.devices.filter((d) => d.doc && !D.read.has(d.doc)).length; }
  // ---------------- what he has written ----------------
  mark(area, x, z, text) { if (this.marks.length >= MOST) return false; this.marks.push({ area, x: +x.toFixed(1), z: +z.toFixed(1), text: text.slice(0, 40) }); return true; }
  unmark(m) { this.marks.splice(this.marks.indexOf(m), 1); }
  // which floors have a sheet
  sheets() { const has = Object.keys(this.rooms).some((k) => k.startsWith('f11/')); return data.floors.filter((f) => f.area !== 'out' && (f.area !== 'f0' || this.zero) && (f.area !== 'f11' || has)).sort((a, b) => (a.n || 99) - (b.n || 99)); }
  snapshot() { return { lie: structuredClone(this.lie), rooms: this.rooms, marks: this.marks, locks: Object.keys(this.locks), pos: this.pos, ...(this.zero && { zero: 1 }), ...(this.vents && { vents: 1 }) }; }
  restore(s = {}) { this.lie = structuredClone(s.lie ?? {}); this.rooms = structuredClone(s.rooms ?? {}); for (const r of Object.values(this.rooms)) if (r.s) { r.l = r.s.length; r.o = {}; delete r.s; delete r.w; delete r.all; delete r.told; } /* a save from before 25 Dec 2026: what he has opened is counted anew when he comes in */ this.marks = (s.marks ?? []).map((m) => ({ ...m })); this.locks = Object.fromEntries((s.locks ?? []).map((k) => [k, 1])); this.pos = s.pos ?? null; this.zero = s.zero; this.vents = s.vents; }
}
export { data, LOCKS, STOPS };
