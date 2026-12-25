// The Guest's mind (D3). It has one real place in the building at every moment: mostly inside the vents, near him or far away, and what he
// hears above him is above him. Out of the vents it comes only for something (an Act): to look at him, to meet him, rarely to take hold of
// him. It asks the director before each of them. It thinks without a picture too; the body, if there is one, is in flesh.js.
//   state 0 away · 1 presence · 2 watching · 3 a voice · C contact · 4 danger · 5 searching (D3.2)
import * as THREE from 'three';
import { MIND as M, HEED } from '../data/tuning.js';
import { FANS } from '../data/progress.js';
import { Routes } from '../world/routes.js';
import { can } from '../world/light.js';
import { find } from './roads.js';
import { Flesh } from './flesh.js';
import { Crawl, spot, seenBy, retreat } from './places.js';
import { watch, down, stand, block, voice, traces } from './meetings.js';
import { danger } from './danger.js';
import { up, crawl } from './setpieces.js';
import { closet, maidFace, maidReady } from './maid.js';
import { FRIGHTS, pickFright, door as behindDoor, sudden } from './frights.js';
import { rush } from './rush.js';
import { DREAD, vanish } from './dread.js';
import { Above } from './above.js';
import { heard, hearable } from './heard.js';
import { settings } from '../systems/settings.js';
import { Noises } from './noises.js';
import { leaving } from './leaving.js';
import { trueSign, falseSign, hush, smear } from './signs.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), OPEN = new Set(['ceiling', 'pipe', 'wall', 'gap', 'way']), MEETINGS = { down, block, voice, stand, traces };
const den = (id) => id.split('-')[0]; /* a room and its bathroom are one */ const NONE = new Error('no body'); Object.assign(FRIGHTS, DREAD);
export class Act { // a generator, step by step: a number is seconds, a function is asked every frame until it says true
  constructor(mind, id, gen, o = {}) { Object.assign(this, { mind, id, gen, wait: 0, t: 0, ...o }); }
  step(dt) { this.t += dt; if (typeof this.wait === 'number') { this.wait -= dt; if (this.wait > 0) return false; } else if (!this.wait(dt)) return false; for (let i = 0; i < 40; i++) { let r; try { r = this.gen.next(); } catch (e) { if (e !== NONE) throw e; this.result = false; return true; } if (r.done) { this.result = r.value; return true; } this.wait = r.value ?? 0; if (typeof this.wait === 'number' ? this.wait > 0 : !this.wait(0)) return false; } return false; }
}
export class Mind {
  constructor(X) {
    this.X = X; this.t = 0; this.state = 0; this.until = 0; this.area = null; this.n = null; this.p = V(); this.act = null; this.log = []; this.roads = new Map(); this.wait = 0; this.used = {}; this.rings = {}; this.claims = {}; this.lastMeet = null; this.lastVoice = null; this.deaf = 0; this.odd = []; this.marks = []; this.sights = 0; this.meets = 0; this.ups = []; this.lit = 0; this.lamp = 0; this.anger = null; this.sawAt = -99; this.heardAt = null; this.still = 0; this.dreads = [];
    this.due = {}; this.first = true; this.flesh = null; this.small = []; this.noises = new Noises(this); this.above = new Above(this); this.din = 0;
  }
  get D() { return this.X.D; } get G() { return this.X.G; } get H() { return this.X.H; } get P() { return this.X.P; } get S() { return this.X.D.story; }
  get on() { const G = this.G; return !!this.H && !this.D.free && !G.nostory && !G.film && this.S.on; }
  roll(a, b) { this.r ??= this.X.dice('mind ' + Math.round(this.X.t)); return a + (b - a) * this.r(); }
  pick(l) { return l[Math.floor(this.roll(0, l.length))]; }
  routes(area) { let R = this.roads.get(area); if (!R) { this.roads.set(area, (R = new Routes(this.H.layout, [area]))); R.vents = R.nodes.filter((n) => n.kind === 'vent'); } return R; }
  // ---------------- where it is ----------------
  // the ventilation: from here nothing is to be seen of it
  vents(area = this.area) { return this.routes(area).vents; }
  flat(n, p = this.P.pos) { return Math.hypot(n.x - p.x, n.z - p.z); }
  settle(p = this.p, area = this.area) { this.area = area; const l = this.vents(area); this.n = l.length ? [...l].sort((a, b) => this.flat(a, p) - this.flat(b, p))[0] : null; this.walk = null; if (this.n) this.p.set(this.n.x, this.n.y, this.n.z); }
  go(n, speed = M.follow) { if (!n || !this.n || n === this.n) return; const w = find(this.n, n, (q) => q.kind === 'vent'); this.walk = w && w.length > 1 ? { w, i: 1, speed } : null; }
  // could it have come to this point since he last knew where it was? then it has (F7.3: nothing is ever faked)
  claim(p) { if (!this.on || this.X.chapter < M.from) return true; if (this.act || this.scripted || !M.floors.includes(this.H.area) || (this.H.area === 'f7' && !this.S.did('E6'))) return !this.act; if (this.area !== this.H.area) return false; const d = Math.hypot(p.x - this.p.x, p.z - this.p.z); if (d / M.follow > this.t - (this.knownAt ?? -99)) return false; this.settle(p); this.state = Math.max(1, this.state); this.knownAt = this.t; return true; }
  travel(dt) { const w = this.walk; if (!w) return; let s = w.speed * dt; while (s > 0 && w.i < w.w.length) { const q = w.w[w.i], d = Math.hypot(q.x - this.p.x, q.y - this.p.y, q.z - this.p.z); if (d <= s) { this.p.set(q.x, q.y, q.z); this.n = q; s -= d; w.i++; } else { this.p.x += ((q.x - this.p.x) / d) * s; this.p.y += ((q.y - this.p.y) / d) * s; this.p.z += ((q.z - this.p.z) / d) * s; s = 0; } } if (w.i >= w.w.length) this.walk = null; }
  // to the floor he is on, through the shafts: that takes as long as it takes
  climb(area) { const Y = (a) => this.H.layout.areas.get(a)?.cells[0]?.y ?? 0; this.moving = { area, t: this.area ? Math.abs(Y(area) - Y(this.area)) / M.climb + M.settle : M.settle }; this.walk = null; }
  arrived() { const a = this.moving.area; this.moving = null; this.area = a; if (a !== this.H.area) return; const l = this.vents(a).filter((n) => this.flat(n) > 12); const n = l.length ? this.pick(l) : this.vents(a)[0]; if (!n) { this.n = null; return; } this.n = n; this.p.set(n.x, n.y, n.z); this.knownAt = this.t; }
  away(sec = this.roll(...M.away)) { this.state = 0; this.until = this.t + sec; this.anger = null; if (this.n && this.area === this.H.area) { const l = [...this.vents()].sort((a, b) => this.flat(b) - this.flat(a)); this.go(l[Math.floor(this.roll(0, Math.min(4, l.length)))], M.follow); } }
  // somebody has told it where he is (D6): it will be on this floor within so many seconds
  summon(sec) { if (!M.floors.includes(this.H.area)) return; this.state = 1; this.until = 0; if (this.area !== this.H.area) { this.climb(this.H.area); this.moving.t = Math.min(this.moving.t, sec * 0.8); } this.due.sign = Math.min(this.due.sign ?? 1e9, this.t + sec); this.due.roam = 0; }
  // ---------------- peace after a scare ----------------
  // whatever frightened him, for a while nothing else does; and a room that had its scare has no second one for long
  shock(room = this.inRoom, sec = M.fright.rest) { this.rest = Math.max(this.rest ?? 0, this.t + sec); if (room) (this.shocks ??= {})[den(room)] = this.t; }
  get rested() { return this.t >= (this.rest ?? 0); }
  get spent() { const R = this.X.cell?.room; return !!R && !R.corridor && this.t < (this.shocks?.[den(R.id)] ?? -1e9) + M.fright.again; }
  // a meeting is due: there are few of them, and the small frights would always come before it
  get meeting() { const d = this.due.meet; return d != null && this.t > d && this.t < d + M.meet.first_ && this.X.chapter >= M.from && (this.rings[this.X.chapter] ?? 0) < M.meet.ring; }
  // ---------------- how loud he is ----------------
  // quiet, and its clocks go slower; loud, and they run. Louder still, and it comes over; and if he goes on like that, it comes for him
  heed(dt) {
    const q = this.D.noise.din, X = this.X; if (X.chapter < M.from || this.first || !X.cell || this.act || this.area !== this.H.area) { this.din = Math.max(0, this.din - dt); this.hushed = 0; return; }
    const k = q > HEED.loud ? HEED.fast * Math.min(1, (q - HEED.loud) / (0.95 - HEED.loud)) : q < HEED.quiet ? -HEED.slow : 0; if (k) for (const w of ['sign', 'see', 'meet', 'fright', 'jump', 'roam']) if (this.due[w] > this.t) this.due[w] = Math.max(this.t, this.due[w] - k * dt); if (k > 0 && this.state === 0) this.until -= k * dt * 2;
    if (q > HEED.near && this.t > (this.calledAt ?? -99) + HEED.again) { this.calledAt = this.t; this.used.called = (this.used.called ?? 0) + 1; if (this.state === 0) this.until = Math.min(this.until, this.t + 3); this.due.sign = Math.min(this.due.sign ?? 1e9, this.t + this.roll(3, 7)); if (this.n && !this.moving) { const l = [...this.vents()].sort((a, b) => this.flat(a) - this.flat(b)); this.go(l[0], 3.4); this.due.roam = this.t + 14; } }
    // it is over him and he keeps quiet: it stays and listens, and after a while it gives up and goes somewhere else (the owner, 25 Dec 2026)
    const over = this.state !== 0 && !this.moving && !this.anger && !this.scenes() && this.flat(this.p) < HEED.over, still = q < HEED.quiet; if (over && still) { this.hushed = (this.hushed ?? 0) + dt; this.due.roam = Math.max(this.due.roam ?? 0, this.t + 1); if (this.hushed > (this.patience ??= this.roll(...HEED.patience)) && this.quiet()) { this.hushed = 0; this.patience = null; leaving(this); return; } } else this.hushed = Math.max(0, (this.hushed ?? 0) - dt * (still ? 0.5 : 4));
    this.din = q > HEED.din ? this.din + dt : Math.max(0, this.din - dt * 0.4); if (this.din > HEED.hunt && this.rested && this.t > (this.huntAt ?? -999) + HEED.every && !this.scenes() && !this.moving && hearable(this)) { if (!X.ask('act', 'шум')) { this.din -= 1; return; } this.din = 0; this.huntAt = this.t; this.used['шум'] = (this.used['шум'] ?? 0) + 1; this.start('шум', heard(this), { state: 2, hold: true, after: () => { X.met = X.t; this.shock(); this.due.fright = Math.max(this.due.fright ?? 0, this.t + 25); this.away(...(this.log.at(-1)?.out === 'ушло' ? [this.roll(...HEED.gone)] : [this.roll(20, 50)])); if (this.log.at(-1)?.out === 'ушло') X.field.saw('guest', 'quiet'); } }); }
  }
  // ---------------- what he feels of it, and what he does that brings it (the owner, 25 Dec 2026: more sudden, more reactive) ----------------
  feel(dt) {
    const P = this.P, X = this.X, D = this.D, c = X.cell, h = this.head(), on = X.chapter >= M.from && !!c && !c.room.safe && this.area === this.H.area && !this.moving && this.state !== 0; const d = h ? h.distanceTo(P.pos) : Math.hypot(this.flat(this.p), 2.6), mad = this.act?.id === 'бросок' || this.act?.id === 'исчез' || this.act?.id === 'blackout' || this.act?.id === '4' || this.t < (this.scared ?? 0), near = mad ? 1 : on ? Math.max(0, Math.min(1, 1 - (d - 2.5) / 6.5)) : 0;
    this.dreadK = (this.dreadK ?? 0) + (near - (this.dreadK ?? 0)) * Math.min(1, dt * (mad ? 6 : 0.8)); this.G.fear = settings.calm ? 0 : 0.55 * this.dreadK; if (this.dreadK > 0.22 && (this.heart = (this.heart ?? 0) - dt) <= 0) { this.heart = 1.25 - 0.72 * this.dreadK; X.play('heart', { vol: 0.12 + 0.5 * this.dreadK, rate: 0.95 + 0.15 * this.dreadK }); }
    // the way he turns, opens, reads and runs
    const y = P.yaw, dy = Math.atan2(Math.sin(y - (this.yaw0 ?? y)), Math.cos(y - (this.yaw0 ?? y))); this.yaw0 = y; this.spun = (this.spun ?? 0) * Math.exp(-dt * 1.9) + dy; const paper = D.ui?.folder?.open === 'map', read = this.paperT ?? 0; this.paperT = paper ? read + dt : 0; this.runT = P.running && P.moving ? (this.runT ?? 0) + dt : 0; let q = null;
    if (c) for (const o of X.doors()) { const go = (o.want ?? 0) > 0.5 && o.L.kind === 'door' && !o.dead; if (!go) { this.gone_?.delete(o); continue; } if ((this.gone_ ??= new Set()).has(o)) continue; this.gone_.add(o); if ((o.open ?? 0) < 0.3 && this.flat(o.center) < 2.4) q = o; }
    if (X.chapter < M.from || this.t < (this.due.jump ??= this.t + this.roll(...M.fright.jump)) || !on || D.sat || D.hid || this.H.riding) return; let id = null, go = null; const w = this.H.lastUsed; this.H.lastUsed = null;
    if (w?.kind === 'wardrobe' && w.state && this.flat(P.pos, w.heard ?? P.pos) < 3 && maidReady(this)) { id = 'closet'; go = () => closet(this, w); } else if (q) { const o = q.L.A.room === c.room ? q.L.B?.room : q.L.A.room; if (o && !o.safe && o.mesh && o.kind === 'room') { id = 'door'; go = () => behindDoor(this, q, o); } } else if (!paper && read > 3 && !D.ui?.busy) { id = 'paper'; go = () => this.anyone(); } else if (Math.abs(this.spun) > 2.1 && !P.running && c.h < 3.3) { id = 'turn'; this.spun = 0; go = () => this.anyone(); } else if (this.runT > 3.2 && FRIGHTS.over.ok(this)) { id = 'over'; this.runT = 0; go = () => FRIGHTS.over.go(this); }
    if (!id || this.act || !this.rested || this.spent || this.meeting || this.scenes()) return; if (this.roll(0, 1) > M.fright.odds) { this.due.jump = this.t + 12; return; } if (!X.ask('act', id)) return; this.due.jump = this.t + 20; this.scare(id, go());
  }
  anyone() { return maidReady(this) && this.roll(0, 1) < 0.5 ? maidFace(this) : sudden(this); }
  scare(id, gen) { return this.start(id, gen, { state: 2, hold: true, after: (r) => { if (!r) return; this.shock(); this.used['fright ' + id] = (this.used['fright ' + id] ?? 0) + 1; this.lastFright = id; this.frightAt = this.t; this.due.fright = this.t + this.roll(...M.fright.every); /* it used to keep the 20 s set at its start, and only `rest` held the next one back */ this.due.jump = this.t + this.roll(...M.fright.jump); this.X.met = this.X.t; this.write({ what: id, room: this.inRoom }); } }); }
  // ---------------- what it knows about him ----------------
  eyes(dt) { this.feel(dt);
    const P = this.P, D = this.D, h = this.head(); this.still = P.moving ? 0 : this.still + dt; if (D.body.on) this.lamp += (1 - this.lamp) * dt * 0.004; else this.lamp -= this.lamp * dt * 0.004;
    if ((this.upT = (this.upT ?? 0) - dt) <= 0) { this.upT = 0.5; this.ups.push(P.pitch > 0.35 ? 1 : 0); if (this.ups.length > 2 * (M.up.over + M.up.last)) this.ups.shift(); }
    if (h && this.X.looks(h.x, h.y, h.z, 0.6, 16)) { this.sawAt = this.t; const b = D.body.beam, d = h.distanceTo(P.eyePos), f = P.forward; if (b.power > 0 && d < b.reach && ((h.x - P.eyePos.x) * f.x + (h.y - P.eyePos.y) * f.y + (h.z - P.eyePos.z) * f.z) / d > b.cos) this.lit += dt; else this.lit = Math.max(0, this.lit - dt); if (this.lit > M.danger.lit) { this.provoke('свет в голову'); this.lit = 0; } }
    { const A = this.act, need = A && !this.bare && h && !this.scripted ? M.rush.stare[A.id] : null; if (need && this.t > (this.mercy ?? 0) && !D.hid && this.X.looks(h.x, h.y, h.z, M.rush.off, M.rush.far)) { if ((this.stare = (this.stare ?? 0) + dt) > need) this.snap(); } else this.stare = Math.max(0, (this.stare ?? 0) - dt * 1.5); }
    if (P.running && P.moving && this.t - this.sawAt < M.danger.ran && h) { this.ran = (this.ran ?? 0) + dt; if (this.ran > 1) { this.provoke('побежал'); this.ran = 0; } } else this.ran = 0;
    const id = this.X.cell?.room.id; if (id && id !== this.inRoom) { this.inRoom = id; const c = this.claims[id]; if (c && ++c.n >= M.danger.claim) { c.n = 0; this.provoke('пришёл в третий раз'); } }
    if (D.hid && !this.hid) { this.hid = D.hid; const k = 'hide ' + id; this.used[k] = (this.used[k] ?? 0) + 1; if (this.used[k] === 3) hush(this, id); } else if (!D.hid) this.hid = null;
  }
  // whatever it was doing, it lets go of it and comes. Its body stays where it is
  snap(why) { const A = this.act; this.stare = 0; this.act = null; this.hush(); A.gen.return(); this.X.wall?.(null); this.sights++; /* mostly it comes. Sometimes it is only gone, and that is not better */ const gone = !why && (this.fled ?? 0) < 2 && this.roll(0, 1) < M.rush.gone; this.fled = gone ? (this.fled ?? 0) + 1 : 0; if (gone) return void this.start('исчез', vanish(this), { state: 2, hold: true, after: () => { this.shock(); this.due.see = this.t + this.roll(...M.see.every); this.due.jump = Math.max(this.due.jump ?? 0, this.t + 25); this.due.fright = Math.max(this.due.fright ?? 0, this.t + 30); this.X.met = this.X.t; this.away(this.roll(15, 40)); } }); this.start('бросок', rush(this, why), { state: 4, hold: true, after: () => { this.shock(); this.due.see = this.t + this.roll(...M.see.every) * 1.6; this.due.jump = Math.max(this.due.jump ?? 0, this.t + 60); this.due.meet = Math.max(this.due.meet ?? 0, this.t + 120); this.due.fright = Math.max(this.due.fright ?? 0, this.t + 45); this.away(this.roll(40, 90)); } }); }
  // a sound that goes on: it ends with what it belongs to, however that ends
  loop(key, o) { const v = this.X.play(key, { loop: true, ...o }); if (v) (this.loops ??= []).push(v); return v; }
  hush(sec = 0.2) { for (const v of this.loops ?? []) v?.stop?.(sec); this.loops = []; }
  provoke(why) { if (!this.anger && this.act?.id !== '4') this.anger = { why, t: this.t }; }
  // where its head is, when it is out in the open; else null
  head() { const p = this.out && (this.flesh?.shown ? this.flesh.head : this.out.p); return p ? V(p.x, p.y, p.z) : null; }
  // ---------------- every moment ----------------
  update(dt) {
    if (!this.on) { if (this.act) this.drop(); this.flesh?.update(dt); if (this.above.at) this.above.dispose(); return; } this.t += dt; if (can.bake && !this.flesh && this.X.chapter >= M.from) this.flesh = new Flesh(this); this.flesh?.update(dt); this.noises.update(dt); for (const q of [...this.small]) if (q.update(dt)) { q.dispose?.(); this.small.splice(this.small.indexOf(q), 1); }
    this.heed(dt); this.eyes(dt); if (this.act) { if (this.mustStop()) this.drop(); else if (this.act.step(dt)) this.done(); }
    if (this.moving && (this.moving.t -= dt) <= 0) this.arrived(); this.travel(dt); if (!this.above.want) this.above.follow(); this.above.update(dt); const g = this.X.guest, h = this.head(); g.area = this.area; g.state = { C: 4, 4: 5, 5: 6 }[this.act?.state ?? this.state] ?? this.act?.state ?? this.state; g.x = h?.x ?? this.p.x; g.z = h?.z ?? this.p.z; g.y = h?.y ?? this.p.y;
    if ((this.wait -= dt) > 0) return; this.wait = 0.25; this.think();
  }
  mustStop() { const S = this.S, A = this.act; return this.H.riding || this.H.area !== A.area || !this.X.cell || (this.X.cell.room.safe && A.id !== '4') || this.scenes() || (!A.speaks && !!S.now && S.now.via !== 'person' && A.id === '2'); }
  // a scene has it: then it is where the scene says
  scenes() { const s = this.S.cast.shapes.find((q) => q.kind === 'guest' && q.shown); if (s) { this.p.copy(s.pos); this.scripted = true; } return !!s || this.S.runs.some((r) => r.prio === 3 && r.talks) || this.S.runs.some((r) => r.C.quiet && r.talks); }
  drop() { const A = this.act; this.act = null; this.bare = false; this.hush(); A.gen.return(); if (A.id === '4' && this.dreads.length) this.dreads.at(-1).out ??= 'ушёл от него'; const seen = this.out && this.seen(0.9); if (seen) this.dark(0.5); this.leaveBody(); if (A.state === 'C') this.met(A); }
  leaveBody() { if (this.out) { const p = this.head(); this.settle(V(p.x, p.y, p.z), this.act?.area ?? this.area); this.knownAt = this.t; } this.out = null; this.flesh?.hide(); this.X.wall?.(null); }
  done() { const A = this.act; this.act = null; this.hush(0.6); this.leaveBody(); if (A.state === 'C' && A.result !== false) this.met(A); else if (A.id === '2' && A.result) { this.sights++; this.X.met = this.t0(); this.due.see = this.t + this.roll(...M.see.every); } else if (A.id === '2' && A.result === null) this.due.see = this.t + 8; else if (A.after) A.after(A.result); else if (A.state === 'C') this.due.meet = this.t + 25; }
  t0() { return this.X.t; }
  met(A) { this.meets++; this.shock(); const id = A.room; this.lastMeet = A.id; this.rings[this.X.chapter] = (this.rings[this.X.chapter] ?? 0) + 1; this.due.meet = this.t + this.roll(...M.meet.every); if (id && A.id !== 'traces') { this.claims[id] ??= { n: 1 }; this.X.meet(id); this.D.body.exhaust(); } else this.X.met = this.X.t; if (!this.anger) this.away(); this.write({ what: A.id, room: id }); }
  write(o) { this.log.push({ t: Math.round(this.X.t), ...o }); if (this.log.length > 80) this.log.shift(); }
  start(id, gen, o = {}) { this.act = new Act(this, id, gen, { area: this.H.area, room: this.X.cell.room.id, ...o }); this.X.why = `Постоялец: ${id}`; return true; }
  // ---------------- four times a second ----------------
  // marks of long hands: with every chapter there are more of them where he goes, and never while he looks
  prints() { const R = this.X.cell?.room, k = R && `${R.id}@${this.X.chapter}`; if (!R?.corridor || this.X.chapter < 2 || this.used[k]) return; this.used[k] = 1; smear(this, R, Math.min(5, this.X.chapter)); }
  think() {
    const X = this.X, H = this.H, c = X.cell, a = H.area; if (!c || H.riding || this.act) return; if (this.scenes()) return; if (this.scripted) { this.scripted = false; if (M.floors.includes(a)) this.settle(this.p, a); this.knownAt = this.t; this.away(); }
    const early = X.chapter < M.from; if (early && !(X.chapter === 1 && this.S.did('1.4'))) return; if (this.first) { this.first = false; this.due = { see: this.t + this.roll(...M.see.first), meet: this.t + this.roll(...M.meet.first), sign: this.t + 20, false_: this.t + this.roll(...M.falses), crawl: this.t + 240, fright: this.t + this.roll(...M.fright.first), danger: this.t + this.roll(...M.danger.first), roam: 0, ...this.due }; }
    const own = M.floors.includes(a) && (a !== 'f7' || this.S.did('E6')); if (own && this.t > this.due.false_ && !c.room.safe && this.quiet()) { this.due.false_ = this.t + this.roll(...M.falses); falseSign(this); }
    if (!own) { this.anger = null; return; } if (this.area !== a) { if (this.moving?.area !== a) this.climb(a); this.anger = null; return; } if (this.moving) return; if (!this.n) return this.settle(this.p, a);
    this.prints(); if (this.state === 0) { if (this.t < this.until && !this.anger) return; this.state = 1; } this.roam(); if (this.anger) return this.rage(); if (this.t > this.due.sign && this.quiet() && !c.room.safe) { this.due.sign = this.t + this.roll(...M.signs); trueSign(this); return; }
    if (this.t < (this.calm ?? 0) || !this.rested) return; if (this.spent) { const later = this.t + this.roll(8, 25); for (const k of ['fright', 'see', 'meet']) this.due[k] = Math.max(this.due[k] ?? 0, later); return; } /* not on the threshold of the next room either */ if (this.t > (this.due.up ?? 0) && !early && (this.used.upTried ?? 0) < 3 && up(this, 'ready') && X.ask('act', 'E-UP')) return this.start('E-UP', up(this), { state: 1, hold: true, after: (r) => { this.used.upTried = (this.used.upTried ?? 0) + 1; this.due.up = this.t + 240; if (r) { this.shock(); this.calm = this.t + M.up.quiet; this.used.up = 1; X.met = X.t; } } });
    if (this.t > (this.due.fright ?? (this.due.fright = this.t + 60)) && !this.D.sat && !this.meeting) { const id = pickFright(this); if (id && X.ask('act', id)) { this.due.fright = this.t + 20; return this.scare(id, FRIGHTS[id].go(this)); } } if (early) return;
    if (this.t > this.due.crawl && crawl(this, 'ready') && X.ask('act', 'E-CRAWL')) return this.start('E-CRAWL', crawl(this), { state: 2, after: (r) => { this.due.crawl = this.t + (r ? M.crawl.every : 25); if (r) { this.shock(); this.used.crawl = (this.used.crawl ?? 0) + 1; X.met = X.t; this.write({ what: 'E-CRAWL', room: this.inRoom }); } } });
    if (this.t > this.due.meet && (this.rings[X.chapter] ?? 0) < M.meet.ring) { if (this.flat(this.n) > M.meet.near) return; const id = this.which(); if (id && X.ask('act', id)) { this.due.meet = this.t + 45; return this.start(id, MEETINGS[id](this), { state: 'C', hold: id !== 'traces', speaks: id === 'voice' }); } }
    if (this.t > this.due.see && !this.D.sat && X.ask('act', 'наблюдение')) { this.due.see = this.t + 25; this.start('2', watch(this), { state: 2 }); }
  }
  quiet() { const X = this.X, U = this.D.ui; return !X.talk && !X.run && !U?.look?.open && !this.D.work; }
  // near him, but never twice in the same place for long; far off while it is away
  roam() { if (this.walk || this.t < this.due.roam) return; this.due.roam = this.t + this.roll(9, 24); const hot = this.t > this.due.meet - 20 || this.anger, [lo, hi] = hot ? [1.5, M.meet.near - 0.5] : M.near, l = this.vents().filter((n) => { const d = this.flat(n); return n !== this.n && d > lo && d < hi; }); const n = l.length ? this.pick(l) : [...this.vents()].sort((a, b) => this.flat(a) - this.flat(b))[0]; this.go(n, hot ? 2 : M.follow); }
  // C5.2: which of them. Never the same twice in a row
  which() { const l = Object.entries(M.weight).filter(([k]) => k !== this.lastMeet && MEETINGS[k](this, 'ready')).map(([k, w]) => [k, k === 'voice' && this.deaf >= M.calls.deaf ? w * 0.3 : k === 'block' && this.deaf >= M.calls.deaf ? w * 2 : w]); let r = this.roll(0, l.reduce((a, q) => a + q[1], 0)); for (const [k, w] of l) if ((r -= w) <= 0) return k; return l[0]?.[0] ?? null; }
  // something he did has roused it (C5.3). First he hears it, then the director is asked
  rage() { const X = this.X, no = this.t < this.due.danger ? 'рано' : X.refuse('danger', '4'); if (!no) { const why = this.anger.why; this.anger = null; X.ask('danger', 'опасность'); return this.start('4', danger(this, why), { state: 4, hold: true }); } if (/^не было/.test(no)) { if (this.t > (this.growl ?? 0) && this.quiet()) { this.growl = this.t + this.roll(5, 8); if (this.flat(this.n) > 9) this.due.roam = 0; else trueSign(this, 'klak'); } } else if (/рано|больше не|ранен|^ещё/.test(no)) { X.why = `Постоялец: ${this.anger.why}, но ${no}`; this.anger = null; return; } if (this.t - this.anger.t > M.danger.anger) this.anger = null; }
  // ---------------- small help for the acts ----------------
  seen(off = 0.5, far = 18) { const h = this.head(); return !!h && this.X.looks(h.x, h.y, h.z, off, far); }
  dark(sec) { this.S.dark(sec); this.X.play('tube', { vol: 0.3 }); }
  klak(vol = 0.6, p = this.head() ?? this.p, lp) { this.X.play(`klak_${Math.floor(Math.random() * 8)}`, { pos: V(p.x, p.y, p.z), vol, rand: 0.04, ...(lp && { lp }) }); this.X.sign(true); this.lastKlak = this.t; this.klakAt = V(p.x, p.y, p.z); }
  masked() { const c = this.X.cell; return !!c && this.D.facts.has('main') && (FANS.includes(c.room.id) || this.X.doors().some((d) => FANS.includes((d.L.A.room === c.room ? d.L.B?.room : d.L.A.room)?.id))); }
  *spot(o) { return yield* spot(this, o); }
  retreat(n, o) { return retreat(this, n, o); }
  seesNode(n) { return seenBy(this, n); }
  // the body, if there is one, laid along a way; gives back what moves it
  *crawl(way) { const F = this.flesh; if (F) { yield* F.prepare([...new Set(way.map((n) => n.cell.room))]); if (!(yield* F.lay(way))) throw NONE; } const w = new Crawl(this, way); this.out = w; return w; }
  open(n) { return OPEN.has(n.kind); }
  // ---------------- saves, ?debug ----------------
  snapshot() { return structuredClone({ t: Math.round(this.t), area: this.moving?.area ?? this.area, p: this.p.toArray().map((v) => +v.toFixed(2)), state: this.state === 0 ? 0 : 1, until: Math.round(this.until), used: this.used, rings: this.rings, claims: this.claims, lastMeet: this.lastMeet, lastVoice: this.lastVoice, lastFright: this.lastFright, deaf: this.deaf, odd: this.odd, marks: this.marks, sights: this.sights, meets: this.meets, due: this.due, first: this.first, calm: this.calm ?? 0, rest: this.rest ?? 0, shocks: this.shocks ?? {}, lamp: +this.lamp.toFixed(3), log: this.log.slice(-20), dreads: this.dreads }); }
  restore(s) { if (!s) return; const { p, area, ...o } = structuredClone(s); Object.assign(this, o); this.area = null; this.p.set(...p); if (area && M.floors.includes(area) && this.H) { this.settle(this.p, area); } }
  dispose() { this.act?.gen.return(); this.act = null; for (const q of this.small) q.dispose?.(); this.small = []; this.above.dispose(); this.flesh?.dispose(); this.flesh = null; }
  get line() { const n = (v) => Math.max(0, Math.round((v ?? 0) - this.t)); return `Постоялец: ${this.area ?? '-'} состояние ${this.act ? this.act.state + ' (' + this.act.id + ')' : this.state}${this.moving ? ', в шахте' : ''}  до знака ${n(this.due.sign)}  до взгляда ${n(this.due.see)}  до встречи ${n(this.due.meet)}  видел ${this.sights}, встретил ${this.meets}, опасно ${this.X.dangers}${this.anger ? '  зол: ' + this.anger.why : ''}`; }
}
