"""Builds the laptop model and exports it as a GLB.

Run (headless):  blender -b -P tools/make_laptop.py -- public/laptop.glb

Model conventions the web app relies on (Blender is Z-up, glTF export turns it into Y-up):
  - "LidPivot"    empty at the hinge; the lid is modelled closed (rotation 0). The app rotates it about X to open.
  - "Screen"      the display face under the lid; the app swaps its material to light it up.
  - "PowerButton" the clickable power key.
Front of the laptop is -Y in Blender (+Z in three.js).
The display aspect (DISP_W : DISP_H) must match the canvas in LaptopIntro.tsx (screenTexture).
"""
import sys
import math

import bmesh
import bpy
from mathutils import Matrix

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'laptop.glb'

W, D, H = 3.12, 2.2, 0.1            # base: width, depth, height (a thin slab, like a 14" laptop)
LID_T = 0.055                        # lid thickness
HINGE_Y = D / 2
TOP = H / 2                          # z of the base's top face
CORNER = 0.17                        # plan-view corner radius

bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name, color, metallic=0.0, roughness=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Roughness'].default_value = roughness
    return m


ALU = material('Aluminum', (0.30, 0.31, 0.34), metallic=1.0, roughness=0.4)
ALU_DARK = material('Hinge', (0.05, 0.05, 0.055), metallic=0.8, roughness=0.45)
KEY = material('Key', (0.02, 0.02, 0.022), roughness=0.5)
DECK = material('Deck', (0.025, 0.025, 0.028), roughness=0.75)
BEZEL = material('Bezel', (0.004, 0.004, 0.005), roughness=0.3)
GLASS = material('ScreenOff', (0.015, 0.015, 0.02), roughness=0.1)
BUTTON = material('PowerKey', (0.16, 0.16, 0.18), metallic=0.6, roughness=0.4)
MARK = material('Mark', (0.62, 0.63, 0.67), metallic=1.0, roughness=0.28)


def rounded_pts(w, d, r, steps=8):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-(w / 2 - r), d / 2 - r, 90),
                       (-(w / 2 - r), -(d / 2 - r), 180), (w / 2 - r, -(d / 2 - r), 270)):
        for i in range(steps + 1):
            a = math.radians(a0 + i * 90 / steps)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def link(name, mesh, mat, loc):
    o = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def bevel(obj, width, segments=3):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    mod = obj.modifiers.new('Bevel', 'BEVEL')
    mod.width = width
    mod.segments = segments
    bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)


def slab(name, w, d, h, r, mat, loc, bevel_w=0.0):
    """Rounded-rectangle slab. loc is the centre; the corner arcs are never bevelled (angle-limited)."""
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in rounded_pts(w, d, r)])
    geom = bmesh.ops.extrude_face_region(bm, geom=[face])['geom']
    bmesh.ops.translate(bm, vec=(0, 0, h), verts=[v for v in geom if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    o = link(name, mesh, mat, (loc[0], loc[1], loc[2] - h / 2))
    if bevel_w:
        bevel(o, bevel_w)
    return o


def box(name, size, loc, mat, bevel_w=0.0):
    return slab(name, size[0], size[1], size[2], min(size[0], size[1]) * 0.12, mat, loc, bevel_w)


def display_face(name, w, d, r, z, mat, loc_xy):
    """A single rounded face looking down (-Z) with UVs: u along +X, v runs toward the front (-Y) edge, as the app's texture expects."""
    bm = bmesh.new()
    pts = list(reversed(rounded_pts(w, d, r)))      # clockwise from above = normal down
    face = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])
    uv = bm.loops.layers.uv.new('UVMap')
    for loop in face.loops:
        x, y, _ = loop.vert.co
        loop[uv].uv = (x / w + 0.5, 0.5 - y / d)
    bmesh.ops.recalc_face_normals(bm, faces=[face])
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    return link(name, mesh, mat, (loc_xy[0], loc_xy[1], z))


def parent(obj, p):
    obj.parent = p
    obj.matrix_parent_inverse = p.matrix_world.inverted()


# --- Base -----------------------------------------------------------------
slab('Base', W, D, H, CORNER, ALU, (0, 0, 0), bevel_w=0.03)

# Black keyboard deck, edge to edge like the real thing.
slab('Deck', W - 0.2, 1.2, 0.006, 0.05, DECK, (0, 0.44, TOP + 0.002))

