# Giro del arranque (212-248) sin cuadros: el fondo sale del render del guion y el mono, del tramo v3-giro.
# python3 giro-limpio.py CARPETA   con CARPETA/g/212.png… (render.cjs 7 8.4) y CARPETA/v/212.png… (v3-giro-212-248.mp4); escribe CARPETA/s/*.png
# Después: ffmpeg -framerate 30 -start_number 212 -i s/%d.png -vf scale=out_color_matrix=bt601:out_range=tv,format=yuv420p -crf 8 v4-giro-212-248.mp4 (bt601: así salen los demás renders)
import cv2, numpy as np, os, sys
W=sys.argv[1].rstrip('/')+'/'; os.makedirs(W+'s',exist_ok=True)
sift=cv2.SIFT_create(4000)
for n in range(212,249):
    g=cv2.imread(f'{W}g/{n}.png'); v=cv2.imread(f'{W}v/{n}.png'); m=np.full(g.shape[:2],255,np.uint8)
    if n<246: m[930:1700,180:900]=0
    kg,dg=sift.detectAndCompute(cv2.cvtColor(g,6),m); kv,dv=sift.detectAndCompute(cv2.cvtColor(cv2.GaussianBlur(v,(0,0),1.2),6),m)
    q=[a for a,b in cv2.BFMatcher().knnMatch(dg,dv,k=2) if a.distance<.75*b.distance]
    H,i=cv2.estimateAffinePartial2D(np.float32([kg[a.queryIdx].pt for a in q]),np.float32([kv[a.trainIdx].pt for a in q]),ransacReprojThreshold=2.5)
    r=np.hypot(H[0,0],H[1,0]); H0=np.abs(H-np.eye(3)[:2]); c=H@[540,960,1]
    u=np.clip((n-214)/10,0,1) if n<225 else 0; u=u*u*(3-2*u); e=np.exp(np.log(1.0817)*u); H=np.array([[e,0,540+u-e*540],[0,e,960-e*960]])
    w=cv2.warpAffine(g,H,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    d=cv2.GaussianBlur(np.abs(w.astype(np.float32)-v).max(2),(0,0),5); t=((d>38)).astype(np.uint8)
    z=np.zeros_like(t)
    if n<240: z[950:1640,190:880]=1
    else: z[1165:1440,375:645]=1; t=(d>18).astype(np.uint8)
    t&=z
    k,lab,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(t,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8)))
    ar=st[1:,4].max() if k>1 else 0; M=(lab==1+int(np.argmax(st[1:,4]))).astype(np.uint8) if ar>6000 and 214<=n else np.zeros_like(t)
    M=cv2.dilate(M,cv2.getStructuringElement(2,(27,27))); a=cv2.GaussianBlur(M.astype(np.float32),(0,0),7)[...,None]
    if 214<=n<=218 or n>=247:  # con el velo de luz la diferencia no basta: óvalo entero y muy difuminado
        a=np.zeros(d.shape,np.float32); cv2.ellipse(a,(530,1290) if n<240 else (490,1300),(300,290) if n<240 else (115,150),0,0,360,1,-1); a=np.maximum(cv2.GaussianBlur(a,(0,0),22 if n<240 else 38)[...,None], cv2.GaussianBlur(M.astype(np.float32),(0,0),7)[...,None] if n<240 else 0)
    o=w*(1-a)+v*a; cv2.imwrite(f'{W}s/{n}.png',o.clip(0,255).astype(np.uint8)); print(n,len(q),int(i.sum()),round(r,4),np.round(c-[540,960],1),ar, st[1+int(np.argmax(st[1:,4]))][:4] if k>1 else '')

q=cv2.imread(W+'s/225.png'); r=cv2.imread(W+'s/226.png'); x0,x1,y0,y1=505,735,822,908  # el letrero 悟空西语 falta en ese fotograma: se toma del siguiente
mt=cv2.matchTemplate(q[y0-60:y1+20,x0-40:x1+40],r[y0-40:y1,x0-20:x1+20],5); _,_,_,l=cv2.minMaxLoc(mt); dx,dy=l[0]-20,l[1]-20; print('letrero',dx,dy)
a=np.zeros(q.shape[:2],np.float32); a[y0+dy+12:y1+dy-12,x0+dx+14:x1+dx-14]=1; a=cv2.GaussianBlur(a,(0,0),4)[...,None]
cv2.imwrite(W+'s/225.png',(q*(1-a)+cv2.warpAffine(r,np.float32([[1,0,dx],[0,1,dy]]),(1080,1920))*a).astype(np.uint8))
