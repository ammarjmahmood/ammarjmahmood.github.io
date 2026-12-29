import json
import math
import random
import subprocess
import sys
from pathlib import Path

sys.path.append("/usr/lib/python3/dist-packages")
import numpy as np
import pcbnew

from circuit import BOARDS
from router import GRID, Router

HERE = Path(__file__).parent
W, H = 84.0, 36.0
HOLES = [(3.2, 32.8), (62.6, 32.8), (81.1, 3.1), (25.2, 3.2)]
PINS_AT = (31.5, 6.0)
INWARD = {("U1", "9"), ("U1", "16"), ("U3", "1"), ("U3", "7")}

FIXED = {
    "robot_board": {"P1": (*PINS_AT, 0), "J3": (3.5, 2.4, 90), "J2": (3.5, 17.64, 90), "J4": (10.0, 26.2, 0),
                    "J1": (79.4, 26.3, 180), "U2": (69.05, 3.4, 0), "U1": (45.4, 20.4, 90), "F1": (74.4, 18.6, 180),
                    "C2": (43.6, 27.4, 270), "D1": (74.4, 14.4, 180)},
    "tool_board": {"P1": (*PINS_AT, 0), "J1": (53.5, 26.2, 0)},
}
START = {
    "robot_board": {"C1": (57.5, 21.5, 0), "U3": (27.5, 27.0, 180), "U4": (66.0, 14.5, 0), "D2": (65.0, 20.0, 0)},
    "tool_board": {"C1": (42.75, 21.0, 0), "D1": (52.0, 20.0, 0), "U1": (64.5, 21.0, 0), "C2": (32.0, 21.0, 0), "D2": (56.0, 20.0, 0)},
}
PAIRS = {
    "robot_board": [("C6", "U3", 3), ("C7", "U4", 3), ("C5", "U2", 1), ("D2", "P1", .4), ("R7", "U1", 1), ("C3", "U1", 2), ("R5", "U1", 2),
                    ("R2", "R1", 2), ("R4", "R3", 2), ("R1", "U1", 1), ("R3", "U1", 1), ("R6", "C4", 1), ("R13", "U3", 2), ("D3", "R16", 1),
                    ("JP2", "U1", 1), ("R12", "JP1", 1), ("C8", "J4", .5), ("D2", "J1", .4)],
    "tool_board": [("D1", "P1", .5), ("C2", "P1", .5), ("D2", "J1", 1), ("R1", "D3", 1), ("U1", "P1", .5)],
}
WIDTHS = {"MOTOR_A": 0.6, "MOTOR_B": 0.6, "+5V": 0.5, "+3V3": 0.4}
TALL = {"C1"}


def mm(v):
    return pcbnew.ToMM(v)


def vec(x, y):
    return pcbnew.VECTOR2I(pcbnew.FromMM(float(x)), pcbnew.FromMM(float(y)))


def courtyard(fp):
    layer = pcbnew.B_CrtYd if fp.IsFlipped() else pcbnew.F_CrtYd
    b = [g.GetBoundingBox() for g in fp.GraphicalItems() if g.GetLayer() == layer]
    return tuple(mm(v) for v in (min(i.GetLeft() for i in b), min(i.GetTop() for i in b), max(i.GetRight() for i in b), max(i.GetBottom() for i in b)))


def put(fp, x, y, rot):
    fp.SetOrientationDegrees(rot)
    fp.SetPosition(vec(x, y))


def load(board, name):
    fps = {}
    for ref, (_, footprint, value, pins) in BOARDS[name].items():
        lib, fname = footprint.split(":")
        path = str(HERE / "click.pretty") if lib == "click" else f"/usr/share/kicad/footprints/{lib}.pretty"
        fp = pcbnew.FootprintLoad(path, fname)
        fp.SetFPID(pcbnew.LIB_ID(lib, fname))
        fp.SetReference(ref)
        fp.SetValue(value)
        board.Add(fp)
        if name == "tool_board" and ref != "P1":
            fp.Flip(fp.GetPosition(), False)
        for pad in fp.Pads():
            net = pins.get(int(pad.GetNumber())) if pad.GetNumber().isdigit() else None
            if net:
                pad.SetNet(board.FindNet(net))
        fps[ref] = fp
    return fps


