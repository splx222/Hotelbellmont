// Every number that shapes play lives here. Later phases add the numbers of parts C and D of CLAUDE.md under the same names.

// Movement: taken unchanged from The Third Voice (metres, seconds), so walking feels the same. Only the view angle is new (D4.2).
export const PLAYER = {
  walk: 1.95, run: 3.9, crouch: 1.05, // m/s
  wade: 0.4, wadeMin: 0.45, // in water: how much slower for each metre of depth, and never slower than this
  accel: 11, decel: 14,               // how fast the speed follows the keys
  eyeStand: 1.66, eyeCrouch: 1.05, eyeRate: 9,
  radius: 0.3, height: 1.6,
  view: 62, viewRun: 4,               // vertical degrees; running widens it a little
  strideWalk: 1.28, strideRun: 1.7, strideCrouch: 0.95,
  kneel: 0.3, stair: 0.13,            // s: getting down on one knee or up again; how long after the foot the eyes are on the next step
  sit: 0.95, rise: 0.85, crawl: 1.25, peep: 0.75, // s: into a chair, out of it, under a bed, to a keyhole
};
// how the head goes with the steps: metres up and down from the middle, and how much of that to the side
export const GAIT = { walk: { up: 0.021, side: 0.62 }, run: { up: 0.04, side: 0.45 }, crouch: { up: 0.013, side: 0.9 } };

// Doors and lifts (metres, seconds)
export const DOORS = { latch: 0.07, swing: 0.76, close: 0.85, slam: 0.62, reach: 2.1 }; // the handle first, then the leaf, wide open; shut again; shut behind somebody who runs
export const LIFTS = {
  P: { speed: 3.2 }, S: { speed: 2.8 }, O: { speed: 1.8 }, // m/s
  accel: 1.4, doors: 0.95, settle: 0.22,
};
// Floor Zero: how many pieces of corridor are kept on each side, and how deep it can get before the way back stops growing
export const ZERO = { around: 2, deepest: 6 };
// How the hotel is loaded: milliseconds of building per frame
export const LOAD = { ms: 4, shut: 11, wait: 24, /* shut: in a closed cabin; wait: its doors are waiting for the floor */ been: 2 }; // been: seconds in a room before it counts as visited and may change behind the player's back

// ---------------- sound (F5): how loud, how far, and what each floor sounds like when nothing happens ----------------
export const SOUND = {
  step: 1, device: 0.6, loop: 1, farVol: 0.8, reach: 17, loops: 12, far: [3, 9.4], // seconds between two sounds of life
  echoes: ['corridor', 'tile', 'small', 'elevator', 'lab', 'room', 'outdoor'], wet: { corridor: 0.42, tile: 0.55, small: 0.4, elevator: 0.4, lab: 0.75, room: 0.3, outdoor: 0.12 },
  beds: { f1: { roomtone: 0.05, ventilation: 0.02 }, f2: { roomtone: 0.05, ventilation: 0.03 }, f3: { amb_corridor: 0.05, ventilation: 0.022 }, f4: { amb_corridor: 0.06, ventilation: 0.022 }, f5: { amb_hospital: 0.045, hum: 0.012 }, f6: { amb_cinema: 0.05 }, f7: { amb_corridor: 0.026 }, f8: { lap: 0.075, amb_pool: 0.035 }, f9: { machine: 0.026, amb_technical: 0.024, ventilation: 0.026 }, f10: { ventilation: 0.036, amb_service: 0.05 }, f11: { deep: 0.07 }, f0: { amb_zero: 0.042 }, out: { rain: 0.12, wind: 0.09, sea: 0.09 }, lift: { roomtone: 0.03 } },
  dread: [0, 0.03, 0.045, 0.06, 0.07, 0.085, 0.1], grimOften: [0, 0.16, 0.26, 0.34, 0.4, 0.48, 0.5], grim: ['far_groan', 'far_groan', 'far_scream', 'guest_scratch', 'whisper_1', 'far_door', 'settle', 'dragFar'], // by chapter: a hum below everything, and how often the far sound is none a hotel makes
  rooms: { 'f11/cavity': { deep: 0.06, amb_cavity: 0.06 }, 'f9/fan': { vent_high: 0.08 }, 'f9/bunks': { lampBuzz: 0.012 }, 'out/causeway': { sea: 0.16 } },
  life: { f1: ['dishes', 'ringFar', 'lift', 'pipes', 'stepsFar'], f2: ['dishes', 'trolleyFar', 'talkFar', 'pipes', 'lift'], f3: ['far_door', 'talkFar', 'stepsFar', 'trolleyFar', 'pipes', 'doorClose', 'ringFar', 'lift'], f4: ['stepsFar', 'pipes', 'doorClose', 'talkFar', 'settle', 'lift'], f5: ['trolleyFar', 'pipes', 'doorClose', 'stepsFar'], f6: ['settle', 'pipes', 'stepsFar', 'billiard'], f7: ['settle', 'pipes', 'far_door'], f8: ['drip', 'drip', 'pipes', 'water_under'], f9: ['pipes', 'clank', 'metalDoorShut', 'lift'], f10: ['pipes', 'trolleyFar', 'doorClose', 'stepsFar', 'settle'], f11: ['drip', 'drip', 'settle', 'rock_crumbs'] },
};

