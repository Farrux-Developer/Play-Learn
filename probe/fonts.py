# Which of the characters Uzbek and Russian need does each emitted font file hold?
import glob, sys
from fontTools.ttLib import TTFont

WANTED = {
    "U+02BB turned comma (o', g')": 0x02BB,
    "U+02BC modifier apostrophe": 0x02BC,
    "U+2018 left quote": 0x2018,
    "U+2019 right quote": 0x2019,
    "Latin O": 0x4F,
    "Cyrillic П": 0x041F,
    "Cyrillic ё": 0x0451,
    "Cyrillic ў (uz-Cyrl)": 0x045E,
}
for path in sorted(glob.glob(".next/static/media/*.woff2")):
    font = TTFont(path)
    cmap = font.getBestCmap()
    name = font["name"].getDebugName(1)
    held = [label for label, code in WANTED.items() if code in cmap]
    print(f"{path.split('/')[-1]}  family={name}  glyphs={len(cmap)}")
    for label in WANTED:
        print(f"    {'yes' if label in held else 'NO '}  {label}")
