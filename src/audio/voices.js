// The recorded voices (F4). tools/import-voices.mjs cuts the recordings into lines and packs them, one small script per voice, so they load the
// same way from a server and from a double-clicked page. A line without a recording is no error: it answers null, and the words stand below as long
// as reading them would take. The recordings are clean; what they come out of (radio, vent, tape …) is made here.
import { IRS, makeIR } from './recipes.js';
const web = typeof document !== 'undefined', base = () => (location.protocol === 'file:' ? 'public/assets/audio/' : 'assets/audio/');
const load = (src) => new Promise((ok) => { const s = document.createElement('script'); s.src = base() + src; s.onload = () => ok(true); s.onerror = () => ok(false); document.head.append(s); });
const bytes = (t) => { const s = atob(t), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
const curve = (k) => { const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * k) / Math.tanh(k); } return c; };

export class Voices {
  constructor(E) { this.E = E; this.index = {}; this.sounds = {}; this.packs = new Map(); this.bufs = new Map(); this.own = new Map(); }
  // which lines exist and how long each is; then the packs themselves, one after another, while the title page is open
  async open() {
    if (!web || this.opened) return this.opened; return (this.opened = (async () => {
      globalThis.HB_VOICE ??= {}; if (!(await load('voice/index.js'))) return; this.index = HB_VOICE.index ?? {}; this.sounds = HB_VOICE.sounds ?? {}; for (const p of new Set([...Object.values(this.sounds).map((q) => q[0]), ...Object.values(this.index).map((q) => q[0])])) await this.pack(p);
    })());
  }
  pack(p) { if (!this.packs.has(p)) this.packs.set(p, load(p + '.js').then(() => { this.dirty = true; })); return this.packs.get(p); }
  has(id) { return !!this.index[id]; }
  // seconds of a line, or null
  length(id, part) { const q = this.index[part == null ? id : `${id}#${part}`]; return q ? q[1] : null; }
  raw(pack, id) { return globalThis.HB_VOICE?.[pack]?.[id]; }
  buffer(id) {
    let b = this.bufs.get(id); if (b) return b; const q = this.index[id]; if (!q || !this.E.ctx) return null; const c = this.E.ctx; b = this.pack(q[0]).then(() => { const t = this.raw(q[0], id); return t ? c.decodeAudioData(bytes(t)) : null; }).catch((e) => { console.warn('voice', id, e.message); return null; }); this.bufs.set(id, b); if (this.bufs.size > 60) this.bufs.delete(this.bufs.keys().next().value); return b;
  }
  // one line for itself, in a sound of its own (AudioEngine.tap)
  async alone(id, c) { const q = this.index[id]; if (!q) return null; await this.pack(q[0]); const t = this.raw(q[0], id); return t ? c.decodeAudioData(bytes(t)) : null; }
  // the lines of a scene are unpacked before they are needed
  ready(ids) { for (const id of ids) if (this.has(id)) this.buffer(id); }
  // o: via (person, radio, phone, vent, door, television, speaker, tape), pos, vol, lp, flaw, part
  say(id, o = {}) {
    const key = o.part == null ? id : `${id}#${o.part}`; if (!this.has(key) || !this.E.ctx) return null; const h = { done: false, stop(sec = 0.1) { this.done = true; this.v?.stop(sec); } }, how = this.manner(id, o);
    this.buffer(key).then((b) => { if (!b || h.done) return; h.v = this.E.sound(b, how); if (id === '7.1a-04') this.under(b, how); }); return h;
  }
  manner(id, o) {
    const E = this.E, via = o.via ?? 'person', q = { pos: o.pos, vol: (o.vol ?? 1) * 1.25 * 10 ** ((this.index[o.part == null ? id : `${id}#${o.part}`]?.[2]?.[via] ?? 0) / 20), /* what this line needs this way: tools/level-voices.mjs */ lp: o.lp, voice: true, ref: 2 }, add = (f) => { const was = q.fx; q.fx = was ? (c, s) => f(c, was(c, s)) : f; };
    const chain = (...F) => (c, s) => { for (const f of F) { const n = f(c); s.connect(n); s = n; } return s; }, fl = (type, f, Q = 0.7, gain = 0) => (c) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = Q; n.gain.value = gain; return n; }, clip = (k, g = 1) => (c) => { const n = c.createWaveShaper(); n.curve = curve(k); void g; return n; }, amp = (v) => (c) => { const n = c.createGain(); n.gain.value = v; return n; };
    if (via === 'radio') { const deep = E.deep ?? 0; add(chain(fl('highpass', 350, 0.8), fl('highpass', 350, 0.7), amp(2.2), clip(2.4), fl('lowpass', 3000, 0.8), fl('lowpass', 3200, 0.7), amp(0.49), (c) => { const n = c.createGain(), t = c.currentTime; if (deep) for (let k = 0; k < 2 + deep * 2; k++) { const at = t + 0.4 + Math.random() * 6, len = 0.03 + Math.random() * 0.09; n.gain.setValueAtTime(1, at); n.gain.linearRampToValueAtTime(0.12, at + 0.008); n.gain.setValueAtTime(0.12, at + len); n.gain.linearRampToValueAtTime(1, at + len + 0.02); } return n; })); q.echo = 0.05; }
    else if (via === 'phone') { add(chain(fl('highpass', 380, 0.8), fl('lowpass', 3300, 0.9), fl('peaking', 1500, 1, 5), amp(1.5), clip(1.4), amp(0.7))); q.echo = o.pos ? 0.03 : 0; }
    else if (via === 'speaker') add(chain(fl('highpass', 420, 0.8), fl('peaking', 1300, 1.4, 7), fl('lowpass', 3800, 0.8), amp(1.6), clip(1.8), amp(0.6)));
    else if (via === 'television') add(chain(fl('highpass', 240, 0.7), fl('peaking', 900, 1.1, 4), fl('lowpass', 5200, 0.7), amp(0.9)));
    else if (via === 'tape') { q.wow = 0.006; add(chain(fl('highpass', 170, 0.7), fl('lowpass', 4300, 0.8), amp(1.4), clip(1.2), amp(0.58))); }
    else if (via === 'vent') { q.delay = 0.07; add((c, s) => { const mix = c.createGain(); mix.gain.value = 0.7; s.connect(mix); for (const [d, g] of [[0.0113, 0.62], [0.0197, 0.5], [0.0291, 0.42]]) { const l = c.createDelay(0.1), f = c.createGain(), w = c.createGain(); l.delayTime.value = d; f.gain.value = g; w.gain.value = 0.34; s.connect(l); l.connect(f); f.connect(l); l.connect(w); w.connect(mix); } return mix; }); q.lp = Math.min(o.lp ?? 20000, 3400); }
    else if (via === 'door') { q.lp = Math.min(o.lp ?? 20000, 1700); q.vol *= 0.85; }
    if (id === '7.1a-04') { q.rate = 0.84; q.echo = 0.3; add(chain(fl('lowshelf', 160, 0.7, 9), fl('peaking', 420, 0.8, 3), fl('lowpass', 2600, 0.6))); }
    if (o.dry) q.echo = 0; /* the narrator is in no room */ if (o.flaw === 'echo') q.wrong = true; /* the echo of another room */ return q;
  }
  // under its own voice: stone on stone, joints, and air through a wide pipe, on every syllable (7.1a)
  under(b, how) {
    this.E.play('guest_voice_bed', { pos: how.pos, vol: how.vol * 0.5, rate: Math.min(1, 5.6 * how.rate / Math.max(1, b.duration)) }); const d = b.getChannelData(0), n = Math.floor(b.sampleRate * 0.02), L = []; for (let i = 0; i + n < d.length; i += n) { let e = 0; for (let k = 0; k < n; k++) e += d[i + k] ** 2; L.push(Math.sqrt(e / n)); } const top = Math.max(...L), at = []; for (let i = 2; i < L.length; i++) if (L[i] > top * 0.3 && L[i] > L[i - 2] * 1.5 && (at.length === 0 || i - at.at(-1) > 9)) at.push(i);
    at.forEach((i, k) => { const t = (i * 0.02) / how.rate; this.E.play(`stone_${k % 4}`, { pos: how.pos, vol: how.vol * 0.55, delay: t, rand: 0.04 }); if (k % 2 === 0) this.E.play(`klak_${(k * 3) % 8}`, { pos: how.pos, vol: how.vol * 0.3, rate: 0.7, delay: t + 0.05 }); });
  }
  // recorded sounds take the place of those made in code: { key: [pack, seconds] }
  // recorded sounds are ready before they are needed: a fan that runs all evening must not begin with the made one
  all() { return (this.whole ??= (async () => { const L = Object.keys(this.sounds); let n = 0; const one = async () => { while (L.length) { const k = L.shift(), b = await this.sound(k).catch(() => null); if (b) { this.E.took(k, b); n++; } } }; await Promise.all([one(), one(), one()]); if (globalThis.HB_VOICE) for (const [p] of Object.values(this.sounds)) delete HB_VOICE[p]; /* unpacked: the packs themselves are needed no more */ if (n) this.E.again(); return n; })()); }
  // [pack, seconds, 1 = a quiet bed without highs, gain]. Nothing in them lies above 16 kHz (beds: 12), and at that rate they take a third less room.
  // The page need not have been touched yet: they are unpacked while the title stands
  async sound(k) {
    const q = this.sounds[k]; if (!q) return null; await this.pack(q[0]); const t = this.raw(q[0], k); if (!t) return null; const b = await new OfflineAudioContext(1, 1, q[2] ? 24000 : 32000).decodeAudioData(bytes(t)), g = q[3] ?? 1; if (g !== 1) { const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] *= g; } return b;
  }
  // an echo that never belongs to the room he is in
  wrong(now) { const k = ['tile', 'lab'].includes(now) ? 'small' : 'tile'; let n = this.own.get(k); if (!n) { const c = this.E.ctx, [dur, damp, early] = IRS[k], ch = makeIR(c.sampleRate, dur, damp, early), b = c.createBuffer(2, ch[0].length, c.sampleRate); ch.forEach((d, i) => b.copyToChannel(d, i)); n = c.createConvolver(); n.buffer = b; const g = c.createGain(); g.gain.value = 0.9; n.connect(g); g.connect(this.E.talk); this.own.set(k, n); } return n; }
}
