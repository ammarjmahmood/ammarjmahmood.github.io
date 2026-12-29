from dataclasses import dataclass
from math import cos, radians, sin

from build123d import (Align, Axis, Box, Circle, Compound, Cylinder, GeomType, Helix, Plane, Polyline, Pos,
                       RectangleRounded, Rot, Sphere, chamfer, extrude, fillet, make_face, revolve, sweep)

from eyes import two_cameras

DOWN = (Align.CENTER, Align.CENTER, Align.MAX)
UP = (Align.CENTER, Align.CENTER, Align.MIN)

BOARD = (84.0, 36.0, 1.6)
BOARD_HOLES = [(3.2, 32.8), (62.6, 32.8), (81.1, 3.1), (25.2, 3.2)]
PIN_ORIGIN = (31.5, 6.0)
PIN_PITCH = (4.5, 5.0)
PIN_GAP = 5.28
PAD_DEPTH = 1.0
STRIP = 42.0
WIDTH = 92.0


@dataclass(frozen=True)
class Size:
    name: str
    arm: str
    half: float
    nose_r: float
    ball_d: float
    balls: int
    body_h: float
    base_h: float
    tower_r: float
    ring_wall: float
    plate_h: float
    bolt_pcd: float
    bolt_d: float
    bolt_n: int
    spigot_d: float

    @property
    def protrude(self):
        return round(self.ball_d * 0.32, 2)

    @property
    def bore_r(self):
        return self.nose_r - (self.ball_d - self.protrude)

    @property
    def neck_r(self):
        return self.bore_r - self.protrude - 0.35

    @property
    def ball_r(self):
        return self.nose_r + self.protrude - self.ball_d / 2


L = Size("L", "cobots with the ISO 50 mm flange", 45.0, 18.0, 8.0, 6, 62.0, 27.0, 35.0, 8.0, 8.0, 50.0, 6.6, 4, 31.5)
M = Size("M", "reBot Arm B601", 34.0, 15.0, 6.0, 6, 62.0, 27.0, 28.0, 6.5, 6.0, 27.0, 3.3, 6, 13.9)

BALL_Z = -9.0
NOSE_LEN = 15.0
STROKE = 7.0
TOOL_H = 26.0


def board_xy(size, bx, by):
    return size.half + 3.0 + by, bx - BOARD[0] / 2


