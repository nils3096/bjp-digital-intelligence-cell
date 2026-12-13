"""Blend cultural MH collage with manifesto leaders. No lotus overlay."""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
COLLAGE = ROOT / "public" / "desk" / "maharashtra-collage-source.png"
MANIFESTO = ROOT / "public" / "desk" / "maharashtra-manifesto-source.png"
OUT = ROOT / "public" / "desk" / "maharashtra-landing.png"

LEADER_SCALE = 1.20


def is_matte_black(r: int, g: int, b: int, a: int) -> bool:
    return a > 0 and r < 18 and g < 18 and b < 18


def is_solid_map_orange(r: int, g: int, b: int, a: int) -> bool:
    return a > 80 and r > 200 and 70 < g < 145 and b < 40 and r > g + 60


def flood_matte_black(im: Image.Image) -> None:
    w, h = im.size
    px = im.load()
    seen = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def try_seed(x: int, y: int) -> None:
        if is_matte_black(*px[x, y]):
            seen[y][x] = True
            q.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and is_matte_black(*px[nx, ny]):
                seen[ny][nx] = True
                q.append((nx, ny))


def dilate_mask(mask: list[list[bool]], radius: int) -> list[list[bool]]:
    h = len(mask)
    w = len(mask[0]) if h else 0
    out = [row[:] for row in mask]
    for y in range(h):
        for x in range(w):
            if not mask[y][x]:
                continue
            for dy in range(-radius, radius + 1):
                for dx in range(-radius, radius + 1):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h:
                        out[ny][nx] = True
    return out


def people_protect_mask(im: Image.Image) -> list[list[bool]]:
    """Opaque portrait pixels, excluding the solid orange map fill."""
    w, h = im.size
    px = im.load()
    mask = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 160:
                continue
            if is_solid_map_orange(r, g, b, a):
                continue
            mask[y][x] = True
    return dilate_mask(mask, 3)


def is_spread_map_orange(r: int, g: int, b: int, a: int) -> bool:
    return a > 40 and r > 175 and g < 155 and b < 55 and r > g + 45 and r > b + 100


def remove_map_orange(im: Image.Image, protect: list[list[bool]]) -> int:
    w, h = im.size
    px = im.load()
    q: deque[tuple[int, int]] = deque()
    seen = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if protect[y][x]:
                continue
            if is_solid_map_orange(*px[x, y]):
                seen[y][x] = True
                q.append((x, y))
    cleared = 0
    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        cleared += 1
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1), (x + 1, y + 1), (x - 1, y - 1), (x + 1, y - 1), (x - 1, y + 1)):
            if not (0 <= nx < w and 0 <= ny < h) or seen[ny][nx] or protect[ny][nx]:
                continue
            if is_spread_map_orange(*px[nx, ny]):
                seen[ny][nx] = True
                q.append((nx, ny))
    return cleared


def is_logo_paint(r: int, g: int, b: int, a: int) -> bool:
    if a < 40:
        return False
    if r > 190 and g > 190 and b > 190:
        return True
    if g > 70 and g > r + 8 and r < 170:
        return True
    if r > 180 and 40 < g < 160 and b < 80 and r > g + 30:
        return True
    if r + g + b < 110 and max(r, g, b) < 70:
        return True
    return False


