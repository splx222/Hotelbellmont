// Daniel's notes on what lives here (C2): written a few seconds after he has seen it, struck out when he sees the proof.
import { FIELD } from '../data/field.js';
import { DIRECTOR } from '../data/tuning.js';

export class Field {
  constructor(X) { this.X = X; this.pages = {}; /* creature: { floor, keys, out } */ this.due = []; }
  has(c, k) { return !!this.pages[c]?.keys.includes(k); }
  // he has just seen it do that
  saw(c, k) { if (!FIELD[c]?.notes[k]) throw new Error(`no note ${c} ${k}`); if (this.has(c, k) || this.due.some((q) => q.c === c && q.k === k)) return; const a = this.X.H?.area ?? 'f1'; this.due.push({ c, k, t: DIRECTOR.note, floor: a[0] === 'z' ? 0 : +a.slice(1) || 1 }); }
  // and here is the proof that it isn't so
  cross(c, k) { this.due = this.due.filter((q) => q.c !== c || q.k !== k); const p = this.pages[c]; if (!p?.keys.includes(k) || p.out.includes(k)) return; p.out.push(k); this.news(); }
  write(c, k, floor) { const p = (this.pages[c] ??= { floor, keys: [], out: [] }); if (!p.keys.includes(k)) p.keys.push(k); this.news(); }
  news() { const D = this.X.D; D.newNote = true; D.G.audio.play?.('pencil', { vol: 0.3 }); }
  update(dt) { for (const q of [...this.due]) if ((q.t -= dt) <= 0) { this.due.splice(this.due.indexOf(q), 1); this.write(q.c, q.k, q.floor); } }
  snapshot() { for (const q of this.due) (this.pages[q.c] ??= { floor: q.floor, keys: [], out: [] }).keys.push(q.k); this.due = []; return structuredClone(this.pages); }
  restore(s) { this.pages = structuredClone(s ?? {}); this.due = []; }
}
