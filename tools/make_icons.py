#!/usr/bin/env python3
"""Browser icons cut from the owner's logo (29 Dec 2026).

Source: docs/brand/shivas-reinplast-technology-limited-logo.png (the brushed steel plate with SHIVAS, REINPLAST and
TECHNOLOGY LIMITED). Owner: the tab icon, the most visited tile and the home screen icon must show this logo, not an S.

  python3 tools/make_icons.py            writes into site/:
    favicon.ico           16, 32, 48 px: at tab size the plate cannot be read, so it is the word and the two bars only
    icon-192.png          the whole plate (browser tiles on Android, bookmarks)
    icon-512.png          the whole plate (the logo in the home page's Organization data)
    apple-touch-icon.png  180 px, the whole plate on white (iPhone and iPad tiles, home screen, Safari favourites)
After changing the picture, raise ?v= in the icon links of every page, or browsers keep the old one.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs', 'brand', 'shivas-reinplast-technology-limited-logo.png')
OUT = os.path.join(ROOT, 'site')
NAVY, BLUE = (0, 42, 128), (0, 143, 226)     # measured on the logo
X0, Y0, X1, Y1, R = 64, 86, 1710, 818, 130   # the plate in the source picture, and its corner radius


def rounded(size, box, r, ss=4):
    m = Image.new('L', (size[0] * ss, size[1] * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle([v * ss for v in box], r * ss, fill=255)
    return m.resize(size, Image.LANCZOS)


src = Image.open(SRC).convert('RGB')
plate = src.crop((X0, Y0, X1, Y1)).convert('RGBA')
pw, ph = plate.size
plate.putalpha(rounded((pw, ph), (1, 1, pw - 1.5, ph - 1.5), R - 1))

# the word on its own: the navy letters, without the (c) and TM marks
red = np.asarray(src).astype(float)[..., 0]
alpha = np.clip((170 - red) / 150, 0, 1)
yy, xx = np.mgrid[0:red.shape[0], 0:red.shape[1]]
keep = (yy >= 195) & (yy <= 470) & (xx >= 412) & (xx <= 1425)
keep &= ~((yy < 275) & (xx < 450 - (yy - 195) * 40 / 75))
keep &= ~((xx > 1372) & (yy < 286))
word = Image.fromarray((np.where(keep, alpha, 0) * 255).astype('uint8'))
word = word.crop(word.getbbox())


def small(px):
    """Word and bars, drawn on the pixel grid of the size asked for."""
    k = 32; n = px * k
    c = Image.new('RGBA', (n, n), (255, 255, 255, 0))
    tile = Image.new('RGBA', (n, n), (255, 255, 255, 255))
    tile.putalpha(rounded((n, n), (0, 0, n - 1, n - 1), int(n * .14), 1))
    c.alpha_composite(tile)
    side = {16: 0, 32: 1, 48: 1}[px] * k                       # white left and right of the word
    ww = n - 2 * side; wh = round(ww * word.size[1] / word.size[0])
    bar = {16: 2, 32: 4, 48: 6}[px] * k; gap = {16: 1, 32: 1, 48: 2}[px] * k
    total = wh + gap + bar + gap + bar
    base = round((n + total) / 2 / k) * k                      # the lower bar ends on a whole pixel
    y2 = base - bar; y1 = y2 - gap - bar; y0 = y1 - gap - wh
    letters = Image.new('RGBA', (ww, wh), NAVY + (255,))
    letters.putalpha(word.resize((ww, wh), Image.LANCZOS))
    c.alpha_composite(letters, (side, y0))
    d = ImageDraw.Draw(c); s = round(bar * .47)
    for y, col in ((y1, BLUE), (y2, NAVY)):
        d.polygon([(side + s, y), (n - side, y), (n - side - s, y + bar), (side, y + bar)], fill=col + (255,))
    o = c.resize((px, px), Image.LANCZOS)
    return o


def full(px, margin=.035):
    n = 2048
    c = Image.new('RGBA', (n, n), (255, 255, 255, 255))
    w = round(n * (1 - 2 * margin)); h = round(w * ph / pw)
    c.alpha_composite(plate.resize((w, h), Image.LANCZOS), ((n - w) // 2, (n - h) // 2))
    return c.resize((px, px), Image.LANCZOS).convert('RGB').filter(ImageFilter.UnsharpMask(.5, 40, 0))


if __name__ == '__main__':
    a, b, c = small(48), small(32), small(16)
    a.save(os.path.join(OUT, 'favicon.ico'), format='ICO', sizes=[(48, 48), (32, 32), (16, 16)], append_images=[b, c], bitmap_format='bmp')
    full(180).save(os.path.join(OUT, 'apple-touch-icon.png'), optimize=True)
    full(192).save(os.path.join(OUT, 'icon-192.png'), optimize=True)
    full(512).save(os.path.join(OUT, 'icon-512.png'), optimize=True)
    for f in ('favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'):
        print(f, os.path.getsize(os.path.join(OUT, f)), 'bytes')
