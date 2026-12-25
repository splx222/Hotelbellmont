// The hotel's own sounds, made in code. Loops end where they begin. Loudness is set where a sound is played (data/tuning.js).
import * as D from './dsp.js';
import { def, gens, clang, breath, footstep } from './recipes.js';
import './beings.js';
import './more.js';
const { arr, white, pink, brown, lp, hp, bp, ad, env, mixInto, mix, osc, ring, loopify, norm, sat, impulses, rr, rand, TAU, fadeEdges, lpSweep } = D;
const midi = (m) => 440 * 2 ** ((m - 69) / 12), noise = (sec, f, q = 1, a = 0.001, d = 0.03) => { const n = arr(sec); white(n); bp(n, f, q); return ad(n, a, d); };
const thump = (sec, f, d) => { const a = arr(sec); osc(a, (t) => f * (1 - Math.min(0.4, t * 3))); return ad(a, 0.001, d); };
const hump = (len, p = 1) => (t) => Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, t / len)))) ** p; /* never below nothing: a root of that is no number, and the wiper was silent */
// a sound that starts at once and is cut to its length without a click
const one = (k, peak, f) => def(k, () => norm(fadeEdges(f(), 0.003), peak)), loop = (k, peak, xf, f) => def(k, () => norm(loopify(f(), xf), peak));

// ---------------- furniture, lamps, doors of cupboards ----------------
one('wood', 0.6, () => mix(thump(0.3, 150, 0.04), noise(0.3, 900, 1.5, 0.001, 0.02)));
one('thud', 0.7, () => mix(thump(0.4, 85, 0.07), noise(0.4, 500, 1, 0.001, 0.03)));
one('clank', 0.55, () => { const a = clang(560, 0.7, 0.12); mixInto(a, noise(0.2, 2600, 1), 0, 0.4); return a; });
one('lampOn', 0.4, () => { const a = noise(0.2, 2600, 2, 0.0005, 0.006); mixInto(a, noise(0.1, 1700, 2, 0.0005, 0.008), 0.055, 0.8); return a; });
one('lampOff', 0.4, () => { const a = noise(0.2, 1900, 2, 0.0005, 0.008); mixInto(a, noise(0.1, 2500, 2, 0.0005, 0.005), 0.045, 0.6); return a; });
one('match', 0.5, () => { const a = arr(1); white(a); hp(a, 1800); env(a, (t) => (t < 0.09 ? t * 7 : Math.exp(-(t - 0.09) * 5)) * (0.6 + 0.4 * rand())); return a; });
one('blow', 0.4, () => { const a = arr(0.5); white(a); bp(a, 900, 0.6); return env(a, hump(0.45, 1.5)); });
one('drawerIn', 0.6, () => { const a = arr(0.6); white(a); lp(a, 1400); env(a, (t) => (t < 0.3 ? 0.3 * Math.sin(Math.PI * t / 0.3) : 0)); mixInto(a, thump(0.3, 95, 0.05), 0.29); mixInto(a, noise(0.2, 1200, 1), 0.29, 0.4); return a; });
const hinge = (len, f0, f1, q) => { const a = arr(len); osc(a, (t) => f0 + (f1 - f0) * (t / len) + 30 * Math.sin(t * 31), 'saw', 0.5); env(a, (t) => (Math.sin(t * (60 + 70 * t)) > 0.1 ? 1 : 0.15)); bp(a, f1 * 3, q); return env(a, hump(len, 0.7)); };
one('creak', 0.4, () => hinge(0.9, 130, 190, 5));
one('cupboard', 0.42, () => { const a = hinge(0.7, 160, 240, 4); mixInto(a, noise(0.15, 1900, 2, 0.001, 0.012), 0, 1.3); return a; });
one('cupboardShut', 0.55, () => { const a = arr(0.6); mixInto(a, hinge(0.25, 220, 170, 4), 0, 0.4); mixInto(a, thump(0.3, 120, 0.05), 0.24); mixInto(a, noise(0.2, 1500, 1.5), 0.24, 0.6); return a; });
one('locker', 0.5, () => { const a = clang(410, 0.8, 0.1); mixInto(a, hinge(0.6, 320, 520, 6), 0.05, 0.7); return a; });
one('lockerShut', 0.65, () => { const a = clang(230, 1, 0.2); mixInto(a, thump(0.3, 110, 0.06), 0, 0.8); mixInto(a, clang(640, 0.4, 0.05), 0.03, 0.5); return a; });
one('metalDoor', 0.5, () => { const a = arr(1.1); mixInto(a, clang(880, 0.4, 0.05), 0); mixInto(a, hinge(0.8, 210, 330, 6), 0.08, 0.9); return a; });
one('metalDoorShut', 0.7, () => { const a = clang(180, 1.2, 0.24); mixInto(a, thump(0.4, 80, 0.09), 0); return a; });
one('latch', 0.5, () => { const a = noise(0.35, 2400, 2.5, 0.0005, 0.01); mixInto(a, clang(1500, 0.2, 0.03), 0.05, 0.4); mixInto(a, thump(0.2, 130, 0.03), 0.1, 0.4); return a; });
one('squeak', 0.3, () => { const a = arr(0.5); osc(a, (t) => 1250 + 420 * Math.sin(t * 9) + 60 * Math.sin(t * 190), 'tri', 0.4); env(a, hump(0.42)); const n = arr(0.5); white(n, 0.08); bp(n, 2400, 2); return mix(a, env(n, hump(0.42))); });
one('till', 0.6, () => { const a = ring(1.5, [[2350, 0.7, 0.4], [4720, 0.25, 0.2], [3110, 0.2, 0.25]]); mixInto(a, noise(0.2, 1600, 1.5), 0, 0.6); mixInto(a, thump(0.3, 120, 0.05), 0.12, 0.8); return a; });
one('bell', 0.5, () => ring(2.2, [[2093, 0.7, 0.7], [4186, 0.3, 0.35], [6300, 0.15, 0.15], [2110, 0.25, 0.6]]));
one('typekey', 0.5, () => { const a = noise(0.25, 2100, 1.5, 0.0005, 0.009); mixInto(a, thump(0.2, 180, 0.02), 0, 0.7); mixInto(a, clang(1900, 0.2, 0.02), 0.012, 0.3); return a; });
one('plug', 0.45, () => { const a = noise(0.25, 1500, 2, 0.0005, 0.01); mixInto(a, noise(0.2, 2900, 2, 0.0005, 0.007), 0.04, 0.8); return a; });
one('billiard', 0.5, () => { const a = ring(1.2, [[2900, 0.6, 0.018], [4600, 0.4, 0.01]]); mixInto(a, ring(0.2, [[2700, 0.5, 0.015]]), 0.34, 0.5); const r = arr(1.2); white(r); lp(r, 420); env(r, (t) => Math.exp(-t * 3) * 0.25); return mix(a, r); });
one('piano', 0.6, () => { const a = arr(2.6); for (const [m, t0] of [[57, 0], [64, 0.02]]) for (let h = 1; h < 7; h++) { const o = arr(2.6); osc(o, midi(m) * h * (1 + 0.0006 * h * h), 'sine', 0.7 / h ** 1.35); ad(o, 0.003, 0.9 / Math.sqrt(h)); mixInto(a, o, t0); } mixInto(a, thump(0.2, 140, 0.03), 0, 0.3); return a; });

