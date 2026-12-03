"""Pillow-powered photo strip rendering for the web photo booth.

The browser sends four raw camera frames.  This module applies the selected
filter, crops the frames and composes a polished, print-ready photo strip.
"""

from __future__ import annotations

import io
import math
import os
import random
import re
from datetime import datetime
from functools import lru_cache
from pathlib import Path

from PIL import (
    Image,
    ImageChops,
    ImageColor,
    ImageDraw,
    ImageEnhance,
    ImageFilter,
    ImageFont,
    ImageOps,
)

# A generous cap for four high-resolution webcam frames.
Image.MAX_IMAGE_PIXELS = 50_000_000

FILTERS = {
    "normal": "Normal",
    "vintage": "Vintage",
    "black_white": "Black & White",
    "sepia": "Sepia",
    "warm": "Warm",
    "cool": "Cool",
    "retro": "Retro",
    "film_grain": "Film Grain",
    "soft_glow": "Soft Glow",
    "dreamy": "Dreamy",
    "contrast": "Contrast",
    "faded": "Faded",
}

TEMPLATES = {
    "classic",
    "minimal",
    "vintage_film",
    "polaroid",
    "retro_pink",
    "black",
    "pastel",
    "korean",
}

VIBES = {
    "coquette",
    "y2k",
    "vintage",
    "retro",
    "korean_studio",
    "minimalist",
    "dreamy",
    "cyberpunk",
    "pastel",
    "monochrome",
    "summer",
    "romantic",
}

VIBE_HEADINGS = {
    "coquette": "SO SWEET",
    "y2k": "Y2K FOREVER",
    "vintage": "MEMORIES",
    "retro": "GOOD TIMES",
    "korean_studio": "PHOTOGRAPHS",
    "minimalist": "FOUR MOMENTS",
    "dreamy": "SWEET DREAMS",
    "cyberpunk": "AFTER HOURS",
    "pastel": "SUGAR & SPICE",
    "monochrome": "NOIR",
    "summer": "SUNKISSED",
    "romantic": "LOVESTRUCK",
}

TEMPLATE_HEADINGS = {
    "classic": "THE PHOTO BOOTH",
    "minimal": "FOUR LITTLE MOMENTS",
    "vintage_film": "MEMORIES / 35MM",
    "polaroid": "INSTANT MEMORIES",
    "retro_pink": "GOOD TIMES",
    "black": "AFTER HOURS",
    "pastel": "SWEET MOMENTS",
    "korean": "PHOTOGRAPHS",
}

TEMPLATE_STYLE = {
    "classic": {"frame": 15, "radius": 8, "bottom": 0, "display": "serif"},
    "minimal": {"frame": 7, "radius": 4, "bottom": 0, "display": "sans"},
    "vintage_film": {"frame": 10, "radius": 2, "bottom": 0, "display": "serif"},
    "polaroid": {"frame": 24, "radius": 4, "bottom": 72, "display": "serif"},
    "retro_pink": {"frame": 12, "radius": 14, "bottom": 0, "display": "sans"},
    "black": {"frame": 9, "radius": 2, "bottom": 0, "display": "sans"},
    "pastel": {"frame": 14, "radius": 18, "bottom": 0, "display": "sans"},
    "korean": {"frame": 10, "radius": 6, "bottom": 0, "display": "sans"},
}

_HEX_RE = re.compile(r"^#[0-9a-fA-F]{6}$")

_FONT_CANDIDATES = {
    "serif": [
        r"C:\Windows\Fonts\georgia.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
        "DejaVuSerif.ttf",
    ],
    "serif_bold": [
        r"C:\Windows\Fonts\georgiab.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf",
        "DejaVuSerif-Bold.ttf",
    ],
    "sans": [
        r"C:\Windows\Fonts\segoeui.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        "DejaVuSans.ttf",
    ],
    "sans_bold": [
        r"C:\Windows\Fonts\segoeuib.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "DejaVuSans-Bold.ttf",
    ],
    "mono": [
        r"C:\Windows\Fonts\consola.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "DejaVuSansMono.ttf",
    ],
    "script": [
        r"C:\Windows\Fonts\segoesc.ttf",
        r"C:\Windows\Fonts\Gabriola.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf",
        "DejaVuSerif-Italic.ttf",
    ],
}


