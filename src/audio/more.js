// The rest of the list in recording/sounds.txt: what he does with his hands, the lifts, the power, the floors. The names are the names of the
// list, so a recording of the same name takes the place of the one made here (tools/import-sounds.mjs).
import * as D from './dsp.js';
import { def, clang, breath, gens, footstep } from './recipes.js';
const { arr, white, pink, brown, lp, hp, bp, ad, env, mixInto, osc, ring, loopify, norm, rr, fadeEdges } = D;
const midi = (m) => 440 * 2 ** ((m - 69) / 12), hump = (len, p = 1) => (t) => (t > 0 && t < len ? Math.sin(Math.PI * t / len) ** p : 0);
const noise = (sec, f, q = 1, a = 0.001, d = 0.03) => { const n = arr(sec); white(n); bp(n, f, q); return ad(n, a, d); }, thump = (sec, f, d) => { const a = arr(sec); osc(a, (t) => f * (1 - Math.min(0.4, t * 3))); return ad(a, 0.001, d); };
const one = (k, peak, f) => def(k, () => norm(fadeEdges(f(), 0.004), peak)), loop = (k, peak, xf, f) => def(k, () => norm(loopify(f(), xf), peak));
const rub = (sec, f, rate = 30, q = 0.8) => { const a = arr(sec); pink(a); bp(a, f, q); return env(a, (t) => hump(sec, 0.8)(t) * (0.4 + 0.6 * Math.abs(Math.sin(t * rate + Math.sin(t * rate * 0.31) * 2)))); };
const creak = (sec, f0, f1, q = 7) => { const a = arr(sec), n = Math.floor(sec * 60); for (let i = 0; i < n; i++) mixInto(a, ring(0.05, [[f0 + (f1 - f0) * (i / n) + rr(-20, 20), 0.6, 0.006], [(f0 + (f1 - f0) * (i / n)) * 2.4, 0.3, 0.004]], 0.0004), (i / n) * (sec - 0.06) + rr(0, 0.006), hump(n, 0.7)(i)); void q; return a; };
const tick = (f = 2400, d = 0.004, g = 1) => { const a = noise(0.06, f, 2, 0.0003, d); for (let i = 0; i < a.length; i++) a[i] *= g; return a; }, put = (sec, ...l) => { const a = arr(sec); for (const [b, t, g] of l) mixInto(a, b, t, g ?? 1); return a; };
const motor = (sec, f, w) => { const a = arr(sec); osc(a, f, 'saw', 0.4); lp(a, 380); const n = arr(sec); brown(n, 0.7); mixInto(a, n); return env(a, w); };
const pebbles = (sec, n, lo, hi, p = 1.5) => { const a = arr(sec); for (let i = 0; i < n; i++) mixInto(a, noise(0.05, rr(lo, hi), 2, 0.0004, rr(0.002, 0.009)), rr(0, 1) ** p * (sec - 0.08), rr(0.06, 0.5)); return a; };
const again = (k, g = 1) => { const b = gens[k](); return g === 1 ? b : b.map((v) => v * g); };

