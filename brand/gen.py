#!/usr/bin/env python3
"""Write every s5n brand file from the source grids. Nothing is drawn by hand.

usage: python3 brand/gen.py     (writes into static/; needs Pillow)

Sources: the 5 glyph and the size table below, the wordmark glyphs, and Gus's
sprites in brand/gus.json. PNGs are drawn at 8x and box-reduced, so
pieces on whole pixels stay crisp and only curves are smoothed.
"""
import json, os, struct, sys, io
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "static")

MINT, TILE, MINT_MID = "#3DD6B5", "#11161B", "#178F77"  # MINT_MID: >= 3:1 on dark and light browser chrome

GL = {
    "s": [".....", ".####", "#....", ".###.", "....#", "####.", "....."],
    "five": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
    "n": [".....", "####.", "#...#", "#...#", "#...#", "#...#", "....."],
}

# size: piece, gap, nudge (down, toward the optical centre), piece corner, tile corner
SIZES = {
    512: dict(c=40, g=6, nudge=5, cr=7, tr=115),
    192: dict(c=14, g=3, nudge=2, cr=2, tr=43),
    180: dict(c=14, g=2, nudge=2, cr=2, tr=40),
    32: dict(c=2, g=1, nudge=0, cr=0, tr=7),
    16: dict(c=2, g=0, nudge=0, cr=0, tr=0),
}

SPRITES = json.load(open(os.path.join(HERE, "gus.json")))
SS = 8  # supersample


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# ---- geometry -------------------------------------------------------------

def five_pieces(S):
    L = SIZES[S]
    w, h = 5 * L["c"] + 4 * L["g"], 7 * L["c"] + 6 * L["g"]
    x0, y0 = (S - w) // 2, (S - h) // 2 + L["nudge"]
    assert (S - w) % 2 == 0, f"{S}: left and right margins differ"
    for r, row in enumerate(GL["five"]):
        for c, b in enumerate(row):
            if b == "#":
                yield x0 + c * (L["c"] + L["g"]), y0 + r * (L["c"] + L["g"]), L["c"], L["cr"]


def squircle_path(S, r):
    k = r * 0.55
    return (f"M{r} 0H{S - r}C{S - r + k} 0 {S} {r - k} {S} {r}V{S - r}C{S} {S - r + k} {S - r + k} {S} {S - r} {S}"
            f"H{r}C{r - k} {S} 0 {S - r + k} 0 {S - r}V{r}C0 {r - k} {r - k} 0 {r} 0Z")


def squircle_poly(S, r, scale, steps=24):
    k = r * 0.55
    segs = [  # (start, c1, c2, end) for each corner, clockwise from top-right
        ((S - r, 0), (S - r + k, 0), (S, r - k), (S, r)),
        ((S, S - r), (S, S - r + k), (S - r + k, S), (S - r, S)),
        ((r, S), (r - k, S), (0, S - r + k), (0, S - r)),
        ((0, r), (0, r - k), (r - k, 0), (r, 0)),
    ]
    pts = []
    for p0, p1, p2, p3 in segs:
        for i in range(steps + 1):
            t = i / steps
            u = 1 - t
            x = u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0]
            y = u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]
            pts.append((x * scale, y * scale))
    return pts


# ---- the 5 tile -----------------------------------------------------------

def tile_png(S, shape):
    """shape: 'squircle' (transparent corners), 'square' (full bleed), 'bare' (no ground)."""
    im = Image.new("RGBA", (S * SS, S * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if shape == "squircle":
        d.polygon(squircle_poly(S, SIZES[S]["tr"], SS), fill=rgb(TILE))
    elif shape == "square":
        d.rectangle([0, 0, S * SS - 1, S * SS - 1], fill=rgb(TILE))
    ink = rgb(MINT_MID if shape == "bare" else MINT)
    for x, y, c, cr in five_pieces(S):
        box = [x * SS, y * SS, (x + c) * SS - 1, (y + c) * SS - 1]
        if cr:
            d.rounded_rectangle(box, radius=cr * SS, fill=ink)
        else:
            d.rectangle(box, fill=ink)
    return im.reduce(SS)


def tile_svg(S, shape="squircle"):
    L = SIZES[S]
    ground = {"squircle": f'<path d="{squircle_path(S, L["tr"])}" fill="{TILE}"/>',
              "square": f'<rect width="{S}" height="{S}" fill="{TILE}"/>', "bare": ""}[shape]
    ink = MINT_MID if shape == "bare" else MINT
    rects = "".join(f'<rect x="{x}" y="{y}" width="{c}" height="{c}"' + (f' rx="{cr}"' if cr else "") + "/>"
                    for x, y, c, cr in five_pieces(S))
    crisp = ' shape-rendering="crispEdges"' if S <= 32 else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}" width="{S}" height="{S}"{crisp}>'
            f'{ground}<g fill="{ink}">{rects}</g></svg>\n')


# ---- wordmark -------------------------------------------------------------

