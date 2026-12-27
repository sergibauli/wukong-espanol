# Quita el fondo magenta: alfa por distancia al color del fondo y «despill» de los bordes
import sys,numpy as np
from PIL import Image
def clave(p,lo=.10,hi=.46):
    a=np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255
    e=np.concatenate([a[:12].reshape(-1,3),a[-12:].reshape(-1,3)]);K=np.median(e,0)
    # cuánto magenta hay: min(R,B)-G, en proporción al del fondo
    m=np.clip((np.minimum(a[...,0],a[...,2])-a[...,1])/(min(K[0],K[2])-K[1]),0,1)
    al=1-np.clip((m-lo)/(1-lo-.04),0,1)
    # los píxeles rojos, rosas o morados propios: solo es fondo si además tienen el tono del fondo
    d=np.linalg.norm(a-K,axis=-1); al=np.where(d>.75,1,al); 
    c=(a-(1-al[...,None])*K)/np.maximum(al[...,None],.05); c=np.clip(c,0,1)
    al[al<.04]=0
    return np.dstack([c,al]),K
if __name__=='__main__':
    for p in sys.argv[1:]:
        x,K=clave(p);Image.fromarray((x*255+.5).astype('uint8'),'RGBA').save(p.replace('.webp','k.png'));print(p,x.shape,K.round(2))
