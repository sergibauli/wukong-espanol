# Piezas comunes de los fondos A1, B1 y B2 (Blender como módulo de Python: pip install bpy pillow numpy).
# Se carga con exec() desde a1.py, b1.py y b2.py. Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
import bpy,math,sys,time,random,os
import numpy as np
from mathutils import Vector,Matrix,Euler
AQUI=os.path.dirname(os.path.abspath(sys.argv[0]))
A=dict(a.split('=') for a in sys.argv[1:] if '=' in a);W=int(A.get('w',800));N=int(A.get('n',32));MOVIL=A.get('f','pc')=='movil';CAPA=A.get('capa','todo');OUT=os.path.abspath(A.get('o','prueba'))
exec(open(os.path.join(AQUI,'nodos.py')).read().split('def niebla')[0])
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
rng=np.random.default_rng(int(A.get('semilla',7)))
def R(a=0.,b=1.):return float(rng.uniform(a,b))

# ---------- ruido ----------
def _h(i,j,k):
    n=(i*374761393+j*668265263+k*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffffff)/16777215.
def vn(x,y,z=0.):
    x,y,z=np.broadcast_arrays(np.asarray(x,float),y,z);i=np.floor(x).astype(np.int64);j=np.floor(y).astype(np.int64);k=np.floor(z).astype(np.int64)
    f,g,h=[t*t*t*(t*(t*6-15)+10) for t in(x-i,y-j,z-k)];r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+_h(i+a,j+b,k+c)*(f if a else 1-f)*(g if b else 1-g)*(h if c else 1-h)
    return r
def fbm(x,y,z=0.,o=5):
    a=.5;r=0;t=0
    for q in range(o):r=r+a*vn(x,y,z);t+=a;a*=.5;x,y,z=x*2.03+1.7,y*2.03+9.2,z*2.03+4.1
    return r/t
def cresta(x,y,z=0.,o=5):
    a=.5;r=0;t=0;p=1.
    for q in range(o):n=1-np.abs(2*vn(x,y,z)-1);n=n*n;r=r+a*n*p;t+=a;p=n;a*=.5;x,y,z=x*2.03+1.7,y*2.03+9.2,z*2.03+4.1
    return r/t
def suave(a,b,x):t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)

# ---------- mallas ----------
def geo(n,v,f,mt=None,uv=None,suav=True,attr=None):
    """v (n,3); f lista de arrays de caras (k,3) o (k,4)"""
    v=np.asarray(v,np.float32);fs=[np.asarray(q,np.int32) for q in(f if isinstance(f,list) else [f]) if len(q)];me=bpy.data.meshes.new(n);me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel())
    li=np.concatenate([q.ravel() for q in fs]);tot=np.concatenate([np.full(len(q),q.shape[1],np.int32) for q in fs]);me.loops.add(len(li));me.loops.foreach_set('vertex_index',li);me.polygons.add(len(tot));me.polygons.foreach_set('loop_start',np.concatenate([[0],np.cumsum(tot)[:-1]]).astype(np.int32))
    if uv is not None:me.uv_layers.new(name='UVMap').data.foreach_set('uv',np.asarray(uv,np.float32)[li].ravel())
    for k,a in(attr or {}).items():me.attributes.new(k,'FLOAT','POINT').data.foreach_set('value',np.asarray(a,np.float32))
    me.update(calc_edges=True);me.validate()
    me.polygons.foreach_set('use_smooth',np.full(len(me.polygons),suav))
    if mt:me.materials.append(mt)
    return me
def pon(me,loc=(0,0,0),rot=(0,0,0),esc=1.,padre=None):
    o=bpy.data.objects.new(me.name,me);S.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.scale=(esc,)*3 if np.isscalar(esc) else esc
    if padre:o.parent=padre
    return o
