# Builds the people of Hotel Bellmont out of the parts of The Third Voice's finished characters (base/, all on the free CC0 MakeHuman body).
# Runs inside Blender (numpy, mesh decimation). Blender's axes: x = the figure's left, -y = forwards, z = up. Metres.
import bpy, os, json, struct, zlib, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(HERE, '..', 'base'); OUT = os.path.join(HERE, '..', '..', '..', 'src', 'people', 'models')
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
smooth = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
HEX = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
def hsh(i, s=0): i = np.asarray(i, np.int64); x = np.sin(i[..., 0] * 127.1 + i[..., 1] * 311.7 + i[..., 2] * 74.7 + s * 19.19) * 43758.5453; return x - np.floor(x)
def noise(p, s=0):  # smooth noise in space, 0..1
    p = np.asarray(p, float); i = np.floor(p).astype(np.int64); f = p - i; f = f * f * (3 - 2 * f); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): r = r + hsh(i + [a, b, c], s) * (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
    return r
fbm = lambda p, s=0, o=3: sum(noise(np.asarray(p) * 2 ** k, s + k) * .5 ** k for k in range(o)) / sum(.5 ** k for k in range(o))
_img = {}
def image(f):  # rows from the bottom up, 0..1, four channels
    if f not in _img: i = bpy.data.images.load(os.path.join(BASE, f)); a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); _img[f] = a.reshape(i.size[1], i.size[0], 4); bpy.data.images.remove(i)
    return _img[f]
def shrunk(im, k):  # the picture k times smaller: what a coarse texel sees
    k = int(max(1, k)); h, w = im.shape[0] // k * k, im.shape[1] // k * k; return im[:h, :w].reshape(h // k, k, w // k, k, -1).mean((1, 3))
def look(im, uv):  # bilinear, wrapping
    h, w = im.shape[:2]; x = uv[..., 0] * w - .5; y = uv[..., 1] * h - .5; x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x - x0)[..., None]; fy = (y - y0)[..., None]; g = lambda a, b: im[b % h, a % w]; return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy
_src = {}
def source(n):
    if n not in _src: z = np.load(os.path.join(BASE, n + '.npz')); _src[n] = {k: z[k] for k in z.files}
    return _src[n]
def normals(v, t): n = np.zeros_like(v); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); [np.add.at(n, t[:, i], f) for i in range(3)]; return unit(n)
tree = lambda v, t: BVHTree.FromPolygons([tuple(x) for x in v.tolist()], [tuple(x) for x in t.tolist()])

FINE = [1.]  # how many times finer than the first, light models (Person sets it)
class Part:  # a piece of the full model: points, triangles, corner uv, weights on the bones, face shapes
    def __init__(s, v, t, uv, w, m=None, img=None, name=''): s.v = np.array(v, float); s.t = np.array(t, int); s.uv = np.array(uv, float); s.w = np.array(w, float); s.m = m or {}; s.img = img; s.name = name; s.nr = None
    @property
    def n(s): return s.nr if s.nr is not None else normals(s.v, s.t)
    def keep(s, faces):  # only these triangles
        t = s.t[faces]; u, inv = np.unique(t, return_inverse=True); n = s.n; p = Part(s.v[u], inv.reshape(-1, 3), s.uv[faces], s.w[u], {k: d[u] for k, d in s.m.items()}, s.img, s.name); p.nr = n[u]; return p
    def copy(s): p = Part(s.v, s.t, s.uv, s.w, {k: d.copy() for k, d in s.m.items()}, s.img, s.name); return p
IMG = {'body': 'skin', 'coat': 'coat', 'eyes': 'eye', 'brows': 'brow', 'lashes': 'lash'}
FACES = ['smile', 'frozen', 'talk', 'blink', 'scream', 'cry']
class Body:  # one source character: skeleton and parts
    def __init__(s, n, parts=None):
        z = source(n); s.src = n; s.BN = [str(b) for b in z['bones']]; s.BI = {b: i for i, b in enumerate(s.BN)}; s.par = z['parent']; s.head = z['head'].astype(float); s.tail = z['tail'].astype(float); s.p = {}
        for k in (str(q) for q in z['parts']):
            if parts and k not in parts: continue
            W = np.zeros((len(z[k + '.v']), len(s.BN))); np.put_along_axis(W, z[k + '.wi'].astype(int), z[k + '.w'].astype(float), 1); f = f"{n}-{IMG.get(k, k)}"; f = next((f + e for e in ('.jpeg', '.png') if os.path.exists(os.path.join(BASE, f + e))), None)
            f = f or {'lashes': 'elizabeth-lash.png', 'teeth': 'elizabeth-teeth.png', 'hair': 'elizabeth-hair.png', 'stache': 'elizabeth-hair.png'}.get(k); s.p[k] = Part(z[k + '.v'], z[k + '.t'], z[k + '.uv'], W, {q: z[f'{k}.m.{q}'].astype(float) for q in FACES if f'{k}.m.{q}' in z}, f, k)
    def b(s, n): return s.head[s.BI[n]]
    def weight(s, k, *bones): return s.p[k].w[:, [s.BI[b] for b in bones]].sum(1)
def keys(n):  # corner of the skin's pattern -> point: the same on every character
    z = source(n)
    if 'keys' not in z: z['keys'] = dict(zip([(round(float(a), 5), round(float(b), 5)) for a, b in z['body.uv'].reshape(-1, 2)], z['body.t'].reshape(-1).tolist()))
    return z['keys']
def islands(uv):  # which connected piece of the pattern every triangle lies in, biggest first
    par = {}
    def f(a):
        par.setdefault(a, a)
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    K = [[(round(float(a), 5), round(float(b), 5)) for a, b in t] for t in uv]
    for a, b, c in K: par[f(a)] = f(b); par[f(b)] = f(c)
    r = [f(k[0]) for k in K]; n = {}; [n.__setitem__(x, n.get(x, 0) + 1) for x in r]; o = {k: i for i, k in enumerate(sorted(n, key=lambda k: -n[k]))}; return np.array([o[x] for x in r])
