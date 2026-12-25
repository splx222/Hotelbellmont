# The Listener (D5): small, thin, pale brown. Smooth skin where eyes would be, ears as long as its forearm that turn one by one.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shape import *
QUICK = bool(os.environ.get('QUICK')); F = Flesh(); B = Bones(); add = B.add; N = 7; STEP = .055; HIP, TOP = .60, .60 + .055 * 7; NECK, HEAD = TOP, TOP + .058; Z0 = -.022
# ---------------- bones ----------------
p = 'root'
for i in range(N): p = add(f's{i + 1}', p, (0, HIP + STEP * i, Z0), (0, HIP + STEP * (i + 1), Z0), .02)
add('n1', p, (0, NECK, -.014), (0, HEAD, -.006), .02); add('head', 'n1', (0, HEAD, -.006), (0, HEAD + .15, .01), .018); add('jaw', 'head', (0, HEAD + .028, .01), (0, HEAD + .012, .062), .012); add('ribs', 's5', (0, .88, 0), (0, .88, .04), .02)
EAR = {}
for s, q in ((1, 'L'), (-1, 'R')):
    b = A(s * .050, HEAD + .083, -.006); e = unit(A(s * .74, .62, -.26)); n = A(s * .30, .10, .95); n = unit(n - (n @ e) * e); w = np.cross(n, e); add('ear' + q + '0', 'head', b, b + e * .105, .016); add('ear' + q + '1', 'ear' + q + '0', b + e * .105, b + e * .245, .02); EAR[q] = (b, e, n, w)
TH = math.radians(24); LIMBS = {}
def limb(X, s, arm):
    if arm: root, par, dr, U, W2 = A(s * .082, .945, -.004), f's{N - 1}', A(s * math.sin(TH), -math.cos(TH), 0), .245, .24; g0 = (0, .925, -.02)
    else: root, par, dr, U, W2 = A(s * .050, .600, -.008), 's1', unit(A(s * .12, -1, 0)), .285, .27; g0 = (0, .615, -.018)
    side = A(-dr[1], dr[0], 0); side = side * (1 if side[0] * s > 0 else -1); el = root + dr * U; wr = el + dr * W2; k = .66 if arm else .74; fr = A(0, 0, 1)
    add(X + '0', par, g0, root, .025); add(X + '1', X + '0', root, el, .02); add(X + '2', X + '1', el, el + dr * W2 / 2, .016); add(X + '3', X + '2', el + dr * W2 / 2, wr, .02); add(X + '4', X + '3', wr, wr + dr * .105 * k, .013); fs = []
    for i in range(3):
        o = -1 + i; an = math.radians(19 * o); d1 = unit(dr * math.cos(an) + side * math.sin(an)); a = wr + dr * (.104 - .006 * abs(o)) * k + side * .030 * o * k; b = a + d1 * .066 * k; c = b + unit(d1 + fr * .15) * .05 * k; e = c + unit(d1 + fr * .5) * .038 * k; add(f'{X}f{i}1', X + '4', a, b, .008); add(f'{X}f{i}2', f'{X}f{i}1', b, e, .008); fs.append((a, b, c, e))
    LIMBS[X] = dict(root=root, el=el, wr=wr, dr=dr, side=side, k=k, f=fs, arm=arm, s=s)
limb('AL', 1, True); limb('AR', -1, True); limb('LL', 1, False); limb('LR', -1, False)
# ---------------- flesh ----------------
F.line([(0, .57, -.028), (0, .72, -.026), (0, .86, -.034), (0, 1.0, -.018)], [.024, .026, .028, .024], .015).ell((0, .885, .004), (.074, .108, .056), .025).ell((0, .745, .004), (.052, .085, .043), .04).ell((0, .620, -.006), (.062, .050, .042), .03)
for i in range(N): y = HIP + STEP * (i + .5); F.cone((0, y + .005, -.048), (0, y - .009, -.070), .0115, .0065, .009)
def half(s):
    F.cone((s * .010, .968, .022), (s * .080, .955, .0), .008, .009, .010).ell((s * .046, .918, -.047), (.026, .046, .010), .014).cone((s * .024, .985, -.014), (s * .082, .948, -.004), .015, .021, .025)
    b, e, n, w = EAR['L' if s > 0 else 'R']; M = [e, w, n]; F.cone(b - e * .012, b + e * .035, .014, .016, .014).ell(b + e * .130, (.128, .058, .017), .012, R=M).cone(b + e * .20, b + e * .258 + n * .004, .020, .0035, .015, flat=(n, .5)).ell(b + e * .128 + n * .0185, (.108, .044, .0165), .006, R=M, cut=True).line([b + e * .03 + w * .004 + n * .006, b + e * .085 - w * .012 + n * .004, b + e * .155 + w * .004 + n * .001], [.0055, .0065, .003], .006).line([b + e * .05 - w * .026 + n * .002, b + e * .12 - w * .034 + n * .001, b + e * .19 - w * .022 + n * .0], [.004, .0045, .002], .006)
