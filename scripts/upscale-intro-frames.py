"""Upscale 720p intro PNGs for full-screen canvas (cover downscale = sharp)."""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "desk" / "intro-frames"
PRESETS = {
    "1080": (1920, 1080),
    "4k": (3840, 2160),
    "8k": (7680, 4320),
}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--preset", choices=PRESETS, default="8k")
    parser.add_argument("--format", choices=("jpeg", "webp", "png"), default="jpeg")
    parser.add_argument("--quality", type=int, default=92)
    args = parser.parse_args()
    out_w, out_h = PRESETS[args.preset]
    out_dir = ROOT / "public" / "desk" / f"intro-frames-{args.preset}"
    out_dir.mkdir(parents=True, exist_ok=True)
    ext = {"jpeg": "jpg", "webp": "webp", "png": "png"}[args.format]

    paths = sorted(SRC.glob("frame_*.png"))
    if not paths:
        print(f"No frames in {SRC}", file=sys.stderr)
        return 1

    for i, path in enumerate(paths, 1):
        dest = out_dir / f"{path.stem}.{ext}"
        img = Image.open(path).convert("RGB")
        img = img.resize((out_w, out_h), Image.Resampling.LANCZOS)
        save_kw: dict = {}
        if args.format == "jpeg":
            save_kw = dict(quality=args.quality, subsampling=0, optimize=True)
        elif args.format == "webp":
            save_kw = dict(quality=args.quality, method=6)
        img.save(dest, format=args.format.upper(), **save_kw)
        if i % 10 == 0 or i == len(paths):
            print(f"{i}/{len(paths)} -> {dest.name}")

    print(f"Done: {out_dir} ({out_w}x{out_h} {args.format})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())