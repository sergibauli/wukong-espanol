# A1 · Bosque de bambú al amanecer: arroyo con puente lacado y pabellón, rayos entre las cañas, niebla baja.
# python a1.py f=pc|movil w=ancho n=muestras o=salida [capa=rayos]
import sys,os
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
exec(open(_d+'/comun.py').read());exec(open(_d+'/chino.py').read())
if MOVIL:camara((1.7,0,2.7),1.36,.56)
else:camara((0,0,2.6),.89,.42)
SOL=Vector((-.27,1,.46)).normalized() if not MOVIL else Vector((-.20,1,.80)).normalized()
FOG.update(base=.0062,baja=.05,alto=1.3,col='#5fa37a',luz='#ffe6a0',dir=tuple(SOL*1.),exp=7,gan=.55,ini=5.)

# ---------- arroyo y terreno ----------
CY=np.array([-5,2,5,8,11,16,24,34,60,120.]);CX=np.array([2.4,2.6,2.9,3.2,3.4,2.5,.4,-1.4,-2,4]);CW=np.array([5,4.4,3.5,2.5,1.75,1.8,2.0,2.4,3,5])
cx=lambda y:np.interp(y,np.linspace(-5,120,400),np.convolve(np.pad(np.interp(np.linspace(-5,120,400),CY,CX),6,'edge'),np.ones(13)/13,'valid'))
cw=lambda y:np.interp(y,CY,CW)
def alt(x,y):
    d=np.abs(x-cx(y))/1.-cw(y)-.7*(fbm(np.asarray(x)*.55,np.asarray(y)*.55,3.,3)-.5)*2;b=suave(-.25,.55,d);l=-.55+b*.9+suave(.4,7,d)*(1.0+.9*(fbm(x*.16+3,y*.16,1.,4)-.3))+suave(6,30,d)*3.2
    return l+(.16*(fbm(x*1.3,y*1.3,7.,4)-.5)+.05*(fbm(x*5,y*5,2.,3)-.5))*b
def terreno():
    ys=np.concatenate([np.linspace(1.5,20,330),np.linspace(20,95,190)[1:]]);u=np.linspace(-1,1,520);X=[];Y=[]
    for y in ys:X.append(cx(y)+np.sign(u)*np.abs(u)**1.6*(9+y*.85));Y.append(np.full(len(u),y))
    X=np.array(X);Y=np.array(Y);return geo('suelo',np.stack([X,Y,alt(X,Y)],-1).reshape(-1,3),rejilla(len(u),len(ys)),mSuelo)
def _suelo(m):
    p=pos(m);z=m.n('SeparateXYZ',i={0:p}).outputs[2];a=rui(m,1.1,7);b=rui(m,9,6);c=rui(m,34,4)
    mus=m.rampa(m.ma('MULTIPLY_ADD',b,.6,m.ma('MULTIPLY',a,.45)),[(.3,'#16260c'),(.48,'#33501a'),(.6,'#587a26'),(.75,'#8a9a3c')]);tie=m.rampa(b,[(.35,'#1c130b'),(.6,'#4a3620'),(.75,'#7a6236')])
    c0=m.mix(mr(m,m.ma('MULTIPLY_ADD',a,.9,m.ma('MULTIPLY',b,.35)),.52,.68),mus,tie);hum=mr(m,z,.0,.22);c0=m.mix(hum,srgb('#120f08'),c0)
    return pr(m,Base_Color=c0,Roughness=mr(m,z,.0,.25,.22,.9),Normal=bump(m,m.ma('MULTIPLY_ADD',c,.4,b),.9,.06))
mSuelo=mate('suelo',_suelo);pon(terreno())
# ---------- agua ----------
def _agua(m):
    p=pos(m);n1=rui(m,1.5,4,(.55,1.5,1),.5);n2=rui(m,5.5,3,(.6,1.7,1));h=m.ma('MULTIPLY_ADD',n2,.22,n1);bu=bump(m,h,.13,.12)
    g=m.n('BsdfGlossy',i={0:(.93,.97,.92,1),'Roughness':.025,'Normal':bu}).outputs[0];d=pr(m,Base_Color=srgb('#0c2a1c'),Roughness=.25,Normal=bu);fr=m.n('Fresnel',i={0:1.40,'Normal':bu}).outputs[0]
    return m.n('MixShader',i={0:m.ma('MINIMUM',m.ma('MULTIPLY_ADD',fr,1.15,.10),1),1:d,2:g}).outputs[0]
pon(geo('agua',[(-80,.5,0),(80,.5,0),(80,130,0),(-80,130,0)],np.array([(0,1,2,3)]),mate('agua',_agua,.8)))

# ---------- bambú ----------
def _cana(m):
    u,v=uvs(m);fr=m.n('Math',operation='FRACT',i={0:v}).outputs[0];r=alea(m);e=rui(m,3,5,(1,1,.25));f=rui(m,40,3,(1,1,.05));q=rui(m,14,5)
    base=m.rampa(m.ma('MULTIPLY_ADD',r,.75,m.ma('MULTIPLY',e,.25)),[(.05,'#22421a'),(.35,'#456e26'),(.6,'#6f8f36'),(.85,'#a09c44'),(1,'#b8a052')])
    c=m.mix(m.ma('MULTIPLY',mr(m,f,.38,.62),.6),base,srgb('#1f3a14'));polvo=m.ma('MULTIPLY',mr(m,fr,.80,.985),mr(m,q,.25,.6));c=m.mix(m.ma('MULTIPLY',polvo,.7),c,srgb('#c9d6b4'))
    osc=m.ma('MAXIMUM',mr(m,fr,.985,.993),mr(m,fr,.02,.0));c=m.mix(m.ma('MULTIPLY',osc,.85),c,srgb('#2a2210'));man=mr(m,rui(m,7,6,(1,1,.6)),.55,.66);c=m.mix(m.ma('MULTIPLY',man,.6),c,srgb('#4f4a20'));pec=mr(m,rui(m,55,2),.64,.70);c=m.mix(m.ma('MULTIPLY',pec,.55),c,srgb('#2c2c12'));liq=mr(m,rui(m,10,7,(1,1,.8),1.),.60,.64);c=m.mix(m.ma('MULTIPLY',liq,.45),c,srgb('#b9c7a2'))
    return pr(m,Base_Color=c,Roughness=m.ma('MULTIPLY_ADD',q,.35,.2),Coat_Weight=.2,Coat_Roughness=.3,Normal=bump(m,m.ma('MULTIPLY_ADD',q,.6,f),.35,.004))
