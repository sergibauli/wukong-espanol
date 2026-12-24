import bpy,math,sys,time,random
import numpy as np
from mathutils import Vector,Matrix,Euler
A=dict(a.split('=') for a in sys.argv[1:]);W=int(A.get('w',720));N=int(A.get('n',24));CAPA=A.get('capa','todo');OUT=A.get('o','s.png')
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
exec(open('nodos.py').read())
D0=18.;CY=430.
def P(x,y,d=0.):  # px de pantalla -> mundo a profundidad d (d<0 = mas cerca)
    k=(D0+d)/D0;return Vector(((x-720)/100*k,d,(CY-y)/100*k))
def esc(d):return (D0+d)/D0/100
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;co.location=(0,-D0,0);co.rotation_euler=(math.pi/2,0,0);cam.sensor_width=36;cam.lens=36*D0/14.4;cam.shift_y=-20/1440
GR={}
def capa(o,k):GR.setdefault(k,[]).append(o);return o
def malla(n,v,f,mt,k,uv=None,suave=True):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.materials.append(mt)
    if suave:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if uv is not None:
        l=me.uv_layers.new()
        for p in me.polygons:
            for li in p.loop_indices:l.data[li].uv=uv[me.loops[li].vertex_index]
    o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return capa(o,k)
def bis(o,w,seg=4,ang=.6):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=ang;b.harden_normals=False;o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));o.modifiers.new('w','WEIGHTED_NORMAL');return o
def caja(x0,y0,x1,y1,d,g,mt,k,r=.03,seg=4):
    a=P(x0,y1,d);b=P(x1,y0,d);v=[(X,Y,Z) for X in(a.x,b.x) for Y in(d,d+g) for Z in(a.z,b.z)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)];o=malla('caja',v,f,mt,k,suave=False);return bis(o,r,seg)
def losa(x0,y0,x1,y1,d,g,rad,mt,k,bi=.04,seg=6,agu=None,n=10):
    # rectangulo redondeado extruido; bisel redondo
    a=P(x0,y1,d);b=P(x1,y0,d);r=rad/100;pts=[]
    for cx,cz,t0 in((b.x-r,b.z-r,0),(a.x+r,b.z-r,90),(a.x+r,a.z+r,180),(b.x-r,a.z+r,270)):
        for i in range(n+1):t=math.radians(t0+90*i/n);pts.append((cx+r*math.cos(t),cz+r*math.sin(t)))
    cu=bpy.data.curves.new('l','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';
    for q in [pts]+(agu or []):
        s=cu.splines.new('POLY');s.points.add(len(q)-1);s.use_cyclic_u=True
        for i,(x,z) in enumerate(q):s.points[i].co=(x,z,0,1)
    cu.extrude=max(g/2-bi,.001);cu.bevel_depth=bi;cu.bevel_resolution=seg;cu.offset=-bi
    cu.materials.append(mt);o=bpy.data.objects.new('losa',cu);o.rotation_euler=(math.pi/2,0,0);o.location=(0,d+g/2,0);S.collection.objects.link(o);return capa(o,k)
def tubo(pts,r,mt,k,ciclo=False,res=6,radios=None,tipo='NURBS'):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';s=cu.splines.new(tipo);s.points.add(len(pts)-1)
    for i,p in enumerate(pts):
        s.points[i].co=(*p,1)
        if radios:s.points[i].radius=radios[i]
    s.use_cyclic_u=ciclo
    if tipo=='NURBS':s.order_u=4;s.use_endpoint_u=not ciclo;s.resolution_u=res
    cu.bevel_depth=r;cu.bevel_resolution=4;cu.use_fill_caps=True;cu.materials.append(mt);o=bpy.data.objects.new('t',cu);S.collection.objects.link(o);return capa(o,k)
def cordon(pts,r,mt,k,paso=.11):
    # dos cabos torcidos de verdad, a lo largo de una polilinea densa
    v=[Vector(p) for p in pts];L=[0]
    for a,b in zip(v,v[1:]):L.append(L[-1]+(b-a).length)
    n=max(8,int(L[-1]/paso*8));out=[[],[]];j=0
    for i in range(n+1):
        s=L[-1]*i/n
        while j<len(L)-2 and L[j+1]<s:j+=1
        a,b=v[j],v[j+1];t=(s-L[j])/max(L[j+1]-L[j],1e-6);p=a.lerp(b,t);u=(b-a).normalized();q=u.cross(Vector((0,1,0)));
        if q.length<.1:q=u.cross(Vector((1,0,0)))
        q.normalize();w=u.cross(q);an=s/paso*math.pi
        for h in(0,1):out[h].append(p+(q*math.cos(an+h*math.pi)+w*math.sin(an+h*math.pi))*r*.55)
    for q in out:tubo(q,r*.62,mt,k,tipo='POLY')
def torno(per,mt,k,c,eje='Y',n=96,rot=0):
    v=[];f=[];m=len(per)
    for i in range(n):
        a=2*math.pi*i/n
        for r,h in per:
            q=(r*math.cos(a),h,r*math.sin(a)) if eje=='Y' else (h,r*math.cos(a),r*math.sin(a)) if eje=='X' else (r*math.cos(a),r*math.sin(a),h);v.append(Vector(q)+c)
    for i in range(n):
        for j in range(m-1):f.append((i*m+j,i*m+j+1,((i+1)%n)*m+j+1,((i+1)%n)*m+j))
    return malla('torno',v,f,mt,k)
def texto(t,x,y,d,alto,fu,mt,k,ext=.02,bi=.008):
    cu=bpy.data.curves.new('x','FONT');cu.body=t;cu.font=bpy.data.fonts.load(fu);cu.size=alto/100;cu.align_x='CENTER';cu.extrude=ext;cu.bevel_depth=bi;cu.materials.append(mt);o=bpy.data.objects.new('x',cu);o.rotation_euler=(math.pi/2,0,0);S.collection.objects.link(o);p=P(x,y,d);o.location=p;return capa(o,k)
exec(open('mats.py').read());exec(open('piezas.py').read())
# ---- luz ----
def area(p,mira,sx,sy,col,e,gl=True,cam_=False):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.color=srgb(col)[:3];l.energy=e;o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(mira)-Vector(p)).to_track_quat('-Z','Y').to_euler();o.visible_glossy=gl;return o
area((-5,-14,9),(0,0,.3),8,5,'#fff9f0',2700,False);area((9,-9,3),(3,0,0),2.2,7,'#ffb878',420,False);area((-10,-5,1),(-5,0,0),1.5,6,'#ff8a4a',260,False)
area((3.2,7,5.5),(2,0,0),9,4,'#ffc9a8',1100,False);area((-7,8,3),(-4,0,0),5,5,'#a070ff',420,False)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;m=M(w.node_tree);v=m.n('TexCoord').outputs['Generated'];z=m.n('SeparateXYZ',i={0:v}).outputs[2]
c=m.rampa(m.ma('MULTIPLY_ADD',z,.5,.5),[(0,'#2a0c14'),(.45,'#6a3030'),(.62,'#5a3a78'),(1,'#1c1c50')])
for dr,an,co_,f in(((-.35,-.75,.55),.45,'#fff0d4',5.),((.75,-.55,.25),.22,'#ffb060',4.),((-.9,-.4,.05),.2,'#ff8040',2.5),((.0,-.5,.86),.3,'#ffe6c0',2.5)):
    dt=m.n('VectorMath',operation='DOT_PRODUCT',i={0:v,1:tuple(Vector(dr).normalized())}).outputs['Value'];g=m.ma('EXPONENT',m.ma('MULTIPLY',m.ma('SUBTRACT',1,dt),-2/an**2));q=srgb(co_);c=m.mix(g,c,tuple(x*f for x in q[:3])+(1,),'ADD')
