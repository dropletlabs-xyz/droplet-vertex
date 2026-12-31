"""Builds the web font in assets/fonts from the original open-licence file.

    pip install fonttools brotli
    python tools/fonts.py <folder with the original>

Original, under the SIL Open Font License 1.1:
  ZalandoSans[wdth,wght].ttf         github.com/google/fonts, ofl/zalandosans
The licence asks for another name on changed files, hence "Vertex Sans".
"""
import sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'fonts'
LATIN = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | {0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2192, 0x00B7}

if __name__ == '__main__':
    name = 'ZalandoSans[wdth,wght].ttf'
    src = next((p for p in Path(sys.argv[1]).rglob('*') if p.name == name), None) or sys.exit(f'not found: {name}')
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'case', 'rvrn']
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.hinting = False; o.desubroutinize = True; o.notdef_outline = True
    font = TTFont(src); s = subset.Subsetter(o); s.populate(unicodes=LATIN); s.subset(font)
    font = instancer.instantiateVariableFont(font, {'wdth': (100, 112, 125), 'wght': (400, 400, 700)})
    for n in font['name'].names:
        if n.nameID in (1, 3, 4, 16): n.string = 'Vertex Sans'
        if n.nameID == 6: n.string = 'VertexSans'
    path = OUT / 'vertex-latin.woff2'; OUT.mkdir(parents=True, exist_ok=True); subset.save_font(font, str(path), o)
    print(f'{path.name} {path.stat().st_size / 1024:.1f} KB, {len(font.getBestCmap())} characters')
