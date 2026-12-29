import json
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np

REACH = 0.8
PICK = 0.55
PLACE = 1.05
SWAP = {"CLICK": 5.1, "CLICK Twin": 0.8, "One fixed tool": None}
TWIN_HIDDEN = 0.7


def shift(kind, belt, gap, share_b, seed, seconds=1800.0, batch=1):
    rng = np.random.default_rng(seed)
    n = int(seconds * belt / gap)
    enter = np.cumsum(rng.exponential(0.5 * gap, n) + 0.5 * gap) / belt
    if batch > 1:
        need = np.repeat(rng.random(n // batch + 1) < share_b, batch)[:n].astype(int)
    else:
        need = (rng.random(n) < share_b).astype(int)
    leave = enter + REACH / belt
    done = np.zeros(n, bool)
    now, tool, swaps, first = 0.0, 0, 0, 0
    while first < n and now < seconds:
        while first < n and (done[first] or leave[first] < now + PICK):
            first += 1
        if first >= n:
            break
        k, seen = first, []
        while k < n and enter[k] <= now:
            if not done[k] and leave[k] >= now + PICK:
                seen.append(k)
            k += 1
        if not seen:
            now = enter[first]
            continue
        same = [i for i in seen if need[i] == tool]
        cost = SWAP[kind]
        if kind == "CLICK Twin":
            pick = seen[0]
            extra = max(0.0, cost - TWIN_HIDDEN) if need[pick] != tool else 0.0
        elif kind == "CLICK":
            other = [i for i in seen if need[i] != tool]
            if same and not (len(other) > 2 * len(same) + 2):
                pick, extra = same[0], 0.0
            else:
                late = [i for i in other if leave[i] >= now + cost + PICK]
                pick, extra = (late[0] if late else other[0]), cost
        else:
            if not same:
                later = [enter[i] for i in range(k, n) if need[i] == tool][:1]
                now = max(now + 0.05, later[0]) if later else seconds
                continue
            pick, extra = same[0], 0.0
        if need[pick] != tool:
            tool = int(need[pick])
            swaps += 1
        now += extra
        if leave[pick] < now + PICK:
            continue
        done[pick] = True
        now += PICK + PLACE
    seen_all = enter < seconds - REACH / belt
    return done[seen_all].mean(), seen_all.sum() / seconds * 60, swaps / seconds * 60


def cell(job):
    kind, belt, gap, share, batch = job
    r = np.array([shift(kind, belt, gap, share, s, batch=batch) for s in range(8)])
    return {"kind": kind, "belt_m_s": belt, "parts_per_minute": round(float(r[:, 1].mean()), 1), "share_b": share, "batch": batch, "picked": round(float(r[:, 0].mean()), 4), "swaps_per_minute": round(float(r[:, 2].mean()), 2)}


def timing():
    rows = []
    for name, delay in (("FAST pin straight to the tool", 30e-6), ("CAN message", 1e-3), ("Wi Fi message", 20e-3)):
        rows.append({"path": name, "delay_ms": delay * 1e3, "blur_or_miss_mm": {str(v): round(v * delay * 1e3, 3) for v in (0.1, 0.25, 0.5, 1.0)}})
    return rows


if __name__ == "__main__":
    kinds = list(SWAP)
    jobs = [(k, 0.15, 0.15 * 60 / rate, 0.3, 1) for k in kinds for rate in (6, 10, 14, 18, 22, 26, 30, 34, 38)]
    jobs += [(k, 0.15, 0.15 * 60 / 26, 0.3, b) for k in kinds for b in (1, 5, 10, 25, 50, 100, 200)]
    with Pool(4) as pool:
        rows = pool.map(cell, jobs)
    out = {"assumed": {"reach_along_belt_m": REACH, "pick_seconds": PICK, "place_seconds": PLACE, "swap_seconds": SWAP, "belt_m_s": 0.15}, "rate": rows[:27], "batch": rows[27:], "timing": timing()}
    here = Path(__file__).parent / "results"
    (here / "conveyor.json").write_text(json.dumps(out, indent=1) + "\n")
    for r in rows:
        print(r["kind"], r["parts_per_minute"], "batch", r["batch"], "picked", r["picked"], "swaps", r["swaps_per_minute"])
    print(json.dumps(out["timing"]))
