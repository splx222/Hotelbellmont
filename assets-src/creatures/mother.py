# The Mother (D7): 2.4 m, a colourless bathing gown, wet hair to the waist in 12 strips that swing, a face nobody can make out.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shape import *
QUICK = bool(os.environ.get('QUICK')); F = Flesh(); B = Bones(); add = B.add
# ---------------- bones ----------------
add('hips', 'root', (0, 1.22, -.01), (0, 1.40, -.01), .05); add('s1', 'hips', (0, 1.40, -.01), (0, 1.62, -.015), .05); add('s2', 's1', (0, 1.62, -.015), (0, 1.84, -.02), .05); add('s3', 's2', (0, 1.84, -.02), (0, 2.04, -.015), .04); add('neck', 's3', (0, 2.05, -.012), (0, 2.16, .002), .025); add('head', 'neck', (0, 2.16, .002), (0, 2.38, .01), .02)
LIMBS = {}
for s, X in ((1, 'AL'), (-1, 'AR')):
    dr = unit(A(s * .17, -1, .02)); root = A(s * .175, 1.975, -.015); el = root + dr * .44; wr = el + dr * .42; side = unit(A(-dr[1], dr[0], 0)); side = side * (1 if side[0] * s > 0 else -1); fr = A(0, 0, 1); k = 1.16; fs = []
    add(X + '0', 's3', (s * .03, 2.0, -.015), root, .05); add(X + '1', X + '0', root, el, .035); add(X + '2', X + '1', el, wr, .03); add(X + '4', X + '2', wr, wr + dr * .09 * k, .014)
    for i in range(4): o = -1.5 + i; d1 = unit(dr + side * .07 * o); a = wr + dr * (.095 - .004 * o * o) * k + side * .0195 * o * k; l = (.040, .045, .043, .034)[i] * k; b = a + d1 * l; c = b + unit(d1 + fr * .10) * l * .75; e = c + unit(d1 + fr * .2) * l * .62; add(f'{X}f{i}1', X + '4', a, b, .008); add(f'{X}f{i}2', f'{X}f{i}1', b, e, .008); fs.append((a, b, c, e))
    LIMBS[X] = dict(root=root, el=el, wr=wr, dr=dr, side=side, k=k, f=fs, s=s)
SK = 6
for i in range(SK): a = i / SK * 2 * math.pi; q = lambda r, y: (math.sin(a) * r, y, math.cos(a) * r * .8 - .01); add(f'k{i}1', 'hips', q(.15, 1.12), q(.19, .62), .1); add(f'k{i}2', f'k{i}1', q(.19, .62), q(.25, .02), .1)
HAIR = [0, 27, -27, 52, -52, 84, -84, 122, -122, 152, -152, 180]; LEVEL = (2.20, 1.92, 1.62, 1.28)
def strand(deg):  # where a strip hangs: over the skull, then straight down, in front of the shoulders or behind them
    a = math.radians(deg); S, C = math.sin(a), math.cos(a); fr = 1 if abs(deg) < 100 else -1; P = []
    for q in np.linspace(.10, 1.50, 5): P.append((S * math.sin(q) * .098, 2.275 + math.cos(q) * .128, .006 + C * math.sin(q) * .122))
    for y in (2.16, 2.05, 1.93, 1.78, 1.62, 1.45, 1.27): d = smooth(-y, -2.22, -1.95); x = S * (.104 + .042 * d); z = (C * .128 if fr > 0 else C * .122); z = z + (fr * (.135 if fr > 0 else -.0) - z * (1 if fr > 0 else 0)) * d if fr > 0 else z + (-.135 - z) * d; P.append((x + .006 * math.sin(deg + y * 9), y + .02 * math.sin(deg * 3.), z + .004 * math.cos(deg * 2 + y * 11)))
    return np.array(P)
PATH = [strand(d) for d in HAIR]
for i, P in enumerate(PATH):
    at = [np.array([np.interp(-y, -P[4:, 1], P[4:, c]) for c in range(3)]) for y in LEVEL]
    for j in range(3): add(f'h{i}{j}', 'head' if j == 0 else f'h{i}{j - 1}', at[j], at[j + 1], .02)
