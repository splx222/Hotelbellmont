// "The bot walks from the car to Floor Zero and back up to reception", every metre on foot, by stairs or by lift.
import { game } from './headless.mjs';
import { Bot } from '../bot.js';
import { mainRoute } from './mainroute.js';
if (process.argv[1]?.endsWith('route.mjs')) { const seeds = process.argv.slice(2).map(Number); for (const s of seeds.length ? seeds : [1]) { const G = game('arrival', s), B = new Bot(G); try { const r = globalThis.R = mainRoute(B, seeds.length > 1 ? undefined : console.log); console.log('seed', s, 'ok', JSON.stringify(r), B.time.toFixed(0) + ' s'); } catch (e) { const O = G.hotel.lifts.O; console.log(O.state, O.at.n, O.target?.n, O.y, O.v, O.want, O.open, G.hotel.area, [...G.hotel.built.keys()].join(), [...G.hotel.jobs.keys()].join(), B.here()); console.log('seed', s, 'FAIL', e.stack.split('\n').slice(0, 4).join('\n')); process.exitCode = 1; } } }
