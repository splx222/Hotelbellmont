// Game core: owns every system, the main loop, the state that is saved, and starting, pausing, saving and loading.
import * as THREE from 'three';
import { Renderer } from './engine/renderer.js';
import { Pace } from './engine/pace.js';
import { Vista } from './world/vista.js';
import { build as shoreRound, carried, LIFT } from './world/yard.js';
import { Input } from './engine/input.js';
import { Player } from './engine/player.js';
import { AudioEngine } from './audio/engine.js';
import { Collision } from './world/collision.js';
import { Saves } from './systems/saves.js';
import { settings } from './systems/settings.js';
import { SCENES, FIRST } from './story/scenes.js';
import { AT } from './story/script.js';
import { UI } from './ui/ui.js';
import { Door } from './interaction/doors.js';
import { Daniel } from './systems/daniel.js';
import { ringOf } from './data/progress.js';
import { HANDS } from './data/tuning.js';
import { beam } from './world/materials.js';
import { Arms } from './arms/arms.js';
import { Dust } from './world/dust.js';

export class Game {
  constructor(query) {
    this.query = query; this.debug = query.has('debug'); this.free = query.has('free'); /* ?free: nothing is locked, for looking round */
    this.started = false; this.paused = false; this.time = 0; this.fear = 0; this.allowUnload = false;
    this.scene = new THREE.Scene(); this.root = null;
    this.renderer = new Renderer(document.getElementById('view')); { const V = new Vista(); V.round(shoreRound()); this.renderer.outside(V); }
    this.audio = new AudioEngine((settings.volume / 100)); for (const k of ['voices', 'effects']) this.audio.setLevel(k, settings[k] / 100);
    this.input = new Input(document.getElementById('view')); this.input.own = settings.keys; this.setSens(settings.sens);
    this.arms = this.renderer.arms = new Arms(this); this.world = new Collision(); this.audio.use(this); Door.heard = (d, what) => this.audio.door(d, what);
    this.player = new Player(this); this.scene.add(this.player.camera); this.dust = new Dust(this); this.scene.add(this.dust.group);
    this.saves = new Saves();
    this.ui = new UI(this);
    this.renderer.onResize = (a) => { this.player.camera.aspect = a; this.player.camera.updateProjectionMatrix(); }; this.renderer.onResize(this.renderer.aspect);
    this.input.onLockChange = (locked) => { if (!locked && this.started && !this.paused) this.pause(); else this.ui.refresh(); };
    // ?scene=3.4 opens that scene; one that isn't built yet falls back to the first, and says so
    const want = query.get('scene'); this.nostory = query.has('nostory'); /* the hotel without its script */ this.firstScene = want && Object.hasOwn(SCENES, want) ? want : FIRST;
    if (want && want !== this.firstScene) this.ui.notice(`Сцены «${want}» пока нет. Открыта «${SCENES[FIRST].title}».`, 0);
    this.renderer.setBright(settings.bright / 100); if (+settings.lines !== this.renderer.lines) this.renderer.setLines(+settings.lines);
    this.pace = new Pace(this.renderer); this.newState(); this.enter(this.firstScene);
    this.timer = new THREE.Timer(); this.fps = 0; this._n = 0; this._acc = 0;
    this.renderer.gl.setAnimationLoop((t) => this.loop(t));
  }