// ---------------- his hands, his bag ----------------
for (let i = 0; i < 4; i++) one('step_wet_' + i, 0.6, () => put(0.4, [footstep ? again('step_tile_' + i, 0.6) : arr(0.1), 0], [rub(0.18, 900 + i * 90, 60, 1), 0.02, 0.7], [noise(0.12, 2600, 1.4, 0.004, 0.02), 0.07, 0.4]));
one('bandage', 0.4, () => put(4.6, [rub(1.1, 1500, 9), 0.05], [rub(0.9, 1100, 7), 1.3, 0.8], [rub(0.9, 1200, 8), 2.3, 0.8], [rub(0.35, 2700, 120, 1), 3.5, 1.2], [rub(0.5, 900, 12), 4, 0.6]));
one('pills', 0.4, () => put(2.6, [tick(3000, 0.006), 0.1], ...[0.5, 0.58, 0.72, 0.8, 0.95].map((t) => [ring(0.08, [[rr(3200, 4600), 0.6, 0.008]], 0.0003), t, 0.6]), [tick(1800, 0.006), 1.2, 0.7], [tick(1700, 0.006), 1.34, 0.7], [creak(0.3, 700, 900), 1.9, 0.4]));
one('bag_open', 0.4, () => put(1.5, [tick(2100, 0.01), 0.05], [ring(0.15, [[1900, 0.6, 0.03]], 0.0004), 0.05, 0.5], [rub(0.8, 700, 11), 0.2], [clang(3100, 0.2, 0.02), 0.75, 0.25], [clang(2300, 0.2, 0.02), 0.9, 0.2]));
one('bag_close', 0.4, () => put(1.1, [rub(0.6, 650, 13), 0.02], [tick(1900, 0.012), 0.72], [ring(0.15, [[1700, 0.6, 0.03]], 0.0004), 0.72, 0.5]));
one('battery_change', 0.45, () => put(2.5, [creak(0.45, 900, 1200), 0.05, 0.5], [tick(1500, 0.01), 0.75], [thump(0.1, 210, 0.012), 0.95, 0.5], [tick(1300, 0.01), 1.3], [thump(0.1, 240, 0.012), 1.32, 0.6], [creak(0.4, 1200, 950), 1.6, 0.5], [tick(2600, 0.006), 2.2]));
one('throw_object', 0.3, () => put(0.6, [rub(0.3, 900, 18), 0], [env(noise(0.4, 1300, 0.7, 0.1, 0.12), hump(0.35, 1.5)), 0.1, 0.7]));
one('map_fold', 0.4, () => put(1.3, [rub(0.5, 2100, 26), 0], [rub(0.35, 1700, 33), 0.45, 0.9], [noise(0.14, 700, 0.9, 0.002, 0.03), 0.92, 0.8]));
one('page_turn', 0.32, () => put(0.6, [rub(0.45, 2600, 14, 0.7), 0], [noise(0.1, 1100, 0.9, 0.004, 0.02), 0.4, 0.3]));
one('pliers_cut', 0.5, () => put(0.9, [creak(0.3, 500, 700), 0, 0.4], [tick(2900, 0.012), 0.42, 1.2], [clang(4200, 0.3, 0.04), 0.42, 0.4]));
one('multimeter', 0.35, () => put(1.1, [tick(1900, 0.006), 0.05], [tick(1900, 0.006), 0.2, 0.7], [(() => { const a = arr(0.28); osc(a, () => 1950); return env(a, hump(0.26, 0.3)); })(), 0.6, 0.35]));
one('ears_ringing', 0.25, () => { const a = arr(6); osc(a, () => 3950, 'sine', 0.6); osc(a, () => 5210, 'sine', 0.25); const n = arr(6); brown(n, 0.5); mixInto(a, lp(n, 240)); return env(a, (t) => Math.min(1, t * 6) * Math.exp(-t / 2)); });

