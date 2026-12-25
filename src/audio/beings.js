// What the creatures, the sleepers and the ceilings sound like (F5). Made in code like all the rest. The Guest makes no sound by itself:
// each of these is played by the thing that causes it.
import * as D from './dsp.js';
import { def, clang, breath } from './recipes.js';
const { arr, white, pink, brown, lp, hp, bp, ad, env, mixInto, mix, osc, ring, loopify, norm, rr, rand, fadeEdges } = D;
const midi = (m) => 440 * 2 ** ((m - 69) / 12), noise = (sec, f, q = 1, a = 0.001, d = 0.03) => { const n = arr(sec); white(n); bp(n, f, q); return ad(n, a, d); };
const thump = (sec, f, d) => { const a = arr(sec); osc(a, (t) => f * (1 - Math.min(0.4, t * 3))); return ad(a, 0.001, d); }, hump = (len, p = 1) => (t) => (t > 0 && t < len ? Math.sin(Math.PI * t / len) ** p : 0);
const one = (k, peak, f) => def(k, () => norm(fadeEdges(f(), 0.003), peak)), loop = (k, peak, xf, f) => def(k, () => norm(loopify(f(), xf), peak));
// scraping: grains of noise under a moving hand
const scrape = (sec, f, rate, q = 1.4) => { const a = arr(sec); pink(a); bp(a, f, q); return env(a, (t) => hump(sec, 0.6)(t) * (0.25 + 0.75 * Math.max(0, Math.sin(t * rate + Math.sin(t * rate * 0.37) * 2)))); };
// a voice: a saw through three formants, with a little breath in it
const voice = (sec, f, F, amp, air = 0.08) => { const s = arr(sec); osc(s, f, 'saw', 0.5); const n = arr(sec); white(n, air); mixInto(s, n); const out = arr(sec); for (const [c, q, g] of F) { const b = s.slice(); bp(b, c, q); mixInto(out, b, 0, g); } return env(out, amp); };

