# B2 · Ciudad Prohibida al anochecer: el gran salón visto desde el pórtico, tres gradas de mármol, faroles y primeras estrellas.
# python b2.py f=pc|movil w=ancho n=muestras o=salida
import sys,os
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
exec(open(_d+'/comun.py').read());exec(open(_d+'/chino.py').read());exec(open(_d+'/relieve.py').read())
if MOVIL:camara((0,0,2.6),1.30,.655,eje=.5)
else:camara((0,0,2.6),.80,.70,eje=.615)
F_=S.camera['f'];HZ=S.camera['h'];ASP=RES[1]/RES[0];X=lambda u,y:(u-S.camera['e'])*y/F_
OCASO=Vector((-.55,1,.02)).normalized();SOL=Vector((-.80,-.42,.30)).normalized()
FOG.update(base=.0016,baja=.006,alto=7.,col='#3f3f80',luz='#f08a70',dir=tuple(OCASO),exp=5,gan=.42,ini=12.)
L={}
def ad(k,*q):L.setdefault(k,[]).extend(q)
def tr(q,x=0,y=0,z=0,rz=0.,e=1.):return mueve(q,Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(e,4))

# ---------- materiales ----------
def _teja(m,a='#8a5a0a',b='#eeb01c',c='#ffe070'):
    q=rui(m,.9,7);d=rui(m,9,5);k=m.ma('MULTIPLY_ADD',d,.45,m.ma('MULTIPLY',q,.6));col=m.rampa(k,[(.36,a),(.52,b),(.68,c)]);man=mr(m,rui(m,.5,6,(1,1,2.5)),.58,.72);col=m.mix(m.ma('MULTIPLY',man,.28),col,srgb('#5a3812'))
    return pr(m,Base_Color=col,Roughness=m.ma('MULTIPLY_ADD',d,.35,.16),Metallic=.15,Coat_Weight=.55,Coat_Roughness=.16,Normal=bump(m,d,.25,.03))
mTeja=mate('teja',_teja);mOro=mate('oro',lambda m:pr(m,Base_Color=m.rampa(rui(m,6,5),[(.3,'#9a5c14'),(.65,'#f0b040')]),Metallic=.95,Roughness=.28))
def _rojo(m,a='#4a0808',b='#9c1a14'):
    q=rui(m,.8,7,(1,1,.4));d=rui(m,14,6,(1,1,.25));c=m.rampa(m.ma('MULTIPLY_ADD',d,.35,m.ma('MULTIPLY',q,.65)),[(.35,a),(.62,b)]);return pr(m,Base_Color=c,Roughness=m.ma('MULTIPLY_ADD',d,.3,.20),Coat_Weight=.4,Coat_Roughness=.18,Normal=bump(m,d,.12,.01))
mRojo=mate('rojo',_rojo)
def _marmol(m):
    a=rui(m,.6,9,(1,1,1.6),1.2);b=rui(m,1.3,9);v=m.ma('ABSOLUTE',m.ma('SUBTRACT',rui(m,1.1,7,(1,1,1),1.8),.5));c=m.rampa(b,[(.25,'#b0a697'),(.5,'#d9d0c0'),(.75,'#f1eadb')]);c=m.mix(m.ma('MULTIPLY',mr(m,v,.05,.0),.45),c,srgb('#7d7a80'));esc_=mr(m,rui(m,1.6,8,(2.2,2.2,.22)),.54,.74);c=m.mix(m.ma('MULTIPLY',esc_,.38),c,srgb('#4e4740'));c=m.mix(m.ma('MULTIPLY',mr(m,a,.55,.75),.35),c,srgb('#8b7a68'))
    return pr(m,Base_Color=c,Roughness=m.ma('MULTIPLY_ADD',b,.4,.22),Normal=bump(m,rui(m,9,6),.15,.015))
mMar=mate('marmol',_marmol)
def _pintura(m):
    # vigas pintadas (hexi): paños azules y verdes en punta de flecha con filetes de oro y un medallón pequeño
    u,v=uvs(m);ab=lambda x:m.ma('ABSOLUTE',x);fr=lambda x:m.n('Math',operation='FRACT',i={0:x}).outputs[0];h=m.ma('MULTIPLY',u,.5);par=m.ma('GREATER_THAN',fr(m.ma('MULTIPLY',h,.5)),.5)
    dx=m.ma('MULTIPLY',ab(m.ma('SUBTRACT',fr(h),.5)),2);dy=m.ma('MULTIPLY',ab(m.ma('SUBTRACT',v,.5)),2);s_=m.ma('MULTIPLY_ADD',dy,.20,dx)
    lin_=lambda x,a_,g:m.ma('LESS_THAN',ab(m.ma('SUBTRACT',x,a_)),g)
    z1=m.ma('GREATER_THAN',s_,.62);z2_=m.ma('GREATER_THAN',s_,.80);al=ab(m.ma('SUBTRACT',par,z1));al=ab(m.ma('SUBTRACT',al,z2_));c=m.mix(al,srgb('#143f96'),srgb('#0f6e5a'))
    med=m.ma('SQRT',m.ma('ADD',m.ma('POWER',m.ma('MULTIPLY',dx,2.6),2),m.ma('POWER',dy,2)));o=m.ma('LESS_THAN',med,.22)
    for q in(lin_(s_,.62,.014),lin_(s_,.80,.014),lin_(s_,1.08,.03),lin_(med,.52,.05),m.ma('GREATER_THAN',dy,.84)):o=m.ma('MAXIMUM',o,q)
    return pr(m,Base_Color=m.mix(o,c,srgb('#e6a63a')),Metallic=m.ma('MULTIPLY',o,.8),Roughness=.38)
