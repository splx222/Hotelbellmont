// How smooth the movements are, in numbers. Every motion of the player, of a door, a drawer and a lift is played at 120 steps a second and
// its place written down; what is reported is how long it takes, its top speed, and its hardest jerk: how much the speed changes from one
// picture to the next. A motion that starts or stops dead shows a jerk as big as its speed.
//   node tools/tests/motion.mjs [name of one motion]
import { game } from './headless.mjs';

const dt = 1 / 120, only = process.argv[2], out = [];
// f() gives the numbers to follow; run it for sec seconds with step()
function follow(name, step, f, sec, unit = 'm') {
  let last = f(), v = null, top = 0, jerk = 0, n = 0, first = -1, end = 0, jump = 0; for (let i = 0; i < sec / dt; i++) { step(i * dt); const now = f(), w = now.map((q, k) => (q - last[k]) / dt), s = Math.hypot(...w); if (s > 0.004) { if (first < 0) first = i; end = i; } top = Math.max(top, s); jump = Math.max(jump, s * dt); if (v) jerk = Math.max(jerk, Math.hypot(...w.map((q, k) => q - v[k]))); v = w; last = now; n++; }
  out.push({ name, sec: first < 0 ? 0 : (end - first + 1) * dt, top, jerk, unit }); void n; void jump;
}
const want = (n) => !only || n.includes(only);
const eye = (G) => () => G.player.camera.position.toArray(), view = (G) => () => { const r = G.player.camera.rotation; return [r.x, r.y, r.z]; };
const hold = (G, ...k) => { G.input.keys.clear(); for (const q of k) G.input.keys.add(q); }, tap = (G, k) => G.input.pressedSet.add(k);
const tick = (G) => { G.step(dt); G.input.endFrame(dt); };
const fresh = () => { const G = game('f1'); for (let i = 0; i < 240; i++) tick(G); return G; };

if (want('walk')) { const G = fresh(), P = G.player; const sway = () => { const c = P.camera.position, y = Math.cos(P.yaw), s = Math.sin(P.yaw), x = c.x - P.pos.x, z = c.z - P.pos.z; return [x * y - z * s, c.y - P.pos.y]; }; hold(G, 'KeyW'); follow('walk: sway, from the first step to rest', (t) => { if (t > 2.2) hold(G); tick(G); }, sway, 3.4); }
if (want('walk')) { const G = fresh(), P = G.player; const sway = () => [P.camera.position.y - P.pos.y]; hold(G, 'KeyW'); for (let i = 0; i < 90; i++) tick(G); follow('walk to run: height of the eyes', (t) => { if (t > 0.2) hold(G, 'KeyW', 'ShiftLeft'); tick(G); }, sway, 1.4); }
if (want('strafe')) { const G = fresh(); hold(G, 'KeyA'); follow('strafe: tilt of the head', (t) => { if (t > 0.6) hold(G); tick(G); }, () => [G.player.camera.rotation.z], 1.4, 'rad'); }
if (want('crouch')) { const G = fresh(); tap(G, 'KeyC'); follow('crouch', () => tick(G), eye(G), 1.2); tap(G, 'KeyC'); follow('stand up again', () => tick(G), eye(G), 1.2); }
if (want('stairs')) { const G = fresh(), P = G.player, w = G.world, was = w.groundAt; w.groundAt = (x, z) => Math.max(0, Math.floor((z0 - z) / 0.28)) * 0.17; const z0 = P.pos.z - 0.5; w.resolve = () => {}; P.yaw = 0; hold(G, 'KeyW'); follow('stairs: height of the eyes', () => { P.update(dt); }, () => [P.camera.position.y], 2); void was; }
if (want('sit')) { const G = fresh(), P = G.player, H = G.hotel; let T = null, p = null; for (const R of H.layout.areas.get('f1').rooms) for (const q of R.things?.pieces ?? []) if (!p && ['armchair', 'chair', 'sofa'].includes(q.name) && q.cols.length) { T = R.things; p = q; } P.pos.set(p.place.x + Math.sin(p.place.yaw ?? 0) * 0.8, P.pos.y, p.place.z + Math.cos(p.place.yaw ?? 0) * 0.8); P.yaw = (p.place.yaw ?? 0) + Math.PI; P.yaw += Math.PI; for (let i = 0; i < 20; i++) tick(G); G.me.sit(p, T); follow('sit down: place', () => P.update(dt), eye(G), 2.4); G.me.up(); follow('get up: place', () => P.update(dt), eye(G), 2.4); P.yaw += 2; for (let i = 0; i < 4; i++) P.update(dt); G.me.sit(p, T); follow('sit down: direction', () => P.update(dt), view(G), 2.4, 'rad'); }
if (want('door')) { const G = fresh(), H = G.hotel, d = H.built.get('f1').doors.find((q) => !q.shut && !q.dead && q.leaves.length === 1), a = () => [d.leaves[0].m.rotation.y]; d.open = d.want = 0; d.set(); const far = { x: 99, y: 0, z: 99 }; d.use(); follow('door opens', () => d.update(dt, far), a, 2.6, 'rad'); d.use(); follow('door shuts', () => d.update(dt, far), a, 2.6, 'rad'); d.use(); let k = 0; follow('door turned back half way', () => { if (++k === 36) d.use(); d.update(dt, far); }, a, 2.6, 'rad'); d.shut = true; d.use(); follow('locked door rattles', () => d.update(dt, far), a, 1.2, 'rad'); }
if (want('drawer')) { const G = fresh(); const seen = new Set(); for (const R of G.hotel.layout.areas.get('f1').rooms) for (const d of R.things?.devices ?? []) { const q = d.parts.find((p) => p.p.slide || p.p.turn); if (!q || seen.has(d.kind) || d.state) continue; seen.add(d.kind); const m = q.m, l = q.p.slide ? () => m.position.toArray() : () => [m.rotation.x, m.rotation.y, m.rotation.z]; d.use(); follow(`${d.kind}`, () => d.update(dt, 0), l, 2, q.p.slide ? 'm' : 'rad'); } }
if (want('lift')) { const G = fresh(), l = G.hotel.lifts.P; l.want = 1; follow('lift doors open', () => l.update(dt, G, G.hotel), () => [l.doors[0].scale.x], 2.4, ''); G.player.pos.set(l.x, l.y, l.z); l.go(l.stops[2]); const ready = G.hotel.ready; G.hotel.ready = () => true; follow('lift: the cabin', () => l.update(dt, G, G.hotel), () => [l.y], 14); G.hotel.ready = ready; }
const w = Math.max(...out.map((o) => o.name.length)); for (const o of out) console.log(o.name.padEnd(w), `${o.sec.toFixed(2)} s`.padStart(8), `top ${o.top.toFixed(2)} ${o.unit}/s`.padStart(17), `jerk ${o.jerk.toFixed(3)}`.padStart(13), `= ${o.top ? Math.round((o.jerk / o.top) * 100) : 0} %`.padStart(8));
