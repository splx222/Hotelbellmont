// The opening (E1): old photographs, short films, the newspaper, the house in 2003, the car on its way, the title. 72 seconds. Nothing on
// these pictures is strange; the pictures themselves come out of tools/make-album.mjs. It is a G.film, like the drive that follows it.
import * as THREE from 'three';
import { picture, names } from './album.js';
import { can } from '../world/light.js';
import { cabinLight, rain, shell } from '../world/cabin.js';
import { line, place, build, far, lampsAhead } from '../world/road.js';
import { ground } from '../world/vista.js';
import { line as said } from './story.js';
import { SPOKEN, TOLD } from './montage-text.js';
// everything that is said, in its order. A sentence never begins before the one in front of it has ended, however slowly a recording is read
const SAID = [...TOLD.map(([at, id, sec]) => ({ at, id, sec })), ...SPOKEN.map(([at, text, sec], part) => ({ at, id: '0.0-01', part, text, sec }))];

const W = 1024, H = 576, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, h1 = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
export const SHOTS = { photos: 0, films: 14, paper: 30, house: 38, car: 46, title: 62, end: 72 };
// each photograph: how it lies, and from where to where the eye moves over it (x, y in its own width, zoom)
const PHOTOS = [['house', -0.02, [0.5, 0.52, 1.0], [0.5, 0.45, 1.1]], ['lobby', 0.015, [0.46, 0.5, 1.02], [0.6, 0.5, 1.1]], ['dining', -0.012, [0.55, 0.52, 1.02], [0.45, 0.56, 1.12]], ['pool', 0.022, [0.5, 0.5, 1.0], [0.58, 0.55, 1.1]], ['corridor', -0.01, [0.5, 0.5, 1.02], [0.5, 0.52, 1.13]]];
const FILMS = ['film-dining', 'film-pool', 'film-corridor', 'film-room'], LONG = 4;
// the calm voice on the hand radio speaks while they drive and is done under the title. Together its parts are line 0.0-01
export { SPOKEN, TOLD };

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const serif = (px, w = '') => `${w} ${px}px "Libre Caslon Text", Georgia, "Times New Roman", serif`;
// colours gone warm and pale, as on prints of that time; grey = the picture of 2003
function aged(img, { grey = false, w = W, h = (w * img.height) / img.width } = {}) {
  const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.filter = grey ? 'grayscale(0.86) contrast(0.9) brightness(1.4)' : 'sepia(0.34) saturate(0.82) contrast(0.86) brightness(1.22)'; g.drawImage(img, 0, 0, w, h); g.filter = 'none'; if (grey) return c;
  g.globalCompositeOperation = 'lighten'; g.fillStyle = '#3a2a24'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffeccb'; g.fillRect(0, 0, w, h); const v = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.66); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(120,70,40,0.42)'); g.fillStyle = v; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; return c;
}
// a print with its white rim, a few scratches and a bent corner
function print(img) {
  const p = aged(img, { w: 800 }), r = 26, c = canvas(p.width + r * 2, p.height + r * 2 + 14), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, c.width, c.height); g.drawImage(p, r, r); g.strokeStyle = 'rgba(80,60,40,0.35)'; g.strokeRect(r + 0.5, r + 0.5, p.width - 1, p.height - 1);
  for (let i = 0; i < 26; i++) { const x = h1(i) * c.width, y = h1(i + 50) * c.height; g.strokeStyle = `rgba(255,250,235,${0.1 + h1(i + 9) * 0.25})`; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (h1(i + 3) - 0.5) * 70, y + (h1(i + 7) - 0.5) * 50); g.stroke(); } g.fillStyle = 'rgba(120,90,50,0.12)'; g.beginPath(); g.arc(c.width * 0.83, c.height * 0.94, 60, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,70,50,0.5)'; g.beginPath(); g.moveTo(c.width - 44, 0); g.lineTo(c.width, 38); g.stroke(); return c;
}
// the cutting: the owner's two sentences, the picture in print dots, and columns too small to read
function cutting(img) {
  const w = 780, h = 960, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#d9ceb0'; g.beginPath(); g.moveTo(6, 10); for (let i = 1; i <= 30; i++) g.lineTo((i / 30) * (w - 8), 6 + h1(i) * 5); for (let i = 1; i <= 34; i++) g.lineTo(w - 5 - h1(i + 40) * 5, (i / 34) * (h - 10)); for (let i = 30; i >= 0; i--) g.lineTo((i / 30) * (w - 8) + 3, h - 8 - h1(i + 90) * 9); g.closePath(); g.fill(); g.save(); g.clip();
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${h1(i) > 0.5 ? '90,70,40' : '255,248,225'},${h1(i + 11) * 0.09})`; g.fillRect(h1(i + 1) * w, h1(i + 2) * h, 1 + h1(i + 3) * 5, 1 + h1(i + 4) * 2); }
  g.fillStyle = '#1d1a16'; g.fillRect(34, 40, w - 68, 5); g.fillRect(34, 49, w - 68, 1.5); g.textAlign = 'left'; const put = (t, y, px, b) => { g.font = serif(px, b); g.fillText(t, 36, y, w - 72); }; put('Отель Bellmont закрыт', 122, 68, 'bold'); put('после технической аварии.', 192, 58, 'bold'); put('Все дальнейшие расследования прекращены', 248, 34, ''); g.fillRect(34, 270, w - 68, 1.5);
  { const k = canvas(118, 82), q = k.getContext('2d', { willReadFrequently: true }); q.filter = 'grayscale(1) contrast(1.25) brightness(1.25)'; q.drawImage(img, 0, 0, 118, 82); const d = q.getImageData(0, 0, 118, 82).data; g.fillStyle = '#c9bd9c'; g.fillRect(36, 290, 472, 328); g.fillStyle = '#26221c'; for (let y = 0; y < 82; y++) for (let x = 0; x < 118; x++) { const r = 2.75 * Math.sqrt(1 - d[(y * 118 + x) * 4] / 255); if (r > 0.3) { g.beginPath(); g.arc(38 + x * 4 + (y % 2) * 2, 292 + y * 4, r, 0, 7); g.fill(); } } }
  const column = (x, y0, y1, cw) => { for (let y = y0; y < y1; y += 11) { const end = h1(y + x) < 0.12 ? cw * (0.3 + h1(y) * 0.5) : cw; let q = x + (h1(y + x - 11) < 0.12 ? 12 : 0); while (q < x + end) { const l = 6 + h1(q * 3 + y) * 26; g.fillStyle = `rgba(35,30,24,${0.5 + h1(q + y) * 0.25})`; g.fillRect(q, y, Math.min(l, x + end - q), 4.6); if (h1(q - y) > 0.5) g.fillRect(q + 2, y - 2, 1.4, 7); q += l + 4; } } }; column(526, 294, 912, 218); column(36, 640, 912, 226); column(282, 640, 912, 226); g.fillStyle = 'rgba(30,26,20,0.6)'; g.fillRect(516, 290, 1, 620); g.fillRect(272, 636, 1, 276);
  for (const y of [h * 0.47]) { const s = g.createLinearGradient(0, y - 10, 0, y + 12); s.addColorStop(0, 'rgba(60,40,20,0)'); s.addColorStop(0.5, 'rgba(60,40,20,0.3)'); s.addColorStop(0.56, 'rgba(255,250,230,0.35)'); s.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = s; g.fillRect(0, y - 10, w, 22); } g.restore(); return c;
}

export class Montage {
  constructor(G) { this.G = G; this.kind = 'montage'; this.t = 0; this.own = true; this.dim = 0; this.wait = 0; this.ready = !can.bake || !names().length; if (can.bake) this.picture(); }
  get may() { if (this._may == null) { try { this._may = !!localStorage.getItem('bellmont.seen') || !!this.G.debug; } catch (e) { this._may = false; } } return this._may && !this.over; }
  skip() { this.over = true; this.G.ui?.say?.(null); }
  next() { try { localStorage.setItem('bellmont.seen', '1'); } catch (e) {} this.G.enter('0.1'); }
  picture() {
    this.c = canvas(W, H); this.g = this.c.getContext('2d'); this.g.fillRect(0, 0, W, H); const t = (this.tex = new THREE.CanvasTexture(this.c)); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; this.sheet = new THREE.Scene(); this.eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { map: { value: t } }, vertexShader: 'varying vec2 vP; void main() { vP = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 vP; void main() { gl_FragColor = vec4(texture2D(map, vP).rgb * 0.92, 1.0); }' })); m.frustumCulled = false; this.sheet.add(m);
    const P = names().map((k) => picture(k)).filter(Boolean); Promise.all(P.map((i) => i.ready)).then(() => { const i = (k) => picture(k); if (this.gone) return; this.prints = PHOTOS.map(([k]) => print(i(k))); this.news = cutting(i('house')); this.grey = aged(i('house03'), { grey: true, w: 1200 }); this.ready = true; }, () => (this.ready = true));
    // the car on the causeway, from above
    const L = (this.line = line()), R = build(L, L.J - 120), S = (this.scene = new THREE.Scene()); this.L = cabinLight(); this.L.u.uAmb.value.set(0.16, 0.19, 0.25); this.mat = R.mat; this.car = shell(this.L); this.car.rotation.order = 'YXZ'; this.drops = rain(1400); S.add(R.group, this.car, this.drops, new THREE.Mesh(far(ground), R.mat)); this.cam = new THREE.PerspectiveCamera(48, 1, 0.3, 6000); this.road = R;
  }
  step(dt) {
    if (!this.ready) { this.wait += dt; if (this.wait < 6) return; this.ready = true; } if (!this.t && this.may) this.G.ui?.notice?.('Пробел: пропустить заставку.', 5); const was = this.t; this.t += dt; const t = this.t, A = this.G.audio, hit = (at) => was < at && t >= at, U = this.G.ui, h = (this.h ??= {}), on = (k, key, o) => (h[k] ??= A.play?.(key, { loop: true, fade: 1.4, echo: 0, ...o })), off = (k, s = 1) => { h[k]?.stop?.(s); h[k] = null; };
    if (was === 0) on('music', 'waltz', { vol: 0.13, lp: 2300 }); PHOTOS.forEach((_, i) => { if (i && hit(i * 2.8 - 0.15)) A.play?.('paper', { vol: 0.16, rand: 0.1 }); }); if (hit(SHOTS.films - 0.2)) on('film', 'projector', { vol: 0.2 }); if (hit(SHOTS.paper - 0.1)) { off('film', 0.5); off('music', 2.4); A.play?.('paper', { vol: 0.24 }); } if (hit(SHOTS.house)) { on('rain', 'rainRoof', { vol: 0.16 }); on('sea', 'sea', { vol: 0.12, lp: 900 }); } if (hit(SHOTS.car)) on('car', 'carRun', { vol: 0.1, lp: 700 }); if (hit(SHOTS.title - 1)) { off('car', 1.6); off('rain', 3); } if (hit(SHOTS.title + 5)) off('sea', 4);
    this.talk(t, A, U); this.under = (this.under ?? 0) + ((this.until ? 1 : 0) - (this.under ?? 0)) * Math.min(1, dt * 5);
    if (was === 0) A.soon?.(SAID.map((q) => (q.part == null ? q.id : `${q.id}#${q.part}`))); if (this.over) this.dim = Math.min(1, this.dim + dt / 0.8); if ((t >= SHOTS.end && !this.until) || t > SHOTS.end + 15 || this.dim >= 1) this.done = true;
  }
  // until: when the sentence that is being said is over
  talk(t, A, U) {
    if (this.until && t >= this.until) { this.until = 0; U?.say?.(null); } const q = SAID[(this.said ??= 0)]; if (this.over || this.until || !q) return; const real = A.speech?.length?.(q.id, q.part), runs = real && q.part > 0; /* recorded, his pieces follow each other as he spoke them */ if ((!runs && t < q.at) || t < (this.rest ?? 0)) return; this.said++; const L = said(q.id), radio = L.via === 'radio', flows = real && SAID[this.said]?.id === q.id, sec = real ? real + (flows ? 0.02 : 0.35) : q.sec;
    if (radio) { if (!runs) A.play?.('click', { vol: 0.2 }); A.play?.('static', { vol: 0.05, dur: sec }); } A.say?.(q.id, { part: q.part, via: L.via, dry: !radio }); U?.say?.(L.who, q.text ?? L.text, L.via); this.until = t + sec; this.rest = this.until + (flows ? 0 : 0.3);
  }
  // ---------------- what stands on the sheet ----------------
  lay(g, c, k, z, at = [0.5, 0.5], turn = 0) { const s = Math.max(1, z) * k, w = c.width * s, h = c.height * s; g.save(); g.translate(W / 2, H / 2); g.rotate(turn); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.drawImage(c, -w * at[0], -h * at[1], w, h); g.restore(); }
  table(g) { const v = g.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H / 2, W * 0.62); v.addColorStop(0, '#2c2119'); v.addColorStop(1, '#0c0806'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
  sheetAt(t) {
    const g = this.g; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (!this.prints) return;
    if (t < SHOTS.films) { this.table(g); const i = Math.min(4, Math.floor(t / 2.8)), show = (j, a) => { const [, turn, p, q] = PHOTOS[j], u = clamp((t - j * 2.8 + 0.3) / 3.3), m = p.map((v, k) => v + (q[k] - v) * u); g.globalAlpha = a; this.lay(g, this.prints[j], (H * 1.12) / this.prints[j].height, m[2], [m[0], m[1]], turn); }; if (i) show(i - 1, 1); show(i, smooth(0, 0.45, t - i * 2.8)); const e = Math.min(smooth(0, 1.6, t), 1 - smooth(SHOTS.films - 0.5, SHOTS.films, t)); g.globalAlpha = 1 - e; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    else if (t < SHOTS.paper) this.film(g, t - SHOTS.films);
    else if (t < SHOTS.house) { this.table(g); const u = (t - SHOTS.paper) / 8, n = this.news; this.lay(g, n, 1.12 + u * 0.05, 1, [0.5, 0.27 + u * 0.03], -0.012); g.globalAlpha = Math.max(1 - smooth(0, 0.7, t - SHOTS.paper), smooth(SHOTS.house - 0.6, SHOTS.house, t)); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    else if (t < SHOTS.car) { const c = this.grey, w = W, h = (W * c.height) / c.width; g.drawImage(c, 0, (H - h) * 0.42, w, h); g.strokeStyle = 'rgba(205,214,222,0.2)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 110; i++) { const x = h1(i) * (W + 60) - 30, y = ((h1(i + 7) + t * (1.9 + h1(i + 3))) % 1) * (H + 60) - 30; g.moveTo(x, y); g.lineTo(x - 3, y + 22 + h1(i) * 12); } g.stroke(); g.globalAlpha = Math.max(1 - smooth(0, 0.8, t - SHOTS.house), smooth(SHOTS.car - 0.8, SHOTS.car, t)); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    else { const u = t - SHOTS.title; g.globalAlpha = smooth(0.6, 2.4, u) * (1 - smooth(8.2, 9.8, u)); g.fillStyle = '#e9dfc6'; g.textAlign = 'center'; g.font = serif(74); const s = 'HOTEL BELLMONT', gap = 9, w = [...s].reduce((q, ch) => q + g.measureText(ch).width + gap, -gap); let x = W / 2 - w / 2; g.textAlign = 'left'; for (const ch of s) { g.fillText(ch, x, H / 2 + 22); x += g.measureText(ch).width + gap; } g.fillStyle = '#8a2a34'; g.fillRect(W / 2 - 60, H / 2 + 58, 120, 2); }
    g.globalAlpha = 1; if (this.under > 0.01 && t < SHOTS.car) { /* a shadow behind the words: light words on light paper can't be read */ const s = g.createLinearGradient(0, H * 0.7, 0, H * 0.88); s.addColorStop(0, 'rgba(10,7,5,0)'); s.addColorStop(1, `rgba(10,7,5,${0.8 * this.under})`); g.fillStyle = s; g.fillRect(0, H * 0.7, W, H * 0.3 + 1); }
  }
  // 8 mm: rounded gate, a picture that trembles, dust, scratches, light that is never quite even
  film(g, t) {
    const i = Math.min(3, Math.floor(t / LONG)), u = t - i * LONG, f = Math.min(40, Math.floor(u * 10.2)), img = picture(`${FILMS[i]}-${String(f).padStart(2, '0')}`), n = Math.floor(t * 16), h = H * 0.94, w = (h * 4) / 3, x = (W - w) / 2, y = (H - h) / 2, jx = (h1(n) - 0.5) * 2.4, jy = (h1(n + 31) - 0.5) * 4 + (u < 0.12 ? 34 : 0); if (!img?.complete || !img.width) return;
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, 34); g.clip(); g.filter = 'saturate(0.86) contrast(1.02) brightness(1.2) sepia(0.24)'; g.drawImage(img, x + jx - 6, y + jy - 6, w + 12, h + 12); g.filter = 'none'; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffe2b4'; g.fillRect(x, y, w, h); const v = g.createRadialGradient(W / 2, H / 2, h * 0.3, W / 2, H / 2, w * 0.62); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(60,20,8,0.75)'); g.fillStyle = v; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'source-over';
    g.fillStyle = `rgba(255,240,205,${0.05 + 0.06 * h1(n + 5)})`; g.fillRect(x, y, w, h); g.strokeStyle = `rgba(255,248,225,${0.18 + 0.2 * h1(n + 8)})`; g.lineWidth = 1; for (let k = 0; k < 2; k++) { const sx = x + w * (0.2 + 0.55 * h1(Math.floor(t * 1.3) + k * 9)) + (h1(n + k) - 0.5) * 3; g.beginPath(); g.moveTo(sx, y); g.lineTo(sx + 2, y + h); g.stroke(); } for (let k = 0; k < 5; k++) { if (h1(n * 5 + k) < 0.45) continue; g.fillStyle = h1(n + k * 3) > 0.4 ? 'rgba(20,12,8,0.7)' : 'rgba(255,246,220,0.7)'; g.beginPath(); g.ellipse(x + h1(n * 3 + k) * w, y + h1(n * 7 + k) * h, 1 + h1(n + k) * 2.6, 1 + h1(n + k + 4) * 2, 0, 0, 7); g.fill(); }
    const e = Math.max(u < 0.14 ? 0.55 * (1 - u / 0.14) : 0, 0); if (e) { g.fillStyle = `rgba(255,214,150,${e})`; g.fillRect(x, y, w, h); } g.restore(); const o = Math.max(1 - smooth(0, 0.5, t), smooth(15.5, 16, t)); if (o) { g.globalAlpha = o; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
  }
  draw(R, time) {
    if (!this.sheet) return false; const t = this.t; R.shade = this.ready ? this.dim : 1; if (t >= SHOTS.car && t < SHOTS.title) { const u = t - SHOTS.car; R.shade = Math.max(this.dim, 1 - smooth(0, 1, u), smooth(14.8, 16, u)); return this.above(R, u, time); }
    this.sheetAt(t); this.tex.needsUpdate = true; this.sheet.background = null; R.render(this.sheet, this.eye, null, false); return true;
  }
  above(R, u) {
    const L = this.line, a = place(L, L.J + 28 + u * 9.4), c = this.car, k = this.cam; c.position.set(a.x, a.y, a.z); c.rotation.set(-a.up, a.yaw, 0); c.updateMatrixWorld(true); const e = c.matrixWorld; for (const [i, s] of [[0, 0.66], [1, -0.66]]) lampsAhead.p.value[i].set(s, 0.67, 2.3).applyMatrix4(e); lampsAhead.d.value.set(0, -0.05, 1).transformDirection(e); this.mat.uniforms.time.value = this.t;
    const v = u / 16; k.aspect = R.aspect; k.position.set(a.x + 9 - v * 5, a.y + 27 + v * 7, a.z + 20 - v * 6); k.up.set(0, 1, 0); k.lookAt(a.x - 0.5, a.y, a.z - 7 - v * 9); k.updateProjectionMatrix(); k.updateMatrixWorld(); const D = this.drops.material.uniforms; D.time.value = this.t; D.inv.value.copy(e).invert(); D.hp.value.set(0, 0.67, 2.3).applyMatrix4(e); D.hd.value.set(0, 0, -1).transformDirection(k.matrixWorld); D.wind.value.set(0, 0, 0); D.lamp.value.set(0.12, 0.13, 0.15); this.road.near(k.position); R.render(this.scene, k, null, true); return true;
  }
  dispose() { this.gone = true; for (const v of Object.values(this.h ?? {})) v?.stop?.(0.4); this.tex?.dispose(); this.scene?.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); this.sheet?.children[0].geometry.dispose(); this.G.ui?.say?.(null); if (this.G.renderer) this.G.renderer.shade = 0; }
}
