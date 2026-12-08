# Builds the villa in Blender, bakes sky light + bounce (Cycles) into one lightmap,
# exports the meshes as embedded glTF. Run: blender -b -P blender/build_villa.py -- <out_dir>
# Coordinates below are three.js (x right, y up, z toward viewer); converted for Blender.
import bpy, bmesh, sys, os
import numpy as np

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.abspath('assets/villa')
os.makedirs(out, exist_ok=True)
LM = 2048

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene

MATS = {}
def mat(name, rgb, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*rgb, 1)
    p.inputs['Roughness'].default_value = 0.8
    if emit:
        p.inputs['Emission Color'].default_value = (1.0, 0.75, 0.5, 1)
        p.inputs['Emission Strength'].default_value = emit
    MATS[name] = m; return m

# colours approximate the three.js PBR maps so bounce light has the right tint
mat('plaster', (0.85, 0.84, 0.82)); mat('floor', (0.6, 0.59, 0.57)); mat('wood', (0.25, 0.14, 0.08))
mat('deck', (0.42, 0.3, 0.2)); mat('tiles', (0.55, 0.62, 0.62)); mat('dark', (0.03, 0.03, 0.035))
mat('fabric', (0.62, 0.58, 0.52)); mat('hedge', (0.12, 0.2, 0.08)); mat('warm', (1, 0.9, 0.8), emit=6)
ground_m = mat('ground', (0.1, 0.16, 0.06))

parts = []
def box(w, h, d, m, x, y, z, bevel=0.012, keep=True):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, -z, y))
    o = bpy.context.active_object
    o.scale = (w, d, h)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(MATS[m])
    if bevel and min(w, h, d) > bevel * 3:
        b = o.modifiers.new('bv', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='bv')
    if keep: parts.append(o)
    return o

# plinth with a real pool hole: pool x[-4.5,4.5] z[4.8,8.4]
box(20, 0.3, 10.8, 'floor', 0, 0.15, -0.6)
box(20, 0.3, 0.6, 'floor', 0, 0.15, 8.7)
box(5.5, 0.3, 3.6, 'floor', -7.25, 0.15, 6.6)
box(5.5, 0.3, 3.6, 'floor', 7.25, 0.15, 6.6)
# deck ring around the pool
box(10.4, 0.06, 1.0, 'deck', 0, 0.33, 4.3); box(10.4, 0.06, 1.0, 'deck', 0, 0.33, 8.9)
box(0.7, 0.06, 3.6, 'deck', -4.85, 0.33, 6.6); box(0.7, 0.06, 3.6, 'deck', 4.85, 0.33, 6.6)
# pool basin
box(9, 0.1, 3.6, 'tiles', 0, -1.25, 6.6, bevel=0)
box(9, 1.55, 0.1, 'tiles', 0, -0.5, 4.85, bevel=0); box(9, 1.55, 0.1, 'tiles', 0, -0.5, 8.35, bevel=0)
box(0.1, 1.55, 3.6, 'tiles', -4.45, -0.5, 6.6, bevel=0); box(0.1, 1.55, 3.6, 'tiles', 4.45, -0.5, 6.6, bevel=0)

# ground floor
box(13, 0.3, 7.5, 'floor', 0, 0.45, 0)
box(13, 3.2, 0.35, 'plaster', 0, 2.2, -3.6)
box(0.35, 3.2, 7.5, 'plaster', -6.3, 2.2, 0)
box(4, 3.2, 0.4, 'wood', 3.5, 2.2, -3.35)
box(12.3, 0.08, 0.12, 'dark', 0.15, 3.58, 3.62); box(12.3, 0.08, 0.12, 'dark', 0.15, 0.64, 3.62)
for x in (-3.2, 0, 3.2): box(0.06, 3, 0.1, 'dark', x, 2.1, 3.62, bevel=0)
for z in (-3.4, 0, 3.4): box(0.08, 3, 0.1, 'dark', 6.32, 2.1, z, bevel=0)

# interior: low sofa, rug, kitchen island, sideboard, lamps
box(4.2, 0.28, 1.1, 'dark', -2, 0.76, -2.05)
for x in (-3.35, -2, -0.65):
    box(1.3, 0.22, 0.95, 'fabric', x, 1.0, -1.98, bevel=0.06)
    box(1.3, 0.55, 0.26, 'fabric', x, 1.32, -2.45, bevel=0.08)
box(3.4, 0.02, 2.4, 'fabric', -2, 0.61, -0.6, bevel=0)
box(2.6, 0.95, 1.0, 'wood', 3.2, 1.08, 0.6)
box(2.7, 0.05, 1.1, 'plaster', 3.2, 1.58, 0.6, bevel=0)
box(1.6, 0.9, 0.6, 'wood', 3.5, 1.05, -2.6)
box(0.5, 0.5, 0.5, 'warm', -4.7, 2.6, -2.6, bevel=0)
box(2.4, 0.04, 0.5, 'warm', 2.5, 3.62, -1, bevel=0)