def anneal(name, fps, seed=3, steps=90000):
    rng = random.Random(seed)
    geo = {}
    for ref, fp in fps.items():
        geo[ref] = {}
        for rot in (0, 90, 180, 270):
            put(fp, 0, 0, rot)
            pads = [(p.GetNetname(), mm(p.GetPosition().x), mm(p.GetPosition().y)) for p in fp.Pads() if p.GetNetname()]
            geo[ref][rot] = (courtyard(fp), pads)
    pos = dict(FIXED[name])
    move = [r for r in fps if r not in pos]
    for r in move:
        pos[r] = START[name].get(r, (rng.uniform(28, 64), rng.uniform(16, 33), rng.choice((0, 90))))
    keep = [(x - 3.6, y - 3.6, x + 3.6, y + 3.6) for x, y in HOLES]
    if name == "robot_board":
        keep += [(36.5, 13.4, 50.5, 16.4), (45.4, 24.4, 50.5, 26.6)]

    def box(r):
        x, y, rot = pos[r]
        b = geo[r][rot][0]
        return b[0] + x, b[1] + y, b[2] + x, b[3] + y

    def overlap(a, b):
        return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))

    boxes = {r: box(r) for r in fps}
    weight = {"GND": 0, "+24V": 0.12, "VTOOL": 0.3, "CANH": 1.0, "CANL": 1.0}
    members = {}
    for r in fps:
        for n, _, _ in geo[r][0][1]:
            members.setdefault(n, set()).add(r)

    def local(r):
        b = boxes[r]
        c = 60 * (max(0, 0.6 - b[0]) + max(0, 0.6 - b[1]) + max(0, b[2] - W + 0.6) + max(0, b[3] - H + 0.6))
        for k in keep:
            c += 25 * overlap(b, k)
        if r in TALL and name == "robot_board":
            c += 25 * overlap(b, (0, 0, 23, 20))
        grown = (b[0] - .15, b[1] - .15, b[2] + .15, b[3] + .15)
        for o, bo in boxes.items():
            if o != r:
                c += 25 * overlap(grown, bo)
        for n in {n for n, _, _ in geo[r][0][1]}:
            w = weight.get(n, 1.0)
            if w:
                xs, ys = [], []
                for m in members[n]:
                    x, y, rot = pos[m]
                    for nn, px, py in geo[m][rot][1]:
                        if nn == n:
                            xs.append(px + x)
                            ys.append(py + y)
                c += w * (max(xs) - min(xs) + max(ys) - min(ys))
        for a, bb, w in PAIRS[name]:
            if r in (a, bb):
                o = boxes[bb if r == a else a]
                gx = max(0, o[0] - b[2], b[0] - o[2])
                gy = max(0, o[1] - b[3], b[1] - o[3])
                c += w * math.hypot(gx, gy)
        return c

    temp = 30.0
    for i in range(steps):
        temp = 30.0 * (0.02 / 30.0) ** (i / steps)
        r = rng.choice(move)
        old, ob = pos[r], boxes[r]
        before = local(r)
        span = max(0.4, 14 * temp / 30)
        rot = old[2] if rng.random() < .75 else rng.choice((0, 90, 180, 270))
        if rng.random() < .08:
            pos[r] = (rng.uniform(2, W - 2), rng.uniform(2, H - 2), rot)
        else:
            pos[r] = (old[0] + rng.gauss(0, span), old[1] + rng.gauss(0, span), rot)
        boxes[r] = box(r)
        delta = local(r) - before
        if delta > 0 and rng.random() > math.exp(-delta / temp):
            pos[r], boxes[r] = old, ob
    clash = [(a, b) for a in fps for b in fps if a < b and overlap(boxes[a], boxes[b]) > 0.01]
    for r in fps:
        x, y, rot = pos[r]
        pos[r] = (round(x, 1), round(y, 1), rot) if r in move else pos[r]
        put(fps[r], *pos[r])
    return clash


