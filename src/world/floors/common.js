// The small language the floors are written in. tools/build-rooms.mjs turns f01.js … f11.js, f00.js and outside.js into
// src/data/rooms.json, which is what the game, the plan, the Guest's routes and the tests read.
//
// Coordinates: metres, x to the east, z to the south, y up, 0 = the floor's own level. A room is one or more rectangles
// ("cells") that touch but never overlap; walls stand on their edges, 0.2 m thick, half in each room.
export const PITCH = 6.5; // from one floor to the next
export const T = 0.2;     // wall thickness

// shafts that run through many floors: always the same place
export const SHAFT = {
  P: [-1.2, -9.4, 1.2, -7],      // passenger lift, door to the south
  S: [-22.4, -9.6, -19.8, -7],   // service lift, door to the south
  O: [26, 9.8, 28.4, 12.2],      // old service lift, door to the west
  A: [4, -15, 6.8, -7],          // stair A, floors 1 to 6
  B: [-17, -15, -14.2, -7],      // stair B, floors 8 to 10
  D: [-12.1, -7.9, -11.1, -7],   // dumb waiter, floors 2 to 7
  L: [-26, -8, -25, -7],         // linen shaft, floors 3 to 10
  B12: [13.9, 15, 15.9, 17],     // B-12 shaft, floors 9 to 11
};

export class Floor {
  constructor(n, name, y, look = {}) { Object.assign(this, { n, area: n === 'out' ? 'out' : 'f' + n, name, y, look, rooms: [], links: [] }); }
  id(s) { return s.includes('/') ? s : `${this.area}/${s}`; }

  // cells: [x0, z0, x1, z1, {options}] or a list of them. Cells of one room that touch are open to each other.
  room(id, name, purpose, cells, o = {}) {
    const list = (Array.isArray(cells[0]) ? cells : [cells]).map(([x0, z0, x1, z1, c = {}]) => ({ r: [x0, z0, x1, z1], h: c.h ?? o.h ?? this.look.h ?? 2.6, y: c.y ?? 0, ...(c.y2 != null && { y2: c.y2, axis: c.axis }), ...(c.edge && { edge: c.edge }) }));
    const { h, ...rest } = o; const r = { id: this.id(id), floor: this.n, name, purpose, kind: 'room', ceil: this.look.ceil ?? 'tiles', ...rest, cells: list };
    this.rooms.push(r); return r;
  }
  // a way through; at = position along the shared wall. kind: door | open | hatch | lift | window
  link(kind, a, b, at, o = {}) { this.links.push({ kind, a: this.id(a), b: b && this.id(b), at, ...o }); }
  door(a, b, at, o) { this.link('door', a, b, at, o); }
  open(a, b, o) { this.link('open', a, b, null, o); }
  dummy(a, edge, at, o) { this.link('dummy', a, null, at, { edge, ...o }); } // a door that only rattles

  shaft(key, name, purpose, o = {}) { return this.room(key, name, purpose, SHAFT[key], { kind: 'shaft', h: PITCH, ...o }); }
  lift(key, landing, o = {}) { const s = SHAFT[key], w = key === 'O'; this.link('lift', landing, key, w ? (s[1] + s[3]) / 2 : (s[0] + s[2]) / 2, { w: 1.2, lift: key, ...o }); }
  well(key, landing, name, purpose, o = {}) { // dumb waiter, linen shaft: a real shaft; landing null = it only passes
    this.room(key, name, purpose, SHAFT[key], { kind: 'well', h: PITCH, ceil: 'none', ...o });
    if (landing) this.link('hatch', landing, key, (SHAFT[key][0] + SHAFT[key][2]) / 2, { w: 0.6, y: 0.85, h: 0.7 });
  }
  stair(key, landing, o = {}) {
    this.room(key, key === 'A' ? 'Лестница A' : 'Лестница B', o.purpose ?? 'Соединяет этажи, когда лифт не ходит.', SHAFT[key], { kind: 'stair', ceil: 'stair', ...o, h: o.top ? 2.8 : PITCH });
    this.door(landing, key, (SHAFT[key][0] + SHAFT[key][2]) / 2, { into: 'a' });
  }

  // A guest room behind the corridor `cor`. side: which of its walls has the door. Open rooms get an entry, a bathroom
  // beside it and the bedroom; closed ones keep their place on the plan and a door that rattles.
  guest(num, cor, [x0, z0, x1, z1], side, o = {}) {
    const alongX = side === 'n' || side === 's', W = alongX ? x1 - x0 : z1 - z0, D = alongX ? z1 - z0 : x1 - x0;
    const bw = o.bath ?? 2.1, bd = 2.3, flip = !!o.flip; // u runs along the door wall, v away from it
    const cell = (u0, v0, u1, v1) => {
      if (flip) [u0, u1] = [W - u1, W - u0];
      if (side === 's') return [x0 + u0, z1 - v1, x0 + u1, z1 - v0]; if (side === 'n') return [x0 + u0, z0 + v0, x0 + u1, z0 + v1];
      if (side === 'w') return [x0 + v0, z0 + u0, x0 + v1, z0 + u1]; return [x1 - v1, z0 + u0, x1 - v0, z0 + u1];
    };
    const ud = (bw + W) / 2, at = (alongX ? x0 : z0) + (flip ? W - ud : ud), id = String(o.id ?? num);
    if (!o.open) {
      this.room(id, `Номер ${num}`, o.purpose ?? 'Закрытый номер: заперт, ручка дёргается.', [x0, z0, x1, z1], { kind: 'closed', number: num, extra: o.extra });
      this.link('door', cor, id, at, { n: num, shut: true }); return;
    }
    this.room(id, o.name ?? `Номер ${num}`, o.purpose, [cell(bw, 0, W, bd), cell(0, bd, W, D)], { number: num, scenes: o.scenes, extra: o.extra, ceil: o.ceil ?? this.look.ceil, h: o.h, falseWindow: { edge: { n: 's', s: 'n', w: 'e', e: 'w' }[side] } });
    this.room(id + '-bath', `Ванная ${num}`, 'Ванная с зеркалом при номере.', cell(0, 0, bw, bd), { ceil: 'tiles', h: o.h ?? 2.5, part: this.id(id), extra: o.extra });
    this.link('door', cor, id, at, { n: num, hinge: flip ? 'lo' : 'hi' });
    const v = bd / 2, across = side === 's' ? z1 - v : side === 'n' ? z0 + v : side === 'w' ? x0 + v : x1 - v; this.link('door', id, id + '-bath', across, { w: 0.8, into: 'a', hinge: side === 'n' || side === 'w' ? 'hi' : 'lo' });
  }
}
