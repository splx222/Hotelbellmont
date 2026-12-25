# Daniel's right arm as he sees it himself -> src/arms/daniel-arm.glb.  blender -b --factory-startup -P arm.py
# base.glb and the four pictures are the arm of The Third Voice (the owner's own game; MakeHuman, CC0): hand skin and sleeve in the
# hand's own frame (fingers -z, back +y, thumb -x), with the frame of every joint. New here: everything that is painted.
import sys, os, json, struct, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'people', 'pipeline'))
from core import *; HERE = os.path.dirname(os.path.abspath(__file__))
b = open(os.path.join(HERE, 'base.glb'), 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; J = json.loads(b[20:20 + n]); BIN = b[28 + n:]
KIND = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5126: np.float32}; SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = KIND[a['componentType']]; k = SIZE[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', np.dtype(t).itemsize * k); q = np.stack([np.frombuffer(BIN, t, k, o + r * st) for r in range(a['count'])]).astype(float)
    if a.get('normalized'): q /= {5120: 127, 5121: 255, 5122: 32767, 5123: 65535}[a['componentType']]
    return q
def pic(f): i = bpy.data.images.load(os.path.join(HERE, f)); a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); return a.reshape(i.size[1], i.size[0], 4).astype(float)
X = J['scenes'][0]['extras']; FR = {k: np.array(v).reshape(4, 4).T for k, v in X['frames'].items()}; INV = {k: np.linalg.inv(v) for k, v in FR.items()}
part = [];
for m in J['meshes']: p = m['primitives'][0]; a = p['attributes']; part.append({k: acc(a[s]) for k, s in (('v', 'POSITION'), ('n', 'NORMAL'), ('uv', 'TEXCOORD_0'), ('j', 'JOINTS_0'), ('w', 'WEIGHTS_0'))} | {'t': acc(p['indices']).astype(int).reshape(-1, 3)})
hand, sleeve = part; hand['v0'] = hand['v'].copy()
sm = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(np.clip((t - a) / (b - a), 0, 1)); at = lambda k, P: P @ INV[k][:3, :3].T + INV[k][:3, 3]; LEN = lambda f, j: np.linalg.norm(FR[f'f{f}{j + 1}'][:3, 3] - FR[f'f{f}{j}'][:3, 3]) if j < 3 else TIP[f]
W_ = hand['j'].astype(int); BN = ['upper', 'fore', 'cuff', 'twist', 'hand'] + [f'f{f}{j}' for f in range(1, 6) for j in (1, 2, 3)]; weight = lambda k: ((W_ == BN.index(k)) * hand['w']).sum(1)
TIP = {f: float(-at(f'f{f}3', hand['v'][weight(f'f{f}3') > .6])[:, 2].min()) for f in range(1, 6)}
# where each picture is laid: skin on the left, cloth on the right of 1024 x 512
SZ = 512; H8 = BVHTree.FromPolygons([Vector(q) for q in hand['v']], [tuple(int(i) for i in t) for t in hand['t']])
def field(p):  # every texel of a part: place, normal, own old uv, and how far apart the texels are
    uv = np.stack([p['uv'][:, 0], 1 - p['uv'][:, 1]], 1); T, A, B = raster(uv[p['t']] * SZ, SZ, SZ); m = T >= 0; t = p['t'][T[m]]; a = np.stack([1 - A[m] - B[m], A[m], B[m]], 1)[..., None]
    return m, (p['v'][t] * a).sum(1), unit((p['n'][t] * a).sum(1)), (uv[t] * a).sum(1), (p['j'][t], p['w'][t] * a)

def spread(m, c):
    R = np.zeros((SZ, SZ, 3)); R[m] = c; f = m.copy()
    for _ in range(40):
        if f.all(): break
        S_ = np.zeros_like(R); n = np.zeros((SZ, SZ))
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): S_ += np.roll(R * f[..., None], (dy, dx), (0, 1)); n += np.roll(f, (dy, dx), (0, 1))
        new = ~f & (n > 0); R[new] = S_[new] / n[new][:, None]; f |= new
    R[~f] = c.mean(0); return R
