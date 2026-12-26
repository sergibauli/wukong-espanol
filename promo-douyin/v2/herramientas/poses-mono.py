# Muñeco articulado del Rey Mono: recorta el dibujo de la web en piezas y compone las poses del tráiler.
# Salen arte/mono-poses.webp (4×3 celdas de 520×680, pies en y=620) y arte/mono-espalda.webp (5 celdas de 330).
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'); T=R+'/public/theme/'; A=R+'/promo-douyin/v2/arte/'
W,H=520,680; BX,BY=260,620
src=Image.open(T+'sala/comun/mono.webp').convert('RGBA'); O=(185,556)  # suelo del original
def pieza(pol,blando=1.2):
    m=Image.new('L',src.size,0); ImageDraw.Draw(m).polygon(pol,fill=255); m=m.filter(ImageFilter.GaussianBlur(blando))
    p=src.copy(); a=np.minimum(np.array(src)[...,3],np.array(m)); p.putalpha(Image.fromarray(a)); return p
CAB=pieza([(0,0),(400,0),(400,300),(300,300),(272,318),(240,328),(205,336),(165,334),(135,322),(118,312),(95,305),(60,300),(0,300)])
COLA=pieza([(290,345),(400,335),(400,500),(268,500),(272,478),(302,462),(312,440),(304,418),(289,398)],.8)
TOR=pieza([(55,300),(120,300),(280,300),(288,330),(287,352),(288,398),(300,425),(306,442),(296,462),(262,468),(232,482),(205,472),(180,466),(153,486),(128,474),(100,470),(55,450)])
PI=pieza([(80,440),(178,440),(182,500),(172,580),(70,580)]); PD=pieza([(176,440),(290,440),(300,580),(196,580),(190,500)])
def pon(L,p,piv,dst,ang=0,sx=1,sy=1):
    # lleva el punto piv del original a dst (celda), girando y escalando alrededor de él
    c,s=np.cos(np.radians(ang)),np.sin(np.radians(ang)); M=np.array([[c*sx,-s*sy],[s*sx,c*sy]]); I=np.linalg.inv(M); t=np.array(piv)-I@np.array(dst)
    q=p.copy(); arr=np.array(q).astype(np.float32); arr[...,:3]*=arr[...,3:]/255; q=Image.merge('RGBA',[Image.fromarray(arr[...,k].astype(np.uint8)) for k in range(4)])
    q=q.transform((W,H),Image.AFFINE,(I[0,0],I[0,1],t[0],I[1,0],I[1,1],t[1]),Image.BICUBIC); q=np.array(q).astype(np.float32); a=q[...,3:]/255; L[...]=q+L*(1-a)
def pose(dy=0,cab=(0,0,0,1,1),tor=(0,1,1),pi=(0,0,0,1,1),pd=(0,0,0,1,1),cola=(0,0,0),delante=False):
    L=np.zeros((H,W,4),np.float32); X=lambda x,y:(BX+x-O[0],BY+y-O[1]+dy)
    pon(L,COLA,(280,460),X(280+cola[0],460+cola[1]),cola[2])
    piernas=lambda:(pon(L,PI,(135,455),X(135+pi[0],455+pi[1]),pi[2],pi[3],pi[4]),pon(L,PD,(238,455),X(238+pd[0],455+pd[1]),pd[2],pd[3],pd[4]))
    if not delante: piernas()
    pon(L,TOR,(185,470),X(185,470),tor[0],tor[1],tor[2])
    if delante: piernas()
    pon(L,CAB,(185,322),X(185+cab[0],322+cab[1]),cab[2],cab[3],cab[4]); return L
