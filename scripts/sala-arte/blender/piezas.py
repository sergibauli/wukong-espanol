random.seed(4)
def greca(x0,x1,y,d,s,mt,k,r=.011):
    # greca continua en relieve
    n=int((x1-x0)/s);s=(x1-x0)/n
    for i in range(n):
        q=[(0,1),(0,0),(.8,0),(.8,.72),(.3,.72),(.3,.36),(.55,.36)];tubo([P(x0+(i+.08+a*.95)*s,y+b*s*.72,d) for a,b in q],r,mt,k,tipo='POLY')
def nudo(x,y,d,s,mt,k):
    # nudo panchang: rejilla de lazos entrelazados
    p=[];n=4
    def L(pts):cordon([P(x+a*s,y+b*s,d-.05*math.cos(i*1.9)) for i,(a,b) in enumerate(pts)],.022,mt,k,.09)
    r2=math.sqrt(.5)
    def gi(u,v):return((u-v)*r2,(u+v)*r2)
    for sgn in(0,1):
        q=[]
        for i in range(n):
            t=-.75+1.5*i/(n-1);lado=1 if i%2==0 else -1
            for j in range(13):
                u=lado*(-1+2*j/12);q.append((u,t))
            if i<n-1:
                t2=-.75+1.5*(i+1)/(n-1)
                for j in range(1,8):
                    a=math.pi*j/8;q.append((lado*(1+.34*math.sin(a)),t+(t2-t)*(1-math.cos(a))/2))
        pts=[]
        for i,(a,b) in enumerate(q):
            u,v=(a,b) if sgn==0 else (b,a);X,Y=gi(u,v);z=.035*(1 if sgn else -1)*math.sin((a+.75)*math.pi/.5*1.0+b*6);pts.append(P(x+X*s,y+Y*s,d+z))
        cordon(pts,.026,mt,k,.09)
    for a in(0,90,180,270):
        c,s_=math.cos(math.radians(a)),math.sin(math.radians(a))
        if a in(0,180):
            pts=[P(x+c*s*1.36+c*s*.42*math.sin(t)*1.0,y+s*.30*math.sin(2*t)*.9,d) for t in[math.pi*i/20 for i in range(21)]];cordon(pts,.024,mt,k,.09)
def borla(x,y,d,l,mt,k,w=9):
    torno([(0,.10),(.055,.09),(.085,.03),(.075,-.03),(.09,-.06),(.0,-.07)],oroL,k,P(x,y,d),'Z',32)
    for i in range(150):
        a=i*2.39996;r=math.sqrt(i/150);dx,dy=math.cos(a)*r,math.sin(a)*r;j=random.uniform(.94,1.03);tubo([P(x+dx*5,y+6,d+dy*.05),P(x+dx*w*.95,y+l*.35,d+dy*.09),P(x+dx*w*1.05+random.uniform(-1,1),y+l*j,d+dy*.1)],.0075,mt,k,tipo='NURBS',res=4)
def esquina(x,y,sx,sy,s,d,mt,k):
    # cantonera ruyi calada
    for (a0,a1,cx,cy,r) in((0,1,.0,.0,1),):
        tubo([P(x+sx*u*s,y+sy*v*s,d) for u,v in[(0,1.7),(0,.25),(.25,0),(1.7,0)]],.02,mt,k,tipo='POLY')
        for f in(0,1):
            q=[]
            for i in range(26):
                t=i/25;an=-math.pi*.5+t*math.pi*2.1;rr=.42*(1-t*.72);u,v=.62+.0+rr*math.cos(an),.42+rr*math.sin(an);q.append((u,v) if f==0 else (v,u))
            tubo([P(x+sx*u*s,y+sy*v*s,d) for u,v in q],.015,mt,k,tipo='POLY')
