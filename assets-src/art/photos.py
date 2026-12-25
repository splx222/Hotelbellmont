# The old photographs in the hotel: scenes set up with the game's own figures and lit in Blender, or pictures taken in the game's own rooms
# (src/story/album), printed on brown paper with a white rim. blender -b --factory-startup -P photos.py -- name name ..
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paintings as p
from paintings import *
ALBUM = os.path.join(HERE, '..', '..', 'src', 'story', 'album'); MONSTER = os.path.join(HERE, '..', '..', 'src', 'creatures', 'models')
def load(f): i = bpy.data.images.load(f); a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); return a.reshape(i.size[1], i.size[0], 4)[::-1, :, :3].astype(float)
def size(a, w, h):  # cut to the shape w : h, then shrink
    H, W = a.shape[:2]; k = min(W / w, H / h); cw, ch = int(w * k), int(h * k); a = a[(H - ch) // 2:(H - ch) // 2 + ch, (W - cw) // 2:(W - cw) // 2 + cw]; a = blur(a, max(.01, k * .42)); ys, xs = np.linspace(0, ch - 1, h).astype(int), np.linspace(0, cw - 1, w).astype(int); return a[ys][:, xs]
def printed(name, a, w, h, seed=1, tone=('#1c120a', '#8a6a48', '#f0e2c4'), color=.22, soft=.6, gamma=.9, rim=.035):
    a = size(a, w, h); a = blur(a, soft); l = (a @ [.36, .54, .1]).clip(0, 1); lo, hi = np.percentile(l, 1), np.percentile(l, 99); l = ((l - lo) / (hi - lo)).clip(0, 1) ** gamma; T = np.stack([np.interp(l, [0, .5, 1], [HEX(t)[k] for t in tone]) for k in range(3)], -1); P = T * (1 - color) + (T * .5 + a * .5) * color; Y, X = np.mgrid[0:h, 0:w].astype(float); d = np.maximum(np.abs(X / w - .5), np.abs(Y / h - .5)) * 2; P = P * (1 - .4 * step(np.hypot(X / w - .5, Y / h - .5), .32, .75))[..., None]; P = P + ((hsh(X, Y, seed) + hsh(X * .5, Y * .5, seed + 1) - 1) * .035)[..., None]; P = P + .1 * step(fbm(X / 90, Y / 90, seed + 5, 4), .55, .85)[..., None] * HEX('#ffe8c0')
    R = np.random.default_rng(seed)
    for _ in range(3): x, y, t, L = R.uniform(0, w), R.uniform(0, h), R.uniform(0, 3.1), R.uniform(6, 40); u = (X - x) * math.cos(t) + (Y - y) * math.sin(t); v = -(X - x) * math.sin(t) + (Y - y) * math.cos(t) + .004 * u * u; P = P + (np.exp(-(v / .55) ** 2) * (np.abs(u) < L) * .16)[..., None]
    b = max(5, int(min(w, h) * rim)); e = np.minimum(np.minimum(X, w - 1 - X), np.minimum(Y, h - 1 - Y)); paper = HEX('#e6dcc4') * (.93 + .1 * fbm(X / 30, Y / 30, seed + 9, 3))[..., None]; m = step(e, b - .8, b + .8)[..., None]; P = P * m + paper * (1 - m); q = np.concatenate([P.clip(0, 1), np.ones((h, w, 1))], 2)[::-1].astype(np.float32); im = bpy.data.images.new(name, w, h); im.pixels.foreach_set(q.ravel()); f = os.path.join(OUT, name + '.webp'); im.filepath_raw = f; im.file_format = 'WEBP'; im.save(quality=86); print('PRINTED', name, w, h, os.path.getsize(f) // 1024, 'KB')
_kept = {}
def figure(model, at, turn=0., k=1., wear=None, cloth=None, hair=None, smile=0., dark=1., shape=(1, 1, 1), folder=MODELS, head=None):  # one of the game's figures, in other clothes if need be
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(folder, model + '.glb')); new = [o for o in bpy.data.objects if o not in old]; me = next(o for o in new if o.type == 'MESH' and len(o.data.vertices) > 100)
    if me.data.shape_keys:
        for s in me.data.shape_keys.key_blocks[1:]: s.value = smile if s.name == 'smile' else 0
    m2 = bpy.data.meshes.new_from_object(me.evaluated_get(bpy.context.evaluated_depsgraph_get())); m2.transform(me.matrix_world); src = m2.materials[0]; tex = next(n for n in src.node_tree.nodes if n.type == 'TEX_IMAGE').image; w, h = tex.size; q = np.empty(w * h * 4, np.float32); tex.pixels.foreach_get(q); q = q.reshape(h, w, 4); r, g, b = q[..., 0], q[..., 1], q[..., 2]; l = r * .3 + g * .59 + b * .11
    if wear: on = dict(red=(r > g * 1.9) & (l < .4), dark=(l < .36) & (np.abs(g - (r + b) / 2) < .025), pale=(b > r * 1.0) & (l > .3), stripe=(b > r * .97) & (l > .12), blue=(b > r * 1.05) & (l < .5))[wear]; q[..., :3] = np.where(on[..., None], (np.clip(l / np.median(l[on]), .35, 1.7)[..., None] * HEX(cloth)).clip(0, 1), q[..., :3])
    if hair: on = (r > b * 1.35) & (l < .36); q[..., :3] = np.where(on[..., None], (np.clip(l / .2, .2, 1.6)[..., None] * HEX(hair)).clip(0, 1), q[..., :3])
    q[..., :3] *= dark; t2 = bpy.data.images.new('worn', w, h, alpha=True); t2.pixels.foreach_set(q.ravel()); m = bpy.data.materials.new('f'); m.use_nodes = True; t = m.node_tree; bs = t.nodes['Principled BSDF']; i = t.nodes.new('ShaderNodeTexImage'); i.image = t2; t.links.new(i.outputs[0], bs.inputs['Base Color']); t.links.new(i.outputs[1], bs.inputs['Alpha']); bs.inputs['Roughness'].default_value = .7; m2.materials.clear(); m2.materials.append(m)
    n = len(m2.vertices); V = np.empty(n * 3); m2.vertices.foreach_get('co', V); V = V.reshape(-1, 3); V[:, 2] -= V[:, 2].min(); top = V[:, 2].max()
    if head: hd = step(V[:, 2], top - .3, top - .2)[:, None]; c = np.array([0, V[V[:, 2] > top - .2, 1].mean(), top - .13]); V = V + hd * (V - c) * (np.array(head) - 1)
    m2.vertices.foreach_set('co', (V * shape).ravel()); m2.update(); o = bpy.data.objects.new('p', m2); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler[2] = turn; o.scale = (k,) * 3; [bpy.data.objects.remove(x, do_unlink=True) for x in new]; return o
def tall(at, turn, k=1., col='#3a342e'):  # him, far back in an old picture: too long in the arms, no face
    B = [[(0, 0, 1.02, (.13, .09)), (0, -.02, 1.25, (.12, .085)), (0, -.03, 1.5, (.145, .1)), (0, 0, 1.78, (.15, .095)), (0, .02, 1.95, .075), (0, 0, 2.2, .055), (0, -.03, 2.36, (.09, .1)), (0, -.04, 2.52, (.085, .1)), (0, -.02, 2.64, .05)]]
    for s in (-1, 1): B += [[(0, 0, 1.78, (.15, .095)), (s * .2, 0, 1.8, .062), (s * .29, .03, 1.4, .044), (s * .3, .0, 1.05, .04), (s * .31, -.06, .66, .032), (s * .31, -.07, .52, .045), (s * .32, -.08, .3, .012)], [(s * .31, -.07, .52, .045), (s * .28, -.1, .28, .01)], [(s * .31, -.07, .52, .045), (s * .355, -.07, .29, .01)], [(0, 0, 1.02, (.13, .09)), (s * .1, 0, .92, .075), (s * .12, -.02, .5, .048), (s * .12, .02, .06, .04), (s * .12, -.12, .03, .035)]]
    return beast(at, k, turn, B, mat(col, rough=.6, bump=.3, scale=14))
def room(wall='#8a7a62', wood='#4a3222', floor='#5a4636', y=2.6, w=7):
    W, D = mat(wall, bump=.05), mat(wood, rough=.5); box((-w, y, 0), (w, y + .1, 4), W); box((-w, -8, -.05), (w, y, 0), mat(floor, rough=.5, bump=.05)); box((-w, y - .03, 0), (w, y, .95), D); box((-w, y - .06, .95), (w, y, 1.02), D)
    for i in range(int(w * 2 / .8)): x = -w + .4 + i * .8; box((x - .3, y - .045, .16), (x + .3, y - .03, .82), mat('#573c28', rough=.5))
def door(x, y, w=.95, h=2.25): D, F = mat('#3a2618', rough=.45), mat('#5a3e28', rough=.5); box((x - w - .12, y - .1, 0), (x + w + .12, y, h + .14), F); box((x - w, y - .13, 0), (x + w, y - .1, h), D); [box((x + s * w * .5 - w * .34, y - .15, a), (x + s * w * .5 + w * .34, y - .13, b), F) for s in (-1, 1) for a, b in ((.2, .95), (1.1, h - .15))]; box((x - .012, y - .155, 0), (x + .012, y - .125, h), mat('#1a100a')); [lathe([(.03, -.03), (.035, 0), (.03, .03)], mat('#b89a4a', rough=.3, spec=.8), (x + s * .1, y - .19, 1.05), 12) for s in (-1, 1)]
def staff(near):
    start(1024, 640, ((-.45, -.8, .55), 2.4, '#fff0d8'), ('#8a8478', .7), ((0, -7.4, 1.62), (0, 0, 1.33), 40)); R = np.random.default_rng(5); room(); door(.55, 2.6); box((-3.9, .75, 0), (3.9, 1.6, .32), mat('#4a3222'))
    K = [('registrar', None, None), ('duty', None, None), ('thomas', 'dark', '#3a1418'), ('double', 'blue', '#4a1a1c'), ('sara', 'pale', '#e8e2d4'), ('elliot', None, None)]; B = [0, 1, 4, 3, 0, 1, 4, 2, 3]; F = [4, 1, 0, 4, 3, 1]
    for L, y, z, x0, dx in ((B, 1.15, .32, -3.2, .8), (F, .1, 0, -2.35, .94)):
        for i, j in enumerate(L):
            if z and i == 3: continue  # the place he stands in
            m, w, c = K[j]; x = x0 + dx * i; figure(m, (x, y + R.normal(0, .05), z), -x * .06 + R.normal(0, .1), R.uniform(.96, 1.04), w, c, ['#2a1c12', '#6a4a28', '#8a7858', '#1c1410'][i % 4] if j == 4 else None, R.uniform(0, .6), 1, (1, 1, 1), MODELS, (R.uniform(.95, 1.07), 1, R.uniform(.95, 1.05)))
    if near: tall((-.92, .55, 0), .12, 1.03, '#5a5248')
    else: tall((-.98, 1.75, 0), .1, .98, '#40382f')
    n = 'staffphoto2' if near else 'staffphoto'; printed(n, over(shot(n), np.ones((640, 1024, 3)) * .3), 512, 320, 7)
def backdrop(top='#a8a088', low='#6a5e4c'):  # a painted cloth, as at a photographer's
    P = np.linspace(-1, 1, 30); V = []; [V.extend([(x * 4, 1.4 + max(0, -z) * 0, z) if z > .4 else (x * 4, 1.4 - (.4 - z) * 2.5, max(0, z * .5)) for x in (-1, 1)]) for z in np.linspace(3.6, -1.2, 24)]; obj(V, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(23)], mat(top, rough=1, bump=.25, scale=1.1))