def open_(P, N, st=3, far=.05, k=20):  # how open a point of the hand is: the sides of fingers, the hollow of the palm, the fold of the thumb
    out = np.ones(len(P)); g = np.arange(k) + .5; z = np.sqrt(1 - g / k * .98); ph = g * 2.399963; D = np.stack([np.cos(ph) * np.sqrt(1 - z * z), np.sin(ph) * np.sqrt(1 - z * z), z], 1)
    for i in range(0, len(P), st):
        nn = Vector(N[i]); a = nn.orthogonal().normalized(); b = nn.cross(a); o = Vector(P[i]) + nn * .0012; hit = 0
        for d in D: r = H8.ray_cast(o, a * d[0] + b * d[1] + nn * d[2], far); hit += 0 if r[0] is None else 1 - .7 * r[3] / far
        out[i:i + st] = 1 - hit / k
    return out
def soft2(m, x, k):  # blurred over the picture, inside its own field
    G = np.zeros((SZ, SZ)); C = m.astype(float); G[m] = x
    for ax in (0, 1): G = sum(np.roll(G, i, ax) for i in range(-k, k + 1)); C = sum(np.roll(C, i, ax) for i in range(-k, k + 1))
    return G[m] / np.maximum(C[m], 1e-9)
def line(d, w): return np.exp(-(d / w) ** 2)
def seg(P, pts, w, fade=.25):  # how near a drawn line is; it runs out at both ends
    best = np.zeros(len(P)); pts = [np.array(p, float) for p in pts]; L = np.cumsum([0] + [np.linalg.norm(b - a) for a, b in zip(pts, pts[1:])])
    for i, (a, b) in enumerate(zip(pts, pts[1:])): d = b - a; u = np.clip(((P - a) @ d) / (d @ d), 0, 1); s = (L[i] + u * (L[i + 1] - L[i])) / L[-1]; e = np.minimum(np.minimum(s, 1 - s) / fade, 1); best = np.maximum(best, line(np.linalg.norm(P - a - u[:, None] * d, axis=1), w * (.45 + .55 * e)) * e ** .6)
    return best