def marco(x0,y0,x1,y1,d,k,r=.02,mt=None):tubo([P(x0,y0,d),P(x1,y0,d),P(x1,y1,d),P(x0,y1,d)],r,mt or oro,k,ciclo=True,tipo='POLY')
# --- viga ---
caja(-260,-40,1700,76,-.8,.16,laca,'viga',.05);caja(-260,70,1700,82,-.95,.2,lacaN,'viga',.03);greca(-20,1460,55,-.83,17,oro,'viga');tubo([P(-60,49.5,-.83),P(1500,49.5,-.83)],.013,oro,'viga',tipo='POLY');tubo([P(-60,82,-.95),P(1500,82,-.95)],.018,oroL,'viga',tipo='POLY')
losa(1246,8,1372,45,-1.0,.16,9,laton,'btnE',.035)
# --- mesa ---
ZM=(CY-790)/100
def _mesa(m):
    q=m.n('Mapping',i={0:m.n('NewGeometry').outputs['Position'],'Scale':(.22,1.6,1)}).outputs[0];v=m.n('TexNoise',i={0:q,'Scale':2.3,'Detail':9,'Distortion':1.3}).outputs[0]
    b=pr(m,Base_Color=m.rampa(v,[(.32,'#1a0606'),(.5,'#451410'),(.66,'#240908')]),Roughness=.4,Specular_IOR_Level=.2,Normal=bump(m,v,.04))
    g=m.n('BsdfAnisotropic',i={'Color':srgb('#d8a67c'),'Roughness':.07,'Normal':bump(m,v,.012)}).outputs[0]
    return m.n('MixShader',i={0:.36,1:b,2:g}).outputs[0]
mesaM=mate('mesa',_mesa)
v=[(-16,-7,ZM),(16,-7,ZM),(16,8,ZM),(-16,8,ZM),(-16,-7,ZM-.6),(16,-7,ZM-.6),(16,8,ZM-.6),(-16,8,ZM-.6)];o=malla('mesa',v,[(0,1,2,3),(4,5,1,0),(2,6,7,3)],mesaM,'mesa',suave=False);bis(o,.07)
def en(py):return D0*(ZM*-100/(py-CY)-1)   # profundidad de la mesa que cae en py
# --- gong ---
GX,GY=138,205
for s in(-1,1):cordon([P(GX+s*44,78,.0),P(GX+s*47,112,.1)],.03,hiloR,'gong')
g=P(GX,GY,.0)
torno([(a_*1.28,b_*1.28) for a_,b_ in[(0,-.20),(.12,-.195),(.2,-.16),(.235,-.10),(.26,-.085),(.5,-.085),(.56,-.10),(.6,-.085),(.70,-.06),(.76,0),(.78,.08),(.74,.16),(0,.16)]],bronce,'gong',g,'Y',160)
for r in(.723,.384):tubo([g+Vector((r*math.cos(a),-.134,r*math.sin(a))) for a in[2*math.pi*i/90 for i in range(90)]],.012,oroL,'gong',ciclo=True)
tubo([g+Vector((1.10*math.cos(a),.02,1.10*math.sin(a))) for a in[2*math.pi*i/120 for i in range(120)]],.068,lacaN,'gong',ciclo=True)
for i in range(16):
    a=2*math.pi*i/16;torno([(0,-.03),(.023,-.028),(.031,0)],oroL,'gong',g+Vector((.845*math.cos(a),-.096,.845*math.sin(a))),'Y',16)
# --- panel de mandos, colgado del gong ---
for s in(-1,1):cordon([P(GX+s*70,284,.05),P(GX+s*70,332,.05)],.026,hiloR,'panel');
losa(46,326,258,502,0,.2,10,lacaT,'panel',.05);marco(54,334,250,494,-.012,'panel',.014,oroL)
for x,y,a,b in((54,334,1,1),(250,334,-1,1),(54,494,1,-1),(250,494,-1,-1)):esquina(x,y,a,b,11,-.015,oroL,'panel')
for x in(66,157):losa(x,383,x+81,429,-.1,.14,9,laca,'panel',.035);tubo([P(x+7,389,-.105),P(x+74,389,-.105),P(x+74,423,-.105),P(x+7,423,-.105)],.007,oro,'panel',ciclo=True,tipo='POLY')
losa(66,437,238,483,-.1,.14,9,laton,'panel',.04)
# --- tablero ---
for x in(985,1345):cordon([P(x,78,.1),P(x,112,.1)],.032,hiloR,'tablero')
losa(950,106,1380,258,0,.24,9,lacaN,'tablero',.05);losa(964,120,1366,244,-.03,.1,4,laca,'tablero',.02);marco(961,117,1369,247,-.03,'tablero',.026,oro)
for x,y,a,b in((966,122,1,1),(1364,122,-1,1),(966,242,1,-1),(1364,242,-1,-1)):esquina(x,y,a,b,17,-.045,oroL,'tablero')
# --- cordones de las tablillas, continuos ---
JY=[286,380,474];JH=78
for x in(985,1345):
    cordon([P(x,254,.14),P(x,552,.14),P(x+(6 if x<1100 else -6),568,.12)]+[P(1165+(x-1165)*(1-t)**1.0,568+22*math.sin(t*math.pi/2),.1) for t in[i/14 for i in range(1,15)]],.03,hiloR,'cordon')
    for y in(272,372,466):torno([(0,.075),(.05,.065),(.078,.02),(.078,-.02),(.05,-.065),(0,-.075)],oroL,'cordon',P(x,y,.1),'Z',32)
