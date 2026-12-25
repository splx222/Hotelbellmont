// The way a body takes: a smooth line in the air along ceilings, walls and floors, through vents and gaps, with a side that is
// turned to the surface at every point. It can grow at both ends, because the Guest does not turn round (D2, point 6).
import * as THREE from 'three';

export const STEP = 0.04; const V = () => new THREE.Vector3(), D = Math.PI / 180, _a = V(), _b = V(), _c = V(), _d = V(), _q = new THREE.Quaternion();
const spot = (p) => ({ p: p.clone(), t: V(), b: V(), want: null, ride: 0.2, tight: 0, s: 0 });
export class Track {
  // first: a point { p, n (away from the surface), ride, tight }
  constructor(surface, o = {}) { this.S = surface; this.o = { twist: 130, ...o }; this.q = []; }
  get from() { return this.q[0].s; } get to() { return this.q.at(-1).s; }
  // points: [{ p, n, ride = how far the spine keeps from the surface, tight = 0..1, clear = how near anything else may come }] along the way
  // end = 1: put on in front, -1: at the tail
  // soft: how far the end may still move (not where the body already is)
  grow(points, end = 1, soft = 0) {
    const Q = this.q; let back = Math.min(Math.floor(soft / STEP), Q.length - 3); const open = back > 0 ? (end > 0 ? Q.splice(-back) : Q.splice(0, back).reverse()) : []; const old = Q.length ? (end > 0 ? Q.at(-1) : Q[0]) : null, way = points.map((k) => ({ c: k.p.clone().addScaledVector(k.n, k.off ?? k.ride ?? 0.2), n: k.n, ride: k.ride ?? 0.2, tight: k.tight ?? 0, pin: k.pin ?? 0 })); const seam = open.at(-1) ?? old; if (seam) way.unshift({ c: seam.p.clone(), n: seam.want ? seam.want.clone().negate() : seam.b.clone().negate(), ride: seam.ride, tight: seam.tight, pin: 0 });
    const fresh = open.map((e) => { const k = spot(e.p); k.want = e.want; k.ride = e.ride; k.tight = e.tight; k.pin = e.pin; return k; }); for (let i = 0; i < way.length - 1; i++) { const a = way[i], b = way[i + 1], l = a.c.distanceTo(b.c), n = Math.max(1, Math.round(l / STEP)); if (l < 1e-4) continue; for (let k = i ? 0 : old ? 1 : 0; k < n; k++) { const u = k / n, e = spot(_a.lerpVectors(a.c, b.c, u)); e.ride = a.ride + (b.ride - a.ride) * u; e.tight = a.tight + (b.tight - a.tight) * u; e.want = a.n.clone().lerp(b.n, u).negate(); e.pin = !k && a.pin ? a.c : null; fresh.push(e); } } { const z = way.at(-1), e = spot(z.c); e.ride = z.ride; e.tight = z.tight; e.want = z.n.clone().negate(); fresh.push(e); }
    const was = open.map((e) => e.p.clone());
    // it settles like a rubber band: short, round, and nowhere nearer to anything than its thickness
    const lead = old ? (end > 0 ? Q.slice(-2) : Q.slice(0, 2).reverse()) : [], L = [...lead, ...fresh], fix = lead.length; const w = L.map((e) => e.ride);
    for (let i = 0; i < L.length; i++) { let m = L[i].ride; for (let k = -6; k <= 6; k++) { const e = L[i + k]; if (e) m = Math.min(m, e.ride + Math.abs(k) * STEP * 0.7); } w[i] = m; }
    const N = 110; for (let r = 0; r < N; r++) { const end = r > N - 30, j = end ? 1 + (r % 2) : [8, 5, 3, 2][r % 4], side = r % 7 === 3 && !end; for (let i = Math.max(fix, 1); i < L.length - 1; i++) { const e = L[i], k = Math.min(j, i, L.length - 1 - i); e.p.lerp(_a.addVectors(L[i - k].p, L[i + k].p).multiplyScalar(0.5), 0.55); if (e.pin) e.p.lerp(e.pin, end ? 0.12 : 0.3); if (r < 3 || (!end && r % 2)) continue; this.push(e.p, Math.min(e.ride, w[i]) * (e.tight > 0.5 ? 1 : 0.96), end ? 0.45 : 1); if (side && e.tight < 0.3) this.middle(L, i); } }
    const G = 20; for (let i = 0; i < Math.min(G, open.length); i++) { const u = (i + 1) / G; L[fix + i].p.lerpVectors(was[i], L[fix + i].p, u * u * (3 - 2 * u)); } // where the old way ends it leaves in the same direction
    // laid out in even steps; no joint of the spine may bend further than 35 degrees (D2), so sharp places are ironed out, and laid out again
    let line = L.slice(Math.max(0, fix - 1)), even = this.lay(line); const lo = lead; for (let r = 0; r < 60; r++) { const E = [...lo, ...even]; let n = 0; for (let i = 2; i < E.length - 2; i++) { const e = E[i], a = E[i - 2].p, b = E[i + 2].p; if (_a.subVectors(e.p, a).angleTo(_d.subVectors(b, e.p)) < 0.62) continue; n++; for (let k = -2; k <= 2; k++) { const m = i + k; if (m < Math.max(1, lo.length) || m > E.length - 2) continue; E[m].p.lerp(_a.addVectors(E[m - 1].p, E[m + 1].p).multiplyScalar(0.5), 0.6); } this.push(e.p, e.ride * 0.9, 0.3); } if (!n) break; if (r % 6 === 5) even = this.lay(fix ? [L[fix - 1], ...even] : even); }
    even = this.lay(fix ? [L[fix - 1], ...even] : even); line = fix ? line : even.length ? [L[0]] : line;
    if (!old) { const e = spot(line[0].p); Object.assign(e, { ride: line[0].ride, tight: line[0].tight, want: line[0].want.clone() }); even.unshift(e); }
    let s = old ? old.s : 0; for (const e of even) { if (e !== even[0] || old) s += end * STEP; e.s = s; } const at = end > 0 ? Q.length : even.length; if (end > 0) Q.push(...even); else Q.unshift(...even.reverse()); this.frame(end > 0 ? Math.max(0, at - 1) : at, end); return this;
  }
  lay(line) { const even = []; let left = STEP; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], l = a.p.distanceTo(b.p); let d = left; while (d <= l) { const u = d / l, e = spot(_a.lerpVectors(a.p, b.p, u)); e.ride = a.ride + (b.ride - a.ride) * u; e.tight = a.tight + (b.tight - a.tight) * u; e.want = (a.want ?? a.b).clone().lerp(b.want ?? b.b, u); even.push(e); d += STEP; } left = d - l; } return even; }
  // room on both sides for elbows and knees: away from walls it doesn't hold on to
  middle(L, i) { const e = L[i], t = _c.subVectors(L[i + 1].p, L[i - 1].p).normalize(); _d.crossVectors(t, e.want); if (_d.lengthSq() < 0.2) return; _d.normalize(); const far = 0.75, a = this.S.ray(e.p, _d, far) ?? far, b = this.S.ray(e.p, _a.copy(_d).negate(), far) ?? far; if (a < far || b < far) e.p.addScaledVector(_d, (a - b) * 0.2 * (1 - e.tight / 0.3)); }
  push(p, r, by = 1) { for (let k = 0; k < (by < 1 ? 1 : 2); k++) { const d = this.S.near(p, r, _b); if (d === null || d < 1e-5) return; p.addScaledVector(_c.subVectors(p, _b).multiplyScalar(1 / d), (r - d) * by); } }
  // tangents, and the side turned to the surface: carried along without turning, and only slowly drawn towards where the surface is
  frame(i0, end) {
    const Q = this.q, n = Q.length; const lo = end > 0 ? i0 : 0, hi = end > 0 ? n - 1 : i0; for (let i = Math.max(0, lo - 1); i <= Math.min(n - 1, hi + 1); i++) Q[i].t.subVectors(Q[Math.min(n - 1, i + 1)].p, Q[Math.max(0, i - 1)].p).normalize();
    const seq = []; if (end > 0) for (let i = i0; i < n; i++) seq.push(i); else for (let i = i0; i >= 0; i--) seq.push(i); let prev = Q[seq[0]]; if (prev.b.lengthSq() < 0.5) this.flat(prev, prev.want); const T = this.o.twist * D * STEP;
    for (const i of seq.slice(1)) { const e = Q[i]; _q.setFromUnitVectors(prev.t, e.t); e.b.copy(prev.b).applyQuaternion(_q); this.flat(e, e.b); if (e.want) { _a.copy(e.want).addScaledVector(e.t, -e.want.dot(e.t)); const l = _a.length(); if (l > 0.25) { _a.multiplyScalar(1 / l); const an = Math.atan2(_b.crossVectors(e.b, _a).dot(e.t), e.b.dot(_a)); e.b.applyAxisAngle(e.t, Math.max(-T, Math.min(T, an)) * Math.min(1, l * 1.4)); } } prev = e; }
  }
  flat(e, v) { e.b.copy(v).addScaledVector(e.t, -v.dot(e.t)); if (e.b.lengthSq() < 1e-6) e.b.set(0, 1, 0).addScaledVector(e.t, -e.t.y); e.b.normalize(); }
  // the point s metres along: { p, t, b, l (its left), tight, ride }
  at(s, out = { p: V(), t: V(), b: V(), l: V() }) {
    const Q = this.q, f = (s - Q[0].s) / STEP, i = Math.max(0, Math.min(Q.length - 2, Math.floor(f))), u = f - i, a = Q[i], b = Q[i + 1], k = Math.max(0, Math.min(1, u)); out.p.copy(a.p).addScaledVector(_d.subVectors(b.p, a.p), u); out.t.copy(a.t).lerp(b.t, k).normalize(); out.b.copy(a.b).lerp(b.b, k); out.b.addScaledVector(out.t, -out.b.dot(out.t)).normalize(); out.l.crossVectors(out.t, out.b); out.tight = a.tight + (b.tight - a.tight) * k; out.ride = a.ride + (b.ride - a.ride) * k; return out;
  }
  pos(s, out) { const Q = this.q, f = (s - Q[0].s) / STEP, i = Math.max(0, Math.min(Q.length - 2, Math.floor(f))), a = Q[i].p, b = Q[i + 1].p, u = f - i; return out.set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u); }
  // where the point w is, seen from the way: [metres along, to its left, towards the surface]; searched near s
  locate(w, s, reach = 1.6) { const Q = this.q, i0 = Math.max(0, Math.floor((s - reach - Q[0].s) / STEP)), i1 = Math.min(Q.length - 1, Math.ceil((s + reach - Q[0].s) / STEP)); let best = null, m = 1e9; for (let i = i0; i <= i1; i++) { const d = Q[i].p.distanceToSquared(w); if (d < m) { m = d; best = Q[i]; } } _a.subVectors(w, best.p); return [best.s + _a.dot(best.t), _a.dot(_b.crossVectors(best.t, best.b)), _a.dot(best.b)]; }
  trim(a, b) { const Q = this.q; let i = 0; while (i < Q.length - 3 && Q[i + 1].s < a) i++; if (i > 50) Q.splice(0, i); let j = Q.length - 1; while (j > 3 && Q[j - 1].s > b) j--; if (Q.length - 1 - j > 50) Q.length = j + 1; }
}