// ---------------- the ceiling ----------------
// a tile gives way by a centimetre, and what lay on it trickles down
one('tileShift', 0.5, () => { const a = arr(1.7); mixInto(a, scrape(0.34, 640, 46), 0.02, 1.2); mixInto(a, thump(0.3, 135, 0.035), 0.3, 0.8); mixInto(a, noise(0.2, 1100, 1.2, 0.001, 0.02), 0.3, 0.7); for (let i = 0; i < 26; i++) mixInto(a, noise(0.05, rr(2400, 5200), 2, 0.0004, rr(0.002, 0.006)), 0.42 + rr(0, 1) ** 1.6 * 1.1, rr(0.03, 0.16)); return a; });
one('tileFall', 0.75, () => { const a = arr(1.6); mixInto(a, thump(0.4, 90, 0.06), 0.02); mixInto(a, noise(0.4, 800, 0.8, 0.001, 0.05), 0.02, 0.9); for (let i = 0; i < 14; i++) mixInto(a, noise(0.1, rr(900, 3000), 1.6, 0.0005, rr(0.006, 0.02)), 0.08 + rr(0, 0.8), rr(0.08, 0.35)); return a; });
one('dustTrickle', 0.3, () => { const a = arr(2.2); for (let i = 0; i < 70; i++) mixInto(a, noise(0.04, rr(3000, 7000), 2, 0.0003, rr(0.0015, 0.004)), rr(0, 1) ** 1.4 * 2, rr(0.05, 0.3)); return a; });
one('grilleRattle', 0.5, () => { const a = arr(1.2); let t = 0.02; for (let i = 0; i < 9; i++) { mixInto(a, clang(rr(880, 1240), 0.25, rr(0.02, 0.05)), t, 0.8 * 0.78 ** i); mixInto(a, noise(0.06, rr(2000, 3200), 2, 0.0004, 0.005), t, 0.5 * 0.8 ** i); t += rr(0.035, 0.1) + i * 0.012; } return a; });
// a spur bites into plaster, metal or rock
for (let i = 0; i < 3; i++) one('spur_' + i, 0.4, () => { const a = arr(0.4); mixInto(a, noise(0.1, 1500 + i * 420, 2.2, 0.0004, 0.008), 0); mixInto(a, scrape(0.16, 900 + i * 260, 90), 0.02, 0.5); mixInto(a, thump(0.1, 190, 0.012), 0, 0.4); for (let k = 0; k < 6; k++) mixInto(a, noise(0.03, rr(3000, 5200), 2, 0.0003, 0.003), 0.1 + rr(0, 0.22), rr(0.04, 0.14)); return a; });
// it pulls itself through a gap of 25 centimetres
one('gapSqueeze', 0.42, () => { const a = arr(2.4); mixInto(a, scrape(2.2, 480, 9, 0.9), 0.05, 1); mixInto(a, scrape(1.6, 1500, 23, 2), 0.4, 0.25); for (const t of [0.5, 1.1, 1.55]) mixInto(a, ring(0.2, [[rr(480, 640), 0.7, 0.014], [rr(1300, 1500), 0.3, 0.008]], 0.0004), t, 0.5); return a; });
// folding out: many joints, one after another, and air that goes in
one('unfold', 0.7, () => { const a = arr(2.6); let t = 0.05, i = 0; while (t < 1.5) { const f = rr(470, 860); mixInto(a, ring(0.2, [[f, 0.7, 0.016], [f * 2.31, 0.4, 0.009]], 0.0004), t, rr(0.4, 1)); mixInto(a, noise(0.06, rr(1900, 3000), 1.6, 0.0003, 0.004), t, 0.7); t += rr(0.05, 0.19) * (1 - i * 0.02); i++; } mixInto(a, breath(1.9, 1.2, false, 170, 700), 0.5, 0.8); return a; });
one('throat', 0.45, () => { const a = arr(1.4); brown(a, 1); lp(a, 420); env(a, hump(1.2, 0.8)); mixInto(a, thump(0.25, 74, 0.05), 0.06, 0.5); return a; });
// six or seven slow breaths a minute through a wide throat
loop('guestBreath', 0.5, 0.4, () => { const a = arr(18.6); for (const t of [0.3, 9.4]) { const i = arr(3.4); pink(i); bp(i, 210, 0.7); env(i, hump(3.3, 1.3)); mixInto(a, i, t, 0.8); const o = arr(4.2); brown(o); lp(o, 330); env(o, (x) => hump(4.1, 0.8)(x) * (0.85 + 0.15 * Math.sin(x * 31))); mixInto(a, o, t + 3.9, 1); } return lp(a, 900); });
one('bodyFall', 0.8, () => { const a = arr(1.2); mixInto(a, thump(0.6, 62, 0.11), 0); mixInto(a, noise(0.4, 340, 0.8, 0.002, 0.06), 0, 0.9); mixInto(a, thump(0.4, 88, 0.06), 0.17, 0.5); const c = arr(0.7); white(c); bp(c, 1500, 0.6); mixInto(a, env(c, hump(0.6, 1.4)), 0.05, 0.16); return a; });
// it laughs a second time, and now it has nearly got it (3.2): the rhythm is right, the ends are not
one('laughRight', 0.6, () => { const a = arr(3); let t = 0.05; for (const [f, l] of [[212, 0.15], [204, 0.14], [196, 0.14], [190, 0.13], [181, 0.14], [176, 0.16], [168, 0.34]]) { mixInto(a, voice(l + 0.06, (q) => f * (1.06 - 0.5 * q), [[690, 5, 1], [1180, 7, 0.55], [2500, 8, 0.16]], hump(l, 0.65), 0.2), t); t += l + 0.075; } const i = breath(0.7, 0.6, false, 500, 2300); mixInto(a, i, t + 0.1, 0.5); return a; });

