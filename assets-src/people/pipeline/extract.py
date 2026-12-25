# Takes the parts of one finished character of The Third Voice (a copy of its .blend and .glb) apart: base/<name>.npz and base/<name>-<part>.png
# blender -b --factory-startup -P extract.py -- name file.blend file.glb outdir
import bpy, sys, os, json, struct
import numpy as np
name, blend, glb, out = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.open_mainfile(filepath=blend)
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); bones = [b for b in rig.data.bones]; BN = [b.name for b in bones]; BI = {b: i for i, b in enumerate(BN)}
A = dict(bones=np.array(BN), parent=np.array([BI[b.parent.name] if b.parent else -1 for b in bones]), head=np.array([b.head_local[:] for b in bones], np.float32), tail=np.array([b.tail_local[:] for b in bones], np.float32)); parts = []
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    k = o.name.split('_', 1)[1]; me = o.data; n = len(me.vertices); parts.append(k)
    ks = me.shape_keys.key_blocks if me.shape_keys else None; co = np.empty(n * 3, np.float32); (ks[0].data if ks else me.vertices).foreach_get('co', co); co = co.reshape(-1, 3); A[k + '.v'] = co
    if ks:
        for q in ks[1:]:
            b = np.empty(n * 3, np.float32); q.data.foreach_get('co', b); d = b.reshape(-1, 3) - co
            if np.abs(d).max() > 1e-5: A[k + '.m.' + q.name] = d.astype(np.float16)
    me.calc_loop_triangles(); nt = len(me.loop_triangles); T = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); L = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', L); mi = np.empty(nt, np.int32); me.loop_triangles.foreach_get('material_index', mi)
    A[k + '.t'] = T.reshape(-1, 3); A[k + '.mi'] = mi.astype(np.uint8); uv = np.zeros(len(me.loops) * 2, np.float32)
    if me.uv_layers: me.uv_layers[0].data.foreach_get('uv', uv)
    A[k + '.uv'] = uv.reshape(-1, 2)[L].reshape(-1, 3, 2)
    gn = [g.name for g in o.vertex_groups]; W = np.zeros((n, len(BN)), np.float32)
    for v in me.vertices:
        for g in v.groups:
            if gn[g.group] in BI: W[v.index, BI[gn[g.group]]] += g.weight
    i4 = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, i4, 1); A[k + '.wi'] = i4.astype(np.uint8); A[k + '.w'] = (w4 / np.maximum(w4.sum(1, keepdims=True), 1e-9)).astype(np.float32)
A['parts'] = np.array(parts); np.savez_compressed(os.path.join(out, name + '.npz'), **A)
# the pictures come from the .glb
d = open(glb, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + jl]); B = d[20 + jl + 8:]
for m in J['materials']:
    t = m.get('pbrMetallicRoughness', {}).get('baseColorTexture')
    if t is None: print('MAT', m['name'], 'colour', m.get('pbrMetallicRoughness', {}).get('baseColorFactor')); continue
    im = J['images'][J['textures'][t['index']]['source']]; bv = J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); f = f"{name}-{m['name'].split('_', 1)[1]}.{im['mimeType'].split('/')[1]}"; open(os.path.join(out, f), 'wb').write(B[o:o + bv['byteLength']]); print('MAT', m['name'], f)
print('DONE', name, parts)
