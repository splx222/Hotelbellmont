// Every scene of the script as somebody would play it, with its variants ("Если игрок…"): [name, group, play]. Used by story.test.mjs, and one by one:
//   node tools/tests/story.mjs 2.1 412        prints what was said
import { pathToFileURL } from 'node:url';
import { Pilot } from './pilot.mjs';

let p = null, all = []; export const PARTS = [], play = (q) => { all = []; q.f(); return { starts: all.length, lines: all.flatMap((o) => o.lines), bad: all.flatMap((o) => o.bad ?? []) }; }; const part = (name, group, f) => PARTS.push({ name, group, f }), start = (id, seed, o) => (all.push((p = new Pilot(id, seed, o))), p), check = (ok, what) => { if (!ok) (p.bad ??= []).push(what); };
part('1.1', 1, () => { start('1.1'); p.run(3); p.ride('P', 'f9'); p.hear(20, 5); });
part('1.2', 1, () => { start('1.2'); p.run(2); p.go(8.5, -.6); p.hear(30, 5); p.D.take?.call; p.D.facts.add('lower'); p.hear(40, 8); p.S.device('f9/switch', 'phone').set(true); p.hear(20, 5); });
part('1.3', 1, () => { start('1.3'); p.go(7, 4.6); p.run(1); p.read('log'); p.D.ui.busy = false; p.hear(40, 5); p.run(10); const d = p.device('f9/records', 'phone'); p.run(30, () => p.S.running('1.4')); p.run(3); d.set(true); p.hear(60, 5); });
part('1.4b', 1, () => { start('1.4'); p.go(7, 4.6); p.S.v.logged = -99; p.run(60, () => p.S.running('1.4')); p.run(45); p.hear(40, 6); });
part('1.5', 1, () => { start('1.5'); p.go(-0.6, 3); p.hear(40, 5); p.go(0.1, 4.0); p.look(0.95, -50.5, 4.4); p.hear(50, 5); p.go(2.1, 0); p.run(4); p.hear(40, 3); });
part('1.6', 1, () => { start('1.6'); p.go(2.1, 2); p.run(30); p.go(1.6, -1.6); p.look(-.6, -50, -1.6); p.hear(50, 9); p.go(1.6, 7); p.run(15); });
part('1.7', 1, () => { start('1.7'); p.P.pos.set(-29.1, -52, -5.8); p.look(-29.1, -50.4, 9.1); p.hear(70, 6); p.go(-29.1, 7); p.hear(40, 5); });
part('2.1', 2, () => { start('2.1'); p.run(3); p.go(5, -2); p.hear(40, 5); p.go(4.8, 2); p.look(1.8, -12, 4.8); p.hear(40, 5); p.go(3, -2); p.run(20); p.go(-12, 3); p.hear(30, 7); });
part('2.1b', 2, () => { start('2.1'); p.go(5, -2); p.hear(60, 12); });
part('2.2', 2, () => { start('2.2'); p.go(15.9, -4.2); p.look(16.8, -12.2, -5.4); p.hear(60, 12); p.look(13, -12, -4); p.hear(20, 5); p.device('f3/306', 'television').set(false); p.hear(20, 6); });
part('2.3', 2, () => { start('2.3'); p.go(18.2, 17.9); p.hear(90, 6); check(p.go(0, 20), 'no way round'); p.run(3); p.go(16.9, 17.2); p.hear(20, 8); });
part('2.4', 2, () => { start('2.4'); p.P.pos.set(25, -13, 7.5); p.look(25, -12, 21); p.hear(60, 5); p.look(25, -10.9, 11.7); p.hear(30, 8); });
part('2.5', 2, () => { start('2.5'); p.go(-3, 19.2); p.look(-3, -11.6, 21); p.hear(60, 5); p.D.door(p.S.door('f3:100')); p.hear(20, 5); });
part('206', 2, () => { start('206'); p.P.pos.set(21, -6.5, -12); p.run(2); p.hear(9, 3); p.go(24, -12); p.hear(20, 5); p.go(23.4, -9.5); p.look(22.5, -5, -9.5); p.run(8); p.look(23.7, -4, -9.6); p.run(6); });
part('412', 2, () => { start('412'); p.run(3); p.go(-20.2, -0.9); p.hear(60, 9); p.go(-19, -4); p.run(5); });
part('E10.3', 2, () => { start('E10.3'); p.go(-9.2, 13.4); p.S.v.oldradio = 1; p.look(-7, -49.8, 14); p.hear(60, 20); });
part('3.1', 2, () => { start('3.1'); p.D.facts.add('card'); p.hear(60, 5); p.go(-8.4, 2.9); p.look(-8.4, -50.9, 1.5); p.hear(60, 5); });
part('3.2', 2, () => { start('3.2'); p.go(11.6, -6); p.hear(60, 5); p.D.facts.add('main'); p.run(12); p.hear(30, 5); });
const b12 = (f) => { start('3.3'); p.D.facts.add('main'); p.P.pos.set(14.9, -52, -5.9); p.go(14.9, -3.6, -52, { speed: 0.8 }); p.look(14.9, -51, 8); p.hear(60, 5); f(); };
part('3.3', 3, () => { b12(() => { p.go(14.9, 5, -52, { speed: 0.8 }); p.go(15.3, 12.4, -52, { speed: 0.8 }); p.hear(50, 5); }); });
part('3.3loud', 3, () => { b12(() => { p.go(14.6, 3.4, -52, { speed: 0.8 }); p.D.noise.make(12); p.hear(60, 5); p.run(8); p.D.noise.make(12); p.run(3); p.hear(40, 5); for (let i = 0; i < 4 && !p.S.did('3.3'); i++) { p.D.noise.make(12); p.run(12); p.hear(40, 5); } }); });
part('3.3hide', 3, () => { b12(() => { p.go(16.1, 0.3, -52, { speed: 0.8 }); p.hear(60, 12); }); });
part('3.4', 3, () => { start('3.4'); p.go(19, 11.6); const d = p.device('f9/archive', 'recorder'); p.D.use(d); p.hear(80, 5); });
part('3.5', 3, () => { start('3.5'); p.D.facts.add('main'); p.hear(30, 4); p.go(-8.4, 2.9); p.look(-8.4, -50.9, 1.5); p.hear(90, 5); p.ride('S', 'f1'); p.go(7, 7); p.hear(60, 5); p.run(175); p.hear(60, 5); });
part('3.6', 3, () => { start('3.6'); p.go(6.6, 7.2); p.hear(60, 5); });
const pool = (id) => { start(id); p.D.facts.add('main'); };
part('4.1', 3, () => { pool('4.1'); p.run(3); p.go(5, 5); p.go(3.4, 9.4); p.look(3.4, -45.6, 14); p.hear(60, 4); p.run(6); p.look(4.2, -45.6, 17); p.hear(60, 6); p.run(10); p.hear(90, 6); });
part('4.4', 3, () => { pool('4.4'); p.D.use(p.device('f8/children', 'recorder')); p.hear(60, 4); start('4.4a'); p.D.use(p.device('f8/observation', 'recorder')); p.hear(60, 4); p.read('poolback'); p.device('f8/pool', 'switch').set(false); p.hear(30, 5); });
part('4.5', 3, () => { pool('4.5'); p.D.been['f8/children'] = 5; p.run(40); p.look(0, -45, 14); p.hear(90, 12); p.ride('P', 'f1'); p.D.taken.add('keys-seven'); p.go(3, 6); p.hear(60, 25); });
part('4.5b', 3, () => { pool('4.5'); p.D.been['f8/children'] = 5; p.P.pos.set(3, -45.5, 8); p.run(60); p.hear(90, 12); });
part('E6', 3, () => { start('E6'); p.go(0.7, 15.6); p.hear(20, 3); p.go(0.6, 20.6); p.hear(30, 4); p.go(-0.2, 21.4); p.look(-0.6, -37.4, 23); p.hear(90, 14); });
part('5.2', 4, () => { start('5.2'); p.run(2); p.read('diary'); p.hear(120, 6); });
part('5.3', 4, () => { start('5.3'); p.D.use(p.device('f10/recording', 'recorder')); p.hear(60, 4); });
part('5.3a', 4, () => { start('5.3a'); p.P.pos.set(-11, -58.5, 10); p.go(-9, 8.4); p.go(-6, 8.4); p.go(-3, 8.4); p.go(-3, 10.8); p.go(-9, 10.8); p.run(3); });
part('5.4', 4, () => { start('5.4'); p.go(6.9, 11); p.look(6.9, -57, 0); p.run(4); p.go(6.9, 5); p.hear(40, 4); p.go(11, 0.1); p.run(2); p.run(30, () => p.S.cast.get('duty')); const d = p.S.cast.get('duty'); if (d) p.look(d.pos.x, -57, d.pos.z); p.hear(40, 5); });
part('5.5', 4, () => { start('5.5'); p.P.pos.set(16, -58.5, 1.2); p.run(4); p.go(18.8, -0.6); p.look(20, -56.8, -0.6); p.hear(90, 5); p.run(9); });
part('6.1', 4, () => { start('6.0'); p.run(3); p.go(24.6, 3); p.run(20); p.run(110); p.hear(90, 6); });
part('6.2', 4, () => { start('6.2'); p.D.facts.add('old'); p.D.refresh(); p.go(25.2, 11); p.run(3); let l = p.H.lifts.O; p.go(l.x, l.z); p.P.pos.set(l.x, l.y, l.z); p.hear(30, 3); l = p.H.lifts.O; const b = l.buttons.find((q) => q.stop.n === 0), w = l.group.localToWorld(p.P.pos.clone().set(...b.p)); p.look(w.x, w.y, w.z); p.hear(30, 3); for (let i = 0; i < 4 && p.H.area === 'f11'; i++) { l = p.H.lifts.O; p.D.lift(l, l.stops.find((q) => q.n === 0)); p.hear(60, 9); } p.go(l.out(0, 1.6)[0], l.out(0, 1.6)[1]); p.hear(60, 5); });
const zero = (f) => { start('6.3'); p.run(1); p.hear(60, 4); { const l = p.H.lifts.O, e = l.out(0, 1.6); p.P.pos.set(e[0], l.y, e[1]); p.run(0.5); } const Z = () => p.H.zero.pieces, find = (k) => { for (const q of Z()) for (const R of p.H.layout.areas.get(q.area).rooms) if (typeof k === 'string' ? R.furnish === k : k.test(R.furnish ?? '')) return R; }, onto = (k, max = 14) => { for (let i = 0; i < max; i++) { const R = find(k); if (R) { const c = R.cells.at(-1), L = p.H.layout.links; void L; return go(R); } const a = p.H.area, i0 = Z().findIndex((q) => q.area === a), n = Z()[i0 + 1]; const w = p.H.layout.rooms.get(n.area + '/way'), c = w.cells.at(-1); p.go((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2); p.run(0.3); } check(false, 'no way to ' + k); }, go = (R) => { const d = R.things?.devices; void d; const c = R.cells.at(-1), q = [[0.5, 0.5], [0.35, 0.5], [0.65, 0.5], [0.5, 0.35], [0.5, 0.65], [0.3, 0.3], [0.7, 0.7]]; for (const [a, b] of q) if (p.go(c.x0 + (c.x1 - c.x0) * a, c.z0 + (c.z1 - c.z0) * b)) return R; const e = R.cells[0]; return p.go((e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2) && R; }; f({ find, onto, go, Z }); };
part('6.4', 4, () => zero(({ onto }) => { const R = onto('418'); p.S.v.wake418 = 1; p.hear(60, 4); p.S.v.wake418 = 1; p.hear(20, 3); const R2 = onto('713'); p.read('teamphoto'); p.ui; p.hear(30, 3); const n = onto('713-next'); p.hear(70, 4); const w = p.H.layout.rooms.get(p.H.area + '/way'); }));
const back = () => { let g = 0; while (g++ < 40) { const l = p.H.lifts.O, Z = p.H.zero.pieces, i = Z.findIndex((q) => q.area === p.H.area); if (Z[i]?.type === 'hall') { const e = l.out(0, 1.5); p.go(e[0], e[1], -78, { speed: 3.4 }); p.P.pos.set(l.x, l.y, l.z); p.run(0.3); return true; } const q = Z[i - 1], w = p.H.layout.rooms.get(q.area + '/way'), c = w.cells[0], c1 = w.cells.at(-1); p.go((c1.x0 + c1.x1) / 2, (c1.z0 + c1.z1) / 2, -78, { speed: 3.4 }); p.go((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2, -78, { speed: 3.4 }); p.run(0.2); } return false; };
part('6.6', 4, () => { start('6.6'); p.run(1); p.hear(120, 1.2); const t = p.G.time; const d = back(); p.hear(150, 3); let l = p.H.lifts.O; p.look(l.out(0, -1)[0], l.y + 1.7, l.out(0, -1)[1]); p.hear(90, 8); p.run(60, () => (l = p.H.lifts.O).at.area === 'f1' && l.state === 'idle'); const e = l.out(0, 1.6); p.P.pos.set(e[0], 0, e[1]); p.run(2); check(p.go(5.6, 6.6), 'no way to the desk'); p.hear(20, 3); p.read('register2'); p.run(1); p.D.ui.busy = false; p.run(16); p.D.use(p.S.device('f1/lobby', 'phone')); p.hear(60, 3); p.look(14, 1.8, 17); p.hear(30, 40); check(p.G.over, 'the end does not come'); p.run(20); check(p.G.over?.step >= 2, 'the last screen does not come'); });
part('7.2', 4, () => { start('7.2'); p.run(3); p.go(5.6, 6.6); p.run(100); p.D.use(p.S.device('f1/lobby', 'phone')); p.hear(60, 4); });

// ---------------- the opening ----------------
// of the two talks for who looks round only one is played: Sara's, or Elliot's if he looks at him
for (const him of [0, 1]) part(him ? '0.1b' : '0.1', 1, () => { const q = start('0.1', 5, { dt: 1 / 30 }); for (let t = 0; t < 300 && q.G.film; t += q.dt) { q.step(); if (q.G.film && t < 110) { if (him) { const F = q.G.film, h = q.P.pos.clone().set(0.37, 1.24, 0.1).applyMatrix4(F.car.matrixWorld), e = F.eyePos; q.P.yaw = Math.atan2(e.x - h.x, e.z - h.z) + Math.sin(t * 9) * 0.12; q.P.pitch = 0; } else q.P.yaw += Math.sin(t * 2) * 0.05; } } check(!q.G.film, 'the drive never ends'); check(q.S.area === 'out', 'they do not arrive'); q.run(4); });
part('0.2', 1, () => { start('0.2'); p.run(8); p.look(14, 6, 21); p.run(5); p.go(14, 18.6); p.hear(60); p.go(9, 6.9); p.look(3.7, 1.5, 6.9); p.hear(150, 16); p.look(20, 1, 6.9); p.run(2); p.go(5.8, 6.6); p.hear(30, 9); p.go(20.8, -3.2); p.hear(40, 12); check(p.take('folder'), 'no folder'); p.hear(60, 9); const X = p.D.director; X.flags.flap = 1; X.used['MAP-1'] = 1; p.hear(30, 9); p.go(3, -4); p.hear(90, 15); p.go(3, -1); p.run(125); p.go(0, -5); p.hear(40, 7); check(p.ride('P', 'f9'), 'the lift does not get there'); p.hear(20, 4); });
part('0.2 doors', 1, () => { start('0.2'); p.run(8); p.look(14, 1.6, 21); p.hear(20, 5); p.look(14, 0, 60); p.run(75); p.hear(20, 5); });
part('0.3 back', 1, () => { start('0.2'); p.D.director.flags.regline = 1; const S = p.S; S.done['0.3 line'] = S.done['0.3'] = 1; p.go(9, 6.9); p.read('register1'); p.run(1); p.D.ui.busy = false; p.hear(30, 9); });
// ---------------- short returns ----------------
part('1.1 look', 1, () => { start('1.1'); p.run(1); const l = p.H.lifts.P; p.P.pos.set(l.x, l.y, l.z); p.run(1); p.D.lift(l, l.stops.find((s) => s.area === 'f9')); for (let t = 0; t < 70; t += p.dt) { p.look(l.x, l.y + 2.25, l.z + (l.out(0, 1)[1] > l.z ? 0.8 : -0.8)); p.step(); } });
part('1.2 sign', 1, () => { start('1.2'); p.hear(30, 5); p.read('nopower'); p.run(1); p.D.ui.busy = false; p.hear(30, 5); });
part('1.3 back', 1, () => { start('1.3'); p.go(7, 4.6); p.read('log'); p.D.ui.busy = false; p.hear(40, 5); p.D.read.add('seen:logback'); p.hear(15, 5); });
part('1.5 again', 1, () => { start('1.5'); p.go(-0.6, 3); p.hear(40, 5); p.go(0.1, 4.0); p.look(0.95, -50.5, 4.4); p.hear(50, 5); p.go(8, -0.6); p.run(30); p.go(0.1, 4.0); p.look(0.95, -50.5, 4.4); p.hear(30, 8); });
// ---------------- E11 ----------------
const later = (id, scene, f, group = 5) => part('E11 ' + id, group, () => { start(scene); p.hear(40, 4); f(p.D, p.S); p.hear(60, 24); });
later('01', '2.5', (D) => { D.taken.add('photo-dinner'); }); later('02', '2.5', (D) => { jump(...mid('f5/ward')); p.run(1); D.been['f5/ward'] = 20; p.S.last = -99; }); later('03', '4.4', (D) => { D.been['f8/children'] = 30; }); later('04', '3.1', () => {}); later('05', '4.1', (D) => { jump(8, 0, 8); p.run(1); D.been['f1/lobby'] = 9; });
later('06', '2.5', (D, S) => { S.last = S.t - 400; }); later('08', '3.1', (D) => { D.read.add('security'); }); later('09', '2.5', (D, S) => { S.X.tries.a = 9; }); later('10', '4.1', (D) => { D.read.add('n6'); }); later('11', '3.4', (D) => { p.go(19, 11.6); D.been['f9/archive'] = 9; });
later('12', '2.5', (D) => { jump(28.4, 0, 6); p.run(1); D.been['f1/lobby'] = 9; }); later('13', '3.3', (D, S) => { D.facts.add('main'); S.v.mainAt = -99; S.done['3.2 laugh'] = 1; }); later('15', '2.5', (D, S) => { S.X.spookAt = S.X.t; S.last = -99; });
function jump(x, y, z) { p.H.place({ x, y, z, yaw: 0 }); }
function mid(id) { const R = p.H.layout.rooms.get(id) ?? (p.H.now(id.split('/')[0]), p.H.layout.rooms.get(id)), c = R.cells[0]; return [(c.x0 + c.x1) / 2, c.y, (c.z0 + c.z1) / 2]; }
part('6.3 radio', 5, () => zero(({ onto }) => { onto(/^z/); p.hear(60, 12); }));
part('6.5 bed', 5, () => zero(({ onto, go, Z }) => { onto('713'); p.read('teamphoto'); p.run(1); p.D.ui.busy = false; p.hear(30, 5); const n = onto('713-next'); p.hear(90, 6); void Z; const h = onto('713'), m = n.cells.at(-1), e = p.P.pos; void h; p.look(2 * e.x - (m.x0 + m.x1) / 2, -76.5, 2 * e.z - (m.z0 + m.z1) / 2); p.run(3); go(n); p.hear(40, 14); }));
// ---------------- the late scenes opened by themselves ----------------
for (const [id, sec] of [['6.4', 5], ['6.5', 5], ['6.7', 20], ['7.1', 60], ['7.3', 20]]) part(id + ' direct', 5, () => { start(id); p.run(sec); p.hear(60, 4); });

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const want = process.argv.slice(2); for (const q of PARTS) { if (want.length && !want.includes(q.name) && !want.includes('#' + q.group)) continue; const t = Date.now(); let o = { lines: [], bad: [] }; try { o = play(q); } catch (e) { console.log(q.name, 'ERROR', e.stack.split('\n').slice(0, 4).join('\n')); } console.log(`${q.name} (${((Date.now() - t) / 1000).toFixed(1)} s) ${o.bad.length ? 'BAD ' + o.bad.join('; ') : ''}: ${o.lines.join(' ')}`); } }
