"""Prepare mh-summary-notebook.png: copy source, transparent matte, drop corner watermark."""
from pathlib import Path
import shutil
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/desk/mh-summary-notebook.png"
DEFAULT_SRC = Path(
    r"C:\Users\niles\.cursor\projects\e-ws\assets\summary-0e7f15c5-7456-43cd-b642-8bb991eeb0a4.png",
)


def knock_matte_and_watermark(im: Image.Image) -> None:
    w, h = im.size
    px = im.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if r < 40 and g < 40 and b < 40:
                px[x, y] = (r, g, b, 0)
                continue
            if x > w * 0.84 and y > h * 0.88:
                if r > 195 and g > 195 and b > 195 and max(r, g, b) - min(r, g, b) < 28:
                    px[x, y] = (r, g, b, 0)


def main() -> None:
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SRC
    if not src.is_file():
        raise SystemExit(f"Source image not found: {src}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGBA")
    knock_matte_and_watermark(im)
    im.save(OUT, optimize=True)
    print(f"Wrote {OUT} from {src} ({im.size[0]}x{im.size[1]})")


if __name__ == "__main__":
    main()