mCana=mate('cana',_cana)
def cana(alto=17,ent=.46,seed=0,seg=20,r=1.):
    g=np.random.default_rng(seed);per=[];uv=[];z=0;k=0;cs=[]
    while z<alto:
        l=ent*(.55+.6*min(1,z/2.5))*(1+.12*math.sin(k*1.7))*(1 if z<8 else .9);e=r*(1-.62*(z/alto)**1.5)
        for t,d in((0,1.05),(.012,1.13),(.028,1.10),(.045,1.015),(.09,.985),(.3,.965),(.6,.965),(.88,.985),(.955,1.01),(.975,1.1),(.988,1.07)):per.append((e*d,z+t*l));uv.append(k+t)
        z+=l;k+=1;cs.append(z)
    v,f,u=torno(per,seg,np.array(uv));b=g.uniform(.0,.55);a=g.uniform(0,6.28);h=v[:,2]/alto;v[:,0]+=np.cos(a)*b*h**2.2*alto*.16;v[:,1]+=np.sin(a)*b*h**2.2*alto*.16
    fn=lambda z:(math.cos(a)*b*(z/alto)**2.2*alto*.16,math.sin(a)*b*(z/alto)**2.2*alto*.16);return (v,f,u),cs,fn
def _hoja(m):
    u,v=uvs(m);r=alea(m);w=atr(m,'tono');q=rui(m,6,3)
    c=m.rampa(m.ma('MULTIPLY_ADD',w,.62,m.ma('MULTIPLY',r,.38)),[(.0,'#133d12'),(.35,'#2c6a1c'),(.6,'#4f8f26'),(.85,'#8db43a'),(1,'#c9b34c')]);c=m.mix(m.ma('MULTIPLY',mr(m,m.ma('ABSOLUTE',m.ma('SUBTRACT',u,.5)),.06,.0),.4),c,srgb('#a9c25a'))
    d=pr(m,Base_Color=c,Roughness=.5,Specular_IOR_Level=.28);t=m.n('BsdfTranslucent',i={0:m.mix(.35,c,srgb('#b9d832'))}).outputs[0];return m.n('MixShader',i={0:.46,1:d,2:t}).outputs[0]
mHoja=mate('hoja',_hoja);mRama=mate('rama',lambda m:pr(m,Base_Color=m.rampa(alea(m),[(0,'#3e5a1c'),(1,'#7f8a3a')]),Roughness=.5))
def hoja(p,d,l,w,g,nseg=5,caida=.35):
    """hoja lanceolada con pliegue y caída"""
    d=np.asarray(d,float);d/=np.linalg.norm(d);s=np.cross(d,[0,0,1.]);s/=np.linalg.norm(s)+1e-6;up=np.cross(s,d);ro=g.uniform(-.8,.8);s2=s*math.cos(ro)+up*math.sin(ro);n2=np.cross(s2,d);V=[];U=[]
    for i in range(nseg+1):
        t=i/nseg;a=w*math.sin(math.pi*t**.62)**.9*(1-.15*t) if 0<t<1 else 0.;c=p+d*l*t+np.array([0,0,-1])*caida*l*t*t;V+=[c-s2*a+n2*a*.35,c,c+s2*a+n2*a*.35];U+=[(0,t),(.5,t),(1,t)]
    f=[];[f.extend([(i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)]) for i in range(nseg)];return np.array(V),np.array(f),np.array(U)
def mata(seed,L=1.3,nr=9,lh=.2,abre=1.,nseg=5):
    """rama de bambú con abanicos de hojas; crece hacia +x"""
    g=np.random.default_rng(seed);HO=[];TO=[];RA=[];tr=curva([(0,0,0),(L*.35,g.uniform(-.1,.1),L*.22),(L*.7,g.uniform(-.15,.15),L*.24),(L,g.uniform(-.2,.2),L*.02)],12);RA.append(tubo(tr,np.linspace(.009,.003,12),5))
    for i in range(nr):
        t=.22+.78*i/(nr-1);b=np.array([np.interp(t,np.linspace(0,1,12),tr[:,k]) for k in range(3)]);an=g.uniform(-1.1,1.1)*abre;l=g.uniform(.2,.5)*(1.15-t*.5)*L*.6;d=np.array([math.cos(an),math.sin(an),g.uniform(-.35,.35)]);e=b+d*l+np.array([0,0,-.12*l]);RA.append(tubo(curva([b,b+d*l*.5+[0,0,.03],e],5),[.004,.004,.003,.003,.002],4,False))
        for j,(q,k) in enumerate(((e,g.integers(4,7)),(b+d*l*.55,g.integers(2,4)))):
            for h in range(k):
                a2=an+(h-(k-1)/2)*g.uniform(.38,.62);dd=np.array([math.cos(a2),math.sin(a2),g.uniform(-.75,.05)]);v=hoja(q+g.uniform(-.015,.015,3),dd,lh*g.uniform(.65,1.25),lh*g.uniform(.055,.08),g,nseg,g.uniform(.15,.6));HO.append(v);TO+=[g.uniform(0,1)]*len(v[0])
    v,f,u=une(HO);n=len(v);v2,f2,u2=une(RA);me=geo('mata',v,f,mHoja,u,attr=dict(tono=TO));return me,geo('ramita',v2,f2,mRama,u2)
