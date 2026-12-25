#!/usr/bin/env python3
"""Turn any TTF/OTF into a stair-stepped pixel TTF with proportional spacing.

  python3 make_pixel_font.py in.ttf out.ttf --name Limepixel [--px 24] [--threshold 150]

Text set in the result stays real text: selectable, editable, animatable per letter.
Needs fontTools and Pillow. Check the source font's licence; an OFL font with a
Reserved Font Name has to be renamed (--name) and shipped with its OFL text.
"""
import argparse
from collections import defaultdict
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

UNIT = 50  # font units per pixel


def outlines(on):
    """Closed boundary loops around a set of (x, y) pixels, y up, ink on the right."""
    edges = set()
    for x, y in on:
        for e in (((x, y), (x, y + 1)), ((x, y + 1), (x + 1, y + 1)),
                  ((x + 1, y + 1), (x + 1, y)), ((x + 1, y), (x, y))):
            if e[::-1] in edges:
                edges.remove(e[::-1])
            else:
                edges.add(e)
    out = defaultdict(list)
    for a, b in edges:
        out[a].append(b)
    loops = []
    while out:
        start = a = min(out)
        prev, loop = None, []
        while True:
            nexts = out[a]
            # where two pixels touch only at a corner, turn right so they stay separate
            nexts.sort(key=lambda b: 0 if prev is None else
                       (a[0] - prev[0]) * (b[1] - a[1]) - (a[1] - prev[1]) * (b[0] - a[0]))
            b = nexts.pop(0)
            if not nexts:
                del out[a]
            loop.append(a)
            prev, a = a, b
            if a == start:
                break
        n = len(loop)
        loops.append([p for i, p in enumerate(loop) if not (
            loop[i - 1][0] == p[0] == loop[(i + 1) % n][0] or
            loop[i - 1][1] == p[1] == loop[(i + 1) % n][1])])
    return loops


def build(src, dst, name, px, threshold):
    font, pad = ImageFont.truetype(src, px), px
    cmap = TTFont(src).getBestCmap()
    chars = [c for c in (*range(0x20, 0x7F), *range(0xA0, 0x180), 0x2013, 0x2014,
                         0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC, 0x2192)
             if c in cmap]
    glyphs, widths = {".notdef": TTGlyphPen(None).glyph()}, {".notdef": (px // 2 * UNIT, 0)}
    names = {}
    for c in chars:
        im = Image.new("L", (px * 4, px * 4))
        ImageDraw.Draw(im).text((pad, px * 2), chr(c), 255, font=font, anchor="ls")
        on = {(x, px * 2 - 1 - y) for y in range(im.height) for x in range(im.width)
              if im.getpixel((x, y)) > threshold}
        left = min((x for x, _ in on), default=0)
        on = {(x - left + 1, y) for x, y in on}
        pen = TTGlyphPen(None)
        for loop in outlines(on):
            pen.moveTo(tuple(v * UNIT for v in loop[0]))
            for p in loop[1:]:
                pen.lineTo(tuple(v * UNIT for v in p))
            pen.closePath()
        g = f"uni{c:04X}"
        names[c] = g
        glyphs[g] = pen.glyph()
        w = max((x for x, _ in on), default=px // 4) + 2
        widths[g] = (w * UNIT, UNIT if on else 0)
    fb = FontBuilder(px * UNIT, isTTF=True)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap(names)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(widths)
    asc, desc = px * UNIT, -px * UNIT // 4
    fb.setupHorizontalHeader(ascent=asc, descent=desc)
    fb.setupNameTable({"familyName": name, "styleName": "Regular"})
    fb.setupOS2(sTypoAscender=asc, sTypoDescender=desc, usWinAscent=asc, usWinDescent=-desc)
    fb.setupPost()
    fb.save(dst)

    # self-check: letters exist, spacing is proportional, "o" keeps its hole
    f = TTFont(dst)
    assert all(ord(c) in f.getBestCmap() for c in "abcxyzABC019.,?!'"), "missing basic characters"
    adv = lambda c: f["hmtx"][names[ord(c)]][0]
    assert adv("i") < adv("m"), "spacing is not proportional"
    assert f["glyf"][names[ord("o")]].numberOfContours >= 2, "'o' filled in: raise --px or --threshold"


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("src"); a.add_argument("dst"); a.add_argument("--name", required=True)
    a.add_argument("--px", type=int, default=24); a.add_argument("--threshold", type=int, default=150)
    v = a.parse_args()
    build(v.src, v.dst, v.name, v.px, v.threshold)
    print("wrote", v.dst)
