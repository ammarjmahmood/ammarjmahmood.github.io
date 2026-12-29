import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from studio import *

T = Matrix.Translation
EYES = ("camera bracket", "depth camera", "depth eyes", "mono camera", "mono lens", "mono eye")
ROBOT_SIDE = EYES + ("body", "robot plate", "plunger", "spring", "balls", "nut", "motor mount", "gearmotor", "lead screw", "spring pins", "pin guard", "robot board set", "dowel pins")
TOOL_SIDE = ("tool plate", "lock ring", "tool board set")
MINI_ROBOT = EYES + ("robot half", "detent balls", "spring pins", "mini robot board set")
MINI_TOOL = ("tool half", "gold pads", "mini tool board set")
FACE_A = T((0, 0, -.52)) @ Matrix.Rotation(math.pi / 2, 4, "Z")
FACE_B = T((.52, 0, 0)) @ Matrix.Rotation(-math.pi / 2, 4, "Y") @ Matrix.Rotation(-math.pi / 2, 4, "Z")
AXIS = Vector((1, 0, -1)).normalized()
SIZE = {"so101": "s", "rebot": "m", "ur5e": "l"}


def ease(u):
    u = min(1.0, max(0.0, u))
    return u * u * u * (10 - 15 * u + 6 * u * u)


def pose(row):
    x, y, z, *r = row
    m = Matrix((r[0:3], r[3:6], r[6:9])).to_4x4()
    m.translation = (x * 10, y * 10, z * 10)
    return m


def arm_colour(key, mesh):
    n = mesh["name"]
    if key == "ur5e":
        return {"black": "black plastic", "jointgray": "grey plastic", "linkgray": "silver", "urblue": "blue"}[mesh["material"]]
    if key == "rebot":
        for k, v in (("yellow", "yellow"), ("matte_black", "graphite"), ("hardware_black", "black plastic"), ("grey", "grey plastic"), ("silver", "silver")):
            if k in n:
                return v
        return "silver"
    return "black plastic" if "sts3215" in n else "white plastic"


def load_arm(key):
    scene = json.loads((WORK / "scene" / f"{key}.json").read_text())
    data = np.load(WORK / "scene" / f"{key}_mesh.npz")
    objs = []
    for i, m in enumerate(scene["meshes"]):
        va, vn = m["vert"]
        fa, fn = m["face"]
        me = bpy.data.meshes.new(m["name"])
        me.from_pydata((data["vert"][va:va + vn] * 10).tolist(), [], data["face"][fa:fa + fn].tolist())
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bm.to_mesh(me)
        bm.free()
        me.set_sharp_from_angle(angle=math.radians(30))
        me.materials.append(material(arm_colour(key, m)))
        o = bpy.data.objects.new(m["name"], me)
        bpy.context.scene.collection.objects.link(o)
        objs.append(o)
    return scene, objs


def ring_holder(at):
    import bmesh
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=.31, depth=.16)
    o = bpy.context.object
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=.236, depth=.3)
    c = bpy.context.object
    b = o.modifiers.new("hole", "BOOLEAN")
    b.object, b.operation = c, "DIFFERENCE"
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    o.data = me
    bpy.data.objects.remove(c)
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.set_sharp_from_angle(angle=.6)
    me.materials.clear()
    me.materials.append(material("graphite"))
    o.location = at
    return o


def stand(R, key, dock, count=3):
    s = SIZE[key]
    pitch = dock[1][1] - dock[0][1]
    spots = [Vector((dock[0][0] * 10, (dock[0][1] + pitch * i) * 10, dock[0][2] * 10)) for i in range(count)]
    if s == "s":
        for p in spots:
            ring_holder(p + Vector((0, 0, -.13)))
            block("arm", (p.x + .29) / K, (p.y - .1) / K, (p.z - .21) / K, (p.x + .62) / K, (p.y + .1) / K, (p.z - .05) / K, "graphite", bevel=1)
        x = (spots[0].x + .55) / K
        ys = [p.y / K for p in spots]
        z = (spots[0].z - .05) / K
        block("rail", x, min(ys) - 30, z - 16, x + 14, max(ys) + 30, z, "silver", bevel=1)
        for y in (min(ys) - 22, max(ys) + 22):
            block("leg", x, y - 7, 0, x + 14, y + 7, z - 16, "silver", bevel=1)
        return spots
    for p in spots:
        place(R[f"fork_{s}"], T(p))
    half = {"m": 34, "l": 45}[s]
    x = spots[0].x / K + half + 42 + 22
    z = spots[0].z / K - 13.5
    ys = [p.y / K for p in spots]
    block("rail", x, min(ys) - 70, z - 15, x + 30, max(ys) + 70, z + 15, "silver", bevel=1.5)
    for y in (min(ys) - 50, max(ys) + 50):
        block("leg", x, y - 15, 0, x + 30, y + 15, z - 15, "silver", bevel=1.5)
        block("foot", x - 60, y - 25, 0, x + 60, y + 25, 6, "graphite", bevel=1.5)
    return spots