MATAS=[mata(100+i,1.25+.1*(i%4),8+i%3) for i in range(9)];LEJOS=[mata(200+i,1.3,7,.24,1.,3) for i in range(6)]
CANAS=[(geo('cana',*cana(17,.46,i,26)[0][:2],mCana,cana(17,.46,i,26)[0][2]),)+cana(17,.46,i,26)[1:] for i in range(8)]
def planta(x,y,r,desde=4.5,hasta=15,n=1,lej=False,k=None,tilt=.03,esc=1.):
    me,cs,fn=CANAS[int(rng.integers(8)) if k is None else k];gz=R(0,6.28);tx,ty=R(-tilt,tilt),R(-tilt,tilt);z0=float(alt(x,y))-.15;o=pon(me,(x,y,z0),(tx,ty,gz),(r,r,esc));Mt=Matrix.Translation((x,y,z0))@Euler((tx,ty,gz)).to_matrix().to_4x4()
    for i,c in enumerate(cs):
        zc=c*esc
        if zc<desde or zc>hasta or R()>n:continue
        dx,dy=fn(c);p=Mt@Vector((dx*r,dy*r,zc))
        for q in range(2 if R()<.6 else 1):
            a=R(0,6.28);h=(LEJOS if lej else MATAS)[int(rng.integers(6 if lej else 9))];ro=(R(-.4,.4),R(-.15,.55),a);s=R(.75,1.25)*(1.1 if lej else .95);pon(h[0],p,ro,s)
            if not lej:pon(h[1],p,ro,s)
# protagonistas en los bordes (franjas que la interfaz deja libres)
f=S.camera['f'];X=lambda u,y:S.camera.location.x+(u-.5)*y/f
if not MOVIL:
    for u,y,r,k in((.022,4.6,.082,0),(.055,6.4,.066,1),(-.02,5.4,.075,2),(.088,8.4,.06,3),(.982,5.0,.085,4),(.955,7.6,.062,5),(1.015,6.2,.07,6),(.925,10.6,.055,7),(.135,11,.055,2),(.18,13.5,.05,1)):planta(X(u,y),y,r,3.6 if y<7 else 3.9,12,.8,k=k,tilt=.022)
else:
    for u,y,r,k in((.03,4.4,.07,0),(.10,6.6,.06,1),(-.04,5.6,.07,2),(.97,5.0,.075,4),(.90,8.6,.056,5),(1.03,6.6,.066,6),(.17,10.5,.05,3)):planta(X(u,y),y,r,3.9,14,.8,k=k,tilt=.02)
# ramas que cuelgan del borde de arriba, a contraluz
for i in range(34 if not MOVIL else 22):
    u=R(.0,1.);v=R(-.06,.05) if .2<u<.8 else R(-.05,.16);y=R(5.5,9.5);p=a_mundo(u,v,y);h=MATAS[int(rng.integers(9))];ro=(R(-.4,.4),R(.1,.8),R(0,6.28));e=R(.7,1.1);pon(h[0],p,ro,e);pon(h[1],p,ro,e)
# bosque
PAB=(4.6,27.) if not MOVIL else (1.5,25.)
def libre(x,y,mg):
    if abs(x-cx(y))<cw(y)+mg:return False
    if abs(x-PAB[0])<4.6 and y<PAB[1]+3.5 and y>9 and abs(x-PAB[0])<4.6*(.5+.5*y/PAB[1]):return False
    return True
n=0
for i in range(1400):
    y=9+R()**.9*50;x=X(R(-.12,1.12),y)
    if not libre(x,y,.55+y*.03):continue
    # el claro del centro deja entrar la luz
    u=(x-S.camera.location.x)/y*f+.5
    if .37<u<.60 and y<30 and R()<.85:continue
    if n>(300 if not MOVIL else 190):break
    n+=1;planta(x,y,R(.038,.062),3.6+y*.02,16,.62 if y<22 else .42,lej=y>17,tilt=.05,esc=R(.85,1.1))
for i in range(120 if not MOVIL else 70):
    y=R(36,62);u=R(.30,.72);x=X(u,y)
    if abs(x-cx(y))<cw(y)*.8:continue
    planta(x,y,R(.05,.08),2.5,17,.6,lej=True,tilt=.05,esc=R(.7,1.05))
# maleza baja: helechos y brotes de bambú enano
def helecho(seed):
    g=np.random.default_rng(seed);L=[];T=[]
    for i in range(11):
        a=i*2.4+g.uniform(-.3,.3);l=g.uniform(.35,.6);c=curva([(0,0,0),(math.cos(a)*l*.4,math.sin(a)*l*.4,l*.55),(math.cos(a)*l*.85,math.sin(a)*l*.85,l*.5),(math.cos(a)*l*1.15,math.sin(a)*l*1.15,l*.22)],15);tn=g.uniform(0,.8)
        for j in range(2,15):
            t=j/14;d=c[j]-c[j-1];d/=np.linalg.norm(d);s=np.cross(d,[0,0,1.]);s/=np.linalg.norm(s)+1e-6;w=.15*l/.5*math.sin(math.pi*min(1,t*.93+.07))**.8
            for q in(-1,1):v=hoja(c[j],s*q+d*.45,w,w*.13,g,3,.25);L.append(v);T+=[tn]*len(v[0])
    v,f_,u=une(L);return geo('helecho',v,f_,mHoja,u,attr=dict(tono=T))