def around_head(B, k):
    if k != 'body': return np.ones(len(B.p[k].v))
    return smooth(B.weight('body', 'head', 'jaw', 'neck03', 'eye.L', 'eye.R') + .35 * B.weight('body', 'neck01'), .25, 1)
def mix(B, weights, field=None, wide=.0018, shut=1., hush=.16):  # a new head for body B out of the heads of others: {name: share}; field(q) = own changes, q from the head joint
    t = sum(weights.values()); weights = {k: w / t for k, w in weights.items()}; hj = {n: source(n)['head'][B.BI['head']].astype(float) for n in weights}; h0 = B.b('head').copy(); old = B.p['body'].v.copy(); bb = B.p['body']
    ks = {}; [ks.setdefault(int(v), (round(float(a), 5), round(float(b), 5))) for v, (a, b) in zip(bb.t.reshape(-1), bb.uv.reshape(-1, 2))]
    for k in ('body', 'brows', 'eyes', 'lashes', 'teeth'):
        p = B.p.get(k)
        if p is None: continue
        q = np.zeros_like(p.v); ok = np.ones(len(p.v), bool); M = {f: np.zeros_like(p.v) for f in FACES}
        for n, w in weights.items():
            z = source(n)
            if k == 'body': K = keys(n); ix = np.array([K.get(ks[i], -1) for i in range(len(p.v))])
            else: ix = np.arange(len(p.v))
            if f'{k}.v' not in z: ok[:] = False; continue
            ok &= ix >= 0; q += w * (z[k + '.v'][ix] - hj[n])
            for f in FACES:
                if f'{k}.m.{f}' in z: M[f] += w * z[f'{k}.m.{f}'][ix].astype(float)
        if field: q = q + field(q)
        a = (around_head(B, k) * ok)[:, None]; p.v = p.v * (1 - a) + (h0 + q) * a
        for f in FACES:
            if f in p.m or k != 'body': p.m[f] = p.m.get(f, 0) * (1 - a) + M[f] * a
    for e in ('eye.L', 'eye.R', 'jaw'): B.head[B.BI[e]] = h0 + sum(w * (source(n)['head'][B.BI[e]] - hj[n]) for n, w in weights.items())
    ev = B.p['eyes'].v
    for n, sx in (('eye.L', 1), ('eye.R', -1)): q = ev[ev[:, 0] * sx > 0]; B.head[B.BI[n]][[0, 2]] = ((q.max(0) + q.min(0)) / 2)[[0, 2]]  # the ball turns round its own middle
    for k in ('body', 'teeth'):  # lips closer together: the source's rest face holds them a little open
        p = B.p.get(k)
        if p is not None and 'talk' in p.m: p.v = p.v - p.m['talk'] * hush; [p.m.__setitem__(f, p.m[f] + p.m['talk'] * hush) for f in ('smile', 'scream') if f in p.m]; p.m['talk'] = p.m['talk'] * (1 + hush)
    rework_lids(B, wide, shut); return B
def rework_lids(B, wide, shut, h=.0072):  # the source's blink moves one row of points: here the whole upper lid rolls down over the ball
    b = B.p['body']; il = islands(b.uv); e = B.b('eye.L'); ev = B.p['eyes'].v; ev = ev[ev[:, 0] > 0]; Rb = B.R = float(ev[:, 2].max() - ev[:, 2].min()) / 2 * 1.035
    inside = np.linalg.norm(np.stack([np.abs(b.v[:, 0]) - e[0], b.v[:, 1] - e[1], b.v[:, 2] - e[2]], 1), axis=1) < Rb * 1.012; b.t, b.uv, il = (a[~((il == 0) & inside[b.t].any(1))] for a in (b.t, b.uv, il)); bv = tree(b.v, b.t[il == 0]); xs = np.arange(-.022, .0221, .001); lo, up = [], []; zs = np.arange(-.02, .0201, .0003)
    for x in xs:
        r = [bv.ray_cast(Vector((e[0] + x, -.6 + e[1], e[2] + z)), (0, 1, 0), 1) for z in zs]; ball = e[1] - np.sqrt(np.maximum(Rb ** 2 - x * x - zs * zs, 0)); o = np.array([q[0] is None or q[0][1] > y + .0003 for q, y in zip(r, ball)]); k = np.nonzero(o & (x * x + zs * zs < (Rb * .98) ** 2))[0]; lo.append(zs[k[0]] if len(k) > 3 else np.nan); up.append(zs[k[-1]] if len(k) > 3 else np.nan)
    lo, up = np.array(lo), np.array(up); ok = ~np.isnan(lo); a, d = xs[ok].min() - .001, xs[ok].max() + .001; mid = (lo[ok][[0, -1]] + up[ok][[0, -1]]) / 2; f = lambda v: np.interp(xs, np.r_[a, xs[ok], d], np.r_[mid[0], v[ok], mid[1]]); lo, up = f(lo), f(up); sh = np.clip(1 - ((xs - (a + d) / 2) / ((d - a) / 2)) ** 2, 0, 1); up2 = up + wide * sh ** .7; B.lid = (xs + e[0], lo + e[2], up2 + e[2], a + e[0], d + e[0]); R = Rb + .0016
    q = b.v; x = np.abs(q[:, 0]) - e[0]; z = q[:, 2] - e[2]; L, U, S = (np.interp(x, xs, v) for v in (lo, up, sh ** .7)); s = np.clip((z - U) / h, 0, 1); near = (x > a) & (x < d) & (z > U - .0016) & (z < U + h) & (q[:, 1] < e[1] - .006); near[np.setdiff1d(np.arange(len(q)), np.unique(b.t[il == 0]))] = False; lift = near * wide * S * (1 - s) ** 1.3; z1 = z + lift; q[:, 2] += lift; T = L - .0003; z2 = T + s * (z1 - T); inner = q[:, 1] > e[1] - np.sqrt(np.maximum(R * R - x * x - z * z, 1e-6)) + .0012; y2 = e[1] - np.sqrt(np.maximum(R * R - x * x - z2 * z2, 1e-6)) + .0016 * (inner & (s < .15)); m = np.zeros_like(q); g = near * shut; m[:, 2] = g * (z2 - z1); m[:, 1] = g * np.minimum(0, y2 - q[:, 1]) * (1 - s ** 3); b.m['blink'] = m; print('eye', B.src, 'opening', round(float((up2 - lo).max()) * 1000, 1), 'mm, width', round(float(d - a) * 1000, 1), 'moving points', int(near.sum()))
