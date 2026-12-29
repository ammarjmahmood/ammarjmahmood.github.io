import copy
import re
import subprocess
import sys
import uuid
from pathlib import Path

from kiutils.items.common import Effects, Font, Justify, PageSettings, Position, Property, TitleBlock
from kiutils.items.schitems import (Connection, HierarchicalSheetInstance, LocalLabel, NoConnect, SchematicSymbol,
                                    SymbolProjectInstance, SymbolProjectPath, Text)
from kiutils.schematic import Schematic
from kiutils.symbol import SymbolLib

from circuit import BLOCKS, BOARDS, nets

LIBS = Path("/usr/share/kicad/symbols")
HERE = Path(__file__).parent
CACHE = {}
GAP = 25.4


def library(name):
    if name not in CACHE:
        CACHE[name] = {s.entryName: s for s in SymbolLib.from_file(str(LIBS / f"{name}.kicad_sym")).symbols}
    return CACHE[name]


def flat_symbol(lib_id):
    lib, name = lib_id.split(":")
    entry = library(lib)[name]
    base = entry
    while base.extends:
        base = library(lib)[base.extends]
    sym = copy.deepcopy(base)
    old = base.entryName
    sym.libraryNickname, sym.entryName, sym.extends = lib, name, None
    sym.properties = copy.deepcopy(entry.properties)
    for unit in sym.units:
        unit.entryName = name if unit.entryName == old else unit.entryName
    return sym


def grid(v):
    return round(round(v / 1.27) * 1.27, 2)


def pins_of(sym):
    return [p for u in sym.units for p in u.pins]


def bounds(sym):
    xs = [p.position.X for p in pins_of(sym)]
    ys = [p.position.Y for p in pins_of(sym)]
    return min(xs), max(xs), min(ys), max(ys)


