import json
import re
import sys
from pathlib import Path

import mujoco
import numpy as np

HERE = Path(__file__).parent
ARMS = {
    "so101": {
        "size": "S", "file": "so-arm100/Simulation/SO101/so101_new_calib.xml", "flange_body": "gripper", "flange_pos": (0, 0, 0), "flange_axes": ((1, 0, 0), (0, 1, 0)),
        "drop": ("moving_jaw_so101_v1",), "hide": "gripper", "stack": 0.012, "click": 0.050, "tool": 0.110, "tool_com": 0.055, "limit": [2.94] * 5,
        "dock": (0.22, 0.0, 0.108), "pitch": 0.075, "slide": 0.0, "lift": 0.04, "work": (0.17, -0.15, 0.100), "seed": (0.0, -0.23, 0.56, 1.24, 0.0), "move": 1.3, "carry": 0.03,
    },
    "rebot": {
        "size": "M", "file": "rebot-devarm/Rebot_Arm_description/DM/urdf/ReBot_Arm_DM.urdf", "flange_body": "link6", "flange_pos": (0, 0, 0.0045), "flange_axes": ((0, 1, 0), (1, 0, 0)),
        "drop": ("end_link",), "hide": "link6", "stack": 0.068, "click": 0.65, "tool": 0.60, "tool_com": 0.10, "limit": [27, 27, 27, 7, 7, 7],
        "dock": (0.36, 0.0, 0.18), "pitch": 0.13, "slide": 0.13, "lift": 0.05, "work": (0.24, -0.26, 0.16), "seed": (0.0, -2.02, -1.8, 1.35, 0.0, -1.57), "move": 1.3, "carry": 0.05,
    },
    "ur5e": {
        "size": "L", "file": "mujoco_menagerie/universal_robots_ur5e/ur5e.xml", "flange_body": "wrist_3_link", "flange_pos": (0, 0.1, 0), "flange_axes": ((1, 0, 0), (0, 0, 1)),
        "drop": (), "hide": None, "stack": 0.070, "click": 1.30, "tool": 2.40, "tool_com": 0.12, "limit": [150, 150, 150, 28, 28, 28],
        "dock": (0.58, 0.0, 0.27), "pitch": 0.14, "slide": 0.14, "lift": 0.06, "work": (0.42, -0.42, 0.30), "seed": (0.0, -1.9, 2.0, -1.6, -1.57, 0.0), "move": 1.1, "carry": 0.10,
    },
}


def model(arm, roots):
    path = next(p for p in (Path(r) / arm["file"] for r in roots) if p.exists())
    if path.suffix == ".urdf":
        base = str(path.parent.parent) + "/"
        text = path.read_text().replace("../meshes/", base + "meshes/")
        text = re.sub(r"(<robot[^>]*>)", r'\1<mujoco><compiler strippath="false" discardvisual="false" fusestatic="false" balanceinertia="true"/></mujoco>', text, count=1)
        spec = mujoco.MjSpec.from_string(text)
    else:
        spec = mujoco.MjSpec.from_file(str(path))
    for a in list(spec.actuators):
        spec.delete(a)
    for k in list(spec.keys):
        spec.delete(k)
    for name in arm["drop"]:
        body = spec.body(name)
        if body is not None:
            spec.delete(body)
    flange = spec.body(arm["flange_body"])
    if arm["hide"]:
        for g in list(flange.geoms):
            spec.delete(g)
    x, y = (np.array(v, float) for v in arm["flange_axes"])
    out = np.cross(x, y)
    want = {"so101": (0, 0, -1), "rebot": (0, 0, 1), "ur5e": (0, 1, 0)}[arm["key"]]
    if np.dot(out, want) > 0:
        y = -y
    rot = np.stack([x, y, np.cross(x, y)], axis=1)
    quat = np.zeros(4)
    mujoco.mju_mat2Quat(quat, rot.flatten())
    pos = np.array(arm["flange_pos"]) - rot[:, 2] * arm["stack"]
    click = flange.add_body(name="click", pos=pos, quat=quat)
    side = {"S": 0.012, "M": 0.03, "L": 0.04}[arm["size"]]
    click.add_geom(name="click_mass", type=mujoco.mjtGeom.mjGEOM_SPHERE, size=[side, 0, 0], pos=[0, 0, arm["stack"] * 0.4], mass=arm["click"], contype=0, conaffinity=0)
    click.add_geom(name="tool_mass", type=mujoco.mjtGeom.mjGEOM_SPHERE, size=[side, 0, 0], pos=[0, 0, -arm["tool_com"]], mass=arm["tool"], contype=0, conaffinity=0)
    click.add_site(name="face", pos=[0, 0, 0])
    m = spec.compile()
    if arm["hide"]:
        i = m.body(arm["flange_body"]).id
        m.body_mass[i], m.body_inertia[i] = 1e-3, 1e-6
    m.opt.disableflags |= mujoco.mjtDisableBit.mjDSBL_CONTACT | mujoco.mjtDisableBit.mjDSBL_LIMIT
    return m


