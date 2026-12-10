"""Publish intro frames from zip PNGs — originals only (watermark kept), no retouching."""
from __future__ import annotations

import shutil
import sys
import zipfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC_ZIP = Path(r"C:\Users\niles\Downloads\frames.zip")
SRC_DIR = ROOT / "public" / "desk" / "_intro-src"
OUT_NATIVE = ROOT / "public" / "desk" / "intro-frames-native"
OUT_1080 = ROOT / "public" / "desk" / "intro-frames-1080"
FRAME_COUNT = 150
SRC_W, SRC_H = 1280, 720
OUT_W, OUT_H = 1920, 1080
JPEG_QUALITY = 98


def ensure_sources() -> Path:
    pngs = list(SRC_DIR.rglob("frame_*.png"))
    if pngs:
        return pngs[0].parent
    SRC_DIR.mkdir(parents=True, exist_ok=True)
    if SRC_ZIP.is_file():
        with zipfile.ZipFile(SRC_ZIP, "r") as zf:
            zf.extractall(SRC_DIR)
    folder = next(SRC_DIR.rglob("frame_001.png"), None)
    if not folder:
        raise FileNotFoundError(f"No frame_001.png under {SRC_DIR} or {SRC_ZIP}")
    return folder.parent


def main() -> int:
    src_folder = ensure_sources()
    OUT_NATIVE.mkdir(parents=True, exist_ok=True)
    OUT_1080.mkdir(parents=True, exist_ok=True)

    for folder, glob in ((OUT_NATIVE, "frame_*.png"), (OUT_1080, "frame_*.jpg")):
        for old in folder.glob(glob):
            old.unlink()

    paths = sorted(src_folder.glob("frame_*.png"))[:FRAME_COUNT]
    if len(paths) < FRAME_COUNT:
        print(f"Expected {FRAME_COUNT} PNGs, found {len(paths)}", file=sys.stderr)
        return 1

    for i, path in enumerate(paths, 1):
        shutil.copy2(path, OUT_NATIVE / path.name)
        im = Image.open(path).convert("RGB")
        if im.size != (SRC_W, SRC_H):
            im = im.resize((SRC_W, SRC_H), Image.Resampling.LANCZOS)
        im = im.resize((OUT_W, OUT_H), Image.Resampling.LANCZOS)
        im.save(
            OUT_1080 / f"{path.stem}.jpg",
            "JPEG",
            quality=JPEG_QUALITY,
            subsampling=0,
            optimize=True,
        )
        if i % 25 == 0 or i == len(paths):
            print(f"{i}/{len(paths)}")

    print(f"Native PNGs (unchanged): {OUT_NATIVE}")
    print(f"1080p JPEG (q={JPEG_QUALITY}, Lanczos upscale only): {OUT_1080}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())