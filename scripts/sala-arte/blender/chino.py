# Arquitectura china: tejados cóncavos con tejas en relieve, dougong, columnas, celosías, balaustradas y faroles.
def tejado(W_,D_,RL,H,vm=1.,alza=.8,paso=.3,pol=.42,nu=48,nv=16,seg=6):
    """faldón a cuatro aguas; vm<1 = faldón de falda (el de abajo en los dobles). Devuelve piezas: base, tejas, puntas, bordes, caballetes"""
    ex=lambda v:W_/2+(RL/2-W_/2)*v;ez=lambda v:D_/2*(1-v)
    yy=lambda v,t:H*(pol*v+(1-pol)*v*v)+alza*np.abs(t)**4.5*(1-v)**2.4
    def P(l,t,v):
        t=np.asarray(t,float);v=np.asarray(v,float);t,v=np.broadcast_arrays(t,v);s=1+.045*np.abs(t)**5*(1-v);x=ex(v)*s;y=ez(v)*s;z=yy(v,t)
        return np.stack([(t*x,-y,z),(-t*x,y,z),(x,t*y,z),(-x,-t*y,z)][l],-1)
    base=[];tj=[];pu=[];bo=[];ca=[]
    for l in range(4):
        tt,vv=np.meshgrid(np.linspace(-1,1,nu+1),np.linspace(0,vm,nv+1));base.append((P(l,tt,vv).reshape(-1,3),rejilla(nu+1,nv+1),np.stack([tt.ravel()*(W_ if l<2 else D_)/2,vv.ravel()*8],1)))
        e0=W_/2 if l<2 else D_/2;n=int(round(e0*2/paso))
        for i in range(n+1):
            x=-e0+i*2*e0/n;vf=vm
            if l<2:
                if abs(x)>ex(vm):vf=(W_/2-abs(x))/(W_/2-RL/2+1e-9)
            else:vf=min(vm,1-abs(x)/(D_/2+1e-9))
            if vf<.04:continue
            v=np.linspace(0,vf,12);e=ex(v) if l<2 else ez(v);q=P(l,np.clip(x/np.maximum(e,1e-4),-1,1),v);q[:,2]+=paso*.06
            r=paso*.27*(1+.0*v);tj.append(tubo(q,r,seg,False));c=q[0];nrm=[(0,-1,0),(0,1,0),(1,0,0),(-1,0,0)][l];pu.append(tubo([c+np.array(nrm)*.0,c+np.array(nrm)*paso*.22],paso*.31,10))
            # teja de goteo entre canales
            if i<n:
                x2=x+e0/n
                if abs(x2)<e0*.99:g=P(l,x2/e0,0.);pu.append(tubo([g+np.array([0,0,.0]),g+np.array(nrm)*paso*.1+np.array([0,0,-paso*.5])],[paso*.3,paso*.08],6))
        q=P(l,np.linspace(-1,1,41),0.);q[:,2]-=paso*.42;bo.append(tubo(q,paso*.3,6))
    k=paso/.3
    for sx in(1,-1):
        for l in(0,1):
            v=np.linspace(0,vm,14);q=P(l,sx if l==0 else -sx,v);q[:,2]+=.13*k;ca.append(tubo(q,.13*k,8));q2=q.copy();q2[:,2]+=.15*k;ca.append(tubo(q2,.075*k,6))
            d=q[0]-q[1];d/=np.linalg.norm(d)+1e-9;c=curva([q[0],q[0]+d*.22*k+[0,0,.12*k],q[0]+d*.34*k+[0,0,.42*k],q[0]+d*.2*k+[0,0,.62*k]],8);ca.append(tubo(c,np.linspace(.13,.03,8)*k,7))
            if vm==1 or True:
                for j in range(1,7):
                    f=j/16*min(1,vm/.6)*1.4;c=np.array([np.interp(f,v/vm,q[:,a]) for a in range(3)]);t=.1*k*(1.25 if j==6 else 1);ca.append((np.array([(0,0,0)])*0+torno([[0,.0],[t*.8,.02],[t*.9,t*.9],[t*.5,t*1.4],[t*.62,t*1.9],[t*.35,t*2.5],[0,t*2.7]],8)[0]+c+[0,0,.12*k],)+torno([[0,0]]*7,8)[1:])
    if vm==1:
        z=H;ca.append(caja(RL+.1,.24*k,.34*k,0,0,z-.05,.03));ca.append(caja(RL+.2,.34*k,.09*k,0,0,z+.28*k,.03));ca.append(tubo([(-RL/2-.05,0,z+.42*k),(RL/2+.05,0,z+.42*k)],.09*k,8))
        for s in(1,-1):
            x=s*(RL/2);c=curva([(x-s*.1*k,0,z+.1*k),(x+s*.12*k,0,z+.55*k),(x-s*.02*k,0,z+1.0*k),(x-s*.38*k,0,z+1.02*k),(x-s*.42*k,0,z+.76*k),(x-s*.24*k,0,z+.72*k)],16);ca.append(tubo(c,np.linspace(.22,.07,16)*k,8))
            for a in range(4):ca.append(tubo([(x+s*.05*k,0,z+(.35+a*.2)*k),(x+s*(.34-a*.03)*k,0,z+(.5+a*.22)*k)],[.09*k,.01],5))
    return dict(base=base,tejas=tj,puntas=pu,bordes=bo,cab=ca)
