import csv
from collections import defaultdict
from pathlib import Path

from circuit import BOARDS

HERE = Path(__file__).parent

for name, parts in BOARDS.items():
    groups = defaultdict(list)
    for ref, (_, footprint, value, _) in parts.items():
        groups[(value, footprint.split(":")[1])].append(ref)
    with open(HERE / name / "bom.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Quantity", "Value", "Footprint", "References"])
        for (value, footprint), refs in sorted(groups.items(), key=lambda g: g[1][0]):
            w.writerow([len(refs), value, footprint, " ".join(refs)])
    print(name, len(parts), "parts", len(groups), "lines")
