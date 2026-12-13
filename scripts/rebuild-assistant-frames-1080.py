"""Build desk assistant FAB frames (separate from guest lotus intro)."""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_VIDEO = Path(
    r"C:\Users\niles\Downloads"
    r"\authenticated_video_99ca864a78b94c3103b855c1145eda8a0a7cf41cae0609a529cd7057f07f815a.MP4"
)
SRC_DIR = ROOT / "public" / "desk" / "_assistant-src"
OUT_NATIVE = ROOT / "public" / "desk" / "assistant-frames-native"
OUT_1080 = ROOT / "public" / "desk" / "assistant-frames-1080"
FRAME_COUNT = 150
SRC_W, SRC_H = 1280, 720
OUT_W, OUT_H = 1920, 1080
JPEG_QUALITY = 98


def video_duration_sec(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return max(float(out), 0.001)


def extract_from_video(video: Path) -> None:
    if not video.is_file():
        raise FileNotFoundError(video)
    SRC_DIR.mkdir(parents=True, exist_ok=True)
    for old in SRC_DIR.glob("frame_*.png"):
        old.unlink()
    duration = video_duration_sec(video)
    fps = FRAME_COUNT / duration
    pattern = str(SRC_DIR / "frame_%03d.png")
    subprocess.check_call(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "warning",
            "-i",
            str(video),
            "-vf",
            f"fps={fps}",
            "-frames:v",
            str(FRAME_COUNT),
            "-start_number",
            "1",
            pattern,
        ],
    )


def publish_jpegs() -> int:
    pngs = sorted(SRC_DIR.glob("frame_*.png"))
    if len(pngs) < FRAME_COUNT:
        print(f"Expected {FRAME_COUNT} PNGs in {SRC_DIR}, found {len(pngs)}", file=sys.stderr)
        return 1

    OUT_NATIVE.mkdir(parents=True, exist_ok=True)
    OUT_1080.mkdir(parents=True, exist_ok=True)
    for folder, glob in ((OUT_NATIVE, "frame_*.png"), (OUT_1080, "frame_*.jpg")):
        for old in folder.glob(glob):
            old.unlink()

    for i, path in enumerate(pngs[:FRAME_COUNT], 1):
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
        if i % 25 == 0 or i == FRAME_COUNT:
            print(f"{i}/{FRAME_COUNT}")

    print(f"Native: {OUT_NATIVE}")
    print(f"1080p:  {OUT_1080}")
    return 0


def main() -> int:
    video = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_VIDEO
    pngs = list(SRC_DIR.glob("frame_*.png"))
    if len(pngs) < FRAME_COUNT:
        print(f"Extracting {FRAME_COUNT} frames from {video}…")
        extract_from_video(video)
    return publish_jpegs()


if __name__ == "__main__":
    raise SystemExit(main())