def solve(m, d, target, yaw, q0, full):
    q = np.array(q0, float)
    site = m.site("face").id
    jp, jr = np.zeros((3, m.nv)), np.zeros((3, m.nv))
    want = np.array([[np.cos(yaw), -np.sin(yaw), 0], [np.sin(yaw), np.cos(yaw), 0], [0, 0, 1]])
    err = None
    for _ in range(300):
        d.qpos[:] = q
        mujoco.mj_kinematics(m, d), mujoco.mj_comPos(m, d)
        r = d.site_xmat[site].reshape(3, 3)
        ep = target - d.site_xpos[site]
        ew = 0.5 * sum(np.cross(r[:, i], want[:, i]) for i in range(3)) if full else np.cross(r[:, 2], want[:, 2])
        err = np.concatenate([ep, ew * 0.2])
        if np.linalg.norm(err) < 1e-6:
            break
        mujoco.mj_jacSite(m, d, jp, jr, site)
        if not full:
            jr = jr - np.outer(want[:, 2], want[:, 2] @ jr)
        j = np.vstack([jp, jr * 0.2])
        dq = j.T @ np.linalg.solve(j @ j.T + 1e-6 * np.eye(6), err)
        q += np.clip(dq, -0.15, 0.15)
        for i in range(m.nv):
            if m.jnt_limited[i]:
                q[i] = np.clip(q[i], *m.jnt_range[i])
    return q, float(np.linalg.norm(err[:3]) * 1000)


def ease(u):
    return u * u * u * (10 - 15 * u + 6 * u * u)