F.both(half); F.line([(0, .97, -.014), (0, 1.03, -.008), (0, 1.09, 0)], [.030, .0235, .026], .02)
Y = HEAD; F.ell((0, Y + .084, -.004), (.054, .062, .078), .02).ell((0, Y + .046, .042), (.032, .032, .044), .035).cone((0, Y + .082, .060), (0, Y + .056, .090), .015, .012, .02)
for s in (1, -1): F.ell((s * .030, Y + .088, .078), (.022, .020, .014), .022, cut=True).ell((s * .0060, Y + .0545, .1015), (.0020, .0042, .005), .002, cut=True).cone((s * .043, Y + .068, .046), (s * .028, Y + .052, .060), .009, .007, .014)
for L in LIMBS.values():
    r, e, w, d, sd, k, s = (L[q] for q in ('root', 'el', 'wr', 'dr', 'side', 'k', 's')); z = A(0, 0, 1)
    if L['arm']: F.ell(r, (.023, .025, .022), .018).line([r, r + d * .08, r + d * .18, e], [.020, .0195, .0140, .0140], .012).ell(e, (.0165, .018, .016), .012).line([e, e + d * .055 + sd * .002, e + d * .155, w], [.0145, .0165, .0110, .0100], .012)
    else: F.line([r + A(0, .012, 0), r + d * .09, r + d * .21, e], [.033, .029, .0185, .0170], .02).ell(e + z * .005, (.019, .022, .019), .012).line([e, e + d * .07 - z * .007, e + d * .18, w], [.0170, .0195, .0118, .0112], .012)
    F.ell(w, (.0135, .012, .0115), .008).cone(w - d * .006, w + d * .10 * k, .020 * k, .036 * k, .010, flat=((0, 0, 1), .5))
    for a, b, c, t in L['f']: F.cone(w + d * .012, a, .0105 * k, .0135 * k, .006).cone(a, b, .0125 * k, .0112 * k, .004).ell(b, (.0128 * k,) * 3, .003).cone(b, c, .0112 * k, .0092 * k, .003).cone(c, t, .0092 * k, .0025 * k, .002)
LIP = lambda x: Y + .0325 - 5 * x * x; F.line([(x, LIP(x), .0850 - 18 * x * x) for x in np.linspace(-.021, .021, 7)], .0028, .003, cut=True).ell((0, Y + .0315, .046), (.017, .0055, .034), .004, cut=True)
def ribs(s):
    for j in range(7):
        y0 = .965 - j * .024; w = .060 + .016 * math.sin(math.pi * min(1, (j + 1.2) / 6)); q = []
        for t in np.linspace(0, 1, 7): an = -math.pi / 2 + math.pi * t * (.95 if j < 5 else .75); q.append((s * max(math.cos(an) * w, .008), y0 - .036 * math.sin(math.pi * t * .5) ** 1.4, math.sin(an) * .055 + .003))
        q = np.array(q); dd = F.d(q); n = unit(q * [1, 0, 1]); F.line(q - n * (dd[:, None] + .001), .0045, .006, fine=True)
