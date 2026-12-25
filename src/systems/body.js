// Daniel's body (C6) and his flashlight (C6.3): six parts, each with four states of its own (the owner, 25 Dec 2026), breath for running, batteries.
// Legs: he walks and runs slower. Arms: his hands are slower. Head: the picture swims. Body: the next blow costs more. How much goes with the state.
import { BODY, TORCH } from '../data/tuning.js';

export const PARTS = ['armL', 'legR', 'torso', 'legL', 'armR', 'head'];
export const PART = { head: 'Голова', torso: 'Рёбра', armL: 'Левая рука', armR: 'Правая рука', legL: 'Левая нога', legR: 'Правая нога' }, STATE = (p, w) => (p === 'torso' ? ['целы', 'ушиблены', 'сильно ушиблены', 'сломаны'] : p === 'head' ? ['цела', 'задета', 'сильно задета', 'разбита'] : ['цела', 'задета', 'сильно ранена', 'сломана'])[w], FEELS = { head: 'в глазах плывёт', torso: 'каждый удар тяжелее', armL: 'руки не слушаются', armR: 'руки не слушаются', legL: 'хромаю', legR: 'хромаю' };
export const MODES = ['near', 'far', 'dim'];
export class Body {
  constructor(D) { this.D = D; this.marks = {}; this.since = 0; this.wind = BODY.sprint; this.tired = 0; this.on = false; this.mode = 0; this.charge = TORCH.start; this.changing = 0; this.fail = 1; /* the hotel can make it stammer (frights.js) */ this.beat = 0; this.ease = 0; this.where = null; this.eased = 0; /* s that the painkiller still works */ this.haze = 0; this.dressing = null; }
  // the worst of them. Setting it is for tests and old saves: the parts follow
  get wound() { let w = 0; for (const k in this.marks) w = Math.max(w, this.marks[k]); return w; }
  set wound(w) { const m = this.marks; for (const k in m) if (!(m[k] = Math.min(m[k], w))) delete m[k]; if (w > this.wound) m[this.where ?? PARTS.find((p) => !m[p]) ?? PARTS[0]] = w; this.where = null; }
  // how badly it hampers him just now; the painkiller takes one state off that
  bad(...parts) { let w = 0; for (const p of parts) w = Math.max(w, this.marks[p] ?? 0); return Math.max(0, w - (this.eased > 0 ? 1 : 0)); }
  get legs() { return this.bad('legL', 'legR'); } get arms() { return this.bad('armL', 'armR'); }
  get slow() { return BODY.arms[this.arms]; } // how many times as long his hands need
  get pace() { return BODY.legs[this.legs] * (this.D.hands?.moves.pace ?? 1); }
  get most() { return BODY.sprint * BODY.run[this.legs] * (this.tired > 0 ? BODY.tiredRun : 1); }
  get canRun() { return !this.D.hands.moves.load && this.wind > 0 && !this.out; }
  get light() { return TORCH[MODES[this.mode]]; }
  // part: where it was; without one it may be anywhere. Who is hit where he is broken already, or is broken in two places, goes down
  hurt(n = 1, part = null) {
    part ??= this.any(); const m = this.marks, was = m[part] ?? 0; if (was >= 3) return this.D.collapse(); if (Math.random() < BODY.torso[this.bad('torso')]) n++; this.struck(part); m[part] = Math.min(3, was + n); this.since = 0; const A = this.D.G.audio; A.play?.('thud', { vol: 0.6 }); A.play?.(`pain_${m[part] - 1}`, { vol: 0.5, delay: 0.12 }); this.D.G.player.shake = 0.7; this.exhaust(); if (PARTS.filter((p) => m[p] === 3).length > 1) this.D.collapse();
  }
  // anywhere, a whole part twice as likely as one that is hurt already
  any() { const l = PARTS.flatMap((p) => (this.marks[p] ? [p] : [p, p])); return l[Math.floor(Math.random() * l.length)]; }
  atLeast(part, n) { this.marks[part] = Math.max(n, this.marks[part] ?? 0); this.struck(part); this.since = 0; }
  // a blow that only scratches: a whole part turns yellow; one that is hurt gets worse every second time, but no scratch breaks a bone
  scratch(part = this.any()) { const was = this.marks[part] ?? 0; if (!was || (was === 1 && Math.random() < BODY.again)) return this.hurt(1, part); this.struck(part); this.D.G.player.shake = 0.7; }
  // for the drawing in the corner and the claws over the picture (ui/hud.js)
  struck(part) { this.hit = { part, n: (this.hit?.n ?? 0) + 1 }; }
  exhaust() { this.tired = BODY.tired; this.wind = Math.min(this.wind, this.most * 0.3); }
  // a dressing makes one part one state better: broken, serious, light, whole. Sitting down, five seconds. He chooses where (ui/folder.js)
  why() { const D = this.D; if (!this.wound) return 'Ран нет.'; if (D.count('bandage') < 1) return 'Повязок нет.'; if (!D.sat) return 'Сначала сесть.'; return null; }
  get hurts() { return PARTS.filter((p) => this.marks[p]).sort((a, b) => this.marks[b] - this.marks[a]); }
  choose() { const F = this.D.ui?.folder; if (this.hurts.length > 1 && F?.show) F.show('bag'); else this.dress(); }
  dress(part = this.worst) { const D = this.D, no = this.why(); if (no) { D.say(no); return false; } if (!this.marks[part]) return false; this.dressing = part; D.toil({ label: 'Перевязать', sec: BODY.dress, noise: 2, snd: 'bandage', done: () => { D.spend('bandage'); if (!--this.marks[part]) delete this.marks[part]; this.since = 0; this.dressing = null; D.pending = 'body'; }, stop: () => { this.dressing = null; } }); return true; }
  // for a few minutes every wound hampers him one state less
  pill() { const D = this.D; if (D.count('painkiller') < 1) return false; D.spend('painkiller'); this.eased = BODY.eased; D.G.audio.play?.('pills', { vol: 0.35 }); D.pending = 'body'; return true; }
  wake() { const m = this.marks, k = this.worst ?? 'torso'; for (const p in m) if (!(m[p] = Math.min(1, m[p] - 1))) delete m[p]; m[k] = 1; this.since = 0; this.wind = this.most; this.tired = 0; this.dressing = null; }
  // ---------------- flashlight ----------------
  toggle() { this.on = !this.on; this.D.G.audio.play?.(this.on ? 'lampOn' : 'lampOff', { vol: 0.35 }); }
  turn(d) { this.mode = (this.mode + d + 3) % 3; this.D.G.audio.play?.('click', { vol: 0.2 }); }
  battery() { const D = this.D; if (this.changing) return; if (this.charge > 0.95) return D.G.audio.play?.('click', { vol: 0.25 }); if (D.count('battery') < 1) return D.say('Запасных батареек нет.', 2); this.changing = TORCH.change; D.G.audio.play?.('battery_change', { vol: 0.4 }); }
  // what the picture needs: half angle, reach, strength
  get beam() { const L = this.light; if (!this.on || this.changing > 0) return { cos: 0, reach: 0, power: 0 }; if (this.charge <= 0) return { cos: Math.cos(1.2), reach: TORCH.glow, power: 0.5 * this.fail }; const weak = this.charge < 0.08 ? 0.45 + 6.8 * this.charge : 1; return { cos: Math.cos((L.angle * Math.PI) / 360), reach: L.reach, power: L.power * weak * this.fail }; }
  // the part a dressing goes to
  get worst() { let k = null; for (const p in this.marks) if (!k || this.marks[p] > this.marks[k]) k = p; return k; }
  update(dt) {
    const G = this.D.G, P = G.player; this.since += dt; if (this.tired > 0) this.tired -= dt; if (this.eased > 0) this.eased -= dt;
    if (this.since > BODY.heal) { const k = PARTS.find((p) => this.marks[p] === 1); if (k) { delete this.marks[k]; this.since = 0; } } /* a light wound closes by itself, one after the other */ if (this.wound === 3 && this.since > BODY.collapse && !/^(f0|z|fx|out)/.test(G.hotel?.area ?? '') && !G.over) return this.D.collapse(); /* never on Floor Zero or on the way up: from there nobody is carried back */
    if (P.running && P.moving) { this.wind -= dt; if (this.wind <= 0) { this.wind = 0; this.out = true; } } else { this.wind = Math.min(this.most, this.wind + (dt * BODY.sprint) / BODY.rest); if (this.wind > Math.min(1.5, this.most * 0.5) && this.most > 0) this.out = false; }
    if (this.changing > 0) { this.changing -= dt; if (this.changing <= 0) { this.changing = 0; this.D.spend('battery'); this.charge = 1; G.audio.play?.('lampOn', { vol: 0.3 }); this.D.noise.make(this.D.noise.R.battery); } }
    if (this.on && !this.changing) this.charge = Math.max(0, this.charge - dt / (this.light.min * 60));
    if (this.wound >= 2) { this.beat -= dt; if (this.beat <= 0) { this.beat = this.wound === 3 ? 1.05 : 3.4; if (this.wound === 3) G.audio.play?.('heart', { vol: 0.5 }); else G.audio.play?.('breathHurt', { vol: 0.22 }); if (this.wound === 2 || Math.random() < 0.3) this.D.noise.make(BODY.breathNoise); } }
    // he hears himself breathe when he has run, or just after a contact: in and out with his chest (engine/player.js)
    if (this.wound < 2 && G.audio.has?.('breathOut_0')) { const up = Math.cos(P.air ?? 0) > 0; if (up !== this.up) { this.up = up; if (P.puff > 0.3) { this.blew = ((this.blew ?? 0) + 1) % 6; G.audio.play(up ? `breathIn_${this.blew % 2}` : `breathOut_${this.blew % 3}`, { vol: (P.puff - 0.24) * (up ? 0.3 : 0.42), rate: 1.06, rand: 0.04, echo: 0.04 }); } } }
    const limp = P.moving ? this.legs : 0; this.ease += (limp - this.ease) * Math.min(1, dt * 5); P.limp = this.ease * 0.011; const head = this.bad('head'); P.headTilt = Math.sin(P.bob) * 0.006 * this.ease + Math.sin((G.time ?? 0) * 0.83) * 0.012 * this.haze; this.haze += (BODY.head[head] - this.haze) * Math.min(1, dt * 1.5); /* the picture swims (engine/renderer.js) */ /* he goes down a little on one leg, on every second step */ this.grey = (this.grey ?? 0) + ((head === 3 ? 0.6 : this.wound === 3 ? 0.35 : this.wound === 2 ? 0.12 : 0) - (this.grey ?? 0)) * Math.min(1, dt);
  }
  snapshot() { return { since: Math.round(this.since), wind: +this.wind.toFixed(2), tired: Math.max(0, Math.round(this.tired)), on: this.on, mode: this.mode, charge: +this.charge.toFixed(4), marks: { ...this.marks }, ...(this.eased > 0 && { eased: Math.round(this.eased) }) }; }
  restore(s = {}) { const { wound, marks, ...rest } = s ?? {}; this.hit = null; Object.assign(this, { out: false, changing: 0, beat: 0, where: null, eased: 0, dressing: null }, rest); this.marks = { ...marks }; if (wound !== undefined) this.wound = wound; /* a save from before the parts */ }
}
