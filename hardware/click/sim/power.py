import json
from pathlib import Path

import numpy as np

LIMIT = 3.88
RATING = 2.0


def pin_share(trials=200000, seed=1):
    rng = np.random.default_rng(seed)
    r = rng.uniform(5e-3, 20e-3, (trials, 4))
    g = 1 / r
    share = g / g.sum(1, keepdims=True)
    worst = share.max(1) * LIMIT
    return {"limit_A": LIMIT, "average_per_pin_A": LIMIT / 4, "busiest_pin_typical_A": round(float(np.median(worst)), 2), "busiest_pin_99_percent_A": round(float(np.quantile(worst, .99)), 2),
            "busiest_pin_worst_A": round(float(worst.max()), 2), "current_where_99_percent_stay_under_rating_A": round(float(RATING / np.quantile(share.max(1), .99)), 2)}


def connect(tool_cap, ramp, load, dt=1e-6, end=20e-3):
    t = np.arange(0, end, dt)
    v = np.zeros_like(t)
    i = np.zeros_like(t)
    for k in range(1, len(t)):
        target = min(24.0, 24.0 * t[k] / ramp) if ramp else 24.0
        draw = load * v[k - 1] / 24.0
        want = (target - v[k - 1]) * tool_cap / dt + draw
        i[k] = np.clip(want, 0, LIMIT if ramp else (target - v[k - 1]) / 0.06 + draw)
        v[k] = v[k - 1] + (i[k] - draw) * dt / tool_cap
    return t, v, i


def unplug(tool_cap, load_w=20.0):
    fall = 24.0 * tool_cap / (load_w / 24.0)
    return round(fall * 1e3, 1)


if __name__ == "__main__":
    ramp = 20.8e3 * 24 * 10e-9
    cap = 104.7e-6
    t, v, i = connect(cap, ramp, 0.5)
    _, _, hard = connect(cap, 0, 0.5, dt=2e-7, end=1e-3)
    gap_mm, speed = 0.6, 50.0
    out = {"pins": pin_share(), "soft_start_ms": round(ramp * 1e3, 2), "peak_inrush_with_soft_start_A": round(float(i.max()), 2), "peak_inrush_plugged_in_live_A": round(float(hard.max())),
           "power_gone_before_power_pins_open_ms": round(gap_mm / speed * 1e3, 1), "tool_rail_empty_after_ms_at_20W": unplug(cap)}
    here = Path(__file__).parent / "results"
    here.mkdir(exist_ok=True)
    (here / "power.json").write_text(json.dumps(out, indent=1) + "\n")
    print(json.dumps(out, indent=1))
