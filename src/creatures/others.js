// The three who are not the Guest, when no scene has them (D5 to D7): each has one rule, each waits in its own kind of place, and there is
// never more than one of them anywhere. The Listener: be quiet. The Duty: don't look away. The Mother: trust the water, not your eyes.
import * as THREE from 'three';
import { MIND as C, DIRECTOR } from '../data/tuning.js';
import { Act } from './mind.js';
import { find } from './roads.js';
import { route } from '../companion/way.js';
import { clear, angle } from './places.js';
import { jolt } from './frights.js';
import { SHOWN, REAL } from '../world/reflect.js';
import { Maid, maid, ROOMS } from './maid.js';
import { mother, hum, shore, wet, floorAt, POOL } from '../story/ch4.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wait = (f, max) => { let t = 0; return (dt) => (t += dt) >= max || f(dt); }, off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const DEN = ['f9/boiler', 'f9/fan', 'f9/workshop', 'f5/xray', 'f5/isolation', 'f5/bathroom', 'f10/laundry'], POSTS = { f1: ['f1/lobby', 'f1/hall', 'f1/lifthall'], f6: ['f6/foyer', 'f6/dance', 'f6/auditorium', 'f6/lifthall'], f10: ['f10/corridor', 'f10/long', 'f10/lifthall'], f3: ['f3/ring', 'f3/end'], f4: ['f4/north', 'f4/south', 'f4/lifthall'], f5: ['f5/corridor'] };
const LINES = { listener: [13, 14, 15, 16, 17, 18, 19, 20], duty: [21, 22, 23, 24, 25, 26, 27, 28], mother: [29, 30, 31, 32, 33, 34, 35, 36] };
export class Others {
  constructor(X) { this.X = X; this.t = 0; this.wait = 0; this.act = null; this.due = { listener: 60, duty: 240, mother: 0, maid: C.maid.first }; this.seen = {}; this.met = { listener: 0, duty: 0, mother: 0, maid: 0, touched: 0 }; this.maid = null; this.log = []; }
  get M() { return this.X.mind; } get S() { return this.X.D.story; } get D() { return this.X.D; } get P() { return this.X.P; } get H() { return this.X.H; }
  // it only waits somewhere: that hinders nothing. He is with it: then nothing else happens but what is above him
  get near() { return !!this.act?.near; }
  get hold() { return !!this.act?.hold; }
  roll(a, b) { this.r ??= this.X.dice('others ' + Math.round(this.X.t)); return a + (b - a) * this.r(); }
  update(dt) {
    if (this.X.chapter >= 1 || this.maid) { this.maid ??= new Maid(this.X); this.maid.update(dt); }
    if (!this.M.on) { if (this.act) this.drop(); return; } this.t += dt; const A = this.act; if (A) { if (this.H.riding || this.H.area !== A.area || (A.id !== 'mother' && this.M.scenes()) || (A.id === 'duty' && this.S.runs.some((r) => ['5.4', 'EV-15'].includes(r.id))) || (A.id === 'mother' && this.S.runs.some((r) => r.prio === 3))) this.drop(); else if (A.step(dt)) { this.act = null; this.clean(); } }
    if ((this.wait -= dt) > 0) return; this.wait = 0.25; if (!this.act) this.think();
  }
  drop() { const A = this.act; this.act = null; A.gen.return(); this.clean(); }
  clean() { this.stop?.(); this.stop = null; }
  start(id, gen, o = {}) { this.act = new Act(this, id, gen, { area: this.H.area, ...o }); return true; }
  think() {
    const X = this.X, S = this.S, a = this.H.area, c = X.cell; if (!c || this.H.riding || this.M.act || this.M.scenes()) return;
    if (a === 'f8') { if (c.room.id === 'f8/pool' && S.did('4.3') && this.t > this.due.mother && !S.runs.some((r) => r.prio === 3 || r.C.id === '4.4a song') && !X.talk) { this.due.mother = this.t + C.mother.every; this.start('mother', this.mother()); } return; }
    if (X.chapter >= 2 && ROOMS.test(a) && (a !== 'f7' || S.did('E6')) && !c.room.safe && this.t > this.due.maid && this.M.rested && !this.D.sat && !X.run && X.ask('act', 'Горничная')) { this.due.maid = this.t + 30; return this.start('maid', maid(this)); }
    if (S.did('3.3') && this.t > this.due.listener) { const R = DEN.filter((id) => id.startsWith(a + '/') && !this.seen[id]).map((id) => this.H.layout.rooms.get(id)).find((q) => q?.mesh !== undefined && q !== c.room && !X.sees(q.id) && X.doors(q).some((d) => X.far(d.center.x, d.center.z) < 11)); if (R && X.ask('act', 'Слушатель')) { this.due.listener = this.t + 40; return this.start('listener', this.listener(R)); } }
    if (X.chapter >= 2 && POSTS[a] && this.t > this.due.duty && !S.cast.held.has('duty') && !S.cast.get('duty')?.here && !X.run) { const full = S.did('5.4'); if (!full && !['f1', 'f6'].includes(a)) return; if (X.ask('act', 'Дежурный')) { this.due.duty = this.t + 20; const n = this.post(a, full); if (n) return this.start('duty', this.duty(n, full)); } }
  }
  // one of their own lines, close by; the same budget as every free line in the hotel
  say(who, pos, via = 'person', o = {}) { const X = this.X, S = this.S; if (X.t - X.voiceAt < DIRECTOR.voiceEvery) return null; const l = LINES[who].map((n) => 'D8-' + n).filter((id) => !S.heard[id]); if (!l.length) return null; const id = l[Math.floor(this.roll(0, l.length))]; X.voiceAt = X.t; S.speak(S.line(id), { from: pos, via, ...o }); return id; }
  write(o) { this.log.push({ t: Math.round(this.X.t), ...o }); if (this.log.length > 40) this.log.shift(); }
  floors(R) { return this.M.routes(R.area).nodes.filter((n) => n.kind === 'floor' && n.cell.room === R); }