def dougong(w,d,z,paso=.7,n=3,e=1.):
    """ménsulas en capas que vuelan hacia fuera"""
    L=[]
    for x0,y0,lx,ly,q in((-w/2,-d/2,1,0,(0,-1)),(-w/2,d/2,1,0,(0,1)),(-w/2,-d/2,0,1,(-1,0)),(w/2,-d/2,0,1,(1,0))):
        largo=w if lx else d;m=max(2,int(round(largo/paso)))
        for i in range(m+1):
            cx=x0+lx*i*largo/m;cy=y0+ly*i*largo/m;L.append(caja(.2*e,.2*e,.12*e,cx,cy,z,.015))
            for k in range(n):
                s=(.1+k*.17)*e;zz=z+(.13+k*.17)*e;px=cx+q[0]*s;py=cy+q[1]*s;a=(.34+k*.09)*e;L.append(caja(a if lx else .1*e,.1*e if lx else a,.09*e,px,py,zz,.012));L.append(caja(.1*e if lx else (s*2+.2*e),(s*2+.2*e) if lx else .1*e,.09*e,cx,cy,zz-.0,.012))
                for t in(-1,1):L.append(caja(.12*e,.12*e,.08*e,px+(t*(a/2-.05*e) if lx else 0),py+(0 if lx else t*(a/2-.05*e)),zz+.09*e,.012))
    return L
def farol(r=.3,h=None):
    """globo de seda con costillas, tapas y borla: (globo, metal, borla) con origen arriba, en el gancho"""
    h=h or r*.84;a=np.linspace(-1.16,1.16,22);per=np.stack([r*np.cos(a)**.62,h*np.sin(a)/np.sin(1.16)],1);v,f,uv=torno(per,48);an=np.arctan2(v[:,1],v[:,0]);k=1-.045*np.abs(np.cos(an*8))**.6;v[:,0]*=k;v[:,1]*=k;z=-h-.25*r;v[:,2]+=z
    met=[torno([[0,h],[r*.42,h],[r*.44,h+.04*r],[r*.44,h+.13*r],[r*.3,h+.17*r],[r*.05,h+.2*r],[0,h+.2*r]],24),torno([[0,-h-.2*r],[r*.28,-h-.18*r],[r*.42,-h-.1*r],[r*.42,-h],[0,-h]],24),tubo([(0,0,h+.15*r),(0,0,h+.3*r)],.02*r+.004,6)]
    met=[(q[0]+[0,0,z],)+tuple(q[1:]) for q in met];bo=[tubo([(0,0,z-h-.15*r),(0,0,z-h-.42*r)],.025*r,5),torno([[0,z-h-.38*r],[.11*r,z-h-.44*r],[.1*r,z-h-.55*r],[.075*r,z-h-.58*r],[.13*r,z-h-1.15*r],[0,z-h-1.17*r]],14)]
    return (v,f,uv),met,bo