mPin=mate('pintura',_pintura);mVer=mate('verde',lambda m:pr(m,Base_Color=m.rampa(m.ma('SINE',m.ma('MULTIPLY',m.n('SeparateXYZ',i={0:pos(m)}).outputs[0],4.)),[(0,'#0d5a55'),(1,'#16458a')]),Roughness=.5))
def _celosia(m,fu=1.):
    """hojas de puerta: rejilla en rombo arriba, tablero con marco de oro abajo; luz cálida dentro"""
    u,v=uvs(m);fr=lambda x:m.n('Math',operation='FRACT',i={0:x}).outputs[0];ab=lambda x:m.ma('ABSOLUTE',x);fu_=fr(u);cu=ab(m.ma('SUBTRACT',fu_,.5));a=m.ma('MULTIPLY',u,9.);b=m.ma('MULTIPLY',v,20.)
    r1=m.ma('GREATER_THAN',ab(m.ma('SUBTRACT',fr(m.ma('ADD',a,b)),.5)),.385);r2=m.ma('GREATER_THAN',ab(m.ma('SUBTRACT',fr(m.ma('SUBTRACT',a,b)),.5)),.385);re=m.ma('MAXIMUM',r1,r2);ma_=m.ma('MAXIMUM',m.ma('GREATER_THAN',cu,.415),m.ma('MAXIMUM',m.ma('LESS_THAN',v,.36),m.ma('GREATER_THAN',v,.955)))
    oro=m.ma('MULTIPLY',m.ma('GREATER_THAN',m.ma('SUBTRACT',.018,ab(m.ma('SUBTRACT',m.ma('MAXIMUM',m.ma('MULTIPLY',cu,.8),ab(m.ma('SUBTRACT',v,.18))),.13))),0),m.ma('LESS_THAN',v,.36));oro=m.ma('MAXIMUM',oro,m.ma('MULTIPLY',m.ma('GREATER_THAN',m.ma('SUBTRACT',.008,ab(m.ma('SUBTRACT',cu,.42))),0),1.))
    ce=m.n('Math',operation='FLOOR',i={0:u}).outputs[0];wn=m.n('TexWhiteNoise',noise_dimensions='1D',i={'W':ce}).outputs['Value'];gl=rui(m,.45,3);s_=m.ma('MULTIPLY',m.ma('MULTIPLY_ADD',wn,.5,.55),m.ma('MULTIPLY_ADD',gl,1.5,.15));vg=mr(m,v,1.,.3,.55,1.15)
    luz=m.n('Emission',i={0:m.rampa(m.ma('MULTIPLY',s_,vg),[(.2,'#c4541a'),(.6,'#ff9a3c'),(1,'#ffd58a')]),1:m.ma('MULTIPLY',m.ma('MULTIPLY',s_,vg),1.35*fu)}).outputs[0]
    ma2=pr(m,Base_Color=m.mix(oro,srgb('#6a100c'),srgb('#e0a03a')),Metallic=m.ma('MULTIPLY',oro,.8),Roughness=.4);tapa=m.ma('MAXIMUM',ma_,m.ma('MULTIPLY',re,1.));return m.n('MixShader',i={0:tapa,1:luz,2:ma2}).outputs[0]
mCel=mate('celosia',_celosia);mSeda=mate('seda',lambda m:m.n('Emission',i={0:m.rampa(m.ma('MULTIPLY_ADD',m.n('LayerWeight',i={0:.42}).outputs['Facing'],.9,m.ma('MULTIPLY',rui(m,5,4),.12)),[(.0,'#ffbe62'),(.3,'#ff7420'),(.7,'#cf2a0c'),(1,'#6d0a06')]),1:1.1}).outputs[0],.5);mBor=mate('borla',lambda m:pr(m,Base_Color=srgb('#c4281a'),Roughness=.7,Normal=bump(m,rui(m,60,2,(1,1,.1)),.5,.004)))
mBro=mate('bronce',lambda m:pr(m,Base_Color=m.rampa(rui(m,4,8),[(.3,'#1c4a40'),(.48,'#5a4a2a'),(.7,'#b07c38')]),Metallic=.85,Roughness=m.ma('MULTIPLY_ADD',rui(m,9,6),.45,.18),Normal=bump(m,m.n('TexVoronoi',i={0:pos(m),'Scale':9.}).outputs['Distance'],.4,.03)))
MT=dict(teja=mTeja,oro=mOro,rojo=mRojo,marmol=mMar,pintura=mPin,verde=mVer,celosia=mCel,seda=mSeda,borla=mBor,bronce=mBro)

