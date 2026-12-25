// How loud a sound is to the ear (ITU-R BS.1770): highs count more, very low notes hardly at all, silences don't count. Works in node and in Chrome.
globalThis.LOUD = (() => {
  const biq = (x, [b0, b1, b2, a1, a2]) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
  const shelf = (sr) => { const K = Math.tan((Math.PI * 1681.974450955533) / sr), Q = 0.7071752369554196, V = 10 ** (3.999843853973347 / 20), B = V ** 0.4996667741545416, a = 1 + K / Q + K * K; return [(V + (B * K) / Q + K * K) / a, (2 * (K * K - V)) / a, (V - (B * K) / Q + K * K) / a, (2 * (K * K - 1)) / a, (1 - K / Q + K * K) / a]; };
  const high = (sr) => { const K = Math.tan((Math.PI * 38.13547087602444) / sr), Q = 0.5003270373238773, a = 1 + K / Q + K * K; return [1, -2, 1, (2 * (K * K - 1)) / a, (1 - K / Q + K * K) / a]; };
  const weigh = (x, sr) => biq(biq(x, shelf(sr)), high(sr)), dB = (p) => -0.691 + 10 * Math.log10(Math.max(1e-10, p));
  const blocks = (x, sr, win, hop) => { const y = weigh(x, sr), n = Math.floor(win * sr), h = Math.floor(hop * sr), P = []; if (y.length <= n) { let e = 0; for (const v of y) e += v * v; return [e / n]; } for (let i = 0; i + n <= y.length; i += h) { let e = 0; for (let k = i; k < i + n; k++) e += y[k] * y[k]; P.push(e / n); } return P; };
  return {
    // all of it together, without its silences: right for speech, music and what runs on
    whole(x, sr) { const P = blocks(x, sr, 0.4, 0.1), a = P.filter((p) => dB(p) > -70); if (!a.length) return -70; const m = a.reduce((s, p) => s + p, 0) / a.length, b = a.filter((p) => dB(p) > dB(m) - 10); return dB(b.reduce((s, p) => s + p, 0) / b.length); },
    // its loudest 0.2 s: right for knocks, steps and everything that is over at once
    top(x, sr) { return dB(Math.max(...blocks(x, sr, 0.2, 0.02))); },
  };
})();