# ---------------- flesh: what is not under cloth ----------------
F.ell((0, 2.275, .0), (.080, .112, .097), .03).ell((0, 2.205, .034), (.053, .058, .052), .03).cone((0, 2.268, .088), (0, 2.232, .103), .009, .011, .014).line([(0, 1.98, -.02), (0, 2.08, -.012), (0, 2.2, .0)], [.075, .047, .046], .03)
for s in (1, -1): F.ell((s * .031, 2.272, .096), (.019, .013, .016), .012, cut=True)
F.line([(x, 2.184 - 3 * x * x, .088 - 9 * x * x) for x in np.linspace(-.024, .024, 5)], .0022, .003, cut=True)
for L in LIMBS.values():
    e, w, d, sd, k = (L[q] for q in ('el', 'wr', 'dr', 'side', 'k')); z = A(0, 0, 1); F.line([e + d * .10, e + d * .24, w], [.034, .027, .021], .015).ell(w, (.024, .02, .019), .01).cone(w, w + d * .085 * k, .020 * k, .036 * k, .012, flat=(z, .42))
    for a, b, c, t in L['f']: F.cone(w + d * .03, a, .012, .0108 * k, .006).cone(a, b, .0100 * k, .0088 * k, .003).ell(b, (.0100 * k,) * 3, .003).cone(b, c, .0088 * k, .0076 * k, .003).cone(c, t, .0076 * k, .0050 * k, .003)
    a = w + d * .03 - sd * .022; F.line([w + d * .015 - sd * .008, a, a + d * .042 - sd * .018 + z * .012, a + d * .078 - sd * .024 + z * .018], [.013, .0125, .0095, .0055], .008)
v, t = F.skin(.006 if QUICK else .0036); print('skin', len(t)); hands = np.abs(v[:, 0]) > .15; HT, BT = v, t
def light(m, n, keepf):  # one lump of it, thinned by itself
    tt = t[m[t].all(1)]; u, i = np.unique(tt, return_inverse=True); q, r = thin(v[u], i.reshape(-1, 3), 9000, None, False); q, r = fold(q, r, n, keepf(q)); q = q - F.grad(q, .002) * F.far(q)[:, None]; return q, r, F.grad(q, .002)
SOFT = [b for b in B.BN if b[0] in 'kh' and b[-1].isdigit()]
def flesh(m, n, keepf): q, r, nn = light(m, n, keepf); W = B.weights(q, SOFT); return q, r, nn, W
hv, ht, hn, hW = flesh(~hands, 420, lambda q: np.where((q[:, 2] > .04) & (q[:, 1] > 2.15), 1.7, 1.)); av, at_, an, aW = flesh(hands, 1420, lambda q: np.where(q[:, 1] < 1.12, 1.6, 1.))
# ---------------- the gown: rings round the body, with folds that deepen towards the hem; and two wide sleeves ----------------
ROW = [(2.105, .053, .050, -.004), (2.075, .056, .054, -.006), (2.045, .082, .062, -.010), (2.015, .140, .070, -.014), (1.975, .180, .080, -.016), (1.91, .178, .098, -.012), (1.80, .163, .108, -.008), (1.66, .143, .102, -.008), (1.52, .132, .096, -.008), (1.38, .150, .106, -.010), (1.24, .172, .124, -.012), (1.08, .180, .140, -.012), (.90, .188, .154, -.012), (.70, .202, .172, -.012), (.48, .222, .194, -.012), (.26, .246, .220, -.012), (.02, .285, .262, -.012)]; NC = 40
def fold_(a, y): k = smooth(-y, -1.62, -.5); return 1 + k * (.085 * np.sin(a * 7 + 1.3 + .5 * math.sin(y * 3)) + .05 * np.sin(a * 11 + y * 2.1)) + (.012 * np.sin(a * 9 + y * 17)) * (y < 2.03)
gv, ga = [], []
for y, a_, b_, z_ in ROW:
    for j in range(NC): a = j / NC * 2 * math.pi + math.pi; r = fold_(a, y); gv.append((math.sin(a) * a_ * r, y + (.035 * math.sin(a * 5 + .7) if y < .1 else 0), math.cos(a) * b_ * r + z_)); ga.append(a)
gv, ga = np.array(gv), np.array(ga); gt, gu = [], []
for i in range(len(ROW) - 1):
    for j in range(NC):
        a, b, c, d = i * NC + j, i * NC + (j + 1) % NC, (i + 1) * NC + (j + 1) % NC, (i + 1) * NC + j; u = [(j, -ROW[i][0]), (j + 1, -ROW[i][0]), (j + 1, -ROW[i + 1][0]), (j, -ROW[i + 1][0])]; u = [(p, 2.2 + q) for p, q in u]
        for q in ((0, 3, 1), (1, 3, 2)): gt.append([(a, b, c, d)[k] for k in q]); gu.append([(u[k][0] / NC, -u[k][1]) for k in q])