# ---------- salón de doble alero ----------
def muro(w,d,z,h,vano,k='celosia',x=0,y=0,lados=True):
    n=int(round(w/vano))*4;nd=int(round(d/vano))*4;C=[((-w/2,-d/2),(w/2,-d/2),n)]+([((w/2,-d/2),(w/2,d/2),nd),((-w/2,d/2),(-w/2,-d/2),nd)] if lados else [])
    for a,b,q in C:ad(k,(np.array([(a[0]+x,a[1]+y,z),(b[0]+x,b[1]+y,z),(b[0]+x,b[1]+y,z+h),(a[0]+x,a[1]+y,z+h)]),np.array([(0,1,2,3)]),np.array([(0,0),(q,0),(q,1),(0,1)])))
def viga(w,z,h,g,x,y,lx=True,rep=2.2):
    t=caja(w if lx else g,g if lx else w,h,0,0,0);v=t[0];uv=np.stack([(v[:,0] if lx else v[:,1])/rep,(v[:,2])/h],1);ad('pintura',(v+[x,y,z],t[1],uv))
def tejas(t,x,y,z,rz=0.,e=1.):
    for k,d in(('base','teja'),('tejas','teja'),('puntas','teja'),('bordes','rojo'),('cab','teja')):ad(d,*[tr(q,x,y,z,rz,e) for q in t[k]])
def salon(x0,y0,z0,W_=46.,D_=20.,n=11,h1=8.2,paso=.62,e=1.):
    # peristilo
    dy=-D_/2;cols=np.linspace(-W_/2,W_/2,n+1);sal=3.6
    for x in cols:
        for y,hh in((dy,h1),(dy+sal,h1+1.2)):ad('rojo',tubo([(x0+x,y0+y,z0),(x0+x,y0+y,z0+hh)],.52,28));ad('marmol',tr(torno([[0,0],[.95,0],[.98,.12],[.8,.26],[.62,.30],[0,.3]],24),x0+x,y0+y,z0))
    for x in(-W_/2,W_/2):
        for y in np.linspace(dy+sal,D_/2,4):ad('rojo',tubo([(x0+x,y0+y,z0),(x0+x,y0+y,z0+h1)],.5,20))
    muro(W_-2*0-.6,D_-sal*2,z0,h1-.3,W_/n,x=x0,y=y0)
    for y,s in((dy,1),):
        viga(W_+1.2,z0+h1-.95,1.0,.6,x0,y0+y);viga(W_+.8,z0+h1-1.75,.55,.4,x0,y0+y)
        for x in cols[:-1]: # guardamalletas junto a cada columna
            for q in(-1,1):xx=x+(.52 if q>0 else W_/n-.52);ad('pintura',(np.array([(x0+xx,y0+y-.12,z0+h1-1.75),(x0+xx+q*1.25,y0+y-.12,z0+h1-1.75),(x0+xx+q*.5,y0+y-.12,z0+h1-2.35),(x0+xx,y0+y-.12,z0+h1-2.6)])[::q],np.array([(0,1,2,3)]),np.array([(0,0),(.6,.3),(.4,.8),(0,1)])))
    for q in(-1,1):viga(D_,z0+h1-.95,1.0,.6,x0+q*W_/2,y0,False)
    ad('rojo',caja(W_-.6,D_-.6,3.,x0,y0,z0+h1-.2));ad('rojo',caja(W_-6.8,D_-6.8,2.4,x0,y0,z0+h1+5.7+2.6));ad('verde',*[tr(q,x0,y0,0) for q in dougong(W_+.4,D_+.4,z0+h1+.05,1.05,4,1.75)]);t=tejado(W_+7.4,D_+7.4,W_*.55,13.,.40,1.9,paso,.36,70,14);tejas(t,x0,y0,z0+h1+1.35)
    # cuerpo alto
    w2,d2=W_-6.2,D_-6.2;z2=z0+h1+5.7;h2=3.0;muro(w2,d2,z2-1.,h2+.4,W_/n,x=x0,y=y0)
    for x in np.linspace(-w2/2,w2/2,n+1):ad('rojo',tubo([(x0+x,y0-d2/2-.15,z2-1.4),(x0+x,y0-d2/2-.15,z2+h2)],.42,20))
    viga(w2+1,z2+h2-.7,.95,.6,x0,y0-d2/2-.1);[viga(d2,z2+h2-.7,.95,.6,x0+q*w2/2,y0,False) for q in(-1,1)]
    ad('verde',*[tr(q,x0,y0,0) for q in dougong(w2+.4,d2+.4,z2+h2+.28,1.05,4,1.7)]);t=tejado(w2+7.6,d2+7.6,w2*.80,10.2,1.,2.1,paso,.34,80,18);tejas(t,x0,y0,z2+h2+1.5)
    return z2,h2,d2
