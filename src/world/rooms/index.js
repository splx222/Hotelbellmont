// What stands in every room, one file per floor. An entry: who (who was here, told only by the things), find (useful, story or
// nothing: what a search is worth), what (what there is to find), second (what is different when he comes back), up (what the
// ceiling has to show), f(F) puts it all up. These notes are for us and for the tests; the game never shows them.
import '../small.js';
import '../keepsakes.js';
import '../items.js';
import '../machines.js';
import '../kit2.js';
import '../places.js';
import '../pieces.js';
import '../seats.js';
import '../cases.js';
import '../lamps.js';
import '../decor.js';
import '../dressing.js';
import '../walls.js';
import '../halls.js';
import { MORE } from './more.js';
import { MIDDLES } from './middles.js';
import '../finish.js';
import '../fixtures.js';
import f1 from './f01.js';
import f2 from './f02.js';
import f3 from './f03.js';
import f4 from './f04.js';
import f5 from './f05.js';
import f6 from './f06.js';
import f7 from './f07.js';
import f8 from './f08.js';
import f9 from './f09.js';
import f10 from './f10.js';
import f11 from './f11.js';
import out from './out.js';
import f0 from './f00.js';

const FLOORS = { f1, f2, f3, f4, f5, f6, f7, f8, f9, f10, f11, out, f0 };
// a bathroom belongs to its bedroom, and the room next to Daniel's (6.5) to that one
export const suiteOf = (id) => id.replace(/-bath$/, '').replace(/^(z\d+)\/n/, '$1/r');
export function specOf(R) { const zero = R.area?.[0] === 'z', key = R.furnish ?? R.id.split('/')[1]; const s = (zero ? FLOORS.f0 : FLOORS[R.area])?.[key] ?? null; const more = [MORE[R.id], MIDDLES[R.id]].filter(Boolean); return s && more.length ? { ...s, more: (F) => more.forEach((f) => f(F)) } : s; }
export { FLOORS };