def mato(seed,n=26,h=.32):
    g=np.random.default_rng(seed);L=[];T=[]
    for i in range(n):
        a=g.uniform(0,6.28);b=np.array([g.normal(0,.09),g.normal(0,.09),0]);v=hoja(b,(math.cos(a)*.45,math.sin(a)*.45,1.),h*g.uniform(.5,1.2),.007,g,4,g.uniform(.1,.7));L.append(v);T+=[g.uniform(0,.9)]*len(v[0])
    v,f_,u=une(L);return geo('mato',v,f_,mHoja,u,attr=dict(tono=T))
HE=[helecho(i) for i in range(5)];MA=[mato(i) for i in range(7)]
for i in range(5200):
    y=2.6+R()**1.7*24;x=X(R(-.1,1.1),y);d=abs(x-cx(y))-cw(y)
    if d<.12 or fbm(x*.9,y*.9,5.,3)<.40:continue
    pon(MA[i%7],(x,y,float(alt(x,y))-.02),(R(-.2,.2),R(-.2,.2),R(0,6.28)),R(.5,1.15))
for i in range(520):
    y=3.4+R()**1.4*26;x=X(R(-.1,1.1),y);d=abs(x-cx(y))-cw(y)
    if d<.35 or (d>1.6 and R()<.45):continue
    pon(HE[i%5],(x,y,float(alt(x,y))-.02),(R(-.15,.15),R(-.15,.15),R(0,6.28)),R(.6,1.35))
# ---------- rocas con musgo ----------
def _roca(m):
    nz=m.n('SeparateXYZ',i={0:m.n('NewGeometry').outputs['Normal']}).outputs[2];z=m.n('SeparateXYZ',i={0:pos(m)}).outputs[2];a=rui(m,3.5,8);b=rui(m,16,6);c=m.rampa(a,[(.3,'#1d211d'),(.5,'#4b5048'),(.68,'#8a8c7c')]);mu=m.rampa(b,[(.3,'#1c3410'),(.55,'#4a7020'),(.72,'#86a03c')])
    k=mr(m,m.ma('MULTIPLY_ADD',a,.9,nz),.85,1.15);c=m.mix(k,c,mu);h=mr(m,z,.02,.13);c=m.mix(h,m.mix(.72,c,(.008,.012,.008,1)),c);return pr(m,Base_Color=c,Roughness=mr(m,h,0,1,.16,.85),Normal=bump(m,m.ma('MULTIPLY_ADD',b,.6,a),.8,.05))
mRoca=mate('roca',_roca);iv,if_=ico(5)
def roca(s):
    p=iv*1.;r=1+.75*(fbm(p[:,0]*1.1+s*7,p[:,1]*1.1,p[:,2]*1.1,3)-.5)+.28*(cresta(p[:,0]*2+s*3,p[:,1]*2,p[:,2]*2,4)-.4)+.05*(fbm(p[:,0]*9+s,p[:,1]*9,p[:,2]*9,3)-.5);p=p*r[:,None];p[:,2]*=.62;return geo('roca',p,if_,mRoca)
RO=[roca(i) for i in range(9)]
for i in range(230):
    y=3.2+R()**1.5*24;q=1 if R()<.5 else -1;x=cx(y)+q*(cw(y)+R(-.45,.35));e=R(.08,.34)*(1 if R()<.8 else 1.9);pon(RO[i%9],(x,y,max(-.04,float(alt(x,y))*.6)),(R(-.3,.3),R(-.3,.3),R(0,6.28)),(e*R(.9,1.4),e,e*R(.7,1.1)))
# ---------- puente de laca ----------
def _laca(m,a='#7a120c',b='#b9291a'):
    q=rui(m,2.5,7);d=rui(m,22,5);c=m.rampa(q,[(.3,a),(.6,b)]);g=mr(m,d,.62,.74);c=m.mix(m.ma('MULTIPLY',g,.55),c,srgb('#3a1a10'));return pr(m,Base_Color=c,Roughness=m.ma('MULTIPLY_ADD',d,.35,.18),Coat_Weight=.35,Coat_Roughness=.2,Normal=bump(m,d,.15,.01))
