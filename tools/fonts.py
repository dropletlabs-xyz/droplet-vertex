"""Builds the web fonts in assets/fonts from the original open-licence files.

The Chinese files hold only the characters that the site uses, so run this again after new Chinese words
are added to content.js. `python tools/fonts.py --check` reports missing characters without building.

    pip install fonttools brotli
    python tools/fonts.py <folder with the originals>

Originals, all under the SIL Open Font License 1.1:
  ZalandoSans[wdth,wght].ttf         github.com/google/fonts, ofl/zalandosans
  GlowSansSC-Wide-Medium.otf         github.com/welai/glow-sans, release 0.93
  GlowSansSC-Extended-Regular.otf    same
  GlowSansSC-Extended-Medium.otf     same
The licence asks for other names on changed files, hence "Vertex Sans".
"""
import re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'fonts'
LATIN = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | {0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2192, 0x00B7}
CJK = re.compile(r'[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]')
SC = {'vertex-sc-head': 'GlowSansSC-Wide-Medium.otf', 'vertex-sc-400': 'GlowSansSC-Extended-Regular.otf', 'vertex-sc-500': 'GlowSansSC-Extended-Medium.otf'}


def used():
    files = [ROOT / 'content.js', *ROOT.glob('*.html'), *(ROOT / 'js').glob('*.js')]
    return {ord(c) for f in files for c in CJK.findall(f.read_text('utf8'))} | {ord(c) for c in '，。、：；？！（）《》'}


def find(src, name):
    hit = next((p for p in Path(src).rglob('*') if p.name == name), None)
    return hit or sys.exit(f'not found in {src}: {name}')


def save(font, codes, name, family, axes=None):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'case', 'rvrn']
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.hinting = False; o.desubroutinize = True; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(unicodes=codes); s.subset(font)
    if axes: font = instancer.instantiateVariableFont(font, axes)
    for n in font['name'].names:
        if n.nameID in (1, 3, 4, 16): n.string = family
        if n.nameID == 6: n.string = family.replace(' ', '')
    path = OUT / f'{name}.woff2'; subset.save_font(font, str(path), o)
    print(f'{path.name:22} {path.stat().st_size / 1024:6.1f} KB  {len(font.getBestCmap())} characters')


if __name__ == '__main__':
    need = used()
    if '--check' in sys.argv:
        bad = {n: ''.join(chr(c) for c in sorted(need - set(TTFont(OUT / f'{n}.woff2').getBestCmap()))) for n in SC}
        bad = {k: v for k, v in bad.items() if v}
        print(bad or f'all {len(need)} characters present'); sys.exit(bool(bad))
    src = sys.argv[1]; OUT.mkdir(parents=True, exist_ok=True)
    z = TTFont(find(src, 'ZalandoSans[wdth,wght].ttf'))
    save(z, LATIN, 'vertex-latin', 'Vertex Sans', {'wdth': (100, 112, 125), 'wght': (400, 400, 700)})
    for name, file in SC.items():
        f = TTFont(find(src, file)); lost = need - set(f.getBestCmap())
        if lost: print('  the original lacks', ''.join(map(chr, lost)))
        save(f, need, name, 'Vertex Sans SC')
