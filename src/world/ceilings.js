// The ceilings: every kind is a real shape with places to hold on to, never a flat lid (B1, D4). r = the visible rectangle
// of the cell, H = height of the ceiling above the world's zero. Crossing bars differ in depth, so no two faces share a plane.
const steps = (lo, hi, want) => { const n = Math.max(1, Math.round((hi - lo) / want)), s = (hi - lo) / n; return Array.from({ length: n + 1 }, (_, i) => lo + i * s); };
const inner = (a) => a.slice(1, -1);
const longX = (r) => r.x1 - r.x0 >= r.z1 - r.z0;
const lid = (M, r, H, tone = 'ceil') => M.Y(H, r.x0, r.x1, r.z0, r.z1, -1, tone);
// bars across the room at the given places; `ends`: the two ends touch the walls and are not drawn
function barsX(M, r, zs, w, y0, y1, tone) { for (const z of zs) M.box(r.x0, y0, z - w / 2, r.x1, y1, z + w / 2, tone, 'wet'); }
function barsZ(M, r, xs, w, y0, y1, tone) { for (const x of xs) M.box(x - w / 2, y0, r.z0, x + w / 2, y1, r.z1, tone, 'nst'); }

export const DROP = { coffer: 0.4, beams: 0.26, tiles: 0.03, pipes: 0.34, hoods: 0.9, rails: 0.2, drapes: 0.6, stucco: 0.14, glass: 0.3, boards: 0.05, padded: 0.12, rock: 0.5, ribs: 0.12, stair: 0 }; // how far each kind hangs down

