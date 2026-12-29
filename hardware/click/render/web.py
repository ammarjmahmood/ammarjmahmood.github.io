import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from scenes import *


def shrink(limit):
    for img in bpy.data.images:
        w, h = img.size
        if max(w, h) > limit:
            k = limit / max(w, h)
            img.scale(int(w * k), int(h * k))


def merge(root, name):
    parts = [o for o in tree(root) if o.type == "MESH"]
    bpy.context.view_layer.update()
    inv = root.matrix_world.inverted()
    for o in parts:
        o.data = o.data.copy()
        if len(o.data.polygons) > 1500:
            m = o.modifiers.new("d", "DECIMATE")
            m.ratio = max(.12, 1500 / len(o.data.polygons))
            dg = bpy.context.evaluated_depsgraph_get()
            o.data = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            o.modifiers.clear()
        o.data.transform(inv @ o.matrix_world)
        o.parent = root
        o.matrix_parent_inverse = Matrix.Identity(4)
        o.matrix_basis = Matrix.Identity(4)
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = name + " mesh"
    return o


def thin(o, target):
    n = len(o.data.polygons)
    if n > target:
        o.data = o.data.copy()
        m = o.modifiers.new("d", "DECIMATE")
        m.ratio = target / n
        dg = bpy.context.evaluated_depsgraph_get()
        o.data = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        o.modifiers.clear()
        o.data.set_sharp_from_angle(angle=math.radians(30))


def finish(out):
    shrink(1024)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", export_image_format="JPEG", export_jpeg_quality=80, export_apply=False, export_animations=False, export_yup=True, export_cameras=False, export_lights=False,
                              export_materials="EXPORT", use_active_scene=True)
    faces = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == "MESH")
    print("DONE", out.name, faces, "faces", round(out.stat().st_size / 1e6, 2), "MB", flush=True)


def single(size, out):
    R = opened()
    root = empty("stack")
    _, p = place(R[f"click_{size}"], parent=root)
    sets = [n for n in p if n.endswith("set")]
    inner = {o for n in sets for o in tree(p[n])[1:]}
    p = {n: o for n, o in p.items() if o not in inner}
    for n in sets:
        merge(p[n], n)
        p[n].name = n
    for n in p:
        if p[n].type == "MESH":
            p[n].name = n
            thin(p[n], 6000)
    if "balls" in p:
        r = {"l": (16.56, 4, 2.56), "m": (13.92, 3, 1.92)}[size]
        bpy.data.objects.remove(p["balls"])
        for i in range(6):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=r[1] * K)
            o = bpy.context.object
            o.name = f"ball {i}"
            o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
            o.data.materials.append(material("steel"))
            o.parent = root
            a = math.radians(60 * i + 30)
            o.location = (r[0] * K * math.cos(a), r[0] * K * math.sin(a), -9 * K)
    for kind in ("gripper", "suction", "screwdriver"):
        g, q = place(R[f"{kind}_{size}"], parent=root)
        g.name = f"tool {kind}"
        for o in q.values():
            if o.type == "MESH":
                thin(o, 3000)
    finish(out)


def double(out):
    R = opened()
    fixed, p, t, update = twin_scene(R, ("gripper", "suction"))
    for n, o in p.items():
        if o.type == "MESH":
            o.name = n
            thin(o, 6000)
    t.name = "turret"
    n = 0
    for o in [o for o in bpy.context.scene.objects if o.get("part") == "tool board set"]:
        merge(o, f"tool board {n}")
        n += 1
    for o in bpy.context.scene.objects:
        if o.type == "MESH" and len(o.data.polygons) > 6000:
            thin(o, 6000)
    finish(out)


if __name__ == "__main__":
    out = Path(sys.argv[-1])
    out.mkdir(parents=True, exist_ok=True)
    for s in "lms":
        single(s, out / f"click_{s}.glb")
    double(out / "click_twin.glb")
