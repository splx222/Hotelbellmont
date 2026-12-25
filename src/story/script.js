// All scenes in one list, the order of the main ones, and where each of them begins when it is asked for by name (?scene=).
import { PROLOGUE } from './prologue.js';
import { CH1 } from './ch1.js';
import { CH2 } from './ch2.js';
import { CH3 } from './ch3.js';
import { CH4 } from './ch4.js';
import { FLOOR7 } from './floor7.js';
import { CH5 } from './ch5.js';
import { CH6 } from './ch6.js';
import { FINALE } from './finale.js';
import { OPTIONAL } from './optional.js';
import { data } from '../world/hotel.js';

export const SCRIPT = [...PROLOGUE, ...CH1, ...CH2, ...CH3, ...CH4, ...FLOOR7, ...CH5, ...CH6, ...FINALE, ...OPTIONAL];
{ const seen = new Set(); for (const C of SCRIPT) { if (seen.has(C.id)) throw new Error('scene twice: ' + C.id); seen.add(C.id); } }
export const ORDER = ['0.1', '0.2', '0.3', '0.4', '0.5', '1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '2.1', '2.2', '2.3', '2.4', '2.5', '3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '4.1', '4.2', '4.3', '4.4', '4.4a', '4.5', 'E6', '5.1', '5.2', '5.3', '5.3a', '5.4', '5.5', '6.0', '6.1', '6.2', '6.3', '6.4', '6.5', '6.6', '6.7', '7.1', '7.1a', '7.2', '7.3'];
const y = Object.fromEntries(data.floors.map((f) => [f.area, f.y])), at = (area, x, z, yaw = 0) => ({ x, y: y[area], z, yaw }), E = Math.PI / 2, zero = { zero: true, x: 27.2, y: y.f0, z: 11, yaw: E };
// a place that belongs to the scene, where the middle of its room wouldn't do (story/scenes.js has that)
export const AT = {
  '0.3': at('f1', 14, 19, 0), '0.4': at('f1', 9, 6.8, -E), '0.5': at('f1', 21, -4, 0), '1.1': at('f1', 1.6, -4.6, 0.9), '1.2': at('f9', 1.6, -5.6, Math.PI), '1.3': at('f9', 2.1, 3, Math.PI), '1.4': at('f9', 4.6, 4.4, -E), '1.5': at('f9', 2.1, 1.6, Math.PI), '1.6': at('f9', -1, 3.2, -E), '1.7': at('f9', -27.4, -5.8, E),
  '2.1': at('f3', 2.6, -6, Math.PI), '2.2': at('f3', 13.4, -2, -E), '2.5': at('f3', -3, 16.6, Math.PI), '3.1': at('f9', 0, -6.2, Math.PI), '3.5': at('f9', -8.2, 6.8, 0), '3.6': at('f1', 14, 12, 1.2), '4.1': at('f8', 0, -6.2, Math.PI), '4.5': at('f8', -8.4, 10, Math.PI), E6: at('f7', 8, 15.8, E), '5.2': at('f10', 10, 6, Math.PI),
  '5.4': at('f10', -10.6, 13.1, -E), '6.1': { x: 24.6, y: y.f11, z: 3.2, yaw: -2.6 }, '6.3': zero, '6.4': { ...zero, deep: 2 }, '6.5': { ...zero, deep: 4 }, '6.6': { ...zero, deep: 4 }, '6.7': { ...zero, deep: 4 }, '7.1': zero, '7.1a': zero, '7.2': at('f1', 24.6, 11, E), '7.3': at('f1', 5.7, 8.9, E),
};
// a floor or a room instead of a scene: how far the story is then
const FLOOR = { out: '0.2', f1: '0.3', f9: '1.2', f2: '2.1', f3: '2.1', f4: '2.1', f5: '4.1', f6: '4.1', f8: '4.1', f7: 'E6', f10: '5.1', f11: '6.0', f0: '6.3', zero: '6.3' };
const LATER = { 'E10.1': '2.1', 'E10.2': '2.1', 'E10.3': '3.1', 'E10.4': '4.1', 'E10.5': '5.1', '4.4a': '4.4' };
export const RINGS_AT = (id) => (id === 'arrival' ? '0.2' : LATER[id] ?? FLOOR[/^\d{3}$/.test(id) ? 'f' + id[0] : id[0] === 'z' ? 'zero' : id] ?? null);