def une(L):
    """une [(v,f,uv?)...] en una sola tripleta; f puede ser lista por tipos"""
    V=[];F={3:[],4:[]};U=[];n=0
    for t in L:
        v=np.asarray(t[0],float);V.append(v)
        for q in(t[1] if isinstance(t[1],list) else [t[1]]):
            q=np.asarray(q)
            if len(q):F[q.shape[1]].append(q+n)
        U.append(t[2] if len(t)>2 and t[2] is not None else np.zeros((len(v),2)));n+=len(v)
    return np.concatenate(V),[np.concatenate(q) for q in F.values() if q],np.concatenate(U)
def rejilla(nx,ny,ciclo=False):
    i,j=np.meshgrid(np.arange(nx-(0 if ciclo else 1)),np.arange(ny-1));a=(j*nx+i).ravel();b=(j*nx+(i+1)%nx).ravel();return np.stack([a,b,b+nx,a+nx],1)
def torno(per,seg=24,uvv=None):
    per=np.asarray(per,float);a=np.linspace(0,2*np.pi,seg,endpoint=False);v=np.stack([np.outer(per[:,0],np.cos(a)),np.outer(per[:,0],np.sin(a)),np.repeat(per[:,1:2],seg,1)],-1).reshape(-1,3)
    uv=np.stack([np.tile(a/6.2832,len(per)),np.repeat(uvv if uvv is not None else per[:,1],seg)],1);return v,rejilla(seg,len(per),True),uv
def tubo(pts,r,seg=8,tapa=True):
    P=np.asarray(pts,float);r=np.broadcast_to(np.asarray(r,float),(len(P),)).copy();T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9
    ref=np.array([0,0,1.]) if abs(T[0,2])<.9 else np.array([1.,0,0]);n=np.cross(T[0],ref);n/=np.linalg.norm(n);NN=[]
    for t in T:n=n-t*np.dot(n,t);n/=np.linalg.norm(n)+1e-9;NN.append(n)
    NN=np.array(NN);B=np.cross(T,NN);a=np.linspace(0,2*np.pi,seg,endpoint=False)
    v=(P[:,None]+r[:,None,None]*(NN[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None])).reshape(-1,3);f=[rejilla(seg,len(P),True)]
    if tapa and seg>=4:
        c=len(v);v=np.vstack([v,P[:1],P[-1:]]);i=np.arange(seg);k=(i+1)%seg;f.append(np.vstack([np.stack([k,i,np.full(seg,c)],1),np.stack([i+(len(P)-1)*seg,k+(len(P)-1)*seg,np.full(seg,c+1)],1)]))
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]);uv=np.stack([np.tile(np.arange(seg)/seg,len(P)),np.repeat(L,seg)],1)
    if tapa and seg>=4:uv=np.vstack([uv,[[0,0],[0,L[-1]]]])
    return v,f,uv
def curva(pts,n=30):
    P=np.asarray(pts,float);P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);t=np.linspace(0,len(P)-3-1e-6,n);i=t.astype(int);u=(t-i)[:,None];a,b,c,d=P[i],P[i+1],P[i+2],P[i+3]
    return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
def caja(w,d,h,x=0,y=0,z=0,b=0.):
    """caja centrada en x,y con base en z; b = bisel"""
    if b<=0:
        v=np.array([(sx*w/2+x,sy*d/2+y,z+(h if t else 0)) for t in(0,1) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))],float);return v,np.array([(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    b=min(b,w*.45,d*.45,h*.45);L=[]
    for zz,q in((0,b),(b,0),(h-b,0),(h,b)):
        for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)):
            c=[(sx*(w/2-b),sy*(d/2-q)),(sx*(w/2-q),sy*(d/2-b))]
            if sx*sy<0:c=c[::-1]
            if (sx,sy)in((-1,-1),(1,1)):c=c[::-1]
            else:c=c[::-1]
            L+=[(x+p[0],y+p[1],z+zz) for p in c]
    v=np.array(L);
    # ordena cada anillo por angulo
    for k in range(4):q=v[k*8:k*8+8];o=np.argsort(np.arctan2((q[:,1]-y)/d,(q[:,0]-x)/w));v[k*8:k*8+8]=q[o]
    t=len(v);v=np.vstack([v,[[x,y,z],[x,y,z+h]]]);i=np.arange(8);k=(i+1)%8
    return v,[rejilla(8,4,True),np.vstack([np.stack([k,i,np.full(8,t)],1),np.stack([i+24,k+24,np.full(8,t+1)],1)])]
def mueve(t,M):
    v=np.asarray(t[0],float);M=np.array(M);return (v@M[:3,:3].T+M[:3,3],)+tuple(t[1:])
def ico(sub=3):
    import bmesh;b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=sub,radius=1.);v=np.array([q.co for q in b.verts]);b.verts.index_update();f=np.array([[q.index for q in p.verts] for p in b.faces]);b.free();return v,f

