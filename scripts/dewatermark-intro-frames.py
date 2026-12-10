"""Legacy patch remover — prefer scripts/rebuild-intro-frames-1080.py."""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]

def dewatermark(im: Image.Image) -> Image.Image:
    w, h = im.size
    # Gemini sparkle — bottom-right (tuned for 1920×1080).
    x0 = int(w * 0.93)
    y0 = int(h * 0.88)
    x1 = w
    y1 = h
    sw, sh = x1 - x0, y1 - y0
    # Clone dark water from the same row, left of the logo.
    src_x1 = max(0, x0 - int(w * 0.02))
    src_x0 = max(0, src_x1 - sw)
    patch = im.crop((src_x0, y0, src_x1, y1))
    if patch.size != (sw, sh):
        patch = patch.resize((sw, sh), Image.Resampling.LANCZOS)
    patch = patch.filter(ImageFilter.GaussianBlur(radius=2.4))
    out = im.copy()
    out.paste(patch, (x0, y0))
    return out


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--force",
        action="store_true",
        help="Allow destructive corner rectangle patch (not recommended)",
    )
    parser.add_argument(
        "folder",
        nargs="?",
        default=str(ROOT / "public" / "desk" / "intro-frames-1080"),
    )
    args = parser.parse_args()
    if not args.force:
        print(
            "Refusing to run: this script pastes a large bottom-right rectangle and "
            "ruins frames. Use: python scripts/rebuild-intro-frames-1080.py",
            file=sys.stderr,
        )
        return 2
    folder = Path(args.folder)
    paths = sorted(folder.glob("frame_*.jpg"))
    if not paths:
        print(f"No frames in {folder}", file=sys.stderr)
        return 1
    for i, path in enumerate(paths, 1):
        im = Image.open(path).convert("RGB")
        dewatermark(im).save(path, "JPEG", quality=88, subsampling=0, optimize=True)
        if i % 25 == 0 or i == len(paths):
            print(f"{i}/{len(paths)}")
    print(f"Dewatermarked {len(paths)} frames in {folder}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())