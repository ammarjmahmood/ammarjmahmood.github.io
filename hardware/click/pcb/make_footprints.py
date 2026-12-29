from math import cos, radians, sin
from pathlib import Path

OUT = Path(__file__).parent / "click.pretty"
PITCH_X, PITCH_Y = 4.5, 5.0


def footprint(name, descr, pad):
    pads = []
    for i in range(16):
        pads.append(pad(i + 1, (i % 8) * PITCH_X, (i // 8) * PITCH_Y))
    x1, y1, x2, y2 = -2.2, -2.2, 7 * PITCH_X + 2.2, PITCH_Y + 2.2

    def rect(layer, width, grow=0.0):
        return (f'  (fp_rect (start {x1 - grow} {y1 - grow}) (end {x2 + grow} {y2 + grow}) '
                f'(stroke (width {width}) (type solid)) (fill none) (layer "{layer}"))')

    body = "\n".join([
        f'(footprint "{name}" (version 20221018) (generator click) (layer "F.Cu")',
        f'  (descr "{descr}")',
        f'  (attr {"through_hole" if "Spring" in name else "smd"})',
        f'  (fp_text reference "REF**" (at -4 2.5 90) (layer "F.SilkS") (effects (font (size 1 1) (thickness 0.15))))',
        f'  (fp_text value "{name}" (at 15.75 9) (layer "F.Fab") (effects (font (size 1 1) (thickness 0.15))))',
        rect("F.SilkS", 0.15), rect("F.CrtYd", 0.05, 0.25), rect("F.Fab", 0.1),
        f'  (fp_circle (center -2.9 -1.6) (end -2.65 -1.6) (stroke (width 0.3) (type solid)) (fill none) (layer "F.SilkS"))',
        *pads, ")"])
    (OUT / f"{name}.kicad_mod").write_text(body + "\n")


footprint("SpringPins_2x08", "16 spring pins, 2 A each, 4.5 x 5 mm grid, fitted from the bottom side",
          lambda n, x, y: f'  (pad "{n}" thru_hole circle (at {x} {y}) (size 2 2) (drill 1) (layers "*.Cu" "*.Mask"))')
footprint("LandingPads_2x08", "16 gold landing pads for spring pins, 4.5 x 5 mm grid",
          lambda n, x, y: f'  (pad "{n}" smd circle (at {x} {y}) (size 3 3) (layers "F.Cu" "F.Mask"))')


def ring(name, descr, attr, radius, spots):
    pads = "\n".join(spots)
    (OUT / f"{name}.kicad_mod").write_text("\n".join([
        f'(footprint "{name}" (version 20221018) (generator click) (layer "F.Cu")',
        f'  (descr "{descr}")', f"  (attr {attr})",
        f'  (fp_text reference "REF**" (at 0 {radius + 1}) (layer "F.Fab") (effects (font (size 1 1) (thickness 0.15))))',
        f'  (fp_text value "{name}" (at 0 {-radius - 1}) (layer "F.Fab") (effects (font (size 1 1) (thickness 0.15))))', pads, ")"]) + "\n")


def ring_at(i):
    a = radians(60 * i + 30)
    return round(8.5 * cos(a), 4), round(-8.5 * sin(a), 4)


ring("SpringPins_Ring6", "6 spring pins on a 17 mm circle", "through_hole", 11,
     [f'  (pad "{i + 1}" thru_hole circle (at {ring_at(i)[0]} {ring_at(i)[1]}) (size 1.9 1.9) (drill 1) (layers "*.Cu" "*.Mask"))' for i in range(6)])
ring("LandingPads_Ring6", "6 gold landing pads on a 17 mm circle", "smd", 11,
     [f'  (pad "{i + 1}" smd circle (at {ring_at(i)[0]} {ring_at(i)[1]}) (size 3.4 3.4) (layers "F.Cu" "F.Mask"))' for i in range(6)])
ring("ServoWires_3", "3 solder holes for a servo cable, 2.5 mm apart", "through_hole", 3,
     [f'  (pad "{i + 1}" thru_hole circle (at {2.5 * (i - 1)} 0) (size 1.8 1.8) (drill 1) (layers "*.Cu" "*.Mask"))' for i in range(3)])