def outline(board):
    r = 2.0
    pts = [((r, 0), (W - r, 0)), ((W, r), (W, H - r)), ((W - r, H), (r, H)), ((0, H - r), (0, r))]
    for a, b in pts:
        s = pcbnew.PCB_SHAPE(board, pcbnew.SHAPE_T_SEGMENT)
        s.SetStart(vec(*a)), s.SetEnd(vec(*b)), s.SetLayer(pcbnew.Edge_Cuts), s.SetWidth(pcbnew.FromMM(0.1))
        board.Add(s)
    k = r * math.sqrt(0.5)
    for (sx, sy), (mx, my), (ex, ey) in [((0, r), (r - k, r - k), (r, 0)), ((W - r, 0), (W - r + k, r - k), (W, r)),
                                         ((W, H - r), (W - r + k, H - r + k), (W - r, H)), ((r, H), (r - k, H - r + k), (0, H - r))]:
        s = pcbnew.PCB_SHAPE(board, pcbnew.SHAPE_T_ARC)
        s.SetArcGeometry(vec(sx, sy), vec(mx, my), vec(ex, ey))
        s.SetLayer(pcbnew.Edge_Cuts), s.SetWidth(pcbnew.FromMM(0.1))
        board.Add(s)
    for i, (x, y) in enumerate(HOLES):
        fp = pcbnew.FootprintLoad("/usr/share/kicad/footprints/MountingHole.pretty", "MountingHole_3.2mm_M3")
        fp.SetFPID(pcbnew.LIB_ID("MountingHole", "MountingHole_3.2mm_M3"))
        fp.SetReference(f"H{i + 1}")
        fp.Reference().SetVisible(False)
        fp.SetAttributes(pcbnew.FP_EXCLUDE_FROM_BOM | pcbnew.FP_EXCLUDE_FROM_POS_FILES)
        fp.SetPosition(vec(x, y))
        board.Add(fp)


def zone(board, net, layer, pts, priority, solid=False, clearance=0.25):
    z = pcbnew.ZONE(board)
    z.SetLayer(layer)
    z.SetNet(board.FindNet(net))
    poly = z.Outline()
    poly.NewOutline()
    for x, y in pts:
        poly.Append(pcbnew.FromMM(float(x)), pcbnew.FromMM(float(y)))
    z.SetAssignedPriority(priority)
    z.SetLocalClearance(pcbnew.FromMM(clearance))
    z.SetMinThickness(pcbnew.FromMM(0.25))
    z.SetThermalReliefGap(pcbnew.FromMM(0.3))
    z.SetThermalReliefSpokeWidth(pcbnew.FromMM(0.5))
    z.SetPadConnection(pcbnew.ZONE_CONNECTION_FULL if solid else pcbnew.ZONE_CONNECTION_THERMAL)
    z.SetIslandRemovalMode(pcbnew.ISLAND_REMOVAL_MODE_ALWAYS)
    board.Add(z)


def rect(x1, y1, x2, y2):
    return [(x1, y1), (x2, y1), (x2, y2), (x1, y2)]


def pad_box(fps, picks, grow):
    xs1, ys1, xs2, ys2 = [], [], [], []
    for ref, nums in picks:
        for p in fps[ref].Pads():
            if p.GetNumber() in nums:
                b = p.GetBoundingBox()
                xs1.append(mm(b.GetLeft())), ys1.append(mm(b.GetTop())), xs2.append(mm(b.GetRight())), ys2.append(mm(b.GetBottom()))
    return min(xs1) - grow, min(ys1) - grow, max(xs2) + grow, max(ys2) + grow


COPPER = []


def add_track(board, net, layer, a, b, width):
    COPPER.append(["track", net, int(layer), list(a), list(b), width])


def add_via(board, net, x, y):
    COPPER.append(["via", net, x, y])


def draw_track(board, net, layer, a, b, width):
    t = pcbnew.PCB_TRACK(board)
    t.SetStart(vec(*a)), t.SetEnd(vec(*b)), t.SetWidth(pcbnew.FromMM(width)), t.SetLayer(layer), t.SetNet(board.FindNet(net))
    board.Add(t)