// ---------------- doors and furniture ----------------
one('door_slam', 0.85, () => put(1.5, [thump(0.7, 66, 0.12), 0.02], [noise(0.4, 420, 0.7, 0.001, 0.06), 0.02], [noise(0.2, 1700, 1, 0.001, 0.02), 0.03, 0.6], ...[0.16, 0.25, 0.37].map((t, i) => [noise(0.1, 900, 1.5, 0.001, 0.02), t, 0.3 - i * 0.08])));
one('door_main', 0.6, () => put(3.6, [thump(0.4, 88, 0.06), 0.05], [creak(2.2, 150, 210), 0.3, 0.55], [rub(2.4, 260, 5), 0.3, 0.7], [thump(0.5, 70, 0.08), 3, 0.7]));
one('door_swing', 0.4, () => { const a = arr(2.8); for (let i = 0; i < 5; i++) { mixInto(a, creak(0.4, 420 + i * 20, 340 + i * 10), i * 0.52, 0.7 * 0.68 ** i); mixInto(a, noise(0.2, 380, 0.8, 0.03, 0.05), i * 0.52 + 0.26, 0.8 * 0.68 ** i); } return a; });
one('card_lock', 0.45, () => put(1.4, [rub(0.3, 2400, 70), 0.02, 0.7], [(() => { const a = arr(0.12); osc(a, () => 1240, 'square', 0.4); return fadeEdges(a, 0.01); })(), 0.5, 0.5], [clang(900, 0.3, 0.03), 0.78], [thump(0.2, 130, 0.02), 0.78, 0.9]));
one('keyhole', 0.3, () => put(0.8, [rub(0.3, 900, 16), 0, 0.6], [ring(0.12, [[2700, 0.5, 0.014], [4100, 0.3, 0.009]], 0.0004), 0.34], [thump(0.12, 180, 0.015), 0.45, 0.5]));
one('suitcase_open', 0.45, () => put(1.7, [clang(1700, 0.2, 0.02), 0.05], [tick(1500, 0.01), 0.05], [clang(1620, 0.2, 0.02), 0.32], [tick(1500, 0.01), 0.32], [creak(0.7, 260, 330), 0.6, 0.6], [thump(0.2, 120, 0.03), 1.35, 0.6]));
one('bed_sit', 0.45, () => put(1.6, [rub(0.5, 420, 9), 0, 1], [creak(0.35, 480, 380), 0.12, 0.6], [creak(0.25, 620, 540), 0.5, 0.4], [ring(0.5, [[212, 0.5, 0.12], [331, 0.3, 0.08]], 0.004), 0.16, 0.4]));
one('chair_move', 0.5, () => put(1, [creak(0.6, 210, 260), 0, 1], [rub(0.6, 700, 55), 0, 0.8], [thump(0.2, 140, 0.02), 0.66, 0.7]));
one('cup_down', 0.35, () => put(0.6, [ring(0.4, [[2350, 0.6, 0.05], [3900, 0.35, 0.03], [5600, 0.2, 0.02]], 0.0003), 0.03], [thump(0.1, 300, 0.01), 0.03, 0.6]));
one('blanket_sinks', 0.35, () => put(3.2, [rub(2.8, 620, 5, 0.6), 0, 1], [rub(1, 380, 7), 1.9, 0.6]));

// ---------------- lifts ----------------
one('lift_button', 0.4, () => put(0.5, [tick(1700, 0.008), 0.02], [thump(0.08, 260, 0.01), 0.02, 0.6], [tick(1300, 0.008), 0.17, 0.5]));
one('lift_doors_close', 0.5, () => put(2.6, [motor(1.9, () => 92, hump(1.9, 0.4)), 0, 0.7], [rub(1.8, 1300, 40), 0.05, 0.4], [thump(0.4, 82, 0.06), 1.95], [clang(740, 0.4, 0.05), 1.95, 0.4]));
one('service_doors', 0.65, () => { const a = arr(3.2); let t = 0.05; for (let i = 0; i < 26; i++) { mixInto(a, clang(rr(620, 1500), 0.3, rr(0.02, 0.05)), t, rr(0.25, 0.6)); t += rr(0.04, 0.09); } mixInto(a, rub(1.9, 520, 21), 0.05, 0.7); mixInto(a, thump(0.6, 72, 0.1), 2.35, 1.2); mixInto(a, clang(410, 0.7, 0.12), 2.35, 0.7); return a; });
loop('service_ride', 0.5, 0.6, () => { const a = motor(9, () => 58, () => 1); for (let t = 0.1; t < 8.8; t += rr(0.16, 0.34)) mixInto(a, clang(rr(500, 1300), 0.2, 0.03), t, rr(0.04, 0.2)); mixInto(a, rub(8.8, 700, 4), 0.1, 0.4); return a; });
one('old_lift_power', 0.6, () => put(4.6, [clang(520, 0.5, 0.08), 0.05], [thump(0.3, 90, 0.05), 0.05], [motor(4.2, (t) => 20 + Math.min(1, t / 3) * 38, (t) => Math.min(1, t / 2.6)), 0.3, 0.9], [clang(380, 0.6, 0.1), 3.1, 0.6]));
one('old_lift_doors', 0.65, () => again('service_doors'));
loop('old_lift_ride', 0.5, 0.7, () => { const a = motor(12, (t) => 47 + 1.5 * Math.sin(t * 1.1), () => 1); for (let t = 0.2; t < 11.6; t += 0.86) { mixInto(a, thump(0.2, 105, 0.03), t, 0.5); mixInto(a, clang(rr(430, 560), 0.4, 0.06), t + 0.03, 0.22); } mixInto(a, creak(1.4, 190, 240), 4, 0.35); mixInto(a, creak(1.1, 230, 180), 8.7, 0.3); return a; });
one('lift_power_lost', 0.7, () => put(3.8, [clang(900, 0.4, 0.04), 0.03, 0.8], [noise(0.2, 2600, 0.8, 0.001, 0.03), 0.03], [motor(3, (t) => 60 * Math.max(0.12, 1 - t / 2.6), (t) => Math.max(0, 1 - t / 2.8)), 0.1], [clang(330, 0.8, 0.14), 2.7, 0.7], [thump(0.5, 60, 0.1), 2.7]));