Z3=6.9;YS=74.;z2,h2,d2=salon(0,YS,Z3+.9)
ad('marmol',caja(50,24,.95,0,YS,Z3-.02,.06))
# rótulo del salón
try:
    from PIL import Image,ImageDraw,ImageFont
    import subprocess;fz=next(l.split(':')[0] for p in('NotoSerifCJK','NotoSansCJK','wqy') for l in subprocess.run(['fc-list',':lang=zh','file'],capture_output=True,text=True).stdout.splitlines() if p in l);im=Image.new('RGB',(300,460),'#10286a');dr=ImageDraw.Draw(im);dr.rectangle((14,14,286,446),outline='#e8b04a',width=9)
    ft=ImageFont.truetype(fz,128);[dr.text((150,95+i*135),c,font=ft,fill='#ffcf70',anchor='mm') for i,c in enumerate('太和殿')];im.save('/tmp/rotulo.png');ig=bpy.data.images.load('/tmp/rotulo.png')
    def _rot(m):t=m.n('TexImage',i={0:m.n('TexCoord').outputs['UV']});t.image=ig;return pr(m,Base_Color=t.outputs[0],Roughness=.4,Emission_Color=t.outputs[0],Emission_Strength=.25)
    yy=YS-d2/2-1.6;zz=z2+.0;v=np.array([(-1.25,yy-.1,zz),(1.25,yy-.1,zz),(1.25,yy-.75,zz+3.7),(-1.25,yy-.75,zz+3.7)]);pon(geo('rotulo',v,np.array([(0,1,2,3)]),mate('rotulo',_rot),np.array([(0,0),(1,0),(1,1),(0,1)])))
    c4=[v[i]+np.array([0,.02,0]) for i in(0,1,2,3,0)];[ad('oro',tubo([c4[i],c4[i+1]],.17,8)) for i in range(4)]
except Exception as ex:print('sin rotulo',ex)

# ---------- tres gradas de mármol ----------
def poste(h=1.25):
    c=torno([[0,h],[.10,h],[.12,h+.05],[.085,h+.09],[.13,h+.15],[.145,h+.30],[.13,h+.46],[.09,h+.56],[.0,h+.60]],14);return une([caja(.27,.27,h,0,0,0,.02),c])
def panel(l):
    q=[caja(l,.17,.17,0,0,1.0,.03),caja(l,.13,.52,0,0,.08,.02),caja(l*.8,.17,.30,0,0,.19,.03)];q+=[tr(torno([[0,.6],[.07,.6],[.045,.68],[.10,.80],[.045,.93],[.06,1.0],[0,1.0]],10),x) for x in(-l*.33,0,l*.33)];return une(q)
def gargola():return une([tubo(curva([(0,.1,0),(0,-.35,.03),(0,-.62,.10),(0,-.78,.06)],8),[.16,.15,.17,.17,.16,.14,.12,.07],8),caja(.08,.18,.12,-.09,-.5,.18,.02),caja(.08,.18,.12,.09,-.5,.18,.02)])
mp=geo('poste',*poste()[:2],mMar);PA={};mg=geo('gargola',*gargola()[:2],mMar)
for me in(mp,mg):pass
def bar(a,b,paso=1.7,garg=True):
    a,b=np.array(a,float),np.array(b,float);l=np.linalg.norm((b-a)[:2]);n=max(1,round(l/paso));s=l/n;rz=math.atan2(b[1]-a[1],b[0]-a[0]);pen=(b[2]-a[2])/l;k=round(s,2)
    if k not in PA:PA[k]=geo('panel',*panel(s-.24)[:2],mMar)
    for i in range(n+1):
        p=a+(b-a)*i/n;o=pon(mp,p,(0,0,rz));o.modifiers.new('e','EDGE_SPLIT').split_angle=.8
        if garg:pon(mg,p-[0,0,.42],(0,0,rz))
        if i<n:
            c=a+(b-a)*(i+.5)/n;o=pon(PA[k],c)
            if pen:o.matrix_world=Matrix.Translation(c)@Matrix.Rotation(rz,4,'Z')@Matrix(((1,0,0,0),(0,1,0,0),(pen,0,1,0),(0,0,0,1)))
            else:o.rotation_euler=(0,0,rz)
            o.modifiers.new('e','EDGE_SPLIT').split_angle=.8
