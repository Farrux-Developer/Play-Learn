# Temporary: saves a copy of a font under another name, so that CSS `local()` finds it.
import sys
from fontTools.ttLib import TTFont

source, target, family, style, postscript = sys.argv[1:6]
font = TTFont(source)
for record in font["name"].names:
    if record.nameID == 1:
        record.string = family
    elif record.nameID == 2:
        record.string = style
    elif record.nameID == 4:
        record.string = family if style == "Regular" else f"{family} {style}"
    elif record.nameID == 6:
        record.string = postscript
    elif record.nameID == 16:
        record.string = family
    elif record.nameID == 17:
        record.string = style
font.save(target)
