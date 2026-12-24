# B1 · Montañas a tinta (shan shui verde y azul): picos en capas, mar de nubes, pino retorcido, sol rojo y barca.
# python b1.py f=pc|movil w=ancho n=muestras o=salida
import sys,os
_d=os.path.dirname(os.path.abspath(sys.argv[0]))
exec(open(_d+'/comun.py').read());exec(open(_d+'/chino.py').read())
if MOVIL:camara((0,0,3.),1.55,.60)
else:camara((0,0,3.),1.1,.50)
F_=S.camera['f'];HZ=S.camera['h'];ASP=RES[1]/RES[0]
def dirp(u,v):return Vector(((u-.5)/F_,1,(HZ-v)*ASP/F_)).normalized()
US,VS=(.615,.30) if not MOVIL else (.60,.235);LUNA=dirp(US,VS);RS=math.atan((.036 if not MOVIL else .085)/F_)
FOG.update(base=.0013,baja=.016,alto=6.,col='#a3c4c6',luz='#ffc9a4',dir=tuple(LUNA),exp=70,gan=.74,ini=25.)
LUZ=Vector((-.75,-.30,.62)).normalized()

# ---------- picos ----------
def _pico(m):
    g=m.n('NewGeometry');nz=m.n('SeparateXYZ',i={0:g.outputs['Normal']}).outputs[2];h=atr(m,'hueco');t=atr(m,'alto');e=atr(m,'escala')
    v=m.n('VectorMath',operation='SCALE',i={0:pos(m),'Scale':1.});m.t.links.new(e,v.inputs['Scale']);v=v.outputs[0]
    # cun: pinceladas de tinta que bajan por la roca
    p1=rui(m,9,7,(1,1,.16),.9,v,.62);p2=rui(m,30,5,(1,1,.22),.6,v);man=rui(m,2.2,6,(1,1,.7),.4,v)
    k=m.ma('MULTIPLY_ADD',h,.85,m.ma('MULTIPLY',p1,.42));c=m.rampa(k,[(.26,'#03090e'),(.42,'#0d2833'),(.58,'#22535f'),(.74,'#5b8a8c'),(.95,'#c9cdb8')])
    ver=m.ma('MULTIPLY',mr(m,man,.42,.62),mr(m,t,.98,.25));c=m.mix(m.ma('MULTIPLY',ver,.72),c,m.rampa(k,[(.28,'#03110d'),(.5,'#0f4636'),(.70,'#2c8060'),(.92,'#93bb88')]))
    azu=m.ma('MULTIPLY',mr(m,rui(m,1.4,4,(1,1,.8),.3,m.n('VectorMath',operation='ADD',i={0:v,1:(7,3,1)}).outputs[0]),.48,.64),mr(m,t,.25,.8));c=m.mix(m.ma('MULTIPLY',azu,.65),c,m.rampa(k,[(.28,'#040c1c'),(.5,'#123f68'),(.70,'#357599'),(.92,'#a3c2cb')]))
    mus=mr(m,m.ma('MULTIPLY_ADD',p2,.35,nz),.62,.86);c=m.mix(m.ma('MULTIPLY',mus,.85),c,m.rampa(p2,[(.3,'#0c2a20'),(.6,'#2c6a4c'),(.75,'#6f9a62')]))
    c=m.mix(m.ma('MULTIPLY',mr(m,p2,.50,.36),.5),c,srgb('#071218'))
    return pr(m,Base_Color=c,Roughness=.92,Specular_IOR_Level=.15,Normal=bump(m,m.ma('MULTIPLY_ADD',p2,.35,p1),1.,1.3))
