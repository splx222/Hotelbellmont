# The Guest (D1): 14 vertebrae one can count, limbs too long, a smooth head with two deep upright hollows, a mouth at the root of the neck.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shape import *
QUICK = bool(os.environ.get('QUICK')); F = Flesh(); B = Bones(); STEP = .9 / 14; HIP, TOP = 1.5, 2.4
sy = lambda i: HIP + STEP * i; add = B.add
# ---------------- bones ----------------
p = 'root'
for i in range(14): p = add(f's{i + 1}', p, (0, sy(i), -.035), (0, sy(i + 1), -.035), .022)
for i in range(3): p = add(f'n{i + 1}', p, (0, TOP + .115 * i, -.02 + .006 * i), (0, TOP + .115 * (i + 1), -.014 + .006 * i), .025)
add('head', 'n3', (0, 2.745, -.002), (0, 2.96, .02), .02); add('jaw', 's14', (0, 2.452, -.01), (0, 2.40, .07), .02); add('throat', 'n1', (0, 2.47, .02), (0, 2.56, .05), .02); add('ribs', 's9', (0, 2.12, 0), (0, 2.13, .05), .02); add('belly', 's4', (0, 1.76, 0), (0, 1.77, .04), .02)
TH = math.radians(27); LIMBS = {}
def limb(X, s, arm):
    if arm: root, par, dr, U, W2 = A(s * .150, 2.300, -.005), 's13', A(s * math.sin(TH), -math.cos(TH), 0), .62, .66; g0 = (0, 2.262, -.03)
    else: root, par, dr, U, W2 = A(s * .080, 1.500, -.012), 's1', unit(A(s * .10, -1, 0)), .60, .585; g0 = (0, 1.53, -.03)
    side = A(-dr[1], dr[0], 0) * (1 if s > 0 else -1); side = side * (1 if side[0] * s > 0 else -1); el = root + dr * U; wr = el + dr * W2; k = 1. if arm else 1.12; fr = A(0, 0, 1)
    add(X + '0', par, g0, root, .03); add(X + '1', X + '0', root, el, .028); add(X + '2', X + '1', el, el + dr * W2 / 2, .022); add(X + '3', X + '2', el + dr * W2 / 2, wr, .03); add(X + '4', X + '3', wr, wr + dr * .105 * k, .016); fs = []
    for i in range(4):
        o = (-1.5 + i); an = math.radians(13 * o); d1 = unit(dr * math.cos(an) + side * math.sin(an)); a = wr + dr * (.108 - .006 * abs(o)) * k + side * .0225 * o * k; L1, L2 = .062 * k, .05 * k; b = a + d1 * L1; c = b + unit(d1 + fr * .12) * L2; e = c + unit(d1 + fr * .42) * .074 * k; add(f'{X}f{i}1', X + '4', a, b, .009); add(f'{X}f{i}2', f'{X}f{i}1', b, e, .009); fs.append((a, b, c, e))
    LIMBS[X] = dict(root=root, el=el, wr=wr, dr=dr, side=side, k=k, f=fs, arm=arm, s=s)
limb('AL', 1, True); limb('AR', -1, True); limb('LL', 1, False); limb('LR', -1, False)
# ---------------- flesh ----------------
F.line([(0, 1.45, -.042), (0, 1.75, -.036), (0, 2.1, -.05), (0, 2.42, -.036)], [.032, .036, .036, .04], .02)
F.ell((0, 2.165, .004), (.124, .205, .084), .03).ell((0, 2.315, -.004), (.098, .10, .066), .04).line([(0, 1.58, -.012), (0, 1.80, -.008), (0, 2.02, 0)], [.05, .048, .07], .05, flat=((0, 0, 1), .82)).ell((0, 1.525, -.012), (.094, .072, .056), .04)
for i in range(14): y = sy(i + .5); o = .012 * math.sin(math.pi * np.clip((y - 1.7) / .75, 0, 1)); F.cone((0, y + .008, -.066 - o), (0, y - .014, -.098 - o), .0165, .0095, .012)
for i in range(4): y = TOP + .06 + i * .075; F.cone((0, y + .005, -.05 + .012 * i), (0, y - .01, -.074 + .012 * i), .013, .0075, .012)
def half(s):
    F.cone((s * .03, 1.575, -.045), (s * .098, 1.61, .012), .017, .020, .025).cone((s * .098, 1.61, .012), (s * .078, 1.52, .035), .018, .012, .025)
    F.cone((s * .012, 2.352, .046), (s * .145, 2.335, .0), .0105, .013, .014).ell((s * .078, 2.255, -.077), (.040, .078, .013), .02, R=[[math.cos(.25), s * math.sin(.25), 0], [-s * math.sin(.25), math.cos(.25), 0], [0, 0, 1]])
    F.cone((s * .045, 2.40, -.02), (s * .15, 2.31, -.008), .024, .034, .04)
    F.cone((s * .035, 2.41, .032), (s * .046, 2.72, .0), .009, .008, .014)