// ---------------- the Listener, the Duty ----------------
one('lunge', 0.7, () => { const a = arr(1.1); mixInto(a, scrape(0.2, 1700, 70), 0, 0.6); const w = arr(0.5); white(w); bp(w, 700, 0.6); mixInto(a, env(w, hump(0.45, 1.6)), 0.08, 0.9); mixInto(a, thump(0.4, 95, 0.06), 0.5, 1); mixInto(a, scrape(0.3, 1400, 60), 0.56, 0.4); return a; });
one('earBrush', 0.3, () => { const a = arr(0.6); pink(a); bp(a, 2600, 0.7); return env(a, (t) => hump(0.55, 1.4)(t) * (0.5 + 0.5 * Math.sin(t * 34))); });
for (let i = 0; i < 3; i++) one('crawl_' + i, 0.34, () => { const a = arr(0.5); mixInto(a, thump(0.2, 120 + i * 14, 0.025), 0, 0.7); mixInto(a, scrape(0.3, 760 + i * 160, 38), 0.03, 0.8); return a; });

// ---------------- the Mother (D7) ----------------
// her tune at sixty beats a minute, hummed with closed lips; until 4.4 without its last note
const TUNE = [[57, 1], [60, 1], [64, 1], [62, 1], [60, 1], [59, 1], [57, 2], [57, 1], [60, 1], [64, 1], [65, 1], [64, 4], [62, 1], [65, 1], [64, 1], [60, 1], [62, 1], [60, 1], [59, 1], [55, 1], [57, 1], [60, 1], [59, 1], [56, 1], [57, 4]];
const hum = (last) => { const N = TUNE.map((q) => [q[0] + 12, q[1]]), a = arr(34); let t = 0.4, was = N[0][0]; for (const [i, [m, d]] of N.entries()) { if (i === N.length - 1 && !last) break; const len = d * (d > 1 ? 0.9 : 1.06), f = midi(m), g = midi(was), w = rr(4.7, 5.4), v = voice(len, (x) => (f + (g - f) * Math.exp(-x * 16)) * (1 + 0.007 * Math.min(1, x * 1.6) * Math.sin(x * w * 6.28)), [[270, 2.2, 1], [900, 5, 0.12], [2300, 7, 0.05]], (x) => Math.min(1, x / 0.1) * Math.min(1, Math.max(0, (len - x) / 0.2)) * (0.85 + 0.15 * Math.sin(x * 2.1)), 0.05); mixInto(a, v, t); was = m; t += d; } return lp(a, 2400); };
loop('motherHum', 0.5, 0.05, () => hum(false)); loop('motherHumAll', 0.5, 0.05, () => hum(true));
// hands break the surface from below; then it closes over him
one('waterHands', 0.75, () => { const a = arr(2.6); for (let i = 0; i < 40; i++) { const f = rr(300, 1500), l = rr(0.03, 0.12), b = arr(l); osc(b, (t) => f * (1 + t * 7), 'sine', 0.5); mixInto(a, env(b, hump(l)), rr(0, 1) ** 1.8 * 1.8, rr(0.1, 0.5)); } const w = arr(1.3); white(w); bp(w, 900, 0.5); mixInto(a, env(w, (t) => Math.min(1, t * 24) * Math.exp(-t * 4)), 0, 1); const u = arr(2.4); brown(u); lp(u, 210); mixInto(a, env(u, hump(2.3, 0.6)), 0.2, 1.3); return a; });
loop('waterDrift', 0.3, 0.5, () => { const a = arr(8.5); pink(a); bp(a, 520, 0.8); return env(a, (t) => 0.35 + 0.3 * Math.sin(t * 1.48) + 0.2 * Math.sin(t * 3.7 + 1)); });
// a small child, crying, further away than it should be
one('childCry', 0.55, () => { const a = arr(7); let t = 0.1; while (t < 6) { const l = rr(0.5, 1.05), f = rr(430, 520); mixInto(a, voice(l, (x) => f * (1 + 0.16 * Math.sin(Math.PI * x / l) + 0.03 * Math.sin(x * 47)), [[900, 5, 1], [1500, 6, 0.6], [3100, 8, 0.25]], (x) => hump(l, 0.5)(x) * (0.72 + 0.28 * Math.sin(x * 43)), 0.12), t); t += l; mixInto(a, breath(0.32, 0.6, false, 900, 3000), t, 0.35); t += rr(0.3, 0.52); } return lp(a, 3400); });

