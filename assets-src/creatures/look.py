# Pictures of a finished creature while building: blender -b --factory-startup -P look.py -- out.png guest "x,y,z,width,height,yaw[,pitch]" ... (the game's axes; yaw 0 = from the front, degrees)
import bpy, sys, os, math
a = sys.argv[sys.argv.index('--') + 1:]; out, name, views = a[0], a[1], a[2:]; HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, '..', '..', 'src', 'creatures', 'models', name + '.glb'))
for o in bpy.data.objects:
    if o.type != 'MESH' or len(o.data.vertices) < 100: o.hide_render = True
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 10; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0; sc.render.threads_mode = 'FIXED'; sc.render.threads = 6; sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.07, .075, .08, 1)
for m in bpy.data.materials:
    t = m.node_tree; tex = next((n for n in t.nodes if n.type == 'TEX_IMAGE'), None)
    if not tex: continue
    o = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'); N = t.nodes.new; d = N('ShaderNodeBsdfDiffuse'); e = N('ShaderNodeEmission'); e.inputs[1].default_value = .3; s = N('ShaderNodeAddShader'); tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader'); L = t.links.new; L(tex.outputs[0], d.inputs[0]); L(tex.outputs[0], e.inputs[0]); L(d.outputs[0], s.inputs[0]); L(e.outputs[0], s.inputs[1]); L(tex.outputs[1], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(s.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0])
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; sc.view_settings.view_transform = 'Standard'; sun = []
for r, s in (((.9, .5, 0), 2.6), ((1.2, -.9, 0), .8)): l = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); l.data.energy = s; l.data.angle = .2; sc.collection.objects.link(l); sun.append((l, r))
H = 640; files = []
for i, q in enumerate(views):
    x, y, z, w, h, yaw, *p = [float(k) for k in q.split(',')]; yaw = math.radians(yaw); p = math.radians(p[0]) if p else 0; cam.data.ortho_scale = max(w, h); c = (x, -z, y); D = 6; cam.location = (c[0] + D * math.sin(yaw) * math.cos(p), c[1] - D * math.cos(yaw) * math.cos(p), c[2] + D * math.sin(p)); cam.rotation_euler = (math.pi / 2 - p, 0, yaw)
    for l, r in sun: l.rotation_euler = (r[0], r[1], yaw)
    sc.render.resolution_y = H; sc.render.resolution_x = int(H * w / h); f = f'{out[:-4]}-{i}.png'; sc.render.filepath = f; files.append(f); bpy.ops.render.render(write_still=True)
open(out[:-4] + '.txt', 'w').write('\n'.join(files))
