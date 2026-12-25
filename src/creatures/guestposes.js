// The shapes the Guest can take (D2, "poses to blend into"). Each is worked out for the place it stands in, never a stored picture: the
// spine is a line of points from the hips to the shoulders with the side its belly is on, hands and feet hold real points or hang.
// at = { p: a point on the floor (or as said), yaw: where it faces, H: the height of the ceiling above p }. Its own left is +x, ahead is +z.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = Math.PI / 180, UP = V(0, 1, 0), ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const local = (at) => { const q = new THREE.Quaternion().setFromAxisAngle(UP, at.yaw ?? 0); return { p: (x, y, z) => V(x, y, z).applyQuaternion(q).add(at.p), d: (x, y, z) => V(x, y, z).applyQuaternion(q).normalize() }; };
const line = (L, list) => list.map(([p, b]) => ({ p: L.p(...p), b: L.d(...b) }));
const both = (names, f) => Object.fromEntries(names.flatMap((n) => [1, -1].map((s) => [n + (s > 0 ? 'L' : 'R'), f(s)])));
// a body that listens looks at something: `see` is what (the eye of whoever is there), `low` the point it looked at before
const look = (c, from, to, k) => { (c.gaze ??= V()).lerpVectors(from, to ?? from, k); };
const hanging = (L, s, [x, y, z], n = [s, 0, 0], f = [0, -1, 0.06]) => ({ free: L.p(x * s, y, z), f: L.d(...f), n: L.d(...n), k: 0.28, rate: 5 });
const foot = (L, s, x, z, out = 0.3) => ({ p: L.p(x * s, 0, z), n: L.d(0, 1, 0), f: L.d(out * s, 0, 1), k: 0.75 });