# ---------- materiales ----------
FOG=dict(base=.004,baja=.03,alto=2.,col='#a9d3a6',luz='#fff0b4',dir=(0,1,.3),exp=4,gan=1.,ini=0.)
def niebla(m,sh,f=1.):
    if CAPA=='rayos':return m.n('BsdfDiffuse',i={0:(0,0,0,1)}).outputs[0]
    F=FOG;g=m.n('NewGeometry').outputs['Position'];cz=S.camera.location.z;z=m.n('SeparateXYZ',i={0:g}).outputs[2]
    dv=m.n('VectorMath',operation='SUBTRACT',i={0:g,1:tuple(S.camera.location)}).outputs[0];dist=m.n('VectorMath',operation='LENGTH',i={0:dv}).outputs['Value'];di=m.ma('MAXIMUM',m.ma('SUBTRACT',dist,F['ini']),0)
    t=m.ma('DIVIDE',m.ma('SUBTRACT',z,cz-.0013),F['alto']);k=m.ma('DIVIDE',m.ma('SUBTRACT',1,m.ma('EXPONENT',m.ma('MULTIPLY',m.ma('MAXIMUM',t,-30),-1))),t)
    od=m.ma('MULTIPLY',di,m.ma('MULTIPLY',m.ma('MULTIPLY_ADD',k,F['baja']*math.exp(-cz/F['alto']),F['base']),f));fa=m.ma('SUBTRACT',1,m.ma('EXPONENT',m.ma('MULTIPLY',od,-1)))
    d=m.n('VectorMath',operation='NORMALIZE',i={0:dv}).outputs[0];q=m.n('VectorMath',operation='DOT_PRODUCT',i={0:d,1:tuple(Vector(F['dir']).normalized())}).outputs['Value']
    col=m.mix(m.ma('POWER',m.ma('MAXIMUM',q,0),F['exp']),srgb(F['col']),srgb(F['luz']))
    return m.n('MixShader',i={0:fa,1:sh,2:m.n('Emission',i={0:col,1:F['gan']}).outputs[0]}).outputs[0]
def mate(n,fn,f=1.,emite=False):
    mt=bpy.data.materials.new(n);mt.use_nodes=True;m=M(mt.node_tree);sh=fn(m);m.fin(niebla(m,sh,f) if f else sh);mt.cycles.emission_sampling='AUTO' if emite else 'NONE';return mt
def pr(m,**i):return m.n('BsdfPrincipled',i={k.replace('_',' ').replace('Specular IOR','Specular IOR'):v for k,v in i.items()}).outputs[0]
def pos(m):return m.n('NewGeometry').outputs['Position']
def rui(m,e,det=5,sc=(1,1,1),dist=0.,v=None,ro=.55):return m.n('TexNoise',i={0:m.n('Mapping',i={0:v or pos(m),'Scale':sc}).outputs[0],'Scale':e,'Detail':det,'Distortion':dist,'Roughness':ro}).outputs[0]
def bump(m,h,f=.3,d=.02):return m.n('Bump',i={'Strength':f,'Distance':d,'Height':h}).outputs[0]
def mr(m,x,a,b,c=0.,d=1.):return m.n('MapRange',i={0:x,1:a,2:b,3:c,4:d}).outputs[0]
def alea(m):return m.n('ObjectInfo').outputs['Random']
def atr(m,n):return m.n('Attribute',attribute_name=n).outputs['Fac']
def uvs(m):s=m.n('SeparateXYZ',i={0:m.n('TexCoord').outputs['UV']});return s.outputs[0],s.outputs[1]

