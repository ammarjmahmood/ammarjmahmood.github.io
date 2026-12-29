# CLICK

Automatic tool changer that lets robot arms swap grippers and screwdrivers, with cameras that always stay on.

Designed and simulated, not built yet. The write up is at https://ammarjmahmood.me/click/

| Folder | What is in it |
| --- | --- |
| `cad` | Parametric CAD in Python (build123d) and STEP files for S, M, L and Twin |
| `pcb` | Four KiCad boards with schematics, gerbers, drill files, positions, parts lists and rule check reports |
| `sim` | Lock strength, pin current, camera view, arm swaps, conveyor and Twin turn, with the results as JSON |
| `render` | Blender scripts for every picture and clip |
| `web` | Source of the 3D viewer |

## Run it

```
python cad/export.py out click_l click_m click_s click_twin
python sim/fit.py
python sim/view.py out
python sim/lock.py
python sim/power.py
python sim/conveyor.py
python sim/twin.py out
python sim/arms.py out folder_with_arm_models so101,rebot,ur5e
```

The arm simulation needs the makers' own models, which are not copied here: SO 101 from TheRobotStudio, reBot from Seeed Projects and the UR5e from MuJoCo Menagerie.

## Check before ordering parts

* TPS26631 shutdown pin levels, mode pin and current reading against its data sheet
* Spring pin height against the exact Mill Max part you buy
* The lock ring, plunger and balls need to be hardened to about 58 HRC
