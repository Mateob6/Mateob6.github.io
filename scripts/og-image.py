"""Preview images for links (Open Graph), one per language: public/og-image.png (English) and public/og-image-es.png.

Run from the repo root:  uv run --with pillow scripts/og-image.py
Layout of 2026-10-17 (photo in a circle, name, short rule, lines, URL); since 2026-12-08 on the night blue of the header
(`.tema-noche` in globals.css) and with the research lines renamed on 2026-11-27. `baseOpenGraph` in src/lib/seo.ts picks
the file of each language.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT = "/System/Library/Fonts/Supplemental/Georgia.ttf"
W, H = 1200, 630

NIGHT = (8, 24, 39)  # --franja #081827
ACCENT = (140, 202, 255)  # --accent in .tema-noche, #8ccaff
WHITE = (255, 255, 255)
SOFT = (219, 234, 246)
MUTED = (150, 172, 192)

TEXTS = {
    "og-image.png": ("Cognitive Science · Quantitative Methods", "Doctoral Researcher · Universidad del Valle, Colombia"),
    "og-image-es.png": ("Ciencias Cognitivas · Métodos Cuantitativos", "Investigador doctoral · Universidad del Valle, Colombia"),
}


def font(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT, size)


def centered(draw: ImageDraw.ImageDraw, y: int, text: str, size: int, fill: tuple[int, int, int]) -> None:
    f = font(size)
    draw.text(((W - draw.textlength(text, font=f)) / 2, y), text, font=f, fill=fill)


def portrait(diameter: int, ring: int) -> Image.Image:
    """The profile photo cropped to a circle inside a white ring, supersampled for a smooth edge."""
    k = 4
    photo = Image.open(ROOT / "public/photo.jpg").convert("RGB")
    side = min(photo.size)
    left, top = (photo.width - side) // 2, (photo.height - side) // 2
    inner = diameter - 2 * ring
    photo = photo.crop((left, top, left + side, top + side)).resize((inner * k, inner * k), Image.LANCZOS)
    out = Image.new("RGBA", (diameter * k, diameter * k), (0, 0, 0, 0))
    mask = Image.new("L", out.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, out.width - 1, out.height - 1), fill=255)
    out.paste(Image.new("RGBA", out.size, WHITE + (255,)), (0, 0), mask)
    inner_mask = Image.new("L", photo.size, 0)
    ImageDraw.Draw(inner_mask).ellipse((0, 0, photo.width - 1, photo.height - 1), fill=255)
    out.paste(photo, (ring * k, ring * k), inner_mask)
    return out.resize((diameter, diameter), Image.LANCZOS)


def make(name: str, lines: tuple[str, str]) -> None:
    img = Image.new("RGB", (W, H), NIGHT)
    face = portrait(180, 5)
    img.paste(face, ((W - face.width) // 2, 86), face)
    d = ImageDraw.Draw(img)
    centered(d, 296, "Mateo Belalcazar", 64, WHITE)
    d.rectangle(((W - 64) // 2, 391, (W + 64) // 2 - 1, 393), fill=ACCENT)
    centered(d, 418, lines[0], 30, WHITE)
    centered(d, 466, lines[1], 24, SOFT)
    centered(d, 548, "mateob6.github.io", 19, MUTED)
    img.save(ROOT / "public" / name, optimize=True)
    print(f"public/{name}")


if __name__ == "__main__":
    for file, texts in TEXTS.items():
        make(file, texts)