def draw_via(board, net, x, y):
    v = pcbnew.PCB_VIA(board)
    v.SetPosition(vec(x, y)), v.SetWidth(pcbnew.FromMM(0.6)), v.SetDrill(pcbnew.FromMM(0.3)), v.SetNet(board.FindNet(net))
    board.Add(v)


def fanout(board, router, net, x, y, layer, width, count):
    done = 0
    for _ in range(count):
        cost, via = router.cost_maps(net, width, None)
        d = np.hypot(router.xx - x, router.yy - y)
        cand = np.argwhere(np.isfinite(via) & (d < 4.5))
        cand = sorted(cand.tolist(), key=lambda c: d[c[0], c[1]])
        free = np.isfinite(cost[layer]).copy()
        for n, ls, mask, _ in router.pads:
            if n == net and layer in ls:
                free |= mask
        for cy, cx in cand:
            vx, vy = cx * GRID, cy * GRID
            line = router.line_mask([(x, y), (vx, vy)], 0.05)
            if free[line].all():
                router.pads.append((net, (0, 1), router.shape_mask(vx, vy, .69, .69, 0, True), (vx, vy)))
                router.pads.append((net, (layer,), router.line_mask([(x, y), (vx, vy)], width / 2 + .045), (vx, vy)))
                add_via(board, net, vx, vy)
                add_track(board, net, pcbnew.F_Cu if layer == 0 else pcbnew.B_Cu, (x, y), (vx, vy), width)
                done += 1
                break
    return done


def label_parts(board, fps):
    boxes = [courtyard(f) for f in fps.values()]
    boxes += [(x - 3.4, y - 3.4, x + 3.4, y + 3.4) for x, y in HOLES] + [(46.5, 32.2, 60.5, 36)]

    def hit(b):
        if b[0] < .5 or b[1] < .5 or b[2] > W - .5 or b[3] > H - .5:
            return True
        return any(min(b[2], o[2]) > max(b[0], o[0]) and min(b[3], o[3]) > max(b[1], o[1]) for o in boxes)

    for ref, fp in fps.items():
        t = fp.Reference()
        c = courtyard(fp)
        cx, cy = (c[0] + c[2]) / 2, (c[1] + c[3]) / 2
        w, h = 0.78 * len(ref) + .35, 1.25
        spots = [(cx, c[1] - .6, 0), (cx, c[3] + .6, 0), (c[0] - .6, cy, 90), (c[2] + .6, cy, 90),
                 (c[0] + w / 2, c[1] - .6, 0), (c[2] - w / 2, c[3] + .6, 0)]
        for x, y, rot in spots:
            hw, hh = (w / 2, h / 2) if rot == 0 else (h / 2, w / 2)
            b = (x - hw, y - hh, x + hw, y + hh)
            if not hit(b):
                t.SetPosition(vec(x, y))
                t.SetTextAngle(pcbnew.EDA_ANGLE(rot - fp.GetOrientationDegrees() * 0, pcbnew.DEGREES_T))
                boxes.append(b)
                break
        else:
            t.SetVisible(False)


def silk(board, name):
    lay = pcbnew.F_SilkS
    lines = [("CLICK", 1.4, 53.5, 33.4), ("robot board r0.1" if name == "robot_board" else "tool board r0.1", 0.8, 53.5, 35.2)]
    for text, size, x, y in lines:
        t = pcbnew.PCB_TEXT(board)
        t.SetText(text), t.SetPosition(vec(x, y)), t.SetLayer(lay)
        t.SetTextSize(pcbnew.VECTOR2I(pcbnew.FromMM(size), pcbnew.FromMM(size))), t.SetTextThickness(pcbnew.FromMM(size * .16))
        board.Add(t)


def new_board(name):
    board = pcbnew.BOARD()
    board.SetCopperLayerCount(4)
    ds = board.GetDesignSettings()
    ds.m_TrackMinWidth, ds.m_MinClearance = pcbnew.FromMM(0.15), pcbnew.FromMM(0.15)
    ds.m_MinResolvedSpokes = 1
    ds.m_CopperEdgeClearance, ds.m_HoleClearance = pcbnew.FromMM(0.3), pcbnew.FromMM(0.25)
    for net in sorted({n for p in BOARDS[name].values() for n in p[3].values() if n}):
        board.Add(pcbnew.NETINFO_ITEM(board, net))
    return board, load(board, name)


