from pathlib import Path
from PIL import Image, ImageDraw

# SHOOTER launcher icon: the asexual flag centered on a dark charcoal field.
ROOT = Path("android/app/src/main/res")
SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}
STRIPES = ["#000000", "#A3A3A3", "#FFFFFF", "#800080"]

for folder, size in SIZES.items():
    scale = 4
    n = size * scale
    im = Image.new("RGBA", (n, n), "#111018")
    draw = ImageDraw.Draw(im)

    # A centered, gently rounded flag panel with a fine purple edge.
    left, top = int(n * .08), int(n * .22)
    right, bottom = int(n * .92), int(n * .78)
    radius = int(n * .07)
    draw.rounded_rectangle(
        (left, top, right, bottom),
        radius=radius,
        fill="#800080",
        outline="#C8A2E8",
        width=max(2, int(n * .012)),
    )

    # Clip four equal horizontal stripes to the rounded flag silhouette.
    mask = Image.new("L", (n, n), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle((left, top, right, bottom), radius=radius, fill=255)
    stripe_layer = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    sd = ImageDraw.Draw(stripe_layer)
    height = bottom - top
    for i, color in enumerate(STRIPES):
        y0 = top + round(height * i / 4)
        y1 = top + round(height * (i + 1) / 4)
        sd.rectangle((left, y0, right, y1), fill=color)
    im.alpha_composite(Image.composite(stripe_layer, Image.new("RGBA", (n, n)), mask))

    # Crisp downsampling keeps the icon clean at launcher sizes.
    im = im.resize((size, size), Image.Resampling.LANCZOS).convert("RGB")
    out = ROOT / folder
    out.mkdir(parents=True, exist_ok=True)
    im.save(out / "ic_launcher.png", optimize=True)
    im.save(out / "ic_launcher_round.png", optimize=True)
print("Generated centered asexual-flag SHOOTER launcher icons.")