// ---------------- telephones, television, radio, gramophone ----------------
loop('dialTone', 0.3, 0.05, () => { const a = arr(2.05); osc(a, 350, 'sine', 0.5); osc(a, 440, 'sine', 0.5); return hp(a, 300); });
loop('breathing', 0.45, 0.3, () => { const a = arr(9.3); mixInto(a, breath(3.6, 1, true, 260, 1500), 0.2); mixInto(a, breath(3.9, 0.9, true, 240, 1400), 4.8); lp(a, 1700); return a; });
one('tvOn', 0.45, () => { const a = arr(1.1); mixInto(a, thump(0.3, 100, 0.05), 0); osc(a, (t) => 7800 * Math.min(1, 0.3 + t * 2), 'sine', 0.05); const n = arr(1.1); white(n, 0.5); hp(n, 900); env(n, (t) => (t > 0.12 ? 0.22 * Math.exp(-(t - 0.12) * 5) : 0)); return mix(a, n); });
one('tvOff', 0.45, () => { const a = arr(0.7); mixInto(a, thump(0.3, 120, 0.04), 0); osc(a, (t) => 6000 * Math.exp(-t * 9), 'sine', 0.12); return env(a, (t) => Math.exp(-t * 6)); });
loop('crt', 0.25, 0.1, () => { const a = arr(2.1); osc(a, 50, 'saw', 0.2); lp(a, 260); const n = arr(2.1); white(n, 0.05); hp(n, 3500); osc(n, 7812, 'sine', 0.05); return mix(a, n); });
loop('tvTone', 0.25, 0.05, () => { const a = arr(2.05); osc(a, 1000, 'sine', 0.4); return a; });
// a small hotel band through a small loudspeaker: melody, bass on one, chords on two and three
const band = (bars, tune, beat, low, high) => { const n = bars.length * 3 * beat, a = arr(n + 0.6), note = (m, t, len, g, shape) => { const o = arr(len + 0.4); osc(o, (x) => midi(m) * (1 + 0.004 * Math.sin(TAU * 5.4 * x)), shape, g); env(o, (x) => Math.min(1, x / 0.02) * Math.exp(-x / (len * 0.9))); mixInto(a, o, t); }; bars.forEach(([r, ...c], i) => { note(r - 12, i * 3 * beat, beat, 0.5, 'tri'); for (const b of [1, 2]) for (const m of c) note(m, (i * 3 + b) * beat, beat * 0.5, 0.15, 'tri'); }); let t = 0; for (const [m, b] of tune) { if (m) { note(m, t * beat, b * beat, 0.4, 'saw'); note(m, t * beat, b * beat, 0.25, 'sine'); } t += b; } hp(a, low); lp(a, high); return a; };
loop('waltz', 0.5, 0.6, () => { const C = [48, 60, 64, 67], F = [53, 60, 65, 69], G = [55, 59, 62, 67], A = [45, 60, 64, 69]; const a = band([C, C, A, A, F, F, G, G, C, A, F, G, C, G, C, C], [[72, 2], [76, 1], [79, 3], [81, 2], [79, 1], [76, 3], [77, 2], [81, 1], [84, 2], [81, 1], [79, 3], [74, 3], [76, 2], [79, 1], [81, 2], [76, 1], [77, 1], [76, 1], [74, 1], [71, 2], [74, 1], [72, 3], [71, 1], [74, 1], [79, 1], [72, 6]], 0.42, 380, 2600); const n = arr(a.length / D.SR); impulses(n, 7, 0.25, 0.0006); hp(n, 900); return sat(mix(a, n), 1.4); });
loop('tvMusic', 0.45, 0.6, () => { const C = [48, 60, 64, 67], D7 = [50, 60, 62, 66], G = [55, 59, 62, 67], E = [52, 59, 64, 67]; return sat(band([G, E, C, D7, G, E, D7, G], [[79, 1], [78, 1], [79, 1], [83, 3], [84, 1], [83, 1], [79, 1], [81, 3], [74, 1], [79, 1], [83, 1], [81, 2], [79, 1], [78, 1], [76, 1], [78, 1], [79, 3]], 0.34, 420, 2900), 1.3); });
one('needle', 0.35, () => { const a = arr(1.2); mixInto(a, thump(0.3, 90, 0.04), 0.02, 0.7); const n = arr(1.2); white(n, 0.12); hp(n, 1500); env(n, (t) => Math.min(1, t * 6) * 0.5); mixInto(a, n, 0); impulses(a, 22, 0.35, 0.0006); return a; });
one('needleOff', 0.4, () => { const a = arr(0.5); white(a, 0.6); lpSweep(a, (t) => 3500 * Math.exp(-t * 9) + 100); return env(a, (t) => Math.exp(-t * 9)); });

