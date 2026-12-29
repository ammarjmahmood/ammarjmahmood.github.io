import subprocess
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from scenes import *

FPS = 20
PAPER = "0xe4e4e0"


def swap(key):
    def go():
        _, data, update, _ = swap_scene(key)
        dress(key)
        floor(0)
        n = int(len(data["frames"]) / 25 * FPS)
        return n, lambda i: update(int(i * 25 / FPS))
    return go


def between(t, a, b):
    return ease((t - a) / (b - a))


def lock():
    R = opened()
    p, update = lock_scene(R)
    floor(-1.2)
    lights((0, -1, 0), 4, 0.9)
    camera((2.0, -4.9, 1.1), (0, 0, .3), 62)

    def at(i):
        t = i / FPS
        release = between(t, .4, 1.25) - between(t, 3.0, 3.85)
        rise = 34 * (between(t, 1.35, 1.95) - between(t, 2.3, 2.9))
        update(release, rise)
    return int(4.2 * FPS), at


def build():
    R = opened()
    _, _, update = explode_l(R, 1.0)
    floor(-3.8)
    lights((0, 0, 0), 6, 0.8)
    camera((8.5, -9.2, 2.6), (.3, 0, -.24), 50)
    return int(5.0 * FPS), lambda i: update(1 - between(i / FPS, .4, 2.4) + between(i / FPS, 3.2, 4.9))


def twin():
    R = opened()
    _, _, _, update = twin_scene(R, ("gripper", "screwdriver"))
    floor(-2.1)
    lights((0, 0, 0), 4.5, 0.8)
    camera((5.4, -6.2, 1.9), (.4, 0, -.32), 52)

    def at(i):
        t = i / FPS
        turn = between(t, .5, 1.3) + between(t, 2.3, 3.1)
        pin = between(t, .3, .5) - between(t, 1.3, 1.5) + between(t, 2.1, 2.3) - between(t, 3.1, 3.3)
        update(math.pi * turn, pin)
    return int(3.6 * FPS), at


CLIPS = {"lock": lock, "build": build, "twin_turn": twin, "swap_ur5e": swap("ur5e"), "swap_so101": swap("so101"), "swap_rebot": swap("rebot")}

if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 2:]
    w, h, samples, out = int(args[0]), int(args[1]), int(args[2]), Path(args[3])
    for name in args[4:] or CLIPS:
        t = time.time()
        n, update = CLIPS[name]()
        setup(w, h, samples)
        look = bpy.context.scene.cycles
        look.max_bounces, look.denoising_quality, look.denoising_prefilter = 4, "FAST", "FAST"
        folder = out / name
        folder.mkdir(parents=True, exist_ok=True)
        for i in range(n):
            f = folder / f"{i:04d}.png"
            if not f.exists():
                update(i)
                shoot(f)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color={PAPER}:s={w}x{h}:r={FPS}", "-framerate", str(FPS), "-i", str(folder / "%04d.png"), "-filter_complex",
                        "[0][1]overlay=shortest=1,format=yuv420p", "-c:v", "libx264", "-crf", "25", "-preset", "slow", "-movflags", "+faststart", "-an", str(out / f"{name}.mp4")], check=True)
        print("DONE", name, n, "frames", round(time.time() - t, 1), flush=True)