  // ---------------- the Listener ----------------
  *listener(R) {
    const K = C.listener, X = this.X, P = this.P, N = this.D.noise, S = this.S, doors = X.doors(R), l = this.floors(R).filter((n) => clear(this.M, n.x, n.y, n.z, 0.36, 0.8)).map((n) => ({ n, d: Math.min(9, ...doors.map((d) => off(n, d.center))) })).sort((a, b) => b.d - a.d); if (!l.length || l[0].d < 2.4) { this.seen[R.id] = 1; return; }
    const home = l[Math.floor(this.roll(0, Math.min(3, l.length)))].n, y = home.y, face = doors[0], L = S.cast.shape('listener', [R.id], { floor: y }), pose = (name, sec) => L.pose(name, { x: L.pos.x, y, z: L.pos.z, yaw: Math.atan2(P.pos.x - L.pos.x, P.pos.z - L.pos.z), floor: y }, sec); L.pose('listen', { x: home.x, y, z: home.z, yaw: Math.atan2(face.center.x - home.x, face.center.z - home.z), floor: y });
    let breath = null; const mute = () => { breath?.stop?.(0.4); breath = null; }; this.stop = () => { mute(); S.cast.unshape(L); }; let mark = N.t, heard = null, aside = null; const inside = () => X.cell?.room === R, d = () => off(P.pos, L.pos), dim = () => { if (R.light) R.light.black = Math.max(R.light.black ?? 0, 0.4); };
    // the clearest noise that reaches it; from: somewhere he isn't
    const ear = (least) => { let best = null; for (const n of N.last) { if (n.t <= mark || n.r < least) continue; const f = off(n, L.pos), here = this.H.layout.cellAt(n.x, n.y + 0.1, n.z, [R.area])?.room === R; if ((here ? n.r : N.reach(n, L.pos)) >= f || f < 2) { if (!best || n.r > best.r) best = n; } if (n.r > 1) L.body?.hear?.(V(n.x, y + 0.5, n.z)); } if (best) { mark = N.t; aside = off(best, P.pos) > 2.2 ? best : null; heard = best; } return !!best; };
    yield wait(() => { dim(); return inside(); }, 130); if (!inside()) return; this.seen[R.id] = 1; this.act.near = true; this.met.listener++; mark = N.t; breath = X.play('listener_breath', { pos: V(L.pos.x, y + 0.45, L.pos.z), vol: 0.42, loop: true, fade: 1.4 }); X.field.saw('listener', 'breath'); const alone = () => !inside() && !X.sees(R.id); let roused = false, spoke = false;
    for (let round = 0; round < 6; round++) {
      heard = null; let near = false, away = 0; yield wait((dt) => { dim(); away = inside() ? 0 : away + dt; near = d() < K.touch; return ear(3) || near || away > 8; }, 150); if (away > 8 || (!heard && !near)) break;
      if (!near) { // it comes to where the noise was, and stops two or three metres short of it
        roused = true; X.sign(true); X.play('earBrush', { pos: V(L.pos.x, y + 0.5, L.pos.z), vol: 0.35 }); X.field.saw('listener', 'noise'); X.field.saw('listener', 'blind'); const to = aside ?? P.pos, w = this.way(L.pos, to, R, aside ? 0.6 : this.roll(...K.sit)); if (w.length) { L.leave(w.map((n) => [n.x, y, n.z]), K.crawl); let step = 0; yield wait((dt) => { dim(); if ((step -= dt) <= 0) { step = 0.42; X.play(`crawl_${Math.floor(Math.random() * 3)}`, { pos: V(L.pos.x, y + 0.1, L.pos.z), vol: 0.4 }); } return !L.way || d() < K.touch; }, 26); L.way = null; if (L.c) L.c.want = 0; } if (d() < K.touch) near = true;
      }
      if (!near) { mark = N.t; pose('sit', 0.8); let t = 0; const T = this.roll(...K.breath); yield wait((dt) => { dim(); t += dt; if (!spoke && t > 5) { spoke = true; this.say('listener', () => V(L.pos.x, y + 0.6, L.pos.z), 'person', { vol: 0.5 }); } near = d() < K.touch || (t > 1.2 && ear(4.5) && !aside); return near || !!aside || (!inside() && t > 4); }, T); if (aside) continue; }
      if (near) { // over him or past him, and into the dark
        X.play('lunge', { pos: V(L.pos.x, y + 0.4, L.pos.z), vol: 0.9 }); mute(); const q = P.pos; L.body?.lunge?.(V(q.x + (q.x - L.pos.x) * 0.8, y, q.z + (q.z - L.pos.z) * 0.8), () => {}); yield 0.42; P.shake = 0.9; jolt(this.M, V(P.pos.x, y + 0.9, P.pos.z), 0.6); if (this.D.body.wound < 1) this.D.body.hurt(1, this.roll(0, 1) < 0.5 ? 'legL' : 'legR'); else { this.D.body.scratch('legL'); this.D.body.exhaust(); } X.field.cross('listener', 'blind'); if (R.light) R.light.black = 0.7; yield 0.35; L.hide(); this.write({ what: 'Слушатель прыгнул', room: R.id }); X.meet(R.id); this.due.listener = this.t + K.every; this.D.pending = 'body'; return; }
      if (!inside() && !X.sees(R.id)) break; const w = this.way(L.pos, home, R, 0); if (w.length) { L.leave(w.map((n) => [n.x, y, n.z]), K.crawl); yield wait(() => !L.way || d() < K.touch, 24); L.way = null; } L.pose('listen', { x: L.pos.x, y, z: L.pos.z, yaw: Math.atan2(P.pos.x - L.pos.x, P.pos.z - L.pos.z), floor: y }, 0.8); mark = N.t;
    }
    yield wait(alone, 60); this.due.listener = this.t + K.every; this.write({ what: 'Слушатель', room: R.id, roused }); if (roused) X.meet(R.id);
  }
  // over free floor inside one room, ending `short` metres before the goal
  way(from, to, R, short) { const l = this.floors(R), by = (p) => l.reduce((a, b) => (off(b, p) < off(a, p) ? b : a)); if (!l.length) return []; const w = find(by(from), by(to), (n) => n.kind === 'floor' && n.cell.room === R && clear(this.M, n.x, n.y, n.z, 0.2, 0.6)); if (!w) return []; const o = w.slice(1); while (o.length && off(o.at(-1), to) < short) o.pop(); return o; }