def tira(f,brillo=1.0):
    im=Image.open(T+'hondo/mono-pose.webp').convert('RGBA'); w,h=336,396; c=im.crop((f%8*w,f//8*h,f%8*w+w,f//8*h+h)); a=np.array(c).astype(np.float32); r,g,b,al=[a[...,k] for k in range(4)]
    m=(al>248); brilla=(r>225)&(g>195)&(b>120)&(np.abs(r-g)<55); m&=~brilla; m=nd.binary_opening(m,iterations=2); l,n=nd.label(m); m=l==(1+np.argmax(nd.sum(m,l,range(1,n+1)))); m=nd.binary_dilation(m,iterations=2)&(al>200); m=nd.binary_fill_holes(m); return c,m
P=[pose(),                                                                                                   # 0 de pie
 pose(dy=62,cab=(0,14,0,1.04,.95),tor=(0,1.06,.92),pi=(-16,0,16,1.12,.44),pd=(14,0,-16,1.12,.44),cola=(6,0,24)),        # 1 agachado
 pose(dy=-34,cab=(4,-6,-5,.98,1.04),tor=(-3,.95,1.06),pi=(6,-6,7,.94,1.16),pd=(4,-22,-22,.98,.86),cola=(0,0,42)),     # 2 impulso
 pose(dy=-20,cab=(0,10,4,1,1),tor=(3,1,.95),pi=(-20,8,34,1.05,.66),pd=(22,8,-34,1.05,.66),cola=(2,-4,-34)),             # 3 encogido
 pose(dy=-26,cab=(-3,-4,5,1,1.02),tor=(3,.98,1.04),pi=(-10,-2,30,1,1.02),pd=(12,-2,-32,1,1.02),cola=(0,-6,-58)),        # 4 caída
 pose(dy=58,cab=(0,6,0,1,1),tor=(0,1.04,.95),pi=(-28,-6,34,1.24,.62),pd=(30,-6,-34,1.24,.62),cola=(14,-20,-8),delante=True), # 5 sentado
 pose(dy=58,cab=(-4,2,-7,1,1),tor=(0,1.04,.95),pi=(-28,-6,42,1.24,.60),pd=(30,-6,-26,1.24,.64),cola=(14,-24,-22),delante=True)] # 6 sentado, ladea
for f in (0,28,29,0):  # 8 y 9, risa; 7 y 10, de reserva
    c,m=tira(f); a=np.array(c).astype(np.float32); mm=nd.gaussian_filter(m.astype(np.float32),.7); a[...,3]=np.minimum(a[...,3],255*np.clip(mm*1.6-.3,0,1)); a[...,:3]*=a[...,3:]/255; ys,xs=np.where(m); k=2.12
    q=Image.merge('RGBA',[Image.fromarray(a[...,j].clip(0,255).astype(np.uint8)) for j in range(4)]).resize((int(336*k),int(396*k)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,70,2)); cx=int(np.median(xs[ys>ys.max()-14])*k); y0=int(ys.max()*k); L=Image.new('RGBA',(W,H)); L.paste(q,(BX-cx,BY-y0)); L=np.array(L).astype(np.float32); L[...,:3]=np.minimum(L[...,:3],L[...,3:]); P.append(L)
nu=Image.open(T+'hondo/mono-nube.webp').convert('RGBA'); s=500/nu.width; nu=nu.resize((500,int(nu.height*s))); q=np.array(nu).astype(np.float32); q[...,:3]*=q[...,3:]/255; L=np.zeros((H,W,4),np.float32); e=Image.fromarray(P[1].clip(0,255).astype(np.uint8)).rotate(-9,Image.BICUBIC,center=(BX,BY)); L[:H-70]=np.array(e).astype(np.float32)[70:]; y=H-nu.height-8; b=L[y:y+nu.height,10:510]; b[...]=q+b*(1-q[...,3:]/255); P.append(L)  # 11 en la nube
S=np.zeros((H*3,W*4,4),np.float32)
for i,p in enumerate(P): S[i//4*H:i//4*H+H,i%4*W:i%4*W+W]=p
def guarda(S,f): a=S[...,3:]; S=S.copy(); S[...,:3]=np.where(a>0,S[...,:3]*255/np.maximum(a,1),0); Image.fromarray(S.clip(0,255).astype(np.uint8)).save(f,quality=92,alpha_quality=100,method=5)
guarda(S,A+'mono-poses.webp')
# espalda: mismos colores y misma cresta alta que de frente
v=Image.open(T+'hondo/mono-vuela.webp').convert('RGBA'); E=np.zeros((420,330*5,4),np.float32)
for i in range(5):
    f=27+i; a=np.array(v.crop((f%7*330,f//7*330,f%7*330+330,f//7*330+330))).astype(np.float32); l,n=nd.label(a[...,3]>40); a[...,3]*=nd.binary_dilation(l==(1+np.argmax(nd.sum(a[...,3]>40,l,range(1,n+1)))),iterations=2)
    c=a[...,:3]/255; c=np.power(c,.74); g=c.mean(-1,keepdims=True); c=np.clip(g+(c-g)*1.22,0,1)*np.array([1.06,.98,.92]); a[...,:3]=c.clip(0,1)*255*(a[...,3:]/255); ys,xs=np.where(a[...,3]>200); top=ys[(xs>90)].min(); corte=top+48
    q=Image.fromarray(a.clip(0,255).astype(np.uint8)); cr=q.crop((0,top,330,corte)).resize((330,68),Image.BICUBIC); L=np.zeros((420,330,4),np.float32); y=120; L[y:y+330-corte]=a[corte:330]; L[y-68:y]=np.array(cr); E[:,i*330:i*330+330]=L
guarda(E,A+'mono-espalda.webp')