mPico=mate('pico',_pico);ARB=[]
def pico(cx,cy,R0,H,sd,na=300,nt=260,arb=60,te=.02,fino=1.):
    a,t=np.meshgrid(np.linspace(0,2*np.pi,na,endpoint=False),np.linspace(0,1,nt));ca,sa=np.cos(a),np.sin(a);q=H/R0;x,y,z=ca*1.,sa*1.,t*q
    low=fbm(x*.8+sd,y*.8,z*.55,3)-.5;rid=cresta(x*1.7+sd*2+low*.8,y*1.7,z*.34+low*1.2,5);ro=cresta(x*3.1+sd,y*3.1+low*2,z*1.7,5);fi=fbm(x*11,y*11+sd,z*4,4)-.5
    lade=np.abs(((z*1.35+low*1.6)%1)-.5)*2
    pr_=(1-t**5.5)**.60*(1-.30*t-.16*np.sin(t*5+sd))+.34*(1-t)**3.5;r=pr_*(1+1.25*low+1.15*(rid-.36)+.50*(ro-.34)+.15*fi*fino+.10*(lade-.5))
    r=np.maximum(r,.0);ix,iy=(vn(sd*3.1,.5)-.5)*.5,(vn(sd*1.7,9.5)-.5)*.3
    X=cx+R0*(ca*r+ix*t*t);Y=cy+R0*(sa*r*.8+iy*t*t);cum=.30*(fbm(x*1.5+sd*5,y*1.5,0.,3)-.45)*suave(.45,1,t);cima=suave(.80,.985,t);cum=cum*(1-cima)+cum[-1].mean()*cima;Z=H*(t+cum+.07*(rid-.35)*suave(.35,1,t)*(1-t)*3)-1.5
    V=np.stack([X,Y,Z],-1).reshape(-1,3);hu=np.clip((rid*.85+ro*.45-.05*1),0,1.2);me=geo('pico',V,rejilla(na,nt,True),mPico,attr=dict(hueco=hu.ravel(),alto=t.ravel(),escala=np.full(len(V),2.2/R0)));pon(me)
    N_=np.empty(len(V)*3,np.float32);me.vertices.foreach_get('normal',N_);nz=N_.reshape(-1,3)[:,2].reshape(nt,na);ny=N_.reshape(-1,3)[:,1].reshape(nt,na)
    ok=np.argwhere((nz>.30)&(t>.12)&(ny<.55));
    if len(ok):
        for j,i in ok[rng.integers(0,len(ok),arb)]:ARB.append((X[j,i],Y[j,i],Z[j,i],H*te*R(.7,1.5)))