// ---------------- many people ----------------
// thirty people breathe in at once, and hold it (5.3a)
one('gasp30', 0.7, () => { const a = arr(1.3); for (let i = 0; i < 30; i++) { const b = arr(0.62); white(b); bp(b, rr(700, 1900), rr(0.7, 1.6)); mixInto(a, env(b, (t) => hump(0.6, 0.8)(t) * (0.4 + t * 1.3)), rr(0, 0.09), rr(0.5, 1)); } const c = arr(0.7); pink(c); bp(c, 2300, 0.8); mixInto(a, env(c, hump(0.6, 2)), 0.05, 1.2); return a; });
// and all of them asleep, in one rhythm (6.4)
loop('sleepers', 0.4, 0.5, () => { const a = arr(12.6); for (const s of [0.2, 6.2]) for (let i = 0; i < 12; i++) { const b = arr(2.2); white(b); bp(b, rr(500, 1200), rr(0.6, 1.3)); mixInto(a, env(b, hump(2.1, 1.2)), s + rr(0, 0.06), 0.6); const o = arr(2.7); white(o); bp(o, rr(320, 800), 0.8); mixInto(a, env(o, hump(2.6, 1)), s + 2.5 + rr(0, 0.08), 0.8); } return lp(a, 1700); });
// whispering out of the dark of the cavity: words that are nearly words
for (let k = 0; k < 6; k++) loop('whisper_' + k, 0.4, 0.2, () => { const a = arr(7 + k * 0.7); let t = 0.2; while (t < 6 + k * 0.6) { const l = rr(0.07, 0.22), n = arr(l); white(n); bp(n, rr(900, 4200), rr(1.2, 3)); mixInto(a, env(n, hump(l, rr(0.4, 1.4))), t, rr(0.4, 1)); t += l + (rand() < 0.16 ? rr(0.3, 1) : rr(0.0, 0.05)); } return hp(a, 500); });

// ---------------- he himself, and a lock ----------------
for (let i = 0; i < 3; i++) one('pain_' + i, 0.5, () => { const l = 0.3 + i * 0.16, a = arr(l + 0.5); mixInto(a, voice(l, (x) => (118 + i * 9) * (1.1 - x * 0.5), [[520, 4, 1], [1050, 6, 0.4], [2400, 8, 0.1]], hump(l, 0.5), 0.25), 0.02); mixInto(a, breath(0.42, 0.7, true, 500, 1800), l, 0.6); return a; });
one('lock', 0.55, () => { const a = arr(0.8); mixInto(a, noise(0.1, 2600, 2, 0.0005, 0.008), 0); mixInto(a, noise(0.1, 1900, 2, 0.0005, 0.01), 0.16, 0.6); mixInto(a, clang(1250, 0.3, 0.04), 0.36, 0.7); mixInto(a, thump(0.2, 150, 0.03), 0.36, 0.9); mixInto(a, noise(0.1, 1400, 1.5, 0.0005, 0.012), 0.37, 0.8); return a; });
// a syllable of stone and air: what lies under its own voice (7.1a)
for (let i = 0; i < 4; i++) one('stone_' + i, 0.6, () => { const a = arr(0.7); mixInto(a, scrape(0.4, 150 + i * 22, 26, 0.9), 0, 1); const p = arr(0.6); pink(p); bp(p, 92 + i * 9, 5); mixInto(a, env(p, hump(0.5, 0.8)), 0, 1.6); mixInto(a, ring(0.2, [[430 + i * 30, 0.7, 0.02], [990, 0.3, 0.01]], 0.0005), 0.02, 0.35); return a; });

