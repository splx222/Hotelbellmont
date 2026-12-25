// The oil paintings and old photographs on the walls (assets-src/art), packed into the script so that they also load from the
// double-clicked index.html (as people/files.js). Only main.js reads this.
const all = import.meta.glob('./*.webp', { query: '?url&inline', import: 'default', eager: true });
export const ART = Object.fromEntries(Object.entries(all).map(([k, v]) => [k.slice(k.lastIndexOf('/') + 1, -5), v]));
