// Drives a Player class with a fixed list of key presses at a fixed 60 steps a second and writes down what it does.
// Used to prove that walking, running and crouching are the same as in The Third Voice:
//   node tools/tests/movement.mjs "<path to the horror folder>"   records the original into third-voice-movement.json
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';

const SCRIPT = [ // [seconds, keys held, keys tapped at the start, mouse per frame]
  [1.0, ['KeyW']], [0.5, []], [1.2, ['KeyW', 'ShiftLeft'], ['ShiftLeft']], [0.4, ['KeyW']], [0.6, ['KeyA']], [0.6, ['KeyS', 'KeyD']],
  [0.3, [], ['KeyC']], [1.2, ['KeyW']], [0.8, ['KeyD'], [], [6, 2]], [0.4, [], ['KeyC']], [1.0, ['KeyS']],
  [0.5, ['KeyW'], ['KeyC']], [1.0, ['KeyW', 'ShiftLeft'], ['ShiftLeft'], [-9, -3]], [4.0, ['KeyW', 'ShiftLeft']], [0.6, []],
];

export function trace(Player, resolve) {
  let held = [], taps = [], mouse = [0, 0]; const steps = [];
  const G = {
    time: 0, fear: 0, ui: { blocking: false },
    input: { sens: 0.0022, locked: true, kbLocked: false, take: () => mouse, down: (k) => held.includes(k), pressed: (k) => taps.includes(k) },
    world: { resolve, groundAt: () => 0, surfaceAt: () => 'concrete' },
    audio: { step: (s, o) => steps.push([+G.time.toFixed(3), o.vol]) },
  };
  const p = new Player(G), view = p.fovBase, frames = [], dt = 1 / 60, r = (v) => Math.round(v * 1e6) / 1e6; let n = 0;
  for (const [sec, keys, tap = [], m = [0, 0]] of SCRIPT) {
    held = keys; mouse = m;
    for (let i = 0; i < Math.round(sec * 60); i++) {
      taps = i === 0 ? tap : []; G.time += dt; p.update(dt);
      if (n++ % 6 === 0) { const c = p.camera; frames.push([p.pos.x, p.pos.z, p.speed, p.eye, c.position.x, c.position.y, c.position.z, c.rotation.x, c.rotation.y, c.rotation.z, p.fov - view, p.noise].map(r)); }
    }
  }
  return { frames, steps };
}
// an 8 x 7 m room, so sliding along walls is part of the comparison
export const room = (Collision) => { const w = new Collision(); for (const b of [[-9, -9, 9, -4], [-9, 3, 9, 9], [-9, -4, -4, 3], [4, -4, 9, 3]]) w.box(b[0], 0, b[1], b[2], 3, b[3]); return (p, r, h) => w.resolve(p, r, h); };
export const GOLDEN = new URL('./third-voice-movement.json', import.meta.url);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = pathToFileURL(process.argv[2] + '/').href;
  const { Player } = await import(src + 'src/engine/player.js'), { Collision } = await import('../../src/world/collision.js');
  // the original's own resolve() (world.js), so its collision is compared too; it only reads this.cols
  const w = fs.readFileSync(new URL(src + 'src/world/world.js'), 'utf8').replace(/\r/g, ''), body = w.match(/\n  resolve\(p, r, h\) \{\n([\s\S]*?)\n  \}\n/)[1];
  const c = new Collision(); room(class extends Collision { constructor() { super(); this.cols = c.cols; } });
  const orig = new Function('p', 'r', 'h', body).bind({ cols: c.cols });
  const t = trace(Player, orig); fs.writeFileSync(GOLDEN, JSON.stringify(t)); console.log('recorded', t.frames.length, 'frames,', t.steps.length, 'footsteps');
}
