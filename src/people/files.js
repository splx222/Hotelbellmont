// The people and the creatures as files, packed into the script itself so that they also load from the double-clicked index.html. Only main.js reads
// this list (and hands it to people.js): the tests that walk without a browser do without people.
const all = import.meta.glob(['./models/*.glb', '../creatures/models/*.glb'], { query: '?url&inline', import: 'default', eager: true });
export const FILES = Object.fromEntries(Object.entries(all).map(([k, v]) => [k.slice(k.lastIndexOf('/') + 1, -4), v]));