def family():
    start(780, 576, ((-.5, -.8, .5), 2.8, '#fff0dc'), ('#8a8478', .6), ((0, -4.6, 1.25), (0, 0, 1.08), 50)); backdrop(); figure('duty', (-.48, .15, 0), .2, 1, 'red', '#2a2a32', None, .3, 1, (1, 1, 1), MODELS, (.98, 1, 1.03)); figure('sara', (.22, .1, 0), -.1, 1, 'pale', '#8a4a58', '#3a2414', .6); figure('sara', (.72, -.18, 0), -.25, .66, 'pale', '#d8c078', '#9a7038', .7, 1, (1, 1, 1), MODELS, (1.3, 1.25, 1.22)); printed('family', over(shot('family'), np.ones((576, 780, 3)) * .3), 260, 192, 3, soft=.4)
def couple():
    start(600, 720, ((.5, -.8, .5), 2.8, '#fff0dc'), ('#8a8478', .6), ((0, -4.6, 1.35), (0, 0, 1.2), 70)); backdrop('#b0b0a0'); figure('double', (-.27, .08, 0), .22, 1, 'blue', '#20202a', None, .3, 1, (1, 1, 1), MODELS, (.95, 1, 1.04)); figure('sara', (.27, -.05, 0), -.24, 1, 'pale', '#f4f0e8', '#5a3c20', .7); printed('couple', over(shot('couple'), np.ones((720, 600, 3)) * .3), 200, 240, 4, soft=.4)