def curve(p, n=14):  # through these points, smoothly
    p = [np.array(q, float) for q in p]; p = [2 * p[0] - p[1], *p, 2 * p[-1] - p[-2]]; o = []
    for i in range(1, len(p) - 2):
        for u in np.linspace(0, 1, n, endpoint=False): a, b, c, d = p[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return o + [p[-2]]

# ---------------- skin ----------------
m, P, N, UV, (JT, WT) = field(hand); wt = np.zeros((len(P), len(BN))); 
for c in range(3):
    for k in range(4): np.add.at(wt, (np.arange(len(P)), JT[:, c, k].astype(int)), WT[:, c, k])
back = sm(-.25, .35, N[:, 1]); palm = 1 - back; F = {k: wt[:, BN.index(k)] for k in BN}
im, nm = look(pic('skin.webp'), UV)[:, :3], look(pic('skin-n.webp'), UV)[:, :3] * 2 - 1; low = np.stack([soft2(m, im[:, i], 9) for i in range(3)], 1); own = (im - low) * 1.35  # the photograph gives the small changes, not the colour
tone = HEX('#b98a6c') * (1 + .10 * (noise(P * 95, 1) - .5)[:, None]) * (1 + .08 * (noise(P * 30, 5) - .5)[:, None]); c = tone * (1 - .12 * back[:, None]) + own * .9
red = np.zeros(len(P)); dark = np.zeros(len(P)); lite = np.zeros(len(P)); blue = np.zeros(len(P)); dirt_ = np.zeros(len(P))
for f in range(1, 6):
    on = [F[f'f{f}{j}'] for j in (1, 2, 3)]; every = sum(on)
    for j in (1, 2, 3):
        L = at(f'f{f}{j}', P); x, y, z = L.T; near = np.clip((F[f'f{f}{j}'] + (F[f'f{f}{j - 1}'] if j > 1 else F['hand'])) * 1.6, 0, 1); r = .0085 if f < 5 else .0072; top = sm(-.1, .55, (N @ FR[f'f{f}{j}'][:3, :3])[:, 1]); under = 1 - sm(-.55, .0, (N @ FR[f'f{f}{j}'][:3, :3])[:, 1])
        if j > 1 or f == 1:  # folds over a joint: an oval of fine wrinkles on the back, one or two deep lines inside
            wob = .0009 * (noise(P * 500, f + j) - .5)
            for k, (dz, s) in enumerate(((-.0042, .45), (-.0021, .8), (0, 1), (.0021, .85), (.0043, .5))): bend = dz * (1 + .0) + np.sign(dz) * (x / r) ** 2 * .0016 * (abs(dz) / .004) ; dark += near * top * s * line(z - bend - wob, .00042) * .30 * np.exp(-(x / (r * .85)) ** 4)
            lite += near * top * np.exp(-((z / .006) ** 2 + (x / (r * .8)) ** 2)) * .05; red += near * top * np.exp(-((z / .0075) ** 2 + (x / r) ** 2)) * .75
        for dz in ((0, .0021) if j < 3 or f == 1 else (0,)): dark += near * under * line(z - dz - .0006 * (noise(P * 420, 9 + f + j) - .5) - .012 * x * (1 if dz else -1) * .3, .00055) * (.26 if dz == 0 else .13)
    L = at(f'f{f}3', P); x, y, z = L.T; n3 = N @ FR[f'f{f}3'][:3, :3]; tip = TIP[f]; big = 1.28 if f == 1 else .82 if f == 5 else 1.0
    # the nail: a bed, a pale moon at its root, a cut edge, the skin that frames it
    hw = .0056 * big; z1 = -tip + .0022; z0 = z1 + .0112 * big; mid = (z0 + z1) / 2; hl = (z0 - z1) / 2; u = x / hw; w = (z - mid) / hl; ov = (np.abs(u) ** 3.2 + np.abs(w) ** (3.0)) ** (1 / 3.1); up = sm(.25, .55, n3[:, 1]) * (F[f'f{f}3'] > .5)
    bed = up * (1 - sm(.93, 1.02, ov)); rim = up * line(ov - 1.03, .055); nail = HEX('#c99a86') * (1 + .1 * (1 - u ** 2)[:, None]); moon = sm(.52, .72, w + .18 * u * u); edge = 1 - sm(-.94, -.80, w - .08 * u * u); nail = nail * (1 - .5 * moon[:, None]) + HEX('#dcc0b0') * .5 * moon[:, None]; nail = nail * (1 - .8 * edge[:, None]) + HEX('#d9cdb8') * .8 * edge[:, None]
    gl = np.exp(-(((u + .28) / .2) ** 2)) * (1 - np.abs(w) ** 4).clip(0) * .16; nail = nail * (1 - .05 * noise(P * [2600, 1, 1], f)[:, None]) + gl[:, None]; c = c * (1 - bed[:, None]) + nail * bed[:, None]; dark += rim * .34; dirt_ += up * line(w + 1.0, .09) * (np.abs(u) < .95) * .55
    red += F[f'f{f}3'] * under * .55 + F[f'f{f}3'] * .2; hold = bed if f == 1 else np.maximum(hold, bed)
    # prints of the finger ends: a whorl of fine ridges
    q = np.stack([x, (z + tip * .55) * .8], 1); rr = np.linalg.norm(q, axis=1); dark += F[f'f{f}3'] * under * (.5 + .5 * np.sin(rr * 9500 + 1.5 * np.arctan2(q[:, 1], q[:, 0]))) * .05
K = {f: FR[f'f{f}1'][:3, 3] for f in range(1, 6)}; inhand = F['hand'] + F['twist'] + sum(F[f'f{f}1'] for f in range(1, 6)) * .6; xz = P[:, [0, 2]]
for f in range(2, 6):  # the big knuckles, and the cords that run from them to the wrist
    k = K[f][[0, 2]]; d = np.linalg.norm((xz - k) / [.0085, .0095], axis=1); red += back * np.exp(-d ** 2) * .9 * (inhand > .2); lite += back * np.exp(-(d * 1.2) ** 2) * .04; a = np.array([.0045 - (f - 3) * .0055, -.012]); s = seg(xz, [k + [0, .006], (k + a) / 2 + [0, 0], a], .0017, .3) * back * np.clip(inhand, 0, 1); lite += s * .07; o = seg(xz, [k + [.0032, .006], (k + a) / 2 + [.0032, 0], a + [.002, 0]], .0016, .3) * back * np.clip(inhand, 0, 1); dark += o * .10
    for dz in (-.002, 0, .002): dark += back * line(P[:, 2] - K[f][2] - dz - .02 * (P[:, 0] - K[f][0]) ** 2 / .01, .0004) * np.exp(-((P[:, 0] - K[f][0]) / .006) ** 4) * .13
for v in ([[.010, -.004], [.013, -.026], [.007, -.044], [.012, -.062]], [[.013, -.026], [.021, -.042], [.022, -.060]], [[-.004, -.006], [-.008, -.024], [-.002, -.040], [-.004, -.060]], [[-.008, -.024], [-.018, -.036], [-.021, -.052]], [[.007, -.044], [-.002, -.040]]): blue += seg(xz + (noise(P * 160, 3)[:, None] - .5) * .003, curve(v), .0018, .3) * back * np.clip(inhand, 0, 1)
for v, s in (([[-.030, -.074], [-.012, -.071], [-.002, -.056], [.001, -.034], [-.004, -.014]], 1.), ([[-.031, -.073], [-.012, -.064], [.010, -.055], [.027, -.041]], .9), ([[.036, -.066], [.018, -.072], [.000, -.082], [-.008, -.094]], .95), ([[.004, -.012], [.005, -.036], [.004, -.060]], .45)): dark += seg(xz + (noise(P * 120, 8)[:, None] - .5) * .0022, curve(v), .0012, .22) * palm * (F['hand'] > .3) * .2 * s; red += seg(xz, curve(v), .0035) * palm * .4 * s  # life, head, heart
for z0 in (-.004, .001, .0065): dark += palm * line(P[:, 2] - z0 - .0012 * np.sin(P[:, 0] * 140), .0007) * .17 * (np.abs(P[:, 0]) < .03)
red += palm * (np.exp(-(((xz - [.022, -.045]) / [.013, .026]) ** 2).sum(1)) + np.exp(-(((xz - [-.024, -.034]) / [.014, .02]) ** 2).sum(1)) + .8 * np.exp(-((P[:, 2] + .083) / .009) ** 2)) * .6 * np.clip(F['hand'], 0, 1)
fine = noise(P * 1500, 11) * .5 + noise(P * 800, 12) * .5; dark += np.clip(.42 - fine, 0, 1) * .14 * (1 - hold)  # pores
scr = [([[.004, -.047], [.011, -.053], [.016, -.0545]], .0006, '#8a4438', .75), ([[-.013, -.069], [-.011, -.074]], .0008, '#7a3a30', .7), ([[.019, -.026], [.025, -.029]], .0005, '#d8b4a0', .6)]  # work on old machines leaves its marks
spots = np.clip((noise(P * 260, 21) - .84) * 4, 0, 1) * back; 
hair = np.clip((noise(P * [2400, 2400, 500], 31) - .66) * 3, 0, 1) * back * sm(-.045, .02, P[:, 2]) * .35
import tempfile; CACHE = os.path.join(tempfile.gettempdir(), 'bellmont-arm-ao.npy')  # the shading takes 10 s and only depends on base.glb: kept between runs
if not os.path.exists(CACHE) or len(np.load(CACHE)) != len(P): np.save(CACHE, open_(P, N))
ao = soft2(m, np.load(CACHE), 2); emb = np.clip(nm @ unit(np.array([[.35, .55, .75]]))[0] / .75, .55, 1.5) - 1
c = c * (1 + np.clip(red, 0, 1.2)[:, None] * np.array([.075, -.075, -.085])); c = c * (1 - np.clip(blue, 0, 1)[:, None] * np.array([.17, .075, .035]))
for v, w, col, k in scr: s = (seg(xz, v, w, .3) * back * k)[:, None]; c = c * (1 - s) + HEX(col) * s
c = c * (1 - spots[:, None] * [.07, .1, .13]); c = c * (1 + np.clip(lite, 0, .3)[:, None]) * (1 - np.clip(dark, 0, .62)[:, None] * [.86, 1.0, 1.06]); c = c * (1 - hair[:, None]); g = np.clip(dirt_ + np.clip(dark - .16, 0, 1) * 1.0 * (noise(P * 60, 41) > .45), 0, .7)[:, None]; c = c * (1 - g * .55) + HEX('#2e2620') * g * .55
c = c * (1 + emb[:, None] * 1.15) * (.52 + .48 * np.clip(ao * 1.12, 0, 1))[:, None] * (1 + (1 - np.clip(ao * 1.12, 0, 1))[:, None] * [.16, 0, -.02]); skin = spread(m, np.clip(c, 0, 1))

# ---------------- sleeve ----------------
m, P, N, UV, _ = field(sleeve); fd = np.array(X['fd']); u = P @ fd; ax = P - u[:, None] * fd; e1 = unit(np.cross(fd, [0, 1, 0])[None])[0]; e2 = np.cross(e1, fd); an = np.arctan2(ax @ e1, ax @ e2); end = u.max(); d = end - u
im, nm = look(pic('sleeve.webp'), UV)[:, :3], look(pic('sleeve-n.webp'), UV)[:, :3] * 2 - 1; l = im.mean(1); l = l / np.maximum(soft2(m, l, 26), 1e-3); fold = nm @ unit(np.array([[.45, .35, .7]]))[0] / .7
base = HEX('#3a4145'); weave = 1 + .11 * (np.sin(u * 5200) * np.sin(an * 260)) + .10 * (noise(P * 900, 2) - .5); c = base * weave[:, None] * np.clip(l, .5, 1.5)[:, None] ** .8 * np.clip(fold, .35, 1.7)[:, None] ** 1.35
wear = sm(.45, .75, noise(P * 26, 4) * .6 + noise(P * 90, 6) * .4); c = c * (1 + .16 * wear[:, None]); c = c * (1 - sm(.55, .8, noise(P * 17, 9))[:, None] * .22)
cuff = d < .042; seam = line(d - .042, .0009); st = (line(d - .0385, .0006) + line(d - .0045, .0006) + line(d - .0455, .0006)) * (np.sin(an * 95) > -.1); c = c * (1 - .55 * seam[:, None]) * (1 + .75 * np.clip(st, 0, 1)[:, None]) * (1 + .06 * cuff[:, None]); rim = sm(.004, 0, d); c = c * (1 + .5 * rim[:, None]) * (1 - .3 * line(d - .006, .0016)[:, None])
for a0 in (2.35,): slit = line((an - a0) * .036, .0009) * (d < .042); c = c * (1 - .6 * slit[:, None])
bt = np.hypot((an - 2.05) * .037, d - .021); B = (bt < .0062)[:, None]; hole = (np.minimum(np.hypot((an - 2.05) * .037 - .0014, d - .021), np.hypot((an - 2.05) * .037 + .0014, d - .021)) < .0009)[:, None]; c = np.where(B, HEX('#1c1b19') * (1.5 - .8 * (bt / .0062))[:, None], c); c = np.where(hole, HEX('#6a6a62'), c); c = c * (1 - .45 * line(bt - .0068, .0009)[:, None])
c = c * (1 - 0); cloth = spread(m, np.clip(c, 0, 1))

# ---------------- one picture, one mesh ----------------
A = np.concatenate([skin, cloth], 1); A = np.concatenate([A, np.ones((SZ, 2 * SZ, 1))], 2)

def pal(c):  # skin has most of the colours, cloth the rest
    Cs, ixs = palette(c[:, :SZ, :3], 176); Cc, ixc = palette(c[:, SZ:, :3], 80, 2); ix = np.concatenate([ixs.reshape(SZ, SZ), ixc.reshape(SZ, SZ).astype(int) + len(Cs)], 1).astype(np.uint8); C = np.concatenate([Cs, Cc]); raw = np.zeros((SZ, 2 * SZ + 1), np.uint8); raw[:, 1:] = ix[::-1]; ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    return b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', 2 * SZ, SZ, 8, 3, 0, 0, 0)) + ch(b'PLTE', C.tobytes()) + ch(b'IDAT', zlib.compress(raw.tobytes(), 9)) + ch(b'IEND', b'')
png = pal(A); V, NN, U, JJ, WW, T = [], [], [], [], [], []; o = 0
for i, p in enumerate(part): V.append(p['v']); NN.append(p['n']); U.append(np.stack([(p['uv'][:, 0] + i) / 2, p['uv'][:, 1]], 1)); JJ.append(p['j']); WW.append(p['w']); T.append(p['t'] + o); o += len(p['v'])
cat = np.concatenate; bufs = [cat(V).astype(np.float32), cat([(cat(NN) * 127).round().astype(np.int8), np.zeros((o, 1), np.int8)], 1), (cat(U) * 65535).round().astype(np.uint16), cat(JJ).astype(np.uint8), (cat(WW) * 255).round().astype(np.uint8), cat(T).astype(np.uint16).ravel()]
out = b''; views = []; 
for q in bufs + [png]: d = q if isinstance(q, bytes) else q.tobytes(); views.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': len(d)}); out += d + b'\0' * (-len(d) % 4)
views[1]['byteStride'] = 4; AC = [dict(bufferView=0, componentType=5126, count=o, type='VEC3', min=cat(V).min(0).tolist(), max=cat(V).max(0).tolist()), dict(bufferView=1, componentType=5120, normalized=True, count=o, type='VEC3'), dict(bufferView=2, componentType=5123, normalized=True, count=o, type='VEC2'), dict(bufferView=3, componentType=5121, count=o, type='VEC4'), dict(bufferView=4, componentType=5121, normalized=True, count=o, type='VEC4'), dict(bufferView=5, componentType=5123, count=len(bufs[5]), type='SCALAR')]
G = dict(asset=dict(version='2.0', generator='assets-src/arms'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=[0], extras={**X, 'bones': BN, 'tip': {str(f): TIP[f] for f in TIP}})], nodes=[dict(mesh=0, name='arm')], meshes=[dict(primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, TEXCOORD_0=2, JOINTS_0=3, WEIGHTS_0=4), indices=5, material=0)])], materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0)))], textures=[dict(source=0)], images=[dict(bufferView=6, mimeType='image/png')], accessors=AC, bufferViews=views, buffers=[dict(byteLength=len(out))])
js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); g = struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + out
open(os.path.join(HERE, '..', '..', 'src', 'arms', 'daniel-arm.glb'), 'wb').write(g); open(os.path.join(HERE, 'look.png'), 'wb').write(png); print('ARM', len(g), 'bytes', len(bufs[5]) // 3, 'triangles', o, 'points', TIP, {k: K[k].round(4).tolist() for k in K})