def swap_scene(key):
    R = opened()
    data, objs = load_arm(key)
    s = SIZE[key]
    spots = stand(R, key, data["dock"])
    side, tools = (MINI_ROBOT, MINI_TOOL) if s == "s" else (ROBOT_SIDE, TOOL_SIDE)
    click, _ = place(R[f"click_{s}"], skip=tools)
    held = {}
    for k, kind in (("A", "gripper"), ("B", "screwdriver"), ("C", "suction")):
        root = empty(f"tool {k}")
        place(R[f"click_{s}"], Matrix.Identity(4), root, skip=side)
        place(R[f"{kind}_{s}"], Matrix.Identity(4), root)
        held[k] = root
    held["C"].matrix_local = T(spots[2])

    def update(i):
        f = data["frames"][min(i, len(data["frames"]) - 1)]
        for o, row in zip(objs, f["geoms"]):
            o.matrix_world = pose(row)
        c = pose(f["click"])
        twist = Matrix.Rotation(math.radians(-40 * (1 - f["lock"])), 4, "Z") if s == "s" else Matrix.Identity(4)
        click.matrix_local = c @ twist
        half = [m for m in data["marks"] if m["name"] == "across"][0]["start"] * 25
        held["A"].matrix_local = c if f["tool"] == "A" else T(spots[0])
        held["B"].matrix_local = c if f["tool"] == "B" and i > half else T(spots[1])

    return R, data, update, spots


def belt_line(x0, x1, y, width, top):
    block("belt", x0, y - width / 2, top - 8, x1, y + width / 2, top, "belt", bevel=3)
    for s in (1, -1):
        block("belt side", x0, y + s * (width / 2 + 5) - 5, top - 34, x1, y + s * (width / 2 + 5) + 5, top + 3, "silver", bevel=1)
    for x in (x0 + 60, x1 - 60):
        for s in (1, -1):
            block("belt leg", x - 12, y + s * (width / 2 + 5) - 5, 0, x + 12, y + s * (width / 2 + 5) + 5, top - 34, "silver", bevel=1)


def dress(key):
    if key == "ur5e":
        belt_line(-350, 1150, -420, 240, 118)
        for x, m, h in ((420, "orange", 48), (640, "tan", 36), (860, "orange", 48), (170, "tan", 36), (-90, "orange", 48)):
            block("part", x - 20, -420 - 20, 118, x + 20, -420 + 20, 118 + h, m, bevel=2)
        lights((3.5, -.5, 2.5), 9, 0.8)
        return camera((15.6, -13.8, 8.6), (2.9, -.9, 2.75), 46)
    if key == "rebot":
        block("part", 225, -215, 0, 255, -185, 40, "orange", bevel=2)
        block("part", 165, -235, 0, 195, -205, 30, "tan", bevel=2)
        lights((2, 0, 1.6), 6, 0.8)
        return camera((7.2, -11.8, 5.7), (1.75, 0, 1.85), 46)
    block("part", 160, -160, 0, 180, -140, 20, "orange", bevel=1)
    block("part", 130, -195, 0, 150, -175, 20, "tan", bevel=1)
    lights((1.2, 0, .8), 3.6, 0.8)
    return camera((5.4, -6.8, 3.8), (1.15, -.05, 1.12), 46)


