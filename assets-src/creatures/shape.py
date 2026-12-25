# Bodies that never were anybody's: grown out of soft solid shapes (cones, balls) that melt into each other, cut into a skin of
# triangles, thinned by Blender, painted point by point. Axes here are the game's own: x = its left, y = up, z = its front. Metres.
import sys, os, math, numpy as np, bpy
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'people', 'pipeline'))
import core
from core import unit, smooth, HEX, noise, fbm, Part, Atlas, glb, picture
core.OUT = os.path.join(HERE, '..', '..', 'src', 'creatures', 'models')
A = lambda *v: np.array(v, float)

class Flesh:  # a list of soft solids; .d(points) = distance to the skin, below 0 inside
    def __init__(s): s.P = []
    def _add(s, f, c, r, k, cut, fine): s.P.append((f, np.array(c, float), float(r), k, cut, fine)); return s
    def cone(s, a, b, ra, rb=None, k=.02, flat=None, cut=False, fine=False):  # flat = (direction, share of the thickness left)
        a, b = A(*a), A(*b); rb = ra if rb is None else rb; ab = b - a; L = max(ab @ ab, 1e-12)
        if flat: ax = unit(A(*flat[0])); q = 1 / flat[1] - 1
        def f(p):
            d = p - a; t = np.clip((d @ ab) / L, 0, 1); e = d - t[:, None] * ab
            if flat: e = e + (e @ ax)[:, None] * ax * q
            return (np.sqrt((e * e).sum(1)) - (ra + (rb - ra) * t)) * (flat[1] ** .5 if flat else 1)
        return s._add(f, (a + b) / 2, np.sqrt(L) / 2 + max(ra, rb), k, cut, fine)
    def ell(s, c, r, k=.02, R=None, cut=False, fine=False):  # R: rows = its own axes
        c, r = A(*c), A(*r); R = np.eye(3) if R is None else np.array(R, float)
        def f(p): q = (p - c) @ R.T; a = np.sqrt(((q / r) ** 2).sum(1)); b = np.sqrt(((q / r ** 2) ** 2).sum(1)); return np.where(b > 1e-9, a * (a - 1) / np.maximum(b, 1e-9), -r.min())
        return s._add(f, c, r.max(), k, cut, fine)
    def line(s, pts, r, k=.01, **o):
        r = np.broadcast_to(np.asarray(r, float), (len(pts),)); [s.cone(a, b, r[i], r[i + 1], k, **o) for i, (a, b) in enumerate(zip(pts[:-1], pts[1:]))]; return s
    def both(s, f): f(1); f(-1); return s
    def d(s, p, fine=False):
        p = np.asarray(p, float); out = np.full(len(p), .3); order = [q for q in s.P if not q[4]] + [q for q in s.P if q[4]]; lo, hi = p.min(0), p.max(0); mid = (lo + hi) / 2; far = np.linalg.norm(hi - lo) / 2 + .1
        for f, c, r, k, cut, fi in order:
            if fi and not fine or np.linalg.norm(c - mid) > r + far: continue
            m = ((p - c) ** 2).sum(1) < (r + .1) ** 2
            if not m.any(): continue
            v = f(p[m]); o = out[m]
            if cut: v = -v; h = np.maximum(k - np.abs(o - v), 0) / k; out[m] = np.maximum(o, v) + h * h * k * .25
            else: h = np.maximum(k - np.abs(o - v), 0) / k; out[m] = np.minimum(o, v) - h * h * k * .25
        return out
    def far(s, p, fine=False):  # the same for points all over the body: sorted into boxes first
        p = np.asarray(p, float); out = np.empty(len(p)); key = np.floor(p / .12).astype(int); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); o = np.argsort(inv, kind='stable'); cut = np.nonzero(np.diff(inv[o]))[0] + 1
        for g in np.split(o, cut): out[g] = s.d(p[g], fine)
        return out
    def grad(s, p, e=.003, fine=False): D = [s.far(p + e * A(*a), fine) - s.far(p - e * A(*a), fine) for a in ((1, 0, 0), (0, 1, 0), (0, 0, 1))]; return unit(np.stack(D, 1))
    def skin(s, h=.005):  # surface nets, only where the skin is. Symmetric to x = 0
        lo = np.min([q[1] - q[2] for q in s.P if not q[4] and not q[5]], 0) - .04; hi = np.max([q[1] + q[2] for q in s.P if not q[4] and not q[5]], 0) + .04; n = 8; B = h * n; X = max(-lo[0], hi[0]); lo[0] = -math.ceil(X / B) * B; hi[0] = -lo[0]; N = np.ceil((hi - lo) / B).astype(int); g = np.stack(np.meshgrid(*[np.arange(k) for k in N], indexing='ij'), -1).reshape(-1, 3); c = lo + (g + .5) * B; g = g[np.abs(s.far(c)) < B * .87 + .025]
        off = np.stack(np.meshgrid(*[np.arange(n + 1)] * 3, indexing='ij'), -1).reshape(-1, 3); S = np.array([1, 1 << 11, 1 << 22], np.int64); ids, vals = [], []
        for b in g: i = b * n + off; ids.append(i @ S); vals.append(s.d(lo + i * h))
        V = dict(); ids_ = np.concatenate(ids); vv = np.concatenate(vals); uq, first = np.unique(ids_, return_index=True); vv = vv[first]; look = lambda q: vv[np.clip(np.searchsorted(uq, q), 0, len(uq) - 1)]
        co = np.array([[a, b, c] for a in (0, 1) for b in (0, 1) for c in (0, 1)]); inn = (off < n).all(1); cells = np.concatenate([b * n + off[inn] for b in g]); base = cells @ S; F = np.stack([look(base + k @ S) for k in co], 1); on = (F.min(1) < 0) & (F.max(1) >= 0); cells, base, F = cells[on], base[on], F[on]
        P = np.zeros((len(cells), 3)); C = np.zeros(len(cells)); ed = [(i, j) for i in range(8) for j in range(i + 1, 8) if np.abs(co[i] - co[j]).sum() == 1]
        for i, j in ed: a, b = F[:, i], F[:, j]; m = (a < 0) != (b < 0); t = np.where(m, a / np.where(m, a - b, 1), 0); P[m] += (co[i] + (co[j] - co[i]) * t[:, None])[m]; C += m
        P = lo + (cells + P / C[:, None]) * h; so = np.argsort(base); sb = base[so]
        def at(q): i = np.clip(np.searchsorted(sb, q), 0, len(sb) - 1); return np.where(sb[i] == q, so[i], -1)
        T = []
        for ax, (u, v) in enumerate(((1, 2), (2, 0), (0, 1))):
            e = [0, 0, 0]; e[ax] = 1; a, b = F[:, 0], F[:, int(np.nonzero((co == e).all(1))[0][0])]; m = (a < 0) != (b < 0); q = [base[m], base[m] - S[u], base[m] - S[u] - S[v], base[m] - S[v]]; I = np.stack([at(x) for x in q], 1); ok = (I >= 0).all(1); I = I[ok]; f = (a[m] < 0)[ok]; I[~f] = I[~f][:, ::-1]; T += [I[:, [0, 1, 2]], I[:, [0, 2, 3]]]
        return P, np.concatenate(T)