AE=5.2;GR=[(38.,44.,33.),(44.5,38.,28.),(51.,32.5,23.)] # frente y, semiancho, semiancho del saliente
h=Z3/3
for i,(yf,sw,sp) in enumerate(GR):
    z=i*h
    for (w,y0,y1) in((sw*2,yf+4,YS+34-i*5),(sp*2,yf,yf+8)):
        # zócalo sumeru: molduras
        for a,b,s in((0,.28,.30),(.28,.5,.16),(.5,1.55,.0),(1.55,1.78,.16),(1.78,h,.32)):ad('marmol',caja(w+2*s,y1-y0+2*s,b-a+.002,0,(y0+y1)/2,z+a,.03))
    zt=z+h
    for q in(-1,1):bar((q*AE,yf-.12,zt),(q*sp,yf-.12,zt));bar((q*sp,yf-.12,zt),(q*sp,yf+4,zt),garg=False);bar((q*sp,yf+3.9,zt),(q*sw,yf+3.9,zt))
    # escalinata con rampa tallada
    n=13;run=4.6
    for j in range(n):
        for q in(-1,1):yy=yf-run+(j+.5)*run/n-.3;ad('contra',caja(3.0,run/n+.04,h*(j+1)/n-.05,q*3.45,yy,z));ad('marmol',caja(3.04,run/n+.10,.055,q*3.45,yy-.02,z+h*(j+1)/n-.055,.02))
    P_=np.array([(-1.75,yf-run-.3,z+.12),(1.75,yf-run-.3,z+.12),(1.75,yf-.3,zt+.1),(-1.75,yf-.3,zt+.1)]);ad('talla',(P_,np.array([(0,1,2,3)]),np.array([(0,0),(3.5,0),(3.5,5.2),(0,5.2)])))
    for q in(-1.86,1.86):ad('marmol',tubo([(q,yf-run-.35,z+.1),(q,yf-.3,zt+.12)],.13,8))
    for q in(-1,1):bar((q*AE,yf-run-.3,z+.05),(q*AE,yf-.3,zt+.05),1.55,False);ad('marmol',(lambda V:(V,np.array([(0,1,2),(3,5,4),(0,3,4,1)][:2]) ,None))(np.array([(q*(AE+.2),yf-run-.6,z),(q*(AE+.2),yf-.2,z),(q*(AE+.2),yf-.2,zt),(q*(AE-.2),yf-run-.6,z),(q*(AE-.2),yf-.2,z),(q*(AE-.2),yf-.2,zt)])))
IT=img_h('talla',relieve())
def tx(m,im,sx,sy):t=m.n('TexImage',i={0:m.n('Mapping',i={0:m.n('TexCoord').outputs['UV'],'Scale':(sx,sy,1)}).outputs[0]});t.image=im;return t.outputs[0]
def _talla(m):
    h=tx(m,IT,1/3.5,1/5.2);c=m.mix(m.ma('MULTIPLY',rui(m,3,6),.35),m.rampa(h,[(.0,'#6a5f58'),(.25,'#a89c8c'),(.7,'#eee5d4')]),srgb('#8f8478'));return pr(m,Base_Color=c,Roughness=.4,Normal=bump(m,h,1.,.16))
MT['contra']=mate('contra',lambda m:pr(m,Base_Color=m.rampa(rui(m,1.3,8),[(.3,'#7d7369'),(.7,'#a89d8f')]),Roughness=.6))
MT['talla']=mate('talla',_talla)

# ---------- alas y torres del fondo ----------
def ala(x,y,w,d,h,z,H,rz=0.,vano=4.,paso=.7,doble=False):
    M0=len;pre={k:len(v) for k,v in L.items()};ad('marmol',caja(w+3,d+3,z,0,0,0,.05));muro(w,d,z,h,vano)
    for xx in np.linspace(-w/2,w/2,int(w/vano)+1):ad('rojo',tubo([(xx,-d/2-.1,z),(xx,-d/2-.1,z+h)],.34,14))
    for yy in np.linspace(-d/2,d/2,max(2,int(d/vano)+1)):[ad('rojo',tubo([(q*(w/2+.1),yy,z),(q*(w/2+.1),yy,z+h)],.34,14)) for q in(-1,1)]
    viga(w+.6,z+h-.7,.8,.5,0,-d/2-.1);[viga(d,z+h-.7,.8,.5,q*w/2,0,False) for q in(-1,1)];ad('verde',*dougong(w+.4,d+.4,z+h+.1,1.1,3,1.4));zz=z+h+.95
    if doble:
        tejas(tejado(w+5,d+5,w*.6,H*1.2,.36,1.2,paso,.36,50,10),0,0,zz);w2,d2=w-3.4,d-3.4;zc=zz+H*.36;muro(w2,d2,zc-.6,2.6,vano);viga(w2+.5,zc+1.5,.6,.4,0,-d2/2-.1);ad('verde',*dougong(w2+.3,d2+.3,zc+2.15,1.1,3,1.2));tejas(tejado(w2+4.6,d2+4.6,max(.8,w2-d2*.55),H,1.,1.3,paso,.34,50,12),0,0,zc+2.95)
    else:tejas(tejado(w+4.6,d+4.6,w-d*.3,H,1.,1.1,paso,.36,60,12),0,0,zz)
    for k,v in L.items():
        for i in range(pre.get(k,0),len(v)):v[i]=tr(v[i],x,y,0,rz)
