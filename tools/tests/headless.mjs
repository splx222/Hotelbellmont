// The game without a picture: the real world, player, doors and lifts, stepped as fast as the computer can.
import * as THREE from 'three';
import { Game } from '../../src/game.js';
import { Player } from '../../src/engine/player.js';
import { Collision } from '../../src/world/collision.js';
import { SCENES } from '../../src/story/scenes.js';
import { sheets } from '../../src/world/reflect.js';
import { panes } from '../../src/world/vista.js';
// free: nothing is locked, as in phases 1 to 3; the tests of keys and power say { free: false }
export function game(scene, seed = 1, { free = true, story = false } = {}) { sheets.clear(); panes.clear(); /* or every old game stays in memory */ 
  const keys = new Set(), pressedSet = new Set(), G = Object.create(Game.prototype);
  Object.assign(G, { debug: false, nostory: !story, free, started: true, paused: false, time: 0, fear: 0, root: null, scene: new THREE.Scene(), world: new Collision(), audio: { step() {} }, ui: { blocking: false, hint() {}, notice() {} }, state: { scene, seed, playtime: 0 },
    input: { locked: true, sens: 0.002, keys, pressedSet, down: (k) => keys.has(k), pressed: (k) => pressedSet.has(k), take: () => [0, 0], endFrame: () => pressedSet.clear() } });
  G.player = new Player(G); if (!SCENES[scene]) throw new Error('no scene ' + scene); G.enter(scene); return G;
}