// ---------------- water, gas, steam ----------------
one('tapOn', 0.4, () => { const a = gens.squeak().slice(); return mix(a, env(white(arr(0.6), 0.25), (t) => t * 1.2)); });
one('tapOff', 0.4, () => { const a = arr(0.9); white(a, 0.4); bp(a, 1700, 0.7); env(a, (t) => Math.max(0, 1 - t * 3.2)); mixInto(a, gens.squeak(), 0, 0.4); for (const t of [0.45, 0.68]) { const d = arr(0.2); osc(d, (x) => 1100 - 2600 * x); ad(d, 0.001, 0.03); mixInto(a, d, t, 0.35); } return a; });
const stream = (sec, lo, hi, bub) => { const a = arr(sec); white(a, 0.5); hp(a, lo); lp(a, hi); env(a, (t) => 0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 5.3)); for (let i = 0; i < sec * bub; i++) { const b = arr(0.09), f = rr(350, 1500); osc(b, (t) => f * (1 + t * 5)); ad(b, 0.004, 0.02); mixInto(a, b, rr(0, sec - 0.1), rr(0.1, 0.5)); } return a; };
loop('tapRun', 0.45, 0.4, () => stream(4.4, 700, 5200, 26)); loop('bathRun', 0.5, 0.4, () => stream(4.4, 180, 3000, 60)); loop('showerRun', 0.45, 0.4, () => stream(4.4, 1500, 8000, 8));
one('flush', 0.55, () => { const a = stream(5, 150, 2600, 45); env(a, (t) => (t < 0.25 ? t * 4 : t < 2 ? 1 : Math.exp(-(t - 2) * 1.5))); mixInto(a, gens.clank(), 0, 0.3); return a; });
one('gasOn', 0.4, () => { const a = arr(0.7); mixInto(a, noise(0.1, 2500, 2), 0); const n = arr(0.7); white(n, 0.5); lp(n, 700); env(n, (t) => (t > 0.14 ? Math.exp(-(t - 0.14) * 7) : 0)); return mix(a, n); });
loop('gas', 0.3, 0.3, () => { const a = arr(3.3); white(a, 0.4); bp(a, 520, 0.6); return env(a, (t) => 0.85 + 0.15 * Math.sin(t * 23)); });
loop('steam', 0.4, 0.4, () => { const a = arr(4.4); white(a, 0.5); hp(a, 1800); lp(a, 7500); return env(a, (t) => 0.75 + 0.25 * Math.sin(t * 2.9) * Math.sin(t * 7.1)); });
one('valve', 0.4, () => { const a = hinge(0.8, 380, 520, 8); mixInto(a, clang(700, 0.4, 0.06), 0.62, 0.7); return a; });
loop('fire', 0.5, 0.4, () => { const a = arr(5.4); brown(a, 0.8); hp(a, 60); impulses(a, 12, 0.6, 0.0012); return lp(a, 3600); });
loop('lap', 0.4, 0.8, () => { const a = arr(9.8); pink(a, 0.7); lp(a, 620); env(a, (t) => 0.35 + 0.65 * Math.max(0, Math.sin(t * 0.698 * 2)) * (0.7 + 0.3 * Math.sin(t * 1.9))); for (let i = 0; i < 14; i++) { const b = arr(0.16), f = rr(260, 640); osc(b, (t) => f * (1 + t * 3)); ad(b, 0.008, 0.035); mixInto(a, b, rr(0, 9), rr(0.08, 0.3)); } return a; });
one('drip', 0.5, () => { const a = arr(0.5); osc(a, (t) => 900 + 900 * Math.min(1, t * 14)); ad(a, 0.001, 0.035); mixInto(a, noise(0.1, 3000, 1, 0.0005, 0.004), 0, 0.3); return a; });
for (let i = 0; i < 4; i++) one(`step_water_${i}`, 0.75, () => { const a = arr(0.75); white(a); bp(a, rr(700, 1100), 0.6); env(a, (t) => (t < 0.05 ? t * 20 : Math.exp(-(t - 0.05) * 7.5))); for (let k = 0; k < 9; k++) { const b = arr(0.1), f = rr(400, 1300); osc(b, (t) => f * (1 + 4 * t)); ad(b, 0.003, 0.02); mixInto(a, b, rr(0.06, 0.5), rr(0.1, 0.35)); } return a; });
for (let i = 0; i < 4; i++) one(`step_rock_${i}`, 0.75, () => { const a = footstep('concrete').slice(); impulses(a, 60, 0.35, 0.002); return a; });

