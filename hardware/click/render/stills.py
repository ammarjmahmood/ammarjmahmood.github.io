import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from scenes import *


def swap_still(key, frame):
    def go():
        _, _, update, _ = swap_scene(key)
        dress(key)
        floor(0)
        update(frame)
    return go


def hero():
    R = opened()
    for i, kind in enumerate(("suction", "gripper", "screwdriver")):
        at = T(((i - 1) * 1.85, (i - 1) * .15, 0))
        place(R["click_l"], at, skip=ROBOT_SIDE)
        place(R[f"{kind}_l"], at)
    place(R["click_l"], T((0, 0, .72)), skip=TOOL_SIDE)
    floor(-1.95)
    lights((0, 0, 0), 5, 0.8)
    camera((3.6, -9.0, 3.4), (.05, 0, -.02), 56)


def sizes():
    R = opened()
    x = -3.0
    for name, tool_name, gap in (("click_s", "gripper_s", 1.0), ("click_m", "gripper_m", 1.75), ("click_l", "gripper_l", 2.0)):
        s = name[-1]
        lift = {"s": .83, "m": 1.0, "l": 1.27}[s]
        place(R[name], T((x, 0, lift)) @ Matrix.Rotation(-math.pi / 2, 4, "Z"))
        place(R[tool_name], T((x, 0, lift)) @ Matrix.Rotation(-math.pi / 2, 4, "Z"))
        x += gap
    fixed, p, t, update = twin_scene(R, ("gripper", "suction"))
    floor(0)
    everything = [o for o in bpy.context.scene.collection.objects if o.parent is None and o.name.split(".")[0] in ("click_twin", "spin")]
    for o in everything:
        o.matrix_local = T((x + .2, 0, 1.75)) @ o.matrix_local
    lights((0, 0, .6), 5, 0.8)
    camera((.7, -12.4, 3.6), (.1, 0, 1.12), 58)


def exploded():
    R = opened()
    explode_l(R, 1.0)
    floor(-3.8)
    lights((0, 0, 0), 6, 0.8)
    camera((8.5, -9.2, 2.6), (.3, 0, -.24), 50)


def cutaway():
    R = opened()
    lock_scene(R)
    floor(-1.2)
    lights((0, -1, 0), 4, 0.9)
    camera((2.0, -4.6, 1.0), (0, 0, .18), 62)


def faces():
    R = opened()
    tilt = Matrix.Rotation(math.radians(118), 4, "Y")
    place(R["click_l"], T((-.2, -.95, .35)) @ tilt, skip=TOOL_SIDE)
    place(R["click_l"], T((.1, .95, .35)) @ Matrix.Rotation(math.radians(-62), 4, "Y") @ Matrix.Rotation(math.pi, 4, "Z"), skip=ROBOT_SIDE)
    floor(-.95)
    lights((0, 0, 0), 4, 0.8)
    camera((-7.6, -.2, 2.3), (0, 0, .42), 55)


def boards():
    R = opened()
    place(R["robot_board_only"])
    place(R["tool_board_only"], T((0, -.5, 0)))
    place(R["tool_board_only"], T((0, -1.38, .1)) @ Matrix.Rotation(math.pi, 4, "X"))
    floor(-.03)
    lights((.4, -.7, 0), 2.2, 0.7)
    camera((.42, -3.1, 2.1), (.42, -.66, 0), 60)


def mini():
    R = opened()
    turn = Matrix.Rotation(math.radians(20), 4, "Z")
    place(R["click_s"], T((-.55, 0, 0)) @ turn)
    place(R["gripper_s"], T((-.55, 0, 0)) @ turn)
    place(R["click_s"], T((.5, 0, .22)) @ turn @ Matrix.Rotation(math.radians(-40), 4, "Z"), skip=MINI_TOOL)
    place(R["click_s"], T((.5, 0, -.1)) @ turn, skip=MINI_ROBOT)
    place(R["suction_s"], T((.5, 0, -.1)) @ turn)
    floor(-.85)
    lights((0, 0, 0), 2.0, 0.8)
    camera((.6, -3.9, 1.5), (.08, 0, -.2), 62)


def eyes():
    R = opened()
    place(R["click_l"])
    place(R["gripper_l"])
    block("part", -20, -20, -148, 20, 20, -112, "tan", bevel=2)
    for lens in ((-82, 23, -24), (-78, -22, -28)):
        for y in (-20, 20):
            sight(lens, (-20, y, -148))
            sight(lens, (-20, y, -112))
    floor(-1.48)
    lights((0, 0, -.4), 4.5, 0.9)
    camera((2.4, -5.9, -.35), (-.2, 0, -.42), 50)


def twin():
    R = opened()
    twin_scene(R, ("gripper", "suction"))
    floor(-1.85)
    lights((0, 0, 0), 4.5, 0.8)
    camera((4.9, -5.6, 1.7), (.3, 0, -.36), 58)


def twin_apart():
    R = opened()
    fixed, p, t, update = twin_scene(R, ("gripper", "suction"), explode=.75)
    update(0, 1.0, .75)
    p["robot plate"].location.z = .6
    p["swap motor"].location = AXIS * -1.1
    p["index pin"].location = AXIS * -.75
    p["bearing"].location = AXIS * .28
    for n in EYES:
        if n in p:
            p[n].location = (-.7, 0, -.1)
    floor(-3.2)
    lights((0, 0, 0), 6, 0.8)
    camera((6.6, -9.8, 2.4), (.65, 0, -.72), 50)


def twin_belt():
    R = opened()
    fixed, p, t, update = twin_scene(R, ("gripper", "screwdriver"))
    for o in [o for o in bpy.context.scene.collection.objects if o.parent is None]:
        o.matrix_local = T((0, 0, 3.0)) @ o.matrix_local
    belt_line(-700, 700, 0, 240, 118)
    for x, m, h in ((0, "orange", 40), (160, "tan", 30), (300, "orange", 40), (-170, "tan", 30), (-330, "orange", 40), (440, "tan", 30)):
        block("part", x - 18, -18, 118, x + 18, 18, 118 + h, m, bevel=2)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.33, depth=4, location=(0, 0, 3.0 + .685 + 2))
    bpy.context.object.data.materials.append(material("grey plastic"))
    floor(0)
    lights((0, 0, 2), 7, 0.8)
    camera((6.4, -7.4, 4.4), (.25, 0, 2.35), 50)


SHOTS = {"hero": hero, "sizes": sizes, "arm_ur5e": swap_still("ur5e", 48), "arm_rebot": swap_still("rebot", 44), "arm_so101": swap_still("so101", 96), "exploded": exploded,
         "cutaway": cutaway, "faces": faces, "boards": boards, "mini": mini, "eyes": eyes, "twin": twin, "twin_apart": twin_apart, "twin_belt": twin_belt}

if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 2:]
    w, h, samples, out = int(args[0]), int(args[1]), int(args[2]), Path(args[3])
    out.mkdir(parents=True, exist_ok=True)
    for name in args[4:] or SHOTS:
        if (out / f"{name}.png").exists():
            continue
        t = time.time()
        SHOTS[name]()
        setup(w, h, samples)
        shoot(out / f"{name}.png")
        print("DONE", name, round(time.time() - t, 1), flush=True)
