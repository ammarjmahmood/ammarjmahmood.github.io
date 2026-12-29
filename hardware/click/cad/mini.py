from math import cos, radians, sin

from build123d import (Axis, Box, Compound, Cylinder, Plane, Pos, Rot, Sphere, chamfer, fillet, make_face, Polyline, extrude, GeomType, Cone)

from eyes import small_camera
from lock import DOWN, UP

R = 23.0
HUB_R = 13.0
LUG_R = 17.0
HORN = 4.95
TURN = 40.0
PIN_R = 8.5
ROBOT_H = 12.0
CUP_H = 21.0
LUGS = (20.0, 14.0, 14.0)


def wedge(r, half_angle, z0, h, start=0.0):
    n = 14
    pts = [(0, 0)] + [(r * cos(radians(start - half_angle + 2 * half_angle * i / n)), r * sin(radians(start - half_angle + 2 * half_angle * i / n))) for i in range(n + 1)] + [(0, 0)]
    return extrude(Pos(0, 0, z0) * make_face(Polyline(*pts)), amount=h)


def horn_holes(d, z0, h):
    return Compound(children=[Pos(a * HORN, b * HORN, z0) * Cylinder(d / 2, h, align=UP) for a in (1, -1) for b in (1, -1)])


def robot_half():
    p = Cylinder(R, ROBOT_H, align=UP)
    p = fillet(p.faces().sort_by(Axis.Z)[-1].edges(), 2.5)
    p = p + Pos(0, 0, -11.6) * Cylinder(HUB_R, 12.6, align=UP)
    for i in range(3):
        p = p + (wedge(LUG_R, LUGS[i], -9, 4, 120 * i) - Pos(0, 0, -10) * Cylinder(HUB_R - 2, 6, align=UP))
    p = p - Pos(0, 0, -12) * Cylinder(HUB_R - 1.6, 16.5, align=UP)
    p = p - horn_holes(3.3, -1, 20) - horn_holes(6.2, -1, 9.5) - Pos(0, 0, 0) * Cylinder(3.0, 20, align=UP)
    p = p - Pos(-R, 0, 1.0) * Box(30, 8, 5, align=UP)
    for i in range(24):
        p = p - Rot(0, 0, 15 * i) * Pos(R + 0.5, 0, 1.4) * Cylinder(1.1, 7.0, align=UP)
    return p


def tool_half():
    p = Pos(0, 0, -CUP_H) * Cylinder(R, CUP_H, align=UP)
    p = fillet(p.faces().sort_by(Axis.Z)[0].edges(), 2.0)
    p = p - Pos(0, 0, -12.2) * Cylinder(HUB_R + 0.25, 13, align=UP)
    p = p - Pos(0, 0, -9.4) * Cylinder(LUG_R + 0.35, 4.6, align=UP)
    for i in range(3):
        p = p - (wedge(LUG_R + 0.35, LUGS[i] + 2, -6, 7, 120 * i - TURN))
    p = p - Pos(0, 0, -17.5) * Cylinder(HUB_R - 0.6, 8, align=UP)
    p = p - horn_holes(2.6, -23, 12)
    p = p - Pos(R, 0, -17.3) * Box(26, 8, 3.2, align=UP)
    for a in (60, 240):
        p = p - Rot(0, 0, a) * Pos(20, 0, 0.9) * Sphere(1.8)
    for i in range(24):
        p = p - Rot(0, 0, 15 * i) * Pos(R + 0.5, 0, -12.5) * Cylinder(1.1, 10.5, align=UP)
    return p


def detents():
    return Compound(children=[Rot(0, 0, a) * Pos(20, 0, 0.9) * Sphere(1.7) for a in (60, 240)])


def robot_pcb():
    return Pos(0, 0, -8.0) * Cylinder(11.2, 1.6, align=UP) - Pos(0, 0, -9) * Cylinder(1.6, 4, align=UP)


def tool_pcb():
    return Pos(0, 0, -13.8) * Cylinder(12.2, 1.6, align=UP) - Pos(0, 0, -15) * Cylinder(1.6, 4, align=UP)


def pins():
    out = []
    for i in range(6):
        a = radians(60 * i + 30)
        x, y = PIN_R * cos(a), PIN_R * sin(a)
        out += [Pos(x, y, -11.2) * Cylinder(0.9, 3.2, align=UP), Pos(x, y, -12.2) * Cylinder(0.52, 1.2, align=UP)]
    return Compound(children=out)


def pads():
    return Compound(children=[Pos(PIN_R * cos(radians(60 * i + 30)), PIN_R * sin(radians(60 * i + 30)), -12.2) * Cylinder(1.7, 0.06, align=UP) for i in range(6)])


def mini_parts():
    return {"robot half": robot_half(), "detent balls": detents(), "robot board": robot_pcb(), "spring pins": pins(),
            "tool half": tool_half(), "tool board": tool_pcb(), "gold pads": pads(), **small_camera()}
