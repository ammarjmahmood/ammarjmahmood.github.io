import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

K = 0.01
WORK = Path(sys.argv[sys.argv.index("--") + 1])
MESH = WORK / "mesh"
MATS = {}

LOOK = {
    "graphite": ((0.035, 0.037, 0.042), 0.55, 0.42), "silver": ((0.62, 0.63, 0.65), 0.95, 0.32), "steel": ((0.52, 0.53, 0.55), 1.0, 0.2),
    "dark steel": ((0.16, 0.165, 0.18), 1.0, 0.28), "brass": ((0.83, 0.58, 0.24), 1.0, 0.25), "gold": ((0.95, 0.66, 0.25), 1.0, 0.22),
    "black plastic": ((0.018, 0.018, 0.02), 0.0, 0.45), "white plastic": ((0.78, 0.78, 0.76), 0.0, 0.42), "orange": ((0.86, 0.19, 0.03), 0.0, 0.42),
    "rubber": ((0.03, 0.03, 0.03), 0.0, 0.8), "glass": ((0.01, 0.012, 0.03), 0.3, 0.05), "led": ((1.0, 0.95, 0.85), 0.0, 0.3), "board": ((0.012, 0.013, 0.015), 0.0, 0.45),
    "bench": ((0.60, 0.60, 0.585), 0.0, 0.6), "belt": ((0.03, 0.032, 0.035), 0.0, 0.7), "grey plastic": ((0.25, 0.255, 0.265), 0.0, 0.45),
    "yellow": ((0.75, 0.62, 0.02), 0.1, 0.4), "blue": ((0.30, 0.47, 0.62), 0.1, 0.4), "tan": ((0.45, 0.31, 0.17), 0.0, 0.7),
}

PARTS = {
    "body": "graphite", "robot plate": "silver", "plunger": "steel", "spring": "steel", "balls": "steel", "nut": "brass", "motor mount": "grey plastic", "gearmotor": "silver", "lead screw": "steel",
    "dowel pins": "steel", "pin guard": "black plastic", "spring pins": "gold", "lock ring": "dark steel", "tool plate": "silver", "robot half": "graphite", "tool half": "white plastic",
    "detent balls": "steel", "gold pads": "gold", "housing": "graphite", "swap motor": "silver", "bearing": "steel", "index pin": "steel", "turret": "silver",
    "gripper body": "graphite", "gripper rail": "steel", "gripper fingers": "silver", "finger pads": "orange", "camera bracket": "graphite", "depth camera": "silver", "depth eyes": "glass", "mono camera": "grey plastic", "mono lens": "black plastic", "mono eye": "glass",
    "suction body": "graphite", "suction pump": "silver", "suction rod": "steel", "suction cup": "orange", "driver mount": "silver", "driver motor": "graphite", "driver gearbox": "dark steel", "driver chuck": "orange", "driver bit": "steel", "fork": "graphite",
}


