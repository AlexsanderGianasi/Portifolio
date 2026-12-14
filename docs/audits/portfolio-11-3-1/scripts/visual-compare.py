import json
from pathlib import Path

from PIL import Image, ImageChops

audit = Path(__file__).resolve().parent.parent
evidence = audit / "evidence"
results = []
for before in sorted((evidence / "before").glob("*.png")):
    after = evidence / "after" / before.name
    if not after.exists():
        results.append({"case": before.stem, "status": "missing_after"})
        continue
    with Image.open(before) as reference, Image.open(after) as candidate:
        if reference.size != candidate.size:
            results.append({"case": before.stem, "status": "dimensions_differ"})
            continue
        diff = ImageChops.difference(reference.convert("RGB"), candidate.convert("RGB"))
        red, green, blue = diff.split()
        mask = ImageChops.lighter(ImageChops.lighter(red, green), blue)
        changed = reference.width * reference.height - mask.histogram()[0]
        results.append({"case": before.stem, "changedPixels": changed,
                        "changedFraction": changed / (reference.width * reference.height),
                        "diffBounds": diff.getbbox()})
output = {"mode": "Edge, initial viewport, prefers-reduced-motion", "results": results}
(audit / "data" / "visual-comparison.json").write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