def child():
    start(540, 660, ((-.5, -.8, .5), 2.8, '#fff0dc'), ('#8a8478', .6), ((0, -3.4, .82), (0, 0, .72), 70)); backdrop('#b8ac90'); figure('sara', (0, 0, 0), .15, .66, 'pale', '#5a78a0', '#b08848', .5, 1, (1, 1, 1), MODELS, (1.32, 1.26, 1.24)); lathe([(.0, 0), (.1, .03), (.14, .13), (.1, .23), (0, .26)], mat('#b8483c', rough=.4), (.42, -.1, 0), 24); printed('child', over(shot('child'), np.ones((660, 540, 3)) * .3), 180, 220, 5, soft=.4)
def rock(X, Y, H, col='#6a645a', n=(200, 160)): u, v = np.meshgrid(np.linspace(*X, n[0]), np.linspace(*Y, n[1])); x, y, z = H(u, v); i = np.arange(n[0] * n[1]).reshape(n[1], n[0]); return obj(np.stack([x, y, z], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), mat(col, rough=.95, bump=.7, scale=2.2))
def caves():  # the first men in the hollow, with lamps
    start(900, 630, ((0, -1, .2), .02, '#ffffff'), ('#20201e', .1), ((0, -5.5, 1.7), (.2, 4, 1.9), 26))
    def T(a, y): r = 3.4 + 1.3 * step(y, 2, 10) * 3 + (ridge(np.cos(a) * 1.6 + 5, y * .32 + np.sin(a) * 1.6, 5, 5) - .5) * 2.4; return np.sin(a) * r * 1.15, y, np.maximum(-np.cos(a) * r * .8 + 1.5, -.15 + (fbm(np.sin(a) * r, y, 4, 4) - .5) * .5)
    rock((-math.pi, math.pi), (-5, 26), T); figure('double', (-.95, 1.4, .02), 2.7, .98, 'blue', '#4a463c'); figure('duty', (-.1, 2.3, .02), 2.4, .96, 'red', '#3a3830'); lamp('AREA', (0, 0, 1), 60, '#ffe0a8', .15, (-.45, 1.0, 1.0)).data.shape = 'DISK'; 
    for x, y, z, e in ((-.55, 1.7, 1.15, 90), (1.9, 6, 1.4, 160), (-1, -2.5, 2.6, 60)): l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'POINT')); bpy.context.scene.collection.objects.link(l); l.location = (x, y, z); l.data.energy = e; l.data.color = (1, .82, .56); l.data.shadow_soft_size = .08
    lathe([(.05, 0), (.06, .02), (.045, .05), (.055, .16), (.03, .2)], mat('#fff0c8', emit=6), (-.55, 1.62, 1.02), 12); a = shot('caves'); printed('caves', over(a, np.zeros((630, 900, 3))), 300, 210, 6, gamma=.75, soft=.4)