export const POSES = {
  // flat under a ceiling, 35 to 40 cm deep, the head bent over its own back
  ceiling(at) {
    const L = local(at), y = at.H - (at.drop ?? 0) - 0.13; return { flat: 1, spine: line(L, [[[0, y, -0.5], [0, 1, 0]], [[0.03, y - 0.006, -0.15], [0, 1, 0]], [[-0.02, y, 0.2], [0, 1, 0]], [[0, y - 0.01, 0.45], [0, 1, 0]]]),
      grips: { ...both(['A'], (s) => ({ p: L.p(0.76 * s, at.H, s > 0 ? 0.95 : 0.72), n: L.d(0, -1, 0), f: L.d(s * 0.7, 0, 0.7), k: 0.25 })), ...both(['L'], (s) => ({ p: L.p(0.74 * s, at.H, s > 0 ? -0.78 : -1.02), n: L.d(0, -1, 0), f: L.d(s * 0.8, 0, -0.6), k: 0.25 })) }, poles: { ...both(['A'], (s) => L.d(s, -0.12, -0.6)), ...both(['L'], (s) => L.d(s, -0.12, 0.6)) },
      live: (c, dt, t, see) => { look(c, c.P.head.clone().addScaledVector(L.d(0, -1, 0.4), 2), see, ease((t - 1.2) / 2.6)); c.tilt = 0; } };
  },
  // wound round a pipe: at.p = a point on its middle line, at.r = how thick it is, ahead is across the pipe
  pipe(at) {
    const L = local(at), r = at.r, R = r + 0.115, P = (x, deg, q) => [x, Math.sin(deg * D) * q, Math.cos(deg * D) * q], n = 9, spine = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = 48 + 192 * u; return [P(-0.3 + 0.62 * u, a, R), [0, -Math.sin(a * D), -Math.cos(a * D)]]; });
    const hold = (x, deg, way = 1, k = 0.35) => ({ p: L.p(...P(x, deg, r)), n: L.d(...P(0, deg, 1)), f: L.d(0.25, Math.cos(deg * D) * way, -Math.sin(deg * D) * way), k });
    return { spine: line(L, spine), grips: { AL: hold(0.92, 75, 1), AR: hold(0.02, 80, 1), LL: hold(-0.2, 285, -1), LR: hold(-0.82, 110, 1) }, poles: { AL: L.d(0.5, 0.35, 0.9), AR: L.d(-0.3, 0.2, -1), LL: L.d(0.2, 0.1, 1), LR: L.d(-0.5, 0.45, 0.8) },
      live: (c, dt, t, see) => look(c, c.P.head.clone().addScaledVector(L.d(0, -1, 0.2), 2), see, 0.35 + 0.65 * ease((t - 1.5) / 3)) };
  },
  // folded into a duct with only the head out. at.p = the middle of the opening, on the ceiling; the duct runs backwards
  vent(at) {
    const L = local(at); return { crown: -1, spine: line(L, [[[0.03, 0.25, -0.72], [0, -1, 0]], [[-0.05, 0.31, -0.45], [0, -1, 0]], [[0.02, 0.32, -0.2], [0, -0.9, -0.4]], [[0, 0.2, -0.03], [0, -0.3, -1]], [[0, 0.0, 0.02], [0, 0.05, -1]]]),
      grips: { ...both(['A'], (s) => ({ p: L.p(0.17 * s, -0.018, 0.4), n: L.d(0, -1, 0), f: L.d(0.12 * s, 0, 1), k: 0.35 })), ...both(['L'], (s) => ({ p: L.p(0.3 * s, 0.04, s > 0 ? -1.75 : -1.95), n: L.d(0, 1, 0), f: L.d(0.1 * s, 0, -1), k: 0.2 })) }, poles: { ...both(['A'], (s) => L.d(s, 0.6, 0.3)), ...both(['L'], (s) => L.d(s, 0.1, 0)) },
      live: (c, dt, t, see) => { look(c, c.P.head.clone().addScaledVector(L.d(0, -0.7, 0.7), 2), see, ease((t - 1) / 2.2)); c.tilt = 0.35 * ease((t - 3.5) / 2); } };
  },
  // folded into a door frame: it blocks the way (C5.2). at.p = the middle of the sill, at.w = clear width, at.h = clear height, facing out
  frame(at) {
    const L = local(at), a = at.w / 2, h = at.h; return { spine: line(L, [[[-0.17, 0.66, -0.16], [0.35, 0, 1]], [[-0.24, 0.95, -0.25], [0.4, 0, 1]], [[-0.17, 1.24, -0.2], [0.2, -0.1, 1]], [[0.0, 1.48, -0.05], [0, -0.35, 1]]]),
      grips: { AL: { p: L.p(a, h - 0.32, 0), n: L.d(-1, 0, 0), f: L.d(0, 1, 0.25), k: 0.6 }, AR: { p: L.p(-0.22, h, 0), n: L.d(0, -1, 0), f: L.d(-0.4, 0, 1), k: 0.5 }, LL: { p: L.p(a, 0.62, 0.01), n: L.d(-1, 0, 0), f: L.d(0, -0.9, 0.4), k: 0.7 }, LR: { p: L.p(-a, 0.24, 0.02), n: L.d(1, 0, 0), f: L.d(0, -0.9, 0.4), k: 0.7 } },
      poles: { AL: L.d(0.1, -0.25, 1), AR: L.d(-0.35, -0.2, 1), LL: L.d(0, 0.5, 1), LR: L.d(-0.2, 0.6, 1) }, live: (c, dt, t, see) => { look(c, L.p(0, 0.3, 1.2), see, ease((t - 0.8) / 2.5)); c.tilt = -0.5 * ease((t - 3) / 3); } };
  },
  // on two legs in a corridor. From far off somebody stands there. Then the head comes up, and leans over (1.7, 2.4, 7.3)
  stand(at) {
    const L = local(at); return { spine: line(L, [[[0, 1.25, -0.04], [0, 0, 1]], [[0, 1.53, -0.12], [0, -0.05, 1]], [[0.01, 1.83, -0.11], [0, -0.25, 1]], [[0, 2.09, 0.03], [0, -0.45, 1]]]),
      grips: { ...both(['A'], (s) => hanging(L, s, [0.33, 0.83, 0.05])), ...both(['L'], (s) => foot(L, s, 0.14, s > 0 ? 0.2 : 0.13)) }, poles: { ...both(['A'], (s) => L.d(s * 0.5, 0, -1)), ...both(['L'], (s) => L.d(s * 0.15, 0, 1)) },
      live: (c, dt, t, see) => { look(c, L.p(0, 0.75, 0.75), see, ease((t - 2) / 3.6)); c.tilt = 0.6 * ease((t - 6.5) / 2.2); } };
  },
  // the same, and one arm goes up, slowly; the fingers are too long (2.4)
  raise(at) {
    const P = POSES.stand(at), L = local(at), g = P.grips.AR, from = g.free.clone(); g.rate = 9; const up = [[0, [-0.33, 0.83, 0.05]], [2.2, [-0.56, 1.35, 0.72]], [4.6, [-0.6, 2.08, 0.9]]]; P.poles.AR = L.d(-1, -0.7, -0.3);
    P.live = (c, dt, t, see) => { look(c, L.p(0, 1.2, 1.2), see, ease(t / 1.6)); c.tilt = 0.25 * ease((t - 4) / 2); let a = up[0], b = up[0]; for (let i = 1; i < up.length; i++) if (t >= up[i - 1][0]) { a = up[i - 1]; b = up[i]; } const e = ease((t - a[0]) / Math.max(0.01, b[0] - a[0])); g.free.copy(L.p(...a[1])).lerp(L.p(...b[1]), e); const k = ease(t / 4.6); g.f.copy(L.d(-0.12, -1 + 1.95 * k, 0.1 + 0.35 * Math.sin(k * Math.PI))); g.n.copy(L.d(-1 + k, 0, -k)); g.k = 0.28 - 0.25 * k; c.limbs.AR.spreadBy = 1.4 * k; }; void from; return P;
  },
  // on the floor on all four, the trunk nearly upright, the head on its side; then the mouth (E-UP, D4.4)
  fours(at) {
    const L = local(at); return { spine: line(L, [[[0, 0.62, -0.32], [0, 0, 1]], [[0.02, 0.92, -0.42], [0, 0, 1]], [[0, 1.2, -0.34], [0, -0.25, 1]], [[0, 1.42, -0.12], [0, -0.7, 0.8]]]),
      grips: { AL: { p: L.p(0.46, 0, 0.42), n: L.d(0, 1, 0), f: L.d(0.35, 0, 1), k: 1 }, AR: { p: L.p(-0.4, 0, 0.62), n: L.d(0, 1, 0), f: L.d(-0.25, 0, 1), k: 1 }, LL: { p: L.p(0.5, 0, -0.1), n: L.d(0, 1, 0), f: L.d(0.6, 0, 0.8), k: 1 }, LR: { p: L.p(-0.46, 0, -0.42), n: L.d(0, 1, 0), f: L.d(-0.8, 0, 0.6), k: 1 } }, poles: { ...both(['A'], (s) => L.d(s, 0.1, -0.55)), ...both(['L'], (s) => L.d(s, 0.9, 0.25)) },
      live: (c, dt, t, see) => { look(c, L.p(0, 1.2, 3), see, 1); c.tilt = (Math.PI / 2) * (0.75 + 0.25 * ease((t - 0.6) / 1.4)); c.openTo = t > 2.4 && t < 5.4 ? 1 : 0; } };
  },
  // sitting on the edge of a bed like anybody. at.h = how high the seat is
  sit(at) {
    const L = local(at), h = at.h; return { spine: line(L, [[[0, h + 0.14, -0.06], [0, 0, 1]], [[0, h + 0.42, -0.14], [0, 0, 1]], [[0, h + 0.7, -0.1], [0, -0.35, 1]], [[0, h + 0.94, 0.06], [0, -0.6, 1]]]),
      grips: { ...both(['A'], (s) => ({ free: L.p(0.19 * s, h + 0.4, 0.42), f: L.d(-0.12 * s, -0.35, 1), n: L.d(0, 1, 0.3), k: 0.1, rate: 5 })), ...both(['L'], (s) => foot(L, s, 0.17, 0.68, 0.15)) }, poles: { ...both(['A'], (s) => L.d(s, -0.2, -0.7)), ...both(['L'], (s) => L.d(s * 0.25, 1, 0.6)) },
      live: (c, dt, t, see) => { look(c, L.p(0, 0.35, 0.95), see, ease((t - 3) / 3)); c.tilt = 0; } };
  },
  // hanging from its feet, and the arms come down (C5.4)
  grab(at) {
    const L = local(at), H = at.H, wait = both(['A'], (s) => V(0.42 * s, H - 0.95, 0.28)), down = both(['A'], (s) => V(0.26 * s, H - 1.5, 0.86)), P = { spine: line(L, [[[0, H - 0.3, -0.52], [0, 1, 0.1]], [[0, H - 0.31, -0.24], [0, 1, 0.3]], [[0, H - 0.47, 0.02], [0, 0.6, 1]], [[0, H - 0.72, 0.13], [0, 0.1, 1]]]), grips: both(['L'], (s) => ({ p: L.p(0.42 * s, H, s > 0 ? -0.95 : -0.72), n: L.d(0, -1, 0), f: L.d(0.7 * s, 0, -0.7), k: 0.7 })), poles: { ...both(['A'], (s) => L.d(s, 0.4, -0.3)), ...both(['L'], (s) => L.d(s, -0.5, 0.4)) } };
    for (const k of ['AL', 'AR']) P.grips[k] = { free: L.p(...wait[k].toArray()), f: L.d(0, -0.2, 1), n: L.d(0, 1, 0), k: 0.6, rate: 9 };
    P.live = (c, dt, t, see) => { look(c, L.p(0, H - 1.6, 1.4), see, 1); c.tilt = 0; const e = ease((t - 1.6) / 1.5); for (const [k, s] of [['AL', 1], ['AR', -1]]) { const g = P.grips[k]; g.free.copy(L.p(...wait[k].toArray())).lerp(L.p(...down[k].toArray()), e); g.f.copy(L.d(-0.25 * s * e, -0.2 - 0.5 * e, 1)); g.n.copy(L.d(s * e, 1 - e * 0.8, 0)); g.k = 0.6 - 0.5 * e; c.limbs[k].spreadBy = 1.2 * e; } c.openTo = t > 2.8 && t < 5 ? 0.8 : 0; }; return P;
  },
  // the same, but the arms stay where they are: it has let itself down until its head is level with his (C5.2)
  hang(at) { const L = local(at), H = at.H, P = POSES.grab(at); P.live = (c, dt, t, see) => { look(c, L.p(0, H - 1.0, 2), see, ease((t - 0.6) / 2)); c.tilt = 0.4 * ease((t - 3) / 3); }; return P; },
  // at a gallop towards somebody (rush.js), on the floor or, with up = -1, over the ceiling. at.mover = { p, yaw, u: which part of the stride, up, H } is
  // moved from outside; everything else follows it
  rush(at) {
    const m = at.mover ?? { p: at.p, yaw: at.yaw ?? 0, u: 0, up: 1, H: at.H }, q = new THREE.Quaternion(), P = { spine: Array.from({ length: 4 }, () => ({ p: V(), b: V() })), grips: {}, poles: {} }; for (const k of ['AL', 'AR', 'LL', 'LR']) { P.grips[k] = { free: V(), f: V(), n: V(), k: 0.5, rate: 60 }; P.poles[k] = V(); }
    const pt = (v, x, y, z) => v.set(x, m.up > 0 ? y : m.H - y, z).applyQuaternion(q).add(m.p), dir = (v, x, y, z) => v.set(x, y * m.up, z).applyQuaternion(q).normalize();
    const set = () => { q.setFromAxisAngle(UP, m.yaw); const a = m.u * Math.PI * 2, b = 0.1 * Math.sin(a), w = 0.07 * Math.sin(a * 0.5); [[0, 0.74 + b, -0.6], [w, 0.92 - b, -0.24], [-w, 0.88 + b * 0.6, 0.12], [0, 0.78 - b * 0.4, 0.46]].forEach((p, i) => { pt(P.spine[i].p, ...p); dir(P.spine[i].b, 0, -1, i === 3 ? 0.35 : 0); });
      for (const [k, s, f] of [['AL', 1, 0], ['AR', -1, 0.95]]) { const c = a + f, g = P.grips[k]; pt(g.free, 0.4 * s, Math.max(0.03, 0.5 * Math.sin(c)), 0.6 + 0.78 * Math.cos(c)); dir(g.f, 0.12 * s, -0.25 + 0.5 * Math.max(0, Math.sin(c)), 1); dir(g.n, 0, 1, 0.1); dir(P.poles[k], 0.9 * s, 0.75, -0.6); }
      for (const [k, s, f] of [['LL', 1, 2.5], ['LR', -1, 3.3]]) { const c = a + f, g = P.grips[k]; pt(g.free, 0.42 * s, Math.max(0.03, 0.4 * Math.sin(c)), -0.5 + 0.72 * Math.cos(c)); dir(g.f, 0.2 * s, -0.2, 1); dir(g.n, 0, 1, 0); dir(P.poles[k], 0.9 * s, 0.9, 0.35); } };
    set(); P.live = (c, dt, t, see) => { set(); P.line = null; if (see) look(c, see, see, 1); c.tilt = 0.3 * Math.sin(m.u * Math.PI); c.openTo = 1; }; return P;
  },
  // close to somebody, bent down to the level of their eyes, and the mouth opens
  mouth(at) {
    const L = local(at); return { spine: line(L, [[[0, 1.0, -0.42], [0, 0.1, 1]], [[0, 1.3, -0.44], [0, 0, 1]], [[0.01, 1.58, -0.36], [0, -0.05, 1]], [[0, 1.82, -0.2], [0, -0.25, 1]]]),
      grips: { AL: hanging(L, 1, [0.44, 0.6, 0.1]), AR: hanging(L, -1, [0.46, 0.62, -0.02]), ...both(['L'], (s) => foot(L, s, 0.2, s > 0 ? 0.05 : -0.42)) }, poles: { ...both(['A'], (s) => L.d(s, 0.1, -0.8)), ...both(['L'], (s) => L.d(s * 0.4, 0, 1)) },
      live: (c, dt, t, see) => { look(c, L.p(0, 1.5, 2), see, 1); c.tilt = 0.12 * Math.sin(t * 0.5); c.openTo = Math.max(0, Math.sin(t * 0.9 - 0.9)) > 0.15 ? 1 : 0; } };
  },
};