nudo(1165,622,.0,22,hiloR,'cordon');cordon([P(1165,588,.05),P(1165,596,.05)],.03,hiloR,'cordon');borla(1165,660,.0,34,hiloR,'cordon',8)
# --- jade ---
for i,y in enumerate(JY):
    for k,mt in((f'jade{i}',jade),(f'jadeS{i}',jadeS)):
        d=-.0 if k[4]!='S' else -.0
        o=losa(950,y,1380,y+JH,d,.34,13,mt,k,.085,10);a=[P(958,y+8,d),P(1372,y+8,d),P(1372,y+JH-8,d),P(958,y+JH-8,d)]
        c=P(989,y+JH/2,d-.0)
        torno([(.0,-.015),(.205,-.015),(.215,-.045),(.24,-.05),(.262,-.03),(.265,.03)],oroL,k,c,'Y',96)
        torno([(0,-.017),(.206,-.017)],cinabrio if k[4]=='S' else lacaN,k,c,'Y',64);A.get('mudo') or texto('ABC'[i],989,y+JH/2+10.3,d-.045,31,'source-serif-4.ttf',oroB,k,.015,.006)
        # nubes talladas en oro al canto derecho y filo
        tubo([P(1018,y+9,d-.004),P(1371,y+9,d-.004),P(1371,y+JH-9,d-.004),P(1018,y+JH-9,d-.004)],.0065,oro,k,tipo='POLY')
        if k[4]!='S':
            for cx,cy,r_,g0,se in((1331,y+34,10.5,1.57,1),(1316,y+44,8.5,1.1,1),(1346,y+44,8.5,2.0,-1)):
                tubo([P(cx+r_*(1-t/26*.86)*math.cos(g0+se*t*.36),cy+r_*(1-t/26*.86)*math.sin(g0+se*t*.36),d-.004) for t in range(27)],.0095,oroL,k,tipo='POLY')
            tubo([P(1304+t*2.15,y+54+1.9*math.sin(t*.55),d-.004) for t in range(26)],.009,oroL,k,tipo='POLY')
        for sx,sy,X,Y in((-1,1,1368,y+12),(-1,-1,1368,y+JH-12)):esquina(X,Y,sx,sy,9,d-.004,oro,k)
# --- rollo ---
X0,X1,Y0,Y1=262,838,126,706;nx,ny=72,72;v=[];uv=[];f=[]
for j in range(ny+1):
    for i in range(nx+1):
        u,t=i/nx,j/ny;x=X0+(X1-X0)*u;y=Y0+(Y1-Y0)*t;e=abs(u*2-1)**9
        d=.13*math.sin(u*7.1+t*1.6)*math.sin(t*math.pi)-.10*e*math.sin(t*math.pi)**.5+.02*math.sin(t*9+u*2)*math.sin(t*math.pi);v.append(P(x+(1.8*math.sin(t*7) if i in(0,nx) else 0),y,d));uv.append((u,1-t))
for j in range(ny):
    for i in range(nx):a=j*(nx+1)+i;f.append((a,a+nx+1,a+nx+2,a+1))
malla('seda',v,f,seda,'seda',uv=uv)
def rodillo(y,r,k):
    r/=100;c=P(550,y,.0);l=(X1-X0)/200;torno([(0,-l-.02),(r,-l-.02),(r,l+.02),(0,l+.02)],mount,k,c,'X',48)
    for s in(-1,1):
        o=[(r*1.0,0),(r*1.18,.01),(r*1.18,.06),(r*1.02,.07),(r*1.02,.12),(r*1.14,.13),(r*1.14,.16),(r*.7,.17)];torno([(a,s*(l+.0+b)) for a,b in o],oroL,k,c,'X',48)
        o=[(r*.66,.16),(r*.72,.16+r*.2),(r*1.05,.16+r*.6),(r*1.12,.16+r*.95),(r*.95,.16+r*1.35),(r*.55,.16+r*1.6),(r*.4,.16+r*1.75),(r*.42,.16+r*1.95),(r*.2,.16+r*2.1),(0,.16+r*2.12)];torno([(a,s*(l+b)) for a,b in o],marfil,k,c,'X',48)
