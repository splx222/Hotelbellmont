// The script at work (part E). A scene is a generator: it speaks, waits, moves people and lights, and gives the word back whenever time
// has to pass. The rules for speaking are the owner's (C10): the script goes before what he comes across, that before small talk, that
// before an imitation; a line is never cut in the middle; after a talk it is quiet for six seconds; every line is heard once.
//   yield 2          two seconds          yield () => true     until that is so
//   yield* r.say(id) one line of lines.json, with its subtitle, its mouth and its place in the room
import * as THREE from 'three';
import LINES from '../data/lines.json' with { type: 'json' };
import { GOALS } from '../data/progress.js';
import { Cast } from '../companion/cast.js';
import { SCRIPT, ORDER, RINGS_AT } from './script.js';

const BYTEXT = new Map(Object.values(LINES).flat().map((l) => [l.who + '|' + l.text, l]));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), BY = new Map(Object.values(LINES).flat().map((l) => [l.id, l])), PRIO = { story: 3, context: 2, random: 1, imitation: 0 };
export const QUIET = 6, PAUSE = 2, WHO = { 'Сара': 'sara', 'Томас': 'thomas', 'Эллиот': 'elliot', 'Регистратор': 'registrar', 'Дежурный': 'duty', 'Двойник': 'double' };
const TOLD = new Set(GOALS.flatMap((g) => g.on).flatMap((w) => w.split('|')).filter((w) => w.startsWith('told:')).map((w) => w.slice(5))); // orders that become something to do
export const line = (id) => { const l = BY.get(id); if (!l) throw new Error('no line ' + id); return l; };
// how long a line stands there until its recording comes (7D)
export const length = (text) => Math.max(1.15, 0.6 + text.length * 0.06);

