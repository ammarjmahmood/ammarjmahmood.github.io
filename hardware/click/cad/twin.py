from math import sqrt

from build123d import Axis, Box, Cone, Cylinder, Plane, Polyline, Pos, Rot, chamfer, extrude, fillet, make_face

from eyes import two_cameras
from lock import DOWN, L, PAD_DEPTH, PIN_GAP, UP, WIDTH, board_xy, bolt_circle, footprint_block, pocket

D = 52.0
PIN_Y = 31.0
TOP = 58.0
SWAP_AXIS = (1 / sqrt(2), 0.0, -1 / sqrt(2))
FACE_A = Pos(0, 0, -D) * Rot(0, 0, 90)
FACE_B = Pos(D, 0, 0) * Rot(0, -90, 0) * Rot(0, 0, -90)
TILT = Rot(0, 135, 0)


def prism(points, half_y):
    return extrude(Plane.XZ * make_face(Polyline(*points, points[0])), amount=half_y, both=True)


def face_block(size):
    b = footprint_block(size, 0, 24)
    b = b - pocket(size, -0.1, 21.1)
    for by, w, h in ((71.0, 18.5, 11.5), (13.75, 13.6, 9.0)):
        x, y = board_xy(size, by, 36)
        b = b - Pos(x + 3, y, PIN_GAP - PAD_DEPTH + 1.2) * Box(12, w, h, align=UP)
    for s in (1, -1):
        b = b - Pos(-size.half + 9, s * (WIDTH / 2 - 10), -0.1) * Cylinder(3.0, 14, align=UP)
    return b - bolt_circle(64, 4, 5.0, -0.1, 14)


def turret(size=L):
    core = prism([(-44.5, -42.8), (-46, -D + 2), (46, -D + 2), (D - 2, -46), (D - 2, 46), (42.8, 44.5)], 45)
    t = core + FACE_A * face_block(size) + FACE_B * face_block(size)
    for s in (1, -1):
        t = t - Pos(0, s * 32, 0) * prism([(-13, -22), (22, -22), (22, 13)], 16)
    t = t - TILT * Pos(0, 0, -1) * Cylinder(20.0, 26, align=UP)
    for s in (1, -1):
        t = t - TILT * Pos(0, PIN_Y * s, -1) * Cylinder(5.0, 12, align=UP)
    return t


def housing():
    h = prism([(-44.5, -42.8 + 2.4), (42.8 - 2.4, 44.5), (35, TOP), (-35, TOP), (-46, 46)], 45)
    h = h & (TILT * Pos(0, 0, 10) * Cone(130.0, 26.5, 103.5, align=DOWN))
    top = [e for e in h.edges() if abs(e.center().Y) > 44 and e.center().Z > 20]
    try:
        h = fillet(top, 7)
    except Exception:
        pass
    for s in (1, -1):
        room = Pos(0, s * 38, 0) * prism([(-37, -14), (13, 38), (13, 50), (-37, 50)], 14)
        h = h - (room - TILT * Pos(0, PIN_Y * s, 2) * Cylinder(9.0, 90, align=DOWN))
    h = h - TILT * Pos(0, 0, 1) * Cylinder(20.0, 16, align=DOWN)
    h = h - TILT * Pos(0, 0, -10) * Cylinder(13.0, 52, align=DOWN)
    h = h - TILT * Pos(0, PIN_Y, 1) * Cylinder(5.2, 46, align=DOWN)
    return h


def bearing():
    ring = Cylinder(19.8, 22) - Cylinder(13.0, 24)
    return TILT * (ring - (Pos(0, 0, 0) * (Cylinder(17.4, 1.2) - Cylinder(15.4, 1.4))))


def swap_motor():
    return TILT * (Pos(0, 0, -12) * Cylinder(12.5, 48, align=DOWN) + Pos(0, 0, -12) * Cylinder(4.0, 22, align=UP))


def index_pin(out=0.0):
    pin = Pos(0, PIN_Y, 9 - out) * Cylinder(4.9, 40, align=DOWN)
    pin = chamfer(pin.faces().sort_by(Axis.Z)[-1].edges(), 1.4)
    return TILT * pin


def swap_plate(size=L):
    p = Pos(0, 0, TOP) * Cylinder(35, 8, align=UP) + Pos(0, 0, TOP + 8) * Cylinder(size.spigot_d / 2 - 0.03, 2.5, align=UP)
    p = p - bolt_circle(50, 4, 6.6, TOP - 1, 20) - bolt_circle(50, 4, 11.5, TOP - 1, 5.4)
    return p


def twin_parts():
    return {"robot plate": swap_plate(), "housing": housing(), "swap motor": swap_motor(), "bearing": bearing(), "index pin": index_pin(), "turret": turret(), **two_cameras("TWIN")}
