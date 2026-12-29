import json
import sys
from pathlib import Path

import numpy as np
import trimesh

AXIS = np.array([1, 0, -1]) / np.sqrt(2)


def turn(angle):
    k = np.array([[0, -AXIS[2], AXIS[1]], [AXIS[2], 0, -AXIS[0]], [-AXIS[1], AXIS[0], 0]])
    return np.eye(3) + np.sin(angle) * k + (1 - np.cos(angle)) * k @ k


def main(mesh_dir):
    down, side = np.array([0, 0, -1.0]), np.array([1.0, 0, 0])
    flip = turn(np.pi)
    mesh = trimesh.load(Path(mesh_dir) / "click_twin" / "turret.stl")
    volume = mesh.volume * 1e-9
    mass = volume * 2700
    scaled = mesh.copy()
    scaled.apply_scale(1e-3)
    scaled.density = 2700
    c = scaled.center_mass
    off = c - AXIS * (c @ AXIS)
    turret_i = AXIS @ scaled.moment_inertia @ AXIS + mass * (off @ off)
    out = {"tool_a_after_turn": (flip @ down).round(6).tolist(), "tool_b_after_turn": (flip @ side).round(6).tolist(), "turret_kg": round(float(mass), 2)}
    folder = Path(mesh_dir) / "click_twin"
    housing = trimesh.util.concatenate([trimesh.load(folder / f"{n}.stl") for n in ("housing", "camera_bracket", "depth_camera", "mono_camera", "mono_lens")])
    split = np.array([-1, 0, 1]) / np.sqrt(2)

    def profile(m, pick):
        pts = np.vstack([m.vertices, trimesh.sample.sample_surface_even(m, 60000, seed=1)[0]])
        h = pts @ split
        rho = np.linalg.norm(pts - np.outer(h, split), axis=1)
        bins = np.floor(rho / 2).astype(int)
        return {int(k): float(pick(h[bins == k])) for k in np.unique(bins)}

    top, low = profile(mesh, np.max), profile(housing, np.min)
    shared = [k for k in top if k in low and k * 2 > 22]
    gaps = {k * 2: round(low[k] - top[k], 2) for k in shared}
    out["smallest_gap_while_turning_mm"] = min(gaps.values())
    rows = []
    for tool_a, tool_b in ((1.4, 1.4), (1.8, 0.8)):
        reach = 0.052 + 0.075
        lever = reach / np.sqrt(2)
        total = turret_i + (tool_a + tool_b) * lever ** 2
        tilt = (tool_a - tool_b) * 9.81 * lever * np.cos(np.radians(45))
        for seconds in (0.6, 0.8, 1.0):
            peak = 5.7735 * np.pi / seconds ** 2
            rows.append({"tools_kg": [tool_a, tool_b], "turn_seconds": seconds, "inertia_kg_m2": round(float(total), 4), "motor_torque_Nm": round(float(total * peak + abs(tilt)), 2)})
    out["turns"] = rows
    here = Path(__file__).parent / "results"
    (here / "twin.json").write_text(json.dumps(out, indent=1) + "\n")
    print(json.dumps(out))


if __name__ == "__main__":
    main(sys.argv[1])