gt, gu = np.array(gt), np.array(gu); gW = np.zeros((len(gv), len(B.BN))); y = gv[:, 1]
def put(W, n, m): W[:, B.BI[n]] += m
up = [('hips', -9, 1.40), ('s1', 1.40, 1.62), ('s2', 1.62, 1.84), ('s3', 1.84, 9)]; sh = lambda y, e: smooth(y, e - .07, e + .07); C = [np.ones(len(y)), sh(y, 1.42), sh(y, 1.64), sh(y, 1.86), smooth(y, 2.04, 2.10), np.zeros(len(y))]
for i, n in enumerate(('hips', 's1', 's2', 's3', 'neck')): put(gW, n, C[i] - C[i + 1])
sk = smooth(-y, -1.20, -.95); lo = smooth(-y, -.75, -.45); gW[:, B.BI['hips']] *= 1 - sk
for i in range(SK):
    d = np.abs((ga - i / SK * 2 * math.pi + math.pi) % (2 * math.pi) - math.pi); w = np.clip(1 - d / (2 * math.pi / SK), 0, 1); w = w * w * (3 - 2 * w); put(gW, f'k{i}1', sk * w * (1 - lo)); put(gW, f'k{i}2', sk * w * lo)
arm = smooth(np.abs(gv[:, 0]), .13, .185) * smooth(y, 1.84, 1.95) * .55
for s, X in ((1, 'AL'), (-1, 'AR')): m = arm * (gv[:, 0] * s > 0); gW *= (1 - m)[:, None]; put(gW, X + '0', m * .5); put(gW, X + '1', m * .5)
gW /= gW.sum(1, keepdims=True)
sv, st_, su, sW, sa = [], [], [], [], []; SR = [(-.030, .014, .020, 0), (-.012, .044, .056, 0), (.045, .062, .070, 0), (.16, .062, .064, 0), (.30, .058, .060, -.002), (.42, .060, .062, -.004), (.52, .066, .072, -.010), (.62, .078, .094, -.022), (.72, .092, .124, -.040)]; NS = 14; full = []
for X, L in LIMBS.items():
    s, d, r0 = L['s'], L['dr'], L['root']; sd = L['side']; base = sum(len(q) for q in sv); pts = []; W = np.zeros((len(SR) * NS, len(B.BN)))
    for i, (h, a_, b_, dz) in enumerate(SR):
        for j in range(NS):
            a = j / NS * 2 * math.pi; rr = 1 + .07 * math.sin(a * 5 + h * 6) * smooth(h, .1, .6); pts.append(r0 + d * (h + (.02 * math.sin(a * 3) if i == len(SR) - 1 else 0)) + sd * math.sin(a) * a_ * rr + A(0, 0, 1) * (-math.cos(a) * b_ * rr + dz)); f = float(smooth(h, .34, .54)); g = float(smooth(-h, -.10, .06)); w = W[i * NS + j]; w[B.BI[X + '2']] = f; w[B.BI[X + '1']] = (1 - f) * (1 - g * .6); w[B.BI[X + '0']] = (1 - f) * g * .6
    tt, uu = [], []
    for i in range(len(SR) - 1):
        for j in range(NS):
            q4 = (i * NS + j, i * NS + (j + 1) % NS, (i + 1) * NS + (j + 1) % NS, (i + 1) * NS + j); u4 = ((j, SR[i][0]), (j + 1, SR[i][0]), (j + 1, SR[i + 1][0]), (j, SR[i + 1][0]))
            for q in ((0, 1, 3), (1, 2, 3)) if s > 0 else ((0, 3, 1), (1, 3, 2)): tt.append([q4[k] for k in q]); uu.append([(u4[k][0] / NS, -u4[k][1]) for k in q])
    full.append((np.array(pts), np.array(tt), np.array(uu), W))
# ---------------- the picture: 512 x 256 ----------------
AT = Atlas(512, 256); wet = lambda y: smooth(-y, -1.0, -.35)
def out(v, t):  # the outside, whichever way the triangles were written
    n = core.normals(v, t); return n
