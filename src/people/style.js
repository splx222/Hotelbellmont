// How each of them carries themselves (rig.js): nobody walks like anybody else. Everything is measured against a plain walk = 1 or 0.
// pace, stride = speed and length of a step · arm = how far each arm swings [left, right] · elbow = how bent it hangs, degrees · out = arms away from the body
// lean = the whole back forward, stoop = shoulders and neck · toe = toes turned out · narrow = feet set before each other · sway = hips from side to side
// roll = shoulders against the hips · bob = centimetres up and down · nod = the head goes with the step · knee = how high the knee comes · pocket = the hand that stays in the coat
// limp = [side, how much] · rest = how restless standing is
export const PLAIN = { pace: 1, stride: 1, arm: [1, 1], elbow: 0, out: 0, lean: 0, stoop: 0, toe: 5, narrow: 0, sway: 1, roll: 1, bob: 0.6, nod: 0, knee: 1, pocket: null, limp: null, rest: 1 };
const of = (o) => ({ ...PLAIN, ...o });
export const STYLE = {
  daniel: of({ arm: [0.9, 1.05], elbow: 5, toe: 7, sway: 0.8, bob: 0.7 }), double: of({ arm: [0.7, 0.7], toe: 7, sway: 0.7, lean: -2, bob: 0.3, rest: 0.25 }),
  sara: of({ stride: 1.06, arm: [0.8, 0.7], elbow: 14, toe: 1, narrow: 2.4, sway: 1.5, roll: 0.85, bob: 0.9, knee: 1.05, rest: 0.9 }),
  elliot: of({ pace: 1.06, stride: 0.93, arm: [1.3, 1.1], elbow: 9, out: 3, lean: -2, stoop: 7, toe: 13, sway: 0.75, roll: 1.7, bob: 2, nod: 2.6, knee: 1.15, rest: 1.9 }),
  thomas: of({ pace: 0.95, stride: 0.9, arm: [0.75, 0], elbow: 4, lean: 3.5, stoop: 6, toe: 12, sway: 0.55, roll: 0.55, bob: 0.2, knee: 0.8, pocket: 'R', rest: 0.6 }),
  registrar: of({ stride: 0.85, arm: [0.15, 0.15], lean: -1.5, toe: 3, sway: 0.2, roll: 0.15, bob: 0, knee: 0.75, rest: 0 }), duty: of({ stride: 0.85, arm: [0, 0], lean: -1.5, toe: 3, sway: 0.2, roll: 0.1, bob: 0, knee: 0.75, rest: 0 }),
  man412: of({ pace: 0.8, stride: 0.7, arm: [0.5, 0.35], elbow: 16, lean: 8, stoop: 14, toe: 9, sway: 1.3, knee: 0.7, limp: ['L', 0.5] }),
};
export const styleOf = (id = '') => STYLE[id] ?? STYLE[Object.keys(STYLE).find((k) => id.startsWith(k))] ?? PLAIN;
