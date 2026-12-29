from math import atan2, cos, degrees, radians, sin

from build123d import Align, Axis, Box, Compound, Cylinder, Plane, Polyline, Pos, Rot, extrude, fillet, make_face

UP = (Align.CENTER, Align.CENTER, Align.MIN)
DOWN = (Align.CENTER, Align.CENTER, Align.MAX)
NAMES = ("camera bracket", "depth camera", "depth eyes", "mono camera", "mono lens", "mono eye")
MOUNT = {
    "L": {"lens": (-84.0, -22.0), "tip": -126.0, "face": -45.0, "span": (5.0, 24.0)},
    "M": {"lens": (-69.0, -18.0), "tip": -98.0, "face": -34.0, "span": (5.0, 24.0)},
    "TWIN": {"lens": (-112.0, -56.0), "tip": -178.0, "face": -45.5, "span": (16.0, 40.0)},
}


def tilt_of(m):
    return degrees(atan2(-m["lens"][0], m["lens"][1] - m["tip"]))


def frame(m):
    return Pos(m["lens"][0], 0, m["lens"][1]) * Rot(0, -tilt_of(m), 0)


def two_cameras(key):
    m = MOUNT[key]
    at = frame(m)
    depth = Pos(0, 23, 0) * Box(42, 42, 23, align=UP)
    depth = fillet(depth.edges().filter_by(Axis.Z), 5)
    depth = fillet(depth.faces().sort_by(Axis.Z)[0].edges(), 1.5)
    spots = [(0, 14, 4.6), (0, 32, 4.6), (12, 23, 2.6)]
    eyes = Compound(children=[Pos(x, y, 0.2) * Cylinder(r, 1.0, align=DOWN) for x, y, r in spots])
    mono = fillet((Pos(0, -22, 8) * Box(29, 29, 15, align=UP)).edges().filter_by(Axis.Z), 2)
    lens = Pos(0, -22, 8) * Cylinder(13, 14, align=DOWN) - Pos(0, -22, -5) * Cylinder(9.5, 4, align=UP)
    eye = Pos(0, -22, -2) * Cylinder(9.4, 0.8, align=UP)
    a = radians(tilt_of(m))
    plate = fillet((Pos(0, 1, 23) * Box(44, 90, 4, align=UP)).edges().filter_by(Axis.Z), 5)
    plate = plate - Pos(0, 23, 20) * Cylinder(8, 10, align=UP) - Pos(0, -22, 20) * Cylinder(8, 10, align=UP)

    def world(x, z):
        return m["lens"][0] + x * cos(a) - z * sin(a), m["lens"][1] + x * sin(a) + z * cos(a)

    z0, z1 = m["span"]
    p1, p2, p3 = world(22, 23.5), world(22, 26.8), world(-16, 26.8)
    ribs = []
    outline = [(m["face"], z0), p1, world(-16, 23.5), p3, p2, (m["face"], z1), (m["face"], z0)]
    for y in (-38, 38):
        ribs.append(Pos(0, y + 3, 0) * extrude(Plane.XZ * make_face(Polyline(*outline)), amount=6))
    pad = Pos(m["face"] - 2, 0, (z0 + z1) / 2) * Box(4, 82, z1 - z0)
    bracket = at * plate + ribs[0] + ribs[1] + pad
    return {"camera bracket": bracket, "depth camera": at * depth, "depth eyes": at * eyes, "mono camera": at * mono, "mono lens": at * lens, "mono eye": at * eye}


def small_camera():
    flip = Rot(0, 0, 180)
    a = degrees(atan2(46, 88))
    at = Pos(-46, 0, 8) * Rot(0, -a, 0)
    box = fillet((at * Box(25, 25, 6, align=UP)).edges(), 1.0)
    lens = at * (Cylinder(6.5, 7, align=DOWN) - Pos(0, 0, -7) * Cylinder(4.8, 2.4, align=UP))
    eye = at * Pos(0, 0, -5.4) * Cylinder(4.7, 0.5, align=UP)
    arm = Pos(-29, 0, 9.4) * Box(15, 12, 5)
    arm = arm + at * Pos(3, 0, 6) * Box(19, 18, 2.6, align=UP) - Cylinder(22.6, 40)
    return {"camera bracket": flip * arm, "mono camera": flip * box, "mono lens": flip * lens, "mono eye": flip * eye}
