# Une las vistas pintadas en un solo desplegado de la pared (vueltas × altura) y sintetiza lo que falta con la propia pintura.
import numpy as np,cv2,os
TAU=2*np.pi;W,H=3072,1024;META=60
R0,MENGUA,PASO,H0,SUBE,ANCHO=7.4,1.7,1.38,.14,.2,.7
T=[0.]
for i in range((META+3)*20):T.append(T[-1]+(PASO/20)/(R0-MENGUA*T[-1]/TAU))
T=np.array(T);sde=lambda g:np.interp(g,T,np.arange(len(T))/20);alto=lambda g:H0+SUBE*sde(g);GF=np.interp(60*20,np.arange(len(T)),T);CIMAY=H0+SUBE*60+.06
f=(np.arange(W)+.5)/W;y=(1-(np.arange(H)+.5)/H)*12.5-.1
S=np.full((H,W),2.);V=np.zeros((H,W));K=np.full((H,W),-1)
for k in range(0,4):
    g=(f+k)*TAU
    a=alto(np.minimum(g,GF))-.1;g2=g+TAU;b=np.where(g2<=GF,alto(np.minimum(g2,GF)),CIMAY)-.0
    a=np.where(g<=GF,a,99)
    m=(y[:,None]>=a)&(y[:,None]<b);v=(y[:,None]-a)/np.maximum(b-a,.01);S=np.where(m,sde(np.minimum(g,GF))[None],S);V=np.where(m,v,V);K=np.where(m,k,K)
fal=K<0;V=np.where(fal,np.clip((y[:,None]+.1)/(alto(f*TAU)+.1),0,1),V)
SB=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# mundos: ámbar → jade (sube con la altura y con el camino) → rubí → amatista
jade=np.where(fal,SB(-.2,.2,V-.62)*SB(2.2,3.6,alto(f*TAU))[None],SB(-.22,.22,V-.58+.58*SB(3,15,S)));rubi=np.where(fal,0,SB(27,32,S+(V-.5)*8));ama=np.where(fal,0,SB(43.5,46,S))
L=np.stack([(1-jade)*(1-rubi),jade*(1-rubi),rubi*(1-ama),ama],-1).astype(np.float32)
C=np.zeros((H,W,3),np.float32);A=np.zeros((H,W),np.float32)
dentro=(~(fal&(alto(f*TAU)[None]<1.9)))*((V>.05)&(V<np.where(fal,.90,.93))&(y[:,None]>.12)).astype(np.uint8)
AZ=dict(frente=0,arriba=0,lado=1,detras=2,otrolado=3)
for x in('arriba','otrolado','lado','detras','frente'):
    p=f'desp-{x}.raw'
    if not os.path.exists(p):continue
    a=np.fromfile(p,np.uint8).reshape(2048,6144,4)[::-1];al=a[...,3];ok=((al>55)).astype(np.uint8);ok=cv2.morphologyEx(ok,cv2.MORPH_CLOSE,np.ones((5,5)));ok=cv2.erode(ok,np.ones((13,13)))
    w=ok*np.clip((al/255.-.2)/.5,0,1);w=cv2.GaussianBlur(w.astype(np.float32),(0,0),5)*ok
    rgb=cv2.resize(a[...,:3].astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);w=cv2.resize(w.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)*dentro
    q=(.02 if x=='arriba' else 1)*w**2;C+=rgb*q[...,None];A+=q
ok=A>.0002;C[ok]/=A[ok][:,None];C[~ok]=0
ok=cv2.morphologyEx(ok.astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7)));C[ok==0]=0
print('pintado',ok.mean())
# huecos pequeños
X=lambda a:np.concatenate([a[:,-600:],a,a[:,:600]],1)
Cx,okx=X(C),X(ok);hue=((cv2.morphologyEx(okx,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)))==1)&(okx==0)).astype(np.uint8)
Ci=cv2.inpaint(Cx.astype(np.uint8),hue,5,cv2.INPAINT_TELEA).astype(np.float32);C=Ci[:,600:-600];ok=(okx|hue)[:,600:-600]
np.savez('muro-base.npz',C=C.astype(np.uint8),ok=ok,L=L,S=S.astype(np.float32),V=V.astype(np.float32),fal=fal)
cv2.imwrite('m1.jpg',cv2.resize(C[...,::-1],(1536,512)));cv2.imwrite('m2.jpg',cv2.resize((L@np.float32([[230,160,90],[80,190,140],[170,40,40],[150,110,220]]))[...,::-1],(1536,512)))
