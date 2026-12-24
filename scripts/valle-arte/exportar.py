# Pasa los PNG de Blender a WebP ligero. Uso: python3 exportar.py CARPETA_PNG public/theme/valle (los que falten se saltan)
import os, sys
from PIL import Image, ImageFilter
de, a = sys.argv[1:3]
for png, webp, ancho, q in [("f-pc", "fondo", 1920, 70), ("f-movil", "fondo-movil", 960, 68), ("d-pc", "hondo", 960, 60), ("d-movil", "hondo-movil", 480, 60), ("f-roca", "roca", 1400, 66), ("f-pino1", "pino1", 220, 80), ("f-pino2", "pino2", 220, 80), ("f-pino3", "pino3", 220, 80), ("f-tambor", "tambor", 400, 84), ("f-tabla", "tabla", 480, 80), ("f-boton", "boton", 360, 82), ("f-laton", "laton", 360, 82)] + [(f"i-{k}", f"isla-{k}", 460, 74) for k in ("vocales", "labios", "bambu", "trueno", "campana", "montana", "linterna")]:
    f = f"{de}/{png}.png"
    if not os.path.exists(f): continue
    i = Image.open(f); i = i.convert("RGB") if webp.startswith(("fondo", "hondo")) or webp == "roca" else i.convert("RGBA")
    if i.width > ancho: i = i.resize((ancho, round(i.height * ancho / i.width)), Image.LANCZOS)
    if webp.startswith('hondo'): i = i.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(5))  # el borde va con lo cercano: así no se deforma al moverse
    i.save(f"{a}/{webp}.webp", quality=q, method=6); print(webp, i.size, os.path.getsize(f"{a}/{webp}.webp") // 1024, "KB")
