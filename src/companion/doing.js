// Nobody just stands there. Whoever waits does something of their own: writes, rubs the cold out of their hands, listens to the headset,
// walks over to a table and looks at what lies on it, tries the wall with a hand, and comes back. Who speaks, speaks with the hands too.
// It stops at once when a scene wants something of them (Actor: go, turn, pose, put).
import { round } from './way.js';

const pick = (l) => l[Math.floor(Math.random() * l.length)], rnd = (a, b) => a + Math.random() * (b - a);
// what each of them does with their hands [pose, how often], and what they do at a table, a wall, something low
const WAYS = {
  sara: { hands: [['write', 4], ['hug', 2], ['hair', 2], ['rub', 1], ['chin', 1], ['cross', 1]], at: ['write', 'touch', 'chin', 'peer'], say: ['say1', 'say3', 'say2'], rest: [2.5, 6] },
  thomas: { hands: [['write', 3], ['glasses', 2], ['watch', 2], ['behind', 2], ['cross', 1], ['hips', 1]], at: ['behind', 'write', 'peer', 'glasses'], say: ['say1', 'say3'], rest: [4, 9] },
  elliot: { hands: [['headset', 3], ['rub', 3], ['scratch', 2], ['hips', 1], ['cross', 1], ['hug', 2]], at: ['peer', 'touch', 'scratch', 'headset'], say: ['say2', 'say1', 'say3', 'say2'], rest: [1.4, 4] },
};
const SEAT = [['type', 5], ['tune', 2], ['back', 1], ['sit', 2]], THINGS = /sheet|framed|desk|table|shelf|panel|files|basin|picture|clip|board|counter|case|plant|radio|telephone|rack|clock|lamp|cabinet/i;
const draw = (l) => { let n = l.reduce((s, q) => s + q[1], 0) * Math.random(); for (const q of l) if ((n -= q[1]) < 0) return q[0]; return l[0][0]; };
export class Doing {
  constructor(a) { this.a = a; this.t = rnd(0.8, 3); this.now = null; this.last = null; this.home = null; this.talk = 0; this.seat = false; }
  get ways() { return WAYS[this.a.id] ?? null; }
  // whatever he was at, it is over. slow: he lets the hands sink himself
  drop(slow = true) { const a = this.a, n = this.now; this.now = null; this.home = null; this.t = rnd(...(this.ways?.rest ?? [3, 6])); if (!n) return; if (n.pose === 'write') a.P?.write(false); if (n.at && a.path && this.mine) a.path = null; this.mine = false; if (slow && a.poseName === n.pose) a.set(this.seat ? 'sit' : 'stand', 0.7); }
  update(dt) {
    const a = this.a, W = this.ways; if (!W || a.fixed || !a.here || !a.P) return; const S = a.cast.S, n = this.now, speaks = S.now?.actor === a, seat = ['sit', 'type', 'tune', 'back'].includes(a.poseName); this.seat = seat;
    if (a.path && !this.mine) { if (n) this.drop(false); return; }
    if (n?.at && S.talking()) { const back = this.home; this.drop(); a.gazeAt = null; if (back && Math.hypot(back.x - a.pos.x, back.z - a.pos.z) > 0.5) { this.mine = true; a.step({ x: back.x, y: a.pos.y, z: back.z }, back.yaw); } return; }
    // a word is underlined now and then, not every one
    if (speaks) { if (n && !n.word) this.drop(); if (!seat && !n && !this.busyHands && (this.talk -= dt) < 0) { this.talk = rnd(1.6, 4); if (Math.random() < 0.72) { this.now = { word: true, pose: pick(W.say), t: rnd(1.3, 2.6) }; a.set(this.now.pose, 0.42); } } } else this.talk = rnd(0.2, 1);
    if (n) { n.t -= n.at && a.path ? 0 : dt; if (n.at && !a.path && !n.there) { n.there = true; this.mine = false; a.gazeAt = n.at; a.set(n.pose, 0.7); if (n.pose === 'write') a.P.write(true); } if (n.t <= 0) { const back = n.at && this.home; this.drop(); a.gazeAt = null; if (back && Math.hypot(back.x - a.pos.x, back.z - a.pos.z) > 0.5) { this.mine = true; a.step({ x: back.x, y: a.pos.y, z: back.z }, back.yaw); } } return; }
    if (this.mine && !a.path) this.mine = false; if (speaks || this.mine || this.busyHands || (a.poseName !== 'stand' && !seat)) return; if ((this.t -= dt) > 0) return; this.t = rnd(...W.rest);
    if (seat) { a.set(draw(SEAT.filter((q) => q[0] !== a.poseName)), 0.8); this.t = rnd(4, 11); return; }
    // a few steps to something, if he may walk (rove = how far) and nobody is being spoken to
    if (a.rove && !S.talking() && Math.random() < 0.6 && this.stroll(W)) return;
    const g = draw(W.hands.filter((q) => q[0] !== this.last)); this.last = g; this.now = { pose: g, t: rnd(3.2, g === 'write' ? 11 : 6.5) }; a.set(g, 0.75); if (g === 'write') a.P.write(true);
  }
  get busyHands() { const r = this.a.rig; return !!r && ['L', 'R'].some((s) => r.ik[s] && !r.ik[s].posed && r.ik[s].want); }
  stroll(W) {
    const a = this.a, H = a.H, R = a.room, l = (R?.things?.pieces ?? []).filter((p) => { const d = Math.hypot(p.place.x - a.pos.x, p.place.z - a.pos.z); return THINGS.test(p.name) && d < a.rove && d > 0.9 && p !== this.seen; }); for (let i = 0; i < 4 && l.length; i++) {
      const p = l.splice(Math.floor(Math.random() * l.length), 1)[0], y = p.place.yaw ?? 0, x = p.place.x + Math.sin(y) * 0.9, z = p.place.z + Math.cos(y) * 0.9, w = round(a.G.world, H, a.pos, { x, z }, a.pos.y); if (!w || w.length > 4 || H.layout.cellAt(x, a.pos.y + 0.1, z, [...H.built.keys()])?.room !== R || a.cast.near(x, z, a)) continue;
      this.seen = p; this.home = { x: a.pos.x, z: a.pos.z, yaw: a.yaw }; const top = p.place.top ?? (/picture|framed|sheet|board|clock|clip/i.test(p.name) ? 1.5 : 0.8); this.now = { at: { x: p.place.x, y: a.pos.y + top, z: p.place.z }, pose: top > 1.2 ? pick(['behind', 'chin', 'touch', 'cross'].filter((q) => a.id !== 'elliot' || q !== 'behind')) : pick(W.at), t: rnd(4, 9) }; this.mine = true; a.step({ x, y: a.pos.y, z }, y + Math.PI); return true; } return false;
  }
}
