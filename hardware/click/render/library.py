import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from studio import *

fresh()


def named(root, parts):
    root["part"] = root.name
    for k, o in parts.items():
        o["part"] = k
    return root


for size in "lm":
    root = empty(f"click_{size}")
    looks = {"body": "graphite", "tool plate": "silver"} if size == "l" else {"body": "graphite", "tool plate": "white plastic"}
    parts = group(f"click_{size}", looks=looks, parent=root)
    for b in ("robot_board", "tool_board"):
        o = board(b, root)
        seat(o, size.upper())
        parts[b.replace("_", " ") + " set"] = o
    named(root, parts)

root = empty("click_s")
parts = group("click_s", parent=root)
for b in ("mini_robot_board", "mini_tool_board"):
    o = board(b, root)
    seat(o, "S")
    parts[b.replace("_", " ") + " set"] = o
named(root, parts)

root = empty("click_twin")
named(root, group("click_twin", parent=root))
for size in "lms":
    for kind in ("gripper", "suction", "screwdriver"):
        root = empty(f"{kind}_{size}")
        named(root, tool(kind, size, root))
for size in "lm":
    root = empty(f"fork_{size}")
    named(root, group(f"fork_{size}", parent=root))
for b in ("robot_board", "tool_board", "mini_robot_board", "mini_tool_board"):
    o = board(b)
    o.name = f"{b}_only"
    o["part"] = o.name
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(WORK / "lib.blend"))
print("ROOTS", [o.name for o in bpy.data.objects if o.parent is None])