// ---------------- machines ----------------
one('fridge', 0.5, () => { const a = noise(0.5, 700, 1, 0.002, 0.05); mixInto(a, thump(0.3, 95, 0.05), 0, 0.8); mixInto(a, clang(350, 0.4, 0.05), 0.02, 0.3); return a; });
one('fridgeShut', 0.65, () => { const a = thump(0.5, 78, 0.09); mixInto(a, noise(0.3, 600, 1, 0.001, 0.04), 0, 0.6); return a; });
loop('fridgeHum', 0.4, 0.2, () => { const a = arr(3.2); for (const [f, g] of [[50, 0.5], [100, 0.45], [150, 0.12], [200, 0.1]]) osc(a, f, 'sine', g); const n = arr(3.2); white(n, 0.05); lp(n, 900); return mix(a, n); });
one('tube', 0.4, () => { const a = arr(1.2); for (const [t, g] of [[0, 1], [0.21, 0.6], [0.33, 0.8], [0.7, 1]]) { mixInto(a, noise(0.1, 3200, 2, 0.0005, 0.006), t, g); const b = arr(0.08); osc(b, 100, 'square', 0.3); lp(b, 1500); mixInto(a, fadeEdges(b, 0.01), t + 0.01, 0.6 * g); } return a; });
loop('tubeHum', 0.3, 0.1, () => { const a = arr(2.1); osc(a, 100, 'square', 0.2); osc(a, 200, 'sine', 0.2); bp(a, 420, 0.5); return a; });
one('motor', 0.45, () => { const a = arr(1.1); osc(a, (t) => 60 + 25 * Math.min(1, t * 4), 'saw', 0.4); lp(a, 700); return env(a, hump(1.1, 0.4)); });
const turning = (sec, f, chop, bright, grit = 0.3) => { const a = arr(sec); osc(a, f, 'saw', 0.35); osc(a, f * 2.01, 'saw', 0.15); lp(a, bright); env(a, (t) => 0.7 + 0.3 * Math.sin(TAU * chop * t)); const n = arr(sec); pink(n, grit); lp(n, bright * 2); env(n, (t) => 0.6 + 0.4 * Math.sin(TAU * chop * t + 1)); return mix(a, n); };
loop('motorRun', 0.45, 0.25, () => turning(4.25, 48, 3, 420)); loop('fanRun', 0.45, 0.3, () => turning(4.3, 34, 6, 300, 0.7)); loop('generator', 0.55, 0.3, () => turning(4.3, 50, 12.5, 520, 0.5)); loop('engine', 0.55, 0.3, () => turning(4.3, 42, 9, 460, 0.45));
loop('pump', 0.5, 0.2, () => { const a = turning(4.2, 40, 1.5, 300, 0.2); for (let i = 0; i < 6; i++) { mixInto(a, thump(0.4, 70, 0.08), i * 0.7, 0.8); const s = arr(0.4); white(s, 0.3); bp(s, 700, 0.8); env(s, hump(0.35)); mixInto(a, s, i * 0.7 + 0.3, 0.7); } return a; });
loop('projector', 0.45, 0.2, () => { const a = arr(3.2); for (let t = 0; t < 3.15; t += 1 / 24) mixInto(a, noise(0.03, rr(1500, 1900), 1.4, 0.0005, 0.007), t, rr(0.6, 1)); const h = arr(3.2); osc(h, 98, 'saw', 0.12); lp(h, 500); return mix(a, h); });
one('engineStart', 0.6, () => { const a = arr(1.8); osc(a, (t) => 18 + 32 * Math.min(1, t / 1.4), 'saw', 0.5); lp(a, 500); env(a, (t) => Math.min(1, t * 4) * Math.min(1, (1.8 - t) * 6)); mixInto(a, gens.leverClunk(), 0, 0.6); return a; });
// their car
loop('carRun', 0.5, 0.4, () => { const a = turning(4.4, 41, 13.5, 260, 0.5); const b = arr(4.4); brown(b, 0.5); lp(b, 160); return mix(a, b); });
loop('carTyres', 0.45, 0.4, () => { const a = arr(5.4); white(a, 0.5); bp(a, 1500, 0.5); const b = arr(5.4); pink(b, 0.6); hp(b, 300); lp(b, 5200); env(b, (t) => 0.75 + 0.25 * Math.sin(TAU * t / 2.5)); return mix(a, b); });
loop('rainRoof', 0.5, 0.5, () => { const a = arr(7.5); pink(a, 0.22); lp(a, 1700); const d = arr(7.5); impulses(d, 170, 0.7, 0.004); bp(d, 640, 0.9); const e = arr(7.5); impulses(e, 420, 0.3, 0.0015); lp(e, 2600); return mix(a, d, e); });
one('wiper', 0.45, () => { const a = arr(1.3); white(a); bp(a, 760, 1.6); env(a, (t) => (t < 0.58 ? hump(0.58, 1.3)(t) : t < 1.2 ? 0.8 * hump(0.6, 1.3)(t - 0.6) : 0)); mixInto(a, thump(0.2, 120, 0.03), 0.56, 0.35); mixInto(a, thump(0.2, 105, 0.03), 1.16, 0.3); return a; });
one('splash', 0.8, () => { const a = arr(3.4); white(a); lpSweep ? lp(a, 2600) : 0; env(a, (t) => Math.min(1, t * 9) * Math.exp(-t * 1.7)); const b = arr(3.4); brown(b, 1); env(b, (t) => Math.min(1, t * 14) * Math.exp(-t * 2.6)); const d = arr(3.4); impulses(d, 260, 0.8, 0.003); env(d, (t) => Math.exp(-Math.abs(t - 0.6) * 1.6)); return mix(a, b, d); });
one('carDoor', 0.6, () => { const a = thump(0.6, 92, 0.09); mixInto(a, noise(0.2, 1500, 1.2, 0.001, 0.018), 0, 0.8); mixInto(a, noise(0.2, 900, 1.5, 0.001, 0.02), 0.05, 0.5); return a; });
one('engineStop', 0.5, () => { const a = arr(1.8); osc(a, (t) => 50 * Math.exp(-t * 1.2) + 6, 'saw', 0.5); lp(a, 450); env(a, (t) => Math.max(0, 1 - t / 1.7)); mixInto(a, gens.leverClunk(), 0, 0.4); return a; });