export const CEIL = {
  coffer(M, r, H) { lid(M, r, H); barsX(M, r, inner(steps(r.z0, r.z1, 2.6)), 0.3, H - 0.4, H, 'trim'); barsZ(M, r, inner(steps(r.x0, r.x1, 2.6)), 0.26, H - 0.34, H, 'trim'); },
  beams(M, r, H) { lid(M, r, H); if (longX(r)) { barsZ(M, r, inner(steps(r.x0, r.x1, 2.2)), 0.2, H - 0.26, H, 'trim'); } else barsX(M, r, inner(steps(r.z0, r.z1, 2.2)), 0.2, H - 0.26, H, 'trim'); },
  tiles(M, r, H, rnd, room) { // hung tiles; some sag, and on worn floors some are gone and show the space above
    const xs = steps(r.x0, r.x1, 0.6), zs = steps(r.z0, r.z1, 0.6), gone = room.missing ?? 0;
    for (let j = 0; j < zs.length - 1; j++) { let from = 0; for (let i = 0; i < xs.length; i++) { const q = i < xs.length - 1 ? rnd() : 0, hole = i < xs.length - 1 && q < gone, sag = i < xs.length - 1 && !hole && q > 0.985; if (i < xs.length - 1 && !hole && !sag) continue; if (i > from) M.Y(H, xs[from], xs[i], zs[j], zs[j + 1], -1, 'ceil'); from = i + 1; const a = xs[i], b = xs[i + 1], c = zs[j], d = zs[j + 1];
      if (hole) { M.X(a, c, d, H, H + 0.4, 1, 'dark'); M.X(b, c, d, H, H + 0.4, -1, 'dark'); M.Z(c, a, b, H, H + 0.4, 1, 'dark'); M.Z(d, a, b, H, H + 0.4, -1, 'dark'); M.Y(H + 0.4, a, b, c, d, -1, 'dark'); } else if (sag) { M.X(a, c, d, H, H + 0.02, 1, 'dark'); M.X(b, c, d, H, H + 0.02, -1, 'dark'); M.Z(c, a, b, H, H + 0.02, 1, 'dark'); M.Z(d, a, b, H, H + 0.02, -1, 'dark'); M.Y(H + 0.02, a, b, c, d, -1, 'dark'); M.quad([a, H, c], [b, H - 0.02, c], [b, H - 0.05, d], [a, H, d], 'ceil'); } } }
    barsX(M, r, inner(zs), 0.035, H - 0.03, H - 0.001, 'bar'); barsZ(M, r, inner(xs), 0.035, H - 0.022, H - 0.001, 'bar');
  },
  pipes(M, r, H, rnd) {
    lid(M, r, H); const lx = longX(r), a0 = lx ? r.x0 : r.z0, a1 = lx ? r.x1 : r.z1, b0 = lx ? r.z0 : r.x0, b1 = lx ? r.z1 : r.x1; let b = b0 + 0.2;
    for (const [rad, gap] of [[0.11, 0.3], [0.06, 0.2], [0.05, 0]]) { M.pipe(lx ? 'x' : 'z', a0, a1, b, H - 0.05 - rad, rad, rnd() < 0.5 ? 'trim' : 'bar'); b += rad + gap; }
    if (b1 - b0 > 2.6) M.pipe(lx ? 'x' : 'z', a0, a1, b1 - 0.25, H - 0.2, 0.14, 'trim');
    const at = steps(a0, a1, 2.4).slice(1, -1); if (lx) barsZ(M, r, at, 0.06, H - 0.34, H - 0.3, 'bar'); else barsX(M, r, at, 0.06, H - 0.34, H - 0.3, 'bar');
  },
  hoods(M, r, H) { CEIL.beams(M, r, H); const cz = (r.z0 + r.z1) / 2; for (const s of [-1, 1]) { const z = cz + s * (r.z1 - r.z0) * 0.22, x0 = r.x0 + 1.6, x1 = r.x1 - 1.6; M.box(x0, H - 0.9, z - 0.6, x1, H - 0.27, z + 0.6, 'trim', 'b'); M.Y(H - 0.6, x0 + 0.01, x1 - 0.01, z - 0.59, z + 0.59, -1, 'dark'); M.box((x0 + x1) / 2 - 0.3, H - 0.27, z - 0.3, (x0 + x1) / 2 + 0.3, H, z + 0.3, 'bar', 'tb'); } },
  rails(M, r, H) { lid(M, r, H); const lx = longX(r), w = lx ? r.z1 - r.z0 : r.x1 - r.x0, c = lx ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2, o = Math.min(1.4, w * 0.25); (lx ? barsX : barsZ)(M, r, [c - o, c + o], 0.06, H - 0.2, H - 0.13, 'trim'); (lx ? barsZ : barsX)(M, r, inner(steps(lx ? r.x0 : r.z0, lx ? r.x1 : r.z1, 1.8)), 0.05, H - 0.13, H - 0.09, 'bar'); },
  drapes(M, r, H, rnd) { // cloth hung in folds from wall to wall
    lid(M, r, H, 'dark'); const lx = longX(r), at = steps(lx ? r.x0 : r.z0, lx ? r.x1 : r.z1, 1.1); const b0 = lx ? r.z0 : r.x0, b1 = lx ? r.z1 : r.x1, d = Math.min(0.6, (H - r.y) * 0.13);
    for (let i = 0; i < at.length - 1; i++) { const a = at[i], c = at[i + 1], m = (a + c) / 2, low = H - d * (0.7 + 0.3 * rnd()), top = H - 0.08, P = (u, y, v) => (lx ? [u, y, v] : [v, y, u]); const f = (u0, y0, u1, y1) => { const q = [P(u0, y0, b0), P(u1, y1, b0), P(u1, y1, b1), P(u0, y0, b1)]; if (!lx) q.reverse(); M.quad(...q, 'ceil'); }; const q1 = a + (c - a) * 0.22, q2 = a + (c - a) * 0.78, mid = low + (top - low) * 0.25; f(a, top, q1, mid); f(q1, mid, m, low); f(m, low, q2, mid); f(q2, mid, c, top); }
  },
  stucco(M, r, H) {
    lid(M, r, H); const w = 0.16, y = H - 0.14; M.box(r.x0, y, r.z0, r.x1, H, r.z0 + w, 'trim', 'wetn'); M.box(r.x0, y, r.z1 - w, r.x1, H, r.z1, 'trim', 'wets'); M.box(r.x0, y, r.z0 + w, r.x0 + w, H, r.z1 - w, 'trim', 'wtns'); M.box(r.x1 - w, y, r.z0 + w, r.x1, H, r.z1 - w, 'trim', 'etns');
    const lx = longX(r); for (const s of steps(lx ? r.x0 : r.z0, lx ? r.x1 : r.z1, 4).slice(0, -1).map((v, i, a) => v + ((a[1] ?? (lx ? r.x1 : r.z1)) - a[0]) / 2)) { const x = lx ? s : (r.x0 + r.x1) / 2, z = lx ? (r.z0 + r.z1) / 2 : s, a = 0.42; M.box(x - a, H - 0.05, z - a, x + a, H, z + a, 'trim', 't'); M.box(x - a * 0.6, H - 0.09, z - a * 0.6, x + a * 0.6, H - 0.05, z + a * 0.6, 'trim', 't'); }
  },
  glass(M, r, H) { lid(M, r, H, 'dark'); barsX(M, r, inner(steps(r.z0, r.z1, 2)), 0.1, H - 0.3, H, 'trim'); barsZ(M, r, inner(steps(r.x0, r.x1, 2)), 0.08, H - 0.24, H, 'trim'); },
  boards(M, r, H) { lid(M, r, H, 'dark'); const zs = steps(r.z0, r.z1, 0.2); for (let i = 0; i < zs.length - 1; i++) M.box(r.x0, H - 0.05, zs[i] + 0.012, r.x1, H, zs[i + 1] - 0.012, 'ceil', 'wet'); },
  padded(M, r, H) { lid(M, r, H, 'dark'); const xs = steps(r.x0, r.x1, 0.8), zs = steps(r.z0, r.z1, 0.8); for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) { const a = xs[i] + 0.02, b = xs[i + 1] - 0.02, c = zs[j] + 0.02, d = zs[j + 1] - 0.02, y = H - 0.06, k = H - 0.12, e = 0.14; M.box(a, y, c, b, H, d, 'ceil', 'tb'); M.Y(k, a + e, b - e, c + e, d - e, -1, 'ceil'); M.quad([a, y, c], [b, y, c], [b - e, k, c + e], [a + e, k, c + e], 'ceil'); M.quad([b, y, d], [a, y, d], [a + e, k, d - e], [b - e, k, d - e], 'ceil'); M.quad([a, y, d], [a, y, c], [a + e, k, c + e], [a + e, k, d - e], 'ceil'); M.quad([b, y, c], [b, y, d], [b - e, k, d - e], [b - e, k, c + e], 'ceil'); } },
  ribs(M, r, H) { lid(M, r, H); if (longX(r)) barsZ(M, r, inner(steps(r.x0, r.x1, 1)), 0.12, H - 0.12, H, 'trim'); else barsX(M, r, inner(steps(r.z0, r.z1, 1)), 0.12, H - 0.12, H, 'trim'); },
  rock(M, r, H, rnd, room, topAt) { // uneven stone; it meets the walls at their top, so no slit is left
    const big = H - r.y > 12, st = big ? 2.6 : 0.8, amp = big ? 4 : 0.45, xs = steps(r.x0, r.x1, st), zs = steps(r.z0, r.z1, st), g = xs.map((x, i) => zs.map((z, j) => topAt(x, z) - (i && j && i < xs.length - 1 && j < zs.length - 1 ? amp * (0.15 + 0.85 * rnd()) : 0)));
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) M.quad([xs[i], g[i][j], zs[j]], [xs[i + 1], g[i + 1][j], zs[j]], [xs[i + 1], g[i + 1][j + 1], zs[j + 1]], [xs[i], g[i][j + 1], zs[j + 1]], 'rock');
  },
};
