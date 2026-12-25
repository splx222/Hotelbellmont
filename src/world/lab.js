// Test rooms of the creatures (phase 6C). They are not on any plan: a few rooms high over the island, made of the same walls, doors and
// ceilings as the hotel, with everything the Guest has to be able to cross: floor, wall, beams, tiles, pipes, a gap over a door, a vent.
import { Floor } from './floors/common.js';
import { compile } from './compile.js';
import { CEIL, DROP } from './ceilings.js';
import { FLOORS } from './rooms/index.js';

export const LAB = { y: 60, h: 2.6, hall: { x: 1, z0: 0, z1: 16 }, pipe: { y: 60 + 1.95, z: 4.4, r: 0.085, x0: -6.9, x1: -0.1 }, duct: { z: 9, y0: 60 + 2.64, y1: 60 + 3.2 }, holes: [[1, 9], [-3.5, 9]], door: { z: 3.2 }, water: 60 - 0.06 };
const HOLE = 0.32; // half of a vent's opening
// a flat ceiling with square openings in it
function lid(M, r, H, holes, tone = 'ceil') { const on = holes.filter(([x, z]) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1); if (!on.length) { M.Y(H, r.x0, r.x1, r.z0, r.z1, -1, tone); return; } const [x, z] = on[0], a = HOLE; M.Y(H, r.x0, r.x1, r.z0, z - a, -1, tone); M.Y(H, r.x0, r.x1, z + a, r.z1, -1, tone); M.Y(H, r.x0, x - a, z - a, z + a, -1, tone); M.Y(H, x + a, r.x1, z - a, z + a, -1, tone); const y = H + 0.04; M.X(x - a, z - a, z + a, H, y, 1, 'dark'); M.X(x + a, z - a, z + a, H, y, -1, 'dark'); M.Z(z - a, x - a, x + a, H, y, 1, 'dark'); M.Z(z + a, x - a, x + a, H, y, -1, 'dark'); for (const [x0, x1, z0, z1] of [[x - a - 0.05, x + a + 0.05, z - a - 0.05, z - a], [x - a - 0.05, x + a + 0.05, z + a, z + a + 0.05], [x - a - 0.05, x - a, z - a, z + a], [x + a, x + a + 0.05, z - a, z + a]]) M.box(x0, H - 0.018, z0, x1, H - 0.0005, z1, 'trim', 't'); }
const steps = (lo, hi, w) => { const n = Math.max(1, Math.round((hi - lo) / w)); return Array.from({ length: n - 1 }, (_, i) => lo + ((hi - lo) * (i + 1)) / n); };
// bars that stop at the vent
function bars(M, r, H, holes, along, at, w, d) { for (const c of at) { const cut = holes.filter(([x, z]) => (along === 'x' ? x > r.x0 && x < r.x1 && Math.abs(z - c) < HOLE + 0.06 + w / 2 : z > r.z0 && z < r.z1 && Math.abs(x - c) < HOLE + 0.06 + w / 2)), lo = along === 'x' ? r.x0 : r.z0, hi = along === 'x' ? r.x1 : r.z1, P = [lo, ...cut.flatMap(([x, z]) => [(along === 'x' ? x : z) - HOLE - 0.06, (along === 'x' ? x : z) + HOLE + 0.06]), hi]; for (let i = 0; i < P.length; i += 2) if (P[i + 1] - P[i] > 0.01) along === 'x' ? M.box(P[i], H - d, c - w / 2, P[i + 1], H - 0.0008, c + w / 2, d > 0.1 ? 'trim' : 'bar', 't') : M.box(c - w / 2, H - d, P[i], c + w / 2, H - 0.0008, P[i + 1], d > 0.1 ? 'trim' : 'bar', 't'); } }
CEIL.labtiles = (M, r, H) => { lid(M, r, H, LAB.holes); bars(M, r, H, LAB.holes, 'x', steps(r.z0, r.z1, 0.6), 0.035, 0.03); bars(M, r, H, LAB.holes, 'z', steps(r.x0, r.x1, 0.6), 0.035, 0.022); }; DROP.labtiles = 0.03;
CEIL.labbeams = (M, r, H) => { // beams, and over the ceiling the duct that leads to the corridor
  lid(M, r, H, LAB.holes); bars(M, r, H, LAB.holes, 'z', steps(r.x0, r.x1, 1.75), 0.2, 0.22); const D = LAB.duct, x0 = -4.1, x1 = 1.6, z0 = D.z - 0.5, z1 = D.z + 0.5, a = HOLE, [h1, h0] = LAB.holes.map((h) => h[0]); M.Y(D.y1, x0, x1, z0, z1, -1, 'dark'); M.X(x0, z0, z1, D.y0, D.y1, 1, 'dark'); M.X(x1, z0, z1, D.y0, D.y1, -1, 'dark'); M.Z(z0, x0, x1, D.y0, D.y1, 1, 'dark'); M.Z(z1, x0, x1, D.y0, D.y1, -1, 'dark'); M.Y(D.y0, x0, x1, z0, D.z - a, 1, 'dark'); M.Y(D.y0, x0, x1, D.z + a, z1, 1, 'dark'); for (const [p, q] of [[x0, h0 - a], [h0 + a, h1 - a], [h1 + a, x1]]) M.Y(D.y0, p, q, D.z - a, D.z + a, 1, 'dark'); for (let x = x0 + 0.55; x < x1 - 0.2; x += 0.95) { M.box(x, D.y0, z0, x + 0.03, D.y1, z0 + 0.025, 'bar', 'btn'); M.box(x, D.y0, z1 - 0.025, x + 0.03, D.y1, z1, 'bar', 'bts'); M.box(x, D.y1 - 0.025, z0 + 0.025, x + 0.03, D.y1, z1 - 0.025, 'bar', 'tns'); } };
