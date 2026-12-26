# Genera el dragón 3D del dado (src/pages/juegos/viaje/dragon.js): láminas por capas y dragon-malla.bin.
# Necesita en la carpeta de trabajo calma-full.webp, fuego-full.webp y dragon-ojos.webp: son dragon-dado.webp, dragon-fuego.webp y dragon-ojos.webp del commit cd8923ea.
import cv2,numpy as np,json,sys
from PIL import Image
W,H=1024,1573; D=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../public/juegos/viaje/')
rd=lambda f:np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255
A=rd('calma-full.webp'); F=rd('fuego-full.webp')
pol=lambda ps:cv2.fillPoly(np.zeros((H,W),np.uint8),[np.int32(np.array(ps)*8)],255,cv2.LINE_AA,3)>127
def linea(ps,g):
  p=curva(np.array([(*q,0,0) for q in ps],np.float32),12)[:,:2]; m=np.zeros((H,W),np.uint8); cv2.polylines(m,[np.int32(p*8)],False,255,g,cv2.LINE_AA,3); return m>127
def curva(P,n=24):
  P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
  for i in range(1,len(P)-2):
    for t in np.linspace(0,1,n,endpoint=False):
      a,b,c,d=P[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
  o.append(P[-2]); return np.array(o,np.float32)
cab=pol([(298,172),(330,50),(366,52),(372,130),(385,140),(395,160),(408,110),(420,125),(415,150),(404,185),(405,205),(414,222),(419,205),(414,180),(417,150),(423,152),(437,186),(452,170),(470,140),(485,124),(486,160),(497,186),(511,170),(512,185),(508,195),(517,170),(508,150),(520,153),(534,175),(538,195),(536,150),(545,140),(552,165),(558,186),(580,160),(592,130),(596,90),(581,52),(590,46),(604,70),(610,110),(604,150),(602,178),(620,175),(634,153),(641,162),(625,190),(600,208),(582,215),(597,218),(600,235),(625,222),(630,235),(618,270),(630,265),(630,300),(612,335),(622,338),(618,350),(590,385),(597,392),(570,408),(562,425),(545,430),(533,440),(530,465),(545,490),(535,512),(510,540),(478,565),(455,545),(418,515),(403,480),(425,470),(420,455),(410,440),(392,430),(372,408),(352,388),(335,362),(305,290),(305,225),(340,225)])
big=[[(428,472),(418,455),(405,452),(380,443),(355,425),(330,400),(310,380),(298,350),(290,310),(275,270),(240,245),(200,242),(165,262),(156,293)],[(513,465),(520,445),(540,420),(560,417),(590,415),(615,402),(640,375),(655,335),(680,300),(720,262),(760,243),(800,243),(825,262),(815,285),(800,282)]]
bigs=(linea(big[0],11)|linea(big[1],11))&~cab
fre=pol([(440,935),(462,895),(500,845),(545,800),(600,772),(655,752),(700,745),(735,736),(765,745),(800,738),(835,740),(850,750),(898,750),(893,772),(950,778),(1024,780),(1024,1120),(985,1182),(900,1246),(800,1288),(700,1313),(600,1338),(500,1368),(400,1390),(300,1388),(150,1365),(40,1250),(30,1165),(60,1120),(10,1065),(40,1055),(105,1035),(110,1010),(186,998),(192,1012),(200,1040),(222,1085),(250,1122),(262,1142),(205,1150),(215,1180),(250,1203),(300,1210),(400,1195),(470,1180),(545,1160),(590,1120),(612,1100),(612,1130),(680,1118),(740,1085),(800,1040),(845,990),(850,950),(830,920),(780,895),(720,890),(640,895),(600,912),(560,925),(500,932)])&~cab
cue=pol([(395,0),(830,0),(830,380),(795,400),(790,470),(778,490),(790,520),(855,590),(790,670),(745,645),(735,612),(690,602),(640,637),(560,667),(540,690),(640,690),(705,735),(760,830),(765,930),(805,1020),(805,1040),(612,1200),(400,1200),(262,1142),(222,1085),(192,1010),(183,920),(180,850),(195,830),(205,795),(225,745),(262,700),(290,655),(350,635),(400,598),(470,568),(560,518),(600,488),(640,440),(652,400),(645,320),(625,250),(600,215),(560,215),(400,215)])&~cab&~fre
tra=~cab&~fre&~cue
TUB={'cuello':[(700,1090,45,-.06),(560,1150,45,-.02),(420,1120,75,.0),(320,1040,82,.05),(268,920,82,.08),(275,800,82,.09),(345,700,84,.10),(450,630,82,.11),(570,570,80,.11),(670,490,80,.10),(720,370,72,.07),(700,240,75,.03),(620,150,70,-.02),(520,130,62,-.06),(430,170,60,-.09)],
'frente':[(480,925,30,-.20),(560,850,52,-.18),(680,825,62,-.14),(800,835,72,-.08),(895,890,85,0),(935,980,88,.08),(900,1090,112,.14),(790,1175,122,.19),(640,1225,112,.23),(480,1270,98,.24),(320,1295,92,.23),(190,1265,95,.18),(130,1180,70,.10),(140,1095,62,.02),(190,1040,45,-.05)],
'atras1':[(460,600,45,-.22),(300,552,45,-.27),(170,590,62,-.30),(88,700,64,-.31),(115,810,66,-.29),(230,870,55,-.24)],
'atras2':[(600,660,40,-.2),(700,600,50,-.25),(800,540,48,-.29),(890,580,60,-.31),(912,660,62,-.32),(860,730,45,-.3),(760,725,40,-.26)],
'cola':[(780,1240,45,-.08),(745,1340,55,-.06),(660,1450,58,.0),(520,1505,52,.04),(380,1500,55,.04),(305,1430,50,.0),(340,1370,30,-.05)],
'mano1':[(400,430,30,-.1),(310,430,34,-.08),(240,400,42,-.02),(190,400,24,.0)],'mano2':[(560,450,30,-.14),(680,450,40,-.14),(820,440,36,-.08),(885,400,48,-.02),(950,390,30,.02)],
'garra':[(700,500,42,.16),(740,560,42,.2),(790,590,42,.26),(790,630,24,.28)]}
g=4; yy,xx=np.mgrid[0:H:g,0:W:g].astype(np.float32); h,w=yy.shape
def campo(ns): # altura, coordenada a lo largo del cuerpo y tangente
  Z=np.full((h,w),-9.,np.float32); S=np.zeros((h,w),np.float32); T=np.zeros((h,w,2),np.float32); best=np.full((h,w),1e9,np.float32)
  for n in ns:
    c=curva(np.array(TUB[n],np.float32)); d=np.hypot(xx[...,None]-c[:,0],yy[...,None]-c[:,1])/c[:,2]; i=d.argmin(-1); q=d.min(-1); L=np.r_[0,np.cumsum(np.hypot(*np.diff(c[:,:2],axis=0).T))]
    z=c[i,3]+c[i,2]/W*np.sqrt(np.clip(1-np.minimum(q,1)**2,0,1)); t=np.gradient(c[:,:2],axis=0); t/=np.linalg.norm(t,axis=1)[:,None]+1e-6
    e=np.where(n=='garra' and q<9,q-.25,q) if n!='garra' else q-.3
    m=e<best; best=np.where(m,e,best); Z=np.where(m,z,Z); S=np.where(m,L[i]/W,S); T=np.where(m[...,None],t[i],T)
  return Z,S,T,best
G=lambda cx,cy,sx,sy:np.exp(-((xx-cx)/sx)**2-((yy-cy)/sy)**2)
C={}
C['atras']=campo(['atras1','atras2','cola','mano1','mano2']); C['cuello']=campo(['cuello','garra']); C['frente']=campo(['frente'])
zc=.10+.15*G(475,330,115,200)+.17*G(475,455,60,80)+.05*G(475,360,170,60)-.06*G(330,150,60,110)-.06*G(600,140,60,110)-.05*G(320,320,60,130)-.05*G(620,300,50,130)+.03*(G(415,370,28,18)+G(530,370,28,18))
C['cabeza']=(zc,np.zeros((h,w),np.float32),np.zeros((h,w,2),np.float32),0*zc)
cerca=lambda k,t:cv2.resize((C[k][3]<t).astype(np.uint8),(W,H),interpolation=cv2.INTER_NEAREST)>0
own=dict(atras=tra,cuello=cue,frente=fre,cabeza=cab); pre=np.dstack([A[...,:3]*A[...,3:],A[...,3:]])
def hueco(m,tapa): # rellena lo que queda detrás de otra capa
  im=(np.clip(pre,0,1)*255).astype(np.uint8); s=2; p=[]
  q=cv2.dilate(tapa.astype(np.uint8),np.ones((5,5))); sm=lambda x:cv2.resize(x,(W//s,H//s),interpolation=cv2.INTER_AREA)
  r=cv2.inpaint(sm(im[...,:3]),(sm(q*255)>0).astype(np.uint8),6,cv2.INPAINT_TELEA); a=cv2.inpaint(sm(im[...,3]),(sm(q*255)>0).astype(np.uint8),6,cv2.INPAINT_TELEA)
  r=cv2.resize(r,(W,H)).astype(np.float32)/255; a=cv2.resize(a,(W,H)).astype(np.float32)/255; f=cv2.GaussianBlur(q.astype(np.float32),(0,0),1.5)[...,None]; return pre*(1-f)+np.dstack([r,a])*f
_q=cv2.dilate((bigs*255).astype(np.uint8),np.ones((3,3)))
def sinbig(p):
  u=(np.clip(p,0,1)*255).astype(np.uint8); r=cv2.inpaint(u[...,:3],_q,4,cv2.INPAINT_TELEA); a=cv2.inpaint(u[...,3],_q,4,cv2.INPAINT_TELEA); f=(_q>0)[...,None]; return np.where(f,np.dstack([r,a]).astype(np.float32)/255,p)
pre=sinbig(pre)
suave=lambda m,s=1.:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
dil=lambda m,k:cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))>0
def borde(m,otras,k): return m|(dil(m,k)&otras) # la capa se mete `k`/2 px por debajo de las que tiene delante
im={}
im['cabeza']=pre*suave(cab)[...,None]
im['frente']=hueco(fre,cab)*suave(fre)[...,None]
im['cuello']=hueco(cue,cab|fre)*suave(cue|(borde(cue,cab|fre,90)&cerca('cuello',.95)))[...,None]
im['cuello']*=1-suave(pol([(470,480),(577,485),(585,503),(550,534),(505,567),(470,590),(430,560)]))[...,None]
im['atras']=hueco(tra,cab|fre|cue)*suave(tra|(borde(tra,cab|fre|cue,90)&cerca('atras',.95)))[...,None]
R=dict(cabeza=(140,30,840,630),frente=(0,720,1024,1410),cuello=(170,0,870,1220),atras=(0,300,1024,1573))

def guarda(p,f,q=88,k=1):
  al=p[...,3:]; b=cv2.GaussianBlur(p,(0,0),4); c=np.where(al>.02,p[...,:3]/np.maximum(al,.004),b[...,:3]/np.maximum(b[...,3:],.004)); o=Image.fromarray((np.clip(np.dstack([c,al]),0,1)*255+.5).astype(np.uint8))
  if k!=1: o=o.resize((int(o.width*k),int(o.height*k)),Image.LANCZOS)
  o.save(D+f,quality=q,method=6,exact=True)
rec=lambda p,k:p[R[k][1]:R[k][3],R[k][0]:R[k][2]]
# cabeza con la boca abierta y el flujo que lleva de una a otra
ab=pol([(298,172),(330,50),(366,52),(372,130),(385,140),(395,160),(408,110),(420,125),(415,150),(404,185),(405,195),(414,204),(419,195),(414,170),(417,145),(423,148),(437,178),(452,155),(470,135),(485,122),(486,150),(497,175),(511,155),(512,175),(508,188),(517,165),(508,140),(520,145),(534,170),(538,185),(536,150),(545,140),(552,160),(558,178),(580,155),(592,130),(596,90),(581,52),(590,46),(604,70),(610,110),(604,150),(602,178),(620,175),(634,153),(641,162),(625,190),(600,202),(585,210),(597,212),(600,232),(625,222),(630,235),(618,262),(632,262),(628,290),(605,333),(625,331),(618,348),(575,375),(592,385),(585,396),(562,400),(560,410),(547,425),(538,440),(533,470),(538,475),(525,500),(530,518),(520,535),(513,550),(498,566),(458,566),(440,555),(428,535),(418,510),(428,500),(415,480),(420,470),(408,450),(400,440),(385,418),(372,404),(378,398),(362,385),(332,355),(345,352),(305,290),(305,225),(340,225)])
Fp=np.dstack([F[...,:3]*F[...,3:],F[...,3:]]); boca=Fp*suave(ab,2)[...,None]
boca*=(1-np.clip((np.mgrid[0:H,0:W][0]-535)/30,0,1))[...,None].astype(np.float32)
# puntos de control: cerrada -> abierta
PC=np.array([(425,385,420,310),(523,382,520,305),(450,382,450,303),(490,385,490,303),(385,320,388,262),(555,318,553,262),(471,350,471,285),(400,268,403,232),(537,262,537,227),(448,483,443,360),(495,483,493,358),(471,458,471,349),(471,509,471,391),(435,511,432,398),(507,511,510,396),(471,513,473,460),(440,514,440,460),(505,514,508,460),(471,518,476,520),(445,518,446,515),(505,518,507,515),(475,558,478,560),(436,515,418,470),(512,515,530,470),(418,500,395,425),(530,500,555,418),(395,425,375,395),(548,428,575,385),(410,440,398,370),(540,430,548,365),(345,300,345,300),(610,300,612,290),(330,350,330,345),(600,350,605,340),(350,390,350,378),(300,60,300,60),(600,50,600,50),(350,60,350,60),(300,180,300,180),(640,160,640,160),(470,140,470,140),(410,120,410,120),(520,155,520,150),(140,30,140,30),(840,30,840,30),(140,630,140,630),(840,630,840,630),(470,630,470,630),(140,330,140,330),(840,330,840,330),(330,240,330,240),(620,230,620,230),(390,200,390,196),(550,200,550,192),(470,30,470,30)],np.float32)
from scipy.interpolate import RBFInterpolator
aC=RBFInterpolator(PC[:,2:],PC[:,:2]-PC[:,2:],kernel='thin_plate_spline',smoothing=2.)
if __name__=='__main__':
  guarda(rec(im['cabeza'],'cabeza'),'dragon-cara.webp',90); guarda(rec(boca,'cabeza'),'dragon-boca.webp',88); guarda(rec(im['frente'],'frente'),'dragon-frente.webp',88); guarda(rec(im['cuello'],'cuello'),'dragon-cuello.webp',88); guarda(rec(im['atras'],'atras'),'dragon-atras.webp',84,.6)
  out=[]; paso=18
  guarda(sinbig(Fp),'dragon-fuego.webp',86)
  for k in('atras','cuello','frente','cabeza'):
    x0,y0,x1,y1=R[k] if k!='cabeza' else (290,30,650,582); Z,S,T,_=C[k]; Z=cv2.GaussianBlur(Z,(0,0),2.2); gy,gx=np.gradient(Z*W/g); N=np.dstack([-gx,gy,np.ones_like(Z)]); N/=np.linalg.norm(N,axis=2)[...,None]; T=cv2.GaussianBlur(T,(0,0),4); S=cv2.GaussianBlur(S,(0,0),1); pp=9 if k=='cabeza' else paso
    nx,ny=round((x1-x0)/pp),round((y1-y0)/pp); X=np.linspace(x0,x1,nx+1); Y=np.linspace(y0,y1,ny+1); al=im[k][...,3].copy()
    gx_,gy_=np.meshgrid(X,Y); B=np.stack([gx_,gy_],-1); Aa=B.copy()
    if k=='cabeza': Aa=B+aC(B.reshape(-1,2).astype(np.float32)).reshape(B.shape); est=np.gradient(Aa[...,1],axis=0)/np.gradient(B[...,1],axis=0); print('pliegue',est.min(),(est<0).sum())
    if k=='cuello': al=np.maximum(al,cv2.dilate((np.hypot(np.mgrid[0:H,0:W][1]-505,np.mgrid[0:H,0:W][0]-905)<430).astype(np.float32)*(Fp[...,3]>.02),np.ones((25,25))))
    V=[]; I=[]; ids={}
    def v(i,j):
      if (i,j) not in ids:
        a,b=Aa[j,i],B[j,i]; u,w_=int(np.clip(a[1]/g,0,h-1)),int(np.clip(a[0]/g,0,w-1)); ids[i,j]=len(V)
        q=[S[u,w_],T[u,w_,0],-T[u,w_,1]] if k!='cabeza' else [float(np.clip((.55-est[j,i])/.3,0,1)) if 400<b[1]<545 and 415<b[0]<535 else 0.,0,0]
        V.append([(a[0]-512)/W,(786.5-a[1])/W,Z[u,w_]-.0,N[u,w_,0],N[u,w_,1],*q,(b[0]-512)/W,(786.5-b[1])/W])
      return ids[i,j]
    for j in range(ny):
      for i in range(nx):
        if k=='cabeza': ok=boca[int(Y[j]):int(Y[j+1])+1,int(X[i]):int(X[i+1])+1,3].max()>.02; c4=Aa[j:j+2,i:i+2].reshape(-1,2); q0=np.floor(c4.min(0)).astype(int); q1=np.ceil(c4.max(0)).astype(int)+1; q0=np.maximum(q0,0); z_=al[q0[1]:q1[1],q0[0]:q1[0]]; ok=ok or (z_.size and z_.max()>.02)
        else: ok=al[int(Y[j]):int(Y[j+1])+1,int(X[i]):int(X[i+1])+1].max()>.02
        if ok: a,b,c,d=v(i,j),v(i+1,j),v(i,j+1),v(i+1,j+1); I+=[a,c,b,b,c,d]
    V=np.clip(np.round(np.array(V)*8192),-32767,32767).astype('<i2'); I=np.array(I,'<u2'); out.append((V,I)); print(k,len(V),len(I)//3,'s',S.max())
  b=np.array([x for V,I in out for x in(len(V),len(I))],'<u2').tobytes()+b''.join(V.tobytes()+I.tobytes() for V,I in out); open(D+'dragon-malla.bin','wb').write(b); print('bin',len(b))
  # comprobación del morfo
  yy_,xx_=np.mgrid[0:H,0:W][0][30:600,280:660],np.mgrid[0:H,0:W][1][30:600,280:660]; de=aC(np.stack([xx_[::4,::4],yy_[::4,::4]],-1).reshape(-1,2).astype(np.float32)).reshape(*xx_[::4,::4].shape,2); de=cv2.resize(de.astype(np.float32),(380,570)); mx,my=xx_+de[...,0],yy_+de[...,1]
  a_=cv2.remap(im['cabeza'],mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR); b_=boca[30:600,280:660]; s=[im['cabeza'][30:600,280:660],a_,b_]; bg=np.array([.27,.24,.43]); s=np.hstack([p[...,:3]+bg*(1-p[...,3:]) for p in s]+[cv2.resize((im[k][...,:3]+bg*(1-im[k][...,3:])),(371,570)) for k in('cuello','atras')]); Image.fromarray((np.clip(s,0,1)*255).astype(np.uint8)).save('muestra.jpg',quality=92)