// ---------------- far away ----------------
loop('sea', 0.5, 1.2, () => { const a = arr(14.2); brown(a, 0.9); hp(a, 50); const n = arr(14.2); pink(n, 0.4); lp(n, 1500); env(a, (t) => 0.55 + 0.45 * Math.sin(TAU * t / 6.5)); env(n, (t) => Math.max(0, Math.sin(TAU * t / 6.5 - 0.6)) ** 2); return mix(a, n); });
loop('deep', 0.45, 1, () => { const a = arr(11); brown(a, 1); lp(a, 210); env(a, (t) => 0.7 + 0.3 * Math.sin(TAU * t / 5)); osc(a, 41, 'sine', 0.06); return a; });
one('dishes', 0.45, () => { const a = arr(2.8); for (let i = 0; i < 9; i++) mixInto(a, ring(0.5, [[rr(2300, 3300), 0.5, 0.06], [rr(4200, 5600), 0.3, 0.04], [rr(900, 1300), 0.2, 0.03]]), rr(0, 2.2), rr(0.25, 1)); return a; });
one('trolleyFar', 0.4, () => { const a = arr(4.2); const r = arr(4.2); brown(r, 0.5); bp(r, 240, 0.7); mixInto(a, r); for (let t = 0.2; t < 3.8; t += 0.62) mixInto(a, gens.squeak(), t, 0.22); for (let t = 0.1; t < 4; t += 0.31) mixInto(a, thump(0.15, 120, 0.02), t, 0.3); return env(a, hump(4.2, 0.6)); });
one('stepsFar', 0.5, () => { const a = arr(5.2); for (let i = 0; i < 9; i++) mixInto(a, footstep('carpet'), 0.1 + i * 0.55, 0.5 + 0.5 * Math.sin(Math.PI * (i + 0.5) / 9)); mixInto(a, a.slice(), 0.01, 0.2); return lp(a, 900); });
// people behind a wall: the melody of talk without one word in it
one('talkFar', 0.45, () => { const a = arr(5.6); let t = 0.1, who = 0; while (t < 5) { const len = rr(0.5, 1.2), f = who ? 175 : 108, v = arr(len), w = rr(3.4, 4.6); osc(v, (x) => f * (1 + 0.13 * Math.sin(x * w) - 0.1 * x), 'saw', 0.5); env(v, (x) => hump(len, 0.4)(x) * (0.35 + 0.65 * Math.abs(Math.sin(x * 11 + Math.sin(x * 7))))); bp(v, rr(380, 560), 1.1); mixInto(a, v, t); t += len + rr(0.12, 0.5); if (rand() < 0.5) who ^= 1; } return lp(a, 750); });
one('ringFar', 0.4, () => { const a = arr(3.4), r = (t0) => { const o = arr(0.45); osc(o, 1320, 'sine', 0.4); osc(o, 1660, 'sine', 0.3); env(o, (t) => 0.5 + 0.5 * Math.sign(Math.sin(TAU * 20 * t))); mixInto(a, fadeEdges(o, 0.02), t0); }; r(0); r(0.62); r(2.3); r(2.92); return a.subarray(0, a.length); }); // the British double ring
one('pipes', 0.5, () => { const a = arr(2.6), n = 2 + Math.floor(rand() * 2); for (let i = 0; i < n; i++) { const c = clang(rr(200, 330), 0.9, 0.2); lp(c, 1300); mixInto(a, c, i * rr(0.5, 0.75), rr(0.4, 1)); } return a; }); // never three even ones: those belong to the story
one('settle', 0.5, () => { const a = arr(1.8); mixInto(a, hinge(1.1, 70, 95, 4), 0, 0.8); mixInto(a, thump(0.5, 58, 0.12), 1.0, 0.7); return lp(a, 900); });