def material(name):
    if name in MATS:
        return MATS[name]
    colour, metal, rough = LOOK[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colour, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if name == "led":
        b.inputs["Emission Color" if "Emission Color" in b.inputs else "Emission"].default_value = (*colour, 1)
        b.inputs["Emission Strength"].default_value = 4.0
    MATS[name] = m
    return m


def smooth(obj, angle=32):
    me = obj.data
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me["angle"] = angle


def tidy(obj):
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(obj.data)
    bm.free()


def stl(path, mat, name=None):
    before = set(bpy.data.objects)
    bpy.ops.import_mesh.stl(filepath=str(path), global_scale=K)
    o = (set(bpy.data.objects) - before).pop()
    o.name = name or path.stem.replace("_", " ")
    tidy(o)
    smooth(o)
    o.data.materials.clear()
    o.data.materials.append(material(mat))
    return o


def empty(name, parent=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.parent = parent
    return e


def group(version, only=None, looks=None, parent=None):
    out = {}
    for f in sorted((MESH / version).glob("*.stl")):
        name = f.stem.replace("_", " ")
        if (only and name not in only) or (name in ("robot board", "tool board") and version == "click_s"):
            continue
        o = stl(f, (looks or {}).get(name, PARTS.get(name, "graphite")))
        o.parent = parent
        out[name] = o
    return out


def tool(kind, size, parent=None):
    prefix = {"gripper": ("gripper", "finger"), "suction": ("suction",), "screwdriver": ("driver",)}[kind]
    names = [f.stem.replace("_", " ") for f in (MESH / f"tools_{size}").glob("*.stl") if f.stem.startswith(prefix)]
    return group(f"tools_{size}", names, parent=parent)


def picture_material(name, colour, metal):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    a = nt.nodes.new("ShaderNodeTexImage")
    a.image = bpy.data.images.load(str(colour))
    c = nt.nodes.new("ShaderNodeTexImage")
    c.image = bpy.data.images.load(str(metal))
    c.image.colorspace_settings.name = "Non-Color"
    nt.links.new(a.outputs[0], b.inputs["Base Color"])
    nt.links.new(c.outputs[0], b.inputs["Metallic"])
    b.inputs["Roughness"].default_value = 0.34
    return m


def block(name, x0, y0, z0, x1, y1, z1, mat, parent=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.name = name
    o.data.transform(Matrix.Translation(((x0 + x1) / 2 * K, (y0 + y1) / 2 * K, (z0 + z1) / 2 * K)) @ Matrix.Diagonal(((x1 - x0) * K, (y1 - y0) * K, (z1 - z0) * K, 1)))
    o.data.materials.append(material(mat))
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL")
        b.width, b.segments, b.limit_method = bevel * K, 3, "ANGLE"
        smooth(o)
    o.parent = parent
    return o


def slab(board, parent):
    import bmesh
    mini = board.startswith("mini")
    if mini:
        r = {"mini_robot_board": 11.2, "mini_tool_board": 12.2}[board]
        pts = [(r * math.cos(math.tau * i / 96), r * math.sin(math.tau * i / 96)) for i in range(96)]
        x0, y0, w, h = -12.2, -12.2, 24.4, 24.4
    else:
        pts, r = [], 2.0
        for cx, cy, a0 in ((82, -2, 0), (2, -2, 90), (2, -34, 180), (82, -34, 270)):
            pts += [(cx + r * math.cos(math.radians(a0 + 90 * i / 8)), cy + r * math.sin(math.radians(a0 + 90 * i / 8))) for i in range(9)]
        x0, y0, w, h = 0, -36, 84, 36
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("uv")
    top = [bm.verts.new((x * K, y * K, 0)) for x, y in pts]
    low = [bm.verts.new((x * K, y * K, -1.6 * K)) for x, y in pts]
    ft, fb = bm.faces.new(top), bm.faces.new(list(reversed(low)))
    ft.material_index, fb.material_index = 1, 2
    for f in (ft, fb):
        for lo in f.loops:
            lo[uv].uv = ((lo.vert.co.x / K - x0) / w, (lo.vert.co.y / K - y0) / h)
    n = len(pts)
    for i in range(n):
        bm.faces.new((top[i], low[i], low[(i + 1) % n], top[(i + 1) % n]))
    me = bpy.data.meshes.new(board)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(board.replace("_", " "), me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(material("board"))
    for s in "FB":
        me.materials.append(picture_material(f"{board} {s}", WORK / "r3d" / f"{board}_{s}.png", WORK / "r3d" / f"{board}_{s}_metal.png"))
    o.parent = parent
    return o


def vrml(path, cache={}):
    if path not in cache:
        before = set(bpy.data.objects)
        bpy.ops.import_scene.x3d(filepath=path, axis_forward="Y", axis_up="Z")
        new = [o for o in bpy.data.objects if o not in before]
        meshes = [o for o in new if o.type == "MESH"]
        for o in meshes:
            o.data.transform(o.matrix_world)
            o.matrix_world = Matrix.Identity(4)
            o.parent = None
        bpy.ops.object.select_all(action="DESELECT")
        for o in meshes:
            o.select_set(True)
        bpy.context.view_layer.objects.active = meshes[0]
        if len(meshes) > 1:
            bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active
        for x in [x for x in bpy.data.objects if x not in before and x != o]:
            bpy.data.objects.remove(x)
        for m in o.data.materials:
            if m and m.use_nodes:
                for node in m.node_tree.nodes:
                    if node.type == "BSDF_PRINCIPLED":
                        c = node.inputs["Base Color"].default_value
                        shiny = min(c[0], c[1], c[2]) > 0.35 and max(c[0], c[1], c[2]) - min(c[0], c[1], c[2]) < 0.35
                        node.inputs["Metallic"].default_value = 0.9 if shiny else 0.0
                        node.inputs["Roughness"].default_value = 0.32 if shiny else 0.5
        cache[path] = o.data
        smooth(o, 30)
        bpy.data.objects.remove(o)
    return cache[path]


SWAP = {"HTSSOP-20-1EP_4.4x6.5mm_P0.65mm_EP3.4x6.5mm_Mask2.96x2.96mm": "HTSSOP-20-1EP_4.4x6.5mm_P0.65mm_EP3.4x6.5mm"}


def board(name, parent=None):
    root = empty(name, parent)
    slab(name, root)
    mini = name.startswith("mini")
    ox, oy = (20.0, 20.0) if mini else (0.0, 0.0)
    for p in json.loads((WORK / "r3d" / "place.json").read_text())[name]:
        at = Matrix.Translation(((p["x"] - ox) * K, -(p["y"] - oy) * K, -1.6 * K if p["flip"] else 0)) @ Matrix.Rotation(math.radians(p["a"]), 4, "Z")
        if p["flip"]:
            at = at @ Matrix.Rotation(math.pi, 4, "Y") @ Matrix.Rotation(math.pi, 4, "Z")
        path = p["path"]
        for a, b in SWAP.items():
            path = path.replace(a, b)
        if not Path(path).exists():
            if p["ref"] == "F1":
                a = block("fuse", -3, -1.3, 0, 3, 1.3, 2.6, "white plastic", root, 0.2)
                b = [block("fuse end", s * 3.05 - 0.75, -1.35, 0, s * 3.05 + 0.75, 1.35, 2.65, "silver", root, 0.2) for s in (1, -1)]
                for o in (a, *b):
                    o.matrix_local = at
            if p["ref"] == "J1":
                made = [block("power plug", -2.9, -13.4 + 2.0, 0, 11.9, -1.5 + 2.0 - 1.2, 9.9, "black plastic", root, 0.4)]
                for i in range(8):
                    x, z = (i % 4) * 3.0, 2.6 + (i // 4) * 3.0
                    made.append(block("plug hole", x - 1.1, -11.6, z - 1.1, x + 1.1, -11.3, z + 1.1, "rubber", root))
                flip = Matrix.Scale(-1, 4, (0, 1, 0))
                for o in made:
                    o.data.transform(flip)
                    o.data.flip_normals()
                    o.matrix_local = at @ Matrix.Rotation(0, 4, "Z")
            continue
        o = bpy.data.objects.new(f"{name} {p['ref']}", vrml(path))
        bpy.context.scene.collection.objects.link(o)
        r = [math.radians(-v) for v in p["rot"]]
        o.parent = root
        o.matrix_local = (at @ Matrix.Translation([v * K for v in p["off"]]) @ Matrix.Rotation(r[2], 4, "Z") @ Matrix.Rotation(r[1], 4, "Y") @ Matrix.Rotation(r[0], 4, "X")
                          @ Matrix.Diagonal([2.54 * K * v for v in p["scale"]] + [1]))
    if name == "robot_board":
        z = 8.5 + 2.4
        block("controller", 0.7, -18.9, z, 21.7, -1.1, z + 1.2, "board", root, 0.2)
        block("controller shield", 6.2, -15.2, z + 1.2, 18.2, -4.8, z + 3.0, "silver", root, 0.4)
        block("controller usb", -0.7, -14.5, z + 1.2, 6.6, -5.5, z + 4.4, "silver", root, 1.2)
        for y in (-2.4, -17.64):
            for i in range(7):
                block("header", 3.5 + 2.54 * i - .32, y - .32, 8, 3.5 + 2.54 * i + .32, y + .32, z + 2, "gold", root)
            block("header bar", 2.3, y - 1.2, 8.5, 20.0, y + 1.2, z, "black plastic", root)
    return root


def seat(root, size):
    half = {"L": 45.0, "M": 34.0}.get(size)
    z = {"robot_board": 5.88, "tool_board": -1.0, "mini_robot_board": -6.4, "mini_tool_board": -12.2}[root.name.split(".")[0]]
    if half:
        root.matrix_local = Matrix.Translation(((half + 3) * K, -42 * K, z * K)) @ Matrix.Rotation(math.pi / 2, 4, "Z")
    else:
        root.matrix_local = Matrix.Translation((0, 0, z * K))
    return root


def tree(o):
    return [o] + [x for c in o.children for x in tree(c)]


def opened():
    bpy.ops.wm.open_mainfile(filepath=str(WORK / "lib.blend"))
    MATS.clear()
    MATS.update({m.name: m for m in bpy.data.materials if m.name in LOOK})
    bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.42
    for me in bpy.data.meshes:
        me.set_sharp_from_angle(angle=math.radians(me.get("angle", 32)))
    roots = {o.name: o for o in bpy.data.objects if o.parent is None}
    for o in bpy.data.objects:
        for c in list(o.users_collection):
            c.objects.unlink(o)
    return roots


def place(root, matrix=None, parent=None, skip=()):
    link = bpy.context.scene.collection.objects.link
    parts = {}

    def walk(o, up):
        name = o.get("part", o.name)
        if name in skip:
            return None
        n = o.copy()
        link(n)
        n.parent = up
        n.matrix_parent_inverse = Matrix.Identity(4)
        n.matrix_local = o.matrix_basis
        parts[name] = n
        for c in o.children:
            walk(c, n)
        return n

    top = walk(root, parent)
    if matrix is not None:
        top.matrix_local = matrix
    return top, parts


def fresh(bg=(0.80, 0.80, 0.785), strength=0.5):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    vrml.__defaults__[0].clear()
    if bpy.app.version < (4, 1):
        import addon_utils
        for a in ("io_scene_x3d", "io_mesh_stl"):
            addon_utils.enable(a)
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (*bg, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = strength


def area(at, to, size, power, colour=(1, 1, 1)):
    d = bpy.data.lights.new("area", "AREA")
    d.size, d.energy, d.color = size, power, colour
    o = bpy.data.objects.new("area", d)
    bpy.context.scene.collection.objects.link(o)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    return o


def lights(centre=(0, 0, 0), r=6.0, gain=1.0):
    c = Vector(centre)
    area(c + Vector((-r, -r * .9, r * 1.2)), c, r * .9, 26 * r * r * gain)
    area(c + Vector((r * 1.2, -r * .4, r * .7)), c, r * .7, 11 * r * r * gain)
    area(c + Vector((r * .3, r * 1.3, r * 1.0)), c, r * .8, 18 * r * r * gain)


def floor(z, mat="bench", size=80):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z))
    o = bpy.context.object
    o.data.materials.append(material(mat))
    o.is_shadow_catcher = True
    bpy.context.scene.render.film_transparent = True
    return o


def camera(at, to, lens=60):
    d = bpy.data.cameras.new("cam")
    d.lens, d.clip_end = lens, 500
    o = bpy.data.objects.new("cam", d)
    bpy.context.scene.collection.objects.link(o)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = o
    return o


def setup(w, h, samples=48, threads=0):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.04
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.max_bounces = 6
    s.cycles.glossy_bounces, s.cycles.diffuse_bounces = 4, 3
    s.render.use_persistent_data = True
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in s.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
    s.view_settings.look = "AgX - Medium High Contrast" if s.view_settings.view_transform == "AgX" else "None"
    s.view_settings.exposure = 0.12
    if threads:
        s.render.threads_mode, s.render.threads = "FIXED", threads


def shoot(path, frame=None):
    s = bpy.context.scene
    if frame is not None:
        s.frame_set(frame)
    s.render.filepath = str(path)
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA"
    s.render.image_settings.compression = 20
    bpy.ops.render.render(write_still=True)