def explode_l(R, amount, size="l", with_tool="gripper"):
    root = empty("stack")
    _, p = place(R[f"click_{size}"], parent=root)
    lift = {"robot plate": 1.45, "gearmotor": 1.3, "lead screw": 1.3, "motor mount": .98, "nut": .74 + .1, "spring": .66, "plunger": .42, "body": 0.9 * 0, "balls": -.0, "robot board set": 0, "dowel pins": 0, "pin guard": -.42,
            "spring pins": 0, "lock ring": -.62, "tool plate": -1.0, "tool board set": -.72}
    lift.update({n: .12 for n in EYES})
    side = {**{n: -.75 for n in EYES}, "robot board set": 1.05, "spring pins": 1.05, "pin guard": 0}
    base = {n: p[n].matrix_local.copy() for n in p if n in lift}

    def update(a):
        for n, m in base.items():
            u = lift[n] * a
            p[n].matrix_local = T((side.get(n, 0) * a, 0, u)) @ m
    update(amount)
    if with_tool:
        g, _ = place(R[f"{with_tool}_{size}"], parent=root)

        def both(a):
            update(a)
            g.matrix_local = T((0, 0, -1.35 * a))
        both(amount)
        return root, p, both
    return root, p, update


def cut(obj, normal=(math.sin(math.radians(30)), -math.cos(math.radians(30)), 0)):
    n = obj.copy()
    n.data = obj.data.copy()
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(n.data)
    m = obj.matrix_world
    inv = m.inverted()
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=inv @ (Vector(normal) * -0.0007), plane_no=(inv.to_3x3() @ Vector(normal)).normalized(), clear_outer=True, dist=1e-6)
    edges = [e for e in r["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    bmesh.ops.triangle_fill(bm, edges=edges, use_beauty=True)
    bm.to_mesh(n.data)
    bm.free()
    old = obj.data
    obj.data = n.data
    obj.data.set_sharp_from_angle(angle=math.radians(30))
    bpy.data.objects.remove(n)
    return old


def lock_scene(R):
    p = place(R["click_l"], skip=EYES + ("robot board set", "tool board set", "dowel pins", "spring pins", "pin guard", "balls"))[1]
    bpy.context.view_layer.update()
    for n in ("body", "robot plate", "tool plate", "lock ring", "plunger", "gearmotor", "nut", "motor mount"):
        cut(p[n])
    marbles = []
    for a in (30, 90, 150, 210):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=4 * K)
        o = bpy.context.object
        o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
        o.data.materials.append(material("orange"))
        marbles.append((o, math.radians(a)))
    top = [p[n] for n in ("body", "robot plate", "motor mount", "gearmotor", "lead screw")]

    def update(release, rise):
        up = rise * K
        for o in top:
            o.location.z = up
        for n in ("plunger", "nut"):
            p[n].location.z = up - 7 * K * release
        squeeze = 1 - 7 / 14.1 * release
        p["spring"].scale.z = squeeze
        p["spring"].location.z = up + 3.2 * K * (1 - squeeze)
        r = 16.56 - 2.56 * min(1, max(0, (release - .35) / .5))
        for o, a in marbles:
            o.location = (r * K * math.cos(a), r * K * math.sin(a), -9 * K + up)
    update(0, 0)
    return p, update


def twin_scene(R, tools=("gripper", "suction"), explode=0.0):
    fixed, p = place(R["click_twin"], skip=("turret",))
    spin = empty("spin")
    t = place(R["click_twin"], parent=spin, skip=EYES + ("housing", "robot plate", "swap motor", "bearing", "index pin"))[1]["turret"]
    for face, kind in ((FACE_A, tools[0]), (FACE_B, tools[1])):
        out = face @ T((0, 0, -explode))
        place(R["click_l"], face @ T((0, 0, -explode * .45)), spin, skip=ROBOT_SIDE + ("lock ring",))
        place(R[f"{kind}_l"], out @ Matrix.Rotation(-math.pi / 2, 4, "Z"), spin)

    def update(angle, pin=0.0, apart=0.0):
        spin.matrix_local = T(AXIS * apart) @ Matrix.Rotation(angle, 4, AXIS)
        p["index pin"].location = AXIS * -9 * K * pin
    update(0)
    return fixed, p, t, update


def sight(lens, target):
    lens, target = Vector(lens) * K, Vector(target) * K
    d = target - lens
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.55 * K, depth=d.length)
    o = bpy.context.object
    o.matrix_world = T((lens + target) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4()
    o.data.materials.append(material("orange"))
    o.visible_shadow = False
    return o
