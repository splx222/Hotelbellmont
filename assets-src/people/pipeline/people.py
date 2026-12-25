# The people of the hotel (F2.1, B5): blender -b --factory-startup -P people.py -- name name ..
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from core import *
import time
lum = lambda c: c @ np.array([.3, .55, .15])
def dye(g, col, keep=.75, gain=1., grain=.05, seed=1, scale=900):  # the cloth in another colour, its seams and folds kept
    l = lum(g.col); l = l / max(np.median(l), 1e-3); l = np.clip(1 + (l - 1) * keep, .25, 1.9); n = 1 + grain * (fbm(g.pos * scale, seed, 2) - .5) * 2; a = np.abs(g.nrm); u = np.where((a[:, 0] > a[:, 1])[:, None], g.pos[:, [1, 2]], g.pos[:, [0, 2]]) / .0024; weave = (np.sin(u[:, 0] * math.pi) * np.sin(u[:, 1] * math.pi)) * .035 + (fbm(g.pos * [260, 260, 60], seed + 3, 2) - .5) * .09  # threads, and the slight unevenness of worn cloth
    return HEX(col) * (gain * l * (n + weave))[:, None]
def lit(g, c, ao=1.15, top=.2, wear=.06, seed=4):  # painted light, as the PS2 did it: open places lighter, folds and undersides darker, a little uneven
    return c * (np.clip(g.ao, 0, 1) ** ao * (1 - top / 2 + top * (g.nrm[:, 2] * .5 + .5)) * (1 - wear + 2 * wear * fbm(g.pos * 14, seed)))[:, None]
def dirt(g, c, z0, z1, col='#3a3228', k=.5, seed=8): a = k * smooth(-g.pos[:, 2], -z1, -z0) * smooth(fbm(g.pos * 22, seed), .3, .65); return c * (1 - a[:, None]) + HEX(col) * a[:, None] * .8
def stubble(g, B, k, col='#3a2e28'):
    q = g.pos - B.b('head'); a = smooth(-q[:, 2], -.035, .02) * smooth(-q[:, 1], .02, .06) * smooth(-q[:, 2], .16, .11); lip = np.exp(-((q[:, 0] / .026) ** 2 + ((q[:, 2] + .037) / .011) ** 2)); return a * (1 - lip) * k * (.65 + .7 * hsh(np.floor(g.uv * 1024 / 1.6).astype(int) @ np.array([[1, 0, 0], [0, 1, 0]]), 3)), HEX(col)
def nearest(P, bv): return np.array([bv.find_nearest(Vector(p), .03)[3] or .03 for p in P])