def macizo(u,vt,y,wu,sd,n=3,**k):
    x=S.camera.location.x+(u-.5)*y/F_;H=S.camera.location.z+(HZ-vt)*ASP*y/F_;r=wu*y/F_;pico(x,y,r,H+1.5,sd,**k)
    for i in range(n):
        a=R(0,6.28);d=r*R(.75,1.35);k2={**k,'arb':k.get('arb',60)//2};pico(x+math.cos(a)*d*1.15,y+math.sin(a)*d*.7,r*R(.42,.66),(H+1.5)*R(.42,.8),sd+i*3.37+1,**k2)
if not MOVIL:
    LISTA=[(.035,.03,62,.075,1.3,3),(.145,.26,70,.050,2.9,3),(.945,.13,86,.060,5.2,3),(.835,.33,92,.040,6.6,2),
     (.25,.15,128,.050,8.1,3),(.345,.31,140,.040,9.4,2),(.755,.20,150,.048,10.3,3),(.46,.37,185,.045,12.8,2),(.69,.375,200,.030,14.9,2),(.555,.425,215,.03,15.5,2),
     (.405,.20,320,.050,16.1,2),(.52,.29,350,.04,17.7,2),(.865,.15,330,.055,18.2,2),(.15,.10,310,.065,19.6,2),(.715,.27,380,.035,20.4,2),(.31,.24,400,.05,21.9,1),(.985,.19,390,.05,22.3,1),
     (.47,.30,620,.06,23.1,1),(.60,.36,650,.05,24.2,1),(.78,.27,640,.06,25.6,1),(.22,.22,640,.07,26.3,1)]
else:
    LISTA=[(.02,.20,62,.16,1.3,3),(.27,.40,74,.10,2.9,3),(1.0,.28,90,.14,5.2,3),(.80,.43,98,.09,6.6,2),(.13,.12,150,.13,8.1,3),(.42,.33,160,.09,9.4,2),(.90,.20,170,.11,10.3,2),(.62,.44,200,.08,12.8,2),
     (.33,.20,320,.10,16.1,2),(.76,.27,350,.09,17.7,2),(.50,.34,420,.09,18.4,1),(.93,.12,360,.12,19.2,1),(.05,.10,420,.13,20.2,1),(.60,.31,650,.12,23.1,1),(.28,.27,650,.12,24.4,1)]
for i,(u,vt,y,wu,sd,n) in enumerate(LISTA):
    c=y<110;macizo(u,vt,y,wu,sd,n,na=520 if c else(320 if y<230 else 200),nt=440 if c else(280 if y<230 else 170),arb=260 if c else(150 if y<230 else 60),te=.022 if c else .02)
# pinos diminutos en las repisas
mAgu=mate('aguja',lambda m:pr(m,Base_Color=m.mix(m.ma('MULTIPLY',mr(m,rui(m,1.6,3),.35,.65),.6),m.rampa(alea(m),[(0,'#0b2720'),(.4,'#184636'),(.8,'#3a7050'),(1,'#6f9058')]),srgb('#5a8a50')),Roughness=.6,Specular_IOR_Level=.3))
mTron=mate('tronco',lambda m:pr(m,Base_Color=srgb('#2a1d18'),Roughness=.9))
def pinito(s):
    g=np.random.default_rng(s);L=[];iv0,if0=ico(2)
    for i in range(6):
        h=.3+.14*i;w=(.36-.045*i)*g.uniform(.8,1.2);c=np.array([g.uniform(-.16,.16),g.uniform(-.1,.1),h]);r=1+.55*(vn(iv0[:,0]*3+i,iv0[:,1]*3+s,iv0[:,2]*3)-.5);v=iv0*r[:,None]*[w,w,.085]+c;L.append((v,if0))
    v,f,u=une(L);return geo('pinito',v,f,mAgu)
PN=[pinito(i) for i in range(6)];tk=geo('tk',*tubo([(0,0,-.1),(.03,0,.5),(0,0,1.0)],[.035,.025,.01],5)[:2],mTron)
for i,(x,y,z,e) in enumerate(ARB):q=(R(-.12,.12),R(-.12,.12),R(0,6.28));pon(PN[i%6],(x,y,z),q,e);y<110 and pon(tk,(x,y,z),q,e)

# ---------- agua ----------
def _agua(m):
    p=pos(m);n1=rui(m,.55,4,(.45,1.6,1),.5);n2=rui(m,2.6,3,(.5,1.8,1));bu=bump(m,m.ma('MULTIPLY_ADD',n2,.25,n1),.16,.22)
    g=m.n('BsdfGlossy',i={0:(.88,.95,.96,1),'Roughness':.02,'Normal':bu}).outputs[0];d=pr(m,Base_Color=srgb('#0f3440'),Roughness=.3,Normal=bu);fr=m.n('Fresnel',i={0:1.40,'Normal':bu}).outputs[0]
    return m.n('MixShader',i={0:m.ma('MINIMUM',m.ma('MULTIPLY_ADD',fr,1.1,.12),1),1:d,2:g}).outputs[0]
pon(geo('agua',[(-900,.5,0),(900,.5,0),(900,1500,0),(-900,1500,0)],np.array([(0,1,2,3)]),mate('agua',_agua,.9)))

# ---------- mar de nubes: láminas con volumen pintado (luz arriba, sombra abajo) ----------
def nube(y,z0,z1,op,sx,esc_,cob=.5,tono='#f4ece0',som='#a9c4c6'):
    w=y*1.6;mt=bpy.data.materials.new('nube');mt.use_nodes=True;m=M(mt.node_tree);uu,vv=uvs(m);p=m.n('VectorMath',operation='ADD',i={0:pos(m),1:(sx*37.,sx*11.,0)}).outputs[0]
    def d(off):
        q=m.n('VectorMath',operation='ADD',i={0:p,1:off}).outputs[0];a=rui(m,esc_,8,(.42,1,1.),.35,q,.56);b=m.n('TexVoronoi',feature='SMOOTH_F1',i={0:m.n('Mapping',i={0:q,'Scale':(.6,1,1.1)}).outputs[0],'Scale':esc_*2.6,'Smoothness':.9,'Detail':3.,'Roughness':.55}).outputs['Distance'];return m.ma('MULTIPLY_ADD',b,-.34,m.ma('ADD',a,.12))
    k=.20/esc_;a0=d((0,0,0));a1=d((-k*.55,0,k));pf=m.ma('MULTIPLY',m.ma('POWER',vv,1.35),.50);den=m.ma('SUBTRACT',a0,m.ma('ADD',pf,.36-cob*.5+.0))
    al=m.ma('MULTIPLY',mr(m,den,-.03,.12),mr(m,vv,0.,.05));luzz=m.ma('MULTIPLY',mr(m,m.ma('SUBTRACT',a0,a1),-.09,.10),mr(m,vv,-.25,.45));dv=m.n('VectorMath',operation='NORMALIZE',i={0:m.n('VectorMath',operation='SUBTRACT',i={0:pos(m),1:tuple(S.camera.location)}).outputs[0]}).outputs[0]
    ps=m.ma('POWER',m.ma('MAXIMUM',m.n('VectorMath',operation='DOT_PRODUCT',i={0:dv,1:tuple(LUNA)}).outputs['Value'],0),60);c=m.mix(luzz,srgb(som),srgb(tono));c=m.mix(m.ma('MULTIPLY',ps,m.ma('MULTIPLY_ADD',luzz,.45,.2)),c,srgb('#ffb48c'))
    m.fin(m.n('MixShader',i={0:m.ma('MULTIPLY',al,op),1:m.n('BsdfTransparent').outputs[0],2:m.n('Emission',i={0:c,1:.92}).outputs[0]}).outputs[0]);mt.cycles.emission_sampling='NONE'
    o=pon(geo('nube',[(-w,y,z0),(w,y,z0),(w,y,z1),(-w,y,z1)],np.array([(0,1,2,3)]),mt,np.array([(0,0),(1,0),(1,1),(0,1)])));o.visible_shadow=o.visible_diffuse=False
Zv=lambda v,y:S.camera.location.z+(HZ-v)*ASP*y/F_
for y,v1,op,sx,cob in((47,.475,.75,1.,.42),(77,.415,.92,2.3,.5),(108,.375,.95,3.1,.52),(165,.335,.96,4.7,.55),(235,.33,.96,5.9,.55),(300,.31,.96,7.2,.55),(440,.29,.97,8.8,.55)):
    if MOVIL:v1=HZ-(.50-v1)*.92
    nube(y,-.3,Zv(v1,y),op,sx,2.1/(y*.17),cob)

# ---------- barca ----------
mCas=mate('casco',lambda m:pr(m,Base_Color=m.rampa(rui(m,3,7,(1,7,7),.6),[(.3,'#120b08'),(.55,'#3a2418'),(.72,'#6a472c')]),Roughness=.5,Normal=bump(m,rui(m,5,6,(1,9,9)),.5,.01)))
def _est(m):
    u,v=uvs(m);a=m.ma('MULTIPLY',m.ma('SINE',m.ma('MULTIPLY',u,150)),m.ma('SINE',m.ma('MULTIPLY',v,70)));c=m.mix(mr(m,a,-.5,.5),srgb('#4a3216'),srgb('#b08a4a'));return pr(m,Base_Color=m.mix(m.ma('MULTIPLY',rui(m,4,5),.6),c,srgb('#5a4020')),Roughness=.75,Normal=bump(m,a,.6,.01))
mEst=mate('estera',_est);mRop=mate('ropa',lambda m:pr(m,Base_Color=m.rampa(rui(m,6,4),[(.3,'#1b3540'),(.7,'#35596a')]),Roughness=.85));mPiel=mate('piel',lambda m:pr(m,Base_Color=srgb('#a8734e'),Roughness=.6));mPaja=mate('paja',lambda m:pr(m,Base_Color=m.rampa(rui(m,14,4,(1,1,.3)),[(.3,'#7a5a28'),(.7,'#d0a860')]),Roughness=.8));mNeg=mate('negro',lambda m:pr(m,Base_Color=srgb('#101418'),Roughness=.45))
mSeda=mate('seda',lambda m:m.n('Emission',i={0:m.rampa(m.n('LayerWeight',i={0:.4}).outputs['Facing'],[(.0,'#ffc56a'),(.4,'#ff7a28'),(.8,'#cc2f10'),(1,'#7c0d08')]),1:1.9}).outputs[0],.6);mOro=mate('oro',lambda m:pr(m,Base_Color=srgb('#c89038'),Metallic=1.,Roughness=.35))
def barca(P0,rz,e=1.):
    L={k:[] for k in('cas','est','rop','piel','paja','neg','seda','oro')};n=60;t=np.linspace(-1,1,n);x=t*2.6;an=.52*(1-np.abs(t)**2.6)**.8+.05;bo=.34+.62*np.abs(t)**3.2+.10*(t<0)*np.abs(t)**4;fo=-.12+.55*np.abs(t)**3.6;V=[]
    for esp in(0,1):
        sec=np.linspace(-1,1,17)
        for i in range(n):
            y=an[i]*(1-esp*.07)*np.sign(sec)*np.abs(sec)**.55;z=fo[i]+esp*.05+(bo[i]-fo[i])*np.abs(sec)**2.4;V.append(np.stack([np.full(17,x[i]),y,z],1))
    V=np.concatenate(V);L['cas'].append((V,[rejilla(17,n),rejilla(17,n)[:,::-1]+17*n]))
    for q in(-1,1):L['cas'].append(tubo(np.stack([x,q*an,bo],1),.032,8));L['cas'].append(tubo(np.stack([x,q*(an+.012),bo-.13],1),.014,6))
    for s in(-1.9,-1.45,1.35,1.8):L['cas'].append(caja(.16,.9*np.interp(s,x,an)*2,.035,s,0,float(np.interp(s,x,bo))-.07,.006))
    L['cas'].append(caja(3.2,.78,.03,0,0,.14))
    # toldo de estera
    a=np.linspace(0,math.pi,26);xs=np.linspace(-1.05,.75,20);A_,X_=np.meshgrid(a,xs);r=1+.02*np.sin(X_*9);L['est'].append((np.stack([X_,-.56*np.cos(A_)*r,.32+.78*np.sin(A_)**.8*r],-1).reshape(-1,3),rejilla(26,20),np.stack([A_.ravel()/3.14,X_.ravel()],1)))
    for xx in(-1.05,-.45,.15,.75):L['cas'].append(tubo(np.stack([np.full(26,xx),-.575*np.cos(a),.32+.80*np.sin(a)**.8],1),.02,6))
    # barquero
    bx=1.62;L['rop'].append(torno([[0,.18],[.20,.18],[.215,.3],[.18,.62],[.17,.85],[.19,1.05],[.165,1.2],[.07,1.29],[0,1.3]],20));L['rop'][-1]=(L['rop'][-1][0]*[1,.8,1]+[bx,0,.14],)+L['rop'][-1][1:]
    hd=torno([[0,-.13],[.06,-.11],[.095,-.03],[.095,.04],[.05,.11],[0,.12]],16);L['piel'].append((hd[0]+[bx+.02,0,1.52],)+hd[1:]);so=torno([[.36,0],[.34,.012],[.2,.10],[.07,.19],[0,.225],],28);L['paja'].append((so[0]+[bx+.02,0,1.545],)+so[1:]);so=torno([[0,.18],[.2,.08],[.36,-.004]],28);L['paja'].append((so[0]+[bx+.02,0,1.545],)+so[1:])
    pe0,pe1=np.array([bx+.55,-.5,-.6]),np.array([bx-.05,-.12,2.75]);L['cas'].append(tubo([pe0,pe1],.017,8))
    for q,zz in((-1,1.02),(1,1.42)):
        ho=np.array([bx+.02,q*.15,1.30]);ma=pe0+(pe1-pe0)*((zz+.6)/3.35);co_=(ho+ma)/2+np.array([.06,-.12*(1 if q>0 else .5),-.14]);L['rop'].append(tubo(curva([ho,co_,ho+(ma-ho)*.86],10),np.linspace(.07,.055,10),10));L['piel'].append(tubo([ho+(ma-ho)*.86,ma],[.028,.03],8))
    # farol de proa y cormoranes
    ml=np.array([-2.05,0,.55]);L['cas'].append(tubo(curva([ml,ml+[-.02,0,.7],ml+[-.12,0,1.12],ml+[-.34,0,1.16]],14),.016,7));g,me_,b=farol(.15);T_=Matrix.Translation(Vector(ml+[-.34,0,1.13]));L['seda'].append(mueve(g,T_));L['oro']+=[mueve(q,T_) for q in me_];L['rop']+=[mueve(q,T_) for q in b]
    for cx,s in((-1.72,-1),(-1.32,-1)):
        z=.62 if cx<-1.5 else .52;c=curva([(cx-.13*s,0,z+.02),(cx-.03*s,0,z+.12),(cx+.05*s,0,z+.26),(cx+.055*s,0,z+.38),(cx+.10*s,0,z+.46)],16);L['neg'].append(tubo(c,np.interp(np.linspace(0,1,16),[0,.15,.4,.6,.8,1],[.015,.055,.075,.035,.024,.028]),10));L['neg'].append(tubo([(cx+.10*s,0,z+.46),(cx+.21*s,0,z+.45)],[.016,.005],6))
    Mx=Matrix.Translation(P0)@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(e,4)
    for k,mt in(('cas',mCas),('est',mEst),('rop',mRop),('piel',mPiel),('paja',mPaja),('neg',mNeg),('seda',mSeda),('oro',mOro)):v,f,u=une(L[k]);o=pon(geo('barca',v,f,mt,u));o.matrix_world=Mx;o.modifiers.new('e','EDGE_SPLIT').split_angle=.9
    return Mx
UB,VB=(.745,.79) if not MOVIL else (.52,.79);yb=S.camera.location.z*F_/((VB-HZ)*ASP);Mx=barca(Vector(((UB-.5)*yb/F_,yb,.02)),.20 if not MOVIL else .3,1.0 if not MOVIL else 1.0);punto(Mx@Vector((-2.4,-.5,1.3)),18,'#ff9040',.15)

# ---------- peñasco y pino ----------
def _roca(m):
    nz=m.n('SeparateXYZ',i={0:m.n('NewGeometry').outputs['Normal']}).outputs[2];z=m.n('SeparateXYZ',i={0:pos(m)}).outputs[2];a=rui(m,1.6,9,(1,1,.4),.8);b=rui(m,7,7,(1,1,.5),.5);h=atr(m,'hueco');k=m.ma('MULTIPLY_ADD',h,.6,m.ma('MULTIPLY',a,.55))
    c=m.rampa(k,[(.30,'#030709'),(.46,'#0f1c22'),(.62,'#2a3d44'),(.80,'#5f726f'),(1.,'#a9ada0')]);mu=m.rampa(b,[(.3,'#0b1d14'),(.55,'#22422c'),(.72,'#59693a')]);c=m.mix(m.ma('MULTIPLY',mr(m,m.ma('MULTIPLY_ADD',b,.8,nz),.98,1.32),.8),c,mu);c=m.mix(mr(m,z,.35,.0),c,(.006,.012,.015,1))
    return pr(m,Base_Color=c,Roughness=.8,Specular_IOR_Level=.3,Normal=bump(m,m.ma('MULTIPLY_ADD',rui(m,26,6,(1,1,.6)),.22,m.ma('MULTIPLY_ADD',b,.45,a)),1.,.17))
mRoca=mate('roca',_roca);iv,if_=ico(7)
def penasco(c,e,sd,am=1.):
    p=iv*1.;lo=fbm(p[:,0]*1.1+sd,p[:,1]*1.1,p[:,2]*.8,3)-.5;ri=cresta(p[:,0]*1.6+sd*2+lo,p[:,1]*1.6,p[:,2]*.6+lo,5);ro=cresta(p[:,0]*3.6+sd,p[:,1]*3.6,p[:,2]*2.6,5);fi=fbm(p[:,0]*14,p[:,1]*14+sd,p[:,2]*9,3)-.5;es=np.abs(((p[:,2]*3.4+lo*3+sd)%1)-.5)*2;me_=cresta(p[:,0]*8+sd,p[:,1]*8,p[:,2]*5+lo*2,4)-.35;g2=np.abs(((p[:,2]*9+lo*7+ri*2)%1)-.5)*2;r=1+.8*lo+.80*(ri-.35)+.50*(ro-.35)+.16*me_+.07*fi+.13*(es-.5)+.05*(g2-.5);r=1+(r-1)*am;V=p*r[:,None]*np.array(e)+np.array(c);pon(geo('pena',V,if_,mRoca,attr=dict(hueco=np.clip(ri*.65+ro*.45+me_*.55,0,1.2))));return V
B_=a_mundo
def rel(u,v,y,dx=0,dy=0,dz=0):return tuple(B_(u,v,y)+Vector((dx,dy,dz)))
yP=13.
if not MOVIL:l_=punto(Vector(rel(.13,.42,yP-7)),150,'#d4e2dc',1.2);
if not MOVIL:
    PE=[((*rel(1.075,.80,yP)[:2],.35),(1.45,1.5,1.9),3.1),((*rel(.955,.9,yP-1.6)[:2],-.05),(.95,.8,.62),7.7),((*rel(.90,.93,yP-3.)[:2],-.1),(.5,.45,.33),9.2),((*rel(-.045,.82,yP-1)[:2],.0),(1.45,1.2,.95),3.1,.72),((*rel(.05,.95,yP-3.5)[:2],-.1),(.7,.6,.42),14.),((*rel(.115,.9,yP-1.4)[:2],-.12),(.45,.4,.28),15.5)]
    TR=[rel(1.07,.64,yP,0,-.6),rel(1.015,.585,yP,0,-.7),rel(.955,.50,yP,0,-.6),rel(.968,.40,yP,0,-.4),rel(1.0,.31,yP,0,-.3),rel(.975,.21,yP,0,-.3),rel(.925,.135,yP,0,-.4),rel(.90,.08,yP,0,-.4)]
    RA=[(.30,[(.93,.525),(.885,.545),(.845,.548),(.80,.53)],[(.60,.7),(.8,.85),(1.,.75)]),(.44,[(.93,.40),(.90,.415),(.87,.40)],[(.65,.7),(1.,.8)]),(.60,[(1.02,.30),(1.05,.27)],[(1.,.9)]),(.70,[(.94,.255),(.90,.27),(.85,.245)],[(.6,.75),(1.,.85)]),(.84,[(.98,.15),(1.02,.13)],[(1.,.9)]),(1.,[(.88,.06),(.84,.07)],[(.3,.9),(1.,.85)])]
else:
    PE=[((*rel(1.16,.80,yP)[:2],.5),(1.9,1.7,2.6),3.1),((*rel(.93,.9,yP-1.6)[:2],-.05),(.8,.7,.55),7.7),((*rel(-.06,.9,yP-1)[:2],-.1),(.95,.9,.7),12.4),((*rel(.10,.95,yP-3.2)[:2],-.1),(.5,.45,.3),14.)]
    TR=[rel(1.12,.66,yP,0,-.6),rel(1.02,.62,yP,0,-.7),rel(.93,.57,yP,0,-.6),rel(.945,.51,yP,0,-.4),rel(1.0,.45,yP,0,-.3),rel(.95,.385,yP,0,-.3),rel(.86,.34,yP,0,-.4),rel(.80,.30,yP,0,-.4)]
    RA=[(.30,[(.88,.605),(.80,.625),(.72,.63),(.64,.615)],[(.55,.7),(.8,.8),(1.,.7)]),(.44,[(.86,.51),(.80,.52),(.73,.505)],[(.65,.7),(1.,.75)]),(.62,[(1.02,.44)],[(1.,.8)]),(.70,[(.86,.41),(.78,.42),(.68,.40)],[(.6,.75),(1.,.8)]),(.84,[(.98,.35)],[(1.,.8)]),(1.,[(.74,.285),(.66,.29)],[(.2,.85),(1.,.8)])]
VP=[penasco(*q) for q in PE]
def _cor(m):
    u,v=uvs(m);vo=m.n('TexVoronoi',feature='DISTANCE_TO_EDGE',i={0:m.n('Mapping',i={0:m.n('VectorMath',operation='ADD',i={0:pos(m),1:m.n('VectorMath',operation='SCALE',i={0:m.n('TexNoise',i={0:pos(m),'Scale':7.,'Detail':4.}).outputs[1],'Scale':.16}).outputs[0]}).outputs[0],'Scale':(1,1,.5)}).outputs[0],'Scale':34.}).outputs['Distance'];n=rui(m,9,7);c=m.rampa(m.ma('MULTIPLY_ADD',vo,.8,m.ma('MULTIPLY',n,.85)),[(.24,'#0d0a08'),(.42,'#2a1d17'),(.60,'#46342a'),(.85,'#77655a')]);return pr(m,Base_Color=c,Roughness=.85,Normal=bump(m,m.ma('MULTIPLY_ADD',n,.3,m.ma('MULTIPLY',m.ma('MINIMUM',vo,.12),2)),1.,.10))
mCor=mate('corteza',_cor)
def tronco(P_,r0,r1,sd,seg=36,nud=1.):
    v,f,u=tubo(P_,np.linspace(r0,r1,len(P_)),seg,False);c=np.repeat(P_,seg,0);d=v-c;k=1+nud*(.55*(fbm(v[:,0]*2.2+sd,v[:,1]*2.2,v[:,2]*2.2,4)-.5)+.16*(cresta(v[:,0]*6,v[:,1]*6+sd,v[:,2]*3,3)-.4));return c+d*k[:,None],f,u
T_=curva(TR,150);L=[tronco(T_,.30,.075,1.)];AC=[]
def acicula(s,n=70,l=.17):
    g=np.random.default_rng(s);Q=[]
    for i in range(n):
        a=g.uniform(0,6.28);el=math.acos(g.uniform(.0,1.)) ;d=np.array([math.cos(a)*math.sin(el),math.sin(a)*math.sin(el),math.cos(el)*.9+.12]);le=l*g.uniform(.7,1.15);s_=np.cross(d,[.3,.2,1.]);s_/=np.linalg.norm(s_);b=np.array([0,0,.0]);Q.append((np.array([b-s_*.0022,b+s_*.0022,b+d*le*.6+s_*.0026-[0,0,.004],b+d*le*.6-s_*.0026-[0,0,.004],b+d*le-[0,0,.012]]),[np.array([(0,1,2,3)]),np.array([(3,2,4)])]))
    v,f,u=une(Q);return geo('acicula',v,f,mAgu)
AI=[acicula(i) for i in range(6)]
def almohadilla(c,w):
    c=np.asarray(c);n=int(430*w*w)+60
    for i in range(n):
        a=R(0,6.28);r=math.sqrt(R())*w*(.82+.3*vn(math.cos(a)*2+c[0]*3,math.sin(a)*2+c[2]*3));p=c+np.array([math.cos(a)*r*1.15,math.sin(a)*r*.8,.20*w*(1-(r/w)**2)+R(-.05,.05)]);pon(AI[i%6],p,(R(-.35,.35),R(-.35,.35),R(0,6.28)),R(.8,1.25))
    for i in range(11):a=i*.571+R(-.2,.2);q=c+np.array([math.cos(a)*w*.9,math.sin(a)*w*.65,-.02]);L.append(tronco(curva([c+np.array([0,0,-.12*w]),(c+q)/2+[0,0,-.03],q],9),.022,.006,i,8,.4))
for t,pt,al in RA:
    b=np.array([np.interp(t,np.linspace(0,1,150),T_[:,k]) for k in range(3)]);dy=R(-.35,.35);P_=curva([b]+[np.array(rel(u,v,yP,0,-.4+dy*(i+1)/len(pt))) for i,(u,v) in enumerate(pt)],50);L.append(tronco(P_,.125*(1.1-t*.55),.03,t*9,18))
    for q,w in al:c=np.array([np.interp(q,np.linspace(0,1,50),P_[:,k]) for k in range(3)]);almohadilla(c+[0,0,.10],w*.62);almohadilla(c+[R(-.4,.4)*w,R(-.35,.35),.24+R(0,.1)],w*.42)
v,f,u=une(L);pon(geo('pino',v,f,mCor,u))
# hierbas y juncos en los peñascos
exec(open(_d+'/a1.py').read().split('# maleza baja')[0].split('def hoja(')[1].join(['def hoja(','']).split('def mata(')[0])
mHie=mate('hierba',lambda m:pr(m,Base_Color=m.rampa(m.ma('MULTIPLY_ADD',atr(m,'tono'),.6,m.ma('MULTIPLY',alea(m),.4)),[(0,'#0f2a1c'),(.5,'#3a6a3a'),(1,'#a09a58')]),Roughness=.6))
def mato(seed,n=30,h=.42):
    g=np.random.default_rng(seed);Q=[];T=[]
    for i in range(n):a=g.uniform(0,6.28);b=np.array([g.normal(0,.05),g.normal(0,.05),0]);v=hoja(b,(math.cos(a)*.45,math.sin(a)*.45,1.),h*g.uniform(.5,1.2),.007,g,5,g.uniform(.2,.9));Q.append(v);T+=[g.uniform(0,1)]*len(v[0])
    v,f,u=une(Q);return geo('mato',v,f,mHie,u,attr=dict(tono=T))
MA=[mato(i) for i in range(6)]
for V in VP:
    k=np.argwhere((V[:,2]>.12)&(V[:,1]<np.median(V[:,1])+.4)).ravel()
    for j in rng.choice(k,min(60,len(k))):
        if fbm(V[j,0]*2,V[j,1]*2,V[j,2]*2,3)>.5:pon(MA[int(rng.integers(6))],V[j]-[0,0,.03],(R(-.3,.3),R(-.3,.3),R(0,6.28)),R(.5,1.1))
# ---------- aves ----------
for u,v,e in((.665,.215,1.),(.682,.200,.9),(.700,.206,.85),(.722,.188,.8),(.742,.196,.72)) if not MOVIL else ((.30,.24,.9),(.36,.225,.8),(.42,.232,.75),(.49,.215,.7)):
    y=70;c=np.array(B_(u,v,y));fl=R(-.25,.45);Q=[]
    for q in(-1,1):
        xs=np.linspace(0,1,9);z=np.where(xs<.45,xs*fl*1.4,.45*fl*1.4+(xs-.45)*(-fl*.9));an=.17*(1-xs**2)+.02;Q.append((np.concatenate([np.stack([q*xs*1.0,-an,z],1),np.stack([q*xs*1.0,an*.6+xs*.15,z],1)]),np.array([(i,i+1,i+10,i+9) for i in range(8)])))
    Q.append(tubo([(0,-.62,.05),(0,-.3,.02),(0,0,0),(0,.4,-.02),(0,.7,-.02)],[.02,.035,.09,.05,.01],7)[:2]);v_,f,u_=une(Q);pon(geo('ave',v_,f,mNeg),c,(R(-.1,.1),R(-.2,.2),R(-.9,-.5)),e*1.15)

# ---------- cielo y luz ----------
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;m=M(w.node_tree);v=m.n('TexCoord').outputs['Generated'];z=m.n('SeparateXYZ',i={0:v}).outputs[2]
c=m.rampa(z,[(0,'#f8e4cc'),(.09,'#f2e2cc'),(.22,'#bcd6d2'),(.40,'#6aa3b2'),(.8,'#2a5f78')]);n=rui(m,2.4,8,(1.,1.,7.5),.4,v);c=m.mix(m.ma('MULTIPLY',mr(m,n,.46,.72),.55),c,srgb('#fbeedd'));n2=rui(m,3.1,7,(1.,1.,10),.4,m.n('VectorMath',operation='ADD',i={0:v,1:(3,1,2)}).outputs[0]);c=m.mix(m.ma('MULTIPLY',mr(m,n2,.5,.75),.30),c,srgb('#7d9fa8'))
ang=m.ma('ARCCOSINE',m.ma('MINIMUM',m.n('VectorMath',operation='DOT_PRODUCT',i={0:v,1:tuple(LUNA)}).outputs['Value'],1));c=m.mix(m.ma('MULTIPLY',m.ma('EXPONENT',m.ma('MULTIPLY',ang,-9)),.75),c,srgb('#ffb592'))
dv=m.ma('DIVIDE',m.ma('SUBTRACT',z,LUNA.z),RS);sc=m.rampa(mr(m,dv,-1,1),[(0,'#ff7a4a'),(.45,'#e8351f'),(1,'#c81a18')]);sc=m.mix(m.ma('MULTIPLY',mr(m,n,.42,.75),.28),sc,srgb('#ffc0a0'));disc=m.ma('MULTIPLY',m.n('MapRange',i={0:ang,1:RS,2:RS*.985}).outputs[0],mr(m,dv,-1.05,.1,.55,1.));c=m.mix(disc,c,sc)
at=m.n('MapRange',i={0:m.n('SeparateXYZ',i={0:v}).outputs[1],1:-.7,2:.3,3:.55,4:1.}).outputs[0];m.fin(m.n('Background',i={0:c,1:m.ma('MULTIPLY',at,1.0)}).outputs[0],'World')
sol(LUZ,'#ffeccf',4.2,.03);sol(Vector((.7,-.7,.45)),'#9cc4d8',.8,.5);sol(LUNA,'#ff9a70',1.8,.03).visible_glossy=False
print('objetos',len(S.objects));render(5)
