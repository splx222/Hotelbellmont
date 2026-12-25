import { Furnished } from '../../src/world/furnish.js';
import '../../src/world/rooms/index.js';
export const pieces = () => new Set(Object.getOwnPropertyNames(Furnished.prototype));