def lotus_disc_geometry(im: Image.Image) -> tuple[float, float, float] | None:
    w, h = im.size
    px = im.load()
    whites: list[tuple[int, int]] = []
    x0, x1 = int(w * 0.52), int(w * 0.68)
    y0, y1 = int(h * 0.52), int(h * 0.76)
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b, a = px[x, y]
            if a > 180 and r > 210 and g > 210 and b > 210:
                whites.append((x, y))
    if len(whites) < 80:
        return None
    cx = sum(x for x, _ in whites) / len(whites)
    cy = sum(y for _, y in whites) / len(whites)
    dists = sorted(((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 for x, y in whites)
    rad = dists[int(len(dists) * 0.99)] + 16
    return cx, cy, rad


def unprotect_logo_disc(im: Image.Image, protect: list[list[bool]]) -> None:
    """Logo hanging off the portraits should not be treated as clothing."""
    geo = lotus_disc_geometry(im)
    if not geo:
        return
    cx, cy, rad = geo
    w, h = im.size
    px = im.load()
    y_min = max(0, int(cy - rad - 2))
    y_max = min(h - 1, int(cy + rad + 2))
    x_min = max(0, int(cx - rad - 2))
    x_max = min(w - 1, int(cx + rad + 2))
    for y in range(y_min, y_max + 1):
        for x in range(x_min, x_max + 1):
            if (x - cx) ** 2 + (y - cy) ** 2 > rad * rad:
                continue
            r, g, b, a = px[x, y]
            if is_logo_paint(r, g, b, a):
                protect[y][x] = False


def inpaint_manifesto_lotus(im: Image.Image, protect: list[list[bool]]) -> int:
    """Cover the original roundel on clothing; drop it where it hangs off the portraits."""
    geo = lotus_disc_geometry(im)
    if not geo:
        return 0
    cx, cy, rad = geo
    w, h = im.size
    px = im.load()
    cleared = 0
    y_min = max(0, int(cy - rad - 2))
    y_max = min(h - 1, int(cy + rad + 2))
    x_min = max(0, int(cx - rad - 2))
    x_max = min(w - 1, int(cx + rad + 2))
    for y in range(y_min, y_max + 1):
        for x in range(x_min, x_max + 1):
            if (x - cx) ** 2 + (y - cy) ** 2 > rad * rad:
                continue
            r0, g0, b0, a0 = px[x, y]
            if a0 < 8:
                continue
            light_blue = b0 > 160 and g0 > 150 and 100 < r0 < 220 and b0 > r0 + 15
            if light_blue:
                continue
            if protect[y][x]:
                px[x, y] = (20, 18, 16, 255)
            else:
                px[x, y] = (0, 0, 0, 0)
            cleared += 1
    return cleared


def map_bottom_under_jacket(collage: Image.Image) -> int:
    w, h = collage.size
    px = collage.load()
    bottoms: list[int] = []
    for x in range(int(w * 0.38), int(w * 0.46)):
        for y in range(h - 1, -1, -1):
            if px[x, y][3] > 40:
                bottoms.append(y)
                break
    if not bottoms:
        return int(h * 0.76)
    bottoms.sort()
    return bottoms[len(bottoms) // 2]


def jacket_left_hem_y(im: Image.Image) -> int | None:
    """Lowest black vest pixel on Fadnavis's left side (the part on the map edge)."""
    w, h = im.size
    px = im.load()
    ys: list[int] = []
    for x in range(int(w * 0.37), int(w * 0.44)):
        for y in range(h - 1, -1, -1):
            r, g, b, a = px[x, y]
            if a > 80 and r < 55 and g < 55 and b < 55:
                ys.append(y)
                break
    if not ys:
        return None
    return max(ys)


def opaque_bbox(im: Image.Image, min_a: int = 180) -> tuple[int, int, int, int] | None:
    w, h = im.size
    px = im.load()
    min_x, min_y, max_x, max_y = w, h, 0, 0
    found = False
    for y in range(h):
        for x in range(w):
            if px[x, y][3] >= min_a:
                found = True
                min_x = min(min_x, x)
                min_y = min(min_y, y)
                max_x = max(max_x, x)
                max_y = max(max_y, y)
    if not found:
        return None
    return min_x, min_y, max_x + 1, max_y + 1


def scale_leaders(im: Image.Image, factor: float, jacket_target_y: int) -> Image.Image:
    w, h = im.size
    bbox = opaque_bbox(im)
    if not bbox:
        return im
    crop = im.crop(bbox)
    nw = max(1, int(crop.width * factor))
    nh = max(1, int(crop.height * factor))
    scaled = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    x = int((bbox[0] + bbox[2]) / 2 - nw / 2)
    y = int((bbox[1] + bbox[3]) / 2 - nh / 2)
    canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    canvas.alpha_composite(scaled, (x, y))
    hem = jacket_left_hem_y(canvas)
    if hem is not None:
        canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        canvas.alpha_composite(scaled, (x, y + (jacket_target_y - hem)))
    return canvas


def leader_alpha_mask(leaders: Image.Image) -> Image.Image:
    a = leaders.getchannel("A")
    return a.point(lambda v: 255 if v > 40 else 0)


def restore_collage_under_lotus_ghost(
    composed: Image.Image, collage: Image.Image, leaders: Image.Image
) -> int:
    """Put the map photo back where the old lotus ring still ghosts over it."""
    w, h = composed.size
    px = composed.load()
    bg = collage.load()
    lp = leaders.load()
    restored = 0
    x0, x1 = int(w * 0.48), int(w * 0.72)
    y0, y1 = int(h * 0.42), int(h * 0.78)
    for y in range(y0, y1):
        for x in range(x0, x1):
            lr, lg, lb, la = lp[x, y]
            cr, cg, cb, ca = bg[x, y]
            if ca < 20:
                # leftover dark ring on empty teal — just drop it
                if la > 0 and max(lr, lg, lb) < 90:
                    px[x, y] = (0, 0, 0, 0)
                    restored += 1
                continue
            shirt = la > 200 and lr > 175 and lg > 175 and lb > 175
            vest = la > 230 and lr < 45 and lg < 45 and lb < 45 and x < int(w * 0.54)
            blue = la > 200 and lb > 150 and lb >= lr
            if shirt or vest or blue:
                continue
            px[x, y] = (cr, cg, cb, ca)
            restored += 1
    return restored


def strip_orange_not_on_leaders(im: Image.Image, collage: Image.Image, leaders: Image.Image) -> int:
    w, h = im.size
    px = im.load()
    cg = collage.load()
    lp = leaders.load()
    cleared = 0
    for y in range(h):
        for x in range(w):
            if lp[x, y][3] > 40:
                continue
            r, g, b, a = px[x, y]
            leftover = a > 20 and r > 160 and g < 165 and b < 70 and r > g + 35 and r > b + 80
            if leftover and cg[x, y][3] < 30:
                px[x, y] = (0, 0, 0, 0)
                cleared += 1
    return cleared


def main() -> None:
    fg = Image.open(MANIFESTO).convert("RGBA")
    bg = Image.open(COLLAGE).convert("RGBA")
    w, h = fg.size
    bg = bg.resize((w, h), Image.Resampling.LANCZOS)
    flood_matte_black(bg)

    protect = people_protect_mask(fg)
    unprotect_logo_disc(fg, protect)
    orange = remove_map_orange(fg, protect)
    lotus = inpaint_manifesto_lotus(fg, protect)
    jacket_y = map_bottom_under_jacket(bg)
    leaders = scale_leaders(fg, LEADER_SCALE, jacket_y)

    composed = Image.alpha_composite(bg, leaders)
    leftover = strip_orange_not_on_leaders(composed, bg, leaders)
    ghost = restore_collage_under_lotus_ghost(composed, bg, leaders)

    composed.save(OUT, optimize=True)
    print(
        f"wrote {OUT} ({w}x{h}), lotus_inpaint={lotus}, orange={orange}, "
        f"leftover={leftover}, ghost={ghost}, jacket_y={jacket_y}"
    )


if __name__ == "__main__":
    main()
