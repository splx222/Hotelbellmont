# Pictures of finished .glb files, for looking at while building: blender -b --factory-startup -P preview.py -- folder "face face34:blink body" name name ..
import bpy, sys, os, math
a = sys.argv[sys.argv.index('--') + 1:]; out, views, names = a[0], a[1].split(), a[2:]; M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'src', 'people', 'models')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; P = []
for n in names:
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(M, n + '.glb')); new = [o for o in bpy.data.objects if o not in old]; me = next(o for o in new if o.type == 'MESH' and len(o.data.vertices) > 100); P.append(([o for o in new if o.parent is None], me, max(max(v.co.z, v.co.y) for v in me.data.vertices)))
    for o in new:
        if o.type != 'MESH': o.hide_render = True
        if o.parent is None: o.rotation_mode = 'XYZ'
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; N = len(names); sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0; sc.render.threads_mode = 'FIXED'; sc.render.threads = 6; sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.05, .052, .055, 1)
for m in bpy.data.materials:  # the picture itself, half lit: no graphics card is needed (its driver crashes when Blender uses it here)
    t = m.node_tree; tex = next((n for n in t.nodes if n.type == 'TEX_IMAGE'), None)
    if not tex: continue
    out_ = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'); N_ = t.nodes.new; d = N_('ShaderNodeBsdfDiffuse'); e = N_('ShaderNodeEmission'); e.inputs[1].default_value = .35; a_ = N_('ShaderNodeAddShader'); tr = N_('ShaderNodeBsdfTransparent'); mx = N_('ShaderNodeMixShader'); L = t.links.new; L(tex.outputs[0], d.inputs[0]); L(tex.outputs[0], e.inputs[0]); L(d.outputs[0], a_.inputs[0]); L(e.outputs[0], a_.inputs[1]); L(tex.outputs[1], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(a_.outputs[0], mx.inputs[2]); L(mx.outputs[0], out_.inputs[0])
for r, s in (((.9, .5, 0), 2.6), ((1.2, -.9, 0), .8)): l = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); l.data.energy = s; l.data.angle = .2; l.rotation_euler = r; sc.collection.objects.link(l)
sc.view_settings.view_transform = 'Standard'
for i, view in enumerate(views):
    side = view.split(':')[0]; ang = {'face': 0.0, 'face34': 0.6, 'eyes': 0.0, 'eye': 0.0, 'faceside': 1.5, 'faceback': math.pi, 'body': 0.0, 'body34': 0.6, 'back': math.pi}[side]; face = side.startswith(('face', 'eye')); step = .5 if side == 'eye' else .2 if side == 'eyes' else 0.42 if face else 0.95; on = view.split(':')[1].split(',') if ':' in view else []; top = max(p[2] for p in P)
    for j, (roots, me, _) in enumerate(P):
        for o in roots: o.location.x = j * step; o.location.z = top - P[j][2] if face else 0; o.rotation_euler.z = ang
        if me.data.shape_keys:
            for k in me.data.shape_keys.key_blocks[1:]: k.value = 1.0 if k.name in on else 0.0
    W, H = (420 * N, 300) if side == 'eye' else (400 * N, 260) if side == 'eyes' else (330 * N, 420) if face else (300 * N, 640); cam.data.ortho_scale = (.06 if side == 'eye' else .2 * N if side == 'eyes' else (0.42 if face else 2.0) * max(1, W / H)); cam.location = ((N - 1) * step / 2, -5, top - (.128 if side == 'eye' else .135 if side == 'eyes' else 0.16) if face else 0.95); cam.rotation_euler = (math.pi / 2, 0, 0); 
    if side == 'eye': cam.location.x = .02; W, H = 420, 300
    sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.filepath = os.path.join(out, f'v{i}.png'); bpy.ops.render.render(write_still=True)
