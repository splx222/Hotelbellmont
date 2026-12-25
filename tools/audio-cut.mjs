// Finds the lines in one long recording: the sound is cut at its silences into islands, and the islands are given to the lines in order, so that
// each line gets about as much time as its words need and the long silences fall between lines. No sound is changed here: only times come out.
const LETTER = 1 / 14; // seconds a letter takes, before the voice's own pace is known
export const weight = (t) => t.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5 * (t.match(/[,;:—]/g)?.length ?? 0) + 3 * (t.match(/[.!?…]/g)?.length ?? 0) + 2;
// rms: loudness every 10 ms. Gives [from, to] in seconds
export function islands(rms, { gap = 0.22, least = 0.06 } = {}) {
  const s = [...rms].sort((a, b) => a - b), floor = s[Math.floor(s.length * 0.12)], loud = s[Math.floor(s.length * 0.95)], on = Math.max(floor * 3.2, loud * 0.028, 1e-4), off = on * 0.6, out = []; let from = -1, still = 0;
  for (let i = 0; i <= rms.length; i++) { const v = i < rms.length ? rms[i] : 0; if (from < 0) { if (v > on) { from = i; still = 0; } } else if (v < off || i === rms.length) { if (++still * 0.01 >= gap || i === rms.length) { const to = i - still + 1; if ((to - from) * 0.01 >= least) out.push([from * 0.01, to * 0.01]); from = -1; } } else still = 0; } return out;
}
// Which islands belong to which line. Gives { cuts: [[from, to, doubt]], pace }: doubt over 1 means somebody should listen
export function align(isles, texts, { most = 14 } = {}) {
  const M = isles.length, N = texts.length; if (M < N) return { cuts: null, why: `${M} pieces of speech for ${N} lines` }; const W = texts.map(weight), talk = isles.reduce((s, [a, b]) => s + b - a, 0); let pace = Math.min(LETTER * 2, Math.max(LETTER * 0.5, talk / W.reduce((a, b) => a + b, 0))), best = null;
  const gaps = isles.slice(1).map((q, i) => q[0] - isles[i][1]), sorted = [...gaps].sort((a, b) => b - a), typical = N > 1 ? sorted[Math.floor((N - 1) / 2)] ?? 1 : 1; // how long a silence between two lines usually is
  for (let round = 0; round < 3; round++) {
    const cost = Array.from({ length: N + 1 }, () => new Float64Array(M + 1).fill(Infinity)), from = Array.from({ length: N + 1 }, () => new Int32Array(M + 1)); cost[0][0] = 0;
    for (let n = 1; n <= N; n++) for (let m = n; m <= M - (N - n); m++) { let dur = 0, inside = 0; for (let k = 1; k <= most && m - k >= n - 1; k++) { const q = isles[m - k]; dur += q[1] - q[0]; if (k > 1) { const g = gaps[m - k]; dur += Math.min(g, 0.5); inside += Math.min(1.6, g / typical) ** 2 * 2.2; } const c = cost[n - 1][m - k]; if (c === Infinity) continue; const r = Math.log((dur + 0.3) / (W[n - 1] * pace + 0.3)), e = m - k > 0 ? Math.max(0, 1 - gaps[m - k - 1] / typical) * 1.6 : 0, v = c + r * r * 3 + inside + e; if (v < cost[n][m]) { cost[n][m] = v; from[n][m] = m - k; } } }
    if (cost[N][M] === Infinity) return { cuts: null, why: 'the pieces cannot be given to the lines' }; const cuts = []; let m = M; for (let n = N; n > 0; n--) { const a = from[n][m]; cuts.unshift([a, m]); m = a; }
    best = cuts; let t = 0; for (const [a, b] of cuts) t += isles[b - 1][1] - isles[a][0]; pace = t / W.reduce((a, b) => a + b, 0);
  }
  return { pace, cuts: best.map(([a, b], n) => { const t0 = isles[a][0], t1 = isles[b - 1][1], r = Math.abs(Math.log((t1 - t0 + 0.3) / (W[n] * pace + 0.3))), before = a ? gaps[a - 1] : 9, inside = Math.max(0, ...gaps.slice(a, b - 1)); return [t0, t1, r * 1.1 + (inside > before * 0.8 ? 0.6 : 0)]; }) };
}
