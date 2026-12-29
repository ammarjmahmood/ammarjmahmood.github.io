from build123d import (Axis, Box, Compound, Cone, Cylinder, Pos, RectangleRounded, Rot, chamfer, extrude, fillet)

from lock import DOWN, UP, L, STRIP, TOOL_H, WIDTH, bolt_circle


def rounded(x, y, z0, h, r):
    return extrude(Pos(0, 0, z0) * RectangleRounded(x, y, r), amount=h)


def gripper(z=-TOOL_H, opening=46.0, k=1.0, reach=52.0):
    base = rounded(70 * k, 104 * k, z - 34 * k, 34 * k, 10 * k)
    base = fillet(base.faces().sort_by(Axis.Z)[0].edges(), 4 * k)
    rail = Pos(0, 0, z - 34 * k) * Box(20 * k, 100 * k, 6 * k, align=DOWN)
    fingers, tips = [], []
    for s in (1, -1):
        y = s * (opening / 2 + 7 * k)
        fingers.append(Pos(0, y, z - 36 * k) * Box(34 * k, 18 * k, 12 * k, align=DOWN))
        f = Pos(0, y, z - 48 * k) * Box(24 * k, 12 * k, reach * k, align=DOWN)
        fingers.append(chamfer(f.edges().filter_by(Axis.X).sort_by(Axis.Z)[:1], 5 * k))
        tips.append(Pos(0, s * (opening / 2 + 0.2 * k), z - (14 + reach) * k) * Box(22 * k, 2.4 * k, 32 * k, align=DOWN))
    return {"gripper body": base, "gripper rail": rail, "gripper fingers": Compound(children=fingers), "finger pads": Compound(children=tips)}


def suction(z=-TOOL_H, k=1.0):
    base = rounded(66 * k, 80 * k, z - 30 * k, 30 * k, 10 * k)
    for s in range(5):
        base = base - Pos(0, (s - 2) * 10 * k, z - 15 * k) * (Box(90 * k, 3.6 * k, 16 * k) - Box(60 * k, 5 * k, 18 * k))
    pump = Pos(0, 22 * k, z - 30 * k) * Cylinder(14 * k, 26 * k, align=DOWN)
    rod = Pos(0, 0, z - 30 * k) * Cylinder(8 * k, 40 * k, align=DOWN)
    cup = Pos(0, 0, z - 70 * k) * Cylinder(9 * k, 6 * k, align=DOWN)
    for i, r in enumerate((13, 15, 17)):
        cup = cup + Pos(0, 0, z - (75 + 6.5 * i) * k) * Cone(r * k, 9 * k, 7 * k, align=DOWN)
    return {"suction body": base, "suction pump": pump, "suction rod": rod, "suction cup": cup}


def screwdriver(z=-TOOL_H, k=1.0):
    neck = Pos(0, 0, z) * Cylinder(29 * k, 12 * k, align=DOWN)
    motor = Pos(0, 0, z - 12 * k) * Cylinder(23 * k, 62 * k, align=DOWN)
    for a in range(0, 360, 20):
        motor = motor - Rot(0, 0, a) * Pos(23.6 * k, 0, z - 20 * k) * Cylinder(1.6 * k, 40 * k, align=DOWN)
    gear = Pos(0, 0, z - 74 * k) * Cylinder(19 * k, 22 * k, align=DOWN)
    gear = chamfer(gear.faces().sort_by(Axis.Z)[0].edges(), 5 * k)
    chuck = Pos(0, 0, z - 96 * k) * Cylinder(9.5 * k, 20 * k, align=DOWN)
    bit = Pos(0, 0, z - 116 * k) * Cylinder(3.2 * k, 30 * k, align=DOWN)
    tip = Pos(0, 0, z - 146 * k) * Cone(1.0 * k, 3.2 * k, 6 * k, align=DOWN)
    return {"driver mount": neck, "driver motor": motor, "driver gearbox": gear, "driver chuck": chuck, "driver bit": bit + tip}


def fork(size=L):
    y = WIDTH / 2
    back = Pos(size.half + STRIP + 14, 0, -13.5) * Box(16, WIDTH + 22, 24)
    prongs = []
    for s in (1, -1):
        prongs.append(Pos((STRIP + 22) / 2 - 2, s * (y + 1.0), -13.5) * Box(2 * size.half + STRIP - 2, 10.4, 4.5))
        prongs.append(Pos((STRIP + 22) / 2 - 2, s * (y + 7.5), -13.5) * Box(2 * size.half + STRIP - 2, 7, 14))
    f = back + prongs[0] + prongs[1] + prongs[2] + prongs[3]
    return f


TOOLS = {"gripper": gripper, "suction": suction, "screwdriver": screwdriver}