// ---------------- the four loud moments (C9) ----------------
// 412: it begins as an old man's cry and stops being one
one('scream412', 0.95, () => { const L = 1.7, a = arr(2.3); mixInto(a, voice(L, (x) => 300 + 520 * Math.min(1, x / 0.35) - 190 * x + 60 * Math.sin(x * 61) + (x > 0.7 ? 90 * Math.sin(x * 171) : 0), [[980, 3, 1], [1900, 4, 0.8], [3300, 5, 0.5]], (x) => Math.min(1, x / 0.05) * Math.min(1, (L - x) / 0.35), 0.5), 0); mixInto(a, voice(L, (x) => 151 + 260 * Math.min(1, x / 0.35) - 95 * x, [[500, 2, 1], [1300, 3, 0.6]], (x) => (x < 0.4 ? 0 : Math.min(1, (x - 0.4) / 0.3)) * Math.min(1, Math.max(0, (L - x) / 0.35)), 0.6), 0, 0.9); for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 2.4); return a; });
// 713: everything at once for a fifth of a second, and a long low rest
one('blink713', 0.95, () => { const a = arr(2.4), n = arr(0.24); white(n); hp(n, 700); mixInto(a, env(n, (t) => (t < 0.21 ? 1 : 0)), 0, 0.5); for (const f of [211, 223.5, 447, 634, 951, 1410]) { const o = arr(2.4); osc(o, (t) => f * (1 - 0.02 * t), 'saw', 0.5); mixInto(a, env(o, (t) => (t < 0.2 ? 1 : 0.22 * Math.exp(-(t - 0.2) * 4))), 0, 0.5); } mixInto(a, thump(1.4, 46, 0.5), 0, 2.4); lp(a, 5200); for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 1.5); return a; });
// 6.7 and wherever a floor goes dark: the breaker, and all the tubes after it
one('lightsOut', 0.85, () => { const a = arr(1.6); mixInto(a, clang(140, 0.9, 0.16), 0); mixInto(a, thump(0.6, 58, 0.12), 0, 1.4); for (let i = 0; i < 5; i++) mixInto(a, clang(240 - i * 14, 0.4, 0.05), 0.16 + i * 0.13, 0.35 * 0.8 ** i); return a; });

