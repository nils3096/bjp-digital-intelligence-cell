"""Swap saffron and green bands around the BJP disc (Indian flag order: saffron, white, green)."""
from __future__ import annotations

import math
from collections import deque
from pathlib import Path

from PIL import Image

SRC = Path(__file__).resolve().parents[1] / "public" / "desk" / "guest-card-modi-lotus.png"


def is_white(r: int, g: int, b: int, a: int) -> bool:
    return a > 200 and r > 200 and g > 200 and b > 200


def is_flag_green(r: int, g: int, b: int, a: int) -> bool:
    if a < 40:
        return False
    if r + g + b > 620:
        return False
    return g > 70 and g > r + 22 and g > b + 15


def is_flag_saffron(r: int, g: int, b: int, a: int) -> bool:
    if a < 40:
        return False
    if r + g + b > 620:
        return False
    return r > 110 and r >= g and g > 45 and b < 120


def flood_white_connected(
    px, w: int, h: int, sx: int, sy: int, seen: set[tuple[int, int]]
) -> set[tuple[int, int]]:
    if not (0 <= sx < w and 0 <= sy < h):
        return set()
    r, g, b, a = px[sx, sy]
    if not is_white(r, g, b, a):
        return set()
    out: set[tuple[int, int]] = set()
    q: deque[tuple[int, int]] = deque([(sx, sy)])
    while q:
        x, y = q.popleft()
        if (x, y) in seen:
            continue
        rr, gg, bb, aa = px[x, y]
        if not is_white(rr, gg, bb, aa):
            continue
        seen.add((x, y))
        out.add((x, y))
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen:
                q.append((nx, ny))
    return out


def main() -> None:
    img = Image.open(SRC).convert("RGBA")
    px = img.load()
    w, h = img.size
    logo_x_max = int(w * 0.58)

    seen: set[tuple[int, int]] = set()
    protected: set[tuple[int, int]] = set()
    # Seeds on the white disc behind the lotus (left of Modi).
    seeds = [
        (int(w * 0.19), int(h * 0.50)),
        (int(w * 0.22), int(h * 0.45)),
        (int(w * 0.22), int(h * 0.55)),
        (int(w * 0.25), int(h * 0.50)),
    ]
    for sx, sy in seeds:
        protected |= flood_white_connected(px, w, h, sx, sy, seen)

    if not protected:
        raise SystemExit("no white disc flood-fill region")

    cx = sum(x for x, _ in protected) / len(protected)
    cy = sum(y for _, y in protected) / len(protected)
    r_protect = max(math.hypot(x - cx, y - cy) for x, y in protected) + 42

    saffron_rgb = (237, 126, 28)
    green_rgb = (18, 136, 72)
    swapped = 0
    for y in range(h):
        for x in range(logo_x_max):
            if (x, y) in protected:
                continue
            if math.hypot(x - cx, y - cy) < r_protect:
                continue
            r, g, b, a = px[x, y]
            if is_flag_green(r, g, b, a):
                px[x, y] = (*saffron_rgb, a)
                swapped += 1
            elif is_flag_saffron(r, g, b, a):
                px[x, y] = (*green_rgb, a)
                swapped += 1

    img.save(SRC)
    print(
        f"wrote {SRC} ({swapped} px swapped, protect_r={r_protect:.0f}, white={len(protected)})"
    )


if __name__ == "__main__":
    main()