def run(key, roots):
    arm = dict(ARMS[key], key=key)
    m = model(arm, roots)
    d = mujoco.MjData(m)
    full = m.nv >= 6
    dock, pitch = np.array(arm["dock"]), arm["pitch"]
    a, b = dock + [0, -pitch / 2, 0], dock + [0, pitch / 2, 0]
    away, up = np.array([-arm["slide"], 0, 0]), np.array([0, 0, arm["lift"]])
    work = np.array(arm["work"])
    t = arm["move"]
    steps = [("start", work, 0, "A", 1), ("travel", (a + away) if arm["slide"] else a + up, t, "A", 1), ("slide in", a, 0.7 * t, "A", 1), ("unlock", a, 0.9, "A", 0),
             ("lift", a + up, 0.6, None, 0), ("across", b + up, 0.6, None, 0), ("lower", b, 0.6, None, 0), ("lock", b, 0.9, "B", 1),
             ("slide out", (b + away) if arm["slide"] else b + up, 0.7 * t, "B", 1), ("back to work", work, t, "B", 1)]
    fps = 100
    frames, seed, worst_ik, now = [], arm["seed"], 0.0, 0.0
    points = [steps[0][1]]
    marks = []
    for (_, p0, *_), (name, p1, dur, tool, locked) in zip(steps[:-1], steps[1:]):
        n = max(1, round(dur * fps))
        turn0 = turn1 = 0.0
        marks.append({"name": name, "start": round(now, 3), "end": round(now + dur, 3)})
        arc = np.linalg.norm(p1[:2] - p0[:2]) > 0.2
        for i in range(n):
            u = ease((i + 1) / n)
            p = p0 + (p1 - p0) * u + np.array([0, 0, arm["carry"] * 4 * u * (1 - u) if arc else 0])
            yaw = 0.0 if full else np.arctan2(p[1], p[0])
            if arc and full:
                yaw = 0.0
            seed, e = solve(m, d, p, yaw, seed, full)
            worst_ik = max(worst_ik, e)
            lock = locked if name not in ("unlock", "lock") else (1 - u if name == "unlock" else u)
            frames.append((seed.copy(), tool if name != "unlock" else "A", float(lock)))
        now += dur
    q = np.array([f[0] for f in frames])
    dt = 1 / fps
    v = np.gradient(q, dt, axis=0)
    acc = np.gradient(v, dt, axis=0)
    limit = np.array(arm["limit"], float)
    use = []
    tool_geom, tool_body = m.geom("tool_mass").id, m.body("click").id
    with_tool = (m.body_mass[tool_body], m.body_ipos[tool_body].copy(), m.body_inertia[tool_body].copy())
    for i in range(len(q)):
        has = frames[i][1] is not None
        m.body_mass[tool_body] = with_tool[0] if has else arm["click"]
        d.qpos[:], d.qvel[:], d.qacc[:] = q[i], v[i], acc[i]
        m.dof_damping[:], m.dof_frictionloss[:] = 0, 0
        mujoco.mj_inverse(m, d)
        use.append(np.abs(d.qfrc_inverse[:len(limit)]) / limit)
    m.body_mass[tool_body] = with_tool[0]
    use = np.array(use)
    geoms = [g for g in range(m.ngeom) if m.geom_type[g] == mujoco.mjtGeom.mjGEOM_MESH and m.geom_contype[g] == 0 or (key == "rebot" and m.geom_type[g] == 7 and "colored" in m.mesh(m.geom_dataid[g]).name)]
    scene = {"fps": 25, "meshes": [], "frames": [], "marks": marks, "dock": [list(a), list(b)], "work": list(work)}
    for g in geoms:
        k = m.geom_dataid[g]
        scene["meshes"].append({"name": m.mesh(k).name, "material": m.material(m.geom_matid[g]).name if m.geom_matid[g] >= 0 else "", "rgba": m.geom_rgba[g].tolist(),
                                "vert": (m.mesh_vertadr[k].item(), m.mesh_vertnum[k].item()), "face": (m.mesh_faceadr[k].item(), m.mesh_facenum[k].item())})
    for i in range(0, len(q), 4):
        d.qpos[:] = q[i]
        mujoco.mj_kinematics(m, d)
        s = m.site("face").id
        scene["frames"].append({"geoms": [[*d.geom_xpos[g].round(5).tolist(), *d.geom_xmat[g].round(5).tolist()] for g in geoms],
                                "click": [*d.site_xpos[s].round(5).tolist(), *d.site_xmat[s].round(5).tolist()], "tool": frames[i][1], "lock": round(frames[i][2], 3)})
    result = {"arm": key, "size": arm["size"], "tool_kg": arm["tool"], "click_kg": arm["click"], "swap_seconds": round(sum(x["end"] - x["start"] for x in marks if x["name"] not in ("travel", "back to work")), 2),
              "whole_trip_seconds": round(now, 2), "ik_error_mm": round(worst_ik, 4), "peak_torque_share": {m.joint(i).name: round(float(use[:, i].max()), 3) for i in range(len(limit))}}
    return m, scene, result


if __name__ == "__main__":
    out, roots, keys = Path(sys.argv[1]), sys.argv[2].split(","), sys.argv[3].split(",")
    for key in keys:
        m, scene, result = run(key, roots)
        (out / f"{key}.json").write_text(json.dumps(scene))
        np.savez_compressed(out / f"{key}_mesh.npz", vert=m.mesh_vert, face=m.mesh_face)
        (HERE / "results").mkdir(exist_ok=True)
        (HERE / "results" / f"arm_{key}.json").write_text(json.dumps(result, indent=1) + "\n")
        print(json.dumps(result))
