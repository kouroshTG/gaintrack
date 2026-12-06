"""Generate GainTrack app icons from code (no external assets).

Run from the frontend directory:  python3 scripts/generate-icons.py
Outputs: assets/icon.png, assets/favicon.png,
         assets/android-icon-{foreground,background,monochrome}.png
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ASSETS = Path(__file__).resolve().parents[1] / "assets"

EMERALD_DARK = (10, 82, 63)
EMERALD = (14, 122, 95)
EMERALD_LIGHT = (24, 160, 124)
CREAM = (246, 241, 227)
LEAF = (143, 233, 200)
LEAF_VEIN = (10, 82, 63)


def gradient(size: int) -> Image.Image:
    small = Image.new("RGB", (64, 64))
    px = small.load()
    for y in range(64):
        for x in range(64):
            t = (x + y) / 126.0
            if t < 0.5:
                k = t / 0.5
                c = tuple(
                    round(EMERALD_DARK[i] + (EMERALD[i] - EMERALD_DARK[i]) * k)
                    for i in range(3)
                )
            else:
                k = (t - 0.5) / 0.5
                c = tuple(
                    round(EMERALD[i] + (EMERALD_LIGHT[i] - EMERALD[i]) * k)
                    for i in range(3)
                )
            px[x, y] = c
    return small.resize((size, size), Image.BICUBIC)


def glyph(size: int) -> Image.Image:
    """Rising bars with a leaf sprouting from the tallest one."""
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    s = size / 1024.0

    bottom = 790 * s
    bars = [
        (250, 545, 0.72),
        (452, 405, 0.88),
        (654, 265, 1.0),
    ]
    width = 118 * s
    for x, top, alpha in bars:
        color = CREAM + (round(255 * alpha),)
        d.rounded_rectangle(
            [x * s, top * s, x * s + width, bottom],
            radius=width / 2,
            fill=color,
        )

    leaf = Image.new("RGBA", (int(320 * s), int(320 * s)), (0, 0, 0, 0))
    ld = ImageDraw.Draw(leaf)
    lw, lh = int(150 * s), int(78 * s)
    ox, oy = int(85 * s), int(121 * s)
    ld.ellipse([ox, oy, ox + lw, oy + lh], fill=LEAF + (255,))
    ld.line(
        [ox + int(lw * 0.24), oy + int(lh * 0.5), ox + int(lw * 0.76), oy + int(lh * 0.5)],
        fill=LEAF_VEIN + (150,),
        width=max(2, int(6 * s)),
    )
    leaf = leaf.rotate(38, resample=Image.BICUBIC, expand=False)
    layer.alpha_composite(leaf, (int(608 * s), int(96 * s)))

    shadow = layer.filter(ImageFilter.GaussianBlur(14 * s))
    shadow.putalpha(shadow.getchannel("A").point(lambda a: a // 3))
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.alpha_composite(shadow, (0, int(10 * s)))
    out.alpha_composite(layer)
    return out


def main() -> None:
    icon = gradient(1024).convert("RGBA")
    icon.alpha_composite(glyph(1024))
    icon.convert("RGB").save(ASSETS / "icon.png")

    fav = icon.resize((48, 48), Image.LANCZOS)
    fav.save(ASSETS / "favicon.png")

    gradient(512).convert("RGBA").save(ASSETS / "android-icon-background.png")

    fg = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    inner = round(512 * 0.66)
    g = glyph(1024).resize((inner, inner), Image.LANCZOS)
    fg.alpha_composite(g, ((512 - inner) // 2, (512 - inner) // 2))
    fg.save(ASSETS / "android-icon-foreground.png")

    mono = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    inner = round(432 * 0.66)
    g = glyph(1024).resize((inner, inner), Image.LANCZOS)
    alpha = g.getchannel("A")
    white = Image.new("RGBA", g.size, (255, 255, 255, 255))
    white.putalpha(alpha)
    mono.alpha_composite(white, ((432 - inner) // 2, (432 - inner) // 2))
    mono.save(ASSETS / "android-icon-monochrome.png")

    print("icons written to", ASSETS)


if __name__ == "__main__":
    main()