// ---------------- what frightens (frights.js, chase.js, light.js): the owner may put recordings in their place ----------------
// one ceiling lamp after another goes: a relay, glass that ticks as it cools, the hum that sinks away
one('lamp_dies', 0.7, () => { const a = arr(1.1); mixInto(a, thump(0.3, 118, 0.05), 0, 1); mixInto(a, noise(0.08, 2300, 1.4, 0.0003, 0.008), 0.002, 0.9); mixInto(a, clang(1480, 0.3, 0.03), 0.004, 0.25); const h = arr(0.6); osc(h, (t) => 100 * (1 - t * 0.7), 'saw', 0.3); lp(h, 700); mixInto(a, env(h, (t) => Math.exp(-t * 8)), 0.01, 0.8); for (let i = 0; i < 5; i++) mixInto(a, noise(0.02, rr(4200, 7000), 3, 0.0002, 0.0015), 0.2 + rr(0, 0.7), rr(0.05, 0.16)); return a; });
// a sick tube tries to start: two or three small hard ticks and a spit of current
one('lamp_strike', 0.32, () => { const a = arr(0.5); for (const t of [0.004, 0.07, 0.11]) { mixInto(a, noise(0.02, 3600, 2.4, 0.0002, 0.002), t, 0.8); mixInto(a, ring(0.05, [[2650, 0.4, 0.005], [5200, 0.3, 0.003]], 0.0002), t, 0.6); } const b = arr(0.18); osc(b, () => 100, 'square', 0.4); bp(b, 1900, 0.7); mixInto(a, env(b, hump(0.17, 1.2)), 0.03, 0.6); return a; });
// a blow from below: felt more than heard
one('low_hit', 0.95, () => { const a = arr(2.6); mixInto(a, thump(1.6, 58, 0.4), 0, 1.4); mixInto(a, thump(0.9, 34, 0.5), 0, 1); mixInto(a, noise(0.5, 260, 0.6, 0.001, 0.09), 0, 1); mixInto(a, clang(210, 2.2, 0.5), 0.004, 0.22); for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 1.8); return a; });
// it opens its whole throat, right in front of him
one('guest_shriek', 0.95, () => { const L = 1.25, a = arr(1.7), up = (x) => Math.min(1, x / 0.035) * Math.min(1, Math.max(0, (L - x) / 0.5)); mixInto(a, voice(L, (x) => 760 + 420 * Math.sin(x * 9) + 240 * Math.sin(x * 143) - 330 * x, [[1500, 2.4, 1], [2900, 4, 0.9], [4300, 5, 0.6]], up, 0.9), 0); mixInto(a, voice(L, (x) => 187 + 60 * Math.sin(x * 97) - 70 * x, [[430, 1.6, 1], [1150, 3, 0.8]], up, 0.7), 0, 1.1); const n = arr(L); white(n); bp(n, 3300, 0.7); mixInto(a, env(n, (x) => up(x) * (0.5 + 0.5 * Math.sin(x * 211))), 0, 0.5); for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 3); return a; });
// a woman who sees it (412)
one('sara_scream', 0.95, () => { const L = 1.75, a = arr(2.1), up = (x) => Math.min(1, x / 0.07) * Math.min(1, Math.max(0, (L - x) / 0.4)); mixInto(a, voice(L, (x) => 620 + 470 * Math.min(1, x / 0.16) - 130 * x + 26 * Math.sin(x * 37) + 14 * Math.sin(x * 263) + (x > 1.1 ? 60 * Math.sin(x * 119) : 0), [[1150, 3.2, 1], [1900, 4, 0.7], [3050, 5, 0.75], [4200, 6, 0.4]], up, 0.28), 0); for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 2.1); return a; });
// far below something very large leans on the rock
one('far_groan', 0.5, () => { const a = arr(6.4), g = arr(6); osc(g, (t) => 61 + 13 * Math.sin(t * 0.9) + 4 * Math.sin(t * 5.3), 'saw', 0.6); bp(g, 180, 1.1); mixInto(a, env(g, (t) => hump(5.8, 1.6)(t) * (0.7 + 0.3 * Math.sin(t * 17))), 0.1); mixInto(a, scrape(4.6, 240, 7, 1.2), 0.9, 0.4); return lp(a, 620); });
// somebody cries out, many walls away
one('far_scream', 0.4, () => { const a = arr(3.2); mixInto(a, voice(1.5, (x) => 480 + 260 * Math.min(1, x / 0.3) - 190 * x, [[900, 3, 1], [1500, 4, 0.5]], hump(1.4, 0.7), 0.2), 0.1); for (const [t, k] of [[0.24, 0.4], [0.41, 0.26], [0.66, 0.15]]) mixInto(a, a.slice(0, a.length - 1), t, k); return lp(lp(a, 760), 900); });
// what the hotel sounds like when it waits: two very low tones that beat against each other, and air
loop('dread', 0.5, 0.8, () => { const a = arr(16.8), n = arr(16.8); osc(a, (t) => 41 + 0.6 * Math.sin(t * 0.39), 'sine', 0.8); const b = arr(16.8); osc(b, (t) => 43.4 + 0.5 * Math.sin(t * 0.27), 'sine', 0.7); mixInto(a, b); const c = arr(16.8); osc(c, () => 61.7, 'sine', 0.22); mixInto(a, env(c, (t) => 0.5 + 0.5 * Math.sin(t * 0.75))); brown(n); bp(n, 130, 0.8); mixInto(a, env(n, (t) => 0.35 + 0.3 * Math.sin(t * 0.375)), 0, 0.7); return a; });