// noises nobody makes (creatures/noises.js): seconds between two of them by chapter; after `lull` of them a long nothing; `apart` others before one comes again
export const NOISES = { every: [[18, 27], [7, 15], [4.4, 10.4], [3.2, 8.3], [3, 7.5], [2.8, 6.9], [2.5, 6.3]], lull: 12, nothing: [18, 30], apart: 13, /* three times as often as before (the owner, 25 Dec 2026) */ floors: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11'] };

// ---------------- Daniel (C6, C7): body, light, noise ----------------
export const BODY = {
  // by the state of the part, whole, light, serious, broken: legs: how fast he goes, how much running he has left; arms: how many times as long his
  // hands need; head: how much the picture swims; torso: the odds that a blow costs one state more
  legs: [1, 0.88, 0.74, 0.55], run: [1, 0.85, 0.45, 0], arms: [1, 1.4, 1.9, 2.6], head: [0, 0.3, 0.6, 1], torso: [0, 0.35, 0.7, 1],
  again: 0.5, eased: 240,             // the odds that a scratch on a light wound makes it serious; s that a painkiller works
  heal: 600, collapse: 360,           // s: a light wound heals by itself; a critical one takes him down
  sprint: 7, rest: 10, tired: 60, tiredRun: 0.6, // s of running, s until it is back, s of being tired after a contact and how much running that leaves
  dress: 5, seatEye: 1.12, breathNoise: 3,
};
export const TORCH = { // angle in degrees across, reach in m, minutes that one set of batteries lasts
  near: { name: 'Ближний', angle: 60, reach: 8, min: 12, power: 2.6 }, far: { name: 'Дальний', angle: 22, reach: 18, min: 5, power: 7 }, dim: { name: 'Приглушённый', angle: 45, reach: 3, min: 30, power: 1.5 },
  glow: 1.5, change: 2.5, start: 0.8,
};
// what he opens or switches is heard too (the owner, 25 Dec 2026): by the name of the thing, the first that fits; else `thing`
export const LOUD = [[/washing|pump|main lever|projector|generator|cistern|shower|valve|motor/, 10], [/fire door|refrigerator|fridge|oven|locker|wardrobe|safe|till|switchboard|hatch|metal|wheelchair|trolley/, 8], [/drawer|cabinet|cupboard|box|case|chest|files|pail|curtain|tap|vice|cover|typewriter|piano|recorder/, 6.5], [/switch|lamp|button|call|lantern|computer|monitors|radio|television|phone|gramophone/, 4], [/picture|candle|document|billiard|item/, 2.5]];
// din: all of it together, 0 to 1. Each noise adds gain * (r / 14) ** 1.6 (more when it is not a step), and it fades by itself
export const DIN = { full: 14, gain: 0.16, deed: 2.2, fade: 0.16, high: 10.2, calm: 7.5 }; // high, calm: m at which the meter turns red, and white again
// what the Guest makes of it (creatures/mind.js, heed): under `quiet` its clocks go slower, over `loud` up to so many times faster; over `near` it comes over; `hunt`: s of real din until it comes down to him
export const HEED = { quiet: 0.13, slow: 0.35, loud: 0.38, fast: 3.2, near: 0.62, again: 28, din: 0.8, hunt: 5, every: 80, listen: [3.4, 5], hears: 3.2, over: 6, patience: [9, 16], gone: [120, 220] }; // over: m, that near over him it stops and listens; patience: s of quiet until it gives up; gone: s it then stays far away
export const NOISE = { crouch: 1.5, carpet: 3, tile: 5, runCarpet: 9, run: 14, door: 8, handle: 6, thing: 5, take: 3.5, seat: 4, paper: 2.5, folder: 3, lamp: 2, slowDoor: 2, battery: 5, drop: 12, push: 10, wade: 8, shut: 0.5, wall: 1 / 3 };
export const HANDS = { hold: 0.35, slowDoor: 2.4, grille: 6, push: 2.6, wedge: 1.5, throwSpeed: 9, keepNoises: 24 };

// ---------------- the director (F7.3): how often the hotel may do something (C5.1, C5.3, C9, D3.4, D3.5) ----------------
export const DIRECTOR = {
  between: 60, afterMeet: 40, sceneStart: 20, poll: 0.25, // s between two events, after an encounter, after a scene has begun
  loudMost: 4, dangersMost: 5, dangerEvery: 1500, dangerFrom: 3, signs: 2, signsIn: 60, // C5.3: from chapter 3, 25 minutes apart, two signs in the last minute
  voiceEvery: 330, oddMost: 3, note: 5, // D3.4: one free line in 8 minutes; C2: a note is written 5 s later
  lift: { ride: 3, open: 8 }, back: 20, stay: 40, steps: { walk: 15, behind: 4, after: 0.3, turn: 1.2, most: 18 }, ring: 26, tv: 45, bed: 4, joints: [1.7, 3.1],
  map: { flap: 5, green: 60, wall: 20, looks: 3 },
};

// ---------------- the creatures' own minds (D3 to D7, C5) ----------------
export const MIND = {
  floors: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f9', 'f10'], from: 2, // where the Guest may be by itself, and from which chapter
  away: [70, 170], climb: 1.1, settle: 12, follow: 1.6, // s of real quiet after a contact; m/s up a shaft, s to find its way on another floor
  signs: [18, 55], falses: [40, 100], near: [3, 10],     // s between two true signs, between two false ones; how far from him it keeps
  see: { glimpse: 0.2, lost: 17, every: [200, 440], first: [120, 260], far: [8.5, 16], keep: 6, look: 0.7, freeze: 4, wait: 45, close: 5, slow: 0.6, retreat: 11 },
  meet: { every: [900, 1700], first: [360, 700], ring: 4, near: 6, wait: 14, first_: 300 }, // first_: s that the small frights stand back for a meeting that is due
  weight: { down: 20, block: 15, voice: 25, stand: 20, traces: 15 }, // C5.2; the attack has its own conditions
  danger: { every: [2400, 3900], first: [500, 1500], anger: 100, lit: 4, claim: 3, ran: 4, warn: [0.95, 0.75, 0.6, 0.2], most: 20, still: 1.6, reach: 1.15, lost: 4, search: 15, speed: 7.5 },
  // he looks at it, or towards it (off, radians), for so long: it comes (creatures/rush.js). away + still: his eyes off it for that long, and it goes over him; mercy: s until the next
  rush: { off: 0.5, far: 19, stare: { 2: 0.42, stand: 0.6, down: 0.9, block: 1.7, 'E-CRAWL': 0.5 }, speed: 19, gain: 95, reach: 1.35, away: 1.05, still: 0.2, mercy: 65, gone: 0.42, over: 0.4 },
  fright: { first: [160, 320], every: [420, 840], lunge: 0.65, jump: [650, 1300], odds: 0.36, rest: 240, again: 300, nick: 0.4 }, // s between two frights (creatures/frights.js); how often a meeting ends with it in his face; jump: s between those that wait for what he does, odds: how often one then comes; rest: s of peace after any scare, whichever it was; again: s until the same room may have a second one (the owner, 25 Dec 2026: sometimes there were three in one room)
  after: { wound: 0.6, lost: 0.25 },                      // what an attack costs; the rest: he wakes somewhere else
  up: { over: 300, much: 0.12, last: 60, few: 0.03, line: 12, near: 6, dark: 0.8, quiet: 120 }, // E-UP
  crawl: { most: 3, every: 900, behind: [5, 9], walk: [4, 6.5], flash: 0.13 },                    // E-CRAWL
  calls: { answer: 20, deaf: 3, quiet: 6, harmless: 0.25 },                                     // D3.4: he comes, or he never answers
  listener: { every: 1100, crawl: 1.25, sit: [1.8, 2.6], breath: [6, 14], touch: 1.4, lines: 1 },
  duty: { every: 1400, pace: 2.4, near: 0.8, ear: 1.1, wait: 70, guest: 60 },
  maid: { every: 2000, first: 360, near: [7, 24], wait: 210, warn: 0.22, lamp: 0.85, touch: 2.1, run: 8, speed: 8.5, reach: 1.05, most: 9, wound: 0.35 }, // the Maid (creatures/maid.js): s until she stands somewhere again; how far from him; light on her: after `warn` s she stops crying, after `lamp` she comes
  mother: { drift: 0.5, near: 1.9, stare: 0.8, still: 3, apart: [5, 12], touch: 0.95, lines: 4, every: 45 },
};
// the man in 412 and the chase of 6.7 (creatures/chase.js): metres, metres a second, seconds
export const CHASE = { unfold: 3.2, from: [6, 15], lay: 4.4, far: 6, quick: 7.5, slow: 2.4, reach: 1.15, lost: 16, rest: 5 };
