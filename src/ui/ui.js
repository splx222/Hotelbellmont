// Title, pause, save slots, short notices and the debug line. The page itself is in index.html.
import { settings, set } from '../systems/settings.js';
import { SCENES } from '../story/scenes.js';
import { nameOf } from '../data/items.js';
import { Folder } from './folder.js';
import { Look } from './look.js';
import { Hud } from './hud.js';
import { tell, plans } from './debug.js';

const $ = (id) => document.getElementById(id), show = (e, from, to, ms) => e.animate?.([{ opacity: from }, { opacity: to }], { duration: ms, easing: 'ease-out' });
const two = (n) => String(n).padStart(2, '0');
const date = (ms) => { const d = new Date(ms); return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`; };
const span = (s) => { const m = Math.floor(s / 60); return m < 1 ? 'меньше минуты' : `${Math.floor(m / 60)} ч ${two(m % 60)} мин`; };

const KEYS = [['KeyW', 'Вперёд'], ['KeyS', 'Назад'], ['KeyA', 'Влево'], ['KeyD', 'Вправо'], ['ShiftLeft', 'Бежать'], ['KeyC', 'Присесть и встать'], ['KeyE', 'Взять, открыть'], ['KeyF', 'Фонарь'], ['KeyR', 'Сменить батарейки'], ['KeyQ', 'Бросить болт'], ['KeyM', 'Схема и сумка']];
// the guide before a new game: a key and a word. Keys he has changed are shown as he has them
const GUIDE = [['mouse', 'Смотреть'], ['KeyW KeyA KeyS KeyD', 'Идти'], ['ShiftLeft', 'Бежать'], ['KeyC', 'Присесть'], ['KeyE', 'Взять, открыть'], ['KeyF', 'Фонарь'], ['Tab', 'Схема'], ['KeyQ', 'Бросить'], ['Escape', 'Пауза']];
const MOUSE = '<svg viewBox="0 0 15 22" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1" y="1" width="13" height="20" rx="6.5"/><path d="M7.5 5 V9"/></svg>';
const NAMES = { Escape: 'Esc', ShiftLeft: 'Левый Shift', ShiftRight: 'Правый Shift', ControlLeft: 'Левый Ctrl', ControlRight: 'Правый Ctrl', AltLeft: 'Левый Alt', AltRight: 'Правый Alt', Space: 'Пробел', Enter: 'Enter', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', CapsLock: 'Caps Lock', Backspace: 'Backspace' };
const keyName = (c) => NAMES[c] ?? c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
export class UI {
  constructor(G) {
    this.G = G; this.open = 'title'; this.folder = new Folder(this); this.look = new Look(this); this.hud = new Hud(G);
    const on = (id, f) => $(id).addEventListener('click', (e) => { G.audio?.tap?.(id === 'btnGo' ? 'ui_stamp' : 'ui_key'); f(e); });
    on('btnStart', () => { if (G.query.has('scene') || G.nostory || G.free) G.begin(); else this.guide(); }); on('btnGo', () => G.begin());
    on('btnContinue', () => { const s = G.saves.latest(); if (!s || !G.load(s.slot)) this.show('title'); });
    on('btnTitleLoad', () => this.slots('load', 'title'));
    on('btnResume', () => G.resume());
    on('btnSave', () => this.slots('save', 'pause'));
    on('btnLoad', () => this.slots('load', 'pause'));
    on('btnTitleSettings', () => this.settings('title')); on('btnSettings', () => this.settings('pause')); on('btnSettingsBack', () => this.leave()); for (const b of document.querySelectorAll('[data-tab]')) b.addEventListener('click', () => { G.audio?.tap?.('ui_key'); this.tab(b.dataset.tab); });
    on('btnKeysPlain', () => { set('keys', (G.input.own = {})); this.waits = null; this.keyList(); });
    addEventListener('keydown', (e) => { if (!this.waits || this.open !== 'settings') return; e.preventDefault(); e.stopImmediatePropagation(); if (e.code !== 'Escape' && e.code !== 'Tab') { const own = { ...G.input.own }, k = this.waits, now = (c) => own[c] ?? c, was = now(k), other = KEYS.find(([c]) => c !== k && now(c) === e.code); own[k] = e.code; if (other) own[other[0]] = was; for (const c in own) if (own[c] === c) delete own[c]; set('keys', (G.input.own = own)); } this.waits = null; this.keyList(); }, true);
    this.sure($('btnQuit'), 'Выйти без сохранения?', () => { G.allowUnload = true; location.reload(); });
    on('btnBack', () => this.show(this.from));
    on('relock', () => G.grab());
    for (const el of document.querySelectorAll('[data-set]')) {
      const k = el.dataset.set, box = el.type === 'checkbox', out = el.parentElement.querySelector('output');
      const paint = () => { if (box) el.checked = settings[k]; else { el.value = settings[k]; if (out) out.textContent = settings[k]; el.style.setProperty('--p', `${((settings[k] - el.min) / (el.max - el.min)) * 100}%`); } };
      el.addEventListener('input', () => { set(k, box ? el.checked : +el.value); this.paint.forEach((f) => f()); if (k === 'sens') G.setSens(settings.sens); if (k === 'volume') G.audio.setVolume((settings.volume / 100)); if (k === 'voices' || k === 'effects') G.audio.setLevel(k, settings[k] / 100); if (k === 'bright') G.renderer.setBright(settings.bright / 100); if (k === 'fullscreen') { if (settings.fullscreen) G.input.enterFullscreen(); else if (document.fullscreenElement) document.exitFullscreen(); } if (k === 'subs' && !settings.subs) $('subs').hidden = true; if (k === 'calm') this.still(); });
      // let go of a slider and hear what it does
      if (['volume', 'effects', 'voices'].includes(k)) el.addEventListener('change', () => (k === 'voices' ? G.audio.tap('0.3-01', 1, true) : G.audio.tap('latch', 0.6)));
      (this.paint ||= []).push(paint); paint();
    }
    this.still(); for (const p of document.querySelectorAll('[data-pick]')) { const k = p.dataset.pick, B = [...p.querySelectorAll('button')], paint = () => B.forEach((b) => b.classList.toggle('on', b.dataset.v === settings[k])); for (const b of B) b.addEventListener('click', () => { set(k, b.dataset.v); G.renderer.setLines(+settings.lines); G.pace.again(); paint(); }); paint(); }
    // three numbers as dark as the darkest corners of the game, through the same curve as the picture itself (engine/renderer.js)
    const test = $('brightTest')?.getContext('2d'), shown = () => { const v = (c) => { const q = Math.pow(c, 100 / settings.bright), s = Math.round(255 * (q > 0.0031308 ? 1.055 * Math.pow(q, 0.41666) - 0.055 : q * 12.92)); return `rgb(${s},${s},${s})`; }; test.fillStyle = v(0.0016); test.fillRect(0, 0, 480, 96); test.font = '700 74px Georgia, serif'; test.textAlign = 'center'; test.textBaseline = 'middle'; [['7', 0.0023], ['1', 0.0056], ['3', 0.03]].forEach(([t, c], i) => { test.fillStyle = v(c); test.fillText(t, 100 + i * 140, 52); }); }; if (test) { this.paint.push(shown); shown(); }
    // Esc: pause, back from the slots, or on with the game. (With a plain mouse lock Chrome takes Esc itself and the lock ends instead.)
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'Escape' || e.repeat) return;
      if (this.open === 'slots') this.show(this.from); else if (this.open === 'settings') this.leave(); else if (this.open === 'guide') this.show('title'); else if (this.open === 'pause') G.resume(); else if (!this.open && this.busy && !this.fading) this.closeTop(); else if (!this.open && G.started && G.input.locked) G.pause();
    });
    this.show('title');
  }
  // the guide: the keys, a word each. A click, or any of the usual keys, and the game begins
  key(c) { return keyName(this.G.input.own[c] ?? c); }
  guide() { const L = $('guideList'), own = this.G.input.own; L.textContent = ''; for (const [c, t] of GUIDE) { const s = document.createElement('span'), w = document.createElement('div'); for (const q of c.split(' ')) { const k = document.createElement('kbd'); if (q === 'mouse') k.innerHTML = MOUSE; else k.textContent = keyName(own[q] ?? q).replace(/^(Левый|Правый) /, ''); s.append(k); } w.textContent = t; L.append(s, w); } this.show('guide'); $('btnGo').focus({ preventScroll: true }); }
  // settings: the same page from the menu and from the pause, in three parts
  settings(from) { this.back = from; this.tab(this.part ?? 'setSound'); this.show('settings'); }
  tab(id) { this.part = id; this.waits = null; for (const b of document.querySelectorAll('[data-tab]')) { b.classList.toggle('on', b.dataset.tab === id); $(b.dataset.tab).hidden = b.dataset.tab !== id; } if (id === 'setKeys') this.keyList(); this.paint.forEach((f) => f()); }
  leave() { this.waits = null; this.show(this.back); }
  // «Меньше вспышек»: nothing in the menus and meters moves by itself either
  still() { document.documentElement.classList.toggle('still', !!settings.calm); }
  // the last picture: black, the words, black again (7.3). step: 0 dark, 1 words, 2 black
  last(step) { const L = $('last'); L.hidden = false; void L.offsetWidth; L.className = step === 1 ? 'on text' : 'on'; }
  // which sheet is open: 'title' | 'guide' | 'pause' | 'settings' | 'slots' | null
  // choosing keys (C11): click a line, press a key. One that is taken changes places with the old one
  keyList() { const L = $('keyList'), own = this.G.input.own; L.textContent = ''; for (const [c, t] of KEYS) { const l = document.createElement('div'), s = document.createElement('span'), b = document.createElement('button'); l.className = 'set'; b.title = t; s.textContent = t; b.type = 'button'; b.dataset.key = c; b.textContent = this.waits === c ? '…' : keyName(own[c] ?? c); b.className = this.waits === c ? 'wait' : ''; b.addEventListener('click', () => { this.waits = this.waits === c ? null : c; b.blur(); this.keyList(); }); l.append(s, b); L.append(l); } }
  show(name) {
    this.open = name;
    for (const id of ['title', 'guide', 'pause', 'slots', 'settings']) $(id).hidden = id !== name;
    // black behind the menus; over a game that waits the right side stays open, so that brightness and the rest can be seen at once
    const B = $('back'), over = this.G.started; B.className = name && over ? 'side' : B.className; B.hidden = !name; if (name && !over) B.className = '';
    if (name === 'title') { let gone = false; try { gone = !!localStorage.getItem('bellmont.stayed'); } catch (e) {} $('hang').classList.toggle('gone', gone); /* once he has stayed, the key 713 is gone (7.3) */ const l = this.G.saves?.list() || []; $('btnContinue').disabled = !l.some((s) => s.state === 'ok'); $('btnTitleLoad').disabled = l.every((s) => s.state === 'empty'); }
    this.refresh();
  }
  // something of his own is held up: the game goes on, but he stands and his eyes are on it
  get busy() { return !!(this.folder?.open || this.look?.open); }
  get blocking() { return !!this.open || this.busy; }
  closeTop() { if (this.look.open) this.look.close(); else if (this.folder.typing) this.folder.closeTip(); else if (this.folder.open) this.folder.close(); if (this.folder.open && !this.look.open) this.folder.draw(); }
  // back to an empty view: another world is about to start
  clear() { while (this.look.open) this.look.close(); if (this.folder.open) this.folder.close(); this.shade(null, true); this.ring(0); this.hint(null); }
  tick(dt) {
    const G = this.G, I = G.input, F = this.folder, L = this.look; L.leave(dt); const T = G.hotel?.cell?.room.things?.level, lit = G.me?.body.beam.power ? 1 : ({ dark: 0.42, lamps: 0.75, night: 0.5, deep: 0.62, zero: 0.7 }[T] ?? 1); for (const id of ['reader', 'photoBox']) $(id).style.setProperty('--lit', lit);
    if (L.open) { L.update(dt); if (L.doc && L.sides.length > 1 && I.pressed('KeyR')) L.turn(); if (L.loose && I.pressed('KeyQ')) return L.toss(); if (I.pressed('KeyE') || I.pressed('Tab') || I.pressed('KeyM')) this.closeTop(); return; }
    if (F.open) { F.update(dt, lit); if (F.typing) return; if (I.pressed('Tab') || I.pressed('KeyM')) return F.close(); if (I.pressed('KeyF')) G.me.body.toggle(); for (const [k, p] of [['Digit1', 'map'], ['Digit2', 'notes'], ['Digit3', 'papers']]) if (I.pressed(k)) F.page(p); if (F.open === 'map') { const S = ['cover', ...G.me.map.sheets().map((f) => f.area)], i = S.indexOf(F.area), d = +(I.pressed('KeyD') || I.pressed('ArrowRight')) - +(I.pressed('KeyA') || I.pressed('ArrowLeft')); if (d && S[i + d]) F.turn(S[i + d]); } }
  }
  reader(doc) { this.look.read(doc); }
  handle(name, g, back) { this.look.thing(name, g, back); }
  examine(id, from) { this.look.hold(id, from); if (!this.look.item) this.G.me.say(nameOf(id)); }
  photo(p) { this.look.photo(p); }
  // black for a moment, and something happens in it
  // what he looks through: a keyhole, the crack of a wardrobe. It closes in; taken away it is gone at once (now) or lets go slowly
  shade(kind, now = false) { const e = $('shade'); clearTimeout(this._st); if (kind) { e.className = kind; return; } if (now || !e.className) { e.className = ''; return; } e.classList.add('off'); this._st = setTimeout(() => { e.className = ''; }, 420); }
  ring(k, label) { const r = $('ring'); r.style.display = k > 0 ? 'block' : 'none'; r.style.opacity = k > 0 ? 1 : 0; if (k > 0) { r.style.setProperty('--k', `${Math.round(k * 360)}deg`); if (label != null) this.word(label); } else this.word(null); }
  // what holding the key does is said the first few times, and then he knows
  known(h) { const T = (this.taught ??= {}); if (this._held !== h) { this._held = h; if (h) T[h] = (T[h] ?? 0) + 1; } return !h || T[h] > 4; }
  word(t, h) { if (this.known(t ? h : null)) h = null; const s = t ? t + (h ? `\nдержать: ${h}` : '') : ''; const was = this._word; if (s === was) return; this._word = s; const w = $('word'); if (!s && was) { const g = w.cloneNode(true); g.removeAttribute('id'); g.className = 'ghostword'; w.after(g); const a = show(g, 1, 0, 130); if (a) a.onfinish = a.oncancel = () => g.remove(); else g.remove(); } w.textContent = s; if (s && !was) show(w, 0, 1, 110); }
  refresh() { $('relock').hidden = !(this.G.started && !this.G.paused && !this.open && !this.G.input.locked); }

  // a button that has to be pressed twice; the second press must come within 4 s
  sure(btn, question, fn) {
    const label = btn.textContent; let timer = 0;
    btn.addEventListener('click', () => { if (timer) { clearTimeout(timer); timer = 0; btn.textContent = label; fn(); return; } btn.textContent = question; timer = setTimeout(() => { timer = 0; btn.textContent = label; }, 4000); });
  }
  slots(mode, from) {
    this.from = from; this.show('slots'); $('slotsTitle').textContent = mode === 'save' ? 'Сохранить' : 'Загрузить';
    const list = $('slotList'); list.textContent = '';
    for (const s of this.G.saves.list()) {
      if (!s.slot && mode === 'save') continue; const b = document.createElement('button'); b.className = 'btn slot'; b.dataset.slot = s.slot;
      const known = s.state === 'ok' && Object.hasOwn(SCENES, s.data.scene);
      b.textContent = `${s.slot ? s.slot + '.' : 'Само:'} ` + (s.state === 'empty' ? 'Пусто' : s.state === 'newer' ? 'Сохранено более новой версией игры' : s.state === 'damaged' ? 'Не читается' : `${known ? s.data.where ?? SCENES[s.data.scene].title : 'Сцена ' + s.data.scene} · ${span(s.data.playtime)} · ${date(s.data.savedAt)}`);
      if (mode === 'load') { b.disabled = !known; b.addEventListener('click', () => { if (!this.G.load(s.slot)) this.notice('Не удалось загрузить.'); }); }
      else {
        const save = () => { const ok = this.G.save(s.slot); this.notice(ok ? 'Сохранено.' : 'Не удалось сохранить: браузер не даёт места.'); if (ok) this.slots(mode, from); };
        if (s.state === 'empty') b.addEventListener('click', save); else this.sure(b, `${s.slot}. Заменить это сохранение?`, save);
      }
      list.append(b);
    }
  }
  // what is being said: the name and the words, as long as they last (story/story.js)
  say(who, text, via) { const s = $('subs'); s.hidden = !who || !settings.subs; if (!who) return; s.className = via === 'person' ? '' : 'far'; s.textContent = ''; const b = document.createElement('b'); b.textContent = who + (via === 'radio' ? ' (рация)' : ''); s.append(b, ' ' + text); }
  notice(text, sec = 2.5) { const n = $('notice'); n.textContent = text; n.hidden = false; clearTimeout(this._nt); if (sec) this._nt = setTimeout(() => { n.hidden = true; }, sec * 1000); }
  // a line in his own hand at the side of the picture
  jot(kind, text) { const n = $('jot'); clearTimeout(this._jt); n.className = kind; n.textContent = text; n.hidden = false; this._jt = setTimeout(() => { n.hidden = true; }, Math.max(5200, text.length * 90)); }
  hint(a) { const on = !!a; if (this._hint !== on) { this._hint = on; $('dot').classList.toggle('on', on); } $('dot').hidden = this.busy; if (!this.G.me?.work) this.word(a?.label && !this.busy ? a.label : null, a?.hold?.label !== a?.label ? a?.hold?.label : null); }
  debug() {
    const G = this.G, P = G.player, r = G.renderer, el = $('dbg'), cv = $('dbgmap'); el.hidden = cv.hidden = !G.debug; if (!G.debug) return; plans(cv, G);
    el.textContent = `${G.fps.toFixed(0)} FPS   ${r.rw}x${r.rh}   calls ${r.stats.calls}   tris ${r.stats.tris}\nscene ${G.state.scene}   seed ${G.state.seed}\npos ${P.pos.x.toFixed(2)} ${P.pos.y.toFixed(2)} ${P.pos.z.toFixed(2)}   yaw ${P.yaw.toFixed(2)}   pitch ${P.pitch.toFixed(2)}\n${P.speed.toFixed(2)} m/s   ${P.crouching ? 'crouch' : P.running ? 'run' : 'walk'}   eye ${P.eye.toFixed(2)}${G.hotel ? '\n' + G.hotel.where() + '\nO: все двери   H: рана   J: следующее кольцо' + tell(G) : ''}`;
  }
}
