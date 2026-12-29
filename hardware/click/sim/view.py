import json
import sys
from math import cos, degrees, radians, sin
from pathlib import Path

import numpy as np
import trimesh

HERE = Path(__file__).parent
sys.path.append(str(HERE.parent / "cad"))
from eyes import MOUNT, tilt_of


def hits(origin, points, tris):
    a, e1, e2 = tris[:, 0], tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0]
    out = np.zeros(len(points), bool)
    s = origin - a
    q = np.cross(s, e1)
    t_top = np.einsum("ij,ij->i", e2, q)
    for i, p in enumerate(points):
        d = p - origin
        h = np.cross(d, e2)
        det = np.einsum("ij,ij->i", e1, h)
        ok = np.abs(det) > 1e-9
        f = np.where(ok, 1 / np.where(ok, det, 1), 0)
        u = f * np.einsum("ij,ij->i", s, h)
        v = f * (q @ d)
        t = f * t_top
        out[i] = bool(np.any(ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-4) & (t < 0.999)))
    return out


def soup(root, folder, skip=(), only=None, move=None):
    parts = []
    for f in sorted((root / folder).glob("*.stl")):
        if f.stem.startswith(("depth", "mono", "camera")) or f.stem in skip or (only and not f.stem.startswith(only)):
            continue
        t = trimesh.load(f).triangles
        parts.append(t if move is None else t @ move[0].T + move[1])
    return np.concatenate(parts)


def main(root):
    root = Path(root)
    turn = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1.0]])
    drop = np.array([0, 0, -52.0])
    cases = {
        "L": (np.concatenate([soup(root, "click_l"), soup(root, "tools_l", only=("gripper", "finger"))]), 1.0, 46),
        "M": (np.concatenate([soup(root, "click_m"), soup(root, "tools_m", only=("gripper", "finger"))]), 0.72, 36),
        "TWIN": (np.concatenate([soup(root, "click_twin"), soup(root, "click_l", only=("tool_plate",), move=(turn, drop)), soup(root, "tools_l", only=("gripper", "finger"), move=(np.eye(3), drop))]), 1.0, 46),
    }
    out = {}
    small = np.concatenate([soup(root, "click_s"), soup(root, "tools_s", only=("gripper", "finger"))])
    g = np.array([[x, y, z] for x in np.linspace(-4, 4, 5) for y in np.linspace(-9, 9, 7) for z in np.linspace(-78, -70, 5)])
    out["S"] = {"mono": {"sees_between_the_fingers": round(1 - float(hits(np.array([49.0, 0, 2.6]), g, small).mean()), 3)}}
    for name, (tris, k, opening) in cases.items():
        m = MOUNT[name]
        a = radians(-tilt_of(m))
        rot = np.array([[cos(a), 0, sin(a)], [0, 1, 0], [-sin(a), 0, cos(a)]])
        at = np.array([m["lens"][0], 0, m["lens"][1]])
        g = np.array([[x, y, z] for x in np.linspace(-12 * k, 12 * k, 5) for y in np.linspace(-opening / 2 + 3, opening / 2 - 3, 7) for z in np.linspace(m["tip"] + 2, m["tip"] + 26 * k, 5)])
        row = {"tilt_degrees": round(tilt_of(m), 1)}
        for cam, eyes in (("depth", ([0, 14, -0.9], [0, 32, -0.9])), ("mono", ([0, -22, -6.2],))):
            seen = np.ones(len(g), bool)
            for e in eyes:
                seen &= ~hits(rot @ np.array(e, float) + at, g, tris)
            lens = rot @ np.array(eyes[0], float) + at
            row[cam] = {"sees_between_the_fingers": round(float(seen.mean()), 3), "distance_to_fingertips_mm": round(float(np.linalg.norm(lens - [0, 0, m["tip"]]))),
                        "widest_angle_needed_degrees": round(max(degrees(np.arccos(np.clip((p - lens) @ (rot @ [0, 0, -1.0]) / np.linalg.norm(p - lens), -1, 1))) for p in g), 1)}
        out[name] = row
    (HERE / "results" / "view.json").write_text(json.dumps(out, indent=1) + "\n")
    print(json.dumps(out))


if __name__ == "__main__":
    main(sys.argv[1])