def cloth(kind):
    def f(g):
        p, n = g.pos, unit(g.nrm); u = g.uv[:, 0] * 2 * math.pi; c = HEX('#9aa09b') * (.80 + .30 * fbm(p * 26, 4)[:, None]) * (.92 + .16 * noise(p * [240, 90, 240], 2))[:, None]; k = 7 if kind == 'gown' else 5; y = p[:, 1]
        fd = .5 + .5 * np.sin(u * 7 + 1.3 + math.pi * 7 + .5 * np.sin(y * 3)); c = c * (1 - (.40 * smooth(1 - fd, .45, 1) * smooth(-y, -1.7, -.7) if kind == 'gown' else 0 * y))[:, None]; q = np.sin(u * 23 + 5 * fbm(p * 5, 6) + y * 2); c = c * (.90 + .10 * smooth(q, -.7, .5))[:, None]   # it clings and hangs in small folds
        low = wet(y) if kind == 'gown' else smooth(-y, -1.45, -1.25) * .5; c = c + (HEX('#5b675c') * (.7 + .5 * fbm(p * 11, 8)[:, None]) - c) * (.55 * low)[:, None]; m = smooth(fbm(p * [6, 3, 6], 13), .54, .7); c = c * (1 - .26 * m)[:, None]; rust = smooth(fbm(p * 5, 19), .62, .74) * low; c = c + (HEX('#5e4e3a') - c) * (.4 * rust)[:, None]
        if kind == 'gown': c = c * (1 - .45 * smooth(-np.abs(y - 2.055), -.012, -.004))[:, None] * (1 - .30 * smooth(-np.abs(y - 1.50), -.10, 0) * smooth(np.sin(u * 17 + 2), .1, .8))[:, None]; b = (np.abs(p[:, 0]) < .006) & (p[:, 2] > 0) & (y > 1.52) & (y < 2.04); c = c * np.where(b, .62, 1)[:, None]; e = np.where((np.hypot(p[:, 0], ((y - 1.58) % .075) - .0375) < .0085) & (p[:, 2] > 0) & (y > 1.54) & (y < 2.03), 1, 0); c = c + (HEX('#c9c6b8') - c) * (.8 * e)[:, None]   # a placket with buttons, shut to the neck
        return c * (.72 + .28 * smooth(n[:, 1], -.8, .5))[:, None]
    return f
def skinp(face):
    def f(g):
        p, nl = g.pos, g.nrm; o = open_(F, p, nl); s = fbm(p * 40, 5); c = HEX('#9aa096') * (.84 + .3 * s[:, None]); m = smooth(fbm(p * 11, 7), .5, .66); c = c + (HEX('#6e7d7a') - c) * (.45 * m)[:, None]; ve = np.abs(fbm(p * [22, 9, 22], 31, 2) - .5) * 2; c = c * (1 - .10 * (1 - smooth(ve, 0, .16)))[:, None]
        if face:  # under the hair there is only shadow: nothing one could describe afterwards
            hair = smooth(p[:, 1] - 2.30 - .9 * p[:, 2] * 0, -.005, .02) + smooth(-p[:, 2], -.03, .0) * (p[:, 1] > 2.10); hair = np.clip(hair, 0, 1); st = noise(np.stack([np.arctan2(p[:, 0], p[:, 2]) * 26, p[:, 1] * 6, 0 * s], 1), 3); c = c * (.42 + .1 * s)[:, None] * [.95, 1, 1]; h = HEX('#15130f') * (.6 + 1.0 * st)[:, None]; c = c + (h - c) * hair[:, None]
            for q in (1, -1): a = np.linalg.norm((p - A(q * .031, 2.272, .09)) / A(.022, .017, .04), axis=1); c = c * (1 - .75 * (1 - smooth(a, .5, 1.3)))[:, None]
        else:
            for L in LIMBS.values():
                for a, b, cc, tt in L['f']: q = unit(tt - cc); h = (p - cc) @ q / np.linalg.norm(tt - cc); near = np.linalg.norm(p - cc - np.clip((p - cc) @ q, 0, .04)[:, None] * q, axis=1) < .015; c = c + (HEX('#4b5557') - c) * (.55 * smooth(h, .1, .8) * near)[:, None]
        return c * (.32 + .75 * o)[:, None]
    return f
parts = []
def part(v, t, uv, w, rect, paint, nr=None, box=None, mirror=None):
    q = Part(v, t, uv, w); q.nr = nr if nr is not None else core.normals(q.v, q.t)
    if mirror is not None: q.uv = mirror; parts.append(q); return q
    AT.put(q, rect, paint, box=box); parts.append(q); return q
g = Part(gv, gt, gu, gW); nn = core.normals(gv, gt); c = gv.copy(); c[:, 1] = 0; turned = (nn * c).sum(1).mean() < 0
if turned: gt = gt[:, ::-1]; gu = gu[:, ::-1]
part(gv, gt, gu, gW, (0, 0, 196, 256), cloth('gown'))
sl = []
for i, (p, t2, u2, w) in enumerate(full):
    ax = LIMBS['AL' if i == 0 else 'AR']; h = (p - ax['root']) @ ax['dr']; o = p - ax['root'] - h[:, None] * ax['dr']
    if (core.normals(p, t2) * o).sum(1).mean() < 0: t2 = t2[:, ::-1]; u2 = u2[:, ::-1]
    sl.append(part(p, t2, u2, w, (196, 0, 60, 256), cloth('sleeve')) if i == 0 else None)
    if i == 1: a = u2.reshape(-1, 2); lo, hi = a.min(0), a.max(0); part(p, t2, None if False else u2, w, None, None, mirror=((u2 - lo) * (A(60, 256) - 4) / (hi - lo) + 2 + [196, 0]) / [512, 256])
