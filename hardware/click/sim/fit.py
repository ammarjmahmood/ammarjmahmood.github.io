import json
import sys
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).parent
sys.path.remove(str(HERE)) if str(HERE) in sys.path else None
sys.path.insert(0, str(HERE.parent / "cad"))
import lock
import tools


def overlaps(parts):
    family = lambda n: "tool" if n.startswith(("gripper", "finger")) else "depth" if n.startswith("depth") else n
    boxes = {n: p.bounding_box() for n, p in parts.items()}
    found = []
    for a, b in combinations(parts, 2):
        if family(a) == family(b):
            continue
        u, v = boxes[a], boxes[b]
        if any(getattr(u.min, c) > getattr(v.max, c) or getattr(v.min, c) > getattr(u.max, c) for c in "XYZ"):
            continue
        x = parts[a] & parts[b]
        volume = 0 if x is None else sum(q.volume for q in x) if isinstance(x, list) else x.volume
        if volume > 0.05:
            found.append([a, b, round(volume, 2)])
    return found


if __name__ == "__main__":
    out = {}
    for size in (lock.L, lock.M):
        for state, unlocked in (("locked", False), ("unlocked", True)):
            parts = lock.dock_parts(size, unlocked)
            parts.pop("spring")
            if not unlocked:
                parts.update(tools.gripper(k=1.0 if size.name == "L" else 0.72, opening=46 if size.name == "L" else 36))
            out[f"{size.name} {state}"] = overlaps(parts)
    (HERE / "results" / "fit.json").write_text(json.dumps(out, indent=1) + "\n")
    print(json.dumps(out))