F.both(half); F.line([(0, 2.38, -.022), (0, 2.58, -.012), (0, 2.76, 0)], [.05, .037, .036], .03).ell((0, 2.455, .018), (.068, .060, .050), .035)
F.ell((0, 2.872, .004), (.0665, .112, .090), .03).ell((0, 2.80, .022), (.050, .092, .064), .04).ell((0, 2.758, .034), (.030, .045, .036), .03)
for L in LIMBS.values():
    r, e, w, d, sd, k, s = (L[q] for q in ('root', 'el', 'wr', 'dr', 'side', 'k', 's')); z = A(0, 0, 1)
    if L['arm']: F.ell(r, (.040, .044, .038), .03).line([r, r + d * .2 + sd * .004, r + d * .45, e], [.033, .029, .0215, .023], .02).ell(e, (.028, .032, .027), .02).cone(e - z * .012, e - z * .030 - d * .014, .014, .010, .014).line([e, e + d * .15 + sd * .003, e + d * .42, w], [.024, .0265, .0165, .0155], .02)
    else: F.line([r + A(0, .02, 0), r + d * .2, r + d * .45, e], [.053, .044, .029, .027], .03).ell(e + z * .008, (.030, .036, .030), .02).line([e, e + d * .16 - z * .010, e + d * .42, w], [.027, .030, .018, .017], .02)
    F.ell(w, (.0205, .018, .017), .012).cone(w - d * .01, w + d * .10 * k, .021 * k, .031 * k, .014, flat=((0, 0, 1), .5))
    for a, b, c, t in L['f']: F.cone(w + d * .02, a, .010, .0112 * k, .008).ell(a, (.0118 * k,) * 3, .006).cone(a, b, .0098 * k, .0088 * k, .004).ell(b, (.0108 * k,) * 3, .004).cone(b, c, .0088 * k, .0074 * k, .003).cone(c - (c - b) * .1, c + (t - c) * .5 + z * .001, .0074 * k, .0048 * k, .003).cone(c + (t - c) * .5 + z * .001, t, .0048 * k, .0011, .002)
    # tendons, veins, knuckles: only painted
    for a, b, c, t in L['f']: F.cone(w - z * .012 - d * .05, a - z * .009, .0035, .004, .006, fine=True)
    F.cone(r + d * .1 + z * .02, e + z * .02 - d * .03, .007, .004, .01, fine=True).cone(e + d * .03 + z * .016, w + z * .013, .006, .0045, .008, fine=True).cone(e + d * .05 - z * .016 + sd * .008, w - z * .010 + sd * .006, .006, .004, .008, fine=True)
# the hollows are real, and so is the mouth: a slit with a pocket behind it
HOL = lambda s: F.ell((s * .0300, 2.868, .083), (.0118, .050, .068), .009, R=[[math.cos(.09), -s * math.sin(.09), 0], [s * math.sin(.09), math.cos(.09), 0], [0, 0, 1]], cut=True); F.both(HOL)
LIP = [(x, 2.452 - 4.5 * x * x, .064 - 8 * x * x) for x in np.linspace(-.062, .062, 9)]
F.line([(x, y + .0105, z - .004) for x, y, z in LIP], .0065, .010).line([(x, y - .0105, z - .004) for x, y, z in LIP], .0065, .010)
F.line([(x * .97, y, z + .010) for x, y, z in LIP], .0052, .003, cut=True, flat=None).ell((0, 2.446, .028), (.050, .017, .040), .008, cut=True)
# ribs, the breastbone and the skull's seams: painted (and a little of them in the shape)
def ribs(s):
    for j in range(9):
        y0 = 2.335 - j * .046; w = .098 + .028 * math.sin(math.pi * min(1, (j + 1.2) / 8)); q = []
        for t in np.linspace(0, 1, 8): an = -math.pi / 2 + math.pi * t * (.97 if j < 6 else .80 - .06 * (j - 6)); x = math.cos(an) * w; zz = math.sin(an) * .083 + .003; q.append((s * max(x, .012), y0 - .075 * math.sin(math.pi * t * .5) ** 1.4 + (.03 * max(0, t - .7) / .3 if j > 2 else 0), zz))
        q = np.array(q); dd = F.d(q); n = unit(q - A(0, 2.17, 0) * [1, 0, 1] - np.stack([0 * q[:, 1], q[:, 1], 0 * q[:, 1]], 1)); q = q - n * (dd[:, None] + .0015); F.line(q, .0072, .010, fine=True)
