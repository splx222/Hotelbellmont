// Phase 4: the hotel as a game. The bot plays it from the car to the old lift with keys, fuses and panels, in several orders.
import test from 'node:test';
import assert from 'node:assert/strict';
import { game } from './headless.mjs';
import { Person } from '../person.js';
import { FIRST } from '../../src/story/scenes.js';

// rings 2 and 4 can be walked in any order (B3): what is worth doing on each floor
const G_ = (B) => B.me.story?.on; // with the script, 5.5 comes first
const FLOOR = {
  f2: (B) => { B.take('card'); B.take('battery-2'); }, f3: (B) => { B.go('f3/311'); B.readDoc('notes311'); }, f4: (B) => { B.take('fuse-421'); B.go('f4/408'); },
  f5: (B) => { B.go('f5/ward'); B.readDoc('n6'); B.take('keys-pharmacy'); B.take('painkiller-1'); }, f6: (B) => { B.take('battery-5'); B.go('f6/auditorium'); }, f8: (B) => { B.fix('water'); B.go('f8/children'); B.wait(1.5); },
};
export function play(B, two, four) {
  B.take('folder'); B.take('multimeter'); B.take('battery-1'); B.take('fuse-switch'); B.fix('lower'); for (const f of two) FLOOR[f](B); B.take('pliers'); B.fix('main'); for (const f of four) FLOOR[f](B); B.take('keys-seven'); B.go('f7/701'); B.take('keys-manager'); B.go('f10/manager'); B.readDoc('diary'); B.go('f10/photographs'); if (G_(B)) B.until(() => B.me.facts.has('tunnel'), 300, 'the door to the tunnel'); else B.wait(9); assert.ok(B.me.facts.has('tunnel')); B.go('f11/camp'); B.take('cable-camp'); B.take('fuse-camp'); B.fix('old');
  const O = B.H.lifts.O, L = O.at.L; B.go('f11/cavity'); B.ride(O, L, O.stops.find((s) => s.n === 0)); assert.equal(B.me.facts.has('zero') || B.H.locate().area[0], true && (B.me.facts.has('zero') || 'z'));
}
const ORDERS = [['f2', 'f3', 'f4'], ['f4', 'f3', 'f2'], ['f3', 'f2', 'f4']], FOUR = [['f5', 'f6', 'f8'], ['f8', 'f5', 'f6'], ['f6', 'f8', 'f5']], n = process.env.ORDER === 'all' ? -1 : +process.env.ORDER;
if (process.env.ORDER !== 'none') for (const i of Number.isInteger(n) && process.env.ORDER ? [n].filter((q) => q >= 0) : [0, 1, 2]) test(`from the car to the old lift: ${ORDERS[i].join(' ')}, then ${FOUR[i].join(' ')}`, () => { const G = game(FIRST, i + 1, { free: false }), B = new Person(G, { log: process.env.LOG ? console.log : null }); try { play(B, ORDERS[i], FOUR[i]); } catch (e) { e.message += `\n   at ${B.time.toFixed(0)} s, has ${[...B.me.taken]}, knows ${[...B.me.facts]}`; throw e; } console.log(`   ${(B.time / 60).toFixed(1)} minutes`); assert.ok(B.me.goals().every((g) => g.done || g.id === 'zero'), JSON.stringify(B.me.goals().filter((g) => !g.done))); });

// free: the doors are open, so only the reaching is tested here
import { PLACED, PAPERS, KINDS, kindOf } from '../../src/data/items.js';
if (process.env.ORDER === undefined || process.env.ORDER === 'all') test('every thing can be taken and every paper read by hand', () => {
  const bad = []; let n = 0; for (const f of ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11']) { const G = game(f, 1, { free: true }), B = new Person(G); G.hotel.still = true; G.me.falls = 1; /* his own card at the doctor's comes with the first collapse (SAFE-5) */ G.me.refresh(); const jobs = [...Object.entries(PAPERS).filter(([, [r]]) => r.startsWith(f + '/')).map(([d]) => [d, () => { for (const [w, k] of [['register1', 'regline'], ['register2', 'lastpage'], ['elliot', 'elliotnote'], ['n3', 'notebook']]) G.me.director.turn(k, w === d); /* papers that come with their scene */ B.readDoc(d); }]), ...Object.entries(PLACED).filter(([, r]) => r.startsWith(f + '/')).map(([id]) => [id, () => { const k = kindOf(id); if (KINDS[k].max) for (const t of [...B.me.taken]) if (kindOf(t) === k) { B.me.taken.delete(t); B.me.taken.add('gone-' + t); } B.take(id); }])]; for (const [name, f2] of jobs) { n++; if (B.me.taken.has(name)) B.me.taken.delete(name), B.me.refresh(); try { f2(); } catch (e) { bad.push(`${name}: ${e.message}`); } } } console.log(`   ${n} things and papers`); assert.deepEqual(bad, []); });