mLaca=mate('laca',_laca);mMad=mate('madera',lambda m:pr(m,Base_Color=m.rampa(rui(m,3,7,(1,6,6),.8),[(.3,'#23140a'),(.55,'#5a3a1f'),(.72,'#8a6236')]),Roughness=.55,Normal=bump(m,rui(m,5,6,(1,8,8)),.5,.01)))
mOro=mate('oro',lambda m:pr(m,Base_Color=srgb('#d9a040'),Metallic=1.,Roughness=m.ma('MULTIPLY_ADD',rui(m,12,4),.4,.15)))
mPie=mate('piedra',lambda m:pr(m,Base_Color=m.rampa(rui(m,4,8),[(.3,'#4c4f45'),(.55,'#8d8f80'),(.72,'#b9b8a4')]),Roughness=.75,Normal=bump(m,rui(m,20,6),.4,.02)))
def puente(L=5.4,A=1.45,an=1.35):
    """arco de tablas con barandas de postes torneados; eje x"""
    z=lambda x:.32+A*np.cos(np.clip(x/(L/2),-1,1)*math.pi/2)**1.0*.78;T=[];V=[];G=[]
    n=int(L/.16)
    for i in range(n):
        x=-L/2+(i+.5)*L/n;s=math.atan((z(x+.05)-z(x-.05))/.1);t=caja(L/n*1.0/math.cos(s)*.93,an+.14,.055,0,0,0,.008);T.append(mueve(t,Matrix.Translation((x,0,float(z(x))))@Matrix.Rotation(-s,4,'Y')))
    xs=np.linspace(-L/2,L/2,41)
    for q in(-1,1):
        yb=q*an/2;w=.16
        # viga arqueada
        zz=z(xs);v=np.concatenate([np.stack([xs,np.full(41,yb+a),zz+b],1) for a,b in((-.05,-.24),(.05,-.24),(.05,.0),(-.05,.0))]);f_=np.concatenate([np.stack([np.arange(40)+k*41,np.arange(40)+1+k*41,np.arange(40)+1+((k+1)%4)*41,np.arange(40)+((k+1)%4)*41],1) for k in range(4)]);V.append((v,f_))
        for h,r in((.82,.04),(.45,.022),(.2,.022)):V.append(tubo(np.stack([xs,np.full(41,yb),zz+h],1),r,10))
        m_=8
        for i in range(m_+1):
            x=-L/2+.12+i*(L-.24)/m_;V.append(caja(.1,.1,1.0,x,yb,float(z(x))-.05,.012));G.append(tuple(np.asarray(t) if k==0 else t for k,t in enumerate(torno([[0,0],[.055,0],[.06,.02],[.035,.045],[.062,.09],[.05,.14],[.015,.185],[0,.19]],14))));G[-1]=(G[-1][0]+[x,yb,float(z(x))+.95],)+G[-1][1:]
            if i<m_:
                x2=x+(L-.24)/m_/2
                for d in(-.11,.11):V.append(caja(.028,.028,.27,x2+d,yb,float(z(x2+d))+.19))
        for x in(-L*.27,L*.27):V.append(tubo([(x,yb*.8,-.7),(x,yb*.8,float(z(x))-.1)],.075,12))
    for x in(-L*.27,L*.27):V.append(caja(.09,an,.12,x,0,float(z(x))-.42,.01))
    return T,V,G
PU=(3.45,11.3,.0,.24) if not MOVIL else (3.0,10.6,0.,.16)
raiz=bpy.data.objects.new('puente',None);S.collection.objects.link(raiz);raiz.location=PU[:3];raiz.rotation_euler=(0,0,PU[3]);T,V,G=puente(5.0 if not MOVIL else 4.8)
for t,mt in((T,mMad),(V,mLaca),(G,mOro)):v,f_,u=une(t);pon(geo('pu',v,f_,mt,u,suav=False if mt==mMad else True),padre=raiz).modifiers.new('e','EDGE_SPLIT').split_angle=.7
# ---------- pabellón ----------
mTeja=mate('teja',lambda m:pr(m,Base_Color=m.rampa(rui(m,3,6),[(.3,'#0f4a3c'),(.55,'#1f7a5e'),(.75,'#4aa07a')]),Roughness=.26,Coat_Weight=.5,Coat_Roughness=.1,Normal=bump(m,rui(m,14,4),.15,.02)))
mVerde=mate('verde',lambda m:pr(m,Base_Color=m.rampa(rui(m,5,3),[(.35,'#12504a'),(.65,'#2a7a6a')]),Roughness=.45))
def _seda(m):
    u,v=uvs(m);lw=m.n('LayerWeight',i={0:.4}).outputs['Facing'];c=m.rampa(lw,[(.0,'#ffd27a'),(.35,'#ff8a2c'),(.75,'#d9360f'),(1,'#7c0d08')]);return m.n('Emission',i={0:c,1:2.2}).outputs[0]