F.both(ribs); F.cone((0, 2.34, .068), (0, 2.12, .088), .009, .006, .012, fine=True)

v, t = F.skin(.008 if QUICK else .0045); print('skin', len(t)); v, t = thin(v, t, 36000, None, False)
hand = np.min([np.linalg.norm(v - (L['wr'] + L['dr'] * .15), axis=1) - .17 for L in LIMBS.values()], 0) < 0; face = v[:, 1] > 2.40; back = (v[:, 2] < -.06) & (v[:, 1] > 1.45) & (v[:, 1] < 2.8) & (np.abs(v[:, 0]) < .03)
hol = (v[:, 1] > 2.80) & (np.abs(np.abs(v[:, 0]) - .033) < .024) & (v[:, 2] > .0); lip = (np.abs(v[:, 1] - 2.445) < .035) & (v[:, 2] > .0) & (np.abs(v[:, 0]) < .075)
keep = np.full(len(v), 1.); limb_ = (np.abs(v[:, 0]) > .16) & (v[:, 1] < 2.36) | (v[:, 1] < 1.42); keep[limb_] = 1.3; keep[hand] = 1.8; keep[face] = 1.6; keep[back] = 1.3; keep[hol] = 3; keep[lip] = 2.6; v, t = fold(v, t, 7560, keep); v = v - F.grad(v, .0025) * F.far(v)[:, None]; n = F.grad(v, .0025); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); print('thin', len(t), 'turned', ((f * n[t[:, 0]]).sum(1) < 0).sum())
# ---------------- which bone moves what ----------------
SOFT = ('jaw', 'throat', 'ribs', 'belly'); W = B.weights(v, SOFT)
def give(name, m): m = np.clip(m, 0, 1); W[:] = W * (1 - m[:, None]); W[:, B.BI[name]] += m
x, y, z = v.T; low = smooth(-(y - (2.452 - 4.5 * x * x)), -.0015, .0015); inn = smooth(z, .0, .03) * smooth(-np.abs(x), -.085, -.055)
give('jaw', low * inn * smooth(y, 2.335, 2.43)); give('throat', (1 - low) * inn * smooth(-y, -2.60, -2.47) * .9)
give('ribs', .75 * smooth(np.abs(y - 2.15) * -1, -.2, -.05) * smooth(z, -.05, .02) * (np.abs(x) < .16) * (1 - W[:, B.BI['jaw']])); give('belly', .8 * smooth(np.abs(y - 1.77) * -1, -.15, -.03) * smooth(z, -.02, .03) * (np.abs(x) < .1))
# ---------------- teeth: thin pegs, seen only when it opens ----------------
TV, TT, TW = [], [], []
def peg(p, d, r, l, bone):
    a = unit(np.cross(d, A(0, 0, 1))); b = np.cross(d, a); k = sum(map(len, TV)); TV.append(np.array([p + r * (math.cos(q) * a + math.sin(q) * b) for q in (0, 2.09, 4.19)] + [p + d * l])); TT.append(np.array([[0, 1, 3], [1, 2, 3], [2, 0, 3]]) + k); w = np.zeros((4, len(B.BN))); w[:, B.BI[bone]] = 1; TW.append(w)
