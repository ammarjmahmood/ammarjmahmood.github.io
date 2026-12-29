import json
import sys
from pathlib import Path

import numpy as np
import trimesh
from scipy.spatial import cKDTree

HERE = Path(__file__).parent
SIZE = {"so101": "click_s", "rebot": "click_m", "ur5e": "click_l"}
PARTS = ("camera_bracket", "depth_camera", "mono_camera", "mono_lens")


def cloud(mesh, n):
    return np.vstack([mesh.vertices, trimesh.sample.sample_surface(mesh, n, seed=1)[0]])


def main(root):
    root = Path(root)
    out = {}
    for arm, folder in SIZE.items():
        scene = json.loads((root / "scene" / f"{arm}.json").read_text())
        data = np.load(root / "scene" / f"{arm}_mesh.npz")
        cams = [trimesh.load(root / "mesh" / folder / f"{p}.stl") for p in PARTS if (root / "mesh" / folder / f"{p}.stl").exists()]
        eye = cloud(trimesh.util.concatenate(cams), 6000) / 1000
        links = []
        for m in scene["meshes"]:
            va, vn = m["vert"]
            fa, fn = m["face"]
            links.append(cKDTree(cloud(trimesh.Trimesh(data["vert"][va:va + vn], data["face"][fa:fa + fn], process=False), 20000)))
        worst = 9.0
        for f in scene["frames"][::6]:
            c = np.array(f["click"])
            world = eye @ c[3:].reshape(3, 3).T + c[:3]
            for tree, g in zip(links, f["geoms"]):
                g = np.array(g)
                worst = min(worst, tree.query((world - g[:3]) @ g[3:].reshape(3, 3), distance_upper_bound=worst)[0].min())
        out[arm] = {"closest_camera_gets_to_the_arm_mm": round(worst * 1000, 1)}
    (HERE / "results" / "clear.json").write_text(json.dumps(out, indent=1) + "\n")
    print(json.dumps(out))


if __name__ == "__main__":
    main(sys.argv[1])
