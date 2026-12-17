import json
from pathlib import Path

from PIL import Image


folder = Path(__file__).resolve().parents[1] / "evidence/accessibility"
samples = json.loads((folder / "contrast-samples.json").read_text(encoding="utf-8"))


def luminance(rgb):
    linear = [channel / 255 / 12.92 if channel / 255 <= .04045
              else ((channel / 255 + .055) / 1.055) ** 2.4 for channel in rgb]
    return sum(value * weight for value, weight in zip(linear, (.2126, .7152, .0722)))


for sample in samples:
    rgb = sample["foreground"]
    fore = luminance(rgb)
    original = Image.open(folder / (sample["file"] + ".png")).convert("RGB")
    background = Image.open(folder / (sample["file"] + "-background.png")).convert("RGB")
    ratios = []
    for left, right in zip(original.get_flattened_data(), background.get_flattened_data()):
        if left == right or sum(abs(a - b) for a, b in zip(left, rgb)) > 10:
            continue
        back = luminance(right)
        ratios.append((max(fore, back) + .05) / (min(fore, back) + .05))
    sample["pixels"] = len(ratios)
    sample["minimum"] = round(min(ratios), 2) if ratios else None
(folder / "contrast-results.json").write_text(json.dumps(samples, indent=2) + "\n", encoding="utf-8")