def buildphoto():  # 1967: a crane over the shaft
    R = np.random.default_rng(2); start(900, 630, ((-.6, -.4, .5), 3.2, '#fff4e0'), ('#a8b0b4', .7), ((-3.5, -11, 4.2), (.5, 4, 1.9), 30)); H = lambda x, y: (np.stack([x, y])[0], y, ridge(x * .06 + 3, y * .06, 5, 6) * 9 * step(np.hypot(x - 1, (y - 6) * 1.1), 6, 16) * step(y, 3, 14) + (fbm(x * .7, y * .7, 3, 4) - .5) * .5 - 5 * (1 - step(np.hypot(x - 1.5, (y - 5) * 1.2), 2.2, 3.2))); rock((-26, 28), (-14, 44), H, '#8a8478', (300, 280)); st, wd = mat('#4a4038', rough=.6), mat('#7a6448', bump=.3)
    base = np.array([4.6, 4.2, 0]); 
    for s in ((-.35, -.35), (.35, -.35), (.35, .35), (-.35, .35)): tube([base + [*s, -.2], base + [*s, 7.4]], .05, st, 6)
    for k in range(11): z = k * .68; C = [(-.35, -.35), (.35, -.35), (.35, .35), (-.35, .35)]; [tube([base + [*C[j], z], base + [*C[(j + 1) % 4], z + .68]], .025, st, 5) for j in range(4)]
    for dy in (-.3, .3): tube([base + [2.4, dy, 7.5], base + [-6.4, dy, 7.7]], .045, st, 6)
    tube([base + [0, 0, 8.7], base + [-6.4, 0, 7.75]], .02, st, 5); tube([base + [0, 0, 8.7], base + [2.4, 0, 7.5]], .02, st, 5); tube([base + [0, 0, 7.4], base + [0, 0, 8.7]], .06, st, 6); [tube([base + [-6.4 + i * .55, -.3, 7.68], base + [-6.1 + i * .55, .3, 7.68]], .018, st, 4) for i in range(16)]; box(tuple(base + [1.5, -.4, 6.8]), tuple(base + [2.4, .4, 7.5]), mat('#6a665c')); tube([base + [-4.4, 0, 7.6], base + [-4.4, 0, 3.4]], .012, st, 4); box(tuple(base + [-5.0, -.35, 3.0]), tuple(base + [-3.8, .35, 3.4]), wd)
    for i in range(14): x, y = -5 + (i % 7) * .16, -1.2 + (i // 7) * .1; box((x, y, .1 + (i // 7) * .16), (x + .13, y + 3.4, .24 + (i // 7) * .16), wd, .4)
    for x, y, t, m in ((-1.3, -1.6, .8, 'duty'), (-.5, -1.1, -.6, 'double'), (2.3, .4, 1.4, 'duty')): figure(m, (x, y, .1), t, 1, 'red' if m == 'duty' else 'blue', '#5a5646'); lathe([(.0, .12), (.09, .1), (.125, .02), (.15, .0)], mat('#c8c0a8'), (x, y, 1.86), 16)
    printed('buildphoto', over(shot('buildphoto'), sky(900, 630, ['#8a98a0', '#c8ccc8', '#e8e4d8'], .7, '#f8f4ec', '#8a8e90', 5)), 300, 210, 8, soft=.4)
def taken(name, file, w, h, **o): start(8, 8); printed(name, load(os.path.join(ALBUM, file + '.webp')), w, h, len(name), **o)
ALL = dict(staffphoto=lambda: staff(False), staffphoto2=lambda: staff(True), family=family, couple=couple, child=child, caves=caves, buildphoto=buildphoto, facade=lambda: taken('facade', 'house', 300, 210, gamma=.8), poolphoto=lambda: taken('poolphoto', 'pool', 300, 210, color=.4), teamphoto=lambda: taken('teamphoto', 'team94', 440, 300, color=.5, gamma=.85, rim=.03))
if __name__ == '__main__':
    for n in sys.argv[sys.argv.index('--') + 1:]: ALL[n]()
