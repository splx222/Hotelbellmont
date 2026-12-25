// Colours by floor: the "Look" column of B2. What the paint lies on (wood, paper, cloth) is in surfaces.js, the light in look.js.
import { rgb } from './mesher.js';
import { rng } from './atlas.js';
import { skins } from './surfaces.js';

const base = { dark: '#0c0b0a', lamp: '#fff0cc', plate: '#e6dcc0', rock: '#4a4642', bar: '#3a342c' };
const FLOORS = {
  out: { wall: '#8d8577', floor: '#4c4a46', trim: '#a89c86', ceil: '#6a665e', door: '#4b2d1a', step: '#6e6a62', rock: '#55524c' },
  f1: { dado: '#5d3b22', wall: '#b9a27e', floor: '#5c1f27', trim: '#5d3b22', ceil: '#d3c7ab', door: '#4e2f1b', step: '#7a5636', plate: '#d9b768' },          // walnut, brass, burgundy carpet
  f2: { dado: '#7a4e30', wall: '#c9b394', floor: '#5a2a26', trim: '#6e4428', ceil: '#d9d0bb', door: '#5c3520', step: '#8a5c38', plate: '#e2d6b4' },          // red velvet; its kitchens are white tile
  f3: { dado: '#8a5c2c', wall: '#bd9540', floor: '#63391f', trim: '#5f3b1e', ceil: '#d6c69c', door: '#6a4022', step: '#8a5a2c', plate: '#eadba8', lamp: '#ffd9a0', bar: '#a3916a' }, // mustard, orange lamps
  f4: { dado: '#b0ab84', wall: '#7d7f56', floor: '#46452f', trim: '#4e4a30', ceil: '#b9b494', door: '#55472a', step: '#6c6742', plate: '#ddd5ae', bar: '#8c8868' },          // olive, water stains
  f5: { dado: '#7fa58e', wall: '#a9c4ae', floor: '#8a9a8e', trim: '#dfe7da', ceil: '#dbe2d6', door: '#c9d6c8', step: '#b8c8ba', plate: '#eef2e8' },          // pale green tile, enamel
  f6: { dado: '#5a2a1c', wall: '#7a2328', floor: '#3c1518', trim: '#b98e42', ceil: '#5e1b20', door: '#4a1a18', step: '#6a2c22', plate: '#e8cf8a' },          // red and gold
  f7: { dado: '#c4b48a', wall: '#2f4468', floor: '#1d2a44', trim: '#c4b48a', ceil: '#d5d0c0', door: '#2a2440', step: '#6c6a70', plate: '#e4d298' },          // deep blue, untouched
  f8: { dado: '#5a9396', wall: '#7fb0ac', floor: '#5f8f90', trim: '#cfe0da', ceil: '#a9c2bc', door: '#3f6a70', step: '#9cc0ba', plate: '#e6f0ea' },          // blue-green, wet tile
  f9: { wall: '#85705a', floor: '#544a40', trim: '#7a5238', ceil: '#6b5f52', door: '#6a4a34', step: '#7a5a3c', bar: '#4a3024', lamp: '#ffd29a' }, // rust, orange light
  f10: { dado: '#7d7c56', wall: '#cbbd96', floor: '#6f665a', trim: '#8f8260', ceil: '#bdb493', door: '#8a7a56', step: '#988a66', plate: '#e8dfc2' },         // cream paint, worn lino
  f11: { wall: '#4a4541', floor: '#3a3633', trim: '#6a4c30', ceil: '#2c2926', door: '#5c4028', step: '#5a5048', rock: '#3d3936' },          // black rock
  f0: { dado: '#969490', wall: '#a5a3a0', floor: '#6e6c6a', trim: '#8f8d8a', ceil: '#b4b2af', door: '#8a8885', step: '#7e7c7a', plate: '#d8d6d2', lamp: '#f2f2f0' }, // almost no colour
};
// wood, cloth and metal of the furniture
const KIT = {
  out: ['#5d3a20', '#7a5030', '#5a2424', '#2f4a40', '#c89c48', '#7c7c78'], f1: ['#5a361d', '#7a4e2c', '#6e2628', '#2f4a40', '#c89c48', '#8c8c86'], f2: ['#5e3820', '#80542e', '#8a2226', '#c8b48c', '#c89c48', '#9aa09c'], f3: ['#6a4020', '#8a5a2e', '#b85a1e', '#7a4a1c', '#c08c3c', '#8c8474'],
  f4: ['#54401f', '#74603a', '#5c6c38', '#a08a48', '#a88c48', '#84846c'], f5: ['#a8a690', '#c8c8b4', '#dfe4da', '#8fb0a0', '#a8a890', '#d4dad2'], f6: ['#4a2416', '#6a3c22', '#8a1c24', '#b98e42', '#d0a24a', '#7c7468'], f7: ['#382216', '#553622', '#2f4478', '#c8b484', '#d0aa58', '#8c8c90'],
  f8: ['#b88a50', '#d0a870', '#3c8a92', '#e0d8b8', '#b0a060', '#a8b4b0'], f9: ['#5c4630', '#75603f', '#56584a', '#7a4428', '#9a7a3c', '#6c6a62'], f10: ['#6a5434', '#8a7450', '#7a6a4c', '#5e2428', '#a88a4c', '#807c70'], f11: ['#5a432a', '#74593a', '#6a6446', '#5a4a34', '#8a7444', '#5c5852'], f0: ['#8c8a86', '#a8a6a2', '#b8b6b2', '#9a9896', '#b0aea8', '#9c9a98'],
};
const white = { wall: '#d9ddd6', floor: '#8c918c', trim: '#b9c2bc', ceil: '#dfe2da', door: '#a8b0a8' };
const ROOMS = [
  [/^f1\/(admin\d|office|switchboard|counter)$/, { wall: '#a59c78', floor: '#6b4a2e' }], [/^f1\/service$/, { wall: '#c2b795', floor: '#6e6656', trim: '#8a8060' }], [/^f1\/reading$/, { wall: '#6e4a34', floor: '#4a2420' }], [/^f1\/toilets$/, { wall: '#d8cfb8', floor: '#6a665c' }],
  [/^f2\/(dining|bar)$/, { wall: '#7a2a2c', floor: '#4a3020', trim: '#8a6234' }], [/^f2\/(kitchen|cold|pantry|dish|trolleys|service|staff)$/, white], [/^f2\/20\d(-bath)?$/, { wall: '#a98c7c', floor: '#5e4438' }], [/^f2\/wing$/, { wall: '#ab8f7c', floor: '#5a2a26' }],
  [/^f[3-7]\/.*-bath$/, { floor: '#6e726c', trim: '#c8c8bc' }], [/^f3\/.*-bath$/, { wall: '#d9b877' }], [/^f4\/.*-bath$/, { wall: '#a3b08c' }], [/^f7\/.*-bath$/, { wall: '#7f97b4' }], [/^f[34567]\/(linen|housekeeping|service|servery)$/, { wall: '#cfc6ac', floor: '#6e6a5e', trim: '#968c70' }],
  [/^f6\/toilets$/, { wall: '#c8b49c', floor: '#5c5048' }], [/^f6\/(billiard)$/, { wall: '#2e4a38', floor: '#3a2418' }], [/^f6\/music$/, { wall: '#6a4a3a', floor: '#4a2e1e' }], [/^f6\/dance$/, { floor: '#7a4c28' }], [/^f6\/projection$/, { wall: '#5a5248', floor: '#3a342e' }],
  [/^f7\/garden$/, { wall: '#5a7a5c', floor: '#6a6454', trim: '#d0d0bc' }], [/^f8\/baths$/, { wall: '#b9beab', floor: '#6c7a78', trim: '#d8d8c8' }], [/^f8\/showers$/, { wall: '#a9bdb2' }], [/^f8\/changing\d$/, { wall: '#b4b89e', dado: '#4c7f80' }], [/^f8\/sauna$/, { wall: '#a8743c', floor: '#7a5228', ceil: '#a8743c' }], [/^f8\/children$/, { wall: '#d2b98a', floor: '#7c8a80' }], [/^f8\/(pump|service)$/, { wall: '#8c9c94', floor: '#5c625c' }],
  [/^f9\/archive$/, { wall: '#7a7060', floor: '#4c463e' }], [/^f9\/b12(door)?$/, { wall: '#6e6256', floor: '#3e3832' }], [/^f10\/manager$/, { wall: '#5a4630', floor: '#4a2420', trim: '#3e2816' }], [/^f10\/recording$/, { wall: '#6a6256', floor: '#443c34' }], [/^f10\/laundry$/, white],
];
// guest rooms were never all done up in the same year: each picks its own paper, carpet, covers and wood from what its floor has
const EACH = {
  f2: { wall: ['#a98c7c', '#b09a78', '#9c7f78'], cloth: ['#8a2226', '#6a3a4a', '#7a5a34'], cloth2: ['#c8b48c', '#b89c80'] },
  f3: { wall: ['#bd9540', '#b0883e', '#c4a562', '#a58a50', '#b57f3c'], floor: ['#63391f', '#74461f', '#5a3424', '#6a4a30'], cloth: ['#b85a1e', '#c08a34', '#8a4a20', '#9c6a2a', '#a8442a'], cloth2: ['#7a4a1c', '#c8a068', '#5a4a2c'], wood: ['#6a4020', '#5a3218', '#7a5030', '#8a6034'], wood2: ['#8a5a2e', '#7a4a24', '#9a6c3c'] },
  f4: { wall: ['#7d7f56', '#8a8660', '#73785a', '#8c8058'], floor: ['#46452f', '#4e4230', '#3c4434'], cloth: ['#5c6c38', '#7a6c34', '#4a5c4a', '#80603a'], cloth2: ['#a08a48', '#8c9468', '#6a5a38'], wood: ['#54401f', '#483420', '#64502c'], wood2: ['#74603a', '#826a40'] },
  f7: { wall: ['#2f4468', '#3a4a5e', '#34406e'], cloth: ['#2f4478', '#5a2c48', '#2c5a5c'], cloth2: ['#c8b484', '#b0b4b8'], wood: ['#382216', '#2c1a12', '#4a2c1a'] },
};
const cache = new Map();
export function palette(R) {
  const area = R.area?.[0] === 'z' ? 'f0' : R.area === 'flab' ? 'f9' : R.area === 'fx' ? 'f4' : R.area, k = area + '|' + R.id.replace(/^z\d+/, 'z'); let p = cache.get(k); if (p) return p;
  p = { ...base, ...(FLOORS[area] ?? {}), white: '#e9e5d8', black: '#1a1715', glass: '#b8ccc8', leaf: '#3f5e30', paper: '#e6dfca', red: '#a02c24' }; ['wood', 'wood2', 'cloth', 'cloth2', 'brass', 'metal'].forEach((n, i) => { p[n] = (KIT[area] ?? KIT.f1)[i]; }); p.linen = '#e4dfd0'; for (const [re, o] of ROOMS) if (re.test(R.id)) Object.assign(p, o); const own = /\/(\d{3})/.exec(R.id)?.[1], e = own && EACH[area]; if (e) { const r = rng('paint ' + area + own); for (const [n, l] of Object.entries(e)) { const c = l[Math.floor(r() * l.length)]; if (!(/bath/.test(R.id) && /wall|floor/.test(n))) p[n] = c; } } p.dado = p.dado ?? p.trim; p.opal = '#' + [1, 3, 5].map((i, k) => Math.round(parseInt(p.lamp.slice(i, i + 2), 16) * [0.66, 0.54, 0.4][k]).toString(16).padStart(2, '0')).join(''); p.groove = '#' + [1, 3, 5].map((i) => Math.round(parseInt(p.door.slice(i, i + 2), 16) * 0.55).toString(16).padStart(2, '0')).join(''); p.sill = /^f(5|8|9|10)$/.test(area) ? p.metal : p.brass; p = Object.fromEntries(Object.entries(p).map(([n, c]) => [n, rgb(c)])); p._skin = skins(area, R.id); p._seed = Math.floor(rng('seed ' + R.id)() * 9999); cache.set(k, p); return p;
}