// ---------------- what Daniel does himself, and what his body says ----------------
one('pickup', 0.4, () => mix(noise(0.25, 1400, 1.2, 0.004, 0.03), thump(0.2, 180, 0.02)));
one('keysPick', 0.45, () => { const a = arr(0.7); for (const [t, f] of [[0, 3900], [0.05, 5200], [0.11, 4400], [0.2, 4900], [0.27, 3600]]) mixInto(a, clang(f, 0.25, 0.03), t, 0.5); return a; });
one('cloth', 0.35, () => { const a = arr(0.5); white(a); bp(a, 1700, 0.5); return env(a, (t) => hump(0.42, 2)(t) * (0.7 + 0.3 * Math.sin(t * 40))); });
one('pencil', 0.35, () => { const a = arr(0.7); white(a); bp(a, 3300, 1.4); return env(a, (t) => (t < 0.62 ? Math.abs(Math.sin(t * 21)) ** 0.6 * 0.8 : 0)); });
one('heart', 0.7, () => { const a = arr(0.8); mixInto(a, thump(0.3, 62, 0.05), 0); mixInto(a, thump(0.3, 54, 0.06), 0.24, 0.7); return a; });
one('breathHurt', 0.35, () => breath(2.6, 1, true, 320, 1700));
one('castors', 0.45, () => { const a = arr(2.7); brown(a); bp(a, 210, 0.7); env(a, (t) => hump(2.6, 0.4)(t) * (0.6 + 0.4 * Math.sin(t * 27))); mixInto(a, hinge(2.2, 240, 300, 5), 0.2, 0.18); return a; });
one('screws', 0.4, () => { const a = arr(6); for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) mixInto(a, hinge(0.16, 520 + k * 30, 700 + k * 20, 7), i * 1.45 + k * 0.24, 0.6); for (let i = 0; i < 4; i++) mixInto(a, clang(2600, 0.2, 0.03), i * 1.45 + 1.25, 0.5); return a; });
// a glass or a cup on the floor: one crack, and the pieces after it
one('glassBreak', 0.75, () => { const a = arr(1.1), c = arr(0.16); white(c); hp(c, 2600); ad(c, 0.0005, 0.03); mixInto(a, c, 0, 0.9); for (let i = 0; i < 26; i++) { const t = 0.012 + Math.pow(rr(0, 1), 2.2) * 0.62; mixInto(a, clang(rr(2300, 7200), rr(0.08, 0.3), rr(0.008, 0.05)), t, 0.6 * (1 - t)); } return a; });
one('boltHit', 0.7, () => { const a = arr(0.8); mixInto(a, clang(2100, 0.5, 0.06), 0); mixInto(a, clang(3300, 0.3, 0.04), 0.13, 0.5); mixInto(a, clang(2500, 0.3, 0.03), 0.22, 0.3); return a; });
one('steamRise', 0.6, () => { const a = arr(2.9); white(a); bp(a, 3800, 0.5); return env(a, (t) => (t < 1.1 ? 0.12 + 0.2 * t : t < 2.6 ? 1 : Math.max(0, 1 - (t - 2.6) * 4))); });
// a laugh by something that has only heard about laughing: the breaths are right, their places are not (3.2)
one('laughWrong', 0.6, () => { const a = arr(3.4); for (const [t, f, l] of [[0, 150, 0.16], [0.5, 148, 0.16], [0.71, 171, 0.3], [1.5, 150, 0.16], [2.35, 118, 0.62]]) { const v = arr(l + 0.1); osc(v, (q) => f * (1 + 0.5 * Math.min(1, q / l) * (l > 0.5 ? -0.5 : 0.25)), 'saw', 0.6); const n = arr(l + 0.1); white(n, 0.25); mixInto(v, n, 0); bp(v, 760, 1.1); env(v, hump(l, 0.7)); mixInto(a, v, t); } return a; });

