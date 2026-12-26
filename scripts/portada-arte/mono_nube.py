import numpy as np
from PIL import Image, ImageFilter, ImageDraw
S='/tmp/claude-0/s/469408752157/scratchpad/maq/'; T='/home/user/ai-espanol/public/theme/'
A=Image.open(S+'mono-c.png'); B=Image.open(S+'solo-c.png'); W,H=A.size
rgb=np.asarray(A.convert('RGB'),float); aa=np.asarray(A.getchannel('A'),float)/255
so=np.zeros((H,W)); b=np.asarray(B.getchannel('A'),float)/255; h=min(b.shape[0],H-10); w=min(b.shape[1],W-80); so[10:10+h,80:80+w]=b[:h,:w]
cola=np.zeros((H,W)); cola[214:293,94:182]=aa[214:293,94:182]; mo=np.maximum(so,cola)
# nube: lo demás, y por debajo del mono se rellena extendiendo su color
nu=aa*(1-np.clip(mo*1.6,0,1)); nu[:296]=0
duro=np.asarray(Image.fromarray((np.clip(mo*3,0,1)*255).astype('uint8')).filter(ImageFilter.MaxFilter(7)))/255
ok=(aa>.9)*(1-duro); ok[:300]=0; c=rgb*ok[...,None]; k=ok.copy(); out=rgb.copy(); hecho=ok>0
for r in (2,4,8,16,32,60):
    g=np.exp(-np.arange(-3*r,3*r+1)**2/(2.*r*r)); g/=g.sum()
    f=lambda x:np.apply_along_axis(lambda v:np.convolve(np.pad(v,3*r),g,'valid'),1,np.apply_along_axis(lambda v:np.convolve(np.pad(v,3*r),g,'valid'),0,x))
    kk=f(k); cc=np.stack([f(c[...,i]) for i in range(3)],-1); m=(~hecho)&(kk>.02); out[m]=(cc[m]/kk[m][:,None]); hecho|=m
P=Image.new('L',(W,H)); ImageDraw.Draw(P).polygon([(70,350),(120,322),(180,318),(260,326),(350,306),(440,318),(470,400),(400,450),(120,430)],fill=255); p=np.asarray(P.filter(ImageFilter.GaussianBlur(3)),float)/255
na=np.maximum(nu,p*np.clip(duro+ (aa>.5),0,1)); na=np.maximum(na,p)*1.0; na[322:]=np.maximum(na[322:],aa[322:]); m=ok<.5; out[m]=out[m]*.5+np.array([252,208,138])*.5; na[:300]*=np.linspace(0,1,300)[:,None]**8
def rgba(c,a): return Image.fromarray(np.dstack([np.clip(c,0,255),np.clip(a,0,1)*255]).astype('uint8'),'RGBA')
at=Image.new('RGBA',(W,H*2)); at.paste(rgba(rgb,mo),(0,0)); at.paste(rgba(out,na),(0,H)); at=at.resize((W*3//2,H*3),Image.LANCZOS)
at.save(T+'hondo/mono-nube-oro.webp',quality=88,method=6); print(at.size)
v=Image.new('RGB',(W*2,H),'#207020'); n=rgba(out,na); v.paste(n,(0,0),n); q=rgba(rgb,mo); v.paste(q,(W,0),q); v.save(S+'ver2.png')
import os
os.makedirs(T+'reino',exist_ok=True)
for i,k in enumerate(('aprende','escucha','habla','juega')):
    t=Image.open(S+f't{i}-c.png'); a=t.getchannel('A'); g=Image.new('L',(t.width+2,t.height+2)); g.paste(a.point(lambda v:255 if v>110 else 0),(1,1)); ImageDraw.floodfill(g,(0,0),128); f=g.crop((1,1,t.width+1,t.height+1)).point(lambda v:255 if v==0 else 0)
    a=Image.fromarray(np.maximum(np.asarray(a),np.asarray(f))) if i!=1 else a; t.putalpha(a); t=t.crop(a.point(lambda v:255 if v>40 else 0).getbbox()); s=Image.new('RGBA',(156,116)); s.paste(t,((156-t.width)//2,116-t.height-2)); s=s.resize((312,232),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,70,2)); s.save(T+f'hondo/icono-{k}.webp',quality=88,method=6)