def thin(v, t, n, keep=None, sym=True):  # Blender takes triangles away until n are left; keep: per point, how much it matters
    me = bpy.data.meshes.new('q'); me.from_pydata([tuple(x) for x in v.tolist()], [], [tuple(x) for x in t.tolist()]); o = bpy.data.objects.new('q', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(t)); m.use_collapse_triangulate = True; m.use_symmetry = sym; m.symmetry_axis = 'X'
    if keep is not None: g = o.vertex_groups.new(name='k'); [g.add(np.nonzero(np.round(keep * 20) == q)[0].tolist(), q / 20, 'REPLACE') for q in range(1, 21)]; m.vertex_group = 'k'; m.invert_vertex_group = True; m.vertex_group_factor = 1
    q = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); q.calc_loop_triangles(); T = np.empty(len(q.loop_triangles) * 3, np.int32); q.loop_triangles.foreach_get('vertices', T); V = np.empty(len(q.vertices) * 3, np.float32); q.vertices.foreach_get('co', V); bpy.data.objects.remove(o); return V.reshape(-1, 3).astype(float), T.reshape(-1, 3)

class Bones:  # every bone from .head to .tail, resting without a turn of its own
    def __init__(s): s.BN = ['root']; s.BI = {'root': 0}; s.par = [-1]; s.head = [A(0, 0, 0)]; s.tail = [A(0, 0, 0)]; s.sig = [0.]
    def add(s, n, par, a, b, sig=.02): s.BI[n] = len(s.BN); s.BN.append(n); s.par.append(s.BI[par]); s.head.append(A(*a)); s.tail.append(A(*b)); s.sig.append(sig); return n
    def b(s, n): return s.head[s.BI[n]]
    def weights(s, p, skip=()):  # by how near each bone is; only bones that hang together share a point
        on = [i for i in range(1, len(s.BN)) if s.BN[i] not in skip]; D = np.full((len(p), len(s.BN)), 9.)
        for i in on: a, ab = s.head[i], s.tail[i] - s.head[i]; t = np.clip(((p - a) @ ab) / max(ab @ ab, 1e-9), 0, 1); D[:, i] = np.linalg.norm(p - a - t[:, None] * ab, axis=1)
        near = D.argmin(1); par = np.array(s.par); ok = np.zeros((len(s.BN),) * 2, bool)
        for i in on:
            ok[i, i] = True; j = par[i]
            while j > 0 and s.BN[j] in skip: j = par[j]
            if j > 0: ok[i, j] = ok[j, i] = True
        ok2 = (ok.astype(int) @ ok.astype(int)) > 0; W = np.where(ok2[near], np.exp(-(D - D.min(1, keepdims=True)) / np.array(s.sig).clip(1e-3)[near][:, None]), 0); W[W < .03] = 0; return W / W.sum(1, keepdims=True)
    def finish(s): s.head = np.stack([A(h[0], -h[2], h[1]) for h in s.head]); s.game = None; return s