# upper floor
box(10.5, 0.35, 7.8, 'plaster', 1.5, 3.9, -0.2)
box(10, 2.8, 0.3, 'wood', 1.5, 5.5, -3.8)
box(0.3, 2.8, 7, 'wood', -3.5, 5.5, -0.3)
box(0.3, 2.8, 7, 'plaster', 6.5, 5.5, -0.3)
box(10.8, 0.4, 8.2, 'plaster', 1.5, 7.1, -0.2)
box(9.6, 0.08, 0.1, 'dark', 1.5, 6.68, 3.22); box(9.6, 0.08, 0.1, 'dark', 1.5, 4.12, 3.22)
for x in (-1.6, 1.5, 4.6): box(0.06, 2.6, 0.08, 'dark', x, 5.4, 3.22, bevel=0)
box(9.6, 0.05, 0.08, 'dark', 1.5, 5.1, 3.6, bevel=0)
box(3, 0.04, 2, 'warm', 0, 6.88, -1, bevel=0)
box(2.2, 0.45, 2.4, 'fabric', 3.5, 4.32, -1.8, bevel=0.08)
box(2.4, 0.9, 0.12, 'wood', 3.5, 4.6, -3.55)

# stairs (floating treads)
for i in range(8): box(1.2, 0.08, 0.38, 'wood', -5.4, 0.72 + i * 0.42, 2.6 - i * 0.42)

# landscaping hard parts
box(0.9, 1.2, 12, 'hedge', -12.8, 0.6, 1.5, bevel=0.2)
box(0.9, 1.2, 12, 'hedge', 12.8, 0.6, 1.5, bevel=0.2)
box(25.6, 1.2, 0.9, 'hedge', 0, 0.6, -5.5, bevel=0.2)
for x in (-8, 8): box(1.2, 0.9, 1.2, 'plaster', x, 0.45, 8.4, bevel=0.03)
# stepping stones to the cliff path
for i in range(5): box(1.4, 0.06, 0.7, 'floor', -6.5 - i * 1.6, 0.03, 10.5 + (i % 2) * 0.3, bevel=0.01)

# lawn only for bounce/occlusion during the bake; not exported
g = box(80, 0.2, 80, 'ground', 0, -0.1, 0, bevel=0, keep=False)

# join into one mesh, one lightmap UV
bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
villa = bpy.context.active_object; villa.name = 'villa'
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.lightmap_pack(PREF_CONTEXT='ALL_FACES', PREF_PACK_IN_ONE=True, PREF_BOX_DIV=48, PREF_MARGIN_DIV=0.3)
bpy.ops.object.mode_set(mode='OBJECT')

# bake target in every material
img = bpy.data.images.new('lightmap', LM, LM, float_buffer=True)
img.colorspace_settings.name = 'Linear Rec.709'
for m in villa.data.materials:
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img
    m.node_tree.nodes.active = n
for m in ground_m.node_tree.nodes: pass

# sky only (the sun is live in three.js): soft blue-white dome
w = bpy.data.worlds.new('sky'); scn.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.78, 0.84, 1.0, 1); bg.inputs['Strength'].default_value = 0.85

scn.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = t; prefs.get_devices()
        if any(d.type == t for d in prefs.devices):
            for d in prefs.devices: d.use = d.type == t
            scn.cycles.device = 'GPU'; print('device', t); break
    except Exception as e: print('no', t, e)
scn.cycles.samples = 512
scn.render.bake.margin = 6
scn.render.bake.use_pass_direct = True; scn.render.bake.use_pass_indirect = True; scn.render.bake.use_pass_color = False

bpy.ops.object.select_all(action='DESELECT'); villa.select_set(True); bpy.context.view_layer.objects.active = villa
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
px = np.array(img.pixels[:], dtype=np.float32).reshape(LM, LM, 4)[::-1, :, :3]  # top row first
np.save(os.path.join(out, 'lightmap.npy'), px)

# export the villa only, plain materials (three.js swaps in the PBR ones by name)
bpy.data.objects.remove(g)
for m in villa.data.materials:
    for n in list(m.node_tree.nodes):
        if n.type == 'TEX_IMAGE': m.node_tree.nodes.remove(n)
bpy.ops.object.select_all(action='DESELECT'); villa.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'villa.gltf'), export_format='GLTF_SEPARATE', use_selection=True,
                          export_texcoords=True, export_normals=True, export_materials='EXPORT', export_yup=True)
print('DONE', len(villa.data.polygons), 'faces')