for q in(-1,1):ala(q*62,86,30,11,5.2,4.6,6.,0.);ala(q*52,60,16,16,5.6,3.4,5.4,0.,4.,.62,True)
for q in(-1,1):ala(q*44,20,40,8,4.6,1.3,4.4,-q*math.pi/2,4.,.6)
if not MOVIL:ala(-33.5,33,11,11,5.2,2.6,4.8,.0,3.6,.5,True)
ala(-60,150,34,14,8,9,9,0.,5,1.,True);ala(48,165,30,14,8,8,9,0.,5,1.,True)

# ---------- patio mojado ----------
def _patio(m):
    p=pos(m);b=m.n('TexBrick',offset=.5,i={0:p,'Scale':1.,'Mortar Size':.022,'Mortar Smooth':.2,'Brick Width':1.5,'Row Height':1.5,'Color1':srgb('#6e655f'),'Color2':srgb('#8f857a'),'Mortar':srgb('#221c22')});n=rui(m,.35,6,(1,1,1),.6);d=rui(m,7,7);c=m.mix(m.ma('MULTIPLY',d,.6),b.outputs[0],srgb('#3a3336'));mo=mr(m,m.ma('MULTIPLY_ADD',d,.10,n),.46,.60);ju=b.outputs['Fac']
    hh=m.ma('SUBTRACT',m.ma('MULTIPLY',d,.25),ju);bu=bump(m,m.ma('MULTIPLY',hh,m.ma('SUBTRACT',1.,mo)),.5,.02);return pr(m,Base_Color=m.mix(m.ma('MULTIPLY',mo,.6),c,(.012,.010,.02,1)),Roughness=mr(m,mo,0,1,.42,.045),Specular_IOR_Level=.7,Coat_Weight=mo,Coat_Roughness=.03,Normal=bu)
pon(geo('patio',[(-200,.5,0),(200,.5,0),(200,260,0),(-200,260,0)],np.array([(0,1,2,3)]),mate('patio',_patio,.7)))

# ---------- incensarios y farolas ----------
def ding():
    q=[torno([[0,1.05],[.42,1.05],[.62,1.16],[.70,1.36],[.70,1.72],[.62,1.86],[.78,1.92],[.78,2.02],[.60,2.02],[.56,1.9],[0,1.9]],36)]
    for i in range(3):a=i*2.094+.52;c,s=math.cos(a),math.sin(a);q.append(tubo(curva([(c*.42,s*.42,1.2),(c*.60,s*.60,.92),(c*.52,s*.52,.5),(c*.58,s*.58,.16),(c*.66,s*.66,.0)],14),np.interp(np.linspace(0,1,14),[0,.25,.6,.85,1],[.17,.17,.10,.10,.15]),12))
    for s in(-1,1):q.append(tubo(curva([(s*.70,-.2,1.9),(s*.84,-.2,2.25),(s*.86,0,2.45),(s*.84,.2,2.25),(s*.70,.2,1.9)],16),.055,8))
    # tapa en pabellón
    q+=[torno([[0,2.02],[.5,2.02],[.5,2.42],[.86,2.44],[.80,2.52],[.42,2.76],[.36,2.8],[.36,3.02],[.60,3.04],[.52,3.12],[.22,3.4],[.14,3.44],[.18,3.55],[.10,3.68],[0,3.74]],32)];return une(q)
def linterna():
    """farola de mármol con caja de luz"""
    a=[torno([[0,0],[.52,0],[.52,.16],[.38,.24],[.24,.36],[.17,.5],[.15,1.25],[.22,1.4],[.44,1.52],[.44,1.62],[0,1.62]],8),torno([[0,2.32],[.42,2.32],[.68,2.36],[.40,2.56],[.18,2.78],[.12,2.84],[.15,2.95],[0,3.1]],8)]
    a+=[caja(.06,.06,.72,math.cos(k)*.36,math.sin(k)*.36,1.61) for k in np.arange(8)*.7854];return une(a),torno([[0,1.62],[.31,1.62],[.31,2.32],[0,2.32]],8)
dg=ding();li=linterna();md=geo('ding',dg[0],dg[1],mBro);ml=geo('lin',li[0][0],li[0][1],mMar,suav=False);mf=geo('luz',*li[1][:2],mate('luzf',lambda m:m.n('Emission',i={0:srgb('#ffa048'),1:1.7}).outputs[0]))
def farola(x,y,z,e=1.,p=60):
    pon(ml,(x,y,z),(0,0,.39),e);pon(mf,(x,y,z),(0,0,.39),e);p and punto((x,y-.1,z+2*e),p,'#ff9440',.35)
for i,(yf,sw,sp) in enumerate(GR):
    for q in(-1,1):
        pon(md,(q*(AE+2.4),yf+2.2,(i+1)*h),(0,0,.3),1.15)
        for k,xx in enumerate((AE+7.,AE+13.5)):
            if xx<sp-1:farola(q*xx,yf+1.7,(i+1)*h,1.,90 if k==0 else 60)
for q in(-1,1):
    for yy in(17.5,25.5):farola(q*(AE+2.0),yy,0,.95,70)
    pon(md,(q*(AE+4.6),29.,.0),(0,0,.2),1.25)