def dress(board, fps):
    outline(board)
    for fp in fps.values():
        fp.Value().SetVisible(False)
        fp.Reference().SetTextSize(pcbnew.VECTOR2I(pcbnew.FromMM(.8), pcbnew.FromMM(.8)))
        fp.Reference().SetTextThickness(pcbnew.FromMM(.12))


def power_areas(name, fps):
    if name == "tool_board":
        return [("VTOOL", 0, [pad_box(fps, [("P1", ("3", "4", "11", "12"))], 0.0)])]
    pins = pad_box(fps, [("P1", ("3", "4", "11", "12"))], 0.3)
    out = pad_box(fps, [("U1", ("18", "19", "20"))], 0.12)
    return [("VTOOL", 0, [pins, (pins[0], pins[3] - .5, out[2], out[3])]), ("VTOOL", 1, [pins]),
            ("+24V", 0, [pad_box(fps, [("U1", ("1", "2", "3")), ("C2", ("1",))], 0.12)]),
            ("VIN_RAW", 0, [pad_box(fps, [("J1", ("1", "2")), ("F1", ("1",))], 0.3)])]


def route(name, seed):
    COPPER.clear()
    board, fps = new_board(name)
    clash = anneal(name, fps, seed)
    if clash:
        return f"overlap {clash}"
    router = Router(W, H)
    for x, y in HOLES:
        router.add_hole(x, y, 6.6)
    for fp in fps.values():
        for p in fp.Pads():
            x, y = mm(p.GetPosition().x), mm(p.GetPosition().y)
            b = p.GetBoundingBox()
            w, h = mm(b.GetWidth()), mm(b.GetHeight())
            if p.GetAttribute() == pcbnew.PAD_ATTRIB_NPTH:
                router.add_hole(x, y, max(w, h))
                continue
            layers = tuple(i for i, l in enumerate((pcbnew.F_Cu, pcbnew.B_Cu)) if p.IsOnLayer(l))
            if not layers:
                continue
            round_ = p.GetShape() in (pcbnew.PAD_SHAPE_CIRCLE, pcbnew.PAD_SHAPE_OVAL)
            router.add_pad(p.GetNetname() or f"nc{x}{y}", x, y, w, h, 0, round_, layers)

    zones = power_areas(name, fps)
    for net, layer, boxes in zones:
        for x1, y1, x2, y2 in boxes:
            router.add_block(net, layer, x1 - .1, y1 - .1, x2 + .1, y2 + .1)

    counts = {("F1", "+24V"): 4, ("D1", "+24V"): 2, ("C1", "+24V"): 2, ("U3", "+24V"): 2, ("C2", "+24V"): 4, ("C1", "VTOOL"): 3, ("D1", "VTOOL"): 2,
              ("C2", "VTOOL"): 2, ("C1", "GND"): 2, ("D1", "GND"): 2, ("C2", "GND"): 2}
    planes = ("GND", "+24V") if name == "robot_board" else ("GND", "VTOOL")
    missed = []
    for ref, fp in fps.items():
        for p in fp.Pads():
            net = p.GetNetname()
            if net not in planes or p.GetAttribute() != pcbnew.PAD_ATTRIB_SMD or (ref == "P1" and net == "GND" and False):
                continue
            if p.IsOnLayer(pcbnew.F_Cu) == p.IsOnLayer(pcbnew.B_Cu) or p.GetNumber() in ("21",) or (ref == "U3" and p.GetNumber() == "9"):
                continue
            if not (p.IsOnLayer(pcbnew.F_Mask) or p.IsOnLayer(pcbnew.B_Mask)):
                continue
            if (ref, p.GetNumber()) in INWARD and name == "robot_board":
                c, q = fp.GetPosition(), p.GetPosition()
                x, y = mm(q.x), mm(q.y)
                dx, dy = mm(c.x) - x, mm(c.y) - y
                end = (x + math.copysign(1.4, dx), y) if fp.GetOrientationDegrees() % 180 == 0 else (x, y + math.copysign(1.4, dy))
                w = 0.35
                add_track(board, net, pcbnew.F_Cu, (x, y), end, w)
                router.pads.append((net, (0,), router.line_mask([(x, y), end], w / 2 + .045), end))
                continue
            n = counts.get((ref, net), 1)
            if ref == "P1":
                n = 2
            layer = 0 if p.IsOnLayer(pcbnew.F_Cu) else 1
            b = p.GetBoundingBox()
            narrow = mm(min(b.GetWidth(), b.GetHeight()))
            width = 0.25 if narrow < 0.5 else min(0.5, narrow)
            got = fanout(board, router, net, mm(p.GetPosition().x), mm(p.GetPosition().y), layer, round(width, 2), n)
            if not got:
                missed.append((ref, p.GetNumber(), net))
    signals = {}
    for n in {p[0] for p in router.pads}:
        if n in planes or n.startswith("nc") or n in ("VTOOL", "VIN_RAW"):
            continue
        signals[n] = WIDTHS.get(n, 0.2)
    left = router.run(signals)
    for net in router.tracks:
        for layer, pts, _, width in router.tracks[net]:
            for a, b in zip(pts[:-1], pts[1:]):
                add_track(board, net, pcbnew.F_Cu if layer == 0 else pcbnew.B_Cu, a, b, width)
        for (x, y), _ in router.vias[net]:
            add_via(board, net, x, y)
    pos = {r: [mm(f.GetPosition().x), mm(f.GetPosition().y), f.GetOrientationDegrees()] for r, f in fps.items()}
    (HERE / name / "layout.json").write_text(json.dumps({"place": pos, "copper": COPPER, "unrouted": left, "missed": missed}))
    return f"unrouted {left} missed {missed}"


