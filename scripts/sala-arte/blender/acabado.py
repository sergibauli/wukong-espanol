# Revelado: de los EXR lineales (escena y capa de rayos) al WebP final.
# python acabado.py escena.exr salida.webp ancho alto KB clave=valor…
import bpy,sys,io,os,numpy as np
from PIL import Image,ImageFilter
def lee(f):
    im=bpy.data.images.load(os.path.abspath(f));w,h=im.size;a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);return a.reshape(h,w,4)[::-1,:,:3].copy()
def esc(a,w,h):return np.stack([np.asarray(Image.fromarray(a[...,k].astype(np.float32),'F').resize((w,h),Image.LANCZOS if w<a.shape[1] else Image.BICUBIC)) for k in range(3)],-1)
def bor(a,r):
    # desenfoque gaussiano separable por FFT
    h,w=a.shape[:2];p=int(r*3)+1;b=np.pad(a,((p,p),(p,p),(0,0)),'edge');fy=np.fft.fftfreq(b.shape[0])[:,None];fx=np.fft.rfftfreq(b.shape[1])[None];g=np.exp(-2*(np.pi*r)**2*(fx**2+fy**2))[...,None];return np.fft.irfft2(np.fft.rfft2(b,axes=(0,1))*g,b.shape[:2],axes=(0,1))[p:p+h,p:p+w].astype(np.float32)
def lin(h):h=h.lstrip('#');c=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]);return np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
IN=np.array([[.842479062253094,.0423282422610123,.0423756549057051],[.0784335999999992,.878468636469772,.0784336],[.0792237451477643,.0791661274605434,.879142973793104]])
def agx(c,sat=1.2,pot=1.15,gan=(1,1,1)):
    v=np.maximum(c@IN,1e-10);v=np.clip((np.log2(v)+12.47393)/(4.026069+12.47393),0,1);x2=v*v;x4=x2*x2
    v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232
    v=np.maximum(v*np.array(gan),0)**pot;l=(v@np.array([.2126,.7152,.0722]))[...,None];v=l+sat*(v-l)
    v=v@np.linalg.inv(IN);return np.clip(v,0,1)  # ya en gamma de pantalla (~2.2)
def revela(f,O):
    a=lee(f);h,w=a.shape[:2];g=lambda k,d:float(O.get(k,d))
    if O.get('rayos'):
        r=lee(O['rayos']);r=esc(bor(r,g('rayb',1.)),w,h);r=np.maximum(r,0);k=g('raypot',1.);L=r.mean(-1,keepdims=True);r=r*(L/np.percentile(L,97))**(k-1) if k!=1 else r;a=a+r*lin(O.get('rayc','#fff0c0'))*g('ray',1.)
    # resplandor en tres anchos
    u=g('umbral',1.);b=np.minimum(np.maximum(a-u,0),12);bl=sum(k*bor(b,w*s) for k,s in((.5,.003),(.32,.012),(.18,.045)));a=a+bl*g('bloom',.35)
    if g('luces',0):L=bor(a.mean(-1,keepdims=True),w*.03);a=a/(1+g('luces',0)*np.maximum(L-.45,0))  # recoge las zonas grandes quemadas
    a=np.maximum(a*2**g('expo',0),0);v=agx(a,g('sat',1.2),g('pot',1.15))
    l=(v@np.array([.2126,.7152,.0722]))[...,None]
    if O.get('sombra'):q=np.array([int(O['sombra'][i:i+2],16)/255 for i in(1,3,5)]);v=v+(1-l)**3*g('ksombra',.12)*(q-.0)
    c=g('curva',0);v=np.clip(v,0,1);v=v+c*(v-.5)*v*(1-v)*4
    ne=g('negro',0);v=np.clip((v-ne)/(1-ne),0,1)
    # claridad local y nitidez
    k=g('clar',.0);v=v+k*(v-bor(v.astype(np.float32),w*.012)) if k else v
    y,x=np.mgrid[0:h,0:w];d=np.sqrt(((x/w-.5)*1.15)**2+((y/h-.48))**2);v=v*(1-g('vin',.3)*np.clip(d-.32,0,1)[...,None]**1.4*2.2)
    return np.clip(v,0,1).astype(np.float32)
if __name__=='__main__':
    f,out,WW,HH,KB=sys.argv[1:6];WW,HH,KB=int(WW),int(HH),int(KB);O=dict(a.split('=') for a in sys.argv[6:]);v=revela(f,O);im=Image.fromarray((v*255+.5).astype(np.uint8))
    if im.size!=(WW,HH):im=im.resize((WW,HH),Image.LANCZOS)
    if O.get('suave'):im=im.filter(ImageFilter.GaussianBlur(float(O['suave'])))  # solo móvil: a 3x no se nota y baja el peso
    s=float(O.get('nit',.5))
    if s:im=im.filter(ImageFilter.UnsharpMask(1.1,int(s*100),2))
    if out.endswith('.png'):im.save(out);sys.exit()
    lo,hi=5,95
    while hi-lo>1:
        q=(lo+hi)//2;b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6)
        if b.tell()<=KB*1000:lo=q
        else:hi=q
    im.save(out,'WEBP',quality=lo,method=6);print(out,im.size,'calidad',lo,os.path.getsize(out)//1000,'KB')