# ---------- cámara, luces, render ----------
def camara(loc,f,horiz,clip=4000,gira=0.,eje=.5):
    """f = focal/ancho; horiz = altura del horizonte en pantalla (0 arriba); la cámara no cabecea: verticales rectas"""
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=loc;o.rotation_euler=(math.pi/2,0,gira);c.sensor_fit='HORIZONTAL';c.sensor_width=36;c.lens=36*f;c.clip_end=clip;c.clip_start=.05
    asp=RES[1]/RES[0];c.shift_y=(horiz-.5)*asp;c.shift_x=.5-eje;o['f']=f;o['h']=horiz;o['e']=eje;return o
RES=(1080,2340) if MOVIL else (2560,1600)
def a_mundo(u,v,y):
    """punto del mundo en la fracción de pantalla (u,v) a profundidad y"""
    o=S.camera;a=RES[1]/RES[0];return Vector((o.location.x+(u-o['e'])*y/o['f'],o.location.y+y,o.location.z+(o['h']-v)*a*y/o['f']))
def sol(d,col,e,ang=.01,spec=1.):
    l=bpy.data.lights.new('l','SUN');l.color=srgb(col)[:3];l.energy=e;l.angle=ang;l.specular_factor=spec;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler();return o
def punto(p,e,c='#ff9a4a',r=.2):
    if CAPA=='rayos':return
    l=bpy.data.lights.new('p','POINT');l.color=srgb(c)[:3];l.energy=e;l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);S.collection.objects.link(o);o.location=p;o.visible_glossy=False;o.visible_camera=False;return o
def render(reb=5,densidad=0.,caja_v=None,anis=.55,clamp=8.):
    E=S.render;E.engine='CYCLES';C=S.cycles;C.samples=N;C.use_denoising=True;C.max_bounces=reb;C.diffuse_bounces=min(3,reb);C.glossy_bounces=min(3,reb);C.transmission_bounces=reb;C.transparent_max_bounces=24;C.sample_clamp_indirect=clamp;C.use_adaptive_sampling=True;C.adaptive_threshold=.015;C.caustics_reflective=C.caustics_refractive=False;E.threads_mode='AUTO'
    E.resolution_x=W;E.resolution_y=round(W*RES[1]/RES[0]);E.use_persistent_data=False
    if CAPA=='rayos':
        x0,x1,y0,y1,z0,z1=caja_v;v,f=caja(x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,z0);mt=bpy.data.materials.new('vol');mt.use_nodes=True;m=M(mt.node_tree);o=m.n('OutputMaterial');m.t.links.new(m.n('VolumeScatter',i={'Density':densidad,'Anisotropy':anis}).outputs[0],o.inputs['Volume']);pon(geo('vol',v,f,mt))
        S.world.node_tree.nodes.clear();C.volume_bounces=0;C.max_bounces=1;C.diffuse_bounces=C.glossy_bounces=0
    if CAPA=='prof':pass
    S.view_settings.view_transform='Raw';E.image_settings.file_format='OPEN_EXR';E.image_settings.color_depth='16';E.filepath=OUT+'.exr'
    if 'rec' in A:q=[float(t) for t in A['rec'].split(',')];E.use_border=E.use_crop_to_border=True;E.border_min_x,E.border_max_y,E.border_max_x,E.border_min_y=q[0],1-q[1],q[2],1-q[3]  # recorte para mirar al 100 %
    t0=time.time();bpy.ops.render.render(write_still=True);print('RENDER',CAPA,round(time.time()-t0),'s')
