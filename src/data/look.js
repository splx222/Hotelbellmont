// How the picture looks: every strength of F1 in one place. Colours are light, not paint: 1 is as bright as white paper gets.
export const POST = {
  exposure: 0.72,                         // how the light becomes a picture (ACES film curve)
  bloom: 0.42, bloomWide: 0.3, bloomFrom: 0.85, // lamps bleed a little into the air: close by, far around, from this brightness on
  corners: 1.15, haze: 0.035, shaft: 0.012, // dark where things meet (ambient occlusion); the air one sees; how well one sees the beam in it
  trail: 0.1, trailHurt: 0.3, trailCalm: 0.04, // how much of the last picture stays: always, badly wounded, with «Меньше вспышек»
  grain: 0.036, dither: 0.012, vignette: 0.4,
  tvLines: 0.13, tvBlur: 0.9,            // «Телевизор»
};
// how much water stands on the floor of a room, 0 to 1
export const WET = [[/^f8\/(pool|showers|baths)$/, 0.62], [/^f8\/(changing|pump|corridor)/, 0.5], [/^f8\//, 0.3], [/^f9\/(b12|b12door|boiler|generator)$/, 0.58], [/^f9\/(corridor|bcorridor|fan|B)$/, 0.42], [/^f10\/(laundry|bypass|long)$/, 0.46], [/^f2\/(kitchen|dish|cold)$/, 0.4], [/^f11\//, 0.4], [/^f1\/toilets$|-bath$/, 0.3], [/^out\/forecourt$/, 0.62]];
export const TORCH_LOOK = { map: 1024, side: 0.17, down: 0.2, soft: 1.1, follow: 20, tint: [1, 0.93, 0.8], edge: 0.5 }; // where he holds it, beside and below the eyes
export const GRID = 0.8;                  // a corner that carries light at least every so many metres
export const GLOSS = 0.55;                // the painted highlight on brass, tile and varnish
// How dark the hotel is: every lamp, the light that walls throw back, what is left without lamps, the moon, the air. 1 = as it was drawn first
export const DIM = { main: 0.38, small: 0.8, bounce: 0.31, dark: 0.34, spill: 0.16, window: 0.62, fog: 0.3 };
// Per floor. main = ceiling lamps, small = lamps on tables and walls, bounce = what the walls throw back of the main light,
// dark = what the lamps leave in the shade. With every lamp off it is gone as well: then it is black (light.js, NIGHT; the owner, 25 Dec 2026), window = the moonlight that falls in from the world outside.
// fog = colour of the air; from = where it starts, m; thick = how fast it closes. lift/gain = the floor's own colour in shade and light
const F = (o) => ({ main: [1, 0.86, 0.64], small: [1, 0.66, 0.34], bounce: 0.3, dark: [0.05, 0.056, 0.072], window: [0.27, 0.36, 0.52], fog: [0.1, 0.085, 0.066], from: 5, thick: 0.02, mean: 0.56, lift: [0, 0, 0], gain: [1, 1, 1], sat: 1, ...o });
export const FLOOR = {
  out: F({ main: [1, 0.72, 0.4], small: [1, 0.7, 0.36], bounce: 0, dark: [0.15, 0.18, 0.24], fog: [0.03, 0.04, 0.06], from: 14, thick: 0.016, mean: 0.8, gain: [0.94, 1, 1.1], lift: [0, 0.002, 0.008] }),
  f1: F({ main: [1, 0.84, 0.62], fog: [0.12, 0.09, 0.06], gain: [1.02, 1, 0.93], sat: 0.78, mean: 0.5 }),
  f2: F({ main: [1, 0.84, 0.6], fog: [0.11, 0.075, 0.055], gain: [1.04, 0.98, 0.92], sat: 0.84, mean: 0.5 }),
  f3: F({ main: [1, 0.8, 0.54], small: [1, 0.64, 0.32], fog: [0.12, 0.082, 0.042], gain: [1.02, 0.99, 0.9], lift: [0.002, 0.001, 0], sat: 0.66, mean: 0.44 }),
  f4: F({ main: [0.93, 0.9, 0.58], small: [1, 0.72, 0.36], fog: [0.075, 0.08, 0.042], gain: [0.98, 1.03, 0.86], mean: 0.42, sat: 0.74 }),
  f5: F({ main: [0.94, 1, 0.86], small: [1, 0.84, 0.54], fog: [0.07, 0.09, 0.076], gain: [0.98, 1.01, 0.92], sat: 0.6, mean: 0.36 }),
  f6: F({ main: [1, 0.68, 0.42], small: [1, 0.6, 0.3], fog: [0.1, 0.042, 0.032], gain: [1.1, 0.95, 0.88], mean: 0.4, sat: 0.88, thick: 0.034 }),
  f7: F({ main: [0.9, 0.9, 0.86], small: [1, 0.76, 0.46], fog: [0.045, 0.055, 0.085], gain: [0.93, 0.98, 1.08], mean: 0.4, sat: 0.84 }),
  f8: F({ main: [0.78, 0.98, 0.92], small: [1, 0.86, 0.56], fog: [0.045, 0.09, 0.09], gain: [0.93, 1.02, 1.02], thick: 0.034, mean: 0.4, sat: 0.72, lift: [0, 0.004, 0.006] }),
  f9: F({ main: [1, 0.68, 0.38], small: [1, 0.6, 0.28], fog: [0.1, 0.055, 0.024], gain: [1.08, 0.95, 0.82], thick: 0.036, mean: 0.4, sat: 0.8 }),
  f10: F({ main: [0.95, 0.88, 0.64], small: [1, 0.7, 0.4], fog: [0.08, 0.072, 0.05], gain: [1.01, 1, 0.9], sat: 0.7, mean: 0.4 }),
  f11: F({ main: [0.6, 0.6, 0.6], small: [1, 0.62, 0.28], bounce: 0, dark: [0.17, 0.172, 0.19], fog: [0.022, 0.023, 0.028], thick: 0.03, gain: [0.97, 0.98, 1.05], sat: 0.8 }),
  f0: F({ main: [0.8, 0.82, 0.86], small: [0.86, 0.84, 0.8], dark: [0.09, 0.09, 0.1], fog: [0.17, 0.172, 0.18], from: 3, thick: 0.045, gain: [0.98, 1, 1.03], sat: 0.32, mean: 0.5 }),
};
export const floorLook = (area) => FLOOR[area?.[0] === 'z' ? 'f0' : area === 'flab' ? 'f9' : area === 'fx' ? 'f3' : area] ?? FLOOR.f1;

// mist, by room: how thick, and how high its three sheets hang over the floor
export const MIST = [
  [/^f8\/(pool)$/, [0.3, 0.62, 0.9, 1.25]], [/^f8\/(baths|showers|sauna)$/, [0.42, 0.45, 0.95, 1.95]], [/^f8\//, [0.16, 0.2, 0.5, 0.9]],
  [/^f9\/(boiler|generator|fan)$/, [0.28, 0.35, 1.0, 1.9]], [/^f9\/(corridor|b12|b12door|bunks|B)$/, [0.3, 0.22, 0.6, 1.95]], [/^f9\/(rest|records|monitor)$/, [0, 0, 0, 0]], [/^f9\//, [0.14, 0.2, 0.6, 1.9]],
  [/^f10\/(laundry|bypass)$/, [0.3, 0.3, 0.9, 1.9]], [/^f11\/cavity$/, [0.4, 0.25, 0.7, 1.15]], [/^f11\//, [0.32, 0.18, 0.5, 0.95]], [/^out\/causeway$/, [0.26, 0.15, 0.55, 1.05]],
];
// mirrors and water (world/reflect.js): size of their picture beside the real one, from how far on a mirror goes dull [starts, over], seconds until another one takes its turn
export const REFLECT = { size: 0.7, fade: [9, 13], turn: 0.18 };