def push(q, c, r, d): return np.exp(-((q - np.array(c)) ** 2).sum(-1) / (r * r))[:, None] * np.array(d)
def grow(q, c, r, s): return np.exp(-((q - np.array(c)) ** 2).sum(-1) / (r * r))[:, None] * (q - np.array(c)) * (np.array(s) - 1)
def hair_of(n, B):  # the hair of character n, fitted to the head B has now
    S = Body(n, ['body', 'hair']); h = S.p['hair']; K, z = keys(n), source(n); bb = B.p['body']; ks = {}; [ks.setdefault((round(float(a), 5), round(float(b), 5)), int(v)) for v, (a, b) in zip(bb.t.reshape(-1), bb.uv.reshape(-1, 2))]; both = [(K[k], v) for k, v in ks.items() if k in K]; a = np.array([x[0] for x in both]); b = np.array([x[1] for x in both]); up = S.weight('body', 'head')[a] > .5; a, b = a[up], b[up]; A = z['body.v'][a].astype(float); D = bb.v[b] - A
    from mathutils.kdtree import KDTree
    kd = KDTree(len(A)); [kd.insert(Vector(p), i) for i, p in enumerate(A)]; kd.balance(); d = np.zeros_like(h.v)
    for i, p in enumerate(h.v): near = kd.find_n(Vector(p), 6); w = np.array([1 / (x[2] + .002) for x in near]); d[i] = (D[[x[1] for x in near]] * w[:, None]).sum(0) / w.sum()
    h.v = h.v + d; W = np.zeros((len(h.v), len(B.BN))); W[:, B.BI['head']] = 1; h.w = W; return h

def hidden(p, cover, rings=1, reach=.11):  # points that clothes cover from every side
    if not cover: return np.zeros(len(p.v), bool)
    V, F, k = [], [], 0
    for c in cover: V.append(c.v); F.append(c.t + k); k += len(c.v)
    bv = tree(np.concatenate(V), np.concatenate(F)); N = p.n; r = np.zeros(len(p.v), bool)
    for i, (a, n) in enumerate(zip(p.v, N)):
        n = Vector(n); s = n.orthogonal().normalized(); b = n.cross(s); a = Vector(a) + n * .0015; r[i] = all(bv.ray_cast(a, d, reach)[0] is not None for d in (n, (n + s).normalized(), (n - s).normalized(), (n + b).normalized(), (n - b).normalized()))
    for _ in range(rings): bad = ~r[p.t].all(1); r[np.unique(p.t[bad])] = False
    return r
def bare(p, cover, **o): h = hidden(p, cover, **o); return p.keep(~h[p.t].all(1))

def raster(uv, W, H):  # triangles in texels (m,3,2) -> which triangle and where in it, for every texel
    T = -np.ones((H, W), int); A = np.zeros((H, W)); B = np.zeros((H, W)); lo = np.maximum(np.floor(uv.min(1)).astype(int) - 1, 0); hi = np.ceil(uv.max(1)).astype(int) + 1; e = .25
    for i in range(len(uv)):
        x0, y0 = lo[i]; x1, y1 = min(hi[i][0], W), min(hi[i][1], H)
        if x1 <= x0 or y1 <= y0: continue
        a, b, c = uv[i]; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9: continue
        X = np.arange(x0, x1) + .5 - a[0]; Y = (np.arange(y0, y1) + .5 - a[1])[:, None]; u = (X * (c[1] - a[1]) - Y * (c[0] - a[0])) / d; v = (Y * (b[0] - a[0]) - X * (b[1] - a[1])) / d; pad = e / math.sqrt(abs(d)); m = (u >= -pad) & (v >= -pad) & (u + v <= 1 + pad)
        if m.any(): s = (slice(y0, y1), slice(x0, x1)); m &= (T[s] < 0) | ((u >= 0) & (v >= 0) & (u + v <= 1)); T[s][m] = i; A[s][m] = np.broadcast_to(u, m.shape)[m]; B[s][m] = np.broadcast_to(v, m.shape)[m]
    return T, A, B
