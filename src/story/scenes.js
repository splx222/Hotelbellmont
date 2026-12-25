// The list of places a game can start in. Each one sets up its own whole world, so ?scene= and loading a save both work from
// any place. In phase 1 a scene is only its place: ?scene=3.4 opens the room where 3.4 will happen, ?scene=f8 a floor, ?scene=408 a room.
import { buildTestRoom } from '../world/testroom.js';
import { Hotel, data } from '../world/hotel.js';
import { LAB } from '../world/lab.js';
import { GuestLab } from '../creatures/testlab.js';
import { ListenerLab } from '../creatures/listenerlab.js';
import { MotherLab } from '../creatures/motherlab.js';

const Y = Object.fromEntries(data.floors.map((f) => [f.area, f.y]));
// a good spot in a room: beside its door, looking in; or the middle of its largest cell
const along = (c) => (c.r[2] - c.r[0] > c.r[3] - c.r[1] ? -Math.PI / 2 : Math.PI); // down the longer side
export function spot(id) {
  if (id === 'f11/cavity') return { x: 24.6, y: Y.f11, z: 3.2, yaw: -2.6 };
  const r = data.rooms.find((q) => q.id === id), L = data.links.find((l) => l.kind === 'door' && !l.welded && (l.b?.split('#')[0] === id || l.a.split('#')[0] === id)), base = Y[r.area], cell = (s) => data.rooms.find((q) => q.id === s.split('#')[0]).cells[+s.split('#')[1]];
  if (L) { const mine = L.b?.split('#')[0] === id, c = cell(mine ? L.b : L.a), s = (L.edge === 'n' || L.edge === 'w' ? 1 : -1) * (mine ? -1 : 1), a = cell(L.a), f = L.edge === 'n' ? a.r[1] : L.edge === 's' ? a.r[3] : L.edge === 'w' ? a.r[0] : a.r[2], m = (L.lo + L.hi) / 2, d = 0.75, X = L.edge === 'n' || L.edge === 's'; return { x: X ? m : f + s * d, y: base + c.y, z: X ? f + s * d : m, yaw: r.corridor ? along(c) : X ? (s > 0 ? Math.PI : 0) : s > 0 ? -Math.PI / 2 : Math.PI / 2 }; }
  const c = [...r.cells].sort((p, q) => (q.r[2] - q.r[0]) * (q.r[3] - q.r[1]) - (p.r[2] - p.r[0]) * (p.r[3] - p.r[1]))[0]; return { x: (c.r[0] + c.r[2]) / 2, y: base + (c.y2 != null ? (c.y + c.y2) / 2 : c.y), z: (c.r[1] + c.r[3]) / 2, yaw: along(c) };
}
const START = { x: 16, y: 0, z: 35.5, yaw: 0.35 }; // beside the car, the façade in front
const ZERO = { zero: true, x: 27.2, y: Y.f0, z: 11, yaw: Math.PI / 2 };
const hotel = (at) => (G, saved, own) => { G.stageHotel(new Hotel(G)); if (saved) G.hotel.restore(saved.world ?? {}, saved.player); else G.hotel.place(own ?? at); };

import { AT, ORDER } from './script.js';
import { Ride } from './ride.js';
import { Montage } from './montage.js';
export const SCENES = {
  arrival: { title: 'Двор перед отелем', setup: hotel(START) },
  test: { title: 'Пробная комната', setup(G) { G.stage(buildTestRoom(G)); G.player.restore({ x: 0, y: 0, z: 4, yaw: 0 }); } },
};
const floors = { out: 'causeway', f1: 'hall', f2: 'lifthall', f3: 'lifthall', f4: 'lifthall', f5: 'lifthall', f6: 'lifthall', f7: 'lifthall', f8: 'lifthall', f9: 'lifthall', f10: 'corridor', f11: 'descent' };
for (const [a, room] of Object.entries(floors)) { const f = data.floors.find((q) => q.area === a), at = a === 'out' ? { x: 14, y: 0, z: 147, yaw: 0 } : a === 'f11' ? { x: 15.2, y: Y.f10, z: -7, yaw: 0 } : a === 'f10' ? { x: -15.6, y: Y.f10, z: -6, yaw: -Math.PI / 2 } : a === 'f1' ? { x: 14, y: 0, z: 20, yaw: 0 } : { x: 0, y: f.y, z: -6.2, yaw: Math.PI }; SCENES[a] = { title: `Этаж ${f.n}: ${f.name}`, setup: hotel(at) }; void room; }
SCENES.out.title = 'Дорога по дамбе'; SCENES.f0 = { title: 'Нулевой этаж', setup: hotel(ZERO) };
for (const r of data.rooms) { for (const s of r.scenes ?? []) SCENES[s] ??= { title: `Сцена ${s}: ${r.name}`, place: true, setup: hotel(s === '0.2' ? START : s === '0.1' ? { x: 14, y: 0, z: 147, yaw: 0 } : spot(r.id)) }; if (r.number && r.kind !== 'closed') SCENES[r.number] ??= { title: r.name, setup: hotel(spot(r.id)) }; }
{ const plain = SCENES['0.1'].setup; SCENES['0.1'] = { title: 'Сцена 0.1: дорога', setup(G, saved, own) { if (G.nostory || G.me.free) return plain(G, saved, own); G.me.director.flags.riding = 1; G.stageHotel(new Hotel(G)); G.hotel.place({ x: 14, y: 0, z: 146, yaw: 0 }); G.film = new Ride(G); } }; }
SCENES['0.0'] = { title: 'Заставка', hotel: true, setup(G) { G.me.director.flags.riding = 1; G.stageHotel(new Hotel(G)); G.hotel.place({ x: 14, y: 0, z: 146, yaw: 0 }); G.film = new Montage(G); } };
for (const s of ['6.3', '6.4', '6.5', '6.6', '6.7', '7.1']) SCENES[s] ??= { title: `Сцена ${s}: нулевой этаж`, place: true, setup: hotel(ZERO) };
const lab = (at, make) => (G) => { G.stageHotel(new Hotel(G)); G.hotel.addLab(); G.hotel.place(at); if (typeof document !== 'undefined') G.hotel.creatures.push(new make(G)); };
SCENES.guest = { title: 'Пробная комната Постояльца', lab: true, setup: lab({ x: 1, y: LAB.y, z: 15.2, yaw: 0 }, GuestLab) };
SCENES.listener = { title: 'Пробная комната Слушателя', lab: true, setup: lab({ x: 3.4, y: LAB.y, z: 1.4, yaw: 3.9 }, ListenerLab) };
SCENES.mother = { title: 'Пробный бассейн Матери', lab: true, setup: lab({ x: 3, y: LAB.y, z: 10.4, yaw: -1.68, pitch: -0.36 }, MotherLab) };
for (const [s, at] of Object.entries(AT)) SCENES[s] ??= { title: `Сцена ${s}`, place: true, setup: hotel(at) }; for (const s of ORDER) if (!SCENES[s]) throw new Error('no place for scene ' + s);
for (const s of Object.values(SCENES)) if (!s.lab && s !== SCENES.test) s.hotel = true;
export const FIRST = 'arrival'; // where a new game begins
