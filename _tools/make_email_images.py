#!/usr/bin/env python3
"""Render the email addresses as SVG images (text converted to outlines, no address in the file).

Usage (from the repository root, needs: pip install fonttools brotli):
    python3 _tools/make_email_images.py

Edit ADDRESSES below when an address changes, run the script, then commit the new SVGs.
"""
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ADDRESSES = {            # file name part -> address
    "uni": "stefan.teufel@uni-tuebingen.de",
    "site": "stefan@teufels.eu",
}
COLORS = {"dark": "#1f1b18", "light": "#d9d0c5"}   # dark text on light panels, light text in the footer
FONT = "assets/fonts/sourcesans3-latin-2.woff2"

font = TTFont(FONT)
if "fvar" in font:
    font = instancer.instantiateVariableFont(font, {"wght": 400})
cmap, gs = font.getBestCmap(), font.getGlyphSet()
upm = font["head"].unitsPerEm
asc, desc = font["hhea"].ascent, font["hhea"].descent   # desc is negative

for key, addr in ADDRESSES.items():
    pen = SVGPathPen(gs)
    x = 0
    for ch in addr:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (1, 0, 0, -1, x, asc)))   # flip y, baseline at ascent
        x += gs[g].width
    h = asc - desc
    for tone, col in COLORS.items():
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {x} {h}" '
               f'role="img"><path fill="{col}" d="{pen.getCommands()}"/></svg>\n')
        out = f"assets/img/email-{key}-{tone}.svg"
        open(out, "w").write(svg)
        print(out, f"aspect {x/h:.3f}  (put this number into _includes/email.html)")