  // ---------------- the Duty ----------------
  // somewhere an employee might stand, far off, where he isn't looking
  post(a, full) { const l = this.M.routes(a).nodes.filter((n) => n.kind === 'floor' && POSTS[a].includes(n.cell.room.id) && this.X.sees(n.cell.room.id) && (() => { const d = off(n, this.P.pos); return d > 8 && d < 20; })() && angle(this.M, { x: n.x, y: n.y + 1.6, z: n.z }) > 0.95 && clear(this.M, n.x, n.y, n.z, 0.34)); for (let i = 0; i < 14 && l.length; i++) { const n = l[Math.floor(this.roll(0, l.length))]; if (!this.X.G.world.rayBlocked(this.P.eyePos, { x: n.x, y: n.y + 1.6, z: n.z })) return n; } void full; return null; }
  *duty(n, full) {
    const K = C.duty, X = this.X, P = this.P, S = this.S, M = this.M, A = S.cast.take('duty', { pose: 'stand' }), y = n.y; this.stop = () => { A.away(); S.cast.free('duty'); }; A.rude = true; A.put(n.x, y, n.z, Math.atan2(P.pos.x - n.x, P.pos.z - n.z)); { const tray = this.roll(0, 1) < 0.4; A.pose(tray ? 'serve' : 'stand', 0); if (tray) A.P?.hold?.('L', 'tray'); else A.P?.drop?.('L'); } A.face('smile', 0.1);
    // he looks at the ceiling whenever the Guest is above. Nobody ever says why
    A.look(() => (M.area === this.H.area && !M.moving && M.state > 0 && off(M.p, P.pos) < 9 ? V(M.p.x, y + 3.2, M.p.z) : P.eyePos)); const lit = () => !(A.room?.light?.black > 0) || this.D.body.on, sees = () => lit() && X.looks(A.pos.x, y + 1.45, A.pos.z, 0.86, 26), d = () => off(A.pos, P.pos);
    let first = 0; yield wait((dt) => { first = sees() ? first + dt : first; return first > 0.5; }, K.wait); if (first <= 0.5) return; this.act.near = true; this.met.duty++; X.sign(false); X.field.saw('duty', 'staff'); this.due.duty = this.t + K.every; this.write({ what: 'Дежурный', room: n.cell.room.id, d: +d().toFixed(1) });
    if (!full) { yield wait(() => !sees() || d() < 5.5, 40); if (sees()) { S.dark(0.45); yield 0.15; } X.met = X.t; return; } // before 5.4 he is only there
    let think = 0, blind = 0, ear = 0, lost = 0, t = 0; const R = n.cell.room, said = yield* (function* (self) { let out = null; yield (dt) => {
      t += dt; if (sees()) { /* he turns, and there it stands, a hand's breadth away */ if (blind > 0.4 && d() < 2.2) { X.play('low_hit', { vol: 1 }); X.play('gasp30', { pos: V(A.pos.x, y + 1.6, A.pos.z), vol: 0.5, rate: 0.7 }); P.punch = 0.75; P.shake = Math.max(P.shake ?? 0, 0.4); M.scared = M.t + 8; } blind = ear = lost = 0; return t > 150 && d() > 6 ? !!(out = 'ушёл') : false; } blind += dt; const block = X.G.world.rayBlocked({ x: A.pos.x, y: y + 1.5, z: A.pos.z }, P.eyePos), shut = block && X.cell?.room !== A.room; lost = shut ? lost + dt : 0; if (lost > 9) { out = 'за дверью'; return true; } if (d() < K.near + 0.25) { ear += dt; if (ear > K.ear) { out = 'рядом'; return true; } return false; }
      if (blind < 0.5 || (think -= dt) > 0) return false; think = 0.4; const step = Math.min(4, blind * K.pace), p = self.toward(A.pos, P.pos, step, K.near); if (!p || X.looks(p.x, y + 1.45, p.z, 0.95, 26)) return false; blind = 0; A.put(p.x, y, p.z, Math.atan2(P.pos.x - p.x, P.pos.z - p.z)); { /* the nearer he is, the wider he smiles, and it doesn't stop where a face ends */ const k = Math.max(0, Math.min(1, 1 - (d() - 1) / 8)); A.face({ smile: 1 + 1.7 * k, scream: 1.35 * k ** 3 }, 0); } X.play(self.roll(0, 1) < 0.3 ? 'duty_tray' : 'duty_cloth', { pos: V(p.x, y + 1.2, p.z), vol: 0.3, rand: 0.05 }); X.field.saw('duty', 'closer'); X.field.cross('duty', 'staff'); return false;
    }; return out; })(this); void R;
    if (said === 'рядом') { this.say('duty', V(A.pos.x, y + 1.6, A.pos.z), 'person', { vol: 1 }); X.play('low_hit', { vol: 0.45, delay: 0.1 }); A.face({ smile: 2.4, scream: 1.7 }, 0.25); yield 0.9; yield wait(() => !sees(), 0.5); if (sees()) { /* who is still looking feels the white glove */ S.dark(0.5); X.play('duty_cloth', { vol: 0.6 }); this.D.body.scratch(['head', 'armL', 'armR'][Math.floor(this.roll(0, 3))]); yield 0.15; } A.away(); this.write({ what: 'Дежурный у самого уха', room: X.cell?.room.id }); X.meet(X.cell?.room.id); M.summon(K.guest); } else if (sees()) { S.dark(0.4); yield 0.15; } }
  // a step over free floor towards him, never through a wall, never nearer than `near`
  toward(a, b, step, near) {
    const w = off(a, b) - near > 0.02 && route(this.X.G, a, { x: b.x, y: a.y, z: b.z }); if (!w) return null; let at = { x: a.x, z: a.z }, left = step, best = null;
    for (const q of w) { if (q.L && this.shutBetween(q.L)) break; const d = off(q, at); let k = 0; while (left > 0 && k < d) { const m = Math.min(0.25, left, d - k); k += m; left -= m; const p = { x: at.x + ((q.x - at.x) / d) * k, z: at.z + ((q.z - at.z) / d) * k }; if (off(p, b) < near) return best; if (clear(this.M, p.x, a.y, p.z, 0.24) && !this.H.layout.cellAt(p.x, a.y + 0.1, p.z, [this.H.area])?.ways.some((L) => Math.abs((L.along === 'x' ? p.z : p.x) - L.fixed) < 0.35 && (L.along === 'x' ? p.x : p.z) > L.lo && (L.along === 'x' ? p.x : p.z) < L.hi)) best = p; } if (left <= 0) break; at = { x: q.x, z: q.z }; }
    return best;
  }
  shutBetween(L) { const d = this.H.built.get(this.H.area)?.doors.find((q) => q.L === L); return !!d && (d.open ?? 0) < 0.6; }