def build(board):
    parts = BOARDS[board]
    sch = Schematic.create_new()
    root = str(uuid.uuid4())
    sch.uuid = root
    sch.paper = PageSettings(paperSize="A5" if board.startswith("mini") else "A3")
    sch.titleBlock = TitleBlock(title=f"CLICK {board.replace('_', ' ')}", date="2026-12-29", revision="0.1",
                                company="Designed and checked in KiCad, not built yet")
    used = {}
    x0, y, row_h = 25.4, 30.48, 0
    x = x0
    for title, refs in BLOCKS[board]:
        shapes = []
        for ref in refs:
            lib_id = parts[ref][0]
            used.setdefault(lib_id, flat_symbol(lib_id))
            shapes.append((ref, bounds(used[lib_id])))
        width = sum(b[1] - b[0] + GAP for _, b in shapes)
        height = max(b[3] - b[2] for _, b in shapes) + 25.4
        if x + width > 405 and x > x0:
            x, y, row_h = x0, y + row_h, 0
        sch.texts.append(Text(text=title, position=Position(grid(x - 5.08), grid(y - 7.62), 0),
                              effects=Effects(font=Font(height=2.2, width=2.2, bold=True), justify=Justify(horizontally="left"))))
        cx = x
        for ref, (minx, maxx, miny, maxy) in shapes:
            lib_id, footprint, value, conn = parts[ref]
            sx, sy = grid(cx - minx + 7.62), grid(y + maxy + 5.08)
            sym = used[lib_id]
            angles = {int(p.position.angle or 0) for p in pins_of(sym)}
            count = len(pins_of(sym))
            if ref[0] in "RCF":
                tx, ref_y, val_y = sx + 3.3, sy - 1.27, sy + 1.27
            elif count == 2 or lib_id.endswith("BAT54S"):
                tx, ref_y, val_y = sx - 3.5, sy - 5.6, sy - 3.4
            elif lib_id.endswith("NUP2105L"):
                tx, ref_y, val_y = sx + 6, sy - 1.27, sy + 1.27
            elif 270 in angles:
                tx, ref_y, val_y = sx + 2.6, sy - maxy - 1.6, sy - maxy + 0.6
            else:
                tx, ref_y, val_y = sx + minx + 2.6, sy - maxy - 5.8, sy - maxy - 3.6
            left = Effects(font=Font(height=1.27, width=1.27), justify=Justify(horizontally="left"))
            hidden = Effects(font=Font(height=1.27, width=1.27), hide=True)
            inst = SchematicSymbol(
                libraryNickname=lib_id.split(":")[0], entryName=lib_id.split(":")[1], position=Position(sx, sy, 0), unit=1,
                inBom=True, onBoard=True, uuid=str(uuid.uuid4()),
                properties=[
                    Property("Reference", ref, 0, Position(tx, ref_y, 0), left),
                    Property("Value", value, 1, Position(tx, val_y, 0), left),
                    Property("Footprint", footprint, 2, Position(sx, sy, 0), hidden),
                    Property("Datasheet", "~", 3, Position(sx, sy, 0), hidden),
                ],
                pins={p.number: str(uuid.uuid4()) for p in pins_of(sym)},
                instances=[SymbolProjectInstance(name=board, paths=[SymbolProjectPath(sheetInstancePath=f"/{root}", reference=ref, unit=1)])],
            )
            sch.schematicSymbols.append(inst)
            seen = set()
            for p in pins_of(sym):
                px, py = round(sx + p.position.X, 2), round(sy - p.position.Y, 2)
                net = conn[int(p.number)]
                if net is None:
                    sch.noConnects.append(NoConnect(position=Position(px, py), uuid=str(uuid.uuid4())))
                    continue
                if (px, py) in seen:
                    continue
                seen.add((px, py))
                dx, dy, ang = {0: (-1, 0, 180), 180: (1, 0, 0), 90: (0, 1, 270), 270: (0, -1, 90)}[int(p.position.angle or 0)]
                ex, ey = round(px + 2.54 * dx, 2), round(py + 2.54 * dy, 2)
                sch.graphicalItems.append(Connection(type="wire", points=[Position(px, py), Position(ex, ey)], uuid=str(uuid.uuid4())))
                side = "right" if ang in (180, 270) else "left"
                sch.labels.append(LocalLabel(text=net, position=Position(ex, ey, ang), uuid=str(uuid.uuid4()),
                                             effects=Effects(font=Font(height=1.27, width=1.27), justify=Justify(horizontally=side, vertically="bottom"))))
            cx += maxx - minx + GAP
        x += width + 5.08
        row_h = max(row_h, height)
    sch.libSymbols = list(used.values())
    sch.sheetInstances = [HierarchicalSheetInstance(instancePath="/", page="1")]
    out = HERE / board / f"{board}.kicad_sch"
    out.parent.mkdir(exist_ok=True)
    sch.to_file(str(out))
    return out


def exported_nets(sch_file):
    net_file = sch_file.with_suffix(".net")
    subprocess.run(["kicad-cli", "sch", "export", "netlist", "-o", str(net_file), str(sch_file)], check=True, capture_output=True)
    text = net_file.read_text()
    net_file.unlink()
    out = {}
    for block in text.split("(net (code")[1:]:
        name = re.search(r'\(name "([^"]*)"\)', block).group(1).lstrip("/")
        out[name] = set(re.findall(r'\(node \(ref "([^"]+)"\) \(pin "([^"]+)"\)', block))
    return out


if __name__ == "__main__":
    ok = True
    for board in BOARDS:
        f = build(board)
        got = {k: v for k, v in exported_nets(f).items() if not k.startswith("unconnected")}
        want = nets(BOARDS[board])
        same = got == want
        ok &= same
        print(board, "netlist from KiCad matches circuit.py:", same)
        if not same:
            for k in sorted(set(got) | set(want)):
                if got.get(k) != want.get(k):
                    print("  ", k, "kicad", sorted(got.get(k, [])), "want", sorted(want.get(k, [])))
        subprocess.run(["kicad-cli", "sch", "export", "pdf", "-o", str(f.with_suffix(".pdf")), str(f)], check=True, capture_output=True)
        subprocess.run(["kicad-cli", "sch", "export", "svg", "-o", str(f.parent), str(f)], check=True, capture_output=True)
    sys.exit(0 if ok else 1)
