"""Recorta la fuente de pincel de la impresión (public/theme/impresion/pincel.woff2) a los caracteres que hacen falta:
títulos en chino de unidades, clases, teoría, diálogos y lecturas, y los rótulos de src/components/impresion/.

    pip install fonttools brotli
    npm pack @fontsource/ma-shan-zheng   # Ma Shan Zheng, licencia SIL OFL 1.1
    python3 scripts/impresion/fuente.py CARPETA_DEL_PAQUETE

Repetir tras añadir unidades (o rótulos nuevos). Un carácter que falte sale con el Kaiti del sistema.
"""
import glob
import json
import re
import sys
import tempfile
from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont

HAN = re.compile("[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]")
quiero = set("0123456789")
for f in glob.glob("src/components/impresion/*.js*"):
    quiero |= set(HAN.findall(open(f, encoding="utf8").read()))
TITULO = re.compile(r'"?(?:titulo\w*(?:Chino|Zh)|instruccionChino)"?\s*:\s*(["\'`])(.*?)\1')
for f in glob.glob("src/data/modulos/*.js*") + glob.glob("src/data/plus/*.json"):
    for m in TITULO.finditer(open(f, encoding="utf8").read()):
        quiero |= set(HAN.findall(m.group(2)))

partes = []
with tempfile.TemporaryDirectory() as tmp:
    for f in sorted(glob.glob(f"{sys.argv[1]}/files/*-400-normal.woff2")):
        fuente = TTFont(f)
        dentro = quiero & {chr(c) for c in fuente.getBestCmap()}
        if not dentro:
            continue
        o = subset.Options()
        o.layout_features = []
        o.hinting = False
        s = subset.Subsetter(o)
        s.populate(text="".join(dentro))
        s.subset(fuente)
        fuente.flavor = None
        partes.append(f"{tmp}/{len(partes)}.ttf")
        fuente.save(partes[-1])
    unida = Merger().merge(partes)
    unida.flavor = "woff2"
    unida.save("public/theme/impresion/pincel.woff2")
print(len(quiero), "caracteres pedidos;", len(unida.getBestCmap()), "en la fuente")