# Keys: one mesh built from many small cubes, bevelled so the caps read as separate rounded keys.
mesh = bpy.data.meshes.new('Keys')
bm = bmesh.new()
cols, pitch = 14, 0.205
x0 = -(cols - 1) * pitch / 2
KEY_Z = TOP + 0.008 + 0.012


def add_key(x, y, w, h, z_h=0.024):
    m = Matrix.Translation((x, y, KEY_Z)) @ Matrix.Diagonal((w, h, z_h, 1))
    bmesh.ops.create_cube(bm, size=1.0, matrix=m)


FN_Y = 0.96
for c in range(cols - 1):                               # function row: shorter keys; the last slot is the power key
    add_key(x0 + c * pitch, FN_Y, 0.178, 0.1, 0.02)
rows_y = [0.80, 0.60, 0.40, 0.20]
for y in rows_y:
    for c in range(cols):
        add_key(x0 + c * pitch, y, 0.178, 0.178)
bottom_y = 0.0
for c in list(range(0, 3)) + list(range(10, 14)):
    add_key(x0 + c * pitch, bottom_y, 0.178, 0.178)
add_key((x0 + 3 * pitch + x0 + 9 * pitch) / 2, bottom_y, 7 * pitch - 0.027, 0.178)   # space bar
bmesh.ops.bevel(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), offset=0.006, segments=2, affect='EDGES')
bm.to_mesh(mesh)
bm.free()
link('Keys', mesh, KEY, (0, 0, 0))

# Trackpad: a large, subtly raised glass pad.
box('Trackpad', (1.45, 0.82, 0.005), (0, -0.66, TOP + 0.0015), ALU, bevel_w=0.004)

# Power / Touch ID key at the end of the function row
bpy.ops.mesh.primitive_cylinder_add(radius=0.085, depth=0.022, location=(x0 + (cols - 1) * pitch, FN_Y, TOP + 0.017), vertices=40)
power = bpy.context.active_object
power.name = 'PowerButton'
power.data.materials.append(BUTTON)
bpy.ops.object.shade_smooth()

# --- Lid ------------------------------------------------------------------
# Modelled closed, lying on the base. Pivot sits on the hinge line.
bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, HINGE_Y, TOP))
pivot = bpy.context.active_object
pivot.name = 'LidPivot'

lid_len = D - 0.04
lid_cy = HINGE_Y - lid_len / 2
under = TOP + 0.004                   # z of the lid's underside (the screen side)

lid = slab('Lid', W, lid_len, LID_T, CORNER, ALU, (0, lid_cy, under + LID_T / 2), bevel_w=0.028)
parent(lid, pivot)

BEZ = 0.085
DISP_W, DISP_H = W - 2 * BEZ - 0.05, lid_len - 2 * BEZ - 0.02
bezel = slab('Bezel', W - 0.06, lid_len - 0.06, 0.004, CORNER - 0.03, BEZEL, (0, lid_cy, under - 0.0005))
parent(bezel, pivot)

disp_cy = lid_cy + 0.005
screen = display_face('Screen', DISP_W, DISP_H, 0.05, under - 0.0035, GLASS, (0, disp_cy))
parent(screen, pivot)

# Camera notch at the top-centre of the display (the lid's free edge is -Y).
notch = slab('Notch', 0.46, 0.075, 0.002, 0.03, BEZEL, (0, disp_cy - DISP_H / 2 + 0.0375, under - 0.0045))
notch.rotation_euler = (math.pi, 0, 0)       # flip so the slab's thickness grows toward -Z
parent(notch, pivot)

# Ring mark on the lid's outer face (own mark, not Apple's logo).
bpy.ops.mesh.primitive_torus_add(location=(0, lid_cy, under + LID_T + 0.001), major_radius=0.2, minor_radius=0.018,
                                 major_segments=48, minor_segments=12)
ring = bpy.context.active_object
ring.name = 'LidMark'
ring.scale = (1, 1, 0.25)
ring.data.materials.append(MARK)
parent(ring, pivot)

# Hinge barrel along the back edge.
bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=W - 1.1, location=(0, HINGE_Y + 0.015, TOP + 0.005), vertices=32,
                                    rotation=(0, math.pi / 2, 0))
hinge = bpy.context.active_object
hinge.name = 'Hinge'
hinge.data.materials.append(ALU_DARK)
bpy.ops.object.shade_smooth()

# --- Export ---------------------------------------------------------------
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True)
print('exported', out)