// ---------------- power, light, air, water ----------------
one('power_up', 0.6, () => put(5.4, [clang(610, 0.5, 0.07), 0.03], [thump(0.4, 74, 0.08), 0.03, 1.2], [motor(5, (t) => 50 * Math.min(1, 0.3 + t / 2.6), (t) => Math.min(1, t / 1.8) * Math.max(0, Math.min(1, (5 - t) / 1.6))), 0.2, 0.8], ...[1.1, 1.7, 2.2, 2.9].map((t) => [tick(2200, 0.012), t, 0.5])));
one('tube_start', 0.4, () => { const a = arr(2.4); for (const t of [0.05, 0.3, 0.42, 0.9, 1.3]) { mixInto(a, tick(3200, 0.006), t, 0.8); mixInto(a, ring(0.25, [[1240, 0.4, 0.05], [2480, 0.2, 0.03]], 0.0005), t, 0.4); } const h = arr(1.1); osc(h, () => 100, 'saw', 0.35); hp(h, 300); mixInto(a, env(h, (t) => Math.min(1, t * 4) * Math.max(0, 1 - t)), 1.3, 0.6); return a; });
one('lamp_swing', 0.3, () => { const a = arr(4.2); for (let i = 0; i < 6; i++) mixInto(a, creak(0.3, 760 - i * 14, 640 - i * 10), i * 0.68, 0.8 * 0.72 ** i); return a; });
one('fan_start', 0.55, () => { const a = motor(6.4, (t) => 14 + 60 * Math.min(1, t / 4.6), (t) => Math.min(1, t / 3)); const n = arr(6.4); pink(n); bp(n, 520, 0.5); mixInto(a, env(n, (t) => Math.min(1, t / 4.6) ** 2), 0, 0.8); mixInto(a, creak(0.8, 300, 420), 0.1, 0.5); return env(a, (t) => Math.min(1, (6.4 - t) / 1.4)); });
one('pump_start', 0.6, () => { const a = arr(4.8); mixInto(a, clang(560, 0.4, 0.05), 0.02, 0.7); let t = 0.3, g = 0.42; while (t < 4.4) { mixInto(a, thump(0.25, 82, 0.05), t, 0.9); mixInto(a, noise(0.2, 620, 0.8, 0.02, 0.05), t + 0.05, 0.4); t += g; g = Math.max(0.2, g * 0.92); } return env(a, (x) => Math.min(1, (4.8 - x) / 1)); });
one('water_falls', 0.5, () => { const a = arr(9.4), g = arr(9.4); pink(g); bp(g, 420, 0.5); mixInto(a, env(g, hump(9.3, 0.5)), 0); for (let i = 0; i < 60; i++) { const f = rr(240, 700), b = arr(0.2); osc(b, (t) => f * (1 + t * 3)); mixInto(a, ad(b, 0.004, 0.035), 1 + rr(0, 7.8), rr(0.1, 0.4)); } return a; });
one('water_under', 0.4, () => { const a = arr(5.4); brown(a); lp(a, 260); env(a, hump(5.3, 0.7)); for (let i = 0; i < 18; i++) { const f = rr(170, 420), b = arr(0.24); osc(b, (t) => f * (1 + t * 2.4)); mixInto(a, ad(b, 0.006, 0.05), rr(0.3, 4.8), rr(0.1, 0.35)); } return a; });
one('water_other_steps', 0.42, () => { const a = arr(6.2); for (let i = 0; i < 6; i++) mixInto(a, again('step_water_' + (i % 4)), 0.1 + i * 0.96 + rr(-0.05, 0.05), 0.7 + 0.05 * i); return lp(a, 1500); });