mount=mate('mount',lambda m:pr(m,Base_Color=m.rampa(m.n('TexNoise',i={0:m.n('NewGeometry').outputs['Position'],'Scale':9,'Detail':5}).outputs[0],[(.2,'#b07a24'),(.8,'#d9a03e')]),Metallic=.25,Roughness=.45,Sheen_Weight=.3,Normal=bump(m,ruidoN(m,50,2,(1,1,1)),.1)))
rodillo(126,8.5,'rodA');rodillo(706,17,'rodB')
cordon([P(300,118,.05),P(420,96,.1),P(500,82,.1)],.022,hiloR,'rodA');cordon([P(800,118,.05),P(680,96,.1),P(600,82,.1)],.022,hiloR,'rodA')
# --- botones de laca sobre la mesa ---
def taco(x0,x1,y0,y1,mt,k):
    d=en(y1);losa(x0,y0,x1,y1,d,.42,10,mt,k,.06,6);marco(x0+7,y0+7,x1-7,y1-7,d-.005,k,.012,oroL)
taco(950,1094,704,762,lacaN,'btnA');taco(1110,1380,704,762,cinabrio,'btnS')
# --- atril ---
at=[]
_a,_b=P(720,802,-3.7),P(720,892,-3.9);NA=Vector((0,(_b-_a).z,-(_b-_a).y)).normalized()
if NA.y>0:NA=-NA
def Pi(x,py,alz=0):
    # plano inclinado del atril: py 802..892
    t=(py-802)/90;d=-3.7-.2*t;p=P(x,py,d);n=NA;return p+n*alz
def losaI(x0,y0,x1,y1,e,mt,k,r):
    a,b,c,dd=Pi(x0,y0),Pi(x1,y0),Pi(x1,y1),Pi(x0,y1);n=-NA*e;v=[a,b,c,dd,a+n,b+n,c+n,dd+n];return bis(malla('i',v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mt,k,suave=False),r)
losaI(66,798,1374,894,.55,lacaT,'atril',.06);tubo([Pi(76,805,.01),Pi(1364,805,.01),Pi(1364,887,.01),Pi(76,887,.01)],.016,oroL,'atril',ciclo=True,tipo='POLY')
gr=[6,6,6,7];HU=[];x=196
for gi_,g_ in enumerate(gr):
    for i in range(g_):HU.append((x+i*44.5,860))
    x+=g_*44.5+23
import json;json.dump(HU,open('huecos.json','w'))
def disco(c,r,mt,k,perf,n=40):
    # torno sobre el plano inclinado
    nn=NA;ux=Vector((1,0,0));uy=nn.cross(ux);v=[];f=[];m_=len(perf)
    for i in range(n):
        a=2*math.pi*i/n
        for r_,h in perf:v.append(c+(ux*math.cos(a)+uy*math.sin(a))*r*r_+nn*h)
    for i in range(n):
        for j in range(m_-1):f.append((i*m_+j,((i+1)%n)*m_+j,((i+1)%n)*m_+j+1,i*m_+j+1))
    return malla('d',v,f,mt,k)
negro=mate('negro',lambda m:pr(m,Base_Color=srgb('#070203'),Roughness=.6))
for i,(x,y) in enumerate(HU):
    c=Pi(x,y);k_=esc(c.y)*100;disco(c,.165*k_,negro,'atril',[(0,.014),(.97,.014)]);disco(c,.165*k_,oro,'atril',[(.93,.01),(.97,.034),(1.06,.034),(1.1,.0)])
    if i<3:disco(c,.155*k_,marfil,'fichas',[(0,.075),(.5,.073),(.86,.058),(.97,.03),(1,0)])
def _mono(m):
    im=m.n('TexImage');im.image=bpy.data.images.load(os.path.abspath('mono.png'));e=m.n('Emission',i={0:im.outputs[0],1:.86}).outputs[0];d=m.n('BsdfDiffuse',i={0:im.outputs[0]}).outputs[0]
    return m.n('MixShader',i={0:im.outputs[1],1:m.n('BsdfTransparent').outputs[0],2:m.n('MixShader',i={0:.12,1:e,2:d}).outputs[0]}).outputs[0]
MH=272;MW=MH*438/688;MX,MY=148,781;d=en(MY);a=P(MX-MW/2,MY,d);b=P(MX+MW/2,MY-MH,d)
malla('mono',[(a.x,d,a.z),(b.x,d,a.z),(b.x,d,b.z),(a.x,d,b.z)],[(0,1,2,3)],mate('mono',_mono),'mono',uv=[(0,0),(1,0),(1,1),(0,1)],suave=False)
exec(open('dragon.py').read()) if os.path.exists('dragon.py') else None
