// How a hand can be held: for the thumb three angles at its root and two joints, for every other finger how far it is spread and three
// joints. And how a hand closes round a thing: every finger goes on until it touches it (fit), so nothing hovers and nothing is cut.
import * as THREE from 'three';

const CURL = [[0.88, 0.09, -0.07, 0.07], [1.0, 0.09, 0, 0.02], [1.04, 0.11, 0.04, -0.05], [1.1, 0.14, 0.1, -0.12]]; // index to little: how eagerly it closes, its bend at rest, how its spread is drawn in when open and when closed
const mix = (a, b, k) => a + (b - a) * k, ease = (x) => x * x * (3 - 2 * x), sat = (x) => Math.max(0, Math.min(1, x));
const OPEN = [0, 0.12, -0.1, 0.12, 0.1], SHUT = [-0.08, -0.24, 0.6, 0.5, 0.75];
export const thumb = (k) => OPEN.map((a, i) => mix(a, SHUT[i], ease(sat(k))));
const finger = (i, g) => { const q = sat(g * CURL[i][0]); return [CURL[i][2] + (CURL[i][3] - CURL[i][2]) * ease(sat(q * 1.5)), CURL[i][1] + q * 1.12, 0.12 + q * 1.5, 0.08 + q * 0.9]; };
// g: one amount for all fingers, or [index, middle, ring, little]
export const curl = (g, t = Array.isArray(g) ? g[0] : g) => [Array.isArray(t) ? t : thumb(t), ...[0, 1, 2, 3].map((i) => finger(i, Array.isArray(g) ? g[i] : g))];
export const SHAPES = {
  rest: curl([0.18, 0.24, 0.3, 0.36], 0.25), open: curl(0.03, 0.05), flat: curl([0, 0, 0.02, 0.05], 0.1), reach: curl([0.1, 0.12, 0.16, 0.22], 0.12), fist: curl(0.95, 0.9),
  point: [thumb(0.7), [0, 0.04, 0.1, 0.06], finger(1, 0.62), finger(2, 0.74), finger(3, 0.8)],
  pinch: [[-0.05, 0.02, 0.36, 0.3, 0.35], [0.02, 0.62, 0.62, 0.3], [0, 0.72, 0.72, 0.36], [-0.02, 0.86, 0.8, 0.42], [-0.05, 0.95, 0.86, 0.46]],
  hook: [thumb(0.35), [0, 0.3, 1.15, 0.7], [0, 0.32, 1.2, 0.7], [0, 0.34, 1.2, 0.72], [0, 0.38, 1.2, 0.75]],
  bar: [thumb(0.78), [0.02, 0.62, 1.2, 0.6], [0.01, 0.68, 1.25, 0.62], [-0.02, 0.74, 1.28, 0.64], [-0.06, 0.82, 1.3, 0.66]],
  knob: [[0, 0.05, 0.2, 0.42, 0.5], [0.1, 0.42, 0.62, 0.42], [0.02, 0.4, 0.66, 0.44], [-0.06, 0.46, 0.68, 0.46], [-0.14, 0.56, 0.7, 0.48]],
  sheet: [[-0.16, -0.1, 0.5, -0.1, -0.3], ...curl([0.06, 0.06, 0.08, 0.12]).slice(1)], // a paper: fingers behind it, the thumb along its margin
  pencil: [[-0.02, 0.0, 0.42, 0.42, 0.45], [0.02, 0.74, 0.66, 0.3], [0, 0.88, 0.88, 0.44], [-0.02, 1.02, 1.1, 0.6], [-0.06, 1.1, 1.2, 0.62]],
};
export const blend = (a, b, k, out) => { for (let f = 0; f < 5; f++) for (let i = 0; i < a[f].length; i++) out[f][i] = mix(a[f][i], b[f][i], k); return out; };
export const copy = (a) => a.map((f) => [...f]);

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _e = new THREE.Euler();
// the shape on the bones. s = 1 right, -1 left
export function apply(M, S, s) {
  const T = M.digits[0]; _e.set(S[0][0], s * S[0][1], s * S[0][2]); T[0].b.quaternion.setFromEuler(_e).multiply(T[0].bind); for (const j of [1, 2]) T[j].b.quaternion.copy(T[j].base).multiply(_q.setFromAxisAngle(X, -S[0][2 + j]));
  for (let f = 1; f < 5; f++) { const D = M.digits[f], a = S[f]; D[0].b.quaternion.setFromAxisAngle(Y, s * a[0]).multiply(D[0].base).multiply(_q.setFromAxisAngle(X, -a[1])); for (const j of [1, 2]) D[j].b.quaternion.copy(D[j].base).multiply(_q.setFromAxisAngle(X, -a[1 + j])); }
}
// where the joints and the tip of a finger are, in the hand's space
const P = [0, 1, 2, 3].map(() => new THREE.Vector3());
export function chain(M, f, S, s, out = P) {
  const D = M.digits[f], a = S[f]; _r.identity(); out[0].copy(D[0].at); for (let j = 0; j < 3; j++) { if (f === 0 && j === 0) { _e.set(a[0], s * a[1], s * a[2]); _q.setFromEuler(_e).multiply(D[0].bind); } else if (f === 0) _q.copy(D[j].base).multiply(new THREE.Quaternion().setFromAxisAngle(X, -a[2 + j])); else { _q.copy(D[j].base).multiply(new THREE.Quaternion().setFromAxisAngle(X, -a[1 + j])); if (j === 0) _q.premultiply(new THREE.Quaternion().setFromAxisAngle(Y, s * a[0])); }
    _r.multiply(_q); const n = out[j + 1]; if (j < 2) n.copy(D[j + 1].at); else n.set(0, 0, -(M.tip[f + 1] - 0.006)); n.applyQuaternion(_r).add(out[j]); } return out;
}
const PAD = [0.0088, 0.0074, 0.0076, 0.0072, 0.0062], _p = new THREE.Vector3();
// closes the hand from shape A towards shape B until each finger lies on the thing. near(point) = how far the thing's skin is from a point of the hand's space
export function fit(M, s, A, B, near, only = [0, 1, 2, 3, 4]) {
  const S = copy(A), N = 26; const touches = (f, from) => { const c = chain(M, f, S, s); for (let j = from; j < 3; j++) for (const u of j === 2 ? [0.35, 0.7, 1] : [0.35, 0.7, 0.98]) { _p.lerpVectors(c[j], c[j + 1], u); if (near(_p) < PAD[f] * (j === 0 ? 1.12 : 1)) return true; } return false; };
  for (const f of only) { if (f === 0) { let k = 0; for (; k <= N; k++) { for (let i = 0; i < 5; i++) S[0][i] = mix(A[0][i], B[0][i], k / N); if (touches(0, 0)) break; } for (const i of [3, 4]) for (let n = 0; n < 14 && !touches(0, i - 2); n++) S[0][i] += 0.05; if (k > N) S[0][4] = Math.min(S[0][4], B[0][4] + 0.4); continue; }
    S[f][0] = B[f][0]; for (const j of [1, 2, 3]) { const a = A[f][j], b = Math.max(a, B[f][j]) + (j === 1 ? 0.15 : 0.45); for (let k = 0; k <= N; k++) { S[f][j] = mix(a, b, k / N); if (touches(f, j - 1)) { S[f][j] = mix(a, b, Math.max(0, k - 0.5) / N); break; } } } }
  return S;
}