// ---------------- telephones, radios, machines ----------------
one('phone_short_tones', 0.35, () => { const a = arr(4.4); for (let i = 0; i < 6; i++) { const b = arr(0.36); osc(b, () => 425, 'sine', 0.8); mixInto(a, fadeEdges(b, 0.008), i * 0.72); } return a; });
one('radio_open', 0.4, () => put(0.42, [tick(2300, 0.006), 0.01], [env(noise(0.35, 1700, 0.6, 0.004, 0.2), hump(0.3, 0.3)), 0.03, 0.5])); one('radio_close', 0.4, () => put(0.4, [env(noise(0.25, 1800, 0.6, 0.004, 0.2), hump(0.2, 0.3)), 0, 0.6], [tick(1900, 0.008), 0.2]));
one('radio_lost', 0.4, () => { const a = arr(2.6); white(a); bp(a, 1600, 0.6); return env(a, (t) => (Math.sin(t * 33) * Math.sin(t * 13.7) > -0.1 ? 1 : 0.12) * Math.max(0, 1 - t / 2.4)); });
one('car_radio_shift', 0.45, () => { const a = arr(2.4); white(a, 0.5); bp(a, 1500, 0.5); const w = arr(2.4); osc(w, (t) => 700 + 900 * Math.abs(Math.sin(t * 2.7)), 'sine', 0.3); mixInto(a, env(w, hump(2.3, 0.6))); return env(a, (t) => hump(2.4, 0.4)(t) * (0.6 + 0.4 * Math.sin(t * 24))); });
one('speaker_crackle', 0.35, () => put(2.2, [thump(0.2, 90, 0.03), 0.02, 0.8], [pebbles(2, 34, 900, 2600, 1), 0.05], [(() => { const h = arr(2); osc(h, () => 100, 'saw', 0.2); return env(bp(h, 420, 0.8), hump(2, 0.4)); })(), 0.05, 0.5]));
one('computer_message', 0.3, () => { const a = arr(0.42); osc(a, () => 940, 'square', 0.3); lp(a, 2400); return env(a, (t) => (t < 0.14 || (t > 0.2 && t < 0.36) ? 1 : 0)); });
one('projector_stop', 0.45, () => { const a = arr(2.6); let t = 0.02, g = 0.045; while (t < 2.1) { mixInto(a, tick(1500, 0.006), t, 0.8); mixInto(a, tick(900, 0.005), t + g * 0.4, 0.4); t += g; g *= 1.075; } mixInto(a, thump(0.2, 130, 0.03), 2.15, 0.8); return a; });