def assemble(name):
    data = json.loads((HERE / name / "layout.json").read_text())
    board, fps = new_board(name)
    for ref, (x, y, rot) in data["place"].items():
        put(fps[ref], x, y, rot)
    dress(board, fps)
    for item in data["copper"]:
        (draw_track if item[0] == "track" else draw_via)(board, *item[1:])
    for net, layer, boxes in power_areas(name, fps):
        for i, box in enumerate(boxes):
            zone(board, net, pcbnew.F_Cu if layer == 0 else pcbnew.B_Cu, rect(*box), 5 + i, solid=True)
    full = rect(.4, .4, W - .4, H - .4)
    for layer in (pcbnew.F_Cu, pcbnew.B_Cu, pcbnew.In1_Cu):
        zone(board, "GND", layer, full, 0)
    zone(board, "+24V" if name == "robot_board" else "VTOOL", pcbnew.In2_Cu, full, 0)
    label_parts(board, fps)
    silk(board, name)
    out = HERE / name / f"{name}.kicad_pcb"
    out.with_name("fp-lib-table").write_text('(fp_lib_table\n  (version 7)\n  (lib (name "click")(type "KiCad")(uri "${KIPRJMOD}/../click.pretty")(options "")(descr ""))\n)\n')
    pcbnew.SaveBoard(str(out), board)
    board = pcbnew.LoadBoard(str(out))
    pcbnew.ZONE_FILLER(board).Fill(board.Zones())
    pcbnew.SaveBoard(str(out), board)
    report = out.with_name("drc.txt")
    pcbnew.WriteDRCReport(board, str(report), pcbnew.EDA_UNITS_MILLIMETRES, True)
    return report.read_text()


def summary(text):
    kinds = {}
    for line in text.splitlines():
        if line.startswith("["):
            k = line[1:line.index("]")]
            kinds[k] = kinds.get(k, 0) + 1
    return kinds


if __name__ == "__main__":
    step, name = sys.argv[1], sys.argv[2]
    if step == "route":
        print(name, "seed", sys.argv[3], route(name, int(sys.argv[3])), flush=True)
    else:
        text = assemble(name)
        print(name, "drc", json.dumps(summary(text)), flush=True)
