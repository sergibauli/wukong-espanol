# Desplaza la captura alta del mapa de sonidos: la cabecera se queda fija y el resto sube
import os
from PIL import Image
C = os.path.dirname(os.path.abspath(__file__)) + '/../capturas/'; im = Image.open(C + 'mapa-alto.png').convert('RGB'); W, H, CAB = 1230, 1770, 108; m = min(im.height - H, 330); os.makedirs(C + 'mapa', exist_ok=True)
for i in range(70):
    k = max(0, (i - 8) / 61); y = round(m * k * k * (3 - 2 * k)); f = im.crop((0, y, W, y + H)); f.paste(im.crop((0, 0, W, CAB)), (0, 0)); f.save(f'{C}mapa/f_{i:03d}.jpg', quality=90)
