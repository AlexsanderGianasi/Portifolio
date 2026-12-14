"""Collect visual differences and image sizes for the local performance audit."""

from hashlib import sha256
import json
import math
from pathlib import Path

from PIL import Image, ImageChops, ImageStat


AUDIT = Path(__file__).resolve().parents[1]
ROOT = AUDIT.parents[2]
DATA = AUDIT / "data"
PUBLIC = ROOT / "public"
BEFORE = AUDIT / "evidence" / "before"
AFTER = AUDIT / "evidence" / "after"


def image_info(path: Path) -> dict:
    with Image.open(path) as image:
        return {
            "file": path.relative_to(ROOT).as_posix(),
            "width": image.width,
            "height": image.height,
            "format": image.format,
            "alpha": "A" in image.getbands(),
            "bytes": path.stat().st_size,
        }


def difference(before: Path, after: Path) -> dict:
    with Image.open(before) as first, Image.open(after) as second:
        original = flatten(first)
        variant = flatten(second)
        aligned = original.size == variant.size
        if not aligned:
            original = original.resize(variant.size, Image.Resampling.LANCZOS)
        difference = ImageChops.difference(original, variant)
        stats = ImageStat.Stat(difference)
        mean = sum(stats.mean) / len(stats.mean)
        mse = sum(value ** 2 for value in stats.rms) / len(stats.rms)
        return {
            "sameDimensions": aligned,
            "meanChannelDelta": round(mean, 3),
            "psnrDb": round(10 * math.log10(255 ** 2 / mse), 2) if mse else None,
        }


def flatten(image: Image.Image) -> Image.Image:
    rgba = image.convert("RGBA")
    background = Image.new("RGBA", image.size, (13, 13, 22, 255))
    return Image.alpha_composite(background, rgba).convert("RGB")


assets = []
for png in sorted((PUBLIC / "projects/padaria/images").glob("*.png")):
    webp = PUBLIC / "images/projects/bella-massa/optimized" / png.with_suffix(".webp").name
    assets.append({"previous": image_info(png), "derived": image_info(webp), "comparison": difference(png, webp)})
for previous, derived in (
    ("journey/ai.webp", "services/ai-800.webp"),
    ("contact/hero-1152.webp", "contact/hero-800.webp"),
):
    old_path = PUBLIC / "images" / previous
    new_path = PUBLIC / "images" / derived
    assets.append({"previous": image_info(old_path), "derived": image_info(new_path), "comparison": difference(old_path, new_path)})

duplicates = []
for copy, source in (("capa.png", "hero-bread.png"), ("vitrine.png", "gallery-1.png")):
    first = PUBLIC / "images/projects/bella-massa" / copy
    second = PUBLIC / "projects/padaria/images" / source
    duplicates.append({
        "catalog": first.relative_to(ROOT).as_posix(),
        "demo": second.relative_to(ROOT).as_posix(),
        "identical": sha256(first.read_bytes()).digest() == sha256(second.read_bytes()).digest(),
    })

visuals = {}
for image in sorted(BEFORE.glob("*.jpg")):
    final = AFTER / image.name
    if final.exists():
        visuals[image.name] = difference(image, final)

for name, data in (("asset-analysis", {"assets": assets, "duplicates": duplicates}), ("visual-comparison", visuals)):
    (DATA / (name + ".json")).write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