mSeda=mate('seda',_seda,.6);mBorla=mate('borla',lambda m:pr(m,Base_Color=srgb('#b01c14'),Roughness=.7))
PZ=float(alt(PAB[0],PAB[1]))+.1;P0=Matrix.Translation((PAB[0],PAB[1],PZ))@Matrix.Rotation(-.35,4,'Z')
def pab():
    w=3.6;h=2.7;L={k:[] for k in('pie','laca','verde','teja','oro','seda','borla')}
    L['pie']+=[caja(w+1.5,w+1.5,.45,0,0,-.35,.03),caja(w+1.1,w+1.1,.25,0,0,.1,.03)];L['pie']+=[caja(1.4,.34,.13*(3-i),0,-w/2-.72-i*.34,-.02,.015) for i in range(3)]
    for x in(-w/2,-w/6*1.1,w/6*1.1,w/2):
        for y in(-w/2,w/2):L['laca'].append(tubo([(x,y,.35),(x,y,.35+h)],.095,16));L['pie'].append(torno([[0,.34],[.17,.34],[.19,.4],[.15,.47],[0,.47]],16));L['pie'][-1]=(L['pie'][-1][0]+[x,y,0],)+L['pie'][-1][1:]
    for x in(-w/2,w/2):
        for y in(-w/6*1.1,w/6*1.1):L['laca'].append(tubo([(x,y,.35),(x,y,.35+h)],.095,16))
    for z,t in((h+.05,.2),(h-.3,.1)):
        for q in(-1,1):L['verde']+=[caja(w+.3,.13,t,0,q*w/2,z,.01),caja(.13,w+.3,t,q*w/2,0,z,.01)]
    for q in(-1,1):
        for z in(.55,.85):L['laca']+=[caja(w*.98,.05,.05,0,w/2,z),caja(.05,w,.05,q*w/2,0,z)]
        for i in range(22):L['laca']+=[caja(.03,.03,.5,q*w/2,-w/2+(i+.5)*w/22,.36)]
        L['laca'].append(caja(w,.3,.05,0,w/2-.1,.72))
        # celosía colgada
        for i in range(17):L['laca'].append(caja(.025,.03,.3,-w/2+(i+.5)*w/17,q*w/2,h-.6));L['laca'].append(caja(.03,.025,.3,q*w/2,-w/2+(i+.5)*w/17,h-.6))
        L['laca']+=[caja(w,.04,.04,0,q*w/2,h-.62),caja(.04,w,.04,q*w/2,0,h-.62),caja(w,.03,.03,0,q*w/2,h-.45),caja(.03,w,.03,q*w/2,0,h-.45)]
    L['verde']+=dougong(w,w,h+.3,.5,2,.75);t=tejado(w+2.3,w+2.3,.5,2.1,1.,.75,.2,.3)
    for k,d in(('base','teja'),('tejas','teja'),('puntas','teja'),('bordes','oro'),('cab','teja')):L[d]+=[mueve(q,Matrix.Translation((0,0,h+.62))) for q in t[k]]
    L['oro'].append(mueve(torno([[0,0],[.22,0],[.26,.1],[.12,.22],[.3,.5],[.3,.66],[.1,.9],[.14,1.0],[.05,1.25],[0,1.5]],24),Matrix.Translation((0,0,h+2.75))))
    for x,y in((-w/2-.75,-w/2-.75),(w/2+.75,-w/2-.75),(-.0,-w/2-.4)):
        g,me_,b=farol(.24);M_=Matrix.Translation((x,y,h+.42));L['seda'].append(mueve(g,M_));L['oro']+=[mueve(q,M_) for q in me_];L['borla']+=[mueve(q,M_) for q in b]
    for k,mt in(('pie',mPie),('laca',mLaca),('verde',mVerde),('teja',mTeja),('oro',mOro),('seda',mSeda),('borla',mBorla)):
        v,f_,u=une(L[k]);o=pon(geo('pab',v,f_,mt,u));o.matrix_world=P0;o.modifiers.new('e','EDGE_SPLIT').split_angle=.8
pab();punto(P0@Vector((0,-.6,2.2)),160,'#ff9a45',.3)
# ---------- nenúfares ----------
mNen=mate('nenufar',lambda m:pr(m,Base_Color=m.rampa(m.ma('MULTIPLY_ADD',alea(m),.6,m.ma('MULTIPLY',rui(m,8,4),.4)),[(.2,'#143f1c'),(.55,'#2f6e2a'),(.85,'#7c8f36')]),Roughness=.3,Coat_Weight=.4,Coat_Roughness=.15))
def _petalo(m):
    u,v=uvs(m);c=m.rampa(v,[(.0,'#fff6e2'),(.5,'#ffe6e2'),(1,'#f08aa6')]);d=pr(m,Base_Color=c,Roughness=.45);return m.n('MixShader',i={0:.4,1:d,2:m.n('BsdfTranslucent',i={0:c}).outputs[0]}).outputs[0]
mPet=mate('petalo',_petalo)
def nenufar(s):
    g=np.random.default_rng(s);n=40;a=np.linspace(.16,6.283-.16,n);V=[(0,0,0)]
    for r in(.35,.7,.94,1.):V+=[(math.cos(q)*r*(1+.03*math.sin(q*5+s)),math.sin(q)*r*(1+.03*math.sin(q*5+s)),(.0 if r<.9 else (.02 if r<.97 else .075))+.012*math.sin(q*9+s)*r) for q in a]
    F3=[(0,i+1,i+2) for i in range(n-1)];F4=[(1+k*n+i,1+(k+1)*n+i,2+(k+1)*n+i,2+k*n+i) for k in range(3) for i in range(n-1)];return geo('nen',V,[np.array(F3),np.array(F4)],mNen)
def loto(ab=1.):
    L=[]
    for r,n,l,e in((0,6,.2,1.25),(1,8,.24,.85),(2,9,.26,.45)):
        for i in range(n):
            a=i*6.283/n+r*.4;el=e/ab;ns=9;Vv=[];U=[];nw=5
            for j in range(ns):
                t=j/(ns-1);w=.075*math.sin(math.pi*(t*.86+.1))**.75*(1 if t<.98 else .15);rr=l*(math.cos(el)*t+.12*math.sin(math.pi*t));z=l*(math.sin(el)*t)+.05*t*t
                for k in range(nw):q=(k/(nw-1)*2-1);Vv.append((rr-.02*q*q*math.sin(el)*1.5,q*w,z+.03*q*q));U.append((k/(nw-1),t))
            v=np.array(Vv);c,s=math.cos(a),math.sin(a);L.append((np.stack([v[:,0]*c-v[:,1]*s,v[:,0]*s+v[:,1]*c,v[:,2]],1),rejilla(nw,ns),np.array(U)))
    v,f_,u=une(L);return geo('loto',v,f_,mPet,u)