# ---------- faroles bajo los aleros ----------
def cuelga(x,y,z,r,cad=.6,p=0,ez=1.):
    # ez<1: compensa el estirón de la perspectiva en los bordes (la esfera se ve redonda)
    e=np.array([x,0,z-cad-r-S.camera.location.z]);t=np.linalg.norm(e)/y;e=e/np.linalg.norm(e);Q=np.eye(3)-((1-1/math.sqrt(1+t*t)) if ez<1 else 0)*np.outer(e,e);ac=lambda q:(np.asarray(q[0])@Q,)+tuple(q[1:]);g,me_,b=farol(r);g=ac(g);me_=[ac(q) for q in me_];b=[ac(q) for q in b];ad('seda',tr(g,x,y,z-cad));ad('oro',*[tr(q,x,y,z-cad) for q in me_]);ad('borla',*[tr(q,x,y,z-cad) for q in b]);ad('oro',tubo([(x,y,z),(x,y,z-cad+.1)],.012+r*.02,5));p and punto((x,y-r*2.2,z-cad-r),p,'#ff8a38',r)
cs=np.linspace(-23,23,12);xs=(cs[1:]+cs[:-1])/2
for i,x in enumerate(xs):cuelga(x,YS-10-.6,Z3+.9+6.3,.62,.35,260 if i%2==0 else 0)
for q in(-1,1):[punto((q*x,YS-8.6,Z3+3.2),420,'#ff9038',1.) for x in(5,14,22)]
# ---------- pórtico en primer plano: columnas, viga pintada y dos faroles grandes ----------
yp=7.
UC=((.004,1),(.996,-1)) if not MOVIL else ((-.012,1),(1.012,-1))
for u,q in UC:
    x=X(u,yp);rr=.33 if not MOVIL else .20;an=np.linspace(0,2*np.pi,97);am=math.atan2(-yp,-x)+math.pi+q*.35;zz=np.array([-.4,9. if not MOVIL else 14.]);ad('rojo2',(np.concatenate([np.stack([x+rr*np.cos(an+am),yp+rr*np.sin(an+am),np.full(97,z)],1) for z in zz]),rejilla(97,2),np.concatenate([np.stack([an/6.2832,np.full(97,(z+.75)*(.33/rr))],1) for z in zz])));zb=-.02;ad('marmol',tr(torno([[0,-.4],[.62,-.4],[.64,.02],[.55,.10],[.42,.16],[.40,.24],[.33,.27],[0,.27]],48),x,yp,zb,0,1. if not MOVIL else .62))
zv=float(a_mundo(.5,.045 if not MOVIL else .05,yp).z)
def viga2(z,hh,g,y,rep):t=caja(20,g,hh,0,0,0);v=t[0];ad('pintura2',(v+[0,y,z],t[1],np.stack([v[:,0]/rep,v[:,2]/hh],1)))
viga2(zv,.62,.4,yp,1.25);viga2(zv+.70,.9,.5,yp,1.9)
for u,v0,r,y in(((.052,.13,.30,6.2),(.945,.13,.30,6.2)) if not MOVIL else ((.13,.12,.20,6.),(.87,.12,.20,6.))):p=a_mundo(u,v0-.10,y);cuelga(p.x,y,p.z,r,float(p.z-a_mundo(u,v0,y).z),26,1. if not MOVIL else .80)
def _laca(m):
    d=rui(m,5,6,(1,1,.12));f=rui(m,40,4,(1,1,.05));return pr(m,Base_Color=m.rampa(d,[(.3,'#6a0c0a'),(.55,'#96180f'),(.75,'#ab2417')]),Roughness=m.ma('MULTIPLY_ADD',d,.22,.20),Coat_Weight=.45,Coat_Roughness=.14,Normal=bump(m,f,.25,.004))
MT['rojo2']=mate('rojo2',_laca,0);MT['pintura2']=mPin
for k,q in L.items():v,f,u=une(q);o=pon(geo(k,v,f,MT[k],u));k in('marmol','contra','pintura','rojo','oro','teja','pintura2') and setattr(o.modifiers.new('e','EDGE_SPLIT'),'split_angle',.75)
# golondrinas del atardecer
mNeg=mate('negro',lambda m:pr(m,Base_Color=srgb('#0c0a14'),Roughness=.8))
for i in range(13 if not MOVIL else 8):
    u=R(.18,.50) if not MOVIL else R(.15,.7);v=R(.10,.30) if not MOVIL else R(.16,.30);c=np.array(a_mundo(u,v,60+R(-10,20)));fl=R(-.3,.5);Q=[]
    for q in(-1,1):xs_=np.linspace(0,1,9);z=np.where(xs_<.4,xs_*fl,.4*fl-(xs_-.4)*.35);Q.append((np.concatenate([np.stack([q*xs_,-.16*(1-xs_)+xs_**2*.45-.03,z],1),np.stack([q*xs_,.10*(1-xs_)+xs_**2*.47,z],1)]),np.array([(j,j+1,j+10,j+9) for j in range(8)])))
    Q.append(tubo([(0,-.35,0),(0,-.1,0),(0,.3,0),(0,.6,0)],[.02,.07,.05,.01],6)[:2]);v_,f,u_=une(Q);pon(geo('ave',v_,f,mNeg),c,(R(-.3,.3),R(-.6,.6),R(0,6.28)),R(.6,.95))