class Person:
    def __init__(s, name, src, parts, heads, size=(1024, 512), field=None, atlas=None, **lids):
        s.t0 = time.time(); s.name = name; s.B = Body(src, ['body', 'brows', 'eyes', 'lashes', 'teeth', *parts]); s.B.p['body'].v = s.B.p['body'].v.copy(); mix(s.B, heads, field, **lids); s.heads = heads; s.A = atlas or Atlas(*size, k=2); core.FINE[0] = 1.75 if s.A.k == 1 else 2.35; atlas or s.A.swatches(428, 224, 84, 160); s.out = []; s.cloth = parts; s.solids(); s.mk = None
    def all(s, L): V, F, k = [], [], 0; [(V.append(p.v), F.append(p.t + n)) for p, n in zip(L, np.cumsum([0] + [len(p.v) for p in L]))]; return np.concatenate(V), np.concatenate(F)
    def solids(s): L = [s.B.p['body'], *[s.B.p[c] for c in s.cloth]]; s.solid = Solid(*s.all(L), np.concatenate([p.w for p in L]), [i for i, b in enumerate(s.B.BN) if b.startswith(('upperarm', 'lowerarm', 'wrist', 'finger'))])
    def under(s, *names): return [s.B.p[c] for c in names if c in s.B.p]
    # head and hands. tone: colour on top of the mixed skins. scalp: colour under the hair and how it flows
    def skin(s, rects, cover, tone='#ffffff', tone_k=0., gain=1., hair='#2a2019', hair2=None, flow=None, volume=0., line=.0, beard=0., beard_col='#3a2e28', brow='#2a2019', brow_k=.9, tired=.3, lips=None, tris=(1450, 500), old=0., gloves=None, extra=None, flush=1., only=None, hold=1.):
        rects = {k: s.A.up(r) for k, r in rects.items()}; B = s.B; b = B.p['body']; u = b.uv.mean(1); isl = islands(b.uv); size = np.bincount(isl)[isl]; mid = b.v[b.t].mean(1) - B.b('head'); face = isl == 0; mouth = (np.abs(size - 796) < 30) & (u[:, 0] > .75); hand = (u[:, 1] < .2) & (u[:, 0] > .36) & (u[:, 0] < .764) & (size > 1000) & ~face; chest = (u[:, 1] > .8) & (u[:, 0] > .236) & (u[:, 0] < .53); hd = ~hand
        cov = hidden(b, cover, reach=.09); cov &= b.v[:, 2] < B.b('neck01')[2] - .012; seen = ~cov[b.t].all(1); hh = B.b('head'); W = sum(s.heads.values()); mixed = lambda uv, k: sum(w / W * look(_shr(f'{n}-skin.jpeg', k), uv)[:, :3] for n, w in s.heads.items() if w > 0) / sum(w / W for w in s.heads.values() if w > 0)
        ns = np.array([source(n)['head'][0] for n in s.heads]); bl, bb = B.p['lashes'], B.p['brows'];  tb = tree(bb.v, bb.t); bi = image(bb.img); s.hairmask = None; scalp0 = lambda uv: smooth(.30 - lum(sum(w / W * look(_shr(f'{n}-skin.jpeg', 4), uv)[:, :3] for n, w in s.heads.items() if n != 'director' and w > 0) / max(1e-6, sum(w / W for n, w in s.heads.items() if n != 'director' and w > 0))) if any(n != 'director' and w > 0 for n, w in s.heads.items()) else np.zeros(len(uv)), -.06, .06)
        s.scalp = scalp0
        if volume:  # the head under the hair grows outwards: the mass of the hair itself
            first = np.zeros((len(b.v), 2)); first[b.t[face].reshape(-1)] = b.uv[face].reshape(-1, 2); on = np.zeros(len(b.v), bool); on[np.unique(b.t[face])] = True; a = scalp0(first) * on; n = b.n; q = b.v - hh; ear = (np.abs(q[:, 0]) > .066) & (q[:, 2] > -.01) & (q[:, 2] < .085) & (q[:, 1] > -.075) & (q[:, 1] < .02); a = a * ~ear * (1 - smooth(-q[:, 1], .03, .055) * smooth(-q[:, 2], -.105, -.085)); v = volume(q) if callable(volume) else volume; b.v = b.v + n * (a * v)[:, None]
        def paint(g):
            k = 1024 * .352 / (rects['head'][2] - 4); c = mixed(g.uv, max(1, round(k))); q = g.pos - hh; m = scalp0(g.uv) * (1 - smooth(-q[:, 1], .045, .07) * smooth(-q[:, 2], -.095, -.075)); ez = np.exp(-((((np.abs(q[:, 0]) - (B.b('eye.L') - hh)[0]) / .024) ** 2 + ((q[:, 2] - (B.b('eye.L') - hh)[2]) / .017) ** 2)) ** 3) * (q[:, 1] < -.055); sk = np.median(c[(q[:, 1] < -.09) & (q[:, 2] > .07) & (q[:, 2] < .1)], 0); dk = ez * smooth(-lum(c) / lum(sk), -.92, -.7); c = c * (1 - dk[:, None]) + sk * [.86, .78, .76] * dk[:, None]
            gray = lum(c)[:, None]; c = gray + (c - gray) * flush; c = c * (1 - tone_k) + lum(c)[:, None] * HEX(tone) * tone_k * 1.25; c = c * gain
            for sx in (1, -1):  # tired eyes
                e = B.b('eye.L') - hh; d = np.exp(-(((q[:, 0] - sx * e[0]) / .019) ** 2 + ((q[:, 2] - e[2] + .017) / .0085) ** 2)) * (q[:, 1] < -.05); c = c * (1 - d[:, None] * tired * np.array([.45, .6, .5]))
            a, bc = stubble(g, B, beard, beard_col); c = c * (1 - a[:, None]) + bc * a[:, None]
            if lips: l = smooth(c[:, 0] - c[:, 1] * 1.18 - .1, 0, .1)[:, None] * (np.abs(q[:, 0]) < .035)[:, None]; c = c * (1 - l * .6) + HEX(lips) * lum(c)[:, None] * 2 * l * .6
            if old: w = fbm(q * [420, 200, 520], 5) ; c = c * (1 - old * .16 * smooth(w, .5, .85) * smooth(-q[:, 1], .04, .08) * (1 - m))[:, None]; sp = smooth(noise(q * 75, 9), .86, .93) * old * .28; fr = smooth(np.abs(np.sin(q[:, 2] * 420 + 1.5 * np.sin(q[:, 0] * 60))), .9, 1) * smooth(q[:, 2], .066, .078) * smooth(-q[:, 2], -.112, -.1) * (np.abs(q[:, 0]) < .05) * (q[:, 1] < -.06) * (1 - m) * old * .16; ex = np.exp(-(((np.abs(q[:, 0]) - (np.abs(q[:, 2] + .01) * .28 + .029)) / .0032) ** 2)) * smooth(-np.abs(q[:, 2] + .012), -.03, -.018) * (q[:, 1] < -.05) * old * .26; c = c * (1 - (fr + ex))[:, None]; c = c * (1 - sp[:, None] * [.3, .45, .5])
            h = np.zeros(len(q)); near = np.nonzero((q[:, 1] < -.05) & (q[:, 2] > .0) & (q[:, 2] < .09))[0]  # brows and lashes, off their cards onto the skin
            for i in near:
                p, n = Vector(g.pos[i]), Vector(g.nrm[i]); r = tb.ray_cast(p - n * .004, n, .014)
                if r[0] is None: r = tb.ray_cast(p + n * .004, -n, .014)
                if r[0] is not None: t = bb.t[r[2]]; A = bb.v[t]; e0, e1, e2 = A[1] - A[0], A[2] - A[0], np.array(r[0]) - A[0]; d00, d01, d11, d20, d21 = e0 @ e0, e0 @ e1, e1 @ e1, e2 @ e0, e2 @ e1; dn = d00 * d11 - d01 * d01; y = (d11 * d20 - d01 * d21) / dn; z = (d00 * d21 - d01 * d20) / dn; uv = bb.uv[r[2]].T @ np.array([1 - y - z, y, z]); h[i] = look(_shr(bb.img, 4 // s.A.k), uv[None])[0, 3]
            c = c * (1 - (np.clip(h * 1.5, 0, 1) * brow_k)[:, None]) + HEX(brow) * (np.clip(h * 1.5, 0, 1) * brow_k)[:, None]; X, Lo, Up, xa, xb = B.lid; ax = np.abs(q[:, 0]); z = g.pos[:, 2]; on = smooth(ax, xa - .001, xa + .002) * smooth(-ax, -xb - .004, -xb + .001) * (q[:, 1] < -.05); zu = np.interp(ax, X, Up); zl = np.interp(ax, X, Lo); k2 = on * np.maximum(.88 * (1 - smooth(np.abs(z - zu - .0004), .0006, .0019)), np.maximum(.5 * (1 - smooth(np.abs(z - zl + .0003), .0002, .0013)), .3 * (1 - smooth(np.abs(z - zu - .0062), .0003, .0016)))); g.ao = np.where((np.abs(np.abs(q[:, 0]) - e[0]) < .024) & (np.abs(q[:, 2] - e[2]) < .016) & (q[:, 1] < -.06), np.maximum(g.ao, .8), g.ao); c = c * (1 - k2[:, None]) + HEX('#1c1210') * k2[:, None]
            c = lit(g, c, .9, .16, .04); t, amt = flow(q) if flow else (q[:, 0] * 500, None); L = HEX(hair) * (.5 + .95 * (noise(np.stack([t, q[:, 1] * 14, q[:, 2] * 14], 1), 2) * .6 + noise(np.stack([t * 2.7, q[:, 1] * 20, q[:, 2] * 20], 1), 6) * .4))[:, None]
            if hair2: g2 = smooth(noise(np.stack([t * .6, q[:, 1] * 9, q[:, 2] * 9], 1), 11), .55, .8)[:, None]; L = L * (1 - g2 * .7) + HEX(hair2) * g2 * .7
            L = L * (g.ao ** .8 * (.72 + .4 * (g.nrm[:, 2] * .5 + .5)))[:, None]; m = m[:, None]; c = c * (1 - m) + L * m
            ck = (q[:, 1] < -.07) & (np.abs(np.abs(q[:, 0]) - .035) < .012) & (np.abs(q[:, 2] - .012) < .012); s.lidcol = np.median(c[ck], 0) if ck.any() else np.array([.6, .48, .4])
            return extra(g, q, c) if extra else c
        neck_paint = lambda g: lit(g, (lambda c: c * (1 - tone_k) + lum(c)[:, None] * HEX(tone) * tone_k * 1.25)(lum(mixed(g.uv, 3 // s.A.k))[:, None] * (1 - flush) + mixed(g.uv, 3 // s.A.k) * flush) * gain, 1.1, .2); s.hands_paint = neck_paint if not gloves else lambda g: lit(g, HEX(gloves) * (.93 + .12 * fbm(g.pos * 300, 3))[:, None], 1.1, .2)
        if only == 'hands': N = b.keep(hand & seen & ~hd); s.A.put(N, rects['hands'], s.hands_paint, s.solid); s.out.append(light(N, tris[1], sym=False, by_uv=True)); return s
        H = b.keep((face | chest) & seen); fc = face[(face | chest) & seen]; h1 = H.keep(fc); s.A.put(h1, rects['head'], paint, s.solid); H.uv[fc] = h1.uv
        if (~fc).sum(): x1 = H.keep(~fc); s.A.put(x1, rects['chest'], lambda g: (setattr(g, 'ao', np.maximum(g.ao, .62)), neck_paint(g))[1], s.solid); H.uv[~fc] = x1.uv
        H.img = None; e = B.b('eye.L') - hh; q = H.v - hh; imp = np.zeros(len(H.v)); front = smooth(-q[:, 1], .035, .075) * (q[:, 2] > -.075); imp = front * .6
        for sx in (1, -1): imp = np.maximum(imp, np.minimum(1, 2.6 * np.exp(-(((q[:, 0] - sx * e[0]) / .019) ** 2 + ((q[:, 2] - e[2]) / .0125) ** 2))) * front)
        ear = (np.abs(q[:, 0]) > .068) & (q[:, 2] > -.03) & (q[:, 2] < .075) & (q[:, 1] > -.075) & (q[:, 1] < .03); imp = np.maximum(imp, ear * .55); imp = np.maximum(imp, np.exp(-((q[:, 0] / .04) ** 2 + ((q[:, 2] + .037) / .025) ** 2)) * front); s.out.append(one_side(light(H, tris[0], imp * hold, sym=False, by_uv=True), [rects[k] for k in ('head', 'chest') if k in rects], s.A))
        if 'mouth' in rects: M = b.keep(mouth); s.A.put(M, rects['mouth'], lambda g: g.col * [.34, .2, .2] * .8); M = light(M, 46, by_uv=True); sk = tree(s.out[-1].v, s.out[-1].t)
        if 'mouth' in rects:  # the corners of the mouth's inside may not look out of the thinner cheek
            for i, v in enumerate(M.v):
                if abs(v[0]) < .016: continue
                r = sk.find_nearest(Vector(v)); a, n = np.array(r[0][:]), np.array(r[1][:]); d = (v - a) @ n
                if d > -.006: M.v[i] = v - n * (d + .006)
            s.out.append(M)
        if only: return s
        N = b.keep(hand & seen & ~hd); s.A.put(N, rects['hands'], s.hands_paint, s.solid); s.out.append(light(N, tris[1], sym=False, by_uv=True)); return s
    def eyes(s, rect, iris='#5a4632', teeth=True, rings=(.36, .75, 1.2), k=10, tris=120, dull=.0, shut=False):  # shut: somebody who only ever sleeps; the ball itself is painted as his closed lids
        rect = s.A.up(rect); k = k if s.A.k == 1 else 18; B = s.B; e = B.p['eyes']; u = e.uv.mean(1); e = e.keep(~((u[:, 0] > .85) & (u[:, 1] < .15))); front = e.n[e.t][:, :, 1].mean(1) < .25; e = e.keep(front); hh = B.b('head')
        q = e.uv.reshape(-1, 2); lo, hi = q.min(0), q.max(0); sc = (np.array(rect[2:]) - 4) / (hi - lo); s.eyeC = ((np.array([[.292, .3], [.708, .7]]) - lo) * sc + 2 + np.array(rect[:2])) / [s.A.W, s.A.H]; s.eyeS = sc / [s.A.W, s.A.H]
        def closed(g):
            E = B.b('eye.L'); x = np.abs(g.pos[:, 0]) - E[0]; z = g.pos[:, 2] - E[2]; line = -.0045 + 16 * x ** 2; c = s.lidcol * np.array([.97, .9, .88]) * (.86 + .2 * smooth(z, -.004, .012))[:, None]; k = (1 - smooth(np.abs(z - line), .0005, .0017)) * .8; return c * (1 - k[:, None]) + HEX('#2a1a16') * k[:, None]
        def paint(g):
            if shut: return closed(g)
            c = g.col.copy(); C = np.array([[.292, .3], [.708, .7]]); dd = np.linalg.norm(g.uv[:, None] - C[None], axis=2); d = dd.min(1); wh = dd.argmin(1); ir = smooth(-d, -.122, -.112); pu = smooth(-d, -.034, -.028); l = lum(c); f = (.55 + 1.1 * l / np.array([max(l[(d < .11) & (d > .04) & (wh == q)].mean(), 1e-3) for q in (0, 1)])[wh] * .6)[:, None]; w = np.array([.78, .755, .72]) * (1 - .32 * smooth(d, .13, .24))[:, None] * [1, .97, .95]; c = w * (1 - ir[:, None]) + HEX(iris) * f * (1 - .45 * smooth(d, .085, .115))[:, None] * ir[:, None]; c = c * (1 - pu[:, None]) + .02 * pu[:, None]; up = smooth(g.pos[:, 2] - B.b('eye.L')[2], .002, .012); c = c * (1 - .45 * up[:, None]); hl = np.exp(-(((g.uv[:, None] - C[None] - [.028, .034]) ** 2).sum(2).min(1)) / .00012); return np.clip(c + hl[:, None] * .8 * (1 - dull), 0, 1)
        s.A.put(e, rect, paint); bv = tree(e.v, e.t)
        for sx in (1, -1):  # an eyeball: a cap of three rings round the pupil, its picture taken from the full model
            m = e.v[:, 0] * sx > 0; c = B.b('eye.L' if sx > 0 else 'eye.R'); f = unit(np.array([0, -1., -.05])); r = B.R; v = [c + f * r]
            for a in rings: v += [c + r * (math.cos(a) * f + math.sin(a) * (math.cos(q) * np.array([1., 0, 0]) + math.sin(q) * np.array([0, 0, 1.]))) for q in np.arange(k) / k * 2 * math.pi]
            t = [(0, 1 + j, 1 + (j + 1) % k) for j in range(k)] + [q for i in range(len(rings) - 1) for j in range(k) for a, b in [(1 + i * k + j, 1 + i * k + (j + 1) % k)] for q in ((a, a + k, b + k), (a, b + k, b))]; v = np.array(v); t = np.array(t); hit = [bv.find_nearest(Vector(p)) for p in v]; C = np.array([[.292, .3], [.708, .7]]); lo, hi = np.array([1e9] * 2), 0; U = np.zeros((len(v), 2)); mid = np.argmin(np.linalg.norm(e.v - v[0], axis=1)); u0 = e.uv.reshape(-1, 2)[np.nonzero(e.t.reshape(-1) == mid)[0][0]]; q = v - c; an = np.arctan2(np.hypot(q[:, 0], q[:, 2]), -q[:, 1]); d = np.stack([q[:, 0], q[:, 2]], 1); d = d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); cc = s.eyeC[int(np.argmin(np.linalg.norm(s.eyeC - u0, axis=1)))]; U = cc + d * (an / 1.2 * .28)[:, None] * [s.eyeS[0], s.eyeS[1]]
            w = np.zeros((len(v), len(B.BN))); w[:, B.BI['eye.L' if sx > 0 else 'eye.R']] = 1; p = Part(v, t, U[t], w); p.nr = unit(q); s.out.append(p)
        if teeth:  # two bent rows, the lower one moves with the jaw
            t = B.p['teeth']; mk = s.make(); q = t.v - hh; low = np.abs(t.m['scream']).max(1) > .004 if 'scream' in t.m else q[:, 2] < np.median(q[:, 2])
            for sel, col in ((~low, '#9c917c'), (low, '#8c816d')):
                P = t.v[sel]; zt, zb = np.quantile(P[:, 2], .9), np.quantile(P[:, 2], .12); xs = np.linspace(-.019, .019, 7); yf = [P[np.abs(P[:, 0] - x) < .004][:, 1].min() + .0095 if (np.abs(P[:, 0] - x) < .004).any() else P[:, 1].min() for x in xs]; v = np.array([(x, y, z) for z in (zb, zt) for x, y in zip(xs, yf)]); f = [f for i in range(6) for f in ((i, i + 1, i + 8), (i, i + 8, i + 7))]; p = Make(B, s.A); p.add(v, f, col, {'head': 1}); r = p.part(); d = {k: m[sel].mean(0) for k, m in t.m.items()} if col == '#8c816d' else {}; r.m = {k: np.repeat(m[None], len(v), 0) for k, m in d.items()}; s.out.append(r)
        return s
    def make(s):
        if s.mk is None: s.mk = Make(s.B, s.A)
        return s.mk
    def wear(s, k, rect, paint, tris, cover=(), box=None, keep=None, src=None, fix=None):
        rect = s.A.up(rect); p = s.B.p[k]
        if cover: p = bare(p, s.under(*cover))
        if fix: p.v = fix(p.v)
        s.A.put(p, rect, paint, s.solid, box, src); p = light(p, tris, keep(p) if keep else None, by_uv=False); s.out.append(p); return s
    def hair(s, h, n, rect, col, col2, **o):
        rect = s.A.up(rect)
        if s.A.k > 1: n = int(n * 1.8); o['rows'] = o.get('rows', 4) + 2; o['wide'] = o.get('wide', 2.2) * .8
        hair_strip(s.A, rect, col, col2, tips=o.pop('tips', .72)); s.out.append(locks(s.B, h, n, rect, s.A, **o)); return s
    def surface(s, *names): V, F = s.all(s.under(*names)); return tree(V, F), np.concatenate([s.B.p[n].w for n in names if n in s.B.p]), F
    def on(s, S, o, d): r = S[0].ray_cast(Vector(o), Vector(d).normalized(), .6); return (np.array(r[0][:]), np.array(r[1][:]), S[1][S[2][r[2]]].mean(0)) if r[0] is not None else None
    def done(s, scale=1., faces=('smile', 'talk', 'blink', 'scream'), extras=None):
        if s.mk is not None and s.mk.v: s.out.append(s.mk.part())
        if os.environ.get('SHOTS'): picture(s.name, s.A)
        glb(s.name + os.environ.get('FULL', ''), s.B, s.out, s.A, faces, scale, extras); print('   ', s.name, 'took', round(time.time() - s.t0), 's;', [(p.name, len(p.t)) for p in s.out])
def _shr(f, k):
    if f + str(k) not in core_img: core_img[f + str(k)] = shrunk(image(f), k)
    return core_img[f + str(k)]
import core; core_img = core._img
R = dict(head=(0, 0, 300, 512), hands=(300, 0, 212, 112), eyes=(300, 112, 96, 96), mouth=(396, 112, 56, 48), chest=(396, 160, 116, 64), hair=(300, 224, 128, 160))  # where things lie in the left half of the picture
back = lambda q: (np.arctan2(q[:, 0], q[:, 2] + .02) * 34, None)  # combed straight back
PEOPLE = {}
def person(f): PEOPLE[f.__name__] = f; return f

def bag(P, S, col='#6d6142', strap='#5a5036'):  # canvas tool bag on the right hip, its strap over the left shoulder
    mk, B = P.make(), P.B; hip = B.b('upperleg01.R'); r = P.on(S, hip + [-.4, .0, .03], (1, 0, 0)); x = r[0][0] if r else -.2; c = np.array([x - .062, hip[1] + .012, hip[2] - .06]); w = {'root': .55, 'upperleg01.R': .45}; mk.box(c, (.052, .15, .105), col, w, r=.4); mk.box(c + [-.012, 0, .062], (.049, .156, .05), '#75694a', w, r=.3); mk.box(c + [-.058, 0, -.035], (.012, .095, .05), '#615638', w)
    for y in (-.075, .075): mk.box(c + [-.066, y, .012], (.004, .013, .05), '#4a3626', w); mk.box(c + [-.071, y, -.018], (.003, .011, .009), '#a89a78', w)
    mk.tube([c + [0, .03, .1], c + [.0, .035, .15], c + [.0, .035, .16]], .012, '#7a4a2a', w, 5); mk.tube([c + [-.01, -.055, .1], c + [-.012, -.055, .175]], .006, '#8e9094', w, 5); mk.tube([c + [.005, -.095, .1], c + [.004, -.1, .165]], .0085, '#7a2420', w, 5)
    top = B.b('upperarm01.L') * [.42, 1, 1] + [0, 0, .06]; pts, ws = [], []
    for side in (-1, 1):  # pulled tight: it touches only where the cloth stands out
        a, b = c + [.03, side * .13, .09], top; ts = np.linspace(0, 1, 33); y = []; W = []
        for t in ts: p = a * (1 - t) + b * t; h = P.on(S, (p[0], side * .5 + top[1], p[2]), (0, -side, 0)); y.append(side * h[0][1] + .006 if h else -9); W.append(h[2] if h else None)
        y[0] = side * a[1]; y[-1] = side * b[1] + .0; hull = []
        for k in range(33):
            while len(hull) > 1 and (y[hull[-1]] - y[hull[-2]]) * (k - hull[-2]) <= (y[k] - y[hull[-2]]) * (hull[-1] - hull[-2]): hull.pop()
            hull.append(k)
        yy = np.interp(range(33), hull, [y[k] for k in hull]); pts.append([(np.array([(a * (1 - ts[k]) + b * ts[k])[0], side * yy[k], (a * (1 - ts[k]) + b * ts[k])[2]]), W[k]) for k in range(0, 33, 4)])
    line = pts[0] + pts[1][-2::-1]; P_ = np.array([q[0] for q in line]); W = np.array([q[1] if q[1] is not None else np.eye(len(B.BN))[B.BI['spine01' if q[0][2] > hip[2] + .2 else 'root']] for q in line]); d = unit(np.gradient(P_, axis=0)); out = []
    for p, e in zip(P_, d): h = S[0].find_nearest(Vector(p)); n = np.array(h[1][:]); s_ = unit(np.cross(n, e)); out.append((p - s_ * .019 + n * .002, p + s_ * .019 + n * .002))
    v = np.array(out).reshape(-1, 3); f = [];
    for i in range(len(out) - 1): f += [(2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2)]
    mk.add(v, f, strap, np.repeat(W, 2, 0))

@person
def daniel():
    P = Person('daniel', 'daniel', ['jacket', 'shirt', 'jeans', 'shoes'], {'daniel': .55, 'guard': .35, 'scientist': .3, 'elizabeth': -.2}, field=lambda q: grow(q, (0, -.06, -.06), .05, (1.07, 1.02, 1.0)) + push(q, (0, -.1, .02), .02, (0, -.002, 0)))
    P.skin(R, P.under('jacket', 'shirt'), hair='#33271d', hair2='#4a3a2a', flow=back, volume=.007, beard=.34, brow='#2a1f17', tired=.42, gain=.93, flush=.85)
    P.eyes(R['eyes'], '#5e4a30'); h = hair_of('scientist', P.B); P.hair(h, 64, R['hair'], '#3a2c20', '#54412f', wide=2.6, rows=5, lift=.003)
    P.wear('jacket', (512, 0, 340, 340), lambda g: dirt(g, lit(g, dye(g, '#343a3d', .7)), .85, 1.05), 820)
    P.wear('jeans', (852, 0, 172, 300), lambda g: dirt(g, lit(g, dye(g, '#3b3730', .55)), .05, .5, k=.7), 400, ('jacket', 'shoes')); P.wear('shirt', (512, 340, 200, 172), lambda g: lit(g, dye(g, '#7d7a6c', .8)), 90, ('jacket',)); P.wear('shoes', (712, 340, 150, 172), lambda g: dirt(g, lit(g, dye(g, '#3c2f25', .8, 1.1)), 0, .16, '#5a4e3c', .7), 260, ('jeans',))
    bag(P, P.surface('jacket')); P.done(1.0)

TALL = {'jacket': (512, 0, 330, 300), 'trousers': (842, 0, 182, 360), 'shirt': (512, 300, 96, 96), 'tie': (608, 300, 40, 96), 'shoes': (650, 300, 160, 184), 'coat': (512, 0, 330, 300)}
def hood(P, S, col, dark, r=.05, drop=.05):  # a hood lying folded on the back of the neck
    B, mk = P.B, P.make(); c = (B.b('neck01') + B.b('neck03')) / 2; pts, rs = [], []
    for a in np.linspace(math.radians(52), math.radians(308), 11):
        k = (1 - math.cos(a - 0)) / 2; d = np.array([math.sin(a), -math.cos(a), 0]); base = np.array([c[0], c[1] + .012, c[2] - .035 + .012 * (1 - k) - drop * .35 * k]); h = S[0].ray_cast(Vector(base + d * .5), Vector(-d), .5); q = np.array(h[0][:]) if h[0] is not None else base + d * .1; q = base + d * min(max(np.linalg.norm((q - base)[:2]), .075), .135); pts.append(q + d * r * .3 * k); rs.append(r * (.32 + .72 * k))
    for i, (kr, cl, up, sh) in enumerate(((1, col, .0, 0), (.62, dark, .03, -.022))): Q = np.array([p + [0, 0, up * rr / r] + sh * unit(p - c) * rr / r for p, rr in zip(pts, rs)]); mk.tube(Q, np.array(rs) * kr, cl, {'spine01': .75, 'neck01': .25}, 7, 1.15)
def buttons(P, S, zs, xs, col, r=.0085, front=-1):
    for x in xs:
        for z in zs:
            h = P.on(S, (x, front * .6 + P.B.b('spine01')[1], z), (0, -front, 0))
            if h: n = unit(h[1] * [1, 1, .3]); n = n if n[1] < 0 else -n; P.make().dome(h[0] + n * .0015, n, r, col, h[2])
def longer(z0, z1, spread=1.12):  # a jacket's skirt pulled down to z1
    def f(v): lo = v[:, 2].min(); k = np.clip((z0 - v[:, 2]) / (z0 - lo), 0, 1); sl = smooth(np.abs(v[:, 0]), .2, .225) * 0; v = v.copy(); arm = f.arm[:, None] if f.arm is not None else 0; w = v.copy(); w[:, 2] = v[:, 2] - k * (lo - z1); w[:, :2] = v[:, :2] * (1 + (spread - 1) * k[:, None]); return w * (1 - arm) + v * arm
    f.arm = None; return f
def arms(B, k): return np.clip(B.weight(k, *[b for b in B.BN if b.startswith(('upperarm', 'lowerarm', 'wrist'))]) * 1.6 - .2, 0, 1)
def stripes(p, step, w=.35, ax=0): return smooth(np.abs((p[:, ax] / step) % 1 - .5), .5 - w / 2 - .06, .5 - w / 2 + .02)

def sara_(name, long=False, bed=False):
    P = Person(name, 'elizabeth', ['jacket', 'knit', 'trousers', 'shoes'], {'elizabeth': .95, 'daniel': .25, 'scientist': -.2}, field=lambda q: grow(q, (0, -.06, -.07), .05, (.95, 1, 1)) + push(q, (0, -.13, .005), .013, (0, .002, .002)), wide=.0016); B = P.B; hj = B.b('head')
    knot = np.array([0, .098, .045]); fl = lambda q: (np.arctan2(q[:, 0], (q[:, 2] - knot[2]) + 1e-6) * 30 + np.linalg.norm(q - knot, axis=1) * 8, None)
    P.skin(R, P.under('jacket', 'knit') if not bed else [], only='head' if bed else None, hold=.5 if bed else 1., hair='#4e3523', hair2='#7a5838', flow=fl, volume=.011, brow='#3a281b', brow_k=.7, tired=.14, gain=1.02, flush=.88, lips='#a86a5e', tris=(900 if bed else 2400, 480)); P.eyes(R['eyes'], '#5c6a5a', shut=bed)
    HR = P.A.up(R['hair']); hair_strip(P.A, HR, '#523825', '#83603e'); mk = P.make(); w = {'head': 1}; c = hj + knot  # tied back: a knot and a tail
    for i, (a, r, cl) in enumerate(((0, .026, '#4a3222'), (1, .02, '#5a3e2a'))): mk.dome(c + [0, -.012 + i * .012, 0], (0, 1, .1), r, cl, w, 8, .5 + .3 * i)
    mk.tube([c + [0, .002, .0], c + [0, .016, -.003]], .0125, '#30343a', w, 7); x, y, tw, th = HR; t = np.linspace(0, 1, 6); path = np.array([c + [.004 * math.sin(3 * k), .02 + .038 * math.sin(min(1, k * 1.7) * 1.7), -.01 - .185 * k ** 1.25] for k in t]); W = np.zeros((6, len(B.BN))); W[:, B.BI['head']] = 1 - .45 * t; W[:, B.BI['neck01']] = .45 * t; ws, vs, tr, uv = [], [], [], []
    for j in range(5):  # five broad locks round the tail's middle
        a0 = j / 5 * 2 * math.pi; k = len(vs)
        for i, p in enumerate(path):
            rr = .021 * (.75 + .9 * math.sin(min(1, t[i] * 1.15 + .12) * 2.6)) * (1 if t[i] < .9 else .7)
            for s_ in (-.72, .72): a = a0 + s_; vs.append(p + rr * np.array([math.cos(a), math.sin(a) * .8, 0])); ws.append(W[i]); uv.append(((x + (j % 4 + (.1 if s_ < 0 else .9)) * tw / 4) / P.A.W, (y + th - 1 - t[i] * (th - 2)) / P.A.H))
        tr += [f for i in range(5) for f in ((k + 2 * i, k + 2 * i + 1, k + 2 * i + 3), (k + 2 * i, k + 2 * i + 3, k + 2 * i + 2))]
    q = Part(np.array(vs), np.array(tr), np.array(uv)[np.array(tr)], np.array(ws)); P.out.append(q)
    if bed: P.done(); return
    S = P.surface('jacket'); col = '#7d8486'; P.wear('jacket', (512, 0, 340, 340), lambda g: (lambda c: c * (1 - .22 * smooth(fbm(g.pos * [30, 30, 5], 3), .5, .75) * smooth(g.pos[:, 2], 1.1, 1.35))[:, None])(dirt(g, lit(g, dye(g, col, .5, 1., .03)), .78, .95, k=.3)), 800); P.wear('knit', (512, 340, 170, 172), lambda g: lit(g, HEX('#4a5a58') * (.8 + .35 * stripes(g.pos, .007, .5))[:, None], 1.2, .25), 330, ('jacket', 'trousers')); P.wear('trousers', (852, 0, 172, 300), lambda g: dirt(g, lit(g, dye(g, '#40434a', .5)), .05, .4, k=.55), 380, ('jacket', 'shoes')); P.wear('shoes', (690, 340, 172, 172), lambda g: dirt(g, lit(g, dye(g, '#4a3626', .7)), 0, .12, k=.6), 270, ('trousers',))
    hood(P, S, '#767d7f', '#4b5153', .042); hip = P.on(S, (-.5, B.b('upperleg01.R')[1] - .04, B.b('upperleg01.R')[2] + .02), (1, 0, 0))
    if hip and not long: mk.box(hip[0] + [-.004, 0, .035], (.008, .045, .06), '#2b3a34', hip[2]); mk.box(hip[0] + [-.004, 0, .037], (.006, .042, .061), '#cfc8b4', hip[2])  # her notebook looks out of the pocket
    if long: stretch(P, dict(clavicle=1.25, upperarm01=4.0, lowerarm01=4.3, wrist=1.25, finger=1.45, upperleg01=1.3, lowerleg01=1.4, neck01=1.5, neck03=1.6, spine02=1.12, spine03=1.12))
    P.done()
def stretch(P, K):  # longer bones: every point moves with the bones that hold it
    B = P.B; n = len(B.BN); k = np.ones(n)
    for i, b in enumerate(B.BN):
        for q, v in K.items():
            if b.startswith(q): k[i] = v
    H = B.head.copy(); T = B.tail.copy(); ax = unit(T - H); L = np.linalg.norm(T - H, axis=1); order = sorted(range(n), key=lambda i: 0 if B.par[i] < 0 else 1); off = np.zeros((n, 3)); done = set(); todo = list(range(n))
    move = lambda i, v: off[i] + ((k[i] - 1) * np.clip((v - H[i]) @ ax[i], 0, None))[..., None] * ax[i]
    while todo:
        for i in list(todo):
            if B.par[i] < 0 or B.par[i] in done: off[i] = move(B.par[i], H[i][None])[0] if B.par[i] >= 0 else 0; done.add(i); todo.remove(i)
    if P.mk is not None and P.mk.v: P.out.append(P.mk.part()); P.mk = None
    for p in P.out: w = p.w / np.maximum(p.w.sum(1, keepdims=True), 1e-9); p.v = p.v + sum(w[:, [i]] * move(i, p.v) for i in range(n) if w[:, i].any()); p.nr = p.nr
    B.head = H + off
@person
def sara(): sara_('sara')
@person
def saraceiling(): sara_('sara-ceiling', True)

@person
def sarabed(): sara_('sara-bed', bed=True)
@person
def elliotbed(): elliot(True)
@person
def elliot(bed=False):  # bed: his head only, without the headset, on the pillow of 418
    P = Person('elliot-bed' if bed else 'elliot', 'daniel', ['jacket', 'shirt', 'jeans', 'shoes'], {'daniel': .25, 'scientist': .75, 'elizabeth': .45, 'director': -.45}, field=lambda q: grow(q, (0, -.05, -.06), .06, (.93, 1, 1.03)) + push(q, (0, -.13, -.0), .014, (0, -.004, .001)), wide=.0026); B = P.B
    P.skin(R, P.under('jacket', 'shirt') if not bed else [], only='head' if bed else None, hold=.5 if bed else 1., hair='#5b4027', hair2='#8a663f', flow=back, volume=.006, beard=.1, beard_col='#6b4c33', brow='#4d3621', brow_k=.8, tired=.2, gain=1.03, tris=(620 if bed else 1100, 330)); P.eyes(R['eyes'], '#5b7080', shut=bed); P.hair(hair_of('daniel', B), 56, R['hair'], '#5f432a', '#946d43', wide=3.2, lift=.004, rows=4)
    if bed: P.done(.995); return
    f = longer(1.03, .66); f.arm = arms(B, 'jacket'); B.p['jacket'].v = f(B.p['jacket'].v); P.solids(); S = P.surface('jacket'); col = '#a87a22'
    P.wear('jacket', (512, 0, 340, 340), lambda g: dirt(g, lit(g, dye(g, col, .55, 1., .03), 1.25), .6, .85, k=.45), 700); P.wear('jeans', (852, 0, 172, 300), lambda g: dirt(g, lit(g, dye(g, '#2f353e', .7)), .05, .4, k=.6), 280, ('jacket', 'shoes')); P.wear('shirt', (512, 340, 200, 172), lambda g: lit(g, HEX('#6d6a62') * (.75 + .4 * stripes(g.pos, .03, .5, 2))[:, None]), 70, ('jacket',)); P.wear('shoes', (712, 340, 150, 172), lambda g: dirt(g, lit(g, dye(g, '#5a5148', .8, 1.1)), 0, .14, k=.6), 200, ('jeans',)); hood(P, S, '#a57a26', '#6b501b', .048)
    mk = P.make(); w = {'head': 1}; c = B.b('head') + [0, -.012, .045]; top = [c + [.098 * math.sin(a), .004, .1 * math.cos(a) + .004] for a in np.linspace(-1.55, 1.55, 9)]; mk.tube(top, .0065, '#1f2124', w, 5, .7)
    for sx in (1, -1): mk.box(c + [sx * .096, 0, -.012], (.014, .031, .036), '#26292d', w, r=.6); mk.box(c + [sx * .083, 0, -.012], (.006, .028, .033), '#15171a', w, r=.6)
    m = [c + [.106, -.01, -.03], c + [.1, -.05, -.062], c + [.066, -.094, -.081], c + [.026, -.122, -.083]]; mk.tube(m, .0028, '#1b1d20', w, 4); mk.box(m[-1], (.012, .008, .008), '#0f1012', w, r=.6); P.done(.995)  # it works without a wire

@person
def thomas():
    P = Person('thomas', 'scientist', ['coat', 'shirt', 'tie', 'trousers', 'shoes', 'frame'], {'scientist': .4, 'director': .65, 'guard': .15, 'elizabeth': -.2}, field=lambda q: push(q, (.045, -.075, -.055), .03, (.003, 0, -.005)) + push(q, (-.045, -.075, -.055), .03, (-.003, 0, -.005)) + push(q, (0, -.06, -.095), .03, (0, 0, -.004)), wide=.0022); B = P.B
    P.skin(R, P.under('coat', 'shirt'), hair='#5d5a55', hair2='#a5a19a', flow=back, volume=.005, beard=.2, beard_col='#77736c', brow='#57534d', brow_k=.85, tired=.62, gain=.93, flush=.8, old=1., tris=(1200, 300)); P.eyes(R['eyes'], '#4f5a5e', dull=.3); P.hair(hair_of('director', B), 58, R['hair'], '#69655f', '#b3afa7', wide=3., lift=.003, rows=4); S = P.surface('coat')
    P.wear('coat', TALL['coat'], lambda g: dirt(g, lit(g, dye(g, '#2c2b2e', .7, 1.05, .09), 1.2, .28), .5, .75, k=.4), 700); P.wear('shirt', TALL['shirt'], lambda g: lit(g, dye(g, '#a9a79c', .6)), 70, ('coat',)); P.wear('tie', TALL['tie'], lambda g: lit(g, HEX('#3c4a44') * (.7 + .5 * stripes(g.pos @ np.array([[1, 0, 0], [0, 1, 0], [.8, 0, 1]]), .022, .4))[:, None]), 36, ('coat',)); P.wear('trousers', TALL['trousers'], lambda g: dirt(g, lit(g, dye(g, '#3a3734', .7)), .05, .35, k=.5), 230, ('coat', 'shoes')); P.wear('shoes', TALL['shoes'], lambda g: dirt(g, lit(g, dye(g, '#2a2220', .8)), 0, .1, k=.5), 200, ('trousers',))
    glasses(P, '#3a2c1f', .008); buttons(P, S, [B.b('spine01')[2] - .12 - .11 * i for i in range(4)], [.018], '#1c1b1d', .011); P.done()
def glasses(P, col, low=0):  # reading glasses, low on the nose
    B = P.B; mk = P.make(); w = {'head': 1}; e = B.b('eye.L'); h = B.b('head'); bv = tree(B.p['body'].v, B.p['body'].t); y = min((q[0][1] for q in (bv.ray_cast(Vector((x, h[1] - .5, e[2] - low + .004)), (0, 1, 0)) for x in (.0, .012, -.012)) if q[0]), default=h[1] - .12) - .003
    for sx in (1, -1):
        c = np.array([sx * (e[0] + .002), y, e[2] - low - .004]); a = np.arange(9) / 8 * 2 * math.pi; ring = [c + [.0225 * math.cos(q), .003 * abs(math.cos(q)) * (1 if sx * math.cos(q) > 0 else 0), .0155 * math.sin(q) * (1 if math.sin(q) < 0 else .8)] for q in a]; mk.tube(ring, .0016, col, w, 3); mk.tube([c + [sx * .0225, .002, .004], np.array([sx * .076, h[1] - .045, e[2] - low * .3 + .002]), np.array([sx * .079, h[1] - .004, e[2] - .002])], .0016, col, w, 3)
    mk.tube([(-(e[0] - .021), y, e[2] - low), (0, y - .002, e[2] - low + .003), (e[0] - .021, y, e[2] - low)], .0016, col, w, 3)

BURG, BRASS = '#3d0f18', '#b08a45'
def staff(P, gloves, trim=True, tr=(700, 280)):  # the hotel's uniform: burgundy, two rows of brass buttons, braid at collar and cuffs
    B = P.B; S = P.surface('jacket'); wr = B.b('wrist.L'); la = B.b('lowerarm01.L'); ax = unit(wr - la)
    def cloth(g):
        c = lit(g, dye(g, BURG, .6, 1.05, .06), 1.3, .3, .05); t = (np.abs(g.pos * [1, 1, 1]) * [1, 0, 0] + g.pos * [0, 1, 1] - la) @ ax; on = arms_at(g, B); L = np.linalg.norm(wr - la)
        for a, b in ((.72, .035), (.80, .012)): k = on * smooth(-np.abs(t - L * a), -.5 * b - .002, -.5 * b); c = c * (1 - k[:, None]) + HEX(BRASS) * k[:, None] * (.45 + .6 * g.ao)[:, None] * (.8 + .4 * stripes(g.pos, .004, .5, 2))[:, None]
        return c
    P.wear('jacket', TALL['jacket'], cloth, tr[0]); P.wear('trousers', TALL['trousers'], lambda g: (lambda c, k: c * (1 - k[:, None]) + HEX(BURG) * (.5 + .5 * g.ao)[:, None] * k[:, None])(lit(g, dye(g, '#1f1b1e', .7), 1.1, .25), smooth(-np.abs(g.pos[:, 1] - B.b('upperleg01.L')[1] - .012), -.016, -.012) * smooth(np.abs(g.nrm[:, 0]), .6, .75) * (g.pos[:, 0] * g.nrm[:, 0] > 0)), tr[1], ('jacket', 'shoes')); P.wear('shirt', TALL['shirt'], lambda g: lit(g, HEX('#cfccc2') * np.ones((len(g.pos), 1)), 1.1), 80, ('jacket',)); P.wear('shoes', TALL['shoes'], lambda g: lit(g, dye(g, '#171416', .8), 1, .5), 230, ('trousers',))
    z = B.b('spine01')[2]; buttons(P, S, [z - .115 - .062 * i for i in range(4)], [.055, -.055], BRASS, .0095); sh = [P.on(S, (sx * .14, B.b('upperarm01.L')[1], 3), (0, 0, -1)) for sx in (1, -1)]; mk = P.make()
    n = P.on(S, (.1, -.7, z - .085), (0, 1, 0))
    if n: mk.box(n[0] + n[1] * .002, (.03, .0025, .009), '#d0a95c', n[2], np.stack([unit(np.cross([0, 0, 1.], -n[1])), -n[1], [0, 0, 1.]], 1)); 
    y = B.b('neck01'); q = P.on(P.surface('shirt'), (0, -.7, y[2] - (.03 if gloves else .012)), (0, 1, 0)); c = (q[0] if q else y + [0, -.08, -.02]) + [0, -.012 if gloves else -.008, 0]; w = {'spine01': .6, 'neck01': .4}  # bow tie
    for sx in (1, -1): mk.rings([[c + [sx * .004, dy, dz] for dy, dz in ((-.005, -.006), (-.005, .006), (.004, .006), (.004, -.006))], [c + [sx * .036, dy + .006, dz * 2.6] for dy, dz in ((-.006, -.006), (-.006, .006), (.003, .006), (.003, -.006))]], '#141114', w)
    mk.box(c + [0, -.003, 0], (.007, .006, .008), '#1f1a1e', w)
def arms_at(g, B): return np.clip(g.wt[:, [B.BI[b] for b in ('lowerarm01.L', 'lowerarm01.R', 'wrist.L', 'wrist.R')]].sum(1) * 2 - .4, 0, 1)
slick = lambda q: ((q[:, 0] + .028) * 620, None)
@person
def registrar():
    P = Person('registrar', 'director', ['jacket', 'shirt', 'trousers', 'shoes'], {'director': .3, 'scientist': .45, 'elizabeth': .55, 'guard': -.3}, field=lambda q: grow(q, (0, -.05, -.05), .07, (.94, 1, 1.05)) + grow(q, (0, -.09, .04), .05, (.98, 1, 1.02)), wide=.0032)
    P.skin(R, P.under('jacket', 'shirt'), hair='#17120f', hair2='#54483e', flow=slick, volume=lambda q: .0045 + .008 * smooth(q[:, 2], .1, .15) * smooth(-q[:, 1], -.06, .08), brow='#1c1512', brow_k=.92, tired=.1, gain=1.12, flush=.5, lips='#8d5a56', tone='#d8d2c8', tone_k=.18, tris=(2700, 420)); P.eyes(R['eyes'], '#6f7a7a'); staff(P, False); P.done(1.06)
@person
def duty():
    P = Person('duty', 'director', ['jacket', 'shirt', 'trousers', 'shoes'], {'guard': .75, 'scientist': .55, 'daniel': -.3}, field=lambda q: grow(q, (0, -.06, -.07), .05, (1.05, 1, 1.08)) + push(q, (.05, -.07, -.015), .028, (-.004, .002, 0)) + push(q, (-.05, -.07, -.015), .028, (.004, .002, 0)), wide=.0008)
    P.skin(R, P.under('jacket', 'shirt'), hair='#77746e', hair2='#b9b6ae', flow=slick, volume=.007, brow='#6d6962', brow_k=.8, tired=.3, gain=1.06, flush=.6, old=.55, tone='#d8d2c8', tone_k=.15, lips='#8f625c', gloves='#d9d6cc', tris=(1450, 420)); P.eyes(R['eyes'], '#54646c'); P.hair(hair_of('guard', P.B), 40, R['hair'], '#85827b', '#c4c1b9', wide=3.6, rows=4, lift=.0); staff(P, True); P.done(1.088)

@person
def maid():  # the chambermaid (D9): dead for a long time and still in her uniform. Her hair is not here: it hangs and swings (src/creatures/maid.js)
    P = Person('maid', 'elizabeth', ['jacket', 'knit', 'trousers', 'shoes'], {'elizabeth': 1.35, 'guard': -.35, 'scientist': .15}, field=lambda q: grow(q, (0, -.05, -.05), .06, (.86, 1, 1.09)) + push(q, (.045, -.07, -.035), .024, (-.007, .01, 0)) + push(q, (-.045, -.07, -.035), .024, (.007, .01, 0)) + push(q, (0, -.1, -.0), .02, (0, .002, 0)), wide=.0036); B = P.B; hj = B.b('head')
    def rot(g, q, c):  # hollow eyes, a black mouth that has run down, veins
        e = B.b('eye.L') - hj; f = smooth(-q[:, 1], .03, .06)
        for sx in (1, -1): d = np.exp(-((((q[:, 0] - sx * e[0]) / .026) ** 2 + ((q[:, 2] - e[2] + .004) / .021) ** 2)) ** 1.5) * f; c = c * (1 - .9 * d[:, None]) + HEX('#140b0b') * .9 * d[:, None]
        m = np.exp(-(((q[:, 0] / .034) ** 2 + ((q[:, 2] + .04) / .016) ** 2)) ** 1.4) * f; run = smooth(noise(np.stack([q[:, 0] * 230, q[:, 2] * 5, q[:, 0] * 0], 1), 3), .5, .75) * smooth(-q[:, 2], .03, .05) * smooth(q[:, 2], -.16, -.09) * smooth(-np.abs(q[:, 0]), -.045, -.02) * f; tear = smooth(noise(np.stack([q[:, 0] * 300, q[:, 2] * 4, q[:, 0] * 0 + 7], 1), 5), .55, .8) * smooth(-np.abs(np.abs(q[:, 0]) - e[0]), -.018, -.008) * smooth(-q[:, 2] + e[2], .0, .02) * smooth(q[:, 2], -.08, -.02) * f
        k = np.clip(m * .95 + run * .85 + tear * .7, 0, .96)[:, None]; c = c * (1 - k) + HEX('#1a0708') * k; v = smooth(np.abs(fbm(g.pos * 38, 12) - .5), .035, .0) * .34 * (1 - smooth(q[:, 2], .1, .13)); c = c * (1 - v[:, None]) + HEX('#2c3440') * v[:, None]; return c * (.78 + .4 * fbm(g.pos * 26, 15))[:, None]
    P.skin(R, P.under('jacket', 'knit'), hair='#0c0a0a', hair2='#1a1614', flow=back, volume=.007, brow='#171010', brow_k=.5, tired=1.2, gain=.98, flush=.12, tone='#b9c2bd', tone_k=.5, lips='#241012', old=.8, extra=rot, tris=(2700, 640)); P.eyes(R['eyes'], '#d8d6cc', dull=.1)
    hip = B.b('root')[2]; legs = {sd: B.b('upperleg01.' + sd) for sd in 'LR'}; Zs = np.linspace(hip + .15, .5, 26); n = 64; v, W, uv, tr = [], [], [], []; body = P.surface('jacket', 'knit')  # the skirt: round the body at the waist, wide and in folds at the knee
    for i, z in enumerate(Zs):
        t = i / 25
        for j in range(n + 1):
            a = j / n * 2 * math.pi; d = np.array([math.sin(a), math.cos(a), 0]); c = np.array([0, B.b('root')[1] + .02, z]); r = body[0].ray_cast(Vector(c + d * .6), Vector(-d), .6); at = .6 - r[3] if r[0] is not None else .1; e = 1 / math.hypot(math.sin(a) / (.135 + .125 * t ** .75), math.cos(a) / (.1 + .115 * t ** .75)); R_ = max(e, min(at, .165 - .03 * abs(math.cos(a))) + .008) + .009 * t * math.sin(a * 13 + 2 * math.sin(a * 3)); v.append(c + d * R_ + [0, 0, .012 * t * math.sin(a * 5 + 1)])
            w = np.zeros(len(B.BN)); k = float(smooth(np.array(t), .12, .75)); side = float(np.clip(d[0] * 1.3, -1, 1)); w[B.BI['root']] = 1 - k * .9; w[B.BI['upperleg01.L']] = k * .9 * (.5 + .5 * side); w[B.BI['upperleg01.R']] = k * .9 * (.5 - .5 * side); W.append(w); uv.append((j / n * .98 + .01, 1 - t * .98 - .01))
    for i in range(25):
        for j in range(n): a_, b_ = i * (n + 1) + j, i * (n + 1) + j + 1; tr += [(a_, b_, b_ + n + 1), (a_, b_ + n + 1, a_ + n + 1)]
    tr = np.array(tr); sk = Part(np.array(v), tr, np.array(uv)[tr], np.array(W), name='skirt'); 
    if (sk.n[:, :2] * (sk.v - sk.v.mean(0))[:, :2]).sum() < 0: sk.t = sk.t[:, ::-1]; sk.uv = sk.uv[:, ::-1]
    J = B.p['jacket']; B.p['jacket'] = J = J.keep(~((J.v[:, 2] < hip + .125) & (arms(B, 'jacket') < .3))[J.t].any(1)); tv = B.p['trousers'].v
    for sd, sg in (('L', 1), ('R', -1)):  # thin legs instead of trousers
        a, k_, f_ = legs[sd], B.b('lowerleg01.' + sd), B.b('foot.' + sd); m = (tv[:, 0] * sg > 0) & (tv[:, 2] < hip - .08); z = tv[m, 2]; up = z > k_[2]; t = np.where(up, (z - k_[2]) / (a[2] - k_[2]), (z - f_[2]) / (k_[2] - f_[2])).clip(0, 1)[:, None]; mid = np.where(up[:, None], k_ + (a - k_) * t, f_ + (k_ - f_) * t); q = tv[m] - mid; tv[m, :2] = (mid + q * .62)[:, :2]
    T_ = B.p['trousers']; B.p['trousers'] = T_.keep((T_.v[T_.t][:, :, 2] < hip - .3).all(1))
    B.p['skirt'] = sk; P.cloth.append('skirt'); P.solids(); wr = B.b('wrist.L'); la = B.b('lowerarm01.L'); ax = unit(wr - la); L = np.linalg.norm(wr - la); chest = B.b('spine01')[2]; neck = B.b('neck01')[2]
    def dress(g):
        x, z = np.abs(g.pos[:, 0]), g.pos[:, 2]; on = arms_at(g, B); fr = smooth(-g.nrm[:, 1], -.1, .15) * (1 - on); bib = fr * smooth(-x, -.09, -.082) * smooth(-z, -(chest + .02), -(chest + .01)) * smooth(z, hip, hip + .01); ap = fr * smooth(-x, -.15 - .0, -.142) * smooth(-z, -(hip + .1), -(hip + .09)) * smooth(z, .55, .562); band = (1 - np.clip(g.wt[:, [B.BI[b] for b in B.BN if b.startswith(('upperarm', 'lowerarm', 'wrist', 'finger'))]].sum(1) * 3, 0, 1)) * smooth(-np.abs(z - hip - .115), -.024, -.02); strap = (1 - on) * smooth(-np.abs(x - .07), -.016, -.013) * smooth(z, chest - .06, chest - .05) * smooth(-z, -neck + .0, -neck + .03)
        t = (np.abs(g.pos) * [1, 0, 0] + g.pos * [0, 1, 1] - la) @ ax; cuff = on * smooth(-np.abs(t - L * .93), -.03, -.024); col = (1 - on) * smooth(z, neck + .004, neck + .012); w = np.clip(bib + ap + band + cuff + strap + col, 0, 1)[:, None]; c = lit(g, HEX('#17181b') * (.8 + .5 * fbm(g.pos * 50, 5))[:, None], 1.25, .35) * (1 - w) + lit(g, HEX('#aaa696') * (.86 + .2 * fbm(g.pos * 40, 3))[:, None], 1.2, .25) * w
        old = smooth(fbm(g.pos * [16, 16, 7], 21), .45, .7) * .8; c = c * (1 - old[:, None] * w * .85) + HEX('#3d2a1c') * old[:, None] * w * .85 * .9; bl = np.clip(smooth(fbm(g.pos * [13, 13, 5] + 3, 31), .5, .62) * smooth(z, .55, .9) + smooth(z, neck - .12, neck) * smooth(-x, -.075, -.03) * .9, 0, 1) * fr; c = c * (1 - bl[:, None] * .88) + HEX('#2b0909') * bl[:, None] * .88; return dirt(g, c, .5, .75, '#1d1712', .85)
    P.wear('skirt', (512, 0, 340, 200), dress, 760); P.wear('jacket', (512, 200, 230, 312), dress, 900); P.wear('knit', (742, 200, 110, 200), dress, 300, ('jacket', 'skirt')); P.wear('trousers', (852, 0, 172, 300), lambda g: (lambda c, v: c * (1 - v[:, None]) + HEX('#39424b') * v[:, None])(lit(g, HEX('#99a09a') * (.8 + .35 * fbm(g.pos * 24, 6))[:, None], 1.1, .2), smooth(np.abs(fbm(g.pos * 30, 9) - .5), .03, .0) * .4), 420, ('shoes',)); P.wear('shoes', (852, 300, 172, 172), lambda g: dirt(g, lit(g, dye(g, '#141213', .6), 1, .4), 0, .1), 230, ('trousers',))
    stretch(P, dict(upperarm01=1.28, lowerarm01=1.34, wrist=1.1, finger=1.5, neck01=1.35, neck03=1.35, upperleg01=1.08, lowerleg01=1.1)); P.done(1.0)

UNI = (512, 0, 512, 400)
def round_limb(g, B):  # stripes that run along body, arms and legs: the angle round the limb every point belongs to
    r = np.zeros((len(g.pos), 1)); best = np.zeros(len(g.pos)); H = B.b
    for bones, a, b, n in ((('root', 'spine05', 'spine03', 'spine02', 'spine01', 'clavicle.L', 'clavicle.R', 'neck01'), H('root') * [0, 1, 1] + [0, -.02, 0], H('root') * [0, 1, 1] + [0, -.02, 1], 26), *(((x,), H(x), H(y), n) for sd in 'LR' for x, y, n in ((f'upperleg01.{sd}', f'lowerleg01.{sd}', 14), (f'lowerleg01.{sd}', f'foot.{sd}', 14), (f'upperarm01.{sd}', f'lowerarm01.{sd}', 11), (f'lowerarm01.{sd}', f'wrist.{sd}', 11)))):
        w = g.wt[:, [B.BI[q] for q in bones if q in B.BI]].sum(1); d = unit(b - a); u = unit(np.cross(d, [0, 1., .01])); v = np.cross(d, u); p = g.pos - a; m = w > best; best = np.maximum(best, w); r[m, 0] = (np.arctan2(p @ v, p @ u) / 2 / math.pi * n)[m]
    return r
@person
def man412():
    P = Person('man412', 'guard', ['uniform', 'shoes'], {'director': .7, 'guard': .4, 'scientist': .2, 'elizabeth': -.3}, field=lambda q: push(q, (.042, -.08, -.03), .024, (-.004, .006, 0)) + push(q, (-.042, -.08, -.03), .024, (.004, .006, 0)) + push(q, (0, -.13, .0), .015, (0, -.004, -.002)), wide=.0016); B = P.B
    P.skin(R, P.under('uniform'), hair='#9b978d', hair2='#d0ccc2', flow=back, volume=.003, beard=.55, beard_col='#a8a398', brow='#8d897f', brow_k=.75, tired=.8, gain=.95, flush=.55, old=1.3, tone='#c9c0ae', tone_k=.25, tris=(1100, 430)); P.eyes(R['eyes'], '#66727a', dull=.7); P.hair(hair_of('scientist', B), 46, R['hair'], '#a39f95', '#d6d2c8', wide=2.4, rows=4, lift=.004, tips=.6)
    P.wear('uniform', UNI, lambda g: dirt(g, lit(g, (lambda l, k: (HEX('#8c8f94')[None] * (1 - k[:, None]) + HEX('#5b6473') * k[:, None]) * l[:, None])(np.clip(lum(g.col) / .24, .6, 1.25) ** .35, stripes(round_limb(g, B), 1, .32)), 1.3), .1, .8, '#6d6250', .5), 1150); P.wear('shoes', (512, 400, 170, 112), lambda g: lit(g, dye(g, '#4b3a2e', .6)), 220, ('uniform',)); P.done(.94)
@person
def double():
    P = Person('double', 'guard', ['uniform', 'shoes'], {'daniel': .55, 'guard': .35, 'scientist': .3, 'elizabeth': -.2}, field=lambda q: grow(q, (0, -.06, -.06), .05, (1.07, 1.02, 1.0)) + push(q, (0, -.1, .02), .02, (0, -.002, 0))); B = P.B; belt = B.b('root')[2] + .03
    P.skin(R, P.under('uniform'), hair='#33271d', hair2='#4a3a2a', flow=back, volume=.007, beard=.05, brow='#2a1f17', tired=.0, gain=1.0, flush=.95, tris=(1450, 480)); P.eyes(R['eyes'], '#5e4a30'); P.hair(hair_of('scientist', B), 64, R['hair'], '#3a2c20', '#54412f', wide=2.6, rows=5, lift=.003)
    tr = lambda g: ((g.uv[:, 0] > .355) & (g.uv[:, 0] < .712)).astype(float)
    P.wear('uniform', UNI, lambda g: (lambda k: lit(g, (HEX('#8a9088') * (1 - k[:, None]) * np.clip(lum(g.col) / .27, .5, 1.3)[:, None] ** .8 + HEX('#4d4337') * k[:, None] * np.clip(lum(g.col) / .09, .6, 1.5)[:, None] ** .5), 1.2))(tr(g)), 1250); P.wear('shoes', (512, 400, 170, 112), lambda g: lit(g, dye(g, '#3b2d24', .6)), 230, ('uniform',)); P.done(.943)

CROWD = [  # bodies: source, clothes, colours, triangles. Four in the hotel's uniform, two dressed for the night
    ('director', 'suit', BURG, 1.04), ('scientist', 'coat', BURG, 1.0), ('elizabeth', 'jacket', BURG, 1.02), ('guard', 'uniform', '#4a1b22', .93), ('guard', 'night', '#8a8d8a', .9), ('guard', 'night', '#8e8488', .87)]
HEADS = [  # source of the size, mixture, hair, second colour, flow, stubble, age, more
    ('daniel', {'guard': .7, 'scientist': .6, 'elizabeth': -.3}, '#2a211a', '#4a3b2c', 'slick', .3, .3), ('scientist', {'director': .9, 'daniel': .3, 'guard': -.2}, '#6f6a62', '#a19b90', 'back', .3, 1.1), ('elizabeth', {'elizabeth': .8, 'scientist': .35, 'guard': -.15}, '#3b2a1d', '#5f4530', 'knot', 0, .1), ('elizabeth', {'elizabeth': .7, 'director': .5, 'daniel': -.2}, '#8c887e', '#bdb8ad', 'knot', 0, 1.2),
    ('guard', {'guard': 1.3, 'elizabeth': -.3}, '#4b3826', '#6d5339', 'back', .45, .5), ('daniel', {'daniel': .5, 'elizabeth': .5}, '#6b4a2b', '#96703f', 'slick', 0, 0), ('elizabeth', {'elizabeth': 1.3, 'director': -.3}, '#8a6a3c', '#b8975e', 'knot', 0, 0), ('scientist', {'scientist': 1.2, 'daniel': .2, 'elizabeth': -.4}, '#1f1a16', '#3f352b', 'slick', .15, .7)]
@person
def crowd():
    A = Atlas(1024, 1024); A.swatches(1000, 0, 24, 200); knot = lambda q: (np.arctan2(q[:, 0], (q[:, 2] - .045) + 1e-6) * 30 + np.linalg.norm(q - np.array([0, .098, .045]), axis=1) * 8, None); fl = dict(slick=slick, back=back, knot=knot); made = []
    for i, (src, mixd, h1, h2, f, beard, old) in enumerate(HEADS):
        P = Person(f'crowd-h{i}', src, [], mixd, atlas=A, wide=.0014); x = i * 125; rc = dict(head=(x, 0, 125, 214), eyes=(x, 214, 34, 34), chest=(x + 36, 214, 60, 34)); w = f == 'knot'
        P.skin(rc, [], hair=h1, hair2=h2, flow=fl[f], volume=.011 if w else .008, beard=beard, beard_col=h1, brow=h1, brow_k=.8, tired=.2, gain=1.0, flush=.62, old=old * .4, tone='#cfc8ba', tone_k=.2, lips='#9a6a60' if w else None, tris=(330, 0), only='head', hold=.3); P.eyes(rc['eyes'], '#5a6260', shut=True, teeth=False, rings=(.45, 1.15), k=6)
        if w: c = P.B.b('head') + [0, .102, .045]; mk = P.make(); mk.dome(c, (0, 1, 0), .032, h1, {'head': 1}, 7, .9)
        made.append((P, 1.))
    for i, (src, kind, col, sc) in enumerate(CROWD):
        k = {'suit': 'jacket', 'night': 'uniform'}.get(kind, kind); has = list(source(src)['parts']); parts = [q for q in (k, 'shirt', 'trousers', 'shoes') if q in has and not (kind in ('uniform', 'night') and q in ('shirt', 'trousers')) and not (src == 'elizabeth' and q == 'shirt')]; P = Person(f'crowd-b{i}', src, parts, {src: 1}, atlas=A); x, y = i % 3 * 341, 250 + i // 3 * 387; B = P.B
        P.skin(dict(hands=(x + 215, y, 120, 62)), P.under(*parts), tone='#cfc8ba', tone_k=.2, flush=.62, tris=(0, 150), only='hands', gloves='#cfccc2' if i == 0 else None)
        uni = lambda g: (g.uv[:, 0] > .355) & (g.uv[:, 0] < .712); top = lambda g: lit(g, dye(g, col, .6, 1., .06), 1.3, .3); dark = lambda g: lit(g, dye(g, '#1f1b1e', .7), 1.1, .25)
        if kind == 'uniform': pn = lambda g: lit(g, (lambda t, l: np.where(t[:, None], HEX('#201c1f') * np.clip(l / .09, .6, 1.5)[:, None] ** .6, HEX(col) * np.clip(l / .27, .5, 1.3)[:, None]))(uni(g), lum(g.col)), 1.3)
        elif kind == 'night': pn = lambda g: lit(g, (HEX(col) * (1 - .35 * stripes(round_limb(g, B), 1, .3))[:, None]) * np.clip(lum(g.col) / .24, .6, 1.25)[:, None] ** .35, 1.3)
        elif kind == 'knit': pn = lambda g: lit(g, HEX(col) * (.92 + .1 * fbm(g.pos * 60, 2))[:, None], 1.3, .25)
        else: pn = top
        big = kind in ('uniform', 'night'); P.wear(k, (x, y + 64, 338, 320) if big else (x, y + 64, 215, 320), pn, 640 if big else 430)
        if 'trousers' in parts: P.wear('trousers', (x + 215, y + 64, 122, 210), dark if kind != 'knit' else lambda g: lit(g, dye(g, '#8f897a', .4)), 180, (k, 'shoes'))
        if 'shirt' in parts: P.wear('shirt', (x + 215, y + 276, 60, 60), lambda g: lit(g, HEX('#cfccc2') * np.ones((len(g.pos), 1))), 50, (k,))
        P.wear('shoes', (x, y, 120, 62), lambda g: lit(g, dye(g, '#1c181a', .7), 1, .4), 90, ('trousers',) if 'trousers' in parts else (k,))
        if kind in ('suit', 'coat', 'jacket'): S = P.surface(k); z = B.b('spine01')[2]; buttons(P, S, [z - .13 - .07 * n for n in range(3)], [.05, -.05], BRASS, .01)
        made.append((P, sc))
    for P, sc in made:
        if P.mk is not None and P.mk.v: P.out.append(P.mk.part())
        glb(P.name, P.B, P.out, A if P.name == 'crowd-b0' else None, ('blink',) if '-h' in P.name else (), sc, None)
    if os.environ.get('SHOTS'): picture('crowd', A)

if __name__ == '__main__':
    for n in sys.argv[sys.argv.index('--') + 1:]: PEOPLE[n]()