uv = unroll(hv, ht, (0, 1.95, -.01), (0, 2.4, .0), about=.42); part(hv, ht, uv, hW, (256, 128, 104, 128), skinp(True), hn)
for i, (X, L) in enumerate(LIMBS.items()):
    m = av[at_].mean(1)[:, 0] * L['s'] > 0; u, inv = np.unique(at_[m], return_inverse=True); q = av[u] - L['wr']; tt = inv.reshape(-1, 3); fr = an[u][tt][..., 2].sum(1) >= 0; uv = np.stack([(q @ L['side'])[tt] + np.where(fr, 0, .15)[:, None], np.maximum(q @ L['dr'], -.32)[tt] * np.where((q @ L['dr'])[tt] < 0, .35, 1)], -1)
    if i == 0: bx = (uv.reshape(-1, 2).min(0) - .002, uv.reshape(-1, 2).max(0) + .002); part(av[u], tt, uv, aW[u], (256, 0, 104, 128), skinp(False), an[u], box=bx)
    else: part(av[u], tt, uv, aW[u], None, None, an[u], mirror=(((uv - bx[0]) * (A(104, 128) - 4) / (bx[1] - bx[0])).clip(0, [100, 124]) + 2 + [256, 0]) / [512, 256])
AT.c[..., 3] = 1; RH = (360, 0, 152, 256); core.hair_strip(AT, RH, '#1c1914', '#3a382e', tips=.80)
rng = np.random.default_rng(4)
for i, P in enumerate(PATH):
    n = len(P); a = math.radians(HAIR[i]); wd = np.interp(np.arange(n), [0, 2, 4, 7, n - 1], [.022, .060, .074, .070, .044]) * (1.0 if abs(HAIR[i]) < 100 else 1.12); vv, uu, W = [], [], np.zeros((n * 3, len(B.BN))); off = A(math.sin(a), 0, math.cos(a)); lane = i % 4; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); L /= L[-1]
    for r in range(n):
        T = unit(P[min(n - 1, r + 1)] - P[max(0, r - 1)]); o = off if r > 4 else unit(P[r] - A(0, 2.275, .006)); k = smooth(-P[r][1], -2.05, -1.9); o = unit(o * (1 - k) + A(0, 0, 1 if abs(HAIR[i]) < 100 else -1) * k); sd = unit(np.cross(T, o)); lift = .004 + .0016 * (i % 3)
        for j, x_ in enumerate((-.5, 0, .5)):
            vv.append(P[r] + sd * x_ * wd[r] + o * (lift - .010 * abs(x_) * 2)); uu.append(((RH[0] + (lane + .06 + .88 * (x_ + .5)) * RH[2] / 4) / 512, (RH[3] * (1 - L[r]) * .985 + 2) / 256)); y_ = P[r][1]; w = W[r * 3 + j]
            q = [1, *(smooth(-y_, -LEVEL[m] - .09, -LEVEL[m] + .09) for m in range(3)), 0]
            for m, b in enumerate(('head', f'h{i}0', f'h{i}1', f'h{i}2')): w[B.BI[b]] = q[m] - q[m + 1]
    vv, uu = np.array(vv), np.array(uu); tt = []
    for r in range(n - 1):
        for j in range(2): a0 = r * 3 + j; tt += [(a0, a0 + 3, a0 + 1), (a0 + 1, a0 + 3, a0 + 4)]
    tt = np.array(tt); nn = core.normals(vv, tt)
    if (nn * np.repeat([off], len(vv), 0)).sum(1).mean() < 0: tt = tt[:, ::-1]
    part(vv, tt, uu[tt], W, None, None, mirror=uu[tt])
print('gown', len(gt), 'sleeves', len(full[0][1]) * 2, 'head', len(ht), 'arms', len(at_), 'hair', len(tt) * 12)
for q in parts: q.v, q.nr = bl(q.v), bl(q.nr)
B.finish(); glb('mother', B, parts, AT, faces=(), extras=dict(arms={k: dict(root=L['root'].tolist(), el=L['el'].tolist(), wr=L['wr'].tolist(), dir=L['dr'].tolist()) for k, L in LIMBS.items()}, hair=HAIR)); print('bones', len(B.BN))
if os.environ.get('SHOTS'): picture('mother', AT)