def wordmark_svg(ink="currentColor", unlit=0.09):
    cell, gap = 6, 1
    p = cell + gap
    lit, dim = [], []
    for gi, g in enumerate(("s", "five", "n")):
        for r in range(7):
            for c in range(5 if gi == 2 else 6):
                on = c < 5 and GL[g][r][c] == "#"
                (lit if on else dim).append(f'<rect x="{(gi * 6 + c) * p}" y="{r * p}" width="{cell}" height="{cell}" rx="1"/>')
    w, h = 17 * p - gap, 7 * p - gap
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w * 2}" height="{h * 2}" role="img" aria-label="s5n">'
            f'<g fill="{ink}" opacity="{unlit}">{"".join(dim)}</g><g fill="{ink}">{"".join(lit)}</g></svg>\n')


# ---- Gus ------------------------------------------------------------------

def gus_svg(name, label):
    rows, pal = SPRITES["sprites"][name], SPRITES["pal"]
    h, w = len(rows), len(rows[0])
    by = {}
    for y, row in enumerate(rows):
        x = 0
        while x < w:  # merge horizontal runs of one colour
            ch = row[x]
            run = 1
            while x + run < w and row[x + run] == ch:
                run += 1
            if ch != ".":
                by.setdefault(pal[ch], []).append(f"M{x} {y}h{run}v1h-{run}z")
            x += run
    paths = "".join(f'<path fill="{c}" d="{"".join(d)}"/>' for c, d in by.items())
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w * 4}" height="{h * 4}" '
            f'shape-rendering="crispEdges" role="img" aria-label="{label}">{paths}</svg>\n')


def gus_png(name, scale):
    rows, pal = SPRITES["sprites"][name], SPRITES["pal"]
    im = Image.new("RGBA", (len(rows[0]) * scale, len(rows) * scale), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                d.rectangle([x * scale, y * scale, (x + 1) * scale - 1, (y + 1) * scale - 1], fill=rgb(pal[ch]))
    return im


GUS = {  # pose: alt text
    "idle": "Gus", "hello": "Gus, waving", "worried": "Gus, worried", "asleep": "Gus, asleep",
    "yay": "Gus, cheering", "tucked": "Gus, tucked into his shell", "tile": "Gus in the s5n tile",
}


# ---- favicon.ico (PNG-in-ICO) ---------------------------------------------

def ico(images):
    blobs = []
    for im in images:
        b = io.BytesIO()
        im.save(b, "PNG")
        blobs.append((im.size[0], b.getvalue()))
    head = struct.pack("<HHH", 0, 1, len(blobs))
    off = 6 + 16 * len(blobs)
    entries, data = b"", b""
    for size, png in blobs:
        entries += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(png), off + len(data))
        data += png
    return head + entries + data


# ---- write ----------------------------------------------------------------

def main():
    for sub in ("icons", "gus", "wordmark"):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)
    put = lambda rel, data: open(os.path.join(OUT, rel), "wb" if isinstance(data, bytes) else "w").write(data)

    # PWA: "any" icons keep the squircle; the maskable one and Apple's are full bleed,
    # because Android and iOS cut their own shape and would show our corners as a ring.
    tile_png(512, "squircle").save(os.path.join(OUT, "icons/icon-512.png"))
    tile_png(192, "squircle").save(os.path.join(OUT, "icons/icon-192.png"))
    tile_png(512, "square").save(os.path.join(OUT, "icons/icon-512-maskable.png"))
    tile_png(180, "square").save(os.path.join(OUT, "icons/apple-touch-icon.png"))
    f32, f16 = tile_png(32, "squircle"), tile_png(16, "bare")
    f32.save(os.path.join(OUT, "icons/favicon-32.png"))
    f16.save(os.path.join(OUT, "icons/favicon-16.png"))
    put("icons/favicon.ico", ico([f16, f32]))
    for S in (512, 192, 32):
        put(f"icons/tile-{S}.svg", tile_svg(S))
    put("icons/tile-512-maskable.svg", tile_svg(512, "square"))

    put("wordmark/wordmark.svg", wordmark_svg())
    put("wordmark/wordmark-mint.svg", wordmark_svg(MINT))
    # For pages that pick by prefers-color-scheme (a README's <picture>): the s5n
    # theme's text colour on each side.
    put("wordmark/wordmark-dark.svg", wordmark_svg("#E4ECEF"))
    put("wordmark/wordmark-light.svg", wordmark_svg("#1B2328"))

    for pose, alt in GUS.items():
        put(f"gus/gus-{pose}.svg", gus_svg("crab-" + pose, alt))
        gus_png("crab-" + pose, 4).save(os.path.join(OUT, f"gus/gus-{pose}@4x.png"))

    put("icons/manifest-icons.json", json.dumps([
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icons/icon-512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ], indent=2) + "\n")
    put("icons/head.html", "\n".join([
        '<link rel="icon" href="/favicon.ico" sizes="16x16 32x32">',
        '<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png">',
        '<link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16.png">',
        '<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">',
        '<link rel="manifest" href="/manifest.webmanifest" crossorigin="use-credentials">',
        '<meta name="theme-color" content="#11161B">',
    ]) + "\n")

    n = sum(len(fs) for _, _, fs in os.walk(OUT))
    print(f"wrote {n} files to {OUT}")


if __name__ == "__main__":
    main()