for i, xx in enumerate(np.linspace(-.044, .044, 11)): yy, zz = 2.452 - 4.5 * xx * xx, .036 - 6 * xx * xx; peg(A(xx, yy + .012, zz), unit(A(0, -1, -.15)), .0034, .019 + .006 * ((i * 7) % 3) / 2, 'throat'); peg(A(xx + .003, yy - .013, zz - .004), unit(A(0, 1, -.2)), .0034, .016 + .006 * ((i * 5) % 3) / 2, 'jaw')
# ---------------- the picture ----------------
# 512 x 512 for the skin, and beside it 256 x 512 for head and hands: one picture, so it is drawn in one go
AT = Atlas(768, 512); S = 2 if QUICK else 1; own = np.array([W[t].sum(1).argmax(1)]).ravel(); nm = np.array(B.BN)[own]; ty = v[t].mean(1)[:, 1]
G = {}; isH = np.array([q in ('head', 'n1', 'n2', 'n3', 'jaw', 'throat') or q == 's14' and c > 2.385 for q, c in zip(nm, ty)]); G['head'] = isH
for X in LIMBS: G[X] = np.array([q[:2] == X and q != X + '0' and not (q == X + '4' or 'f' in q) for q in nm]); G[X + 'h'] = np.array([q[:2] == X and (q == X + '4' or 'f' in q) for q in nm])
hol3 = (np.stack([np.minimum(*[np.linalg.norm((v[t[:, i]] - A(q * .0300, 2.868, .083)) / A(.0130, .0515, .070), axis=1) for q in (1, -1)]) for i in range(3)], 1).max(1) < 1.16) & (ty > 2.78)
mou3 = np.stack([np.minimum((((v[t[:, i]] - A(0, 2.446, .028)) / A(.053, .0195, .045)) ** 2).sum(1), np.where((np.abs(v[t[:, i]][:, 1] - (2.452 - 4.5 * v[t[:, i]][:, 0] ** 2)) < .0075) & (np.abs(v[t[:, i]][:, 0]) < .063) & (v[t[:, i]][:, 2] < .065 - 8 * v[t[:, i]][:, 0] ** 2 + .004) & (v[t[:, i]][:, 2] > .02), .9, 9)) for i in range(3)], 1).max(1) < 1.25; G['head'] &= ~hol3 & ~mou3
for q in G: G[q] &= ~hol3 & ~mou3
G['torso'] = ~np.any(list(G.values()) + [hol3, mou3], 0); print('hollow', hol3.sum(), 'mouth', mou3.sum())
bone, grey, dark, lipc = HEX('#d9cdb2'), HEX('#7f827e'), HEX('#0d0a0a'), HEX('#3d2622')
hole = lambda p: np.minimum(*[np.linalg.norm((p - A(q * .0300, 2.868, .083)) / A(.0130, .0515, .070), axis=1) for q in (1, -1)])
pock = lambda p: np.minimum((((p - A(0, 2.446, .028)) / A(.053, .0195, .045)) ** 2).sum(1), np.where((np.abs(p[:, 1] - (2.452 - 4.5 * p[:, 0] ** 2)) < .0066) & (np.abs(p[:, 0]) < .062) & (p[:, 2] < .064 - 8 * p[:, 0] ** 2 + .004) & (p[:, 2] > .02), .9, 9))
def paint(g):
    p, nl = g.pos, g.nrm; p = p - nl * F.far(p, True)[:, None] * .8; nf = F.grad(p, .0022, True); o = open_(F, p, nf); u = fbm(p * 9, 3); s = fbm(p * 42, 8); sk = HEX('#b7ad9c') * (.86 + .28 * s[:, None]); m = smooth(u, .50, .64)[:, None]; sk = sk * (1 - m * .72) + grey * (.75 + .5 * s[:, None]) * m * .72
    sk = sk * (1 - .16 * smooth(fbm(p * [30, 5, 30], 21), .52, .7)[:, None]); vein = np.abs(fbm(p * [15, 7, 15], 31, 2) - .5) * 2; sk = sk * (1 - .13 * (1 - smooth(vein, .0, .05)) * smooth(fbm(p * 5, 12), .45, .6))[:, None] + HEX('#3d4a55') * (.09 * (1 - smooth(vein, .0, .05)) * smooth(fbm(p * 5, 12), .45, .6))[:, None]
    hard = smooth(F.far(p - nf * .012, True) / -.012, .55, 1.02); ridge = 1 - hard; sk = sk + (bone * 1.02 - sk) * (ridge * .55)[:, None]   # skin thin over bone
    c = sk * (.24 + .84 * o)[:, None] * (1 + .30 * ((nf * nl).sum(1) - 1).clip(-1, 0))[:, None]; c = c * [.97, .965, .95]; c = c + (HEX('#5a4440') - c) * (.22 * (1 - o))[:, None]
    for L in LIMBS.values():
        for a, b, cc, tt in L['f']: q = unit(tt - cc); h = (p - cc) @ q / np.linalg.norm(tt - cc); near = np.linalg.norm(p - cc - np.clip((p - cc) @ q, 0, .09)[:, None] * q, axis=1) < .0125; k = smooth(h, -.10, .06) * near; sp = (HEX('#b9a884') * (1 - smooth(h, .1, .9)[:, None]) + HEX('#3a2c22') * smooth(h, .1, .9)[:, None]) * (.7 + .5 * noise(p * [90, 90, 90], 4))[:, None]; c = c * (1 - k[:, None]) + sp * k[:, None]
    a = hole(p); hz = p[:, 1] > 2.78; c = np.where(hz[:, None], c * (1 - .80 * (1 - smooth(a, 1.0, 1.55)))[:, None], c)
    q = np.abs(p[:, 1] - (2.452 - 4.5 * p[:, 0] ** 2)); fr = smooth(p[:, 2], .0, .03) * smooth(-np.abs(p[:, 0]), -.085, -.06) * (np.abs(p[:, 1] - 2.44) < .06); lp = (1 - smooth(q, .010, .026)) * fr; c = c * (1 - .72 * lp[:, None]) + lipc * (.45 + .6 * o[:, None]) * .72 * lp[:, None]; return c
