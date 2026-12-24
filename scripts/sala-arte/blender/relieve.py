# Relieve tallado (dragón entre nubes ruyi) como mapa de alturas: rampa de mármol y columnas del B2.
from PIL import Image,ImageDraw,ImageFilter
def relieve(w,h,sd,ondas=2.5,am=.27,ancho=.115,nubes=70):
    g=np.random.default_rng(sd);base=Image.new('L',(w,h),0)
    def trazo(im,pts,an,alto):
        # sección redonda: capas cada vez más finas y más altas
        d=ImageDraw.Draw(im);n=len(pts);an=np.broadcast_to(an,(n,))
        for k in np.linspace(1,.12,7):
            v=int(alto*math.sqrt(1-k*k*.96))
            for i in range(n-1):
                r=max(1,an[i]*k/2);x,y=pts[i];d.line((x,y,*pts[i+1]),fill=v,width=int(max(1,r*2)));d.ellipse((x-r,y-r,x+r,y+r),fill=v)
    # nubes en espiral con cola
    for i in range(nubes):
        cx,cy=g.uniform(0,w),g.uniform(0,h);R0=w*g.uniform(.045,.085);s=1 if g.random()<.5 else -1;t=np.linspace(0,4.3*math.pi,60);r=R0*(1-t/(4.6*math.pi));trazo(base,np.stack([cx+s*r*np.cos(t+1.2),cy+r*np.sin(t+1.2)],1),R0*.24,120)
        q=np.linspace(0,1,24);trazo(base,np.stack([cx+s*(R0*.4+q*R0*3.2),cy+R0*.95+np.sin(q*5)*R0*.35],1),R0*.30*(1.05-q),105)
    base=base.filter(ImageFilter.GaussianBlur(w*.0025));A_=np.asarray(base,float)
    # dragón
    n=420;t=np.linspace(0,1,n);cy=h*(.93-.80*t);cx=w*(.5+am*np.sin(t*ondas*2*math.pi+.5)*(1-.45*t));an=w*ancho*2*np.interp(t,[0,.12,.5,.88,1],[.12,.45,1.,.85,.75]);P=np.stack([cx,cy],1);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];Nn=np.stack([-T[:,1],T[:,0]],1)
    dr=Image.new('L',(w,h),0);d=ImageDraw.Draw(dr)
    for i in range(8,n-20,7):b=P[i];q=b+Nn[i]*an[i]*.82-T[i]*an[i]*.25;d.polygon([tuple(b-T[i]*an[i]*.16),tuple(b+T[i]*an[i]*.16),tuple(q)],fill=130)
    for i,s in((95,1),(150,-1),(265,1),(330,-1)):
        a=P[i];e=a+Nn[i]*s*an[i]*1.15+T[i]*an[i]*.5;f=e+Nn[i]*s*an[i]*.35-T[i]*an[i]*1.0;trazo(dr,curva([a,e,f],14),an[i]*.34,170)
        for k in(-.9,-.3,.3,.9):trazo(dr,curva([f,f+Nn[i]*s*an[i]*.28*(1-abs(k)*.3)+T[i]*k*an[i]*.42,f+Nn[i]*s*an[i]*.42+T[i]*k*an[i]*.62-T[i]*an[i]*.12],8),an[i]*.10,190)
    trazo(dr,P,an,215);D_=np.asarray(dr.filter(ImageFilter.GaussianBlur(w*.002)),float)
    # escamas
    yy,xx=np.mgrid[0:h,0:w];cu=Image.new('F',(w,h),0);cv=Image.new('F',(w,h),0);du,dv=ImageDraw.Draw(cu),ImageDraw.Draw(cv);L_=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))])
    for i in range(n-1):
        for q in np.linspace(-.5,.5,25):p=P[i]+Nn[i]*an[i]*q;z=P[i+1]+Nn[i+1]*an[i+1]*q;w_=int(an[i]/12)+2;du.line((*p,*z),fill=float(L_[i]),width=w_);dv.line((*p,*z),fill=float(q*an[i]),width=w_)
    U,V=np.asarray(cu),np.asarray(cv);e=w*.036;a=U/e;fila=np.floor(a);b=V/e+.5*(fila%2);esc_=1-np.sqrt((a-fila-.0)**2+((b-np.floor(b)-.5)*1.5)**2);D_=D_+np.where(D_>120,np.clip(esc_,-.4,.8)*42,0)
    # cabeza: hocico, cuernos, melena y bigotes
    hd=Image.new('L',(w,h),0);c=P[-1];u=T[-1];v=Nn[-1];k=w*ancho*1.5;pt=lambda a_,b_:c+u*a_*k+v*b_*k
    for s in(-1,1):
        for j in range(5):trazo(hd,curva([pt(-.1,s*.35),pt(-.5-j*.14,s*(.9+j*.05)),pt(-1.0-j*.12,s*(.95-j*.16)),pt(-1.45,s*(.9-j*.2))],14),np.linspace(k*.16,k*.04,14),165)
        trazo(hd,curva([pt(.2,s*.25),pt(-.2,s*.75),pt(-.75,s*.72),pt(-1.15,s*1.12)],16),np.linspace(k*.18,k*.05,16),225);trazo(hd,curva([pt(1.05,s*.28),pt(1.2,s*.9),pt(.7,s*1.35),pt(.95,s*1.75)],18),np.linspace(k*.09,k*.03,18),200)
    trazo(hd,[pt(-.1,0),pt(.3,0),pt(.7,0),pt(1.1,0)],[k*1.05,k*.95,k*.66,k*.72],240);H_=np.asarray(hd,float)
    for s in(-1,1):
        x,y=pt(.42,s*.30);H_=H_+60*np.exp(-((xx-x)**2+(yy-y)**2)/(k*.10)**2)-70*np.exp(-(((xx-x)**2+(yy-y)**2)**.5-k*.17)**2/(k*.04)**2);x,y=pt(1.22,s*.16);H_=H_-90*np.exp(-((xx-x)**2+(yy-y)**2)/(k*.06)**2)
    # perla
    x,y=w*.5,h*.055;pe=np.clip(1-((xx-x)**2+(yy-y)**2)/(w*.055)**2,0,1)**.5*200
    m1=np.asarray(Image.fromarray(((D_>60)|(H_>60)).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(w*.004)),float)/255
    Z=A_*(1-m1);Z=np.maximum(np.maximum(Z,D_),np.maximum(H_,pe));x_=np.minimum(xx,w-1-xx);y_=np.minimum(yy,h-1-yy);return np.clip(Z,0,285)/285.
def img_h(n,Z):
    h,w=Z.shape;im=bpy.data.images.new(n,w,h,float_buffer=True,is_data=True);a=np.ones((h,w,4),np.float32);a[...,:3]=Z[::-1,:,None];im.pixels.foreach_set(a.ravel());im.pack();return im
