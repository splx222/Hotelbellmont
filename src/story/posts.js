// Where somebody stands or sits while no scene moves them (companion/cast.js). They come and go only while nobody can see the place.
const E = Math.PI / 2, W = -Math.PI / 2, y = (n) => -6.5 * (n - 1);
export const POSTS = [
  // Elliot before the camera screens, from the moment the group splits up until the line goes dead (3.5)
  { who: 'elliot', area: 'f1', pose: 'sit', at: { x: -3.55, y: 0, z: 6.3, yaw: W }, when: (S) => S.done['0.5'] && !S.running('0.5') && !S.done['3.5'] && !S.running('3.5') },
  // Sara: in the rest room of the ninth floor, before the cup, until he finds her there
  { who: 'sara', area: 'f9', at: { x: -1.45, y: y(9), z: 3.9, yaw: W }, when: (S) => S.done['1.2'] && !S.done['1.5'] && !S.v.with },
  { who: 'sara', area: 'f8', at: { x: 0.6, y: y(8), z: 9.6, yaw: 0 }, rove: 0, when: (S) => S.done['2.1'] && S.D.facts.has('main') && !S.done['4.3'] && !S.v.with },
];
