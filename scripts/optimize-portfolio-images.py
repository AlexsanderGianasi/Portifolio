"""Regenerate published WebP derivatives with Pillow from reviewed public assets."""

from hashlib import sha256
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
DEMO = PUBLIC / "projects" / "padaria" / "images"
BAKERY = PUBLIC / "images" / "projects" / "bella-massa" / "optimized"
MANIFEST = ROOT / "projects" / "padaria" / "optimized-images.json"


def webp(source: Path, target: Path, width: int | None = None) -> None:
    with Image.open(source) as original:
        image = original
        if width:
            height = round(original.height * width / original.width)
            image = original.resize((width, height), Image.Resampling.LANCZOS)
        target.parent.mkdir(parents=True, exist_ok=True)
        options = {"quality": 87, "method": 6, "exact": True}
        if profile := original.info.get("icc_profile"):
            options["icc_profile"] = profile
        image.save(target, format="WEBP", **options)


def main() -> None:
    entries = []
    for source in sorted(DEMO.glob("*.png")):
        target = BAKERY / (source.stem + ".webp")
        webp(source, target)
        entries.append({"file": source.name, "sha256": sha256(source.read_bytes()).hexdigest()})

    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(entries, indent=2) + "\n", encoding="utf-8")

    webp(PUBLIC / "images/services/ai-original.png", PUBLIC / "images/services/ai-800.webp", 800)
    webp(PUBLIC / "images/contact/hero-1152.webp", PUBLIC / "images/contact/hero-800.webp", 800)


if __name__ == "__main__":
    main()
