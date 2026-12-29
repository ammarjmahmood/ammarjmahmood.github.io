set -e
cd "$(dirname "$0")"
export KICAD6_3DMODEL_DIR=/usr/share/kicad/3dmodels KICAD7_3DMODEL_DIR=/usr/share/kicad/3dmodels
for b in "$@"; do
  mkdir -p "$b/gerbers"
  layers="F.Cu,B.Cu,F.Mask,B.Mask,F.SilkS,B.SilkS,F.Paste,B.Paste,Edge.Cuts"
  case "$b" in mini*) ;; *) layers="F.Cu,In1.Cu,In2.Cu,B.Cu,F.Mask,B.Mask,F.SilkS,B.SilkS,F.Paste,B.Paste,Edge.Cuts" ;; esac
  kicad-cli pcb export gerbers -o "$b/gerbers/" --layers "$layers" "$b/$b.kicad_pcb" > /dev/null
  kicad-cli pcb export drill -o "$b/gerbers/" "$b/$b.kicad_pcb" > /dev/null
  kicad-cli pcb export pos -o "$b/positions.csv" --format csv --units mm "$b/$b.kicad_pcb" > /dev/null
  kicad-cli pcb export step --subst-models --force -o "$b/$b.step" "$b/$b.kicad_pcb" > /dev/null || echo "step failed $b"
  ls "$b/gerbers" | wc -l
done