@lru_cache(maxsize=128)
def load_font(style: str, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    size = max(8, int(size))
    for candidate in _FONT_CANDIDATES.get(style, _FONT_CANDIDATES["sans"]):
        try:
            if os.path.isabs(candidate) and not os.path.exists(candidate):
                continue
            return ImageFont.truetype(candidate, size=size)
        except (OSError, ValueError):
            continue
    try:
        return ImageFont.load_default(size=size)
    except TypeError:  # Pillow < 10.1
        return ImageFont.load_default()


def parse_color(value: str | None, fallback: str) -> tuple[int, int, int]:
    if value and _HEX_RE.match(value.strip()):
        try:
            return ImageColor.getrgb(value.strip())
        except ValueError:
            pass
    return ImageColor.getrgb(fallback)


def _shade(color: tuple[int, int, int], factor: float, amount: float = 1.0) -> tuple[int, int, int]:
    """Move a colour toward white (factor > 1) or black (factor < 1)."""
    delta = 255 if factor >= 1 else 0
    ratio = abs(factor - 1.0) * amount
    return tuple(round(channel + (delta - channel) * ratio) for channel in color)


def _overlay_color(img: Image.Image, color: tuple[int, int, int], alpha: float) -> Image.Image:
    layer = Image.new("RGB", img.size, color)
    return Image.blend(img, layer, max(0.0, min(1.0, alpha)))


def _vignette(img: Image.Image, strength: float = 0.18) -> Image.Image:
    w, h = img.size
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse(
        [int(w * 0.08), int(h * 0.08), int(w * 0.92), int(h * 0.92)],
        fill=255,
    )
    mask = mask.filter(ImageFilter.GaussianBlur(max(w, h) // 9))
    inverted = ImageOps.invert(mask)
    dark = Image.new("RGB", (w, h), (24, 16, 18))
    dark.paste(img, (0, 0), Image.new("L", (w, h), 0))
    return Image.composite(Image.blend(img, dark, strength), img, inverted)


def _add_grain(img: Image.Image, amount: float = 0.18, sigma: float = 22) -> Image.Image:
    w, h = img.size
    # A smaller noise tile keeps rendering quick at large output sizes.
    tile_size = (max(160, min(w, 900)), max(160, min(h, 900)))
    noise = Image.effect_noise(tile_size, sigma).resize((w, h), Image.Resampling.BILINEAR)
    noise_rgb = Image.merge("RGB", (noise, noise, noise))
    grained = ImageChops.overlay(img, noise_rgb)
    return Image.blend(img, grained, amount)


def _soft_glow(img: Image.Image, radius: int = 7, amount: float = 0.32) -> Image.Image:
    blurred = img.filter(ImageFilter.GaussianBlur(radius=radius))
    screened = ImageChops.screen(img, blurred)
    return Image.blend(img, screened, amount)


def apply_filter(img: Image.Image, name: str, intensity: int = 100) -> Image.Image:
    """Apply one of the twelve booth filters to an RGB image."""
    original = img.convert("RGB")
    name = name if name in FILTERS else "normal"
    intensity = max(0, min(100, int(intensity)))
    if intensity == 0 or name == "normal":
        return original

    work = original.copy()

    if name == "vintage":
        tinted = ImageOps.colorize(
            ImageOps.grayscale(original),
            black="#2c2118",
            white="#f8e9c7",
            mid="#a98663",
        )
        work = Image.blend(original, tinted, 0.52)
        work = ImageEnhance.Contrast(work).enhance(0.94)
        work = ImageEnhance.Color(work).enhance(0.82)
        work = ImageEnhance.Brightness(work).enhance(1.02)
        work = _vignette(work, 0.23)
        work = _add_grain(work, 0.10, 15)

    elif name == "black_white":
        work = ImageOps.grayscale(original).convert("RGB")
        work = ImageEnhance.Contrast(work).enhance(1.18)
        work = ImageEnhance.Brightness(work).enhance(1.03)
        work = _vignette(work, 0.18)

    elif name == "sepia":
        tinted = ImageOps.colorize(
            ImageOps.grayscale(original),
            black="#24160d",
            white="#fff1cd",
            mid="#b68b5e",
        )
        work = Image.blend(original, tinted, 0.85)
        work = ImageEnhance.Contrast(work).enhance(1.04)
        work = _vignette(work, 0.14)

    elif name == "warm":
        work = ImageEnhance.Color(original).enhance(1.18)
        work = _overlay_color(work, (255, 170, 102), 0.10)
        work = ImageEnhance.Brightness(work).enhance(1.035)
        work = ImageEnhance.Contrast(work).enhance(1.04)

    elif name == "cool":
        work = ImageEnhance.Color(original).enhance(1.04)
        work = _overlay_color(work, (72, 133, 210), 0.12)
        work = ImageEnhance.Contrast(work).enhance(1.04)
        work = ImageEnhance.Brightness(work).enhance(1.02)

    elif name == "retro":
        tinted = ImageOps.colorize(
            ImageOps.grayscale(original),
            black="#20312d",
            white="#f2d6a5",
            mid="#b1835b",
        )
        work = Image.blend(original, tinted, 0.37)
        work = ImageEnhance.Color(work).enhance(0.82)
        work = ImageEnhance.Contrast(work).enhance(0.94)
        work = _overlay_color(work, (227, 119, 73), 0.07)
        work = _add_grain(work, 0.12, 18)
        work = _vignette(work, 0.15)

    elif name == "film_grain":
        work = ImageEnhance.Contrast(original).enhance(1.08)
        work = ImageEnhance.Color(work).enhance(0.92)
        work = _add_grain(work, 0.30, 32)
        work = _vignette(work, 0.12)

    elif name == "soft_glow":
        work = ImageEnhance.Brightness(original).enhance(1.045)
        work = _soft_glow(work, 7, 0.40)
        work = ImageEnhance.Contrast(work).enhance(0.96)
        work = ImageEnhance.Color(work).enhance(1.04)

    elif name == "dreamy":
        work = _soft_glow(original, 9, 0.42)
        work = _overlay_color(work, (248, 205, 231), 0.10)
        work = ImageEnhance.Contrast(work).enhance(0.92)
        work = ImageEnhance.Brightness(work).enhance(1.06)
        work = ImageEnhance.Color(work).enhance(0.9)
        work = _vignette(work, 0.08)

    elif name == "contrast":
        work = ImageEnhance.Contrast(original).enhance(1.32)
        work = ImageEnhance.Color(original).enhance(1.08)
        work = ImageEnhance.Brightness(work).enhance(1.01)

    elif name == "faded":
        work = ImageEnhance.Contrast(original).enhance(0.76)
        work = ImageEnhance.Color(work).enhance(0.72)
        work = work.point(lambda p: int(p * 0.84 + 30))
        work = _overlay_color(work, (255, 240, 223), 0.10)
        work = _soft_glow(work, 4, 0.12)

    if intensity < 100:
        work = Image.blend(original, work, intensity / 100)
    return work


def _rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
    return mask


def _crop_for_slot(
    raw: Image.Image,
    size: tuple[int, int],
    filter_name: str,
    intensity: int,
) -> Image.Image:
    img = ImageOps.exif_transpose(raw).convert("RGB")
    fitted = ImageOps.fit(
        img,
        size,
        method=Image.Resampling.LANCZOS,
        centering=(0.5, 0.4),
    )
    return apply_filter(fitted, filter_name, intensity)


def _text_bbox(draw: ImageDraw.ImageDraw, text: str, font, spacing: int = 0) -> tuple[int, int, int, int]:
    if not text:
        return (0, 0, 0, 0)
    if not spacing:
        return draw.textbbox((0, 0), text, font=font)
    widths = [draw.textlength(char, font=font) for char in text]
    width = int(sum(widths) + spacing * max(0, len(text) - 1))
    height = draw.textbbox((0, 0), "Ayg", font=font)[3]
    return (0, 0, width, height)


def draw_centered(
    draw: ImageDraw.ImageDraw,
    text: str,
    y: int,
    font,
    fill,
    canvas_width: int,
    spacing: int = 0,
    anchor_y: str = "top",
) -> int:
    text = (text or "").strip()
    if not text:
        return 0
    bbox = _text_bbox(draw, text, font, spacing)
    width = bbox[2] - bbox[0]
    x = (canvas_width - width) / 2
    if spacing <= 0:
        actual_bbox = draw.textbbox((0, 0), text, font=font)
        draw.text(
            (canvas_width / 2, y),
            text,
            font=font,
            fill=fill,
            anchor="ma" if anchor_y == "top" else "mm",
        )
        return actual_bbox[3] - actual_bbox[1]

    height = bbox[3] - bbox[1]
    baseline_offset = height * 0.5 if anchor_y != "top" else 0
    y_pos = y - baseline_offset
    for char in text:
        char_w = draw.textlength(char, font=font)
        draw.text((x, y_pos), char, font=font, fill=fill)
        x += char_w + spacing
    return height


def _contrast_text(bg: tuple[int, int, int]) -> tuple[int, int, int]:
    luminance = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]
    return (55, 40, 42) if luminance > 148 else (252, 247, 242)


def _draw_star(draw: ImageDraw.ImageDraw, cx: float, cy: float, r: float, fill, points: int = 4):
    if points == 4:
        coords = [
            (cx, cy - r),
            (cx + r * 0.19, cy - r * 0.19),
            (cx + r, cy),
            (cx + r * 0.19, cy + r * 0.19),
            (cx, cy + r),
            (cx - r * 0.19, cy + r * 0.19),
            (cx - r, cy),
            (cx - r * 0.19, cy - r * 0.19),
        ]
    else:
        coords = []
        for i in range(points * 2):
            radius = r if i % 2 == 0 else r * 0.44
            angle = -math.pi / 2 + i * math.pi / points
            coords.append((cx + math.cos(angle) * radius, cy + math.sin(angle) * radius))
    draw.polygon(coords, fill=fill)


def _draw_heart(draw: ImageDraw.ImageDraw, cx: float, cy: float, size: float, fill=None, outline=None, width=1):
    left = cx - size / 2
    top = cy - size / 2
    r = size * 0.27
    draw.ellipse([left, top + size * 0.08, left + r * 2, top + size * 0.08 + r * 2], fill=fill, outline=outline, width=width)
    draw.ellipse([left + size - r * 2, top + size * 0.08, left + size, top + size * 0.08 + r * 2], fill=fill, outline=outline, width=width)
    draw.polygon(
        [
            (left + size * 0.06, top + size * 0.43),
            (left + size * 0.5, top + size * 0.96),
            (left + size * 0.94, top + size * 0.43),
        ],
        fill=fill,
        outline=outline,
    )


def _draw_bow(draw: ImageDraw.ImageDraw, cx: float, cy: float, size: float, color, outline=None):
    w = size
    h = size * 0.62
    draw.ellipse([cx - w * 0.95, cy - h * 0.62, cx - w * 0.06, cy + h * 0.6], fill=color, outline=outline, width=2)
    draw.ellipse([cx + w * 0.06, cy - h * 0.62, cx + w * 0.95, cy + h * 0.6], fill=color, outline=outline, width=2)
    draw.ellipse([cx - w * 0.18, cy - h * 0.3, cx + w * 0.18, cy + h * 0.3], fill=color, outline=outline, width=2)
    draw.polygon(
        [(cx - w * 0.03, cy + h * 0.2), (cx - w * 0.35, cy + h * 1.35), (cx + w * 0.02, cy + h * 0.66)],
        fill=color,
    )
    draw.polygon(
        [(cx + w * 0.03, cy + h * 0.2), (cx + w * 0.35, cy + h * 1.35), (cx - w * 0.02, cy + h * 0.66)],
        fill=color,
    )


def _paper_texture(img: Image.Image, strength: float = 0.025) -> Image.Image:
    w, h = img.size
    noise = Image.effect_noise((max(80, w // 3), max(80, h // 3)), 15).resize((w, h), Image.Resampling.BILINEAR)
    noise_rgb = Image.merge("RGB", (noise, noise, noise))
    textured = ImageChops.overlay(img, noise_rgb)
    return Image.blend(img, textured, max(0.0, min(0.08, strength)))


def _make_background(
    width: int,
    height: int,
    color: tuple[int, int, int],
    template: str,
    vibe: str,
) -> Image.Image:
    img = Image.new("RGB", (width, height), color)
    top = _shade(color, 1.07 if sum(color) < 420 else 0.96, 0.35)
    bottom = _shade(color, 0.91 if sum(color) > 500 else 1.08, 0.25)

    # A gentle vertical wash gives the flat colour a tactile paper feel.
    wash = Image.new("RGB", (1, height))
    for y in range(height):
        t = y / max(1, height - 1)
        px = tuple(round(top[i] * (1 - t) + bottom[i] * t) for i in range(3))
        wash.putpixel((0, y), px)
    img = wash.resize((width, height), Image.Resampling.BILINEAR)
    img = _paper_texture(img, 0.012)

    if template == "retro_pink":
        stripe = Image.new("RGBA", (width, height), (0, 0, 0, 0))
        sd = ImageDraw.Draw(stripe)
        step = 54
        for x in range(-height, width, step * 2):
            sd.line([(x, height), (x + height, 0)], fill=(255, 255, 255, 20), width=24)
        img = Image.alpha_composite(img.convert("RGBA"), stripe).convert("RGB")
    elif template == "cyberpunk" or vibe == "cyberpunk":
        grid = Image.new("RGBA", (width, height), (0, 0, 0, 0))
        gd = ImageDraw.Draw(grid)
        for x in range(0, width, 48):
            gd.line([(x, 0), (x, height)], fill=(38, 232, 255, 18), width=1)
        for y in range(0, height, 48):
            gd.line([(0, y), (width, y)], fill=(255, 52, 191, 15), width=1)
        img = Image.alpha_composite(img.convert("RGBA"), grid).convert("RGB")
    return img


def _draw_template_frame(
    canvas: Image.Image,
    template: str,
    vibe: str,
    bg: tuple[int, int, int],
    accent: tuple[int, int, int],
    decoration: bool,
):
    w, h = canvas.size
    draw = ImageDraw.Draw(canvas, "RGBA")
    fg = _contrast_text(bg)
    faint = (*_shade(bg, 0.62 if sum(bg) > 420 else 1.45, 0.55), 120)

    if template == "vintage_film":
        hole_color = _shade(bg, 0.45 if sum(bg) > 420 else 1.6, 0.55)
        for y in range(42, h - 42, 44):
            for x in (20, w - 44):
                draw.rounded_rectangle([x, y, x + 24, y + 22], radius=4, fill=(*hole_color, 175))
        draw.line([(58, 24), (w - 58, 24)], fill=(*fg, 80), width=2)
        draw.line([(58, h - 24), (w - 58, h - 24)], fill=(*fg, 80), width=2)

    if template == "polaroid":
        # Little pieces of washi tape add to the instant-photo feel.
        for y in range(145, h - 100, 260):
            tape = _shade(bg, 0.8 if sum(bg) > 420 else 1.45, 0.7)
            draw.rounded_rectangle([w // 2 - 90, y, w // 2 + 90, y + 22], radius=4, fill=(*tape, 75))

    if template == "pastel":
        scallop = _shade(bg, 1.08 if sum(bg) < 500 else 0.94, 0.65)
        radius = 28
        for x in range(0, w, radius * 2):
            draw.ellipse([x, -radius, x + radius * 2, radius], fill=(*scallop, 225))

    if template == "korean":
        draw.line([(46, 42), (46, h - 42)], fill=(*accent, 60), width=2)
        draw.line([(w - 46, 42), (w - 46, h - 42)], fill=(*accent, 60), width=2)

    if decoration:
        if template == "minimal":
            for x, y in ((40, 40), (w - 40, 40), (40, h - 40), (w - 40, h - 40)):
                draw.line([(x - 9, y), (x + 9, y)], fill=(*fg, 120), width=2)
                draw.line([(x, y - 9), (x, y + 9)], fill=(*fg, 120), width=2)
        if template == "classic":
            draw.rounded_rectangle([20, 20, w - 20, h - 20], radius=2, outline=(*accent, 85), width=2)
            draw.rounded_rectangle([27, 27, w - 27, h - 27], radius=2, outline=(*accent, 40), width=1)
        if template in {"black", "vintage_film"} and decoration:
            random.seed(7)
            for _ in range(44):
                x, y = random.randint(20, w - 20), random.randint(20, h - 20)
                draw.ellipse([x, y, x + 2, y + 2], fill=(*fg, random.randint(25, 70)))

    if decoration:
        _draw_vibe_decor(canvas, draw, vibe, bg, accent, fg)


def _draw_vibe_decor(
    canvas: Image.Image,
    draw: ImageDraw.ImageDraw,
    vibe: str,
    bg: tuple[int, int, int],
    accent: tuple[int, int, int],
    fg: tuple[int, int, int],
):
    w, h = canvas.size
    rng = random.Random(1904 + len(vibe))

    if vibe in {"coquette", "romantic"}:
        bow_color = (*accent, 230)
        _draw_bow(draw, 92, 70, 31, bow_color)
        _draw_bow(draw, w - 92, 70, 31, bow_color)
        _draw_heart(draw, w - 72, h - 66, 25, fill=(*accent, 190))
        _draw_heart(draw, 72, h - 66, 25, fill=(*accent, 190))
        for i in range(8):
            r = rng.randint(2, 4)
            x, y = rng.randint(150, w - 150), rng.randint(35, 105)
            draw.ellipse([x, y, x + r, y + r], fill=(*fg, 130))

    elif vibe == "y2k":
        for x, y, radius in ((76, 63, 24), (w - 78, 68, 19), (w - 130, 104, 9), (130, 112, 10)):
            _draw_star(draw, x, y, radius, (*accent, 245), 4)
        draw.rounded_rectangle([38, 47, 148, 89], radius=21, outline=(*fg, 100), width=2)
        draw.text((93, 68), "2000s", font=load_font("mono", 16), fill=(*fg, 190), anchor="mm")
        for _ in range(18):
            x, y = rng.randint(20, w - 20), rng.randint(20, h - 20)
            draw.line([(x - 4, y), (x + 4, y)], fill=(*fg, 70), width=1)
            draw.line([(x, y - 4), (x, y + 4)], fill=(*fg, 70), width=1)

    elif vibe == "vintage":
        for x, y in ((54, 50), (w - 54, 50), (54, h - 50), (w - 54, h - 50)):
            draw.line([(x - 15, y - 15), (x + 15, y - 15), (x + 15, y + 15)], fill=(*accent, 150), width=2)
            draw.line([(x - 15, y + 15), (x + 15, y + 15), (x + 15, y - 15)], fill=(*accent, 150), width=2)
        draw.text((w / 2, h - 43), "35 MM  •  ARCHIVE", font=load_font("mono", 13), fill=(*fg, 125), anchor="mm")

    elif vibe == "retro":
        # Small sunburst in the top and bottom margins.
        cx, cy = w / 2, 66
        for i in range(20):
            angle = (i / 20) * math.tau
            x1, y1 = cx + math.cos(angle) * 34, cy + math.sin(angle) * 17
            x2, y2 = cx + math.cos(angle) * 53, cy + math.sin(angle) * 29
            draw.line([(x1, y1), (x2, y2)], fill=(*accent, 110), width=2)
        draw.line([(42, h - 34), (w - 42, h - 34)], fill=(*accent, 110), width=2)

    elif vibe == "korean_studio":
        _draw_heart(draw, 82, 72, 22, fill=(*accent, 190))
        _draw_heart(draw, w - 82, 72, 22, fill=(*accent, 190))
        draw.text((w / 2, h - 48), "a little moment, kept forever", font=load_font("sans", 18), fill=(*fg, 135), anchor="mm")
        for x in (34, w - 34):
            draw.ellipse([x - 4, h / 2 - 4, x + 4, h / 2 + 4], fill=(*accent, 130))

    elif vibe == "minimalist":
        draw.text((w - 54, 58), "N° 04", font=load_font("mono", 14), fill=(*fg, 105), anchor="rm")
        draw.text((54, h - 52), "KEEP THE LITTLE THINGS", font=load_font("mono", 12), fill=(*fg, 105), anchor="lm")

    elif vibe == "dreamy":
        for x, y, radius in ((82, 61, 18), (w - 100, 85, 12), (w - 68, 48, 7), (145, 97, 7)):
            _draw_star(draw, x, y, radius, (*accent, 220), 5)
        for _ in range(9):
            x, y = rng.randint(40, w - 40), rng.randint(24, 110)
            draw.ellipse([x, y, x + 3, y + 3], fill=(*fg, 100))
        _draw_heart(draw, w - 68, h - 58, 19, outline=(*accent, 180), width=2)

    elif vibe == "cyberpunk":
        draw.line([(36, 37), (146, 37)], fill=(*accent, 220), width=3)
        draw.line([(36, 37), (36, 92)], fill=(*accent, 220), width=3)
        draw.line([(w - 36, 37), (w - 146, 37)], fill=(*accent, 220), width=3)
        draw.line([(w - 36, 37), (w - 36, 92)], fill=(*accent, 220), width=3)
        draw.text((w / 2, 54), "SIGNAL / 04", font=load_font("mono", 14), fill=(*accent, 210), anchor="mm")
        for y in range(0, h, 6):
            draw.line([(0, y), (w, y)], fill=(255, 255, 255, 6), width=1)

    elif vibe == "pastel":
        # Tiny daisies around the margins.
        for cx, cy in ((72, 62), (w - 72, 62), (w - 54, h - 65), (54, h - 65)):
            for i in range(6):
                angle = i * math.tau / 6
                px, py = cx + math.cos(angle) * 10, cy + math.sin(angle) * 10
                draw.ellipse([px - 6, py - 6, px + 6, py + 6], fill=(*fg, 95))
            draw.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=(*accent, 210))
        _draw_heart(draw, w / 2, h - 44, 16, fill=(*accent, 160))

    elif vibe == "monochrome":
        draw.line([(40, 44), (w - 40, 44)], fill=(*fg, 85), width=1)
        draw.text((w / 2, 46), "BLACK / WHITE / BEAUTIFUL", font=load_font("mono", 12), fill=(*fg, 115), anchor="mm")
        draw.text((w - 45, h - 40), "01—04", font=load_font("mono", 11), fill=(*fg, 95), anchor="rm")

    elif vibe == "summer":
        cx, cy = w - 78, 68
        draw.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], fill=(*accent, 200))
        for i in range(12):
            angle = i * math.tau / 12
            draw.line(
                [
                    (cx + math.cos(angle) * 31, cy + math.sin(angle) * 31),
                    (cx + math.cos(angle) * 43, cy + math.sin(angle) * 43),
                ],
                fill=(*accent, 130),
                width=2,
            )
        for offset in (0, 9, 18):
            pts = [(x, h - 48 + math.sin(x / 28 + offset) * 4) for x in range(40, w - 40, 10)]
            draw.line(pts, fill=(*accent, 65), width=2)


def _draw_header_footer(
    canvas: Image.Image,
    template: str,
    vibe: str,
    bg: tuple[int, int, int],
    accent: tuple[int, int, int],
    caption: str,
    date_text: str,
    show_date: bool,
    show_header: bool,
    header_y: int,
    footer_y: int,
):
    w = canvas.width
    draw = ImageDraw.Draw(canvas, "RGBA")
    fg = _contrast_text(bg)
    display_style = "serif_bold" if TEMPLATE_STYLE.get(template, {}).get("display") == "serif" else "sans_bold"
    heading = VIBE_HEADINGS.get(vibe, TEMPLATE_HEADINGS.get(template, "PHOTO BOOTH"))

    if show_header:
        if template in {"minimal", "korean"}:
            font = load_font("sans_bold", 30)
            draw_centered(draw, heading, header_y + 2, font, (*fg, 235), w, spacing=6)
            draw.line([(w / 2 - 36, header_y + 50), (w / 2 + 36, header_y + 50)], fill=(*accent, 145), width=2)
        elif template in {"black", "cyberpunk"}:
            font = load_font("mono", 34)
            draw_centered(draw, heading, header_y, font, (*fg, 245), w, spacing=8)
            draw.line([(60, header_y + 52), (w - 60, header_y + 52)], fill=(*accent, 140), width=1)
        else:
            font = load_font(display_style, 42)
            draw_centered(draw, heading, header_y - 4, font, (*fg, 246), w, spacing=4)
            draw_centered(draw, "·  four little frames  ·", header_y + 54, load_font("sans", 16), (*fg, 130), w, spacing=2)

    if caption or show_date:
        safe_caption = (caption or "").strip()[:72]
        if safe_caption:
            caption_font = load_font("script" if template in {"polaroid", "classic", "pastel"} else "sans", 28)
            draw_centered(draw, safe_caption, footer_y, caption_font, (*fg, 220), w, spacing=1)
        if show_date:
            date_font = load_font("mono", 15)
            date_y = footer_y + (36 if safe_caption else 2)
            draw_centered(draw, (date_text or "").upper(), date_y, date_font, (*fg, 140), w, spacing=3)
        if template in {"classic", "polaroid", "pastel", "romantic"}:
            _draw_heart(draw, w / 2, footer_y + (75 if safe_caption and show_date else 55), 13, fill=(*accent, 120))


def render_strip(
    photos: list[Image.Image],
    *,
    output_dir: str | Path,
    job_id: str,
    filter_name: str = "normal",
    filter_intensity: int = 100,
    template: str = "classic",
    vibe: str = "coquette",
    background: str = "#F7EDE2",
    border: str = "#6A4E42",
    spacing: int = 20,
    photo_scale: int = 100,
    orientation: str = "vertical",
    show_date: bool = True,
    date_text: str = "",
    caption: str = "",
    decoration: bool = True,
    show_header: bool = True,
) -> dict:
    """Compose exactly four photos into a finished JPEG strip.

    Returns paths and dimensions for the strip and the four individual photos.
    """
    if len(photos) != 4:
        raise ValueError("A photo strip must contain exactly four photos.")

    template = template if template in TEMPLATES else "classic"
    vibe = vibe if vibe in VIBES else "coquette"
    filter_name = filter_name if filter_name in FILTERS else "normal"
    style = TEMPLATE_STYLE[template]
    bg = parse_color(background, "#F7EDE2")
    accent = parse_color(border, "#6A4E42")
    intensity = max(0, min(100, int(filter_intensity)))
    spacing = max(0, min(60, int(spacing)))
    scale = max(60, min(100, int(photo_scale)))
    gap = max(0, round(spacing * 1.35))
    frame = style["frame"]
    radius = style["radius"]
    bottom_pad = style["bottom"]

    grid = orientation == "grid"
    canvas_w = 1200 if grid else 1000
    outer = 56

    if grid:
        base_slot = (canvas_w - outer * 2 - gap) // 2 - frame * 2
        slot_w = max(140, int(base_slot * scale / 100))
        slot_h = slot_w
    else:
        base_slot = canvas_w - outer * 2 - frame * 2
        slot_w = max(140, int(base_slot * scale / 100))
        slot_h = int(slot_w * 0.75)

    card_w = slot_w + frame * 2
    card_h = slot_h + frame * 2 + bottom_pad
    header_h = 124 if show_header else 38
    footer_h = 144 if (caption or show_date) else 44
    content_gap = gap

    if grid:
        total_w = card_w * 2 + content_gap
        content_h = card_h * 2 + content_gap
    else:
        total_w = card_w
        content_h = card_h * 4 + content_gap * 3

    canvas_h = header_h + footer_h + content_h + 48
    canvas = _make_background(canvas_w, canvas_h, bg, template, vibe).convert("RGBA")

    fg = _contrast_text(bg)
    start_x = (canvas_w - total_w) / 2
    start_y = header_h + 18

    positions: list[tuple[int, int, tuple[int, int]]] = []
    for i in range(4):
        if grid:
            col, row = i % 2, i // 2
            x = start_x + col * (card_w + content_gap)
            y = start_y + row * (card_h + content_gap)
        else:
            x = start_x
            y = start_y + i * (card_h + content_gap)
        positions.append((round(x), round(y), (slot_w, slot_h)))

    # Draw background template details before the photo cards.
    _draw_template_frame(canvas, template, vibe, bg, accent, decoration)

    for index, ((x, y, (photo_w, photo_h)), raw) in enumerate(zip(positions, photos), start=1):
        processed = _crop_for_slot(raw, (photo_w, photo_h), filter_name, intensity)

        # Soft drop shadow.
        shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(shadow)
        sd.rounded_rectangle(
            [x + 6, y + 10, x + card_w + 6, y + card_h + 10],
            radius=radius + frame,
            fill=(20, 14, 16, 66),
        )
        shadow = shadow.filter(ImageFilter.GaussianBlur(14))
        canvas = Image.alpha_composite(canvas, shadow)

        draw = ImageDraw.Draw(canvas, "RGBA")
        frame_color = (*accent, 255)
        draw.rounded_rectangle(
            [x, y, x + card_w, y + card_h],
            radius=radius + frame if template == "pastel" else radius,
            fill=frame_color,
        )

        photo_x, photo_y = x + frame, y + frame
        mask = _rounded_mask((photo_w, photo_h), radius if template != "minimal" else 0)
        canvas.paste(processed, (photo_x, photo_y), mask)

        # A clean inner outline separates the image from the frame.
        draw.rounded_rectangle(
            [photo_x, photo_y, photo_x + photo_w, photo_y + photo_h],
            radius=radius if template != "minimal" else 0,
            outline=(255, 255, 255, 35 if sum(bg) < 390 else 80),
            width=2,
        )

        if template == "polaroid":
            draw.text(
                (photo_x + photo_w / 2, photo_y + photo_h + frame + 15),
                ["make a wish", "stay golden", "little things", "xoxo"][index - 1],
                font=load_font("script", 23),
                fill=(*fg, 185),
                anchor="mm",
            )
        elif template in {"retro_pink", "pastel"}:
            _draw_star(draw, x + card_w - 18, y + 18, 9, (*fg, 120), 4)

        # Small frame index, kept intentionally subtle.
        if template in {"classic", "minimal", "korean", "black"} and decoration:
            draw.text(
                (x + card_w - 4, y + card_h - 3),
                f"{index:02d}",
                font=load_font("mono", 11),
                fill=(*fg, 110),
                anchor="rd",
            )

    _draw_header_footer(
        canvas,
        template,
        vibe,
        bg,
        accent,
        caption,
        date_text or datetime.now().strftime("%b %d, %Y"),
        show_date,
        show_header,
        header_y=42,
        footer_y=canvas_h - footer_h + 8,
    )

    # Safe output directory and quality-controlled JPEG encoding.
    out_dir = Path(output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    safe_id = re.sub(r"[^a-zA-Z0-9_-]", "", job_id) or "session"
    strip_filename = f"strip_{safe_id}.jpg"
    strip_path = out_dir / strip_filename

    final = canvas.convert("RGB")
    final.save(
        strip_path,
        "JPEG",
        quality=94,
        subsampling=0,
        optimize=True,
        progressive=True,
        dpi=(300, 300),
    )

    photo_paths = []
    individual_size = (1200, 900) if not grid else (1200, 1200)
    for index, raw in enumerate(photos, start=1):
        processed = _crop_for_slot(raw, individual_size, filter_name, intensity)
        filename = f"photo_{safe_id}_{index}.jpg"
        path = out_dir / filename
        processed.save(path, "JPEG", quality=94, subsampling=0, optimize=True, progressive=True)
        photo_paths.append(str(path))

    return {
        "strip_path": str(strip_path),
        "strip_filename": strip_filename,
        "photo_paths": photo_paths,
        "photo_filenames": [Path(p).name for p in photo_paths],
        "width": final.width,
        "height": final.height,
    }


def decode_data_url(data_url: str) -> Image.Image:
    """Decode a browser data URL into a validated PIL image."""
    if not isinstance(data_url, str) or "," not in data_url:
        raise ValueError("Invalid image data.")
    header, encoded = data_url.split(",", 1)
    if "base64" not in header or not header.startswith("data:image/"):
        raise ValueError("Only base64-encoded images are accepted.")
    try:
        import base64

        raw = base64.b64decode(encoded, validate=True)
    except Exception as exc:  # noqa: BLE001 - surface a clean API error
        raise ValueError("Image data could not be decoded.") from exc
    if len(raw) > 12 * 1024 * 1024:
        raise ValueError("Each photo must be smaller than 12 MB.")
    try:
        img = Image.open(io.BytesIO(raw))
        img.load()
        img = ImageOps.exif_transpose(img)
        if img.width < 40 or img.height < 40:
            raise ValueError("The captured image is too small.")
        if img.width * img.height > 40_000_000:
            raise ValueError("The captured image is too large.")
        return img.convert("RGB")
    except ValueError:
        raise
    except Exception as exc:  # noqa: BLE001
        raise ValueError("The uploaded photo is not a valid image.") from exc