F.both(ribs)
v, t = F.skin(.005 if QUICK else .003); print('skin', len(t)); v, t = thin(v, t, 30000, None, False); keep = np.full(len(v), 1.)
x, y, z = v.T; hand = np.min([np.linalg.norm(v - (L['wr'] + L['dr'] * .1), axis=1) - .115 for L in LIMBS.values()], 0) < 0; ear = np.min([np.where((v - q[0]) @ q[1] > .02, 0, 9) + np.abs((v - q[0]) @ q[3]) for q in EAR.values()], 0) < .08; ear &= y > HEAD + .05; head = y > HEAD - .01; keep[(np.abs(x) > .095) & (y < .96) | (y < .55)] = 1.25; keep[hand] = 1.9; keep[head] = 1.35; keep[ear & (np.abs(x) > .06)] = 1.15; lip = (np.abs(y - LIP(0)) < .012) & (z > .02) & (np.abs(x) < .028); keep[lip] = 2.6; keep[(np.abs(y - (Y + .075)) < .04) & (z > .045)] = 2.0
v, t = fold(v, t, 2500, keep); v = v - F.grad(v, .0015) * F.far(v)[:, None]; n = F.grad(v, .0015); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); print('thin', len(t), 'turned', ((f * n[t[:, 0]]).sum(1) < 0).sum()); x, y, z = v.T
# ---------------- which bone moves what ----------------
SOFT = ('jaw', 'ribs'); W = B.weights(v, SOFT)
def give(name, m): m = np.clip(m, 0, 1); W[:] = W * (1 - m[:, None]); W[:, B.BI[name]] += m
give('jaw', smooth(-(y - LIP(np.clip(x, -.024, .024))), -.001, .001) * smooth(z, .005, .035) * smooth(y, Y - .012, Y + .008) * (y > Y - .012)); give('ribs', .7 * smooth(-np.abs(y - .885), -.11, -.04) * smooth(z, -.03, .015) * (np.abs(x) < .09))
# ---------------- the picture: 512 x 256, one half for the body, one for head, ears and hands ----------------
AT = Atlas(512, 256); nm = np.array(B.BN)[np.array([W[t].sum(1).argmax(1)]).ravel()]; G = {}; ec = v[t].mean(1)
for q, (b, e, _, _) in EAR.items(): G['ear' + q] = np.array([k[:4] == 'ear' + q for k in nm]) & ((ec - b) @ e > .018)
pock = lambda p: np.minimum((((p - A(0, Y + .0315, .046)) / A(.0185, .0068, .036)) ** 2).sum(1), np.where((np.abs(p[:, 1] - LIP(p[:, 0])) < .0034) & (np.abs(p[:, 0]) < .0225) & (p[:, 2] < .0875 - 18 * p[:, 0] ** 2) & (p[:, 2] > .02), .9, 9)); mou = np.stack([pock(v[t[:, i]]) for i in range(3)], 1).max(1) < 1.2; print('mouth', mou.sum())
G['head'] = np.array([k in ('head', 'n1', 'jaw') or k[:3] == 'ear' for k in nm]) & ~G['earL'] & ~G['earR']
for X in LIMBS: G[X] = np.array([q[:2] == X and q != X + '0' and not (q == X + '4' or 'f' in q) for q in nm]); G[X + 'h'] = np.array([q[:2] == X and (q == X + '4' or 'f' in q) for q in nm])
for q in G: G[q] &= ~mou
G['torso'] = ~np.any(list(G.values()) + [mou], 0)
def paint(g):
    p, nl = g.pos, g.nrm; p = p - nl * F.far(p, True)[:, None] * .8; nf = F.grad(p, .0016, True); o = open_(F, p, nf, ((.008, .5), (.022, .7), (.06, .8))); u = fbm(p * 15, 5); s = fbm(p * 70, 9); c = HEX('#a08463') * (.82 + .36 * s[:, None]); m = smooth(u, .50, .66)[:, None]; c = c * (1 - .5 * m) + HEX('#604b37') * .5 * m
    back = smooth(-nf[:, 2], -.1, .7) * smooth(-p[:, 1], -HEAD - .15, -HEAD + .02); c = c * (1 - .30 * back)[:, None]; pale = smooth(nf[:, 2], .3, .9) * smooth(-np.abs(p[:, 1] - .8), -.25, -.1) * (np.abs(p[:, 0]) < .08); c = c + (HEX('#c6b298') - c) * (.4 * pale)[:, None]
    hard = smooth(F.far(p - nf * .007, True) / -.007, .55, 1.02); c = c + (HEX('#cdb898') - c) * (.42 * (1 - hard))[:, None]; c = c * (1 - .20 * smooth(noise(p * [70, 330, 70], 17), .55, .85) * smooth(fbm(p * 13, 4), .42, .6))[:, None]   # creased where it folds
    for b, e, n, w in EAR.values():  # thin skin: redder, with veins that run out to the rim
        q = p - b; h, a, d = q @ e, q @ w, nf @ n; k = smooth(h, .025, .07) * (np.abs(a) < .09) * (np.abs(q @ n) < .05); inn = k * smooth(d, .1, .6); r = np.arctan2(a, h + .02); vein = np.abs(np.sin(r * 11 + 2.2 * fbm(p * 28, 3) + h * 9)) + .5 * smooth(np.abs(a), .040, .056); c = c + (HEX('#97604d') * (.75 + .5 * s[:, None]) - c) * (.62 * inn)[:, None] + (HEX('#8f7258') - c) * (.3 * (k - inn).clip(0))[:, None]; c = c * (1 - .34 * k * (1 - smooth(vein, .0, .16)))[:, None]; ed = smooth((h / .255 - .5) ** 2 * 4 + (a / .062) ** 2, .80, 1.05) * k; c = c * (1 - .28 * ed)[:, None]
    fc = (p[:, 1] > Y + .02) & (p[:, 2] > .0) & (np.abs(p[:, 0]) < .06)
    for s_ in (1, -1): a = np.linalg.norm((p - A(s_ * .030, Y + .088, .062)) / A(.022, .019, .03), axis=1); c = c + (HEX('#9d7a66') - c) * (.38 * (1 - smooth(a, .3, 1.2)) * fc)[:, None]; b_ = np.linalg.norm((p - A(s_ * .0060, Y + .0545, .096)) / A(.0034, .0054, .012), axis=1); c = c * (1 - .75 * (1 - smooth(b_, .7, 1.3)))[:, None]
    lp = (1 - smooth(np.abs(p[:, 1] - LIP(p[:, 0])), .002, .008)) * smooth(p[:, 2], .02, .045) * smooth(-np.abs(p[:, 0]), -.030, -.020) * fc; c = c + (HEX('#6b3f33') - c) * (.55 * lp)[:, None]
    for L in LIMBS.values():
        for a, b, cc, tt in L['f']: q = unit(tt - cc); h = (p - cc) @ q / np.linalg.norm(tt - cc); near = np.linalg.norm(p - cc - np.clip((p - cc) @ q, 0, .05)[:, None] * q, axis=1) < .011; c = c * (1 - .62 * smooth(h, .05, .6) * near)[:, None]
    c = c * (.30 + .80 * o)[:, None] * (1 + .28 * ((nf * nl).sum(1) - 1).clip(-1, 0))[:, None]; return c