// ---------------- what the floors sound like. Quiet and long; the engine sets how loud ----------------
const air = (k, sec, parts, more) => loop(k, 0.5, 1, () => { const a = arr(sec); for (const [f, q, g, w] of parts) { const n = arr(sec); f < 300 ? brown(n) : pink(n); bp(n, f, q); mixInto(a, env(n, (t) => 1 + (w ?? 0.2) * Math.sin(t * Math.PI * 2 * Math.round(sec / 9) / sec + f)), 0, g); } more?.(a, sec); return a; });
const tone = (a, f, g, w = 0) => { const n = Math.round(f * (a.length / D.SR - 1)) / (a.length / D.SR - 1); osc(a, (t) => n * (1 + w * Math.sin(t * 0.7)), 'sine', g); };
air('amb_corridor', 13, [[140, 0.6, 0.9], [620, 0.5, 0.16]], (a) => tone(a, 100, 0.03)); air('amb_hospital', 13, [[230, 0.6, 0.6], [1300, 0.6, 0.1]], (a) => { tone(a, 100, 0.05); tone(a, 200, 0.03); }); air('amb_cinema', 13, [[90, 0.7, 1], [300, 0.5, 0.15, 0.5]]);
air('amb_pool', 14, [[260, 0.5, 0.6, 0.5], [900, 0.6, 0.12, 0.6]], (a, s) => { for (let i = 0; i < 9; i++) { const f = rr(900, 1700), b = arr(0.3); osc(b, (t) => f * (1 + t * 1.6)); mixInto(a, ad(b, 0.002, 0.04), rr(0.4, s - 1.6), rr(0.05, 0.2)); } });
air('amb_technical', 13, [[110, 1.2, 1], [420, 0.6, 0.3]], (a) => { tone(a, 50, 0.14); tone(a, 100, 0.1); tone(a, 150, 0.04); }); air('amb_service', 13, [[170, 0.6, 0.8], [760, 0.6, 0.14, 0.4]], (a) => tone(a, 50, 0.05)); air('amb_cavity', 16, [[62, 0.6, 1, 0.6], [210, 0.4, 0.3, 0.7], [540, 0.4, 0.05, 0.8]]); air('amb_zero', 16, [[74, 1.6, 1, 0.1]], (a) => { tone(a, 58, 0.1, 0.004); tone(a, 61, 0.08, 0.003); });
loop('vent_high', 0.45, 0.8, () => { const a = arr(9); pink(a); bp(a, 780, 0.5); for (let t = 0.2; t < 8.6; t += rr(0.3, 0.8)) mixInto(a, clang(rr(900, 1500), 0.2, 0.02), t, rr(0.02, 0.07)); return a; });
// something heavy is pulled over a floor, a few rooms off
one('picture_straight', 0.16, () => lp(put(0.7, [rub(0.34, 900, 5, 0.6), 0.02, 0.5], [thump(0.09, 190, 0.012), 0.36, 0.55]), 1900)); // a frame slides over wallpaper and lies against it
one('dragFar', 0.4, () => lp(put(4.2, [rub(1.5, 420, 9, 3), 0.1], [rub(1.1, 360, 9, 3), 1.9, 0.9], [thump(0.5, 62, 0.1), 3.15, 0.8]), 640));
one('far_door', 0.5, () => lp(put(2.4, [thump(0.7, 70, 0.12), 0.05], [noise(0.4, 330, 0.8, 0.002, 0.07), 0.05, 0.8], [thump(0.4, 64, 0.1), 0.5, 0.15]), 700));

// ---------------- small lives above him (D4.2: false signs) ----------------
one('rat', 0.35, () => { const a = arr(2.6); let t = 0.05; while (t < 2.3) { mixInto(a, noise(0.03, rr(2600, 4300), 2.4, 0.0003, 0.003), t, 0.8 * hump(2.4, 0.5)(t)); mixInto(a, ring(0.05, [[rr(620, 900), 0.3, 0.008]], 0.0004), t, 0.3); t += rr(0.03, 0.075); } return a; });
one('moth', 0.22, () => { const a = arr(4.4); for (let i = 0; i < 34; i++) mixInto(a, ring(0.05, [[rr(3400, 4600), 0.5, 0.006]], 0.0003), rr(0, 1) ** 1.1 * 4.2, rr(0.2, 0.9)); const w = arr(4.4); pink(w); bp(w, 420, 0.8); mixInto(a, env(w, (t) => (0.5 + 0.5 * Math.sin(t * 150)) * Math.abs(Math.sin(t * 2.1))), 0, 0.2); return a; });
one('insulation_falls', 0.4, () => put(2.4, [rub(0.7, 1300, 40), 0], [rub(0.5, 700, 14), 0.5, 0.6], [noise(0.3, 420, 0.7, 0.01, 0.07), 0.95, 0.9], [pebbles(1.2, 26, 1600, 4200), 1, 0.5]));

