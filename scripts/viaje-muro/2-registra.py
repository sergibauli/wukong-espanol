import cv2,numpy as np,sys
U='pinturas/'
for vista,f in (('lado','47ab51e8-image.png'),('detras','c2244c47-image.png'),('otrolado','da7b2edc-image.png')):
    a=cv2.imread(f'para-doubao/torre/torre-{vista}.png');b=cv2.imread(U+f);W,H=1500,1300
    b2=cv2.resize(b,(W,H),interpolation=cv2.INTER_AREA)
    ga,gb=[cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY)) for x in(a,b2)]
    s=cv2.SIFT_create(6000,contrastThreshold=.02);ka,da=s.detectAndCompute(ga,None);kb,db=s.detectAndCompute(gb,None)
    m=[x for x,y in cv2.BFMatcher().knnMatch(da,db,k=2) if x.distance<.8*y.distance]
    p=np.float32([ka[x.queryIdx].pt for x in m]);q=np.float32([kb[x.trainIdx].pt for x in m]);ok=np.hypot(*(p-q).T)<40;p,q=p[ok],q[ok]
    M,inl=cv2.estimateAffine2D(p,q,ransacReprojThreshold=4);e=np.hypot(*((p@M[:,:2].T+M[:,2])-q).T);print(vista,len(p),int(inl.sum()),M.round(4).tolist(),'err med',np.median(e[inl[:,0]>0]).round(2))
    S=1696/1500; M2=M.copy(); # lámina -> pintura (px reales)
    K=np.diag([b.shape[1]/W,b.shape[0]/H]);A=np.c_[K@M[:,:2],K@M[:,2]]
    out=cv2.warpAffine(b,np.float64([[A[0,0]*.75,A[0,1]*.75,A[0,2]],[A[1,0]*.75,A[1,1]*.75,A[1,2]]]),(2000,1733),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(f'pinta-{vista}.png',out)
    o=cv2.resize(out,(1500,1300));mix=o.copy();c=(np.indices((1300,1500)).sum(0)//0+0) if 0 else ((np.arange(1300)[:,None]//65+np.arange(1500)[None]//65)%2);mix[c==1]=a[c==1];cv2.imwrite(f'damero-{vista}.jpg',mix)
