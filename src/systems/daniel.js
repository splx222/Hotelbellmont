// What Daniel has, knows and may do: the bag, the facts that open the hotel (data/progress.js), repairs, seats, hiding places.
// It works without a picture, so the tests play with it exactly as the player does. G.me is the one of the running game.
import * as THREE from 'three';
import documents from '../data/documents.json' with { type: 'json' };
import slips from '../data/slips.json' with { type: 'json' };
import { KINDS, START, kindOf, nameOf } from '../data/items.js';
import { LOCKS, WHY, STOPS, NOLIFT, REPAIRS, FANS, RINGS, GOALS } from '../data/progress.js';
import { CLUES, PHOTOS } from '../data/notes.js';
import { NOISE, BODY, PLAYER } from '../data/tuning.js';
import { VIEWS } from '../data/spots.js';
import { Body } from './body.js';
import { Noise } from './noise.js';
import { Hands } from './hands.js';
import { Faint } from './faint.js';
import { Shown } from '../map/shown.js';
import { Director } from './director.js';
import { Story } from '../story/story.js';

export const DOCS = { ...documents.documents, ...slips };
export const BACK = { log: ['log', 'logback'], register2: ['register2', 'register94', 'registerlast'] }; // papers with something on the other side
// papers that a scene lays down (story/): there only once the director says so
export const PLACED = { 'd:register1': 'regline', 'd:elliot': 'elliotnote', 'd:n3': 'notebook', 'd:register2': 'lastpage' };
export const TAPES = new Set(['tapeArchive', 'tapeChild', 'tapePool', 'tape1994']); // they are listened to, not read (story/ch3.js)
const SAFE = ['f1/reading', 'f9/rest', 'f5/doctor'], one = (n, a, b, c) => { const k = n % 100, d = n % 10; return k > 10 && k < 15 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c; };
export { SAFE, one };