// ---------------- the creatures ----------------
one('klak_fast', 0.7, () => { const a = arr(3.2); let t = 0.02, g = 0.3, i = 0; while (t < 2.9) { mixInto(a, again('klak_' + (i++ % 8)), t, 0.6 + 0.4 * (t / 3)); t += g; g = Math.max(0.09, g * 0.87); } return a; });
one('guest_scratch', 0.4, () => put(4, [rub(1.1, 1900, 17, 2), 0.05], [rub(0.7, 2300, 23, 2), 1.6, 0.7], [rub(1.2, 1700, 14, 2), 2.6, 0.9], [pebbles(3.8, 22, 2600, 5000, 1), 0.1, 0.4]));
for (let i = 0; i < 3; i++) one('grip_metal_' + i, 0.4, () => put(0.5, [clang(900 + i * 270, 0.35, 0.045), 0], [tick(3000, 0.005), 0, 0.8], [rub(0.12, 2800, 90, 2), 0.02, 0.5]));
one('guest_in_vent', 0.45, () => lp(put(5.2, [rub(4.8, 480, 3, 1), 0], ...[0.6, 1.5, 2.2, 3.3, 4.1].map((t) => [ring(0.6, [[rr(130, 210), 0.7, 0.12], [rr(380, 520), 0.3, 0.06]], 0.002), t, 0.6]), [clang(620, 0.4, 0.05), 2.9, 0.2]), 1500));
one('guest_attack', 0.9, () => put(2.4, [again('klak_1'), 0], [again('klak_5'), 0.07], [again('klak_2'), 0.12], [env(noise(0.7, 520, 0.6, 0.02, 0.3), hump(0.6, 1.2)), 0.1, 1], [thump(0.8, 54, 0.14), 0.42, 1.5], [noise(0.4, 300, 0.7, 0.001, 0.07), 0.42, 1], [breath(1.6, 1.3, false, 160, 620), 0.7, 1]));
loop('guest_chase', 0.6, 0.3, () => { const a = arr(6.3); let i = 0; for (let t = 0.02; t < 6; t += rr(0.13, 0.24)) { mixInto(a, again('spur_' + (i++ % 3)), t, rr(0.5, 1)); if (i % 3 === 0) mixInto(a, again('klak_' + (i % 8)), t + 0.05, rr(0.4, 0.8)); } return a; });
one('guest_voice_bed', 0.5, () => { const a = arr(5.6); brown(a); bp(a, 95, 1.2); env(a, (t) => hump(5.5, 0.5)(t) * (0.7 + 0.3 * Math.sin(t * 9))); const n = arr(5.6); pink(n); bp(n, 300, 2); return mixInto(a, env(n, (t) => hump(5.5, 0.7)(t) * Math.abs(Math.sin(t * 5.3))), 0, 0.35) ?? a; });
one('listener_breath', 0.45, () => { const a = arr(14); for (let i = 0; i < 4; i++) { mixInto(a, breath(1.5, 0.8, true, 380, 2100), i * 3.4 + 0.1, 0.8); mixInto(a, breath(1.7, 0.8, false, 340, 1800), i * 3.4 + 1.7, 0.9); } return a; });
one('duty_cloth', 0.3, () => put(1.8, [rub(1.1, 1300, 6, 0.6), 0], [rub(0.4, 2300, 20), 1.1, 0.4])); one('duty_tray', 0.35, () => put(1.4, [ring(1.2, [[1510, 0.5, 0.22], [2740, 0.35, 0.14], [4230, 0.2, 0.08]], 0.001), 0.03], [ring(0.4, [[2350, 0.5, 0.05]], 0.0004), 0.2, 0.4]));
loop('standing_breath', 0.45, 0.5, () => { const a = arr(9.6); for (const t0 of [0.2, 4.9]) for (let i = 0; i < 7; i++) { mixInto(a, breath(1.7, 0.5, true, rr(300, 460), rr(1300, 2200)), t0 + rr(0, 0.05), 0.35); mixInto(a, breath(2, 0.5, false, rr(260, 420), rr(1100, 1900)), t0 + 2.1 + rr(0, 0.05), 0.4); } return a; });