  // ---------------- scenes and state ----------------
  // from black, somewhere else
  open(id, dark = 1) { this.enter(id); this.dark = dark; if (this.renderer) this.renderer.shade = Math.min(1, dark); this.autosave(); }
  newState() { const s = Number(this.query.get('seed')); this.state = { scene: null, seed: this.query.has('seed') && Number.isFinite(s) ? s : 1 + Math.floor(Math.random() * 1e6), playtime: 0 }; }
  // a scene puts its whole world here; the one before is thrown away
  stage(root) {
    this.audio?.stopAll?.(); if (this.hotel) { this.hotel.dispose(); this.hotel = null; this.scene.background = null; }
    if (this.root) { this.scene.remove(this.root); this.root.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material && !o.material.userData.shared) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
    this.root = root; this.scene.add(root);
  }
  stageHotel(H) { this.stage(H.root); this.hotel = H; for (const l of Object.values(H.lifts)) this.world.use('lift ' + l.id, l.S); }
  // Daniel comes first: rooms that are put up ask him what lies in them
  enter(id, saved) {
    this.me?.director?.dispose(); this.me?.story?.dispose(); this.film?.dispose?.(); this.film = null; this.ui?.clear?.(); this.world.clear(); this.state.scene = id; this.me = new Daniel(this); this.me.faint.clear(); this.me.upTo(saved?.me ? 0 : ringOf(id, saved)); if (saved?.me) this.me.restore(saved.me); else if (/^7\.(1a|2|3)$/.test(id)) this.me.facts.add('zero'); /* the lobby is as at the beginning (7.2): known before it is put up */ this.player.lookLocked = false; this.player.headTilt = 0; const S = this.me.story; S.lab = !!SCENES[id].lab || !SCENES[id].hotel; const own = !saved && !this.nostory && !this.me.free && AT[id]; SCENES[id].setup(this, saved, own || null); if (S.on && !saved?.me?.story) S.from(saved ? this.hotel.locate()?.area ?? 'f1' : id); this.me.arrange(!!saved?.me); if (S.on) S.settle(!!saved?.me?.story); this.held = null; this.aimed = null;
    this.onFootstep = (s, run) => { this.me.noise.step(s, run); this.me.director.step(s, run); this.dust?.step(s, run); };
  }

  // ---------------- the end (7.3) ----------------
  finale() {
    if (this.over) return; this.over = { t: 0, step: -1 }; try { localStorage.setItem('bellmont.stayed', '1'); } catch (e) {}
  }
  // the screen gets dark, the hotel says goodbye, and three knocks come from inside a lift
  ending(dt) {
    const o = this.over; o.t += dt; const at = [0.4, 3.6, 15, 18.6, 23], next = o.step + 1; if (next >= at.length || o.t < at[next]) return; o.step = next;
    if (next === 0) this.ui.last?.(0); if (next === 1) { this.audio.stopAll?.(); this.ui.last?.(1); } if (next === 2) this.ui.last?.(2); if (next === 3) this.audio.play?.('three_knocks_lift', { vol: 1.1, echo: 0.02, lp: 9000 }); if (next === 4 && typeof location !== 'undefined') { this.allowUnload = true; location.href = location.pathname; }
  }

  // ---------------- start, pause ----------------
  // Must run inside a click: Chrome gives the mouse lock and fullscreen only then, so they are asked for before anything slow.
  play() {
    this.grab();
    this.audio.start().catch((e) => console.warn('sound did not start', e));
    this.started = true; this.paused = false; this.ui.show(null);
  }
  grab() { this.input.lock(); if (settings.fullscreen) this.input.enterFullscreen(); else if (document.fullscreenElement) document.exitFullscreen(); }
  begin() { this.newState(); this.enter(this.query.has('scene') || this.nostory || this.free ? this.firstScene : '0.0'); this.play(); } // a new game opens with its pictures
  pause() { if (this.ui.folder.typing) this.ui.folder.closeTip(); this.paused = true; this.audio.pause(true); this.input.unlock(); this.ui.show('pause'); }
  resume() { this.paused = false; this.audio.pause(false); this.grab(); this.ui.show(null); }
  setSens(percent) { this.input.sens = 0.0022 * percent / 100; }