  // ---------------- the Mother ----------------
  *mother() {
    const K = C.mother, X = this.X, P = this.P, S = this.S, f = P.forward, l = Math.hypot(f.x, f.z) || 1, inPool = (x, z) => [Math.max(-8.8, Math.min(9.9, x)), Math.max(12, Math.min(25.9, z))]; yield 1.5;
    const [fx, fz] = inPool(P.pos.x + (f.x / l) * 8.5 + this.roll(-1, 1), P.pos.z + (f.z / l) * 8.5), a = this.roll(0, 6.28), far = this.roll(...K.apart); let tx = fx, tz = fz; for (let i = 0; i < 12; i++) { const b = a + i * 0.55, [x, z] = inPool(fx + Math.cos(b) * far, fz + Math.sin(b) * far); if (Math.hypot(x - fx, z - fz) > K.apart[0] && off({ x, z }, P.pos) > 5.5) { tx = x; tz = z; break; } } if (off({ x: tx, z: tz }, { x: fx, z: fz }) < K.apart[0] * 0.8) return; this.act.near = true;
    const T = mother(S, SHOWN, tx, tz, 0, 'cradle'), F = mother(S, REAL, fx, fz, Math.atan2(P.pos.x - fx, P.pos.z - fz)); let song = hum(S, T), stare = 0, hunt = false, still = 0, tick = 0, sung = 0, seen = false; const hush = () => { song?.stop?.(0.7); song = null; }; this.stop = () => { hush(); S.cast.unshape(T); S.cast.unshape(F); }; this.met.mother++; const q = { x: tx, z: tz }, inside = () => X.cell?.room.id === 'f8/pool'; let to = { x: tx, z: tz }, out = null;
    const drift = (dt, v) => { const p = T.body?.b ? T.body.group.position : q; if (T.body?.b) { q.x = p.x; q.z = p.z; } const d = off(to, q); if (!T.body && d > 0.02) { const m = Math.min(d, v * dt); q.x += ((to.x - q.x) / d) * m; q.z += ((to.z - q.z) / d) * m; } T.pos.set(q.x, floorAt(q.x, q.z), q.z); if ((tick -= dt) <= 0) { tick = 0.5; if (d > 0.3 && this.roll(0, 1) < 0.1) X.play('waterDrift', { pos: V(q.x, POOL.y + 0.5, q.z), vol: 0.3, rand: 0.06 }); T.body?.go?.(V(to.x, floorAt(to.x, to.z), to.z), v); } song?.at?.(q.x, POOL.y + 1, q.z); };
    yield (dt) => {
      if (!inside()) { out = 'ушёл'; return true; } const inWater = wet(P.pos) && P.pos.y < POOL.y - 0.2, looks = X.looks(F.pos.x, F.pos.y + 1.9, F.pos.z, 0.26, 24) || X.looks(F.pos.x, POOL.y + 0.5, F.pos.z, 0.26, 24); if (looks) { seen = true; X.field.saw('mother', 'child'); } stare = looks ? stare + dt : Math.max(0, stare - dt * 2); still = !P.moving && P.pitch < -0.22 ? still + dt : 0;
      if (!hunt && stare > K.stare) { hunt = true; hush(); X.sign(true); X.G.audio.still?.(5); X.play('low_hit', { vol: 0.5 }); T.body && (T.body.pose = 'reach'); this.write({ what: 'Мать услышала' }); } if (hunt && still > K.still) { hunt = false; stare = 0; song = hum(S, T); if (T.body) T.body.pose = 'cradle'; X.field.saw('mother', 'water'); }
      if (hunt) { const [x, z] = inPool(P.pos.x, P.pos.z); to = { x, z }; } else if (inWater && P.speed > 1.05) { const [x, z] = inPool(P.pos.x, P.pos.z); to = { x, z }; } else if (off(to, q) < 0.3) { const [x, z] = inPool(q.x + this.roll(-4, 4), q.z + this.roll(-4, 4)); to = off({ x, z }, P.pos) > 3 ? { x, z } : to; } drift(dt, hunt ? K.near : K.drift);
      if (!hunt && (sung += dt) > 24) { sung = -200; this.say('mother', () => V(T.pos.x, POOL.y + 1.2, T.pos.z), 'person', { vol: 0.8 }); } if (off(q, P.pos) < K.touch && shore(S) < 0.4) { out = 'дотронулась'; return true; } return !hunt && this.act.t > 170 && !X.looks(F.pos.x, POOL.y + 0.6, F.pos.z, 0.9, 24);
    }; void seen; if (out !== 'дотронулась') { this.due.mother = this.t + K.every; return; }
    // her hands come from below; it is quiet; and then he sits in the changing room, and is wet
    this.met.touched++; this.write({ what: 'Мать дотронулась' }); hush(); X.play('waterHands', { vol: 0.6 }); X.play('low_hit', { vol: 1 }); P.punch = 1; this.M.scared = this.M.t + 12; P.shake = 1; this.D.faint.down({ hard: true, low: 0.3 }); yield 0.5; X.G.audio.duck?.(2.4); yield 2; const D = this.D; D.up?.(); this.H.place({ x: -1.2, y: POOL.y, z: 0.6, yaw: -Math.PI / 2 }); D.arrange(true); D.body.atLeast('legR', 2); D.body.exhaust(); D.wetT = 240; (D.map.lie.wet ??= []).push({ area: 'f8', x: +q.x.toFixed(1), z: +q.z.toFixed(1) }); D.newNote = true; X.met = X.t; if (D.map.rooms['f8/pool']) D.map.rooms['f8/pool'].red = 1; { const say = () => D.say('Насквозь мокрый. Из воды я сам не выходил.', 6); D.faint.lay(null); D.faint.rise({ wait: 0.8, say }); } D.pending = 'body'; this.due.mother = this.t + 150;
  }
  get line() { const n = (k) => Math.max(0, Math.round(this.due[k] - this.t)); return `остальные: ${this.act ? this.act.id : 'никого'}   Слушатель через ${n('listener')} (${this.met.listener})   Дежурный через ${n('duty')} (${this.met.duty})   Мать ${this.met.mother}`; }
  snapshot() { return structuredClone({ t: Math.round(this.t), due: this.due, seen: this.seen, met: this.met }); }
  restore(s) { if (s) Object.assign(this, structuredClone(s)); }
  dispose() { if (this.act) this.drop(); this.maid?.dispose(); this.maid = null; }
}
