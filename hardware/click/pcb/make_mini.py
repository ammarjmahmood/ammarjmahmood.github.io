import math
import sys

import make_pcb as mk
import pcbnew
from circuit import BOARDS

CENTRE = 20.0
RADIUS = {"mini_robot_board": 11.2, "mini_tool_board": 12.2}


def circle(board, r, layer=pcbnew.Edge_Cuts, width=0.1):
    s = pcbnew.PCB_SHAPE(board, pcbnew.SHAPE_T_CIRCLE)
    s.SetCenter(mk.vec(CENTRE, CENTRE)), s.SetEnd(mk.vec(CENTRE + r, CENTRE)), s.SetLayer(layer), s.SetWidth(pcbnew.FromMM(width))
    board.Add(s)


def ring_pad(i, r=8.5):
    a = math.radians(60 * i + 30)
    return CENTRE + r * math.cos(a), CENTRE - r * math.sin(a)


def disc(r, n=72):
    return [(CENTRE + r * math.cos(2 * math.pi * i / n), CENTRE + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def arc(board, net, layer, start, end, r, width):
    steps = max(2, int(abs(end - start) / 6))
    pts = [(CENTRE + r * math.cos(math.radians(start + (end - start) * i / steps)), CENTRE - r * math.sin(math.radians(start + (end - start) * i / steps))) for i in range(steps + 1)]
    for a, b in zip(pts[:-1], pts[1:]):
        mk.draw_track(board, net, layer, a, b, width)
    return pts[0], pts[-1]


def build(name):
    tool = name == "mini_tool_board"
    board = pcbnew.BOARD()
    board.SetCopperLayerCount(2)
    ds = board.GetDesignSettings()
    ds.m_TrackMinWidth, ds.m_MinClearance = pcbnew.FromMM(0.2), pcbnew.FromMM(0.2)
    ds.m_CopperEdgeClearance, ds.m_HoleClearance = pcbnew.FromMM(0.3), pcbnew.FromMM(0.25)
    ds.m_MinResolvedSpokes = 1
    for net in ("V_SERVO", "GND", "DATA"):
        board.Add(pcbnew.NETINFO_ITEM(board, net))
    fps = {}
    for ref, (_, footprint, value, pins) in BOARDS[name].items():
        lib, fname = footprint.split(":")
        fp = pcbnew.FootprintLoad(str(mk.HERE / "click.pretty") if lib == "click" else f"/usr/share/kicad/footprints/{lib}.pretty", fname)
        fp.SetFPID(pcbnew.LIB_ID(lib, fname)), fp.SetReference(ref), fp.SetValue(value)
        board.Add(fp)
        for pad in fp.Pads():
            pad.SetNet(board.FindNet(pins[int(pad.GetNumber())]))
        fp.Value().SetVisible(False), fp.Reference().SetVisible(False)
        fps[ref] = fp
    mk.put(fps["P1"], CENTRE, CENTRE, 0)
    mk.put(fps["J1"], CENTRE, CENTRE - 4.6, 180)
    if tool:
        fps["C1"].Flip(fps["C1"].GetPosition(), False)
        mk.put(fps["C1"], CENTRE, CENTRE + 4.3, 0)
    circle(board, RADIUS[name])
    hole = pcbnew.FootprintLoad("/usr/share/kicad/footprints/MountingHole.pretty", "MountingHole_3.2mm_M3")
    hole.SetFPID(pcbnew.LIB_ID("MountingHole", "MountingHole_3.2mm_M3")), hole.SetReference("H1")
    hole.Reference().SetVisible(False), hole.SetPosition(mk.vec(CENTRE, CENTRE))
    hole.SetAttributes(pcbnew.FP_EXCLUDE_FROM_BOM | pcbnew.FP_EXCLUDE_FROM_POS_FILES)
    board.Add(hole)
    top, back = pcbnew.F_Cu, pcbnew.B_Cu
    data = (CENTRE - 2.5, CENTRE - 4.6)
    if tool:
        for i, net in enumerate(("V_SERVO", "GND", "DATA", "V_SERVO", "GND", "DATA")):
            if net == "V_SERVO":
                continue
            a, (px, py) = 60 * i + 30, ring_pad(i)
            for off in ((-27, 27) if net != "DATA" else ((27,) if i == 2 else (-27,))):
                x, y = CENTRE + 9.6 * math.cos(math.radians(a + off * .62)), CENTRE - 9.6 * math.sin(math.radians(a + off * .62))
                mk.draw_track(board, net, top, (px, py), (x, y), 0.8)
                mk.draw_via(board, net, x, y)
        ends = {2: 150 + 27 * .62, 5: 330 - 27 * .62}
        p2 = (CENTRE + 9.6 * math.cos(math.radians(ends[2])), CENTRE - 9.6 * math.sin(math.radians(ends[2])))
        p5 = (CENTRE + 9.6 * math.cos(math.radians(ends[5])), CENTRE - 9.6 * math.sin(math.radians(ends[5])))
        s0, s1 = arc(board, "DATA", back, ends[2], ends[5], 11.2, 0.4)
        mk.draw_track(board, "DATA", back, p2, s0, 0.4), mk.draw_track(board, "DATA", back, s1, p5, 0.4)
        for pad in fps["C1"].Pads():
            if pad.GetNetname() == "V_SERVO":
                x, y = mk.mm(pad.GetPosition().x), mk.mm(pad.GetPosition().y)
                vx = x + math.copysign(1.7, x - CENTRE)
                mk.draw_track(board, "V_SERVO", back, (x, y), (vx, y), 0.8), mk.draw_via(board, "V_SERVO", vx, y)
        inner = (CENTRE - 5.6, CENTRE - 2.2)
        mk.draw_track(board, "DATA", back, p2, inner, 0.4), mk.draw_track(board, "DATA", back, inner, data, 0.4)
    else:
        a, b = ring_pad(2), ring_pad(5)
        mk.draw_track(board, "DATA", top, a, data, 0.4)
        inner = (CENTRE + 5.8 * math.cos(math.radians(150)), CENTRE - 5.8 * math.sin(math.radians(150)))
        mk.draw_track(board, "DATA", top, a, inner, 0.4)
        _, e = arc(board, "DATA", top, 150, 330, 5.8, 0.4)
        mk.draw_track(board, "DATA", top, e, b, 0.4)
    r = RADIUS[name] - 0.4
    mk.zone(board, "V_SERVO", top, disc(r), 0)
    mk.zone(board, "GND", back, disc(r), 0)
    text = pcbnew.PCB_TEXT(board)
    text.SetText("CLICK S"), text.SetPosition(mk.vec(CENTRE, CENTRE + (3.6 if tool else 3.4))), text.SetLayer(pcbnew.F_SilkS)
    text.SetTextSize(pcbnew.VECTOR2I(pcbnew.FromMM(1.1), pcbnew.FromMM(1.1))), text.SetTextThickness(pcbnew.FromMM(.18))
    board.Add(text)
    out = mk.HERE / name / f"{name}.kicad_pcb"
    out.parent.mkdir(exist_ok=True)
    out.with_name("fp-lib-table").write_text('(fp_lib_table\n  (version 7)\n  (lib (name "click")(type "KiCad")(uri "${KIPRJMOD}/../click.pretty")(options "")(descr ""))\n)\n')
    pcbnew.SaveBoard(str(out), board)
    board = pcbnew.LoadBoard(str(out))
    pcbnew.ZONE_FILLER(board).Fill(board.Zones())
    pcbnew.SaveBoard(str(out), board)
    report = out.with_name("drc.txt")
    pcbnew.WriteDRCReport(board, str(report), pcbnew.EDA_UNITS_MILLIMETRES, True)
    return report.read_text()


if __name__ == "__main__":
    text = build(sys.argv[1])
    print(sys.argv[1], mk.summary(text))
    print("\n".join(text.splitlines()[:60]))