# ---------- bruma baja ----------
def bruma(y,h_,op,sx,col):
    mt=bpy.data.materials.new('j');mt.use_nodes=True;m=M(mt.node_tree);uu,vv=uvs(m);nn=rui(m,.35,6,(.3,1,.9),.7,m.n('VectorMath',operation='ADD',i={0:pos(m),1:(sx*7,0,0)}).outputs[0]);b=m.ma('MULTIPLY',mr(m,nn,.36,.72),m.ma('MULTIPLY',m.ma('POWER',m.ma('SUBTRACT',1,vv),1.5),mr(m,vv,0,.1)))
    m.fin(m.n('MixShader',i={0:m.ma('MULTIPLY',b,op*1.6),1:m.n('BsdfTransparent').outputs[0],2:m.n('Emission',i={0:srgb(col),1:.5}).outputs[0]}).outputs[0]);mt.cycles.emission_sampling='NONE';o=pon(geo('j',[(-150,y,-.05),(150,y,-.05),(150,y,h_),(-150,y,h_)],np.array([(0,1,2,3)]),mt,np.array([(0,0),(1,0),(1,1),(0,1)])));o.visible_shadow=o.visible_diffuse=False
for q in((31.5,1.6,.22,2,'#c08ab0'),(62,12,.25,5,'#c07a90'),(110,22,.55,8,'#d88a80'),(140,30,.5,3,'#d88a80')):bruma(*q)
# ---------- cielo ----------
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;m=M(w.node_tree);v=m.n('TexCoord').outputs['Generated'];s_=m.n('SeparateXYZ',i={0:v}).outputs;z=s_[2]
c=m.rampa(z,[(0,'#ff8a52'),(.07,'#d9608a'),(.17,'#74429c'),(.30,'#30308a'),(.48,'#151d5c'),(1,'#080c30')]);dt=m.n('VectorMath',operation='DOT_PRODUCT',i={0:v,1:tuple(OCASO)}).outputs['Value'];gl=m.ma('EXPONENT',m.ma('MULTIPLY',m.ma('ARCCOSINE',m.ma('MINIMUM',dt,1)),-2.6));c=m.mix(m.ma('MULTIPLY',gl,.75),c,srgb('#ff9850'))
n=rui(m,2.0,9,(1.2,1.2,8.),.5,v,.6);n2=rui(m,2.0,9,(1.2,1.2,8.),.5,m.n('VectorMath',operation='ADD',i={0:v,1:(-.02,0,-.012)}).outputs[0],.6);nu=mr(m,n,.48,.70);bo=mr(m,m.ma('SUBTRACT',n,n2),-.02,.05);cn=m.mix(bo,m.mix(mr(m,z,.05,.5),srgb('#a8486c'),srgb('#2c2460')),m.mix(mr(m,z,.05,.55),srgb('#ffa06a'),srgb('#a05aa0')));c=m.mix(m.ma('MULTIPLY',nu,.85),c,cn)
vo=m.n('TexVoronoi',i={0:v,'Scale':70.});r_=m.n('SeparateColor',i={0:vo.outputs['Color']}).outputs;st=m.ma('MULTIPLY',m.ma('MULTIPLY',mr(m,vo.outputs['Distance'],.055,.02),m.ma('POWER',r_[0],7)),m.ma('MULTIPLY',m.ma('SUBTRACT',1,nu),mr(m,z,.18,.45)));c=m.mix(st,c,(2.6,2.4,2.6,1),'ADD')
# luna creciente
UL,VL=(.20,.155) if not MOVIL else (.74,.17);dl=Vector(((UL-S.camera['e'])/F_,1,(HZ-VL)*ASP/F_)).normalized();RL=.015 if not MOVIL else .026;dl2=(dl+Vector((.55,0,.42)).normalized()*RL*.62).normalized();an=lambda d:m.ma('ARCCOSINE',m.ma('MINIMUM',m.n('VectorMath',operation='DOT_PRODUCT',i={0:v,1:tuple(d)}).outputs['Value'],1))
a1=an(dl);cre=m.ma('MULTIPLY',mr(m,a1,RL,RL*.95),mr(m,an(dl2),RL*.95,RL*1.02));c=m.mix(m.ma('MULTIPLY',m.ma('EXPONENT',m.ma('MULTIPLY',a1,-16)),.30),c,srgb('#ffd8b0'),'ADD');c=m.mix(cre,c,(1.35,1.15,.85,1))
m.fin(m.n('Background',i={0:c,1:.72}).outputs[0],'World')
sol(SOL,'#ffc288',3.3,.05);sol(Vector((.5,-.6,.8)),'#5a70e8',.7,.6)
print('objetos',len(S.objects));render(5)