class Atlas:  # the person's one picture: every part is painted in space, point by point
    def __init__(s, W=1024, H=512, k=1): W, H = W * k, H * k; s.k = k; s.W, s.H = W, H; s.c = np.zeros((H, W, 4)); s.ops = []; s.sw = {}; s.swat = None
    def put(s, p, rect, paint, ao=None, box=None, src=None):  # rect: x, y, w, h in texels from the bottom left. paint(g) -> colour; g has pos, nrm, uv, col, w
        x, y, w, h = rect; lo, hi = (p.uv.reshape(-1, 2).min(0), p.uv.reshape(-1, 2).max(0)) if box is None else box; pad = 2; sc = np.array([w - 2 * pad, h - 2 * pad]) / np.maximum(hi - lo, 1e-6); T, A, B = raster((p.uv - lo) * sc + pad, w, h); m = T >= 0; t = T[m]; a = np.stack([1 - A[m] - B[m], A[m], B[m]], 1).clip(0, 1); a /= a.sum(1, keepdims=True); I = p.t[t]; N = p.n
        class g: pos = (p.v[I] * a[..., None]).sum(1); nrm = unit((N[I] * a[..., None]).sum(1)); uv = (p.uv[t] * a[..., None]).sum(1); wt = (p.w[I] * a[..., None]).sum(1); tri = t
        f = src or p.img
        if f: im = image(f); k = max(1, round(im.shape[1] / sc[0])); f = f + str(k); _img.setdefault(f, shrunk(im, k)); q = look(_img[f], g.uv); g.col, g.alpha = q[:, :3], q[:, 3]
        else: g.col, g.alpha = np.ones((len(t), 3)) * .5, np.ones(len(t))
        g.ao = s.shade(g.pos, g.nrm, m, ao, g.wt, tree(p.v, p.t)) if ao is not None else np.ones(len(t)); c = paint(g); al = np.ones(len(t))
        if isinstance(c, tuple): c, al = c
        R = np.zeros((h, w, 4)); R[m] = np.concatenate([np.clip(c, 0, 1), al[:, None]], 1); f = m.copy()
        for _ in range(48):  # spread over the edge, so that no background bleeds in
            if f.all(): break
            S = np.zeros_like(R); n = np.zeros((h, w))
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): Q = np.roll(R * f[..., None], (dy, dx), (0, 1)); n += np.roll(f, (dy, dx), (0, 1)); S += Q
            new = ~f & (n > 0); R[new] = S[new] / n[new][:, None]; f |= new
        if (~f).any(): R[~f] = R[f].mean(0)
        s.c[y:y + h, x:x + w] = R; p.uv = ((p.uv - lo) * sc + pad + [x, y]) / [s.W, s.H]; p.img = None; return p
    def shade(s, P, N, m, solid, wt, own, n=22, far=.22):  # how open every point is, counted on every fourth texel
        ys, xs = np.nonzero(m); st = 3 * s.k; pick = np.nonzero((ys % st == 0) & (xs % st == 0))[0]; g = np.arange(n) + .5; z = np.sqrt(1 - g / n * .98); ph = g * 2.399963; D = np.stack([np.cos(ph) * np.sqrt(1 - z * z), np.sin(ph) * np.sqrt(1 - z * z), z], 1); G = np.zeros(m.shape); C = np.zeros(m.shape); val = np.zeros(len(pick))
        for j, i in enumerate(pick):
            nn = Vector(N[i]); a = nn.orthogonal().normalized(); b = nn.cross(a); o = Vector(P[i]) + nn * .004; hit = 0; bv = solid.t[int(wt[i, solid.i].sum() > .5)]
            for d in D: r = bv.ray_cast(o, a * d[0] + b * d[1] + nn * d[2], far); hit += 0 if r[0] is None else 1 - .6 * r[3] / far
            val[j] = 1 - hit / n; q = own.ray_cast(Vector(P[i]) + nn * .002, nn, .022)
            if q[0] is not None: val[j] = max(val[j], .72)  # cloth under its own lapel or pocket flap: the light model shows some of it, so no black there
        G[ys[pick], xs[pick]] = val; C[ys[pick], xs[pick]] = 1
        def blur(a, k):
            for ax in (0, 1): a = sum(np.roll(a, i, ax) for i in range(-k, k + 1))
            return a
        r = 2 * s.k; G, C = blur(blur(G, r), r), blur(blur(C, r), r); return np.maximum(np.where(C[m] > 0, G[m] / np.maximum(C[m], 1e-9), 1), .3)
    def up(s, r): return tuple(v * s.k for v in r)
    def swatches(s, x, y, w, h): x, y, w, h = (q * s.k for q in (x, y, w, h)); s.swat = [x, y, w, h, x, y]
    def flat(s, col, k=8):  # a small field of one colour -> uv of its middle. col: '#rrggbb'
        if col not in s.sw:
            x0, y0, w, h, x, y = s.swat; c = HEX(col); r = np.random.default_rng(len(s.sw)); q = c * (1 + r.uniform(-.05, .05, (k, k, 1))); s.c[y:y + k, x:x + k] = np.concatenate([q.clip(0, 1), np.ones((k, k, 1))], 2); s.sw[col] = ((x + k / 2) / s.W, (y + k / 2) / s.H); x += k; s.swat[4:] = (x, y) if x + k <= x0 + w else (x0, y + k)
        return s.sw[col]

class Solid:  # everything that shades a person, in two halves: the shadow of an arm must not stay on the coat when the arm is lifted
    def __init__(s, V, F, W, arms): s.i = arms; a = W[:, arms].sum(1)[F].mean(1) > .5; s.t = tree(V, F[~a]), tree(V, F[a])
def uvtree(p): return BVHTree.FromPolygons([(float(a), float(b), 0.) for a, b in p.uv.reshape(-1, 2)], [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(p.t))])
def carry(hi, lo, by_uv):  # normals, weights and face shapes of the full model for the points of the light one
    first = {}; [first.setdefault(int(v), u) for v, u in zip(lo.t.reshape(-1), lo.uv.reshape(-1, 2))]; bv = uvtree(hi) if by_uv else tree(hi.v, hi.t); ti = np.zeros(len(lo.v), int); q = np.zeros((len(lo.v), 3))
    N = lo.n
    for i in range(len(lo.v)):
        u = first.get(i, (0, 0)); r = bv.find_nearest(Vector((u[0], u[1], 0)) if by_uv else Vector(lo.v[i]))
        if not by_uv: r = next((k for k in sorted(bv.find_nearest_range(Vector(lo.v[i]), r[3] + .025), key=lambda k: k[3]) if np.dot(k[1], N[i]) > .25), r)  # a coat does not take its weights from the sleeve that hangs beside it
        ti[i] = r[2]; q[i] = r[0][:]
    X = np.concatenate([hi.uv[ti], np.zeros((len(ti), 3, 1))], 2) if by_uv else hi.v[hi.t[ti]]; e0, e1, e2 = X[:, 1] - X[:, 0], X[:, 2] - X[:, 0], q - X[:, 0]; d = lambda a, b: (a * b).sum(1); dn = d(e0, e0) * d(e1, e1) - d(e0, e1) ** 2 + 1e-20; y = (d(e1, e1) * d(e2, e0) - d(e0, e1) * d(e2, e1)) / dn; z = (d(e0, e0) * d(e2, e1) - d(e0, e1) * d(e2, e0)) / dn; w = np.stack([1 - y - z, y, z], 1).clip(0, 1); w /= w.sum(1, keepdims=True); I = hi.t[ti]; g = lambda A: (A[I] * w[..., None]).sum(1)
    lo.nr = unit(g(hi.n)); lo.w = g(hi.w); lo.m = {k: g(m) for k, m in hi.m.items()}; return lo
