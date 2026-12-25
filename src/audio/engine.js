// Sound. Every sound is made in code (sounds.js, recipes.js) and most come from a place: heard through HRTF, dulled by a wall
// in between, with the echo of the room he stands in. The way it is built follows The Third Voice's engine.
import * as THREE from 'three';
import { SR } from './dsp.js';
import { IRS, makeIR } from './recipes.js';
import * as S from './sounds.js';
import { Voices } from './voices.js';
import { SOUND } from '../data/tuning.js';

const _b = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _f = new THREE.Vector3(), _u = new THREE.Vector3();
// the service lift and the old one have a scissor gate and a voice of their own
const DOORS = { S: 'service_doors', O: 'old_lift_doors' }, RIDE = { S: 'service_ride', O: 'old_lift_ride' };
class Later { // a sound that is still being made on the other thread: it starts when it is there, unless nobody wants it any more
  constructor(E, k, o) { this.E = E; this.o = o; this.vol = o.vol ?? 1; this.done = false; this.t = performance.now(); E.after(k, (b) => { if (this.done || !b || (!o.loop && performance.now() - this.t > 700)) { this.done = true; return; } this.v = new Voice(E, b, { ...o, vol: this.vol }); }); }
  fade(v, sec) { this.vol = v; this.v?.fade(v, sec); }
  stop(sec) { this.done = true; this.v?.stop(sec); }
  move(now) { this.v?.move(now); }
}
class Voice { // one sound while it plays
  constructor(E, buf, o) {
    const c = E.ctx; this.E = E; this.o = o; this.vol = o.vol ?? 1; this.age = 0; const src = (this.src = c.createBufferSource()); src.buffer = buf; src.loop = !!o.loop; src.playbackRate.value = (o.rate ?? 1) * (1 + (Math.random() * 2 - 1) * (o.rand ?? 0)); if (o.wow) { const w = (this.wow = c.createOscillator()), a = c.createGain(); w.frequency.value = 0.8; a.gain.value = o.wow; w.connect(a); a.connect(src.playbackRate); w.start(); }
    this.g = c.createGain(); this.g.gain.value = o.fade ? 0 : this.vol; this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = 0.5; this.lp.frequency.value = o.lp ?? 20000; this.wall = c.createGain(); (o.fx ? o.fx(c, src) : src).connect(this.g); this.g.connect(this.wall); this.wall.connect(this.lp); let out = this.lp;
    if (o.pos) { const p = (this.pan = c.createPanner()); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = o.ref ?? 1.6; p.rolloffFactor = 1.35; out.connect(p); out = p; this.move(true); } out.connect(o.voice ? E.talk : E.fx);
    this.send = c.createGain(); this.send.gain.value = o.echo ?? (o.pos ? 0.35 : 0.12); this.lp.connect(this.send); this.send.connect(o.wrong ? E.speech.wrong(E.echo) : E.echoIn); if (o.wrong) this.send.gain.value = 0.6;
    if (o.fade) this.fade(this.vol, o.fade); src.onended = () => this.gone(); const at = c.currentTime + (o.delay ?? 0); src.start(at, o.sync ? c.currentTime % buf.duration : 0); E.voices.add(this); if (o.dur && o.dur < buf.duration / src.playbackRate.value + (o.loop ? 1e9 : 0)) { const g = this.g.gain; g.setValueAtTime(this.vol, at + Math.max(o.fade ?? 0, o.dur)); g.linearRampToValueAtTime(0, at + Math.max(o.fade ?? 0, o.dur) + 0.3); src.stop(at + o.dur + 0.35); }
  }
  where() { const p = this.o.pos; return typeof p === 'function' ? p(_p) : _p.copy(p); }
  // where it is now, and what stands in between
  move(now) { const E = this.E, p = this.where(), t = E.ctx.currentTime, k = now ? 0.001 : 0.12, [n, d] = E.between(p), up = this.o.bare ? 0 : Math.max(0, Math.min(1, ((p.y - E.ear.y) / Math.max(d, 0.4) - 0.3) / 0.35)), see = Math.max(0, Math.min(1, ((E.front.x * (p.x - E.ear.x) + E.front.y * (p.y - E.ear.y) + E.front.z * (p.z - E.ear.z)) / Math.max(d, 0.4) - 0.55) / 0.35)), tile = 1 - up * (0.86 - 0.5 * see); for (const a of ['X', 'Y', 'Z']) this.pan['position' + a].setTargetAtTime(p[a.toLowerCase()] - E.base[a.toLowerCase()], t, now ? 0.001 : 0.03); this.lp.frequency.setTargetAtTime(Math.min(this.o.lp ?? 20000, [20000, 1500, 700][n], (20000 / (1 + d * 0.09) + 2400) * tile * (up ? 0.75 : 1)), t, k); if (this.send && !this.o.wrong) this.send.gain.setTargetAtTime((this.o.echo ?? 0.35) * (1 - 0.8 * up), t, k); this.wall.gain.setTargetAtTime(0.5 ** n, t, k); }
  fade(v, sec) { const g = this.g.gain, t = this.E.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + sec); }
  stop(sec = 0.08) { if (this.done) return; this.done = true; this.fade(0, sec); this.src.stop(this.E.ctx.currentTime + sec + 0.02); }
  gone() { this.done = true; this.wow?.stop(); for (const n of [this.src, this.g, this.wall, this.lp, this.pan, this.send]) n?.disconnect(); this.E.voices.delete(this); }
}

