import json
import sys
from math import cos, pi, radians, sin, tan
from pathlib import Path

sys.path.append(str(Path(__file__).parent.parent / "cad"))
from importlib import util

spec = util.spec_from_file_location("click_cad", Path(__file__).parent.parent / "cad" / "lock.py")
cad = util.module_from_spec(spec)
sys.modules["click_cad"] = cad
spec.loader.exec_module(cad)

E_STAR = 115e9
HERTZ_LIMIT = 4.2e9
MU = 0.12
TAPER = 3.0
GROOVE = 45.0
SHEAR = 79.3e9


def hertz(force, radius):
    return (6 * force * E_STAR ** 2 / (pi ** 3 * radius ** 2)) ** (1 / 3)


def ball_limit(radius):
    return HERTZ_LIMIT ** 3 * pi ** 3 * radius ** 2 / (6 * E_STAR ** 2)


def spring(size, wire=2.0e-3, turns=4.0, free=20.0e-3):
    d = 2 * (size.bore_r + 1.2) * 1e-3
    k = SHEAR * wire ** 4 / (8 * d ** 3 * turns)
    locked = (17.3 - 3.2) * 1e-3
    return k, k * (free - locked), k * (free - locked + cad.STROKE * 1e-3)


def report(size, tool_kg, com, accel):
    r = size.ball_d / 2 * 1e-3
    per_ball = ball_limit(r)
    pull_limit = size.balls * per_ball * sin(radians(GROOVE))
    k, locked, released = spring(size)
    weight = tool_kg * (9.81 + accel)
    tip = tool_kg * accel * com
    arm = size.half * 1e-3
    pull = weight + tip / arm
    two_ball_pull = 2 * per_ball * sin(radians(GROOVE))
    lead, pitch_r = 0.7e-3, 1.84e-3
    lam = lead / (2 * pi * pitch_r)
    torque = released * 1.3 * pitch_r * (lam + 0.2)
    turns = cad.STROKE * 1e-3 / lead
    return {
        "size": size.name, "ball_mm": size.ball_d, "balls": size.balls,
        "max_pull_before_ball_dents_N": round(pull_limit), "max_pull_if_only_two_balls_touch_N": round(two_ball_pull),
        "worst_pull_in_use_N": round(pull), "case": {"tool_kg": tool_kg, "accel_m_s2": accel, "centre_of_mass_mm": round(com * 1000)},
        "margin_all_balls": round(pull_limit / pull, 1), "margin_two_balls": round(two_ball_pull / pull, 1),
        "ball_stress_in_use_GPa": round(hertz(pull / 2 / sin(radians(GROOVE)), r) / 1e9, 2),
        "stays_locked_with_no_power": tan(radians(TAPER)) < MU, "taper_slope": round(tan(radians(TAPER)), 3), "friction": MU,
        "spring_N_per_mm": round(k / 1000, 2), "spring_locked_N": round(locked, 1), "spring_released_N": round(released, 1),
        "motor_torque_needed_mNm": round(torque * 1000, 1), "screw_turns": turns, "release_seconds_at_700_rpm": round(turns / 700 * 60, 2),
    }


def screwdriver(size, torque=5.0):
    span = (cad.WIDTH - 20) * 1e-3
    force = torque / span
    return {"torque_Nm": torque, "force_per_pin_N": round(force, 1), "pin_shear_MPa": round(force / (pi * 9e-6) / 1e6, 1)}


if __name__ == "__main__":
    rows = [report(cad.L, 2.4, 0.12, 15.0), report(cad.M, 0.6, 0.10, 10.0)]
    out = {"locks": rows, "screwdriver": screwdriver(cad.L)}
    (Path(__file__).parent / "results").mkdir(exist_ok=True)
    (Path(__file__).parent / "results" / "lock.json").write_text(json.dumps(out, indent=1) + "\n")
    print(json.dumps(out, indent=1))