m.fin(m.n('Background',i={0:c,1:.6}).outputs[0],'World')
# lago como telon: no lo ve la camara, si los reflejos
import os
if os.path.exists('lago.png'):
    d=24;a=P(-500,-120,d);b=P(1940,900,d);mt=bpy.data.materials.new('telon');mt.use_nodes=True;m=M(mt.node_tree);im=m.n('TexImage');im.image=bpy.data.images.load(os.path.abspath('lago.png'));m.fin(m.n('Emission',i={0:im.outputs[0],1:1.7}).outputs[0])
    o=malla('telon',[(a.x,d,b.z),(b.x,d,b.z),(b.x,d,a.z),(a.x,d,a.z)],[(0,1,2,3)],mt,'_',uv=[(0,.0),(1,.0),(1,1),(0,1)]);o.visible_camera=False;o.visible_shadow=False
# ---- capas ----
ver=set(CAPA.split('+'))
for k,l in GR.items():
    for o in l:
        if k=='_' :continue
        if CAPA=='todo' or k in ver:continue
        if k in A.get('luz','').split('+'):o.visible_camera=False
        else:o.hide_render=True
R=S.render;R.engine='CYCLES';C=S.cycles;C.samples=N;C.use_denoising=True;C.max_bounces=8;C.transmission_bounces=8;C.sample_clamp_indirect=5;C.caustics_reflective=False;C.caustics_refractive=False;C.adaptive_threshold=.02
R.film_transparent=True;R.resolution_x=W;R.resolution_y=int(W*.625);S.view_settings.view_transform='Khronos PBR Neutral';S.view_settings.exposure=float(A.get('ex',0))
if 'rec' in A:
    x0,y0,x1,y1=map(float,A['rec'].split(','));R.use_border=True;R.use_crop_to_border=False;R.border_min_x=x0/1440;R.border_max_x=x1/1440;R.border_min_y=1-y1/900;R.border_max_y=1-y0/900
R.filepath=os.path.abspath(OUT);R.image_settings.file_format='PNG';R.image_settings.color_mode='RGBA';t0=time.time();bpy.ops.render.render(write_still=True);print('T',time.time()-t0)
