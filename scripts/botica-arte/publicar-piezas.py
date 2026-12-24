# Monta los giros de piezas.py: NOMBRE.webp (de frente) y NOMBRE-giro.webp (36 vistas en 6 × 6). Uso: python3 publicar-piezas.py CARPETA [pieza…]
import os, sys
from PIL import Image
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/theme/botica/piezas'); T = 168; os.makedirs(B, exist_ok=True)
for n in sys.argv[2:] or sorted(os.listdir(sys.argv[1])):
    d = os.path.join(sys.argv[1], n); fs = [os.path.join(d, f'{k:02d}.png') for k in range(36)]
    if not all(map(os.path.exists, fs)): print('incompleta', n); continue
    Image.open(fs[0]).convert('RGBA').save(f'{B}/{n}.webp', quality=82, alpha_quality=85, method=6)
    im = Image.new('RGBA', (T*6, T*6))
    for k, f in enumerate(fs): im.paste(Image.open(f).convert('RGBA').resize((T, T), Image.LANCZOS), (k % 6*T, k//6*T))
    im.save(f'{B}/{n}-giro.webp', quality=45, alpha_quality=70, method=6); print(n, os.path.getsize(f'{B}/{n}-giro.webp')//1024, 'KB')
