// Skirting, rails and door surrounds. Every floor has its own set, so a corridor can be told from any other without a sign.
// s = height of the skirting; d = [from, to] what is done differently on the wall, in the tone 'dado'; c = [height, depth] of the
// moulding under the ceiling; r = strips that run round corridors and halls: [from, to, how far they stand out].
import { H2, edgeOf } from './layout.js';
const SETS = {
  f1: { s: 0.22, d: [0, 0.93], c: [0.09, 0.05], r: [[0.9, 0.97, 0.024]] },                                 // walnut skirting and one rail
  f2: { s: 0.12, d: [0, 1.31], c: [0.076, 0.04], r: [[1.28, 1.34, 0.022]] },                                // tiles up to the chest
  f3: { s: 0.14, d: [0, 0.89], c: [0.045, 0.022], r: [[0.86, 0.92, 0.022]] },                                // rail at the hip, portals at the bends
  f4: { s: 0.1, d: [1.99, 9], c: [0.05, 0.026], r: [[1.96, 2.02, 0.022]] },                                 // picture rail above the eyes
  f5: { s: 0.08, d: [0, 0.89], c: [0.037, 0.018], r: [[0.84, 0.94, 0.06]] },                                 // a handrail for patients
  f6: { s: 0.18, d: [0, 1.085], c: [0.08, 0.05], r: [[1.05, 1.12, 0.03], [1.18, 1.21, 0.026]] },             // double rail
  f7: { s: 0.28, d: [0, 0.96], r: [[0.4, 0.44, 0.02], [0.92, 1.0, 0.03]] },               // panelling
  f8: { s: 0.28, d: [0, 1.52], r: [[1.5, 1.54, 0.014]] },                                  // tall tile base
  f9: { s: 0.06, r: [] },                                                   // bare
  f10: { s: 0.1, d: [0, 1.395], c: [0.037, 0.018], r: [[1.38, 1.41, 0.012]] },                                // the edge of the oil paint
  f0: { s: 0.09, r: [] },
};
const D = 0.014, W = 0.05, PUBLIC = /\/(lifthall|lobby|hall|foyer|dining|waiting|lounge|garden|dance|bar|reading)$/;
export function trimOf(R) { if (R.kind !== 'room' && R.kind !== 'closed') return null; if (R.ceil === 'rock' || R.ceil === 'sky') return null; const t = SETS[R.area] ?? SETS.f0; const wide = R.corridor || PUBLIC.test(R.id); return { s: t.s, r: wide ? t.r : [], d: wide ? t.d : null, c: ['tiles', 'coffer', 'beams', 'rails', 'drapes'].includes(R.ceil) && !/-bath$/.test(R.id) ? t.c : null }; }

// is there wall at floor level right in the corner of cell c, on edge e, at the end u?
const cornerWall = (c, e, end) => { const g = edgeOf(c, e), u = end < 0 ? g.lo + H2 : g.hi - H2; return !c.holes[e].some((h) => h.lo - 1e-3 <= u && h.hi + 1e-3 >= u && h.Y0 - c.y < 0.3); };
const box = (M, g, u0, u1, y0, y1, n0, n1, tone, skip = '') => { const a = Math.min(n0, n1), b = Math.max(n0, n1), s = skip.replace('<', g.along === 'x' ? 'w' : 'n').replace('>', g.along === 'x' ? 'e' : 's').replace('|', g.along === 'x' ? (g.dir > 0 ? 'n' : 's') : g.dir > 0 ? 'w' : 'e'); if (u1 - u0 > 0.004 && y1 - y0 > 0.004) g.along === 'x' ? M.box(u0, y0, a, u1, y1, b, tone, s) : M.box(a, y0, u0, b, y1, u1, tone, s); };

// one free piece of wall [u0, u1] x [y0, y1] of edge e; `base` = the floor there
export function trimWall(M, t, c, e, g, u0, u1, y0, y1, base, roof) {
  const inY = g.fixed + g.dir * H2, lo = g.lo + H2, hi = g.hi - H2, round = (h) => (h.kind === 'door' || h.kind === 'lift' || h.kind === 'dummy' ? W : 0); const wide = (u) => t.c[1] > 0.03 && c.holes[e].some((h) => !round(h) && (Math.abs(h.lo - u) < 1e-3 || Math.abs(h.hi - u) < 1e-3)), strip = (a, b, d, up) => {
    let s = u0, f = u1; for (const h of c.holes[e]) { if (!round(h) || h.Y1 + W < a || h.Y0 > b) continue; if (Math.abs(h.hi - s) < 1e-3) s += W; if (Math.abs(h.lo - f) < 1e-3) f -= W; }
    if (g.along === 'z') { if (Math.abs(s - lo) < 1e-3 && cornerWall(c, 'n', e === 'w' ? -1 : 1)) s += d; if (Math.abs(f - hi) < 1e-3 && cornerWall(c, 's', e === 'w' ? -1 : 1)) f -= d; } // the walls along x go into the corners, these stop at them
    box(M, g, s, f, a, b, inY, inY + g.dir * d, 'trim', a === base ? '|b' : up ? `|${wide(u0) ? '' : '<'}${wide(u1) ? '' : '>'}` : '|'); };
  if (Math.abs(y0 - base) < 1e-3) strip(base, Math.min(base + t.s, y1), D); for (const [a, b, d] of t.r) if (y0 <= base + a && y1 >= base + b) strip(base + a, base + b, d); if (t.c && Math.abs(y1 - roof) < 1e-3 && y1 - y0 > 0.2) { strip(roof - t.c[0], roof - 0.0005, t.c[1], true); if (t.c[1] > 0.03) strip(roof - t.c[0] - 0.03, roof - t.c[0], t.c[1] * 0.5, true); }
}
// what goes round an opening on this side of the wall
export function trimHole(M, t, c, h, g, roof) {
  const inY = g.fixed + g.dir * H2, d = 0.022, lo = g.lo + H2, hi = g.hi - H2; if (h.kind === 'door' || h.kind === 'lift' || h.kind === 'dummy') {
    const y1 = Math.min(h.Y1 + 0.043, roof - 0.01), a = Math.max(lo, h.lo - W), b = Math.min(hi, h.hi + W); box(M, g, a, h.lo, h.Y0, y1, inY, inY + g.dir * d, 'trim', '|b'); box(M, g, h.hi, b, h.Y0, y1, inY, inY + g.dir * d, 'trim', '|b'); box(M, g, h.lo, h.hi, h.Y1 + 0.004, y1, inY, inY + g.dir * d, 'trim', '|<>'); return; }
  if (h.kind !== 'open' || h.Y0 - c.y > 0.3 || c.y2 != null) return; // the two sides of a wide opening
  for (const [u, s, wall] of [[h.lo, 1, h.lo - lo > 0.004], [h.hi, -1, hi - h.hi > 0.004]]) box(M, g, Math.min(u, u + s * D), Math.max(u, u + s * D), h.Y0, h.Y0 + t.s, g.fixed, inY + (wall ? g.dir * D : 0), 'trim', s > 0 ? '<b' : '>b');
}