export class Daniel {
  constructor(G) {
    this.G = G; this.facts = new Set(); this.taken = new Set(START); this.used = {}; this.read = new Set(); this.step = {}; this.said = new Set(); this.been = {}; this.clues = []; this.photos = []; this.slips = []; this.noted = null; this.work = null; this.watch = 0; this.falls = 0; this.pending = null;
    this.body = new Body(this); this.noise = new Noise(this); this.hands = new Hands(this); this.map = new Shown(this); this.faint = new Faint(this); this.sat = null; this.hid = null; this.peep = null; this.director = new Director(this); this.story = new Story(this);
  }
  get free() { return !!this.G.free || !!this.G.hotel?.allOpen; }
  get ui() { return this.G.ui; }
  say(t, sec = 3.2) { this.last = t; this.ui?.notice?.(t, sec); this.director.said(t); }
  // ---------------- knowing and having ----------------
  count(kind) { let n = 0; for (const id of this.taken) if (kindOf(id) === kind) n++; return n - (this.used[kind] ?? 0); }
  has(word) { return word.split('|').some((w) => { if (w.startsWith('told:')) return !this.story?.on || this.facts.has(w) || !!this.story.done[w.slice(5).split('-')[0]]; if (w.startsWith('scene:')) return this.story?.on ? !!this.story.done[w.slice(6)] : this.facts.has('zero'); if (w.startsWith('read:')) return this.read.has(w.slice(5)); if (w.startsWith('been:')) return !!this.been[w.slice(5)]; if (w.startsWith('room:')) return (this.been[w.slice(5)] ?? 0) >= 1; return this.facts.has(w) || this.taken.has(w) || (KINDS[w] && !KINDS[w].ring && this.count(w) > 0); }); }
  spend(kind) { this.used[kind] = (this.used[kind] ?? 0) + 1; }
  // is the thing still where it was put?
  lies(id) { if (id === 'd:card94') return this.falls > 0; /* SAFE-5 */ if (PLACED[id]) return this.director.flag(PLACED[id]); return id[0] === 'd' && id[1] === ':' ? true : !this.taken.has(id) && (id !== 'keys-seven' || this.facts.has('seven')); }
  fact(k) { if (this.facts.has(k)) return; this.facts.add(k); this.refresh(); this.think(); this.pending = 'step'; }
  take(l) {
    const id = l.id, k = kindOf(id), K = KINDS[k]; if (K.max && this.count(k) >= K.max) { this.say(k === 'bandage' || k === 'painkiller' ? 'В медицинской сумке больше нет места.' : `Больше не унести: ${K.name.toLowerCase()}.`); return false; }
    const first = !this.said.has('k:' + (K.ring ? id : k)); this.said.add('k:' + (K.ring ? id : k)); const shown = first && this.ui?.examine, lay = shown && l.m ? l.m.getWorldPosition(new THREE.Vector3()) : null; if (!shown) this.hands?.pocket(l.m); this.noise.make(NOISE.take); this.taken.add(id); this.G.audio.play?.(K.ring || k === 'bolt' || k === 'fuse' ? 'keysPick' : 'pickup', { vol: 0.4 }); if (id === 'folder') this.facts.add('folder'); this.refresh(); this.think();
    if (shown) this.ui.examine(id, lay); else { const n = this.count(k); this.say(K.each ? `${K.name}: ${n}` : nameOf(id)); } if (K.ring || k === 'fuse' || k === 'cable' || id === 'folder' || id === 'pliers' || id === 'multimeter') this.pending = 'item'; return true;
  }
  open(doc) { this.readAt = this.director.t; this.noise.make(NOISE.paper); const fresh = !this.read.has(doc); if (TAPES.has(doc) && this.story?.on) { this.read.add(doc); this.story.v.tape = doc; this.think(); return fresh; } for (const d of BACK[doc] ?? [doc]) this.read.add(d); this.G.audio.play?.('paper', { vol: 0.4 }); this.think(); this.ui?.reader?.(doc); return fresh; }
  // two things that belong together find each other by themselves (C3.3)
  think() { for (const c of CLUES) if (!this.clues.includes(c.id) && c.need.every((n) => this.has(n))) { this.clues.push(c.id); this.newNote = true; } }
  // he has tried it and knows now what it wants
  tried(k) { if (!this.free) this.facts.add('tried:' + k); }
  goals() { return GOALS.filter((g) => g.on.every((w) => this.has(w))).map((g) => ({ id: g.id, text: g.text, done: g.done.every((w) => this.has(w)) })); }
  // ---------------- doors and lifts ----------------
  // why a door won't open, or null
  lock(L) { if (this.free) return null; const k = LOCKS[L.id]; if (k && !this.has(k.need) && !this.said.has('let ' + L.id)) return k; return null; } // 'let …': whoever carried him in there has unlocked it (creatures/danger.js, wake)
  door(d) {
    const k = this.lock(d.L); if (this.hands.wedged(d)) { this.hands.unwedge(d); return; }
    if (k?.why === 'bolt' && this.G.hotel.cell?.room.id === 'f10/long') { this.fact('slid'); this.G.audio.play?.('latch', { vol: 0.5 }); this.say('Засов отодвинут. Так ближе к лестнице.'); return; }
    if (k || (d.shut && !this.free)) { if (k) this.tried(k.need); const often = this.said.has('shut ' + d.id); this.said.add('shut ' + d.id); d.rattle = 0.5; d.constructor.heard?.(d, 'rattle'); this.director.refused(d.L); this.noise.make(NOISE.handle, d.center); this.map.locked(d.L); if (k && !often) this.say(WHY[k.why], 2.4); /* what it wants is news once; after that the handle says enough */ return 'shut'; }
    const was = d.want, K = LOCKS[d.id]; if (K && !this.free && ['key', 'card'].includes(K.why) && !this.said.has('door ' + d.id)) { this.said.add('door ' + d.id); this.G.audio.play?.(K.why === 'card' ? 'card_lock' : 'lock', { vol: 0.5 }); this.say(nameOf(K.need) + ': подошло.', 2); }
    if (!this.free && this.taken.has('keys-own') && !this.said.has('own room') && [d.L.A, d.L.B].some((c) => c?.room.furnish === '713')) { this.said.add('own room'); this.G.audio.play?.('lock', { vol: 0.5 }); this.say('Ключ от вашего номера. Подошёл.', 2.6); } // the key the Duty gave him fits nothing until 6.5 (5.4)
    d.slow = false; this.map.unlocked(d.L); const r = d.use(); if (d.want !== was) { this.noise.make(NOISE.door, d.center, 0.8); this.director.passed(d); } return r;
  }
  // what a lift's button still wants, or null
  stop(id, area) { const need = STOPS[id]?.[area]; return !this.free && need && !this.has(need) ? need : null; }
  call(l, s) { return this.lift(l, s); }
  lift(l, s) { const need = this.stop(l.id, s.area); if (need) { this.tried(need); this.G.audio.play?.('click', { vol: 0.3 }); this.say(NOLIFT[need === 'keys-seven' && this.taken.has('keys-desk') ? 'other keys' : need], 3.4); return false; } this.noise.make(NOISE.handle, null, 0.8); if (l.deaf) { this.G.audio.play?.('click', { vol: 0.3 }); return false; } if (this.director.rode(l, s)) return true; l.go(s); return true; }
  // ---------------- things that react ----------------
  // is it a job that takes time, not a touch?
  long(d) { if (this.free) return false; const R = this.repairOf(d); return !!(R && !this.facts.has(R[0]) && R[1].steps[this.step[R[0]] ?? 0]) || (d.kind === 'grille' && !d.state); }
  repairOf(d) { for (const [k, r] of Object.entries(REPAIRS)) if (r.dev === d.id && r.room === d.room.R.id) return [k, r]; return null; }
  use(d) {
    if (d.kind === 'recorder' && d.doc && d.state && !this.read.has(d.doc)) d.set(0, true); /* it was running when he came back: the first press plays him the tape, and does not stop it */
    if (this.free && d.kind !== 'document') { const now = this.touch(d); if (d.doc && now) this.open(d.doc); return now; } const R = this.repairOf(d);
    if (R && !this.facts.has(R[0])) return this.repair(d, ...R); if (R && d.kind === 'main lever') { this.G.audio.play?.('click', { vol: 0.3 }); return d.state; }
    if (d.kind === 'hatch') return this.hands.shaft(d); if (d.kind === 'grille') return this.hands.grille(d); if (d.kind === 'document') { this.open(d.doc); d.touched = true; return 0; }
    const now = this.touch(d); if (['radio', 'television', 'phone', 'gramophone'].includes(d.kind) && now) this.noise.make(NOISE.wade, d.heard, 1.6); if (d.doc && now) this.open(d.doc); return now;
  }
  touch(d) { const now = this.G.hotel.toggle(d); this.noise.thing(d.kind, d.heard ?? null); return now; }
  repair(d, key, r) {
    const n = this.step[key] ?? 0, s = r.steps[n]; if (!s) { this.finish(d, key, r); return 1; }
    if ((s.need && !this.has(s.need)) || (s.use && this.count(s.use) < 1)) { this.tried(s.use === 'fuse' ? 'fuse' : key); this.say(s.no, 4); return 0; }
    this.toil({ label: s.do, dev: d, sec: s.sec, noise: s.noise, snd: s.need === 'pliers' ? 'pliers_cut' : /змерить/.test(s.do) ? 'multimeter' : 'cloth', done: () => { if (s.use) this.spend(s.use); if (s.use === 'fuse' && this.G.dust && this.G.arms?.work?.spot) this.G.dust.sparks(this.G.arms.work.spot, 14); this.step[key] = n + 1; this.G.audio.play?.(s.use === 'fuse' ? 'plug' : 'clank', { vol: 0.35 }); if (s.said) this.say(s.said, 3.5); if (n + 1 === r.steps.length && d.kind !== 'main lever') this.finish(d, key, r); } }); return 0;
  }
  finish(d, key, r) { if (d.kind === 'main lever') { this.G.hotel.toggle(d, true); } this.fact(key); this.say(r.gives, 5); this.noise.make(6); this.wake(key); }
  // power is never only good news (C4)
  wake(key) {
    const H = this.G.hotel, A = this.G.audio; for (const b of H.built.values()) for (const R of b.A.rooms) if (R.things) this.dress(R.things, true);
    if (key === 'main' || key === 'lower') A.play?.('power_up', { vol: 0.5 }); if (key === 'water') { A.play?.('pump_start', { vol: 0.5 }); A.play?.('water_falls', { vol: 0.45, delay: 3.4 }); } if (key === 'old') A.play?.('old_lift_power', { vol: 0.6 }); if (key === 'main') { A.play?.('fan_start', { vol: 0.35, delay: 1.2 }); A.play?.('fanRun', { delay: 5, vol: 0.25, fade: 3 }); const R = H.layout.rooms.get('f9/b12door'), v = R?.vents?.[0] ?? [11, -6], c = R?.cells[0]; A.play?.('laughWrong', { delay: 7, vol: 0.5, pos: new THREE.Vector3(v[0], (c?.y ?? -52) + 2.6, v[1]), lp: 1800 }); }
    if (key === 'lower') A.play?.('tvMusic', { delay: 2.5, vol: 0.12, pos: new THREE.Vector3(4, H.G.player.pos.y + 6, 0), lp: 700 });
  }
  // a room has just been put up, or something has happened: what the repairs did to it
  dress(T, now = false) {
    const id = T.R.id, a = T.R.area; if (!now) this.hands.dress(T); if (this.free) return; this.director.dress(T); const known = this.G.hotel.rooms.get(id), set = (kind, v) => { for (const d of T.devices) if (d.kind === kind && !d.touched && !known?.d && !!d.state !== v) d.set(v, true); };
    if (['f2', 'f3', 'f4'].includes(a) && this.facts.has('lower') && !T.turned && id !== 'f4/408') set('television', true);
    if (FANS.includes(id)) set('fan motor', this.facts.has('main')); if (a === 'f8' && this.facts.has('water')) T.ebb(-0.4, now ? 20 : 0);
    for (const [k, r] of Object.entries(REPAIRS)) if (r.room === id && r.dev === 'main lever') { const d = T.devices.find((q) => q.id === r.dev); if (d && !!d.state !== this.facts.has(k)) d.set(this.facts.has(k), true); }
    if (id === 'f6/projection' && !this.taken.has('fuse-projector') && this.facts.has('main')) set('projector', true);
  }
  refresh() { const H = this.G.hotel; if (!H) return; for (const b of H.built.values()) for (const R of b.A.rooms) for (const l of R.things?.loose ?? []) l.refresh(); H.lifts.O?.zero?.(this.free || this.facts.has('old')); if (this.taken.has('fuse-projector')) for (const b of H.built.values()) for (const R of b.A.rooms) if (R.id === 'f6/projection') for (const d of R.things?.devices ?? []) if (d.kind === 'projector' && d.state) { d.set(false); this.G.audio.play?.('projector_stop', { vol: 0.5 }); } }
  // ---------------- work that takes time: it goes on while he stands still ----------------
  toil(w) { this.work = { t: 0, noise: 1, at: this.sat ? null : this.G.touched?.clone?.() ?? null, ...w }; this.work.sec *= 1 + (this.body.slow - 1) * 0.6; /* hurt hands */ this.G.audio.play?.(w.snd ?? 'cloth', { vol: 0.3 }); }
  // ---------------- what the eyes are on ----------------
  // adds to the hotel's own answer: the word beside the dot, and what holding E does
  aim(best) {
    if (this.work || this.hands.chute || this.swoon) return null; const load = this.hands.moves.load; if (load) return load.down ? null : { t: 0.6, kind: 'set', label: load.mode === 'carry' ? 'Поставить' : 'Отпустить', act: () => this.hands.moves.down() }; if (this.sat && this.body.wound && !this.body.why()) return { kind: 'dress', label: 'Перевязать', act: () => this.body.choose() }; if (this.peep || this.sat || this.hid) return { kind: 'up', label: this.sat ? 'Встать' : this.hid ? 'Выйти' : 'Отойти', act: () => this.up() };
    if (best) this.label(best); else best = this.director.touch() ?? this.hands.aim(); return best ?? this.photoHere();
  }
  label(b) {
    if (b.loose) { b.label = b.loose.doc ? 'Читать' : nameOf(b.loose.id); return; } if (b.kind === 'door') { const d = b.door, k = this.lock(d.L), shut = k || (d.shut && !this.free); if (this.hands.wedged(d)) b.label = 'Убрать стул'; b.hold = shut ? this.hands.keyhole(d) : d.want ? this.hands.wedge(d) : this.hands.slow(d); return; }
    if (b.kind === 'button') { b.label = 'Этаж ' + b.stop.n; return; } const d = b.device; if (!d) return; const R = !this.free && this.repairOf(d); if (R && !this.facts.has(R[0])) { b.label = R[1].steps[this.step[R[0]] ?? 0]?.do ?? 'Включить'; return; } if (d.kind === 'document') b.label = 'Читать'; else if (d.kind === 'grille' && !d.state) b.label = 'Отвинтить решётку'; else if (d.kind === 'grille' && VIEWS[d.room.R.id]) b.label = 'Заглянуть'; else if (d.kind === 'hatch') b.label = this.hands.shaftLabel(d); b.hold = d.kind === 'hatch' ? this.hands.shaftUp(d) : this.hands.hide(d) ?? this.hands.push(d.piece, d.room);
  }
  sit(piece, T) {
    if (piece.name === 'bed') return this.sitBed(piece, T);
    const cs = piece.cols, x = cs.length ? (Math.min(...cs.map((c) => c.minX)) + Math.max(...cs.map((c) => c.maxX))) / 2 : piece.place.x, z = cs.length ? (Math.min(...cs.map((c) => c.minZ)) + Math.max(...cs.map((c) => c.maxZ))) / 2 : piece.place.z, P = this.G.player, yaw = piece.place.yaw + (piece.free && !piece.hub ? piece.free.rotation.y : 0) + Math.PI, fwd = piece.name === 'sofa' || piece.name === 'armchair' ? 0.12 : 0.02;
    this.sat = { room: T.R.id }; P.vel.set(0, 0, 0); P.setSeat({ pos: new THREE.Vector3(x - Math.sin(yaw) * fwd, P.pos.y + (piece.name === 'stool' ? 0.24 : 0) + BODY.seatEye, z - Math.cos(yaw) * fwd), yaw, yawRange: 1.7, pitchRange: 1.2 }, { sec: PLAYER.sit, nod: 0.09 }); this.noise.make(NOISE.seat); this.G.audio.play?.('cloth', { vol: 0.3 }); if (['chair', 'stool'].includes(piece.name)) this.G.audio.play?.('chair_move', { vol: 0.3, delay: 0.05 });
    const word = this.director.sat(T.R.id); if (word) this.say(word, 3); if (SAFE.includes(T.R.id)) { this.pending = null; if (this.G.autosave?.()) this.say('Сохранено.', 2); }
  }
  // on the edge of a bed, on the side he stands on, with his back to the rest of it
  sitBed(p, T) {
    const P = this.G.player, X = p.cols.flatMap((c) => [c.minX, c.maxX]), Z = p.cols.flatMap((c) => [c.minZ, c.maxZ]), a = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], x = (a[0] + a[1]) / 2, z = (a[2] + a[3]) / 2, yaw = Math.round(Math.atan2(-(P.pos.x - x), -(P.pos.z - z)) / (Math.PI / 2)) * (Math.PI / 2), side = Math.abs(Math.sin(yaw)) > 0.5, k = (side ? a[1] - a[0] : a[3] - a[2]) / 2 - 0.2, along = side ? Math.max(a[2] + 0.5, Math.min(a[3] - 0.4, P.pos.z)) : Math.max(a[0] + 0.3, Math.min(a[1] - 0.3, P.pos.x));
    this.sat = { room: T.R.id, bed: true }; P.vel.set(0, 0, 0); P.setSeat({ pos: new THREE.Vector3(side ? x - Math.sin(yaw) * k : along, P.pos.y + BODY.seatEye + 0.04, side ? along : z - Math.cos(yaw) * k), yaw, yawRange: 1.7, pitchRange: 1.2 }, { sec: PLAYER.sit, nod: 0.09 }); this.noise.make(NOISE.seat + 1); this.G.audio.play?.('bed_sit', { vol: 0.45, delay: 0.3 });
  }
  // the eyes somewhere else for a moment: at a keyhole, at a grille
  look(seat, shade, via) { this.peep = shade; const P = this.G.player; this.back = P.yaw; this.via = via; P.vel.set(0, 0, 0); P.setSeat(seat, { sec: PLAYER.peep, via, at: 0.55, mid: () => this.ui?.shade?.(shade) }); }
  up() { const P = this.G.player; if (this.peep) { const far = P.trip ? null : this.via; this.peep = null; P.setSeat(null, { sec: PLAYER.peep * 0.8, first: 'up', from: far }); P.yaw = this.back; this.ui?.shade?.(null, true); return; } if (this.sat) { const y = P.yaw; P.setSeat(null, { sec: PLAYER.rise, first: 'up', nod: 0.11 }); P.yaw = y; this.sat = null; this.noise.make(NOISE.seat); this.G.audio.play?.('stand_up', { vol: 0.42 }); return; } if (this.hid) this.hands.leave(); }
  // ---------------- photographs held up to their place ----------------
  photoHere() { const c = this.G.hotel.cell; if (!c) return null; const P = this.G.player; for (const p of PHOTOS) { if (p.room !== c.room.id || !this.has(p.item) || this.photos.includes(p.id)) continue; let d = P.yaw - p.yaw; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 3 && d < 0.6) return { t: 1, kind: 'photograph', label: 'Приложить фотографию', act: () => { this.photos.push(p.id); this.newNote = true; this.G.audio.play?.('paper', { vol: 0.4 }); this.ui?.photo?.(p); } }; } return null; }
  // ---------------- every moment ----------------
  // Pencil on paper, for a moment on the screen (the owner, 25 Dec 2026): only a new task, or a thing he has seen and left behind, and only
  // when whatever it came from is over: nobody speaks, nothing is near, his hands and his eyes are free
  note(kind, text) { this.slips.push({ kind, text }); }
  jot(dt) {
    if ((this.look_ = (this.look_ ?? 0) - dt) <= 0) { this.look_ = 0.5; const live = this.goals().filter((g) => !g.done); if (!this.noted) this.noted = new Set(live.map((g) => g.id)); for (const g of live) if (!this.noted.has(g.id)) { this.noted.add(g.id); this.note('task', g.text); this.newNote = true; } this.slips = this.slips.filter((s) => s.kind !== 'task' || live.some((g) => g.text === s.text)); }
    { /* it is pitch dark and his lamp is off: once he is told which key it is */ const l = this.G.hotel?.cell?.room.light; if (!this.facts.has('lamp') && l) { this.darkT = !this.body.on && !this.G.film && l.glow < 0.025 && !(l.black > 0) ? (this.darkT ?? 0) + dt : 0; if (this.body.on) this.facts.add('lamp'); else if (this.darkT > 3) { this.facts.add('lamp'); this.note('seen', `Темно. Фонарь: ${this.ui?.key?.('KeyF') ?? 'F'}`); } } }
    const X = this.director, free = this.slips.length && !this.ui?.busy && !this.work && !this.swoon && !X.talk && !X.mind.act?.hold && !X.run && !this.story.now; this.calm_ = free ? (this.calm_ ?? 0) + dt : 0; if ((this.slipT = (this.slipT ?? 0) - dt) > 0 || this.calm_ < 1.4) return; const s = this.slips.shift(); this.slipT = 8; this.lastNote = s; this.G.audio.play?.('pencil', { vol: 0.3 }); this.ui?.jot?.(s.kind, s.text);
  }
  update(dt) { this.jot(dt);
    const G = this.G, H = G.hotel, P = G.player, I = G.input; this.story.update(dt); this.director.update(dt); this.body.update(dt); this.noise.update(dt); this.hands.update(dt); this.faint.update(dt);
    const c = H.cell; if (c && !H.riding && c.area !== 'fx') { const id = c.room.id, a = c.area; if (c.room.kind === 'room') { this.been[id] = Math.min(60, (this.been[id] ?? 0) + dt); if (!/lifthall|service|corridor$/.test(id) || a === 'out') this.been[a] = 1; } if (a === 'f0' || a[0] === 'z') this.fact('zero');
      if (id === 'f8/children' && this.been[id] > 1 && !this.facts.has('seven')) this.fact('seven');
      if (id === 'f10/photographs' && this.been[id] > 8 && !this.facts.has('tunnel') && !this.free && (!this.story.on || this.story.done['5.5'])) { this.fact('tunnel'); for (const b of H.built.values()) for (const d of b.doors) if (d.id === 'f10:345') { d.want = 1; this.G.audio.play?.('latch', { vol: 0.9, pos: d.center.clone() }); } } this.map.update(dt, c); }
    if (this.work) { const w = this.work; if (P.moving && !this.sat) { this.work = null; w.stop?.(); this.ui?.ring?.(0); } else { w.t += dt; if ((w.beat = (w.beat ?? 0) - dt) <= 0) { w.beat = 0.8; this.noise.make(w.noise, null, 0.8); } /* as long as it goes on */ if (w.at) { _w.copy(w.at); _w.y += Math.sin(w.t * 7.5) * 0.05; P.reach(_w, 0.11, 0.2); } /* bent over it, and his shoulders go with the work */ w.tick?.(Math.min(1, w.t / w.sec)); this.ui?.ring?.(Math.min(1, w.t / w.sec), w.label); if (w.t >= w.sec) { this.work = null; this.ui?.ring?.(0); w.done(); } } }
    if ((this.sat || this.hid || this.peep) && !this.work && !this.ui?.blocking && ['KeyW', 'KeyS', 'KeyA', 'KeyD'].some((k) => I.pressed(k))) this.up();
    if (this.pending && !this.work && !this.ui?.busy && !this.swoon && !this.hands.chute) { this.pending = null; G.autosave?.(); }
  }
  // ---------------- starting in the middle, saves ----------------
  upTo(ring) { for (const r of RINGS) { if (r.ring > ring) break; for (const f of r.facts) this.facts.add(f); for (const i of r.items) { this.taken.add(i); this.said.add('k:' + (KINDS[kindOf(i)].ring ? i : kindOf(i))); } for (const g of r.gone ?? []) { this.taken.add(g); this.spend(kindOf(g)); } } for (const k of Object.keys(REPAIRS)) if (this.facts.has(k)) this.step[k] = REPAIRS[k].steps.length; if (this.facts.has('seven')) this.been['f8/children'] = 5; if (ring > 6) this.been['f10/manager'] = 5; if (ring > 4) this.been.f5 = this.been.f6 = this.been.f8 = 1; }
  // the lifts and the rooms as they have to be at the start of a scene
  arrange(saved) { const O = this.G.hotel?.lifts.O; if (O && !this.free && !saved && !this.facts.has('old') && O.at.area !== 'f0') O.put('f11', true); this.refresh(); this.hands.settle(); this.think(); }
  collapse() {
    this.falls++; this.body.wake(); this.up(); this.work = null; this.facts.add('ward'); const H = this.G.hotel, go = () => { H.place(WARD); this.arrange(true); this.pending = 'fall'; this.refresh(); const T = H.cell?.room.things, beds = T?.pieces.filter((p) => /bed$/.test(p.name) && Math.hypot(p.place.x - WARD.x, p.place.z - WARD.z) < 4) ?? [], bed = beds.sort((a, b) => Math.hypot(a.place.x - WARD.x, a.place.z - WARD.z) - Math.hypot(b.place.x - WARD.x, b.place.z - WARD.z))[0]; this.faint.lay(bed, WARD); this.faint.rise({ wait: 0.9, say: () => this.say('Чистая повязка. Я её не накладывал.', 5) }); }; if (!this.faint.real) return go(); const F = this.faint, sec = F.down(), was = F.acts; F.run((function* () { let t = 0; for (; t < sec + 0.5;) { const r = was.next(); if (r.done) break; t += r.value; yield r.value; } yield 0.7; go(); yield 0; })());
  }
  get swoon() { return this.faint.busy; }
  snapshot() { const round = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 10) / 10])); return { facts: [...this.facts], taken: [...this.taken], used: this.used, read: [...this.read], step: this.step, said: [...this.said], been: round(this.been), clues: this.clues, photos: this.photos, falls: this.falls, body: this.body.snapshot(), hands: this.hands.snapshot(), map: this.map.snapshot(), director: this.director.snapshot(), story: this.story.snapshot() }; }
  restore(s) { this.facts = new Set(s.facts); if (this.facts.delete('bolt')) this.facts.add('slid'); this.taken = new Set(s.taken); this.used = { ...s.used }; this.read = new Set(s.read); this.step = { ...s.step }; this.said = new Set(s.said); this.been = { ...s.been }; this.clues = [...(s.clues ?? [])]; this.photos = [...(s.photos ?? [])]; this.falls = s.falls ?? 0; this.body.restore(s.body); this.hands.restore(s.hands); this.map.restore(s.map); this.director.restore(s.director); this.story.restore(s.story); }
}
const _w = new THREE.Vector3();
const WARD = { x: 7.0, y: -26, z: 8.8, yaw: -Math.PI / 2 };