def light(p, tris, keep=None, sym=True, by_uv=False):  # the same piece with about this many triangles. keep: per point, 0..1 = how much it matters
    tris = int(tris * FINE[0])
    if len(p.t) <= tris or os.environ.get('FULL'): return p
    me = bpy.data.meshes.new('q'); me.from_pydata([tuple(x) for x in p.v.tolist()], [], [tuple(x) for x in p.t.tolist()]); u = me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', p.uv.reshape(-1).astype(np.float32)); o = bpy.data.objects.new('q', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(p.t); m.use_collapse_triangulate = True; m.use_symmetry = sym; m.symmetry_axis = 'X'
    if keep is not None: g = o.vertex_groups.new(name='k'); [g.add([i], float(k), 'REPLACE') for i, k in enumerate(keep) if k > 0]; m.vertex_group = 'k'; m.invert_vertex_group = True; m.vertex_group_factor = 1
    q = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); q.calc_loop_triangles(); n = len(q.loop_triangles); T = np.empty(n * 3, np.int32); q.loop_triangles.foreach_get('vertices', T); L = np.empty(n * 3, np.int32); q.loop_triangles.foreach_get('loops', L); v = np.empty(len(q.vertices) * 3, np.float32); q.vertices.foreach_get('co', v); uv = np.empty(len(q.loops) * 2, np.float32); q.uv_layers[0].data.foreach_get('uv', uv)
    r = Part(v.reshape(-1, 3), T.reshape(-1, 3), uv.reshape(-1, 2)[L].reshape(-1, 3, 2), np.zeros((len(v) // 3, p.w.shape[1])), {}, p.img, p.name); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); bv = None; ln = lambda x: np.linalg.norm(np.roll(x, -1, 1) - x, axis=2); a = ln(r.uv) / np.maximum(ln(r.v[r.t]), 1e-5); md = np.median(ln(p.uv) / np.maximum(ln(p.v[p.t]), 1e-5))
    for t in np.nonzero(a.max(1) > 2.6 * md)[0]:  # a triangle whose pattern was torn across a seam: laid out again like the full model beside it
        bv = bv or tree(p.v, p.t); X = r.v[r.t[t]]; k = bv.find_nearest(Vector(X.mean(0)))[2]; Y = p.v[p.t[k]]; E = np.stack([Y[1] - Y[0], Y[2] - Y[0]], 1); q = np.linalg.lstsq(E, (X - Y[0]).T, rcond=None)[0]; F = np.stack([p.uv[k][1] - p.uv[k][0], p.uv[k][2] - p.uv[k][0]], 1); new = p.uv[k][0] + (F @ q).T
        if ln(new[None]).max() < ln(r.uv[t][None]).max(): r.uv[t] = new
    return carry(p, r, by_uv)

# ---------------- things built from scratch ----------------
class Make:  # small solid pieces of one colour, on given bones
    def __init__(s, B, atlas): s.B, s.A = B, atlas; s.v = []; s.t = []; s.uv = []; s.w = []; s.n = 0
    def add(s, v, t, col, w):  # w: {bone: share} or an array per point
        v = np.asarray(v, float); t = np.asarray(t, int); u = s.A.flat(col) if isinstance(col, str) else col
        if isinstance(w, dict): a = np.zeros((len(v), len(s.B.BN))); [a.__setitem__((slice(None), s.B.BI[k]), x) for k, x in w.items()]; w = a
        s.v.append(v); s.t.append(t + s.n); s.uv.append(np.broadcast_to(u, (len(t), 3, 2)) if np.ndim(u) == 1 else u); s.w.append(np.repeat(np.asarray(w)[None], len(v), 0) if np.ndim(w) == 1 else w); s.n += len(v)
    def rings(s, R, col, w, close=True, caps=True, uv=None):  # R: list of rings with the same number of points
        R = [np.asarray(r, float) for r in R]; k = len(R[0]); v = np.concatenate(R); t = []; U = []; m = k if close else k - 1
        for i in range(len(R) - 1):
            for j in range(m): a, b = i * k + j, i * k + (j + 1) % k; t += [(a, b, b + k), (a, b + k, a + k)]
        if caps and close:
            for i, f in ((0, 1), (len(R) - 1, 0)):
                for j in range(1, k - 1): a = (i * k, i * k + j, i * k + j + 1); t.append(a[::-1] if f else a)
        s.add(v, t, col, w)
    def tube(s, P, r, col, w, k=5, flat=1, up=(0, 0, 1)):  # along points; r one number or one for each. flat < 1: a strap
        P = np.asarray(P, float); r = np.broadcast_to(np.asarray(r, float), len(P))
        if FINE[0] > 1 and k > 3:  # rounder, and bent instead of kinked
            k = min(18, int(k * 2.2))
            if len(P) > 2: n = len(P); u = np.linspace(0, n - 1, (n - 1) * 3 + 1); i = np.clip(u.astype(int), 0, n - 2); f = (u - i)[:, None]; Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); a, b, c, e = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]; r = np.interp(u, np.arange(n), r); P = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - e) * f ** 2 + (3 * b - a - 3 * c + e) * f ** 3)
        d = unit(np.gradient(P, axis=0)); u = np.asarray(up, float); a = np.arange(k) / k * 2 * math.pi; R = []; r = np.broadcast_to(r, len(P))
        for p, e, q in zip(P, d, r): x = unit(np.cross(u, e)) if np.linalg.norm(np.cross(u, e)) > 1e-3 else np.array([1., 0, 0]); y = np.cross(e, x); R.append(p + q * (np.cos(a)[:, None] * x + flat * np.sin(a)[:, None] * y))
        s.rings(R, col, w)
    def dome(s, p, n, r, col, w, k=6, h=.45): k = k if FINE[0] == 1 else 12; n = unit(np.asarray(n, float)); x = unit(np.cross(n, [0, 0, 1.]) + [1e-4, 0, 0]); y = np.cross(n, x); a = np.arange(k) / k * 2 * math.pi; v = [p + r * (math.cos(q) * x + math.sin(q) * y) for q in a] + [p + n * r * h]; s.add(v, [(j, (j + 1) % k, k) for j in range(k)], col, w)
    def box(s, c, h, col, w, R=None, r=.25):  # a box with cut edges: middle, half sizes, turned by R
        c = np.asarray(c, float); h = np.asarray(h, float); b = min(h) * r
        if FINE[0] > 1: b = min(h) * min(1., r * 1.5); c4 = [(sx, sy, a + j * math.pi / 8) for sx, sy, a in ((-1, -1, math.pi), (1, -1, 1.5 * math.pi), (1, 1, 0), (-1, 1, .5 * math.pi)) for j in range(5)]; ring = lambda z, i: [(sx * (h[0] - b) + math.cos(q) * (b - i), sy * (h[1] - b) + math.sin(q) * (b - i), z) for sx, sy, q in c4]; Q = [ring(s_ * (h[2] - b + b * math.sin(q)), b * (1 - math.cos(q))) for s_, l in ((-1, (1.35, .9, .45, 0)), (1, (0, .45, .9, 1.35))) for q in l]
        else: ring = lambda z, i: [(x * (h[0] - i), y * (h[1] - i), z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; Q = [ring(-h[2], b), ring(-h[2] + b, 0), ring(h[2] - b, 0), ring(h[2], b)]
        Q = [np.array(q) @ (R.T if R is not None else np.eye(3)) + c for q in Q]; s.rings(Q, col, w)
    def part(s): p = Part(np.concatenate(s.v), np.concatenate(s.t), np.concatenate(s.uv), np.concatenate(s.w)); p.flat = True; return p

# ---------------- hair ----------------
def strands(h):  # every strand of a hair mesh as rows x columns points
    T = h.t; par = np.arange(len(h.v))
    def f(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for a, b, c in T.tolist(): x, y, z = f(a), f(b), f(c); par[y] = x; par[z] = x
    root = np.array([f(i) for i in range(len(h.v))]); st = np.nonzero(np.r_[True, root[1:] != root[:-1]])[0]; en = np.r_[st[1:], len(root)]; vu = np.zeros((len(h.v), 2)); vu[T.reshape(-1)] = h.uv.reshape(-1, 2); out = []
    for a, b in zip(st, en):
        c = 2 if b - a > 2 and abs(vu[a + 2, 0] - vu[a, 0]) < 1e-4 else 3
        if (b - a) % c == 0 and (b - a) // c > 2: out.append(h.v[a:b].reshape(-1, c, 3))
    return out
def locks(B, h, n, rect, atlas, wide=2.2, rows=4, lift=0., seed=1, where=None, off=.024):  # a few broad locks out of many strands. rect: the strip of hair texture, texels
    bd = tree(B.p['body'].v, B.p['body'].t); near = lambda p: bd.find_nearest(Vector(p))[3]; S = [s for s in strands(h) if max(near(s[i].mean(0)) for i in (0, len(s) // 2, -1)) < off]; hj = B.b('head'); S = [s for s in S if not (abs(s[-1].mean(0)[0]) > .066 and -.075 < s[-1].mean(0)[1] - hj[1] < .03 and s[-1].mean(0)[2] - hj[2] < .062)]; c = B.b('head') + [0, .02, .09]; mid = np.array([s.mean((0, 1)) for s in S]); r = np.linalg.norm(mid - c, axis=1); ok = np.nonzero((r > np.quantile(r, .35)) & (np.ones(len(S), bool) if where is None else np.array([where(m - B.b('head')) for m in mid])))[0]; F = np.array([np.r_[S[i][0].mean(0), S[i][-1].mean(0)] for i in ok]); rr = np.random.default_rng(seed); pick = [int(np.argmax(r[ok]))]; d = np.linalg.norm(F - F[pick[0]], axis=1)
    while len(pick) < min(n, len(ok)): j = int(np.argmax(d)); pick.append(j); d = np.minimum(d, np.linalg.norm(F - F[j], axis=1))
    V, T, U = [], [], []; k = 0; x, y, w, H = rect; W = np.zeros((1, len(B.BN))); W[0, B.BI['head']] = 1
    for q in pick:
        s = S[ok[q]]; m = s.mean(1); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(m, axis=0), axis=1))]; u = np.linspace(0, L[-1], rows); m = np.stack([np.interp(u, L, m[:, i]) for i in range(3)], 1); e = np.stack([np.interp(u, L, (s[:, -1] - s[:, 0])[:, i]) for i in range(3)], 1) * wide / 2; o = unit(m - c); m = m + o * lift; col = int(rr.integers(0, 4)); a, b = (x + (col + .08) * w / 4) / atlas.W, (x + (col + .92) * w / 4) / atlas.W; taper = np.linspace(1, .8, rows)[:, None]
        g = np.stack([m - e * taper, m + e * taper], 1).reshape(-1, 3); V.append(g); tv = (y + H - 1 - np.linspace(0, 1, rows) * (H - 2)) / atlas.H; uv = np.stack([np.stack([np.full(rows, a), tv], 1), np.stack([np.full(rows, b), tv], 1)], 1).reshape(-1, 2); f = []
        for i in range(rows - 1): f += [(2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2)]
        f = np.array(f); fn = np.cross(g[f[0][1]] - g[f[0][0]], g[f[0][2]] - g[f[0][0]])
        if fn @ o[1] < 0: f = f[:, ::-1]
        T.append(f + k); U.append(uv[f]); k += len(g)
    p = Part(np.concatenate(V), np.concatenate(T), np.concatenate(U), np.repeat(W, k, 0)); p.nr = unit(unit(p.v - c) + .35 * normals(p.v, p.t)); return p
def hair_strip(atlas, rect, col, col2, seed=3, tips=.72):  # four locks side by side: streaks, darker roots, ragged ends (alpha)
    x, y, w, h = rect; fk = atlas.k; X, Y = np.meshgrid(np.arange(w) / fk, np.arange(h) / fk); w0, h0 = w, h; w, h = w / fk, h / fk; lane = X // (w / 4); u = (X % (w / 4)) / (w / 4); v = 1 - Y / h; q = np.stack([X * .9, Y * .02 + lane * 7, lane * 3.], -1); n = noise(q, seed) * .6 + noise(q * [2.3, 1.7, 1], seed + 5) * .4 if fk == 1 else noise(q, seed) * .42 + noise(q * [2.6, 1.7, 1], seed + 5) * .34 + noise(q * [6.1, 2.4, 1], seed + 13) * .24; c = HEX(col) * (.45 + .9 * n[..., None]) * (.62 + .38 * smooth(v, 0, .3))[..., None]; g = smooth(noise(np.stack([X * .5, Y * .03, lane], -1), seed + 9), .6, .85)[..., None]; c = c * (1 - .5 * g) + HEX(col2) * .5 * g; edge = np.minimum(u, 1 - u); a = (edge > .1 * smooth(v, .1, 1) + .06 * noise(np.stack([Y * .11, lane * 9., X * 0.], -1), seed)) & (v < tips + (1 - tips) * noise(np.stack([X * .45, lane * 5., X * 0.], -1), seed + 2)); atlas.c[y:y + h0, x:x + w0] = np.concatenate([c.clip(0, 1), a[..., None].astype(float)], 2)

# ---------------- the finished file ----------------
def palette(rgb, k=256, seed=1):  # the picture in k colours: median cut, then a few rounds of averaging
    P = (rgb.reshape(-1, 3) * 255).round().astype(np.uint8); U, inv, cnt = np.unique(P, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); U = U.astype(float); boxes = [np.arange(len(U))]
    while len(boxes) < k:
        s = [((U[b].max(0) - U[b].min(0)).max() * cnt[b].sum() ** .35 if len(b) > 1 else 0) for b in boxes]; i = int(np.argmax(s))
        if s[i] == 0: break
        b = boxes.pop(i); ax = int((U[b].max(0) - U[b].min(0)).argmax()); b = b[np.argsort(U[b, ax])]; c = np.cumsum(cnt[b]); j = int(np.clip(np.searchsorted(c, c[-1] / 2), 1, len(b) - 1)); boxes += [b[:j], b[j:]]
    C = np.array([np.average(U[b], 0, cnt[b]) for b in boxes])
    for _ in range(4):
        L = np.concatenate([((U[i:i + 4096, None] - C[None]) ** 2).sum(2).argmin(1) for i in range(0, len(U), 4096)]); n = np.bincount(L, cnt, len(C)); C = np.where(n[:, None] > 0, np.stack([np.bincount(L, cnt * U[:, a], len(C)) for a in range(3)], 1) / np.maximum(n, 1)[:, None], C)
    return C.round().clip(0, 255).astype(np.uint8), L[inv].astype(np.uint8)
def png8(c, seed=1):  # rows from the bottom up, four channels; clear texels share colour 0
    h, w = c.shape[:2]; clear = c[..., 3] < .5; C, ix = palette(c[..., :3], 255); ix = ix.reshape(h, w).astype(int) + 1; C = np.concatenate([[c[clear][:, :3].mean(0) * 255 if clear.any() else [0, 0, 0]], C]).round().astype(np.uint8); ix[clear] = 0; raw = np.zeros((h, w + 1), np.uint8); raw[:, 1:] = ix[::-1]; ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d)); return b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 3, 0, 0, 0)) + ch(b'PLTE', C.tobytes()) + (ch(b'tRNS', b'\0') if clear.any() else b'') + ch(b'IDAT', zlib.compress(raw.tobytes(), 9)) + ch(b'IEND', b'')