NE=[nenufar(i) for i in range(6)];LO=[loto(1.),loto(.78),loto(1.2)];mCen=mate('centro',lambda m:pr(m,Base_Color=srgb('#e8b02c'),Roughness=.6));cen=geo('cen',*torno([[0,0],[.045,.01],[.06,.07],[0,.075]],12)[:2],mCen)
for (u0,v0,k,rr) in(((.70,.80,13,1.1),(.90,.86,15,1.1),(.655,.93,9,.8),(.80,.955,8,.8),(.35,.93,10,1.2)) if not MOVIL else ((.18,.86,10,.7),(.80,.80,12,.9),(.55,.93,9,.7),(.9,.95,7,.5))):
    yc=S.camera.location.z*S.camera['f']/((v0-S.camera['h'])*RES[1]/RES[0]);pz=[]
    for i in range(k*14):
        y=yc+R(-1,1)*rr*1.1;x=X(u0,yc)+R(-1,1)*rr;e=R(.10,.21)
        if abs(x-cx(y))>cw(y)-.35 or any((x-a)**2+(y-b)**2<(e+c)**2*.92 for a,b,c in pz):continue
        pz.append((x,y,e));pon(NE[i%6],(x,y,.008),(R(-.02,.02),R(-.02,.02),R(0,6.28)),e)
        if len(pz)>=k:break
    for a,b,c in pz[1:4]:q=R(.5,.68);g=R(0,6);pon(LO[int(rng.integers(3))],(a+.02,b,.03),(R(-.16,.16),R(-.16,.16),g),q*R(.75,1.1));pon(cen,(a+.02,b,.05),(0,0,0),q)
# ---------- grulla de corona roja ----------
def pluma(p,d,l,w,g,cur=.2,ns=7,n2=(0,1,0)):
    d=np.asarray(d,float);d/=np.linalg.norm(d);n2=np.asarray(n2,float);s=np.cross(n2,d);s/=np.linalg.norm(s)+1e-6;V=[];U=[]
    for i in range(ns+1):
        t=i/ns;a=w*(min(1,t*4)**.6)*(1-t**5)**.7;c=np.asarray(p)+d*l*t+np.array([0,0,-1])*cur*l*t*t;V+=[c-s*a-n2*a*.25,c,c+s*a-n2*a*.25];U+=[(0,t),(.5,t),(1,t)]
    f=[];[f.extend([(i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)]) for i in range(ns)];return np.array(V),np.array(f),np.array(U)
def grulla(pos_,rz,e=1.,gacha=False):
    g=np.random.default_rng(5);B=[];K=[];RO_=[];PI=[]
    # cuerpo: huso inclinado
    c=curva([(-.27,0,.80),(-.20,0,.79),(-.05,0,.80),(.12,0,.80),(.27,0,.76),(.38,0,.70)],26);t=np.linspace(0,1,26);ra=.118*np.sin(np.pi*np.clip(t*.93+.07,0,1))**.75;v,f_,u=tubo(c,ra,22);v[:,1]*=.82;B.append((v,f_,u))
    for q in(-1,1):
        for fila,(x0,z0,l,w,k) in enumerate(((.16,.80,.26,.030,8),(.03,.83,.26,.032,8),(-.08,.85,.22,.03,7),(-.16,.86,.16,.026,6))):
            for i in range(k):a=i/(k-1);B.append(pluma((x0-.02*a,q*(.070+.035*math.sin(math.pi*(1-a)*.8)),z0+.05-.13*a),(1,q*.05,-.18-.16*a),l*(1.05-.2*a),w,g,.12,7,(0,q,.15)))
        for i in range(11):a=i/10;K.append(pluma((.17+.05*a,q*(.05-.03*a),.83-.05*a),(1,q*.10*(1-a),-.35-.55*g.uniform(.7,1.1)),.34+.10*g.uniform(-.4,.6),.026,g,.55,8,(0,q,.2)))
    if not gacha:nk=curva([(-.22,0,.81),(-.31,0,.88),(-.33,0,1.0),(-.27,0,1.13),(-.235,0,1.24),(-.27,0,1.335),(-.325,0,1.355)],34);hd=np.array([-1,0,-.10])
    else:nk=curva([(-.22,0,.80),(-.36,0,.84),(-.47,0,.76),(-.50,0,.60),(-.54,0,.45),(-.61,0,.36),(-.66,0,.33)],34);hd=np.array([-.62,0,-.78])
    t=np.linspace(0,1,34);rn=np.interp(t,[0,.12,.35,.8,.92,1],[.085,.056,.034,.026,.033,.034]);k=9;B.append(tubo(nk[:k+1],rn[:k+1]*1.0,14,False));K.append(tubo(nk[k:],rn[k:],14))
    h=nk[-1];hd=hd/np.linalg.norm(hd);per=np.array([(-.03,.02),(-.01,.036),(.02,.039),(.05,.031),(.075,.017)]);v,f_,u=tubo([h+hd*a for a,_ in per],[b for _,b in per],14);B.append((v,f_,u))
    up=np.cross([0,1,0],hd);up=up if up[2]>0 else -up
    if gacha:up=np.array([-.78,0,.62])
    RO_.append(tubo([h+hd*a+up*b for a,b in((-.012,.024),(.012,.030),(.038,.024))],[.012,.021,.012],10));PI.append(tubo([h+hd*a for a in(.06,.10,.20)],[.017,.011,.002],8))
    for q in(-1,1):K.append(mueve(torno([[0,-.006],[.006,0],[0,.006]],8),Matrix.Translation(Vector(h+hd*.03+np.array([0,q*.033,.006])))))
    for q,dx in((-1,-.05),(1,.10)):K+=[tubo(curva([(.02+dx*.3,q*.045,.72),(.03+dx*.6,q*.045,.56),(.07+dx,q*.045,.38)],8),np.linspace(.024,.0095,8),8),tubo([(.07+dx,q*.045,.385),(.045+dx,q*.045,.20),(.03+dx,q*.045,-.12)],[.012,.008,.008],8)]
    for L,mt in((B,mBl),(K,mNe),(RO_,mCor),(PI,mPic)):v,f_,u=une(L);pon(geo('grulla',v,f_,mt,u),pos_,(0,0,rz),e)
