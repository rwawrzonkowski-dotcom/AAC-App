#!/usr/bin/env python3
"""V.O.I.C.E. home-screen icons (logo chosen by Richard, Nov 27, 2026: six pigeons around a speech bubble in an ink ring).
    python3 tools/make-icons.py
The stable icons are the PNGs from the logo pack, committed in tools/icon/ as they came (icon-180, icon-192, icon-512,
icon-maskable-512, apple-touch-icon; masters voice-icon.svg = app-icon-full.svg and voice-icon-maskable.svg) plus favicon-64.png
(the single-pigeon icon: the logo pack's rule is the full circle at 48 px and up, the single pigeon below that, e.g. browser tabs).
tools/promote-beta.sh copies tools/icon/*.png to icons/.
This script draws only the BETA bases (tools/icon/beta-base/): the full circle made smaller and raised so the orange BETA band
(bottom 32%, drawn by tools/make-beta-icons.py) never covers it. Then run tools/make-beta-icons.py.
Needs Playwright with Chromium (installed here). Nothing here needs the internet."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "icon")
SVG = open(os.path.join(OUT, "voice-icon.svg"), encoding="utf-8").read()
ART = 'transform="translate(16.0 16.0) scale(0.84)"'          # the circle's own placement in the 200 x 200 master
assert ART in SVG, "could not find the art group in voice-icon.svg"
# The art with its shadow spans y 8-198 of its own 200 units; these put it in the top 68% (above the band), centred left to right.
BETA = SVG.replace(ART, 'transform="translate(35 2) scale(0.65)"')
BETA_MASKABLE = SVG.replace(ART, 'transform="translate(44 10) scale(0.56)"')   # also inside the 80% safe zone for round crops
BASE = os.path.join(OUT, "beta-base")
os.makedirs(BASE, exist_ok=True)
JOBS = [("icon-180.png", 180, BETA), ("icon-192.png", 192, BETA), ("icon-512.png", 512, BETA),
        ("icon-maskable-512.png", 512, BETA_MASKABLE), ("apple-touch-icon.png", 180, BETA)]
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, size, svg in JOBS:
        pg = b.new_page(viewport={"width": size, "height": size})
        sized = svg.replace("<svg ", f'<svg width="{size}" height="{size}" ', 1)
        pg.set_content(f'<html><body style="margin:0">{sized}</body></html>')
        pg.screenshot(path=os.path.join(BASE, name), clip={"x": 0, "y": 0, "width": size, "height": size})
        pg.close()
        print("wrote beta-base/" + name)
    b.close()
