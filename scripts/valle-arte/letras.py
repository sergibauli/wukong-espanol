# Contornos de las letras talladas del valle (Source Serif 4, peso 700) → src/components/pron/valle/letras.json
# Uso: python letras.py   (pip install fonttools brotli skia-pathops)
import json, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.basePen import BasePen
from fontTools.ttLib.removeOverlaps import removeOverlaps
raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
f = TTFont(f"{raiz}/public/fuentes/source-serif-4.woff2"); ejes = {a.axisTag: (a.minValue, a.defaultValue, a.maxValue) for a in f["fvar"].axes}; print(ejes)
f = instantiateVariableFont(f, {k: (min(700, v[2]) if k == "wght" else v[1]) for k, v in ejes.items()}); mapa = f.getBestCmap(); gs = f.getGlyphSet(); T = 1000 / f["head"].unitsPerEm
letras = "abcdefghijklmnopqrstuvwxyzáéíóúüñ"
try: removeOverlaps(f, [mapa[ord(c)] for c in letras])
except Exception as e: print("sin unir solapes:", e)
class P(BasePen):
    def __init__(s): super().__init__(gs); s.o = []
    def p(s, k, *q): s.o.append(" ".join([k] + [str(round(v * T)) for a in q for v in a]))
    def _moveTo(s, a): s.p("m", a)
    def _lineTo(s, a): s.p("l", a)
    def _qCurveToOne(s, c, a): s.p("q", a, c)
    def _curveToOne(s, c, d, a): s.p("b", a, c, d)
g = {}
for c in letras:
    p = P(); gs[mapa[ord(c)]].draw(p); g[c] = {"ha": round(gs[mapa[ord(c)]].width * T), "o": " ".join(p.o)}
h = f["hhea"]; d = {"glyphs": g, "resolution": 1000, "familyName": "Source Serif 4", "ascender": round(h.ascent * T), "descender": round(h.descent * T), "underlineThickness": 50, "boundingBox": {"yMin": -300, "yMax": 1000, "xMin": 0, "xMax": 1000}}
json.dump(d, open(f"{raiz}/src/components/pron/valle/letras.json", "w"), separators=(",", ":"), ensure_ascii=False); print(len(g), os.path.getsize(f"{raiz}/src/components/pron/valle/letras.json"))
