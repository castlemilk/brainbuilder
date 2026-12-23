"""Cuts the web app's two variable fonts into the single weights a phone needs.

Run it from the repository root after changing a font: python3 apps/mobile/scripts/cut-fonts.py
It needs fonttools and brotli.
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

here = Path(__file__).resolve().parents[1]
source, out = here.parent / "web/src/design/fonts", here / "assets/fonts"
for family, weights in {"Onest": {"Regular": 400, "SemiBold": 600, "Bold": 700}, "Unbounded": {"Bold": 700}}.items():
    for name, weight in weights.items():
        font = instancer.instantiateVariableFont(TTFont(source / f"{family}-Variable.woff2"), {"wght": weight})
        for record in font["name"].names:
            if record.nameID in (1, 16): record.string = f"{family} {name}"
            if record.nameID in (2, 17): record.string = "Regular"
            if record.nameID == 4: record.string = f"{family} {name}"
            if record.nameID == 6: record.string = f"{family}-{name}"
        font["OS/2"].usWeightClass = weight
        font.flavor = None
        font.save(out / f"{family}-{name}.ttf")
        print(family, name, (out / f"{family}-{name}.ttf").stat().st_size)