class Run {
  constructor(S, C) { this.S = S; this.C = C; this.id = C.id; this.prio = PRIO[C.type ?? 'story']; this.wait = 0; this.t = 0; this.left = 0; this.lost = false; this.talks = C.talks !== false; this.with = C.with ?? null; this.gen = C.play(this, S); }
  // is somebody there who is spoken to? Walking off stops the talk; it goes on when he is back, once
  get near() { const w = this.with; if (!w) return true; if (typeof w === 'function') return !!w(this.S); const a = this.S.cast.get(w), p = this.S.P.pos; return !a?.here || (Math.hypot(a.pos.x - p.x, a.pos.z - p.z) < 9 && Math.abs(a.pos.y - p.y) < 2.5); }
  *say(id, o = {}) {
    const S = this.S, l = line(id); if (this.lost) return; if (S.heard[id] && !o.again) return;
    if (!this.near) { if (this.left++ > 0) { this.lost = true; return; } let t = 0; yield (dt) => (t += dt) > 45 || this.near; if (!this.near) { this.lost = true; return; } yield 0.6; }
    yield () => !S.now; const n = S.speak(l, o); if (o.over) return; yield () => n.done; yield o.gap ?? 0.35;
  }
  // several lines one after another; a number between them is a pause in seconds, a function something that happens there
  *talk(...list) { for (const q of list) if (typeof q === 'string') yield* this.say(q); else if (typeof q === 'number') yield q; else if (typeof q === 'function') { const g = q(this); if (g?.next) yield* g; } else yield* this.say(q[0], q[1]); }
  // until something is so, but no longer than max seconds. Gives back whether it came true
  *until(f, max = 1e9) { let t = 0, ok = false; yield (dt) => (ok = !!f(dt)) || (t += dt) > max; return ok; }
  // somebody walks somewhere; the scene waits
  *walk(a, to, o = {}) { if (!a.go(to, o)) return; let t = 0; yield (dt) => !a.walking || (t += dt) > (o.max ?? 25); }
  // the scene goes on in the background and no longer counts as a talk
  hush() { this.talks = false; }
  aloud() { this.talks = true; }
  step(dt) {
    this.t += dt; if (typeof this.wait === 'number') { this.wait -= dt; if (this.wait > 0) return false; } else if (!this.wait(dt)) return false;
    for (let i = 0; i < 60; i++) { const r = this.gen.next(); if (r.done) return true; this.wait = r.value ?? 0; if (typeof this.wait === 'number' ? this.wait > 0 : !this.wait(0)) return false; } return false;
  }
  end() { this.gen.return(); this.C.stop?.(this, this.S); }
}
export class Story {
  constructor(D) { this.D = D; this.t = 0; this.done = {}; this.v = {}; this.heard = {}; this.runs = []; this.now = null; this.last = -99; this.wait = 0; this.cast = new Cast(this); this.board = null; this.lab = false; this.boot = true; this.log = []; }
  get G() { return this.D.G; }
  get H() { return this.D.G.hotel; }
  get P() { return this.D.G.player; }
  get X() { return this.D.director; }
  get ui() { return this.D.ui; }
  get sara() { return this.cast.sara; }
  get on() { return !this.D.free && !this.G.nostory && !this.lab && !!this.H; }
  // ---------------- what scenes ask ----------------
  get room() { return this.H?.riding ? null : this.H?.cell?.room.id ?? null; }
  get area() { return this.H?.area ?? null; }
  in(...rooms) { return rooms.includes(this.room); }
  did(...ids) { return ids.every((id) => this.done[id]); }
  has(w) { return this.D.has(w); }
  looks(p, off = 0.35, far = 12) { return this.X.looks(p.x, p.y, p.z, off, far); }
  dist(x, z) { return Math.hypot(this.P.pos.x - x, this.P.pos.z - z); }
  running(id) { return this.runs.find((r) => r.id === id) ?? null; }
  talking() { return !!this.now || this.runs.some((r) => r.talks); }
  // the light of a room goes out for a moment
  dark(sec, ...rooms) { for (const id of rooms.length ? rooms : [this.H.cell?.room.id]) { const R = this.H.layout.rooms.get(id); if (R?.light) R.light.black = Math.max(R.light.black ?? 0, sec); } }
  device(room, id) { if (id === 'phone') id = 'telephone'; return this.H.layout.rooms.get(room)?.things?.devices.find((d) => d.id === id || d.kind === id) ?? null; }
  door(id) { return this.H.built.get(id.split(':')[0])?.doors.find((d) => d.id === id) ?? null; }
  play(k, o) { return this.G.audio.play?.(k, o) ?? null; }
  line(id) { return line(id); }
  // ---------------- speaking ----------------
  // o: from = where it comes from (a point, a function, an actor), who = another name below, sec, soft
  speak(l, o = {}) {
    const S = this, a = o.actor ?? (l.via === 'person' && !o.from ? this.cast.get(WHO[l.who] ?? '') : null), had = this.G.audio.voice?.(l.id) ?? null, sec = o.sec ?? (had != null ? had + 0.12 : length(l.text)), n = { id: l.id, who: o.who ?? l.who, text: l.text, via: o.via ?? l.via, t: 0, sec, done: false, actor: a?.here ? a : null };
    // whoever is close speaks with their own voice, whoever isn't, over the radio
    if (!o.via && !o.from && ['Сара', 'Томас', 'Эллиот'].includes(l.who) && l.type !== 'imitation') { const b = this.cast.get(WHO[l.who]), near = b?.here && Math.hypot(b.pos.x - this.P.pos.x, b.pos.z - this.P.pos.z) < 11 && Math.abs(b.pos.y - this.P.pos.y) < 3; if (n.via === 'person' && !near) n.via = 'radio'; else if (n.via === 'radio' && near) { n.via = 'person'; n.actor = b; } }
    this.now = n; this.heard[l.id] = 1; if (TOLD.has(l.id)) this.D.facts.add('told:' + l.id); this.log.push(l.id); this.ui?.say?.(n.who, l.text, n.via); if (l.who === 'Даниэль' && n.via === 'person') this.X.said(l.text);
    if (n.actor) n.actor.speak(new Promise((ok) => (n.shut = ok))); const at = o.from ?? null, pos = at && (at.head ? at.head() : typeof at === 'function' ? at() : at);
    const me = l.who === 'Даниэль' && l.type !== 'imitation', air = n.via === 'radio' && !me; if (air) { S.play('radio_open', { vol: 0.24 }); S.play('static', { vol: 0.05, dur: sec }); }
    // the recording, if there is one. An imitation has one thing wrong with it: here the echo of another room (D3.4)
    if (had != null) { const mouth = me || air ? null : at?.head ? () => at.head() : typeof at === 'function' ? () => { const p = at(); return V(p.x, p.y, p.z); } : pos ? V(pos.x, pos.y, pos.z) : a?.head ? () => a.head() : null; n.sound = this.G.audio.say(l.id, { via: me ? 'person' : n.via, pos: mouth, vol: o.vol ?? 1, lp: o.lp, flaw: o.flaw ?? (l.type === 'imitation' && (n.via === 'door' || (air && l.who === 'Эллиот')) ? 'echo' : null) }); }
    else if (air) { /* words only */ } else if (pos) S.play(text(l.text) ? 'murmur' : 'murmurShort', { pos: V(pos.x, pos.y, pos.z), vol: o.vol ?? 0.7, lp: o.lp ?? (n.via === 'vent' ? 1500 : n.via === 'door' ? 1700 : 5000) });
    if (l.type === 'imitation') { this.X.sign(true); } return n;
  }
  // a voice that belongs to no scene: the words stand below like all others
  stray(who, text, sec, o) { if (!this.on || this.G.film) return false; if (this.now) this.hush(); const l = BYTEXT.get(who + '|' + text), had = l && o ? this.G.audio.voice?.(l.id) : null; this.now = { who, text, sec: had != null ? had + 0.12 : sec, t: 0, via: 'person', sound: had != null ? this.G.audio.say(l.id, { via: o.via, pos: o.pos, vol: o.vol, lp: o.lp, flaw: o.flaw ?? 'again' }) : null }; this.ui?.say?.(who, text, 'person'); return true; }
  hush() { const n = this.now; if (!n) return; n.done = true; n.shut?.(); if (n.t < n.sec) n.sound?.stop?.(0.12); this.now = null; this.last = this.t; this.ui?.say?.(null); if (n.via === 'radio' && n.who !== 'Даниэль') this.play('radio_close', { vol: 0.17 }); }
  // ---------------- scenes ----------------
  can(C) { if ((this.done[C.id] && !C.again) || this.running(C.id) || (C.until && (this.done[C.until] || (C.until !== C.id && this.running(C.until)?.talks)))) return false; if (C.after && !C.after.every((id) => this.done[id])) return false; return true; }
  begin(C) {
    if (typeof C === 'string') C = SCRIPT.find((q) => q.id === C); const p = PRIO[C.type ?? 'story']; if (C.talks !== false) for (const r of this.runs) if (r.prio < p && r.talks) r.cut = true;
    this.G.audio.soon?.((LINES[C.id] ?? []).map((l) => l.id)); const r = new Run(this, C); this.runs.push(r); this.X.why = `сцена ${C.id}`; if (p === 3 && !C.small) { this.X.sceneAt = this.X.t; this.G.autosave?.(); } return r;
  }
  finish(r) { this.runs.splice(this.runs.indexOf(r), 1); this.done[r.id] = 1; if (r.talks) this.last = this.t; r.C.stop?.(r, this); r.C.after_?.(this); if (r.prio === 3 && !r.C.small) this.D.pending ??= 'scene'; }
  update(dt) {
    if (!this.on) return; this.t += dt; this.cast.update(dt); const n = this.now; if (n && (n.t += dt) >= n.sec) this.hush(); if (this.G.film) return this.filmed(dt);
    for (const r of this.runs) if (r.C.leave?.(this) && !this.H.riding) r.cut = true; // he has run past it
    for (const r of this.runs) r.tick?.(dt);
    for (const r of [...this.runs]) { if (r.cut && !this.now) { r.gen.return(); this.finish(r); continue; } if (!r.cut && r.step(dt)) this.finish(r); }
    this.X.talk = this.talking() || this.t - this.last < 1.5; if (this.board) this.boarding(dt); if ((this.wait -= dt) > 0) return; this.wait = 0.25; if (!this.H.cell && !this.H.riding) return; this.poll();
  }
  // during the drive nothing else of the script stirs
  filmed(dt) { for (const r of [...this.runs]) if (r.step(dt)) { this.runs.splice(this.runs.indexOf(r), 1); this.done[r.id] = 1; } }
  // ran past: scenes the next ones wait for, and which he can hardly come back to. They count as over, with all they leave behind (phase 8).
  // What nobody waits for stays open: he may still go there
  passed() {
    const S = this, f = S.area, zero = f === 'f0' || f?.[0] === 'z', to = []; if (S.has('lower') && ['f2', 'f3', 'f4'].includes(f)) to.push('2.1'); if (f === 'f7' && S.D.taken.has('keys-seven')) to.push('E6', '3.6 '); if (S.D.taken.has('keys-manager') && f === 'f10') to.push('5.1', '3.6 '); if (S.D.been['f10/photographs'] > 20) to.push('5.5'); if (f === 'f11') to.push('6.1'); if (zero && !S.H.riding) to.push('6.3');
    const over = (id) => { const l = SCRIPT.filter((c) => c.id === id); for (const c of l) for (const a of c.after ?? []) over(a); if (S.done[id] || S.running(id)) return; S.done[id] = 1; for (const c of SCRIPT) if (c.id === id || c.id.startsWith(id + ' ')) c.past?.(S); };
    for (const t of to) if (t.endsWith(' ')) over(t.trim()); else for (const c of SCRIPT) if (c.id === t && !S.done[t] && !S.running(t)) for (const a of c.after ?? []) over(a);
  }
  poll() {
    this.passed();
    if (this.X.mind.act?.hold || this.X.others.hold) return; /* what is happening to him right now is finished first */ const busy = this.talking(), quiet = this.t - this.last; for (const C of SCRIPT) {
      if (!this.can(C) || (C.type === 'random' && this.runs.some((r) => r.C.quiet))) continue; /* small talk never comes into a scene */ if (C.leave && !this.H.riding && C.leave(this)) { this.done[C.id] = 1; C.after_?.(this); return; } const p = PRIO[C.type ?? 'story']; if (C.talks !== false) { if (busy && !this.runs.every((r) => !r.talks || r.prio < p)) continue; if (p < 3 && (busy || (!C.now && quiet < QUIET) || this.D.work || this.X.run)) continue; if (p === 3 && !C.now && quiet < (C.gap ?? 1.5)) continue; }
      if (C.when(this)) { this.begin(C); return; }
    }
  }
  // the grille nearest to him, for a voice from the ventilation
  vent(room = this.room) { const R = this.H.layout.rooms.get(room), p = this.P.pos, l = [...(R?.vents ?? [])].sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0], c = R?.cells[0]; return l ? V(l[0], (c?.y ?? p.y) + (c?.h ?? 2.5) - 0.1, l[1]) : V(p.x + 1.5, p.y + 2.4, p.z + 1); }
  // people and things as they have to be when the game starts here or a save is opened
  settle(saved) { if (saved) { const q = ORDER.find((id) => !this.done[id] && SCRIPT.some((c) => c.id === id)); void q; } if (this.v.with) { this.sara.join(); this.sara.near(); } if (this.v.false) { this.sara.false_ = true; this.sara.join(); this.sara.near(); } this.X.sceneAt = this.X.t; this.last = this.t; }
  // ---------------- lifts wait for whoever goes with him ----------------
  // true: the story will send the lift itself
  rode(l, s) { if (!this.on || !l.holds(this.P.pos) || this.sara.aboard || s === l.at || l.state !== 'idle') return false; this.board = { l, s, t: 0 }; return true; }
  boarding(dt) { const b = this.board, a = this.sara.a; b.t += dt; if (!b.l.holds(this.P.pos) || b.l.state !== 'idle') { this.board = null; return; } if (this.sara.aboard && b.t > 0.4) { this.board = null; b.l.go(b.s); return; } if (b.t > 7 && a) { const [x, z] = b.l.out(-0.55, -0.45); a.put(x, b.l.y, z, b.l.yaw); } }
  // ---------------- starting in the middle, saves ----------------
  // everything before this scene has happened (?scene=); a floor or a room says where the story is by its place
  from(id) { const k = ORDER.includes(id) ? id : RINGS_AT(id); if (k) for (const q of ORDER) { if (q === k) break; this.done[q] = 1; } const at = SCRIPT.find((q) => q.id === k); for (const q of ORDER) { if (q === k) break; for (const c of SCRIPT) if (c.id === q || (c.id.startsWith(q + ' ') && c.past)) c.past?.(this); } const n = ORDER.indexOf(id); for (const c of SCRIPT) if (c.until && c.until !== id && ORDER.indexOf(c.until) >= 0 && ORDER.indexOf(c.until) <= n) this.done[c.id] = 1; else if (c.until === id && !c.id.startsWith('E1')) this.done[c.id] = 1; this.v.start = id; at?.first?.(this); }
  snapshot() { return structuredClone({ done: Object.keys(this.done), heard: Object.keys(this.heard), v: this.v, t: Math.round(this.t) }); }
  restore(s) { if (!s) return false; this.done = Object.fromEntries(s.done.map((k) => [k, 1])); this.heard = Object.fromEntries((s.heard ?? []).map((k) => [k, 1])); this.v = { ...s.v }; this.t = s.t ?? 0; return true; }
  dispose() { for (const r of this.runs) r.end(); this.runs = []; this.now = null; this.ui?.say?.(null); this.cast.clear(); }
}
const text = (t) => t.length > 22;