def one_side(p, rects, atlas):  # a triangle may not reach from one field of the picture into another
    q = p.uv * [atlas.W, atlas.H]; ix = -np.ones(q.shape[:2], int)
    for i, (x, y, w, h) in enumerate(rects): ix[(q[..., 0] >= x - .5) & (q[..., 0] <= x + w + .5) & (q[..., 1] >= y - .5) & (q[..., 1] <= y + h + .5) & (ix < 0)] = i
    for t in np.nonzero((ix != ix[:, :1]).any(1))[0]: v, n = np.unique(ix[t], return_counts=True); k = v[n.argmax()]; p.uv[t][ix[t] != k] = p.uv[t][ix[t] == k].mean(0)
    return p
def glb(name, B, parts, atlas, faces=('smile', 'talk', 'blink', 'scream'), scale=1., extras=None):  # one mesh, one picture, one skeleton
    drop = {b: B.BN[B.par[B.BI[b]]] for b in B.BN if b.startswith('toe')}; keep = [b for b in B.BN if b not in drop]; KI = {b: i for i, b in enumerate(keep)}; col = np.array([KI[drop.get(b, b)] for b in B.BN]); V, N, U, W, T, M, k = [], [], [], [], [], {f: [] for f in faces}, 0; base = B.b('root')[2]
    for p in parts:
        c = p.t.reshape(-1); uv = p.uv.reshape(-1, 2); fl = getattr(p, 'flat', False)
        if fl: f = np.repeat(unit(np.cross(p.v[p.t[:, 1]] - p.v[p.t[:, 0]], p.v[p.t[:, 2]] - p.v[p.t[:, 0]])), 3, 0); n = unit(normals(p.v, p.t)[c] * .6 + f * .4) if FINE[0] == 1 else unit(normals(p.v, p.t)[c] * .92 + f * .08)
        else: n = p.n[c]
        key = np.concatenate([c[:, None], np.round(uv * 16384).astype(int), np.round(n * 60).astype(int)], 1); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); s = c[first]; V.append(p.v[s]); N.append(n[first]); U.append(uv[first]); w = np.zeros((len(s), len(keep))); np.add.at(w.T, col, p.w[s].T); W.append(w); T.append(inv.reshape(-1, 3) + k); k += len(s)
        for f in faces: M[f].append(p.m[f][s] if f in p.m else np.zeros((len(s), 3)))
    V, N, U, W, T = (np.concatenate(x) for x in (V, N, U, W, T)); M = {f: np.concatenate(m) for f, m in M.items()}; up = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); bad = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) < 1e-10; T = T[~bad]; k = scale
    J = dict(asset=dict(version='2.0', generator='bellmont people'), scene=0, scenes=[dict(nodes=[0, len(keep)])], nodes=[], meshes=[], accessors=[], bufferViews=[], skins=[], extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization']); D = bytearray()
    def view(b, target=None):
        while len(D) % 4: D.append(0)
        q = dict(buffer=0, byteOffset=len(D), byteLength=len(b)); D.extend(b)
        if target: q['target'] = target
        J['bufferViews'].append(q); return len(J['bufferViews']) - 1
    def acc(a, ty, ct, target=34962, norm=False, mm=False):
        a = np.ascontiguousarray(a); q = dict(bufferView=view(a.tobytes(), target), componentType=ct, count=len(a), type=ty)
        if norm: q['normalized'] = True
        if mm: q['min'] = a.min(0).tolist(); q['max'] = a.max(0).tolist()
        J['accessors'].append(q); return len(J['accessors']) - 1
    pad = lambda a: np.concatenate([a, np.zeros((len(a), 1), a.dtype)], 1); H = up(B.head[[B.BI[b] for b in keep]]) * k; par = [KI[drop.get(B.BN[B.par[B.BI[b]]], B.BN[B.par[B.BI[b]]])] if B.par[B.BI[b]] >= 0 else -1 for b in keep]
    for i, b in enumerate(keep):
        n = dict(name=b.replace('.', '').replace('-', '_'), translation=[round(float(x), 5) for x in H[i] - (H[par[i]] if par[i] >= 0 else 0)]); ch = [j for j in range(len(keep)) if par[j] == i]
        if ch: n['children'] = ch
        J['nodes'].append(n)
    ibm = np.tile(np.eye(4, dtype=np.float32), (len(keep), 1, 1)); ibm[:, 3, :3] = -H; J['skins'].append(dict(joints=list(range(len(keep))), skeleton=0, inverseBindMatrices=acc(ibm.reshape(-1, 16), 'MAT4', 5126, None)))
    top = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, top, 1); w[w < .01] = 0; w[w.sum(1) < 1e-6] = [1, 0, 0, 0]; w /= w.sum(1, keepdims=True); wq = np.floor(w * 255 + .5).astype(int); wq[:, 0] += 255 - wq.sum(1); top[wq == 0] = 0; uv = np.stack([U[:, 0], 1 - U[:, 1]], 1).clip(0, 1)
    st = lambda a, ct, ty: acc(a, ty, ct, norm=True); at = dict(POSITION=acc((up(V) * k).astype(np.float32), 'VEC3', 5126, mm=True), TEXCOORD_0=st(np.round(uv * 65535).astype(np.uint16), 5123, 'VEC2'), JOINTS_0=acc(top.astype(np.uint8), 'VEC4', 5121), WEIGHTS_0=st(wq.astype(np.uint8), 5121, 'VEC4'))
    q = pad(np.round(up(N) * 127).clip(-127, 127).astype(np.int8)); at['NORMAL'] = len(J['accessors']); J['accessors'].append(dict(bufferView=view(q.tobytes(), 34962), componentType=5120, count=len(q), type='VEC3', normalized=True)); J['bufferViews'][-1]['byteStride'] = 4
    pr = dict(attributes=at, indices=acc(T.reshape(-1).astype(np.uint16), 'SCALAR', 5123, 34963)); names = []
    for f in faces:
        d = up(M[f]) * k; nz = np.nonzero(np.abs(d).max(1) > 5e-5)[0]
        if not len(nz): continue
        names.append(f); J['accessors'].append(dict(componentType=5126, count=len(V), type='VEC3', min=np.minimum(d.min(0), 0).tolist(), max=np.maximum(d.max(0), 0).tolist(), sparse=dict(count=len(nz), indices=dict(bufferView=view(nz.astype(np.uint16).tobytes()), componentType=5123), values=dict(bufferView=view(d[nz].astype(np.float32).tobytes()))))); pr.setdefault('targets', []).append(dict(POSITION=len(J['accessors']) - 1))
    me = dict(name=name, primitives=[pr])
    if names: me['extras'] = dict(targetNames=names); me['weights'] = [0] * len(names)
    J['meshes'].append(me); J['nodes'].append(dict(name=name, mesh=0, skin=0))
    if atlas is not None: P = png8(atlas.c) if atlas.k == 1 else webp(name, atlas); J['images'] = [dict(mimeType='image/png' if atlas.k == 1 else 'image/webp', bufferView=view(P))]; J['textures'] = [dict(source=0)]; J['materials'] = [dict(name=name, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0), doubleSided=True, alphaMode='MASK')]; pr['material'] = 0
    if extras: J['scenes'][0]['extras'] = extras
    while len(D) % 4: D.append(0)
    J['buffers'] = [dict(byteLength=len(D))]; js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); os.makedirs(OUT, exist_ok=True); f = os.path.join(OUT, name + '.glb'); open(f, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(D)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(D), 0x004E4942) + bytes(D))
    print('BUILT', name, 'triangles', len(T), 'points', len(V), 'KB', os.path.getsize(f) // 1024, 'height', round(float(V[:, 2].max() * k), 2))
def webp(name, atlas, q=86):  # the big pictures: all their colours, packed small
    im = bpy.data.images.new(name, atlas.W, atlas.H, alpha=True); im.alpha_mode = 'STRAIGHT'; im.pixels.foreach_set(np.concatenate([atlas.c[..., :3].clip(0, 1), (atlas.c[..., 3:] > .5) * .97 + .03], 2).astype(np.float32).ravel()); f = os.path.join(os.environ.get('TEMP', HERE), f'bellmont-{name}-{os.getpid()}.webp'); im.filepath_raw = f; im.file_format = 'WEBP'; im.save(quality=q); b = open(f, 'rb').read(); os.remove(f); return b
def picture(name, atlas): bpy_im = bpy.data.images.new(name, atlas.W, atlas.H, alpha=True); bpy_im.pixels.foreach_set(np.concatenate([atlas.c[..., :3], np.maximum(atlas.c[..., 3:], .25)], 2).astype(np.float32).ravel()); bpy_im.filepath_raw = os.path.join(os.environ.get('SHOTS', HERE), name + '-atlas.png'); bpy_im.file_format = 'PNG'; bpy_im.save()