export class AudioEngine {
  constructor(volume) { this.ctx = null; this.volume = volume; this.bufs = new Map(); this.voices = new Set(); this.loops = new Map(); this.bed = new Map(); this.lifts = new Map(); this.ear = new THREE.Vector3(); this.base = new THREE.Vector3(); /* places are told from here: in a car that drives it goes along, or the voices would trail behind it */ this.steps = 0; this.last = {}; this.t = 0; this.next = SOUND.far[0]; this.echoes = {}; this.log = null; this.front = new THREE.Vector3(0, 0, -1); this.deep = 0; this.levels = { voices: 1, effects: 1 }; this.speech = new Voices(this); this.warm(); if (typeof window !== 'undefined') setTimeout(() => this.speech.open(), 300); }
  // the sounds are made one by one on a thread of their own, from the first moment on: the floors' own quiet and the steps first
  warm() {
    if (typeof window === 'undefined') return; setTimeout(() => this.fetch(), 0); this.wants = new Map(); const beds = [...new Set(Object.values(SOUND.beds).flatMap((b) => Object.keys(b)))];
    import('./maker.worker.js?worker&inline').then(({ default: W }) => { const w = (this.maker = new W()); w.onmessage = ({ data: { k, d, over } }) => { if (over) { this.maker = null; w.terminate(); for (const [q, l] of this.wants) { const b = this.buf(q); for (const f of l) f(b); } this.wants.clear(); return; } if (d && !this.bufs.has(k)) S.put(k, d); const l = this.wants.get(k); if (l) { this.wants.delete(k); const b = this.buf(k); for (const f of l) f(b); } }; w.onerror = (e) => { console.warn('sounds are made the slow way', e.message ?? ''); this.maker = null; this.slowly(); }; w.postMessage({ first: ['step_carpet_0', 'step_carpet_1', 'step_carpet_2', 'step_carpet_3', 'ui_key', 'ui_stamp', ...beds.filter((k) => S.has(k))] }); }).catch(() => this.slowly());
  }
  // the recordings (F4, F5): fetched and unpacked while the title stands
  fetch() { return (this.recorded ??= this.speech.open()?.then(() => this.speech.all()).catch(() => 0)); }
  took(k, b) { this.bufs.set(k, b); S.forget(k); }
  // is there a recording of it? Some sounds exist only as one
  has(k) { return !!this.bufs.get(k); }
  // where a browser has no such thread
  slowly() { const heavy = ['waltz', 'tvMusic', 'radioMusic', 'wind', 'rain', 'sea', 'deep', 'lap'], all = [...heavy, ...S.keys().filter((k) => !heavy.includes(k))], go = () => { const t = performance.now(); while (all.length && performance.now() - t < 6) S.generate(all.shift()); if (all.length) setTimeout(go, 12); }; setTimeout(go, 400); }
  after(k, f) { const l = this.wants.get(k); if (l) l.push(f); else { this.wants.set(k, [f]); this.maker.postMessage({ want: k }); } }
  async start() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext({ latencyHint: 'interactive' })), comp = c.createDynamicsCompressor(); this.mix = c.createGain(); this.master = c.createGain(); this.master.gain.value = this.volume; comp.threshold.value = -14; comp.knee.value = 16; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.2; this.fx = c.createGain(); this.talk = c.createGain(); this.fx.gain.value = this.levels.effects; this.talk.gain.value = this.levels.voices; this.fx.connect(this.mix); this.talk.connect(this.mix); this.mix.connect(comp); comp.connect(this.master); this.master.connect(c.destination); this.echoIn = c.createGain();
      for (const k of SOUND.echoes) { const [dur, damp, early] = IRS[k], ch = makeIR(c.sampleRate, dur, damp, early), b = c.createBuffer(2, ch[0].length, c.sampleRate); ch.forEach((d, i) => b.copyToChannel(d, i)); const cv = c.createConvolver(), g = c.createGain(); cv.buffer = b; g.gain.value = 0; cv.connect(g); g.connect(this.fx); this.echoes[k] = { cv, g }; }
    }
    if (this.ctx.state !== 'running') await this.ctx.resume(); this.fetch();
  }
  setVolume(v) { this.volume = v; if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }
  // voices and everything else, each with a volume of its own (C11)
  setLevel(k, v) { this.levels[k] = v; const n = k === 'voices' ? this.talk : this.fx; if (n) n.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }
  sound(b, o) { return new Voice(this, b, o); }
  // seconds of a recorded line, or null: then the words stand as long as reading takes
  voice(id) { return this.speech.length(id); }
  say(id, o) { return this.speech.say(id, o); }
  // the picture and the voices of a scene are needed soon
  soon(ids) { this.speech.ready(ids); }
  // a sound beside the game: in the menus its own sound stands still, or isn't there yet. voice: a line instead of a sound
  async tap(k, vol = 0.35, voice = false) {
    try {
      const c = (this.side ??= new AudioContext()); if (c.state !== 'running') await c.resume(); let b = voice ? await this.speech.alone(k, c) : this.bufs.get(k); if (!b && !voice && S.has(k)) { const d = S.generate(k, true); b = d && c.createBuffer(1, d.length, SR); b?.copyToChannel(d, 0); } if (!b) return;
      this.tapped?.stop(); const s = (this.tapped = c.createBufferSource()), g = c.createGain(); s.buffer = b; g.gain.value = vol * this.volume * this.levels[voice ? 'voices' : 'effects']; s.connect(g); g.connect(c.destination); s.start();
    } catch (e) { console.warn('no sample', k, e.message); }
  }
  pause(v) { if (this.ctx) (v ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); }
  buf(k) { let b = this.bufs.get(k); if (b === undefined) { if (!S.has(k) && this.speech.sounds[k]) return null; /* only as a recording, and that is still on its way */ const d = S.generate(k, true); if (!d) console.warn('no sound', k); b = d ? this.ctx.createBuffer(1, d.length, SR) : null; b?.copyToChannel(d, 0); this.bufs.set(k, b); if (this.speech.sounds[k]) this.speech.sound(k).then((r) => { if (r) this.bufs.set(k, r); }).catch(() => {}); } return b; }
  play(k, o = {}) { this.log?.push(k); if (!this.ctx) return null; if (this.maker && !this.bufs.has(k) && !S.made(k) && S.has(k)) return new Later(this, k, o); const b = this.buf(k); return b && new Voice(this, b, o); }
  step(surface, { vol = 0.6 } = {}) { this.steps++; if (surface === 'gravel') surface = 'rock'; if (!S.has(`step_${surface}_0`)) surface = 'concrete'; if (this.G?.me?.wetT > 0 && ['tile', 'concrete', 'metal', 'wood'].includes(surface)) surface = 'wet'; const n = this.has(`step_${surface}_7`) ? 8 : 4; let i; do { i = Math.floor(Math.random() * n); } while (i === this.last[surface]); this.last[surface] = i; this.play(`step_${surface}_${i}`, { vol: vol * SOUND.step, rand: 0.07, echo: 0.2 }); }

  // ---------------- the hotel's things ----------------
  use(G) { this.G = G; }
  // 0 nothing in between, 1 a wall, 2 more than that; and how far
  between(p) { const e = this.ear, d = e.distanceTo(p), W = this.G?.world; if (!W || d < 0.6) return [0, d]; _f.copy(p).sub(e).multiplyScalar(Math.max(0, d - 0.4) / d).add(e); return [Math.abs(p.y - e.y) > 3.4 ? 2 : W.rayBlocked(e, _f) ? (d > 9 ? 2 : 1) : 0, d]; }
  // where a thing of a room is in the world
  spot(R, d) { const g = this.G?.hotel?.built.get(R.area)?.g.position; return d.heard.clone().add(g ?? _u.set(0, 0, 0)); }
  device(d, now, was) { const s = d.sound; if (d.kind === 'wardrobe') { /* a tall old door: its own recording, or until then the small one slower with a long hinge under it */ const k = now ? 'wardrobe' : 'wardrobeShut', pos = this.spot(d.room.R, d); if (this.speech.sounds[k]) this.play(k, { pos, vol: SOUND.device * 1.2, rand: 0.04 }); else { this.play(s[now ? 'on' : 'off'], { pos, vol: SOUND.device, rate: 0.8, rand: 0.04 }); this.play(`doorCreak_${Math.floor(Math.random() * 3)}`, { pos, vol: SOUND.device * (now ? 0.85 : 0.5), rate: now ? 0.56 : 0.7, rand: 0.06, echo: 0.5 }); } this.due = 0; return; } if (now || d.push ? s.on : s.off) this.play(now || d.push ? s.on : s.off, { pos: this.spot(d.room.R, d), vol: SOUND.device, rand: 0.04 }); this.due = 0; void was; }
  door(d, what) { if (!this.ctx || d.center.distanceTo(this.ear) > 14) return; const t = this.ctx.currentTime; if (t - (this.doorAt ?? -1) < 0.03) return; this.doorAt = t; const pos = d.center.clone(), H = this.G?.hotel, ids = d.L.A.room?.id + ' ' + d.L.B?.room?.id, main = /^out|\bout/.test(ids) && ids.includes('f1'), saloon = /f2\/(kitchen|dish)/.test(ids) && ids.includes('dining'); if (main && what !== 'rattle') return this.play('door_main', { pos, vol: 0.55, rate: what === 'open' ? 1 : 1.12 }); if (saloon && what !== 'rattle') return this.play('door_swing', { pos, vol: 0.4 }); if (what === 'shut' && !d.slow && (this.G?.player?.running || d.bang) && H) return this.play('door_slam', { pos, vol: d.bang ? 0.85 : 0.5, rand: 0.04 }); const iron = ['f9', 'f11'].includes(d.L.A.area); if (what === 'open' && iron && this.has('ironDoor')) this.play('ironDoor', { pos, vol: 0.45, rand: 0.05 }); else if (what === 'open') { this.play('doorOpenLatch', { pos, vol: 0.5 }); this.play(iron ? 'metalCreak' : `doorCreak_${Math.floor(Math.random() * 3)}`, { pos, vol: iron ? 0.2 : 0.16, rand: 0.08, delay: 0.08 }); } else this.play(what === 'shut' ? (iron ? 'metalDoorShut' : 'doorClose') : 'doorLocked', { pos, vol: 0.5, rand: 0.04 }); }
  quiet(room) { for (const [k, v] of this.loops) if (v.room === room) { v.h?.stop(0.1); this.loops.delete(k); } }
  changed() { this.due = 0; }
  // loops of what is switched on nearby; the nearest ones only
  tend(H) {
    const near = []; for (const b of H.built.values()) { const o = b.g.position; for (const R of b.A.rooms) { const T = R.things; if (!T) continue; const add = (d, key, vol, sync) => { if (Math.abs(d.heard.y + o.y - this.ear.y) > 9) return; const x = Math.hypot(d.heard.x + o.x - this.ear.x, d.heard.y + o.y - this.ear.y, d.heard.z + o.z - this.ear.z); if (x < SOUND.reach) near.push({ d, R, key, vol, sync, x }); }; for (const d of T.devices) if (d.state && d.sound.loop) add(d, d.sound.loop, d.sound.vol ?? 0.3); for (const s of T.sources) add(s, s.key, s.vol, true); } }
    near.sort((a, b) => a.x - b.x); near.length = Math.min(near.length, SOUND.loops); const want = new Set(near.map((n) => n.d)); for (const [k, v] of this.loops) if (!want.has(k) || v.key !== near.find((n) => n.d === k).key) { v.h?.stop(0.15); this.loops.delete(k); }
    for (const n of near) if (!this.loops.has(n.d)) this.loops.set(n.d, { key: n.key, room: n.R.id, h: this.play(n.key, { loop: true, pos: this.spot(n.R, n.d), vol: n.vol * SOUND.loop, fade: 0.25, sync: n.sync }) });
  }
  // everything that hums and runs falls silent, all at once: the moment before something happens (creatures/frights.js)
  still(sec) { if (!this.ctx) return; this.stillTo = this.ctx.currentTime + sec; for (const h of this.bed.values()) if (h) { h.fade(0, 0.14); h.vol = 0; } if (!this.muted) { this.muted = []; for (const v of this.loops.values()) if (v.h) { this.muted.push([v, v.h.vol]); v.h.fade(0, 0.14); } } }
  // what a floor sounds like when nothing happens, and the echo of the room he is in
  room(H) {
    const still = this.ctx.currentTime < (this.stillTo ?? 0); if (!still && this.muted) { for (const [v, q] of this.muted) v.h?.fade?.(q, 2); this.muted = null; }
    const c = H.cell, R = c?.room, zero = H.area?.[0] === 'z', area = H.riding ? 'lift' : zero ? 'f0' : (H.area ?? this.was ?? 'f1'); this.was = area; const bed = { ...(SOUND.beds[area] ?? SOUND.beds.f1), ...(SOUND.rooms[R?.id] ?? {}) }; if (this.grim > 0 && area !== 'out') bed.dread = SOUND.dread[Math.min(this.grim, SOUND.dread.length - 1)]; /* the deeper into the story, the more the building hums under it all */
    for (const [k, h] of this.bed) if (!bed[k]) { h?.stop(2.5); this.bed.delete(k); } for (const [k, v] of Object.entries(bed)) { if (!v) continue; const h = this.bed.get(k); if (!h) this.bed.set(k, this.play(k, { loop: true, vol: v, fade: 2.5, echo: 0 })); else if (h.vol !== v && !still) { h.vol = v; h.fade(v, 2.5); } }
    let e = 'room'; if (H.riding) e = 'elevator'; else if (R) { const m2 = R.cells.reduce((s, q) => s + (q.x1 - q.x0) * (q.z1 - q.z0), 0), hard = R.area === 'f8' || /bath|kitchen|laundry|wc|shower|toilet/.test(R.id); e = R.area === 'out' ? 'outdoor' : R.area === 'f11' ? 'lab' : R.kind !== 'room' || R.corridor ? 'corridor' : hard ? (m2 > 14 ? 'tile' : 'small') : m2 > 60 ? 'corridor' : 'room'; }
    if (e !== this.echo) { this.echo = e; const t = this.ctx.currentTime; for (const [k, r] of Object.entries(this.echoes)) { r.g.gain.setTargetAtTime(k === e ? SOUND.wet[k] : 0, t, 0.25); clearTimeout(r.off); if (k === e) { if (!r.on) this.echoIn.connect(r.cv); r.on = true; } else if (r.on) r.off = setTimeout(() => { this.echoIn.disconnect(r.cv); r.on = false; }, 1500); } }
    return area;
  }
  // a broken lamp of the room he is in tries to catch (world/light.js)
  lamp(H) { const l = H.cell?.room.light, s = l?.sick; if (!s?.struck) return; s.struck = false; const e = this.ear; let b = null, m = 11; for (const q of l.src) { if (q.g !== 2) continue; const d = Math.hypot(q.x - e.x, q.z - e.z); if (d < m) { m = d; b = q; } } if (b) this.play('lamp_strike', { pos: new THREE.Vector3(b.x, b.y, b.z), vol: 0.16, rand: 0.12, ref: 1.6 }); }
  // life far off: always something a hotel does, and always from a real room or lift that he is not in
  far(H, area) {
    const calm = SOUND.life[area]; if (!calm) return; const L = Math.random() < SOUND.grimOften[Math.min(this.grim ?? 0, SOUND.grimOften.length - 1)] ? SOUND.grim : calm, k = L[Math.floor(Math.random() * L.length)], e = this.ear; let p = null; if (k === 'lift') { const l = Object.values(H.lifts)[Math.floor(Math.random() * 2)]; p = new THREE.Vector3(l.x, e.y - 6.5, l.z); this.play('eleStop', { pos: p, vol: 0.5, lp: 900 }); return; }
    const all = []; for (const b of H.built.values()) for (const R of b.A.rooms) { if (R.kind !== 'room' || R === H.cell?.room) continue; const c = R.cells[0], x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2, y = (c.y ?? b.g.position.y) + 1, d = Math.hypot(x - e.x, z - e.z); if (d > 7 && d < 28 && Math.abs(y - e.y) < 8) all.push([x, y, z]); }
    if (!all.length) return; p = new THREE.Vector3(...all[Math.floor(Math.random() * all.length)]); this.play(k, { pos: p, vol: SOUND.farVol, rand: 0.05, ref: 4 });
  }
  lift(l) {
    const was = this.lifts.get(l.id); if (was?.s === l.state && was.w === l.want) return; const pos = (v) => v.set(l.x, l.y + 1.6, l.z), o = { pos, ref: 2.4 }, n = { s: l.state, w: l.want, h: was?.h }; this.lifts.set(l.id, n); if (!was || !this.ctx) return;
    if (l.state === 'closing' && was.s !== 'closing') { this.play('lift_button', { ...o, vol: 0.45 }); if (l.open > 0) this.play(DOORS[l.id] ?? 'lift_doors_close', { ...o, vol: 0.34 }); } if (l.state === 'ride' && was.s !== 'ride') { this.play('eleStart', { ...o, vol: 0.5 }); n.h = this.play(RIDE[l.id] ?? 'elevatorMotor', { ...o, vol: 0.34, loop: true, fade: 0.8 }); }
    if (l.state === 'settle' && was.s !== 'settle') { n.h?.stop(0.5); n.h = null; this.play('eleStop', { ...o, vol: 0.5 }); } if (l.state === 'idle') { n.h?.stop(0.2); n.h = null; if (l.want && was.s === 'settle') this.play('eleDing', { ...o, vol: 0.35 }); if (l.want && !(was.s === 'idle' && was.w)) this.play(DOORS[l.id] ?? 'eleDoor', { ...o, vol: 0.32, delay: 0.25 }); }
  }
  update(dt, camera) {
    if (!this.ctx) return; const H = this.G?.hotel, c = this.ctx.listener, t = this.ctx.currentTime; camera.getWorldPosition(this.ear); camera.getWorldQuaternion(_q); _f.set(0, 0, -1).applyQuaternion(_q); _u.set(0, 1, 0).applyQuaternion(_q); const set = (k, v) => { if (!c.positionX) { /* Firefox knows only the older way: all of it in one call, below */ (this.old ??= {})[k] = v.clone(); return; } c[k + 'X'].setTargetAtTime(v.x, t, 0.015); c[k + 'Y'].setTargetAtTime(v.y, t, 0.015); c[k + 'Z'].setTargetAtTime(v.z, t, 0.015); }; this.front.copy(_f); this.deep = { f9: 1, f10: 1, f11: 2, f0: 2 }[H?.area?.[0] === 'z' ? 'f0' : H?.area] ?? 0; set('position', _b.copy(this.ear).sub(this.base)); set('forward', _f); set('up', _u); if (this.old) { const { position: p, forward: f, up: u } = this.old; c.setPosition(p.x, p.y, p.z); c.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
    for (const v of this.voices) if (v.pan && !v.done && (v.age += dt) > (v.o.pos instanceof THREE.Vector3 ? 0.15 : 0.04)) { v.age = 0; v.move(); }
    if (!H) return; for (const l of Object.values(H.lifts)) this.lift(l); this.lamp(H); this.t += dt; if (this.t > (this.due ?? 0)) { this.due = this.t + 0.3; this.tend(H); this.area = this.room(H); } if (this.t > this.next) { this.next = this.t + SOUND.far[0] + Math.random() * (SOUND.far[1] - SOUND.far[0]); this.far(H, this.area); }
  }
  // another world, or the title page
  // recorded sounds have come: what is running starts again with them
  again() { const own = this.speech.sounds; for (const [k, h] of this.bed) if (own[k]) { h?.stop(0.8); this.bed.delete(k); } for (const v of this.loops.values()) v.h?.stop(0.4); this.loops.clear(); this.due = 0; }
  stopAll() { for (const v of [...this.voices]) v.stop(0.1); this.loops.clear(); this.bed.clear(); this.lifts.clear(); this.echo = null; }
}