  // ---------------- saves ----------------
  save(slot) { const P = this.player, seat = P.seat, yaw = P.yaw; const p = P.snapshot(); if (seat) { p.yaw = yaw; p.pitch = 0; } const q = this.me?.hands?.chute?.land; if (q) Object.assign(p, q); return this.saves.write(slot, { ...this.state, where: this.hotel?.cell?.room.name, player: p, ...(this.hotel && { world: this.hotel.snapshot(), me: this.me.snapshot() }) }); }
  // by itself (C11): its own slot, beside the three he chooses
  autosave() { if (!this.saves || !this.hotel || this.film || this.hotel.riding || this.me?.hands.chute || this.me?.swoon || this.query?.has('nosave')) return false; return this.save(0); }
  load(slot) {
    const s = this.saves.read(slot); if (s.state !== 'ok' || !Object.hasOwn(SCENES, s.data.scene)) return false;
    const { scene, seed, playtime, player } = s.data;
    this.state = { scene, seed, playtime }; this.enter(scene, s.data); if (!this.hotel) this.player.restore(player); this.play(); return true;
  }

  // ---------------- main loop ----------------
  // one moment of play; the bot of the tests calls this too
  step(dt) {
    if (this.film) return this.show(dt); if (this.dark > 0) { this.dark -= dt / 1.8; if (this.renderer) this.renderer.shade = Math.max(0, this.dark); } this.time += dt; this.state.playtime += dt; const H = this.hotel, I = this.input, me = this.me, U = this.ui; if (H) H.update(dt); if (this.over) this.ending(dt); this.player.lookLocked = !!U.busy || !!this.over; this.player.update(dt); if (!H) return;
    me.update(dt); if (U.busy) { this.aimed = null; U.hint?.(null); U.tick?.(dt); return; }
    this.aimed = me.aim(H.aim()); U.hint?.(this.aimed); this.use(dt);
    const away = me.hands.chute || me.swoon; /* in a shaft, or not himself */ if (!away && (I.pressed('Tab') || I.pressed('KeyM'))) { if (me.hands.moves.load) return me.hands.moves.down(); /* first his hands have to be free */ U.folder?.show('map'); return; }
    if (I.pressed('KeyF')) { me.body.toggle(); me.noise.make(me.noise.R.lamp); } if (!me.hands.moves.load && !away) { if (I.pressed('KeyR')) me.body.battery(); if (I.pressed('KeyQ')) me.hands.toss(); } const w = I.wheel?.() ?? 0; if (w) me.body.turn(w > 0 ? 1 : -1);
    if (this.debug) for (const [k, d] of [['BracketLeft', -1], ['BracketRight', 1], ['Backslash', 0]]) if (I.pressed(k)) { const X = me.director, L = X.list; this.pick = ((this.pick ?? 0) + d + L.length) % L.length; if (!d) X.start(L[this.pick].id); U.debug?.(); if (!d && U.busy) return; }
    if (this.debug && I.pressed('KeyH')) me.body.hurt(1); if (this.debug && I.pressed('KeyJ')) { const r = Math.min(8, (this.ring = Math.max(this.ring ?? 0, 1) + 1)); me.upTo(r); me.refresh(); me.think(); U.notice(`Всё для кольца ${r}.`); }
    if (this.debug && this.input.pressed('KeyO')) this.ui.notice(H.toggleAll() ? 'Все двери открыты.' : 'Двери снова заперты.');
  }
  // the drive and the pictures before it (story/ride.js, story/montage.js) take the hotel's place until they are over
  show(dt) {
    const F = this.film, U = this.ui; this.time += dt; this.state.playtime += dt; this.player.lookLocked = !F.seat && F.kind !== 'ride'; F.step(dt); if (F.kind === 'ride') { this.player.update(dt); F.late(dt); } if (this.hotel && !F.own && F.kind === 'ride') this.hotel.update(dt); if (F.kind === 'ride') this.me.story.update(dt); U.hint?.(null);
    if (this.input.pressed('Space') && F.may) { F.skip(); } if (F.done) F.next();
  }
  // E: a short press acts at once, or, where holding means something else, when it is let go
  use(dt) {
    const I = this.input, a = this.aimed, near = (q) => { if (!(q.t > 0.05) || q.t > 3) return; const P = this.player; this.touched = P.forward.multiplyScalar(q.t).add(P.camera.position); P.reach(this.touched); }, go = (q, f) => { near(q); if (!this.arms?.touch.go(q, f)) f(); }; /* he leans a little to what he takes hold of */ if (this.held) { const h = this.held; if (I.down('KeyE')) { h.t += dt; if (h.t > HANDS.hold) { this.held = null; go(h.a, h.a.hold.act); } } else { this.held = null; if (h.a.act) go(h.a, h.a.act); } return; }
    if (!a || !I.pressed('KeyE')) return; if (a.hold && I.held && I.down('KeyE')) this.held = { a, t: 0 }; else if (a.act) go(a, a.act);
  }
  // the lamp of the flashlight: a small bulb needs a moment to glow and to go out, and the head is turned from one mode to the next
  shine(L, dt) { const g = beam.value, on = !!L?.power, was = g.z > 0; if (!on && !was) return g.set(0, 0, 0); if (on) { const k = was ? 1 - Math.exp(-dt * 16) : 1; g.x += (L.cos - g.x) * k; g.y += (L.reach - g.y) * k; } g.z += ((on ? L.power : 0) - g.z) * (1 - Math.exp(-dt * (on ? 28 : 34))); if (!on && g.z < 0.02) g.set(0, 0, 0); const P = this.player, s = P.sway.x; if (!this.film && this.hotel?.open) { /* the rock out of doors is lit by it, too (world/yard.js) */ const e = P.eyePos; carried.hk.value = Math.min(1.2, g.z * 0.6); for (const v of carried.hp.value) v.set(e.x, e.y + LIFT, e.z); carried.hd.value.copy(P.forward); } (this.renderer.swing ??= { x: 0, y: 0 }).x = Math.sin(Math.PI * (P.phase - 0.12)) * s * 0.55; this.renderer.swing.y = Math.cos(2 * Math.PI * (P.phase - 0.1)) * s * 0.3 + Math.sin(P.air - 0.6) * 0.0016; }
  loop(t) {
    if (!this.pace.due(t)) return; this.timer.update(t); const real = Math.max(0, this.timer.getDelta()) /* the first picture can carry a time before the clock was started */, dt = Math.min(real, 0.05);
    this.pace.tick(real, this.started && !this.paused && this.input.locked && !document.hidden); this._acc += real; this._n++; if (this._acc >= 0.5) { this.fps = this._n / this._acc; this._acc = this._n = 0; if (this.debug) this.ui.debug(); }
    if (this.input.pressed('Backquote')) { this.debug = !this.debug; this.ui.debug(); }
    if (this.started && !this.paused && this.input.locked) { this.step(dt); try { this.audio.update(dt, this.player.camera); } catch (e) { if (!this.deaf) console.error(this.deaf = e); } /* a fault in the sound must never take the picture with it */ } else this.input.take(); if (this.hotel && !this.paused) { this.arms.update(this.started ? dt : 0); this.dust?.update(dt); }
    this.ui.hud.update(dt); if (!this.arms.primed && this.hotel) this.arms.prime(this.renderer, this.player.camera); this.input.endFrame(dt); const F = this.film; if (this.hotel && !F?.own) this.hotel.look(this.player.camera, dt);
    const b = this.hotel ? this.me.body : null, L = b?.beam; this.shine(L, dt); this.renderer.postMat.uniforms.grey.value = b?.grey ?? 0; this.renderer.swim = this.film || this.over ? 0 : b?.haze ?? 0;
    this.renderer.time = this.time; this.renderer.dt = dt; this.renderer.hotel = F?.own ? null : this.hotel; if (F?.draw(this.renderer, this.time)) return; this.renderer.render(this.scene, this.player.camera, this.ui.look?.mesh?.isMesh || this.ui.look?.gone ? (r) => this.ui.look.over(r, r.aspect) : null);
  }
}