RECT = dict(torso=(0, 0, 112, 256), AL=(112, 0, 60, 256), LL=(172, 0, 72, 256), head=(244, 100, 148, 156), earL=(392, 100, 120, 156), ALh=(244, 0, 130, 100), LLh=(374, 0, 126, 100)); parts = []
def cutout(m, uv): u, inv = np.unique(t[m], return_inverse=True); q = Part(v[u], inv.reshape(-1, 3), uv, W[u]); q.nr = n[u]; return q
for k, m in G.items():
    if not m.any(): continue
    if k == 'torso': uv = unroll(v, t[m], (0, .55, -.01), (0, 1.0, -.01), about=.36)
    elif k == 'head': uv = unroll(v, t[m], (0, HEAD - .05, -.002), (0, HEAD + .2, .008), about=.30)
    elif k[:3] == 'ear': b, e, nn, w = EAR[k[3]]; q = v[t[m]] - b; fr = (n[t[m]] @ nn).sum(1) >= 0; a = q @ w * (1 if k[3] == 'L' else -1); uv = np.stack([a + np.where(fr, 0, .14)[:, None], q @ e], -1)
    elif k[2:] == 'h': L = LIMBS[k[:2]]; q = v[t[m]] - L['wr']; fr = n[t[m]][..., 2].sum(1) >= 0; uv = np.stack([q @ L['side'] + np.where(fr, 0, .16)[:, None], q @ L['dr']], -1)
    else: L = LIMBS[k]; vv = v.copy(); vv[:, 0] *= L['s']; R0 = L['root'] * [L['s'], 1, 1]; uv = unroll(vv, t[m], R0, R0 + L['dr'] * [L['s'], 1, 1], about=.12)
    q = cutout(m, uv); q.key = k; parts.append(q)
mate = {'AR': 'AL', 'LR': 'LL', 'ARh': 'ALh', 'LRh': 'LLh', 'earR': 'earL'}
for q in parts:
    if q.key in mate: continue
    pal = [o for o in parts if mate.get(o.key) == q.key]; al = np.concatenate([o.uv.reshape(-1, 2) for o in [q] + pal]); bx = (al.min(0), al.max(0)); r = RECT[q.key]; pad = 2; sc = (A(r[2], r[3]) - 2 * pad) / (bx[1] - bx[0])
    for o in pal: o.uv = ((o.uv - bx[0]) * sc + pad + [r[0], r[1]]) / [512, 256]
    AT.put(q, r, paint, box=bx); print('painted', q.key, r)
if mou.any(): q = cutout(mou, np.stack([np.full((mou.sum(), 3), 506 / 512), (4 + 60 * smooth(v[t[mou]][..., 2], .03, .07)) / 256], -1)); parts.append(q); AT.c[0:70, 500:512, :3] = HEX('#0c0504') + (HEX('#4a261d') - HEX('#0c0504')) * smooth(np.arange(70), 8, 62)[:, None, None]
AT.c[..., 3] = 1
for q in parts: q.v = bl(q.v); q.nr = bl(q.nr)
ears = {q: dict(base=b.tolist(), dir=e.tolist(), face=nn.tolist()) for q, (b, e, nn, w) in EAR.items()}
B.finish(); glb('listener', B, parts, AT, faces=(), extras=dict(ears=ears, limbs={k: dict(root=L['root'].tolist(), el=L['el'].tolist(), wr=L['wr'].tolist(), dir=L['dr'].tolist(), side=L['side'].tolist(), tip=L['f'][1][3].tolist()) for k, L in LIMBS.items()})); print('bones', len(B.BN))
if os.environ.get('SHOTS'): picture('listener', AT)
