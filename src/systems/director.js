// The director answers one question: may this start now? (F7.3) It knows the seed, how far the story is, what has happened lately and
// how much of everything is left. Nothing in the hotel starts by itself: events, lies of the map, voices and later the creatures all ask
// here, and every answer is kept with its reason (?debug shows the last one).
import { DIRECTOR as C } from '../data/tuning.js';
import { EVENTS } from '../story/events.js';
import { quietly, force as forceSafe, SAFE_LIST, dressed } from '../story/safe.js';
import { Lies, LIES } from '../map/anomalies.js';
import { Field } from './field.js';
import { Mind } from '../creatures/mind.js';
import { Others } from '../creatures/others.js';
import { shown as marks } from '../creatures/signs.js';
import { FIELD } from '../data/field.js';
import { leftRoom } from '../world/elsewhere.js';
import { spot } from '../story/scenes.js';
import { rng } from '../world/mesher.js';
import * as THREE from 'three';

const DOWN = new THREE.Vector3(), GONE = { 'f3:100': (X) => !!X.flags.gone713, 'f7:253': (X) => !X.flags.room714 && !X.D.been['f7/714'] };
const AJAR = 0.24, NEVER = -1e6;
let by = null; const BY = { get: (id) => (by ??= new Map(EVENTS.map((e) => [e.id, e]))).get(id) };
export class Director {
  constructor(D) {
    this.D = D; this.t = 0; this.used = {}; this.came = {}; this.live = {}; this.last = this.met = this.voiceAt = this.dangerAt = NEVER; this.sceneAt = 0; this.loud = 0; this.dangers = 0; this.odd = []; this.signs = []; this.talk = false; /* a scene speaks (7B) */
    this.flags = {}; this.tries = {}; this.rides = 0; this.ajar = []; this.run = null; this.wait = 0; this.log = []; this.why = '-'; this.room = null; this.was = null; this.spoke = []; this.at = 0;
    this.guest = { area: null, room: null, x: 0, y: 0, z: 0, state: 0 }; /* where it really is, at every moment (creatures/mind.js) */ this.mind = new Mind(this); this.others = new Others(this); this.field = new Field(this); this.lies = new Lies(this);
  }
  get G() { return this.D.G; }
  get H() { return this.D.G.hotel; }
  get P() { return this.D.G.player; }
  get cell() { return this.H?.cell ?? null; }
  // how far the story is. 4 and more: after midnight
  get chapter() { const D = this.D, f = D.facts; return f.has('zero') ? 6 : D.taken.has('keys-manager') ? 5 : f.has('main') ? 4 : D.taken.has('card') ? 3 : f.has('lower') ? 2 : f.has('folder') ? 1 : 0; }
  dice(id) { return rng(`${id} ${this.G.state.seed}`); }
  // ---------------- may it? ----------------
  ask(kind, id, o = {}) { const no = this.refuse(kind, id, o), line = `${id}: ${no ? 'нет, ' + no : 'да'}`; this.why = line; if (this.log.at(-1)?.line.replace(/\d+/g, '') !== line.replace(/\d+/g, '')) { this.log.push({ t: Math.round(this.t), line }); if (this.log.length > 60) this.log.shift(); } return !no; }
  // the reason why not, or null
  refuse(kind, id, { map = false } = {}) {
    const E = BY.get(id), U = this.D.ui, left = (n) => `ещё ${Math.ceil(n)} с`; if (E && (this.used[id] ?? 0) >= E.max) return 'уже было'; if (this.talk) return 'идёт разговор'; if (this.mind.act) return 'оно рядом'; if (this.others.near && kind !== 'event') return 'рядом другое'; if (this.run) return `идёт ${this.run.id}`; if (kind === 'lie') return null;
    if (this.t - this.sceneAt < C.sceneStart) return 'сцена только началась'; if (this.D.work) return 'он занят'; if (U?.look?.open || (U?.folder?.open && !map)) return 'он читает'; if (this.cell?.room.safe) return 'безопасное место'; if (this.t - this.met < C.afterMeet) return `встреча, ${left(C.afterMeet - this.t + this.met)}`; if (kind !== 'danger' && this.t - this.last < C.between) return left(C.between - this.t + this.last);
    if (kind === 'loud' || E?.loud) { if (this.loud >= C.loudMost) return 'громких больше не будет'; } if ((kind === 'voice' || E?.voice) && this.t - this.voiceAt < C.voiceEvery) return `голос, ${left(C.voiceEvery - this.t + this.voiceAt)}`;
    if (kind === 'danger') { if (this.dangers >= C.dangersMost) return 'опасностей больше не будет'; if (this.chapter < C.dangerFrom) return 'рано'; if (this.t - this.dangerAt < C.dangerEvery) return left(C.dangerEvery - this.t + this.dangerAt); if (this.D.body.wound > 2) return 'он ранен'; if (this.signs.filter((s) => this.t - s.t < C.signsIn).length < C.signs) return 'не было знаков'; if (!this.signs.some((s) => s.loud && this.t - s.t < C.signsIn)) return 'не было слышно'; }
    return null;
  }
  count(id) { this.used[id] = (this.used[id] ?? 0) + 1; }
  // something he could notice of the creature (D3.5); a meeting colours the room red on his plan
  sign(loud = false) { this.signs.push({ t: this.t, loud }); if (this.signs.length > 20) this.signs.shift(); }
  meet(room) { this.met = this.t; if (room && this.D.map.rooms[room]) this.D.map.rooms[room].red = 1; }
  // ---------------- starting ----------------
  // the condition of an event has come true. The seed says how often it has to before it counts
  try(id, ctx) { const E = BY.get(id); if (this.D.free || (this.used[id] ?? 0) >= E.max || this.chapter < (E.from ?? 0)) return false; const n = (this.came[id] = (this.came[id] ?? 0) + 1); if (n <= Math.floor(this.dice(id)() * ((E.skip ?? 0) + 1))) return false; return this.now(E, ctx); }
  now(E, ctx) { if (!this.ask('event', E.id, { map: E.map })) return false; if (E.by && !this.mind.claim(E.by(this, ctx))) { this.why = `${E.id}: оно слишком далеко`; return false; } this.fire(E, ctx); return true; }
  fire(E, ctx) { this.count(E.id); if (E.loud) this.loud++; this.last = this.t; const r = E.go(this, ctx); this.run = r ? Object.assign(r, { id: E.id, t: 0 }) : null; }
  end() { const r = this.run; if (!r) return; this.run = null; r.stop?.(); this.last = this.t; }
  poll() {
    for (const E of EVENTS) { if (!E.when || (this.used[E.id] ?? 0) >= E.max || this.chapter < (E.from ?? 0)) continue; const c = E.when(this), key = c ? c.key ?? 'x' : null; if (!c) { this.live[E.id] = null; continue; } let L = this.live[E.id]; if (!L || L.key !== key) { const n = (this.came[E.id] = (this.came[E.id] ?? 0) + 1); L = this.live[E.id] = { key, skip: n <= Math.floor(this.dice(E.id)() * ((E.skip ?? 0) + 1)) }; } if (!L.skip && !this.run && this.now(E, c)) return; }
  }
  update(dt) { if (this.G.audio) this.G.audio.grim = this.chapter;
    this.t += dt; this.mind.update(dt); this.others.update(dt); const c = this.cell, H = this.H; this.field.update(dt); this.lies.update(dt); if (this.run) { const r = this.run; r.t += dt; if (!r.update || r.update(dt) === true) { if (this.run === r) this.end(); } }
    const id = c && !H.riding ? c.room.id : null; if (id && id !== this.room) { const old = this.room; this.room = id; this.at = 0; this.lies.entered(id); if (old) this.came2(old, id); } else this.at += dt;
    if ((this.wait -= dt) > 0) return; this.wait = C.poll; if (this.D.free || !c) return; quietly(this, C.poll); this.poll();
  }
  came2(old, id) { const L = this.H.layout.rooms, R = L.get(old), N = L.get(id); if (R && R.kind === 'room' && !R.corridor && !/-bath$/.test(old) && R.area === N?.area) this.was = old; else if (R && N && R.area !== N.area) this.was = null; if (N?.things?.turned && !this.flags['back ' + N.area]) { this.flags['back ' + N.area] = 1; this.count('EV-7'); } }
  // ---------------- what others tell it ----------------
  opened() { return this.lies.opened(); }
  closed() { this.lies.closed(); }
  turned(area) { this.lies.turned(area); }
  step(surface, run) { this.run?.step?.(surface, run); }
  // he has pressed a lift's button from inside. True: the director has sent it somewhere itself
  rode(l, s) { if (this.D.free) return false; if (this.D.story.rode(l, s)) return true; if (this.run?.press && l.at.area === 'fx') return this.run.press(s) && false; if (!l.holds(this.P.pos) || l.state !== 'idle' || s === l.at) return false; if (l.id === 'S') { this.rides++; if (this.rides >= C.lift.ride || this.chapter >= 4) return this.try('EV-1', { l, s }); } if (l.id === 'P' && s.area === 'f1') this.try('EV-15', { l, s }); return false; }
  refused(L) { this.tries[L.id] = (this.tries[L.id] ?? 0) + 1; }
  passed(d) { this.lies.passed(d); }
  said(t) { if (/[а-я]/.test(t) && t.length > 14 && !/:|Сохранено|Нужен|Нужна/.test(t)) { this.spoke.push(t); if (this.spoke.length > 12) this.spoke.shift(); } }
  sat(room) { return this.lies.sat(room); }
  // ---------------- what stands where ----------------
  flag(k) { return !!this.flags[k]; }
  // a part of a room, or a door, comes or goes. Only while nobody looks: the callers see to that
  turn(k, v = true) { if (!!this.flags[k] === v) return; if (v) this.flags[k] = 1; else delete this.flags[k]; const H = this.H; if (!H) return; for (const b of H.built.values()) for (const R of b.A.rooms) if (R.things?.whens.length) R.things.showOnly(); H.ghosts(); this.D.refresh(); }
  gone(id) { return this.D.free ? false : !!GONE[id]?.(this); }
  spec(R) { return this.ajar.some((q) => q.room === R.id) ? leftRoom(R) : null; }
  // something stands in a doorway: he can't get past
  wall(b) { const W = this.G.world; if (b) W.use('guest', { cols: [{ ...b, solid: true, view: false, enabled: true }], floors: [], ramps: [] }); else W.drop('guest'); }
  dispose() { this.mind.dispose(); this.others.dispose(); }
  arrived(area) { marks(this.mind); for (const d of this.H.built.get(area)?.doors ?? []) if (this.ajar.some((q) => q.door === d.id)) this.leave(d); }
  leave(d) { d.shut = false; if (d.open < 1) { d.open = d.want = AJAR; d.set(); } }
  dress(T) { dressed(this, T); }
  // something that answers only to a close look: the coat, a cup
  touch() { const T = this.cell?.room.things, e = this.P.camera.position, f = this.P.forward; let best = null; for (const q of T?.touches ?? []) { if ((q.key && !T.flagged(q.key)) || (!q.text && this.D.story.v[q.event])) continue; _a.set(q.x - e.x, q.y - e.y, q.z - e.z); const t = _a.dot(f); if (t < 0.1 || t > 1.9 || _a.lengthSq() - t * t > q.wide * q.wide || (best && t > best.t)) continue; best = { t, kind: 'touch', label: q.label, act: () => { if (q.event) this.D.story.v[q.event] = 1; if (q.text) this.D.say(q.text, 3); this.play('cloth', { vol: 0.2 }); } }; } return best; }
  put(room) { this.H.place(spot(room)); this.D.arrange(true); this.room = room; this.at = 0; }
  // ---------------- small help for the events ----------------
  sees(id) { const R = this.H.layout.rooms.get(id); return !!R && (this.H.cell?.room === R || !!this.H.seen?.has(R)); }
  // is the point in his sight? off = how far beside the middle of the picture, in radians
  looks(x, y, z, off = 0.6, far = 30) { const e = this.P.camera.position, f = this.P.forward; _a.set(x - e.x, y - e.y, z - e.z); const d = _a.length(); return d < far && (d < 0.3 || (_a.angleTo(f) < off && !this.G.world.rayBlocked(e, _b.set(e.x + _a.x * (1 - 0.2 / d), e.y + _a.y * (1 - 0.2 / d), e.z + _a.z * (1 - 0.2 / d))))); }
  far(x, z) { return Math.hypot(this.P.pos.x - x, this.P.pos.z - z); }
  doors(room = this.cell?.room) { return room ? (this.H.built.get(room.area)?.doors ?? []).filter((d) => !d.L.gone && (d.L.A.room === room || d.L.B?.room === room)) : []; }
  play(k, o) { return this.G.audio.play?.(k, o) ?? null; }
  // a voice from somewhere. Without a recording it is a murmur, and the words stand below, with the name of whoever it sounds like
  voice(who, text, key, o, sec = 4.5) { this.voiceAt = this.t; const S = this.D.story; if (!S?.stray(who, text, sec, o)) this.D.ui?.notice?.(`${who}: — ${text}`, sec); else if (S.now?.sound) return S.now.sound; return this.play(key, o); }
  // ---------------- by hand, with ?debug ----------------
  get list() { return [...EVENTS.map((e) => ({ id: e.id, name: e.name })), ...LIES, ...SAFE_LIST, ...Object.entries(FIELD).flatMap(([c, p]) => Object.keys(p.notes).map((k) => ({ id: `note ${c} ${k}`, name: `Запись: ${p.name}` })))]; }
  start(id) {
    this.end(); this.D.up?.(); const E = BY.get(id); if (E) { const c = E.force(this); if (!c) return (this.why = `${id}: здесь не выйдет`); this.fire(E, c); return (this.why = `${id}: начато вручную`); }
    if (id.startsWith('note ')) { const [, c, k] = id.split(' '); if (this.field.has(c, k)) this.field.cross(c, k); else this.field.write(c, k, +(this.H.area ?? 'f1').slice(1) || 0); return (this.why = `${id}: записано`); }
    const r = id.startsWith('MAP') ? this.lies.force(id) : forceSafe(this, id); return (this.why = `${id}: ${r ?? 'готово'}`);
  }
  snapshot() { const { t, used, came, loud, dangers, odd, flags, tries, rides, ajar, spoke, was } = this, at = (v) => (v <= NEVER ? null : Math.round(v)); return structuredClone({ t: Math.round(t), used, came, loud, dangers, odd, flags, tries, rides, ajar, spoke, was, last: at(this.last), met: at(this.met), voice: at(this.voiceAt), danger: at(this.dangerAt), field: this.field.snapshot(), mind: this.mind.snapshot(), others: this.others.snapshot(), lies: this.lies.snapshot() }); }
  restore(s) { if (!s) return; const o = structuredClone(s), at = (v) => v ?? NEVER; for (const k of ['t', 'used', 'came', 'loud', 'dangers', 'odd', 'flags', 'tries', 'rides', 'ajar', 'spoke', 'was']) if (o[k] != null) this[k] = o[k]; this.last = at(o.last); this.met = at(o.met); this.voiceAt = at(o.voice); this.dangerAt = at(o.danger); this.sceneAt = this.t; this.field.restore(o.field); this.mind.restore(o.mind); this.others.restore(o.others); this.lies.restore(o.lies); }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
