"""La sorpresa «石龙» en piedra gris con oro: quita el verde a capturas/vj-piedra y lo deja en capturas/vj-piedra-gris (solo color)."""
import cv2, numpy as np, os, glob
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capturas'); os.makedirs(R + '/vj-piedra-gris', exist_ok=True)
for f in sorted(glob.glob(R + '/vj-piedra/f_*')):
    b = cv2.imread(f); H, S, V = cv2.split(cv2.cvtColor(b.astype(np.float32) / 255, cv2.COLOR_BGR2HSV))
    m = np.clip((H - 56) / 12, 0, 1) * np.clip((238 - H) / 10, 0, 1) * np.clip((S - .02) / .05, 0, 1)
    m = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5))), (0, 0), 1.6)[..., None]; g = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None] * 1.08 + 6
    cv2.imwrite(f.replace('vj-piedra/', 'vj-piedra-gris/').replace('vj-piedra\\', 'vj-piedra-gris\\'), np.clip(b * (1 - m) + g * np.array([.92, .97, 1.02], np.float32) * m, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 97])
