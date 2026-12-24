"""Rellena dos huecos quemados del render ancho de A1: detrás de un árbol y bajo un puente.

Uso, después de publicar-lago.py:  python scripts/lago-arte/tapar-huecos.py
Cada hueco es (x, y, ancho, alto) en la imagen publicada y la columna limpia de al
lado de la que se copia el agua, para no tocar el tronco ni las hojas. El último número
es desde qué claridad se considera hueco: bajo el puente, la piedra también es clara.
"""
import cv2
import numpy as np
from PIL import Image

FICHERO = "public/theme/unidades/lago/A1.webp"
HUECOS = [((984, 596, 44, 66), 1046, 165), ((1031, 704, 15, 46), 1024, 226)]

img = np.array(Image.open(FICHERO).convert("RGB")).astype("float32")
for (x, y, w, h), limpia, umbral in HUECOS:
    zona = img[y:y + h, x:x + w]
    # Lo casi blanco es hueco; el borde suave evita un recorte duro.
    peso = np.clip((zona.min(axis=2) - umbral) / 25, 0, 1)
    solido = cv2.morphologyEx((peso > 0.5).astype("uint8"), cv2.MORPH_OPEN, np.ones((2, 2), "uint8"))
    for _ in range(3 if umbral > 200 else 0):  # bajo el puente, el filo claro queda a la izquierda
        solido[:, :-1] = np.maximum(solido[:, :-1], solido[:, 1:])
    cerca = cv2.dilate(solido, np.ones((3, 3), "uint8"))
    peso = cv2.GaussianBlur(np.maximum(peso * cerca, solido).astype("float32"), (3, 3), 0)[..., None]
    fondo = img[y:y + h, limpia - 5:limpia + 6].mean(axis=1, keepdims=True)
    img[y:y + h, x:x + w] = zona * (1 - peso) + fondo * peso
Image.fromarray(img.clip(0, 255).astype("uint8")).save(FICHERO, quality=84, method=6)