RECT = dict(torso=(0, 0, 252, 512), AL=(252, 0, 116, 512), LL=(368, 0, 144, 512), head=(512, 256, 256, 256), ALh=(512, 128, 256, 128), LLh=(512, 0, 256, 128)); parts = []; box = {}
def cutout(m, uv): u, inv = np.unique(t[m], return_inverse=True); q = Part(v[u], inv.reshape(-1, 3), uv, W[u]); q.nr = n[u]; return q
for k, m in G.items():
    if not m.any(): continue
    if k in ('torso', 'head'): uv = unroll(v, t[m], (0, 1.40, -.01) if k == 'torso' else (0, 2.37, -.002), (0, 2.40, -.01) if k == 'torso' else (0, 3.0, .01), about=.62 if k == 'torso' else .5)
    elif k[2:] == 'h': L = LIMBS[k[:2]]; q = v[t[m]] - L['wr']; fr = (n[t[m]][..., 2].sum(1) >= 0); a = q @ L['side']; uv = np.stack([a + np.where(fr, 0, .25)[:, None], q @ L['dr']], -1); 
    else: L = LIMBS[k]; q = v[t[m]].copy(); q[..., 0] *= L['s']; vv = v.copy(); vv[:, 0] *= L['s']; R0 = L['root'] * [L['s'], 1, 1]; uv = unroll(vv, t[m], R0, R0 + L['dr'] * [L['s'], 1, 1], about=.2)
    q = cutout(m, uv); q.key = k; parts.append(q)
mate = {'AR': 'AL', 'LR': 'LL', 'ARh': 'ALh', 'LRh': 'LLh'}
for q in parts:
    if q.key in mate: continue
    pal = [o for o in parts if mate.get(o.key) == q.key]; al = np.concatenate([o.uv.reshape(-1, 2) for o in [q] + pal]); bx = (al.min(0), al.max(0)); r = RECT[q.key]; pad = 2; sc = (A(r[2], r[3]) - 2 * pad) / (bx[1] - bx[0])
    for o in pal: o.uv = ((o.uv - bx[0]) * sc + pad + [r[0], r[1]]) / [768, 512]
    AT.put(q, r, paint, box=bx); print('painted', q.key, r)
for m, x0, c0, c1, y0, y1 in ((hol3, 724, HEX('#2c2623'), HEX('#050404'), .100, .045), (mou3, 740, HEX('#4a1c18'), HEX('#0c0303'), .075, .02)):  # inside the holes: darker the deeper
    q = cutout(m, np.stack([np.full((m.sum(), 3), (x0 + 6) / 768), (478 + 30 * smooth(v[t[m]][..., 2], y1, y0)) / 512], -1)); parts.append(q); k = smooth(np.arange(478, 512), 478, 508)[:, None, None]; AT.c[474:512, x0:x0 + 12, :3] = np.concatenate([np.repeat(c1[None, None], 4, 0), c1 + (c0 - c1) * k]) + 0 * AT.c[474:512, x0:x0 + 12, :3]
tp = Part(np.concatenate(TV), np.concatenate(TT), np.zeros((sum(map(len, TT)), 3, 2)), np.concatenate(TW)); tp.uv[:] = (A(762, 506) / [768, 512]); AT.c[500:512, 756:768] = np.append(HEX('#75694f'), 1); tp.nr = unit(tp.v - tp.v.mean(0)); parts.append(tp)
AT.c[..., 3] = 1
for q in parts: q.v = bl(q.v); q.nr = bl(q.nr); 
B.finish(); glb('guest', B, parts, AT, faces=(), extras=dict(limbs={k: dict(root=L['root'].tolist(), el=L['el'].tolist(), wr=L['wr'].tolist(), dir=L['dr'].tolist(), side=L['side'].tolist(), tip=((L['f'][1][3] + L['f'][2][3]) / 2).tolist()) for k, L in LIMBS.items()})); print('bones', len(B.BN))
if os.environ.get('SHOTS'): picture('guest', AT)
