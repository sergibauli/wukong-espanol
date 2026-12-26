import numpy as np,cv2
z=np.load('muro-base.npz');C=z['C'].astype(np.float32);ok=z['ok'].astype(np.uint8);L=z['L'];H,W=ok.shape
# poste del portal pintado fuera de sitio
ok[530:770,1376:1412]=0
ok=cv2.erode(ok,np.ones((5,5)))
# los bordes de cada banda (bajo la cornisa y al pie) se reflejan de la propia banda
V=z['V'];S0=z['S'];K=np.zeros((H,W),int)
corte=np.zeros((H,W),bool);corte[1:]=(V[1:]-V[:-1])>.5  # hacia abajo V salta de 0 a 1
for x in range(W):
    c=[0]+list(np.where(corte[:,x])[0])+[H]
    for a,b in zip(c[:-1],c[1:]):
        if b-a<24:continue
        q=np.where(ok[a:b,x])[0]
        if len(q)<12:continue
        i0,i1=a+q[0]+1,a+q[-1]-1
        if i0-a<60:
            for y in range(a,i0):
                r=min(i0+(i0-y),b-1)
                if ok[r,x]:C[y,x]=C[r,x];ok[y,x]=1
        if b-i1<60:
            for y in range(i1+1,b):
                r=max(i1-(y-i1),a)
                if ok[r,x]:C[y,x]=C[r,x];ok[y,x]=1
B,O=72,28;s=B-O;Q=500
pad=lambda a:np.concatenate([a[:,-Q:],a,a[:,:Q+B]],1)
src,so,sl=pad(C),pad(ok),pad(L);out=src.copy();kn=so.copy();out[so==0]=0
box=lambda a:cv2.boxFilter(a.astype(np.float32),-1,(B,B),anchor=(0,0),borderType=cv2.BORDER_CONSTANT)
val=box(so)>.995;Ls=np.stack([box(sl[...,k]) for k in range(4)],-1)
rng=np.random.default_rng(1);n=0
# de lo más rodeado de pintura a lo menos
todo=[(yy,x) for x in list(range(Q,Q+W,s)) for yy in list(range(0,H-B,s))+[H-B]]
for ronda in range(6):
    for yy,x in todo:
        k=kn[yy:yy+B,x:x+B]
        if k.all() or k.mean()<[.6,.45,.3,.2,.1,0][ronda]:continue
        T=out[yy:yy+B,x:x+B].copy();l=sl[yy:yy+B,x:x+B].mean((0,1));x0,x1=max(0,x-Q),min(src.shape[1],x+Q);y0,y1=max(0,yy-230),min(H,yy+230)
        S=src[y0:y1,x0:x1];h,w=S.shape[0]-B+1,S.shape[1]-B+1;e=((Ls[y0:y0+h,x0:x0+w]-l)**2).sum(-1)*1.2
        if k.sum()>40:
            m=np.repeat(k[...,None],3,2).astype(np.float32);e=e+cv2.matchTemplate(S,T*m,cv2.TM_SQDIFF,mask=m)/(k.sum()*3*40**2)
        e=np.where(val[y0:y0+h,x0:x0+w],e,1e9)
        if e.min()>1e8:continue
        q=np.argwhere(e<=e.min()*1.03+.002);a,b=q[rng.integers(len(q))];N=S[a:a+B,b:b+B]
        d=cv2.distanceTransform(k,cv2.DIST_L2,3);wg=np.clip(1-d/9,0,1);wg=np.where(k>0,wg*wg*(3-2*wg),1)[...,None]
        out[yy:yy+B,x:x+B]=N*wg+T*(1-wg);kn[yy:yy+B,x:x+B]=1;n+=1
        if x<Q+Q:out[yy:yy+B,x+W:x+W+B]=out[yy:yy+B,x:x+B][:,:out.shape[1]-x-W];kn[yy:yy+B,x+W:x+W+B]=1
R=out[:,Q:Q+W];print('bloques',n,'huecos',(kn[:,Q:Q+W]==0).mean())
# el borde de los costados con lo que se tejió pasada la vuelta
cv2.imwrite('muro.png',R.clip(0,255).astype('uint8')[...,::-1]);cv2.imwrite('a.jpg',cv2.resize(np.roll(R,300,1).clip(0,255).astype('uint8')[...,::-1],(1536,512),interpolation=cv2.INTER_AREA))