bl = lambda v: np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)

def ring(p, a, b, front=(0, 0, 1)):  # round an axis from a to b: (share of the turn 0..1 with the seam at the back, metres along)
    a, b = A(*a), A(*b); t = unit(b - a); f = A(*front); f = unit(f - (f @ t) * t); l = np.cross(f, t); q = p - a; h = q @ t; q = q - h[:, None] * t; return np.stack([(np.arctan2(q @ l, q @ f) / (2 * math.pi) + .5) % 1, h], 1)
def unroll(v, t, a, b, front=(0, 0, 1), about=.8):  # corner uv of triangles laid round an axis; those over the seam go past 1
    uv = ring(v[t].reshape(-1, 3), a, b, front).reshape(-1, 3, 2); u = uv[..., 0]; w = (u.max(1) - u.min(1)) > .5; u[w] = np.where(u[w] < .5, u[w] + 1, u[w]); uv[..., 0] *= about; return uv
def open_(F, p, n, steps=((.012, .5), (.035, .7), (.1, .8)), fine=True):  # how open to the light a point is, 0..1, by how fast the flesh falls away
    o = np.ones(len(p))
    for h, k in steps: o *= 1 - k * (1 - np.clip(F.far(p + n * h, fine) / h, 0, 1))
    return o

def fold(v, t, n, keep, floor=0.):  # fewer triangles, the plain ones first: edges fall together where that changes the shape least (keep = how dear each point is, 1 = plain), and never so that a triangle turns over
    import heapq
    v = [np.array(p) for p in v]; T = {i: tuple(int(k) for k in q) for i, q in enumerate(t)}; at = [set() for _ in v]; [at[k].add(i) for i, q in T.items() for k in q]; Q = np.zeros((len(v), 4, 4)); V = np.array(v)
    c = np.cross(V[t[:, 1]] - V[t[:, 0]], V[t[:, 2]] - V[t[:, 0]]); ar = np.linalg.norm(c, axis=1); nn = c / np.maximum(ar, 1e-15)[:, None]; pl = np.concatenate([nn, -(nn * V[t[:, 0]]).sum(1)[:, None]], 1); K = pl[:, :, None] * pl[:, None, :] * ar[:, None, None]; [np.add.at(Q, t[:, i], K) for i in range(3)]; keep = np.array(keep, float); ver = [0] * len(v); H = []; dead = [False] * len(v)
    def cost(a, b):
        q = Q[a] + Q[b]; A_, b_ = q[:3, :3], -q[:3, 3]; m = (v[a] + v[b]) / 2; best = None; L2 = ((v[a] - v[b]) ** 2).sum()
        try:
            x = np.linalg.solve(A_ + np.eye(3) * 1e-4 * np.trace(A_), b_ + m * 1e-4 * np.trace(A_)); c = [x] if ((x - m) ** 2).sum() < L2 else []
        except np.linalg.LinAlgError: c = []
        for x in c + [m, v[a], v[b]]:
            h = np.append(x, 1); e = h @ q @ h
            if best is None or e < best[0]: best = (e, x)
        return (max(best[0], 0) + 1e-6 * L2 * L2 + 2e-9 * L2) * max(keep[a], keep[b]) ** 2, best[1]
    def push(a, b): e, x = cost(a, b); heapq.heappush(H, (e, a, b, ver[a], ver[b], tuple(x)))
    for a, b in {(min(q[i], q[(i + 1) % 3]), max(q[i], q[(i + 1) % 3])) for q in T.values() for i in range(3)}: push(a, b)
    left = len(T)
    while left > n and H:
        e, a, b, va, vb, x = heapq.heappop(H)
        if dead[a] or dead[b] or ver[a] != va or ver[b] != vb: continue
        both = at[a] & at[b]; na = {k for i in at[a] for k in T[i]} - {a, b}; nb = {k for i in at[b] for k in T[i]} - {a, b}
        if len(both) != 2 or len(na & nb) != 2: continue
        x = np.array(x); bad = False
        for s in (a, b):
            for i in at[s] - both:
                q = T[i]; p = [v[k] for k in q]; r = [x if k == s else v[k] for k in q]; c0 = np.cross(p[1] - p[0], p[2] - p[0]); c1 = np.cross(r[1] - r[0], r[2] - r[0]); l0, l1 = math.sqrt(c0 @ c0), math.sqrt(c1 @ c1); el = max((r[1] - r[0]) @ (r[1] - r[0]), (r[2] - r[0]) @ (r[2] - r[0]), (r[2] - r[1]) @ (r[2] - r[1]))
                if l1 < .06 * el or c0 @ c1 < .35 * l0 * l1: bad = True; break
            if bad: break
        if bad: continue
        for i in both: [at[k].discard(i) for k in T[i]]; del T[i]
        left -= 2
        for i in list(at[b]): T[i] = tuple(a if k == b else k for k in T[i]); at[a].add(i)
        at[b] = set(); dead[b] = True; v[a] = x; Q[a] += Q[b]; keep[a] = max(keep[a], keep[b]); ver[a] += 1
        for k in {k for i in at[a] for k in T[i]} - {a}: push(min(a, k), max(a, k))
    t = np.array(list(T.values())); u, inv = np.unique(t, return_inverse=True); return np.array([v[k] for k in u]), inv.reshape(-1, 3)