DROP.labbeams = 0.1;
CEIL.labpipes = (M, r, H, rnd, R) => { CEIL.pipes(M, r, H, rnd, R); const p = LAB.pipe; M.pipe('x', p.x0, p.x1, p.z, p.y, p.r, 'trim'); for (const x of [-6, -3.45, -0.9]) { M.box(x - 0.012, p.y + p.r - 0.01, p.z - 0.012, x + 0.012, H, p.z + 0.012, 'bar', 'bt'); M.box(x - 0.025, p.y - p.r - 0.006, p.z - p.r - 0.006, x + 0.025, p.y + p.r + 0.006, p.z + p.r + 0.006, 'bar'); } }; DROP.labpipes = 0.34;

const E = Math.PI / 2;
const SPECS = { // so that it has something to climb over, and one sees how big it is
  a: { f(F) { F.workbench(F.w(1.8), { w: 1.7 }); F.lockers(F.n(-5.2), { n: 4, w: 0.36 }); F.chair(F.p(-1.6, 5.4, 2.4)); } },
  b: { f(F) { F.bed(F.p(-5.6, 11.6, E), { w: 1 }); F.nightstand(F.w(9.9)); F.armchair(F.p(-1.4, 11.9, 2.4)); F.lamp(F.nightstand(F.w(12.6)).on(0), { h: 0.4 }); } },
  hall: { f(F) { F.wallLamp(F.w(1.4, 0, 1.75)); F.wallLamp(F.e(7, 0, 1.75)); F.wallLamp(F.w(14, 0, 1.75)); } },
  dark: { f(F) { F.lockers(F.e(1.4), { n: 3, w: 0.36 }); F.shelf(F.s(6.6), { w: 1.6, h: 1.8, rows: [['tin', 'tin'], ['spool', 'tin'], ['tin']] }); F.lay(F.p(4.6, 2.4, 0.6), 'spanner'); } },
  pool: { finish: false, f(F) { F.water(4.41, 6.0, 11.9, 15.9, LAB.water); F.lounger(F.p(3.0, 14.9, E), { c: 'white', pad: 'cloth' }); F.wallLamp(F.n(8, 0, 1.9)); F.wallLamp(F.s(8, 0, 1.9)); F.wallLamp(F.e(11, 0, 1.9)); } },
};
export function labData() {
  const F = new Floor('lab', 'Пробные комнаты существ', LAB.y, { h: LAB.h, ceil: 'labtiles' });
  F.room('hall', 'Пробный коридор', 'Здесь существо видно за двенадцать метров.', [0, 0, 2, 16], { corridor: true }); F.room('a', 'Пробная комната с трубами', 'Трубы, стены и щель над дверью.', [-7, 0, 0, 6.5], { ceil: 'labpipes' }); F.room('b', 'Пробная комната с балками', 'Балки и решётка вентиляции.', [-7, 6.5, 0, 13], { ceil: 'labbeams' });
  F.room('dark', 'Пробная комната Слушателя', 'Тёмный угол, чтобы слушать.', [2, 0, 8, 5.9]); F.room('pool', 'Пробный бассейн', 'Вода, чтобы увидеть в ней.', [[2, 5.9, 4.4, 16], [4.4, 5.9, 12, 16, { y: -0.45, h: 4.05 }]], { ceil: 'glass', h: 3.6, vents: false, props: [{ t: 'box', b: [4.4, -0.45, 9.6, 4.75, -0.22, 12], shade: 'step', solid: true }] });
  F.door('hall', 'a', LAB.door.z); F.door('hall', 'b', 11.6, { into: 'b' }); F.door('hall', 'dark', 1.6); F.door('hall', 'pool', 13.4); F.open('a', 'b', { from: -6, to: -4, h: 2.2 });
  const zero = null, d = compile([F], zero); for (const r of d.rooms) { delete r.vents; if (r.id === 'flab/pool') r.lamps = r.lamps.slice(0, 2); } Object.assign(FLOORS, { flab: SPECS }); return d;
}
// where the vents are, for the Guest's roads. The rooms themselves have no grille there: the way is open
export function vents(layout) { for (const [i, id] of [[0, 'flab/hall'], [1, 'flab/b']]) layout.rooms.get(id).vents = [LAB.holes[i]]; }