def _bl(m):
    u,v=uvs(m);c=m.mix(m.ma('MULTIPLY',mr(m,rui(m,30,3,(.3,1,1)),.4,.65),.25),srgb('#f6f1e4'),srgb('#b9bfae'));return m.n('MixShader',i={0:.18,1:pr(m,Base_Color=c,Roughness=.7,Sheen_Weight=.3),2:m.n('BsdfTranslucent',i={0:c}).outputs[0]}).outputs[0]
mBl=mate('plumaB',_bl);mNe=mate('plumaN',lambda m:pr(m,Base_Color=srgb('#14161a'),Roughness=.45,Sheen_Weight=.3));mCor=mate('corona',lambda m:pr(m,Base_Color=srgb('#c81e1a'),Roughness=.55));mPic=mate('pico',lambda m:pr(m,Base_Color=srgb('#8d8a5a'),Roughness=.4))
if not MOVIL:
    for u0,y0,rz,e,ga in((.715,7.5,.25,.92,False),(.845,8.1,3.5,.86,True)):grulla((X(u0,y0),y0,.0),rz,e,ga);punto((X(u0,y0)-.5,y0+.9,2.3),34,'#ffe8c0',.4);punto((X(u0,y0)-.3,y0-1.6,1.9),16,'#e8f0d8',.5)
else:
    for u0,y0,rz,e,ga in((.42,7.9,2.95,1.0,False),(.75,8.6,-.3,.9,True)):grulla((X(u0,y0),y0,.0),rz,e,ga);punto((X(u0,y0)-.5,y0+.9,2.3),34,'#ffe8c0',.4);punto((X(u0,y0)-.3,y0-1.6,1.9),16,'#e8f0d8',.5)
# hojas caídas en el agua
v,f_,u=hoja(np.zeros(3),(1,0,0),.16,.011,np.random.default_rng(1),5,.02);HC=geo('caida',v,f_,mHoja,u,attr=dict(tono=np.full(len(v),.95)))
for i in range(150):
    y=3.6+R()**1.3*10;x=cx(y)+R(-1,1)*cw(y);pon(HC,(x,y,.006),(0,0,R(0,6.28)),R(.6,1.1))
# ---------- jirones de niebla ----------
if CAPA!='rayos':
    for y,h,op,sx in((13.5,1.2,.30,3),(18,1.9,.42,5),(23.5,2.6,.5,8),(32,4.5,.6,1),(44,8,.6,6)):
        mt=bpy.data.materials.new('j');mt.use_nodes=True;m=M(mt.node_tree);uu,vv=uvs(m);nn=rui(m,1.2,6,(.22,1,.6),.7,m.n('VectorMath',operation='ADD',i={0:pos(m),1:(sx*7,0,0)}).outputs[0]);b=m.ma('MULTIPLY',mr(m,nn,.34,.72),m.ma('MULTIPLY',m.ma('POWER',m.ma('SUBTRACT',1,vv),1.5),mr(m,vv,0,.12)))
        m.fin(m.n('MixShader',i={0:m.ma('MULTIPLY',b,op*1.7),1:m.n('BsdfTransparent').outputs[0],2:m.n('Emission',i={0:srgb('#cfe6b4'),1:.75}).outputs[0]}).outputs[0]);mt.cycles.emission_sampling='NONE';o=pon(geo('j',[(-60,y,-.05),(60,y,-.05),(60,y,h),(-60,y,h)],np.array([(0,1,2,3)]),mt,np.array([(0,0),(1,0),(1,1),(0,1)])));o.visible_shadow=False;o.visible_diffuse=False
# ---------- cielo y luz ----------
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;m=M(w.node_tree);v=m.n('TexCoord').outputs['Generated'];z=m.n('SeparateXYZ',i={0:v}).outputs[2];c=m.rampa(z,[(0,'#b9cf86'),(.12,'#9dc678'),(.35,'#5fa878'),(1,'#2f7a68')])
ang=m.ma('ARCCOSINE',m.ma('MINIMUM',m.n('VectorMath',operation='DOT_PRODUCT',i={0:v,1:tuple(SOL)}).outputs['Value'],1));c=m.mix(m.ma('EXPONENT',m.ma('MULTIPLY',ang,-2.6)),c,srgb('#ffdc86'));c=m.mix(m.ma('EXPONENT',m.ma('MULTIPLY',ang,-7)),c,(3.4,2.7,1.5,1),'ADD')
at=m.n('MapRange',i={0:m.n('SeparateXYZ',i={0:v}).outputs[1],1:-.55,2:.45,3:.26,4:1.}).outputs[0]
m.fin(m.n('Background',i={0:c,1:m.ma('MULTIPLY',at,.95)}).outputs[0],'World') # detrás de la cámara el bosque es oscuro: da volumen a las cañas
sol(SOL,'#ffe2a0',9. if CAPA!='rayos' else 6,.012)
if CAPA=='rayos': # plantilla de claros en la copa: solo proyecta sombra
    mt=bpy.data.materials.new('claros');mt.use_nodes=True;m=M(mt.node_tree);q=m.n('TexCoord').outputs['Object'];nn=m.n('TexNoise',i={0:q,'Scale':.75,'Detail':2,'Roughness':.6}).outputs[0];m.fin(m.n('MixShader',i={0:mr(m,nn,.605,.63),1:m.n('BsdfDiffuse',i={0:(0,0,0,1)}).outputs[0],2:m.n('BsdfTransparent').outputs[0]}).outputs[0])
    o=pon(geo('claros',[(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],np.array([(0,1,2,3)]),mt),Vector((0,12,0))+SOL*46,SOL.to_track_quat('Z','Y').to_euler());o.visible_camera=False
print('objetos',len(S.objects));render(6,.045,(-40,40,1,60,-.2,20),.5)