def pin_xy(size):
    out = []
    for i in range(16):
        bx = PIN_ORIGIN[0] + (i % 8) * PIN_PITCH[0]
        by = PIN_ORIGIN[1] + (i // 8) * PIN_PITCH[1]
        out.append(board_xy(size, bx, by))
    return out


def footprint_block(size, z0, h, r=9.0):
    length = 2 * size.half + STRIP
    sk = Pos((STRIP) / 2, 0, z0) * RectangleRounded(length, WIDTH, r)
    return extrude(sk, amount=h)


def pocket(size, z0, h, grow=0.6):
    cx = size.half + 3.0 + BOARD[1] / 2
    return Pos(cx, 0, z0) * Box(BOARD[1] + 2 * grow, BOARD[0] + 2 * grow, h, align=UP)


def window(size, z0, h, margin=2.6):
    xs = [p[0] for p in pin_xy(size)]
    ys = [p[1] for p in pin_xy(size)]
    return Pos((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, z0) * Box(max(xs) - min(xs) + 2 * margin, max(ys) - min(ys) + 2 * margin, h, align=UP)


def bolt_circle(pcd, n, d, z0, h, start=45.0):
    parts = [Pos(pcd / 2 * cos(radians(start + 360 / n * i)), pcd / 2 * sin(radians(start + 360 / n * i)), z0) * Cylinder(d / 2, h, align=UP) for i in range(n)]
    return Compound(children=parts)


def cut_all(part, tools):
    for t in tools:
        part = part - t
    return part


def soften(part, axis_faces, r):
    try:
        return fillet(axis_faces, r)
    except Exception:
        return part


def ball_angles(size):
    return [360 / size.balls * (i + 0.5) for i in range(size.balls)]


def lightening(size, z0, h, keep_r, y_wall):
    x0, x1 = -size.half + 5, size.half - 3
    room = Pos((x0 + x1) / 2, 0, z0) * extrude(RectangleRounded(x1 - x0, WIDTH - 2 * y_wall, 5), amount=h)
    room = room - Pos(0, 0, z0 - 1) * Cylinder(keep_r, h + 2, align=UP)
    for s in (1, -1):
        room = room - Pos(-size.half + 9, s * (WIDTH / 2 - 10), z0 - 1) * Cylinder(7.0, h + 2, align=UP)
    return room


def body(size):
    b = footprint_block(size, 0, size.base_h)
    top_edges = b.faces().sort_by(Axis.Z)[-1].edges()
    b = fillet(top_edges, 5.0)
    tower = Pos(0, 0, size.base_h - 6) * Cylinder(size.tower_r, size.body_h - size.base_h + 6, align=UP)
    b = b + tower
    ring = [e for e in b.edges().filter_by(GeomType.CIRCLE) if abs(e.center().Z - size.base_h) < 0.2 and abs(e.radius - size.tower_r) < 0.2]
    if ring:
        try:
            b = fillet(ring, 5.0)
        except Exception:
            pass
    for a in range(45, 360, 90):
        scoop = Rot(0, 0, a) * Pos(size.tower_r + 3.5, 0, size.base_h + 5) * Cylinder(size.tower_r * 0.42, size.body_h - size.base_h - 11, align=UP)
        b = b - scoop
    b = b - lightening(size, 5, 30, size.tower_r + 5, 6)
    b = b + Pos(0, 0, -NOSE_LEN) * Cylinder(size.nose_r, NOSE_LEN + 2, align=UP)
    tip = [e for e in b.edges().filter_by(GeomType.CIRCLE) if abs(e.center().Z + NOSE_LEN) < 0.01 and abs(e.radius - size.nose_r) < 0.01]
    b = chamfer(tip, 1.8)
    b = b - Pos(0, 0, -NOSE_LEN - 1) * Cylinder(size.bore_r, NOSE_LEN + 6, align=UP)
    b = b - Pos(0, 0, 3) * Cylinder(size.bore_r + 2.4, size.body_h, align=UP)
    b = b - Pos(20, 0, size.body_h - 3) * Box(40, 6, 4, align=UP)
    for a in ball_angles(size):
        b = b - Rot(0, 0, a) * Pos(size.bore_r - 1, 0, BALL_Z) * Rot(0, 90, 0) * Cylinder(size.ball_d / 2 + 0.08, size.nose_r - size.bore_r + 0.4, align=UP)
        b = b - Rot(0, 0, a) * Pos(size.ball_r, 0, BALL_Z) * Sphere(size.ball_d / 2 + 0.04)
    b = b - pocket(size, -0.1, 23.1)
    for by, w, h in ((71.0, 18.5, 11.5), (13.75, 13.6, 9.0)):
        x, y = board_xy(size, by, 36)
        b = b - Pos(x + 3, y, PIN_GAP - PAD_DEPTH + 1.2) * Box(12, w, h, align=UP)
    x, y = board_xy(size, 0, 10.0)
    b = b - Pos(x, y - 3, PIN_GAP - PAD_DEPTH + 9.6) * Box(11, 14, 5.4, align=UP)
    for s in (1, -1):
        b = b - Pos(-size.half + 9, s * (WIDTH / 2 - 10), -0.1) * Cylinder(3.0, 14, align=UP)
    b = b - bolt_circle(2 * size.tower_r - 14, 4, 4.4, size.body_h - 12, 20, 0)
    b = b - bolt_circle(2 * size.tower_r - 14, 4, 8.2, -1, size.body_h - 7, 0)
    return b


def robot_plate(size):
    p = Pos(0, 0, size.body_h) * Cylinder(size.tower_r, size.plate_h, align=UP)
    p = chamfer(p.faces().sort_by(Axis.Z)[-1].edges(), 1.0)
    p = p + Pos(0, 0, size.body_h + size.plate_h) * Cylinder(size.spigot_d / 2 - 0.03, 2.5, align=UP)
    start = 45.0 if size.bolt_n == 4 else 0.0
    p = p - bolt_circle(size.bolt_pcd, size.bolt_n, size.bolt_d, size.body_h - 1, 30, start)
    p = p - bolt_circle(size.bolt_pcd, size.bolt_n, size.bolt_d * 1.75, size.body_h - 1, 1 + size.plate_h * 0.55, start)
    p = p - bolt_circle(2 * size.tower_r - 14, 4, 3.3, size.body_h - 1, 30, 0)
    return p


def motor_mount(size):
    m = Pos(0, 0, 37) * Cylinder(size.bore_r + 2.32, size.body_h - 37, align=UP)
    for s in (1, -1):
        m = m + Pos(0, s * 8.3, 14.6) * Box(4.4, 2.0, 23, align=UP)
    m = m - Pos(0, 0, 36.9) * Box(12.2, 10.2, 30, align=UP)
    return m - Pos(12, 0, size.body_h - 3) * Box(24, 6, 4, align=UP)


def plunger(size, shift=0.0):
    r, n = size.bore_r - 0.06, size.neck_r
    pts = [(2.4, -12.8), (r - 0.9, -12.8), (r, -12.0), (r, -11.5), (r - 0.28, -6.2), (n, -4.4), (n, 17.5), (size.bore_r + 2.2, 17.5), (size.bore_r + 2.2, 20.5), (2.4, 20.5), (2.4, -12.8)]
    face = make_face(Plane.XZ * Polyline(*pts))
    p = revolve(face, Axis.Z)
    for s in (1, -1):
        p = p - Pos(0, s * 9.2, 13.4) * Box(5, 4, 10, align=UP)
    return Pos(0, 0, shift) * p


def spring(size, bottom=3.2, top=17.3, wire=2.0, turns=4.0):
    r = size.bore_r + 1.2
    h = top - bottom - wire
    path = Helix(h / turns, h, r)
    start = path @ 0
    profile = Plane(origin=start, z_dir=path % 0) * Circle(wire / 2)
    return Pos(0, 0, bottom + wire / 2) * sweep(profile, path=path)


def balls(size, locked=True):
    r = size.ball_r if locked else size.ball_r - size.protrude
    return Compound(children=[Rot(0, 0, a) * Pos(r, 0, BALL_Z) * Sphere(size.ball_d / 2) for a in ball_angles(size)])


def nut(size, shift=0.0):
    n = Pos(0, 0, 21.0 + shift) * Cylinder(8.0, 7.0, align=UP) - Pos(0, 0, 20 + shift) * Cylinder(2.05, 10, align=UP)
    return n - Pos(0, 9.2, 20 + shift) * Box(5, 4, 10, align=UP) - Pos(0, -9.2, 20 + shift) * Box(5, 4, 10, align=UP)


def gearmotor():
    can = Pos(0, 0, 46.2) * Cylinder(6.0, 15.0, align=UP) & Pos(0, 0, 46.2) * Box(12, 10, 15, align=UP)
    gear = Pos(0, 0, 37.0) * Box(12, 10, 9.0, align=UP)
    screw = Pos(0, 0, 12.0) * Cylinder(2.0, 25.0, align=UP)
    return {"gearmotor": can + gear, "lead screw": screw}


def dowels(size):
    out = []
    for s in (1, -1):
        d = Pos(-size.half + 9, s * (WIDTH / 2 - 10), -10) * Cylinder(3.0, 22, align=UP)
        d = chamfer(d.faces().sort_by(Axis.Z)[0].edges(), 1.6)
        out.append(d)
    return Compound(children=out)


def pin_guard(size):
    g = Pos(size.half + 3 + BOARD[1] / 2, 0, 0) * Box(BOARD[1], BOARD[0], 2.2, align=UP)
    return g - window(size, -1, 5)


def spring_pins(size, press=0.72):
    out = []
    base = PIN_GAP - PAD_DEPTH
    for i, (x, y) in enumerate(pin_xy(size)):
        short = 0.6 if i in (0, 15) else 0.0
        tip = -PAD_DEPTH - press + short + 0.72
        barrel = Pos(x, y, base - 3.4) * Cylinder(0.9, 3.4, align=UP)
        head = Pos(x, y, min(tip, base - 3.4 - 0.4)) * Cylinder(0.52, base - 3.4 - min(tip, base - 3.8), align=UP)
        tail = Pos(x, y, base) * Cylinder(0.4, 2.8, align=UP)
        out += [barrel, head, tail]
    return Compound(children=out)


def lock_ring(size):
    ri, ro = size.nose_r + 0.15, size.nose_r + size.ring_wall
    g = size.nose_r + size.protrude + 0.25
    z0, z1 = -1.0, -16.0
    pts = [(ri + 1.4, z0), (ro, z0), (ro, z1), (ri, z1), (ri, BALL_Z - 1.6 - (g - ri)), (g, BALL_Z - 1.6), (g, BALL_Z + 0.9),
           (ri, BALL_Z + 0.9 + (g - ri)), (ri, z0 - 1.4), (ri + 1.4, z0)]
    ring = revolve(make_face(Plane.XZ * Polyline(*pts)), Axis.Z)
    return ring - bolt_circle(2 * (size.nose_r + size.ring_wall / 2 + 0.6), 6, 3.3, -20, 25, 0)


def tool_plate(size):
    t = footprint_block(size, -TOOL_H, TOOL_H)
    t = chamfer(t.faces().sort_by(Axis.Z)[0].edges(), 1.5)
    t = t - Pos(0, 0, -16.0) * Cylinder(size.nose_r + size.ring_wall + 0.02, 20, align=UP)
    t = t - Pos(0, 0, -22.0) * Cylinder(size.nose_r - 1.0, 20, align=UP)
    t = t - lightening(size, -TOOL_H - 1, TOOL_H - 5, size.nose_r + size.ring_wall + 5, 9)
    t = t - pocket(size, -TOOL_H - 0.1, TOOL_H - PAD_DEPTH + 0.1)
    t = t - window(size, -3, 6)
    x, y = board_xy(size, 62.25, 36)
    t = t - Pos(x + 3, y, -PAD_DEPTH - 1.6 - 7.6) * Box(12, 25, 7.8, align=UP)
    for s in (1, -1):
        t = t - Pos(-size.half + 9, s * (WIDTH / 2 - 10), -11) * Cylinder(3.02, 12, align=UP)
        t = t - Pos(STRIP / 2, s * (WIDTH / 2), -13.5) * Box(400, 9.0, 5.0)
    t = t - bolt_circle(2 * (size.nose_r + size.ring_wall / 2 + 0.6), 6, 3.3, -30, 25, 0)
    t = t - bolt_circle(50 if size.name == "L" else 40, 4, 5.0 if size.name == "L" else 3.3, -30, 12)
    return t


def dock_parts(size, unlocked=False):
    shift = -STROKE if unlocked else 0.0
    motor = gearmotor()
    return {
        "robot plate": robot_plate(size), "body": body(size), "plunger": plunger(size, shift), "spring": spring(size, top=17.3 + shift),
        "balls": balls(size, not unlocked), "nut": nut(size, shift), "motor mount": motor_mount(size), "gearmotor": motor["gearmotor"], "lead screw": motor["lead screw"],
        "dowel pins": dowels(size), "pin guard": pin_guard(size), "spring pins": spring_pins(size),
        "lock ring": lock_ring(size), "tool plate": tool_plate(size),
        **two_cameras(size.name),
    }
