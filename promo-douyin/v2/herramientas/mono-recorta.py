# Recorte bueno del Rey Mono: dos redes de recorte (rembg v0.0.0: isnet-anime.onnx e isnet-general-use.onnx, gratuitas y en local; pip install onnxruntime opencv-python scipy) sobre las imágenes que saca mono-vivo.py.
# Uso: MODELOS=carpeta python mono-recorta.py ENTRADA SALIDA desde hasta. Izquierda, el color; derecha, la opacidad: el cuerpo tapa y las estelas y chispas se suman como luz.
import os, sys, numpy as np, cv2, onnxruntime as o
from scipy import ndimage as N
E, S = sys.argv[1:3]; so = o.SessionOptions(); so.intra_op_num_threads = 2; os.makedirs(S, exist_ok=True); disco = lambda r: np.hypot(*np.mgrid[-r:r+1, -r:r+1]) <= r+.3
RED = [(o.InferenceSession(f"{os.environ['MODELOS']}/{m}.onnx", so), np.array(q, np.float32)) for m, q in (('isnet-anime', (.485, .456, .406)), ('isnet-general-use', (.5, .5, .5)))]
for f in range(int(sys.argv[3]), int(sys.argv[4])):
    a = cv2.imread(f'{E}/f_{f:03d}.jpg')[:, :480].astype(np.float32); x = cv2.cvtColor(cv2.resize(a, (1024, 1024)), cv2.COLOR_BGR2RGB)/255; Y = []
    for s, q in RED: y = s.run(None, {s.get_inputs()[0].name: (x-q).transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]; Y.append(cv2.resize((y-y.min())/(y.max()-y.min()), (480, 854)))
    y = np.clip((np.maximum(*Y)-.28)/.34, 0, 1); m = a.max(2); l = N.gaussian_filter(m, 1.); B, G, R = a[..., 0], a[..., 1], a[..., 2]
    ne = N.binary_opening(l < 15, disco(2)); L, n = N.label(ne); t = np.bincount(L.ravel()); ne &= (t > 260)[L]; cu = N.binary_opening((y > .6) & ~ne, disco(5)); L, n = N.label(cu); cu = L == 1+np.argmax(np.bincount(L.ravel())[1:])
    ojos = np.zeros_like(ne); L, n = N.label(ne & N.binary_fill_holes(cu)); ys = np.flatnonzero(cu.any(1)); y0, H = ys[0], ys[-1]-ys[0]
    for i, sl in enumerate(N.find_objects(L), 1):
        if (L[sl] == i).sum() < 1500 and y0+.2*H < sl[0].start and sl[0].stop < y0+.6*H: ojos |= L == i
    est = ((B > R*1.12) & (G > R*1.05) & (l > 40)) & ~N.binary_erosion(cu, disco(8)); oro = (l > 60) & ~N.binary_dilation(cu, disco(2))  # azul y chispas sueltas: solo luz
    al = y*N.gaussian_filter((~(ne & ~N.binary_dilation(ojos, disco(2)))).astype(np.float32), .8); al = np.where(est | (oro & (Y[0]*Y[1] < .35)), 0, al); al = np.maximum(N.gaussian_filter(al, .7), np.clip((m-12)/200, 0, 1)); c = np.clip(a-6*(1-al[..., None]), 0, 255)
    cv2.imwrite(f'{S}/f_{f:03d}.jpg', np.concatenate([c, np.repeat(al[..., None]*255, 3, 2)], 1).astype(np.uint8), [1, 96])