// ---------------- moments of the story ----------------
one('three_knocks_lift', 0.85, () => { const h = put(1.1, [thump(0.5, 104, 0.05), 0, 0.9], [clang(262, 0.9, 0.12), 0, 0.9], [clang(690, 0.5, 0.06), 0.001, 0.5], [clang(1480, 0.3, 0.03), 0.001, 0.25]); return put(3.2, [h, 0.02], [h, 0.86], [h, 1.7]); });
one('metal_hit', 0.8, () => put(1.5, [clang(340, 1.2, 0.18), 0.01], [clang(870, 0.7, 0.08), 0.01, 0.5], [thump(0.4, 96, 0.05), 0.01, 0.8]));
one('doors_zero', 0.6, () => { const a = arr(9.6); let t = 0.1; for (let i = 0; i < 13; i++) { mixInto(a, creak(0.5, rr(300, 420), rr(380, 520)), t, 0.35 + i * 0.03); mixInto(a, noise(0.2, 420, 0.8, 0.002, 0.04), t + 0.5, 0.3 + i * 0.03); t += rr(0.5, 0.75); } return a; });
one('clock_stopped', 0.3, () => put(2.6, [tick(2300, 0.006), 0.05], [tick(1900, 0.006), 0.95, 0.8], [ring(0.7, [[1870, 0.3, 0.14]], 0.001), 1.85, 0.4], [tick(1500, 0.005), 1.85, 0.5]));
one('rock_crumbs', 0.4, () => put(3.6, [thump(0.3, 130, 0.03), 0.05, 0.6], [pebbles(3.4, 46, 700, 3000, 1.9), 0.05]));

// ---------------- music that something in the hotel plays, very old and very quiet ----------------
const tune = (k, bpm, notes, bass, tint) => loop(k, 0.42, 0.05, () => { const beat = 60 / bpm, len = notes.reduce((s, n) => s + n[1], 0) * beat, a = arr(len + 0.05); let t = 0; for (const [m, d] of notes) { if (m) for (const [mul, g, dec] of [[1, 0.6, 0.9], [2, 0.2, 0.5], [3, 0.08, 0.3]]) { const v = arr(Math.min(len - t, d * beat + 1.2)); osc(v, (x) => midi(m) * mul * (1 + 0.0025 * Math.sin((t + x) * 5))); mixInto(a, ad(v, 0.012, dec), t, g); } t += d * beat; } t = 0; for (const b of bass) { for (const m of b) { const v = arr(Math.min(len - t, 1.8)); osc(v, () => midi(m), 'tri', 0.5); if (v.length > 100) mixInto(a, ad(v, 0.02, 0.8), t, 0.22); } t += (notes.reduce((s, n) => s + n[1], 0) * beat) / bass.length; } const h = arr(len + 0.05); white(h, 0.012); mixInto(a, h); hp(a, 190); return lp(a, tint); });
tune('music_lobby', 92, [[72, 1], [76, 1], [79, 1], [77, 2], [76, 1], [74, 1], [77, 1], [81, 1], [79, 3], [76, 1], [79, 1], [84, 1], [83, 2], [81, 1], [79, 1], [77, 1], [74, 1], [72, 3]], [[48, 64, 67], [53, 65, 69], [50, 62, 65], [48, 64, 67], [48, 64, 67], [55, 62, 67], [53, 62, 65], [48, 60, 64]], 3000);
tune('music_pool', 66, [[69, 2], [72, 1], [71, 2], [69, 1], [67, 2], [64, 1], [69, 3], [72, 2], [74, 1], [76, 2], [74, 1], [71, 2], [68, 1], [69, 3]], [[45, 60, 64], [52, 59, 64], [48, 60, 64], [45, 57, 60], [45, 60, 64], [48, 64, 67], [52, 59, 62], [45, 57, 60]], 1900);
tune('music_zero', 48, [[72, 1], [76, 1], [79, 1], [0, 2], [76, 1], [74, 1], [0, 1], [81, 1], [79, 2], [0, 2], [76, 1], [79, 1], [0, 1], [83, 2], [0, 3]], [[48, 63, 67], [53, 65, 68], [47, 62, 65], [48, 63, 67]], 1400);

// ---------------- the menu: keys on a board, a rubber stamp ----------------
one('ui_key', 0.35, () => put(0.4, [clang(3700, 0.2, 0.025), 0], [clang(4600, 0.15, 0.02), 0.05, 0.5])); one('ui_stamp', 0.5, () => put(0.4, [thump(0.2, 120, 0.02), 0.02], [noise(0.12, 700, 0.8, 0.001, 0.015), 0.02, 0.8]));
