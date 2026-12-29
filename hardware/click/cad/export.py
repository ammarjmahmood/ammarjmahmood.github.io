import json
import sys
from pathlib import Path

from build123d import Compound, export_step, export_stl

import lock
import mini
import tools
import twin

HERE = Path(__file__).parent
GRAMS = {"depth camera": 60, "mono camera": 45, "mono lens": 40, "depth eyes": 0, "mono eye": 0}
SMALL = {"mono camera": 10, "mono lens": 4, "mono eye": 0}
DENSITY = {
    "aluminium": 2.70, "steel": 7.85, "plastic": 1.24, "brass": 8.5, "board": 1.9, "rubber": 1.15,
}
MATERIAL = {
    "body": "aluminium", "robot plate": "aluminium", "tool plate": "aluminium", "plunger": "steel", "spring": "steel", "balls": "steel",
    "nut": "brass", "motor mount": "aluminium", "gearmotor": "steel", "lead screw": "steel", "dowel pins": "steel", "pin guard": "plastic", "spring pins": "brass",
    "lock ring": "steel", "robot half": "plastic", "tool half": "plastic", "detent balls": "steel", "robot board": "board", "tool board": "board",
    "gold pads": "brass", "housing": "aluminium", "swap motor": "steel", "bearing": "steel", "index pin": "steel", "turret": "aluminium", "camera bracket": "plastic",
}


def versions():
    k = 0.42
    return {
        "click_l": lambda: lock.dock_parts(lock.L),
        "click_l_open": lambda: {n: p for n, p in lock.dock_parts(lock.L, True).items() if n in ("plunger", "spring", "balls", "nut")},
        "click_m": lambda: lock.dock_parts(lock.M),
        "click_s": mini.mini_parts,
        "click_twin": twin.twin_parts,
        "tools_l": lambda: {**tools.gripper(), **tools.suction(), **tools.screwdriver()},
        "tools_m": lambda: {**tools.gripper(k=0.72, opening=36), **tools.suction(k=0.8), **tools.screwdriver(k=0.8)},
        "tools_s": lambda: {**tools.gripper(z=-mini.CUP_H, k=0.3, opening=22, reach=150), **tools.suction(z=-mini.CUP_H, k=k), **tools.screwdriver(z=-mini.CUP_H, k=k)},
        "fork_l": lambda: {"fork": tools.fork(lock.L)},
        "fork_m": lambda: {"fork": tools.fork(lock.M)},
    }


def run(name, mesh_dir):
    parts = versions()[name]()
    out = Path(mesh_dir) / name
    out.mkdir(parents=True, exist_ok=True)
    rows = {}
    for label, part in parts.items():
        export_stl(part, str(out / f"{label.replace(' ', '_')}.stl"), tolerance=0.06, angular_tolerance=0.22)
        kind = "plastic" if name == "click_m" and label in ("body", "tool plate", "motor mount") else MATERIAL.get(label, "plastic")
        rows[label] = {"cm3": round(part.volume / 1000, 2), "material": kind, "grams": (SMALL if name == "click_s" else GRAMS).get(label, round(part.volume / 1000 * DENSITY[kind], 1))}
        part.label = label
    if name.startswith("click") and not name.endswith("open"):
        (HERE / "step").mkdir(exist_ok=True)
        solid = []
        for label, part in parts.items():
            c = Compound(children=list(part.children) or part.solids())
            c.label = label
            solid.append(c)
        assembly = Compound(label=name, children=solid)
        export_step(assembly, str(HERE / "step" / f"{name}.step"))
    (out / "mass.json").write_text(json.dumps(rows, indent=1))
    print(name, "total g", round(sum(r["grams"] for r in rows.values())), {k: r["grams"] for k, r in rows.items()})


if __name__ == "__main__":
    for n in sys.argv[2:]:
        run(n, sys.argv[1])