export { gens };
const cache = {};
export const has = (k) => !!gens[k], keys = () => Object.keys(gens);
// ---------------- what the hotel does by itself (C9). Voices are murmurs until the recordings come (7D) ----------------
// the three knocks: one recording for the whole game, never changed (1.4, 2.5, C1.4, 6.7, the end)
one('knock3', 0.42, () => { const a = arr(2.6), h = arr(0.9); mixInto(h, thump(0.5, 96, 0.07), 0, 1); mixInto(h, clang(238, 0.8, 0.13), 0, 0.55); mixInto(h, clang(611, 0.4, 0.05), 0.002, 0.3); mixInto(h, noise(0.1, 1500, 1.2, 0.0005, 0.006), 0, 0.7); for (const t of [0, 0.72, 1.44]) mixInto(a, h, t); return a; });
// paper that moves by itself: softer and slower than when he turns a sheet. Only a lie of the map sounds like this (C1.5)
one('mapLie', 0.34, () => { const a = arr(1.3); pink(a); bp(a, 1500, 0.8); env(a, (t) => hump(1.2, 1.6)(t) * (0.35 + 0.65 * Math.abs(Math.sin(t * 7.3 + Math.sin(t * 19))))); for (let i = 0; i < 5; i++) mixInto(a, noise(0.08, rr(2200, 3400), 2, 0.001, 0.008), 0.25 + i * rr(0.12, 0.2), rr(0.1, 0.3)); return a; });
// one joint (D2): two dry clicks, wood and bone, nothing after it
for (let i = 0; i < 8; i++) one('klak_' + i, 0.7, () => { const a = arr(0.32), f = 540 + i * 47; mixInto(a, ring(0.2, [[f, 0.7, 0.016], [f * 2.31, 0.4, 0.009], [f * 3.9, 0.2, 0.005]], 0.0004), 0); mixInto(a, noise(0.08, 2100 + i * 130, 1.6, 0.0003, 0.004), 0, 0.9); mixInto(a, ring(0.16, [[f * 0.72, 0.6, 0.014], [f * 1.9, 0.3, 0.007]], 0.0004), 0.03 + (i % 4) * 0.009, 0.55); mixInto(a, thump(0.12, 170, 0.014), 0, 0.5); return a; });
// a child who hums half of the Mother's tune (D7) and leaves out the last note
one('childHum', 0.42, () => { const N = [[69, 1], [72, 1], [76, 1], [74, 1], [72, 1], [71, 1], [69, 2], [69, 1], [72, 1], [71, 1], [68, 1.6]], a = arr(14); let t = 0.2; for (const [m, d] of N) { const len = d * 1.08, v = arr(len), f = midi(m), w = rr(4.6, 5.6); osc(v, (x) => f * (1 + 0.006 * Math.sin(x * w * 6.28) - 0.03 * Math.exp(-x * 14)), 'sine', 0.6); osc(v, (x) => 2 * f * (1 + 0.006 * Math.sin(x * w * 6.28)), 'sine', 0.13); const n = arr(len); white(n, 0.05); bp(n, 900, 0.8); mixInto(v, n); env(v, (x) => Math.min(1, x / 0.09) * Math.min(1, Math.max(0, (len - x) / 0.22)) * (0.82 + 0.18 * Math.sin(x * 3))); mixInto(a, v, t); t += d; } return lp(a, 2200); });
const murmur = (sec, f, lilt, gaps) => { const a = arr(sec); let t = 0.05; while (t < sec - 0.35) { const len = Math.min(sec - t - 0.05, rr(0.35, 0.8)), v = arr(len), w = rr(3.2, 4.4); osc(v, (x) => f * (1 + lilt * Math.sin(x * w) - 0.09 * x), 'saw', 0.5); env(v, (x) => hump(len, 0.4)(x) * (0.3 + 0.7 * Math.abs(Math.sin(x * 10.5 + Math.sin(x * 7))))); bp(v, rr(400, 620), 1.1); const h = arr(len); white(h, 0.09); bp(h, 1800, 0.7); env(h, (x) => hump(len, 0.6)(x) * Math.abs(Math.sin(x * 13))); mixInto(v, h); mixInto(a, v, t); t += len + rr(...gaps); } return lp(a, 1500); };
one('murmur', 0.5, () => murmur(3.6, 106, 0.11, [0.08, 0.34])); one('murmurShort', 0.5, () => murmur(1.8, 108, 0.09, [0.04, 0.16])); one('murmurPolite', 0.45, () => murmur(2.4, 128, 0.04, [0.05, 0.1]));
one('handleTurn', 0.5, () => { const a = arr(1.35); mixInto(a, hinge(1, 340, 420, 6), 0, 0.6); mixInto(a, noise(0.2, 2300, 2, 0.0006, 0.009), 0.98, 0.9); mixInto(a, thump(0.2, 140, 0.02), 1.0, 0.7); return a; });

// once = not kept here: whoever asked has the only copy
export function generate(k, once = false) { if (!gens[k]) return null; if (!cache[k]) { D.rseed(Math.imul(k.split('').reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381), 2654435761)); for (let i = 0; i < 8; i++) rand(); /* or neighbours sound alike */ cache[k] = gens[k](); } const d = cache[k]; if (once) delete cache[k]; return d; }
// made on the other thread (maker.worker.js)
export function put(k, d) { cache[k] = d; }
export function forget(k) { delete cache[k]; }
export const made = (k) => !!cache[k];
