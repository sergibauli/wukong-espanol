import bpy,math,sys,time
from mathutils import Vector
W=int(sys.argv[1]);N=int(sys.argv[2]);out=sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='a2.glb')
S=bpy.context.scene
def srgb(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)+(1,)
# camara igual que three: pos (0,2.6,20) mira (0,3.1,-20) -> blender (x,-z,y)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co
co.location=(0,-20,2.6);d=Vector((0,40,.75));co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
cam.sensor_fit='HORIZONTAL';cam.sensor_width=36;t=math.tan(math.radians(17));cam.lens=18/(t*1.6);cam.clip_end=3000
def direc(px,py):
    x=(px-720)/450*t;y=(450-py)/450*t;return (co.matrix_world.to_3x3() if 0 else co.rotation_euler.to_matrix())@Vector((x,y,-1)).normalized()
LUNA=direc(897,196);RL=math.atan(96/450*t)
class M:
    def __init__(s,nt):s.t=nt;nt.nodes.clear()
    def n(s,k,**a):
        n=s.t.nodes.new('ShaderNode'+k);inp=a.pop('i',{})
        for q,v in a.items():setattr(n,q,v)
        for q,v in inp.items():
            z=n.inputs[q]
            if hasattr(v,'is_output') or isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,z)
            else:z.default_value=v
        return n
    def ma(s,op,a,b=0,c=0):return s.n('Math',operation=op,i={0:a,1:b,2:c}).outputs[0]
    def rampa(s,f,ps):
        r=s.n('ValToRGB',i={0:f});e=r.color_ramp.elements
        while len(e)<len(ps):e.new(.5)
        for q,(p,c) in zip(e,ps):q.position=p;q.color=c if not isinstance(c,str) else srgb(c)
        return r.outputs[0]
    def mix(s,f,a,b,modo='MIX'):
        n=s.n('Mix',data_type='RGBA',blend_type=modo);
        for q,v in((0,f),(6,a),(7,b)):
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,n.inputs[q])
            else:n.inputs[q].default_value=v
        return n.outputs[2]
    def fin(s,sh,k='Material'):
        o=s.n('Output'+k,i={0:sh});return o
def niebla(m,sh,f=1):
    g=m.n('NewGeometry');z=m.n('SeparateXYZ',i={0:g.outputs['Position']})
    dist=m.n('CameraData').outputs['View Distance']
    al=m.ma('EXPONENT',m.ma('MULTIPLY',z.outputs[2],-.11))
    d=m.ma('MULTIPLY',m.ma('SUBTRACT',dist,24),m.ma('MULTIPLY_ADD',al,.0088*f,.0022*f))
    fa=m.ma('SUBTRACT',1,m.ma('EXPONENT',m.ma('MULTIPLY',m.ma('MAXIMUM',d,0),-1)))
    dx=m.ma('ABSOLUTE',m.ma('DIVIDE',m.ma('SUBTRACT',z.outputs[0],6),m.ma('MAXIMUM',dist,1)))
    col=m.rampa(dx,[(0,'#d0709a'),(.22,'#7a4aa0'),(.6,'#3c2f7c')])
    e=m.n('Emission',i={0:col,1:.5}).outputs[0]
    return m.n('MixShader',i={0:fa,1:sh,2:e}).outputs[0]
# mundo
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;m=M(w.node_tree)
v=m.n('TexCoord').outputs['Generated'];z=m.n('SeparateXYZ',i={0:v}).outputs[2]
c=m.rampa(z,[(0,'#c86a8c'),(.07,'#8f4c96'),(.2,'#43307f'),(.42,'#161c50'),(1,'#0a0d2c')])
mp=m.n('Mapping',i={0:v,'Scale':(1.6,1.6,7.5)});no=m.n('TexNoise',i={0:mp.outputs[0],'Scale':2.6,'Detail':9,'Roughness':.58,'Distortion':.35}).outputs[0]
nu=m.rampa(no,[(.47,(0,0,0,1)),(.72,(1,1,1,1))])
dot=m.n('VectorMath',operation='DOT_PRODUCT',i={0:v,1:tuple(LUNA)}).outputs['Value'];ang=m.ma('ARCCOSINE',m.ma('MINIMUM',dot,1))
halo=m.ma('EXPONENT',m.ma('MULTIPLY',ang,-9));halo2=m.ma('EXPONENT',m.ma('MULTIPLY',m.ma('MAXIMUM',m.ma('SUBTRACT',ang,RL),0),-34))
nc=m.mix(halo,srgb('#6d4a9c'),srgb('#ffc7a0'));c=m.mix(m.ma('MULTIPLY',nu,.6),c,nc)
c=m.mix(m.ma('MULTIPLY',halo,.5),c,srgb('#ffb98c'),'ADD');c=m.mix(m.ma('MULTIPLY',halo2,.55),c,srgb('#ffd9a8'),'ADD')
vo=m.n('TexVoronoi',i={0:v,'Scale':85.});st=m.ma('GREATER_THAN',.035,vo.outputs['Distance']);sep=m.n('SeparateColor',i={0:vo.outputs['Color']});st=m.ma('MULTIPLY',st,m.ma('POWER',sep.outputs[0],5));st=m.ma('MULTIPLY',st,m.ma('SUBTRACT',1,nu))
c=m.mix(m.ma('MULTIPLY',st,m.n('MapRange',i={0:z,1:.08,2:.25}).outputs[0]),c,(3,2.8,2.9,1),'ADD')
mr=m.n('TexNoise',i={0:v,'Scale':22.,'Detail':8,'Roughness':.55}).outputs[0];lc=m.rampa(mr,[(.38,'#d8ab80'),(.5,'#f4d6a4'),(.62,'#fff0cc')])
limb=m.n('MapRange',i={0:ang,1:RL*.4,2:RL,3:2.0,4:1.35}).outputs[0];lc=m.mix(1,lc,m.n('CombineColor',i={0:limb,1:limb,2:limb}).outputs[0],'MULTIPLY')
disc=m.n('MapRange',i={0:ang,1:RL,2:RL-.0011}).outputs[0];c=m.mix(disc,c,lc);c=m.mix(m.ma('MULTIPLY',m.ma('MULTIPLY',disc,nu),.22),c,srgb('#a86a86'))
m.fin(m.n('Background',i={0:c,1:1.0}).outputs[0],'World')
# materiales
for mat in bpy.data.materials:
    img=None
    if mat.use_nodes:
        for n in mat.node_tree.nodes:
            if n.type=='TEX_IMAGE':img=n.image
    mat.use_nodes=True;m=M(mat.node_tree);k=mat.name.split('.')[0]
    if k=='farol':
        lw=m.n('LayerWeight',i={0:.5}).outputs['Facing'];o=m.n('SeparateXYZ',i={0:m.n('TexCoord').outputs['Object']})
        zz=m.ma('ABSOLUTE',m.ma('ADD',o.outputs[2],.12));core=m.ma('MULTIPLY',m.ma('SUBTRACT',1,lw),m.ma('SUBTRACT',1.05,zz))
        a=m.ma('ARCTAN2',o.outputs[0],o.outputs[1]);rib=m.ma('POWER',m.ma('ABSOLUTE',m.ma('COSINE',m.ma('MULTIPLY',a,6))),.35)
        co_=m.rampa(core,[(.0,'#7c0d08'),(.28,'#d8300a'),(.6,'#ff7a1a'),(.95,'#ffd070')]);sh=m.n('Emission',i={0:co_,1:m.ma('MULTIPLY_ADD',rib,1.0,.5)}).outputs[0]
        sh=niebla(m,sh,.55)
    elif 'celosia' in k:
        im=m.n('TexImage');im.image=img;uv=m.n('TexCoord').outputs['UV'];fl=m.n('VectorMath',operation='FLOOR',i={0:uv}).outputs[0];oi=m.n('ObjectInfo').outputs['Random']
        wn=m.n('TexWhiteNoise',noise_dimensions='4D',i={'Vector':fl,'W':oi}).outputs['Value'];fr=m.n('TexNoise',i={0:uv,'Scale':1.3,'Detail':2}).outputs[0]
        s_=m.ma('MULTIPLY',m.ma('MULTIPLY_ADD',wn,.9,.45),m.ma('MULTIPLY_ADD',fr,1.4,.35))
        e=m.n('Emission',i={0:im.outputs[0],1:m.ma('MULTIPLY',s_,.75)}).outputs[0];b=m.n('BsdfPrincipled',i={'Base Color':im.outputs[0],'Roughness':.5}).outputs[0];sh=niebla(m,m.n('AddShader',i={0:e,1:b}).outputs[0])
    elif k=='m_llama':sh=m.n('Emission',i={0:srgb('#ffd07a'),1:9}).outputs[0]
    else:
        col=srgb('#'+k[2:8]) if len(k)>7 else (.3,.2,.2,1);a=dict(r=.6,me=0,e=None)
        nz=m.n('TexNoise',i={'Scale':1.7,'Detail':7,'Vector':m.n('NewGeometry').outputs['Position']}).outputs[0]
        if k in('m_33406e','m_46558a'):col=srgb('#26406e');a['r']=.24
        if k=='m_c98a3c' or k=='m_d9a040':a.update(me=1,r=.3);col=srgb('#e0a048')
        if k=='m_a8241c':col=srgb('#b0201a');a['r']=.35
        if k=='m_1f6a62':col=srgb('#1a7a72');a['r']=.4
        cc=m.mix(1,col,m.rampa(nz,[(.3,(.45,.45,.45,1)),(.7,(1.25,1.25,1.25,1))]),'MULTIPLY')
        i={'Base Color':cc,'Roughness':a['r'],'Metallic':a['me']}
        if k=='m_ff8a7a':i.update({'Emission Color':srgb('#ff5a30'),'Emission Strength':1.5})
        sh=niebla(m,m.n('BsdfPrincipled',i=i).outputs[0])
    m.fin(sh)
mo=bpy.data.materials.new('monte');mo.use_nodes=True;m=M(mo.node_tree)
nz=m.n('TexNoise',i={'Scale':.35,'Detail':9,'Vector':m.n('NewGeometry').outputs['Position']}).outputs[0];z=m.n('SeparateXYZ',i={0:m.n('NewGeometry').outputs['Position']}).outputs[2]
m.fin(m.n('Emission',i={0:m.mix(m.ma('MULTIPLY',nz,.35),m.rampa(m.ma('DIVIDE',z,34),[(0,'#b4648f'),(.45,'#7b4a90'),(1,'#4a3a80')]),srgb('#2f2a66')),1:.62}).outputs[0])
for o in bpy.data.objects:
    if o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith('m_llama') and o.dimensions.x>25:
        print('monte',o.name,[round(x) for x in o.dimensions]);o.data.materials.clear();o.data.materials.append(mo)
# agua
bpy.ops.mesh.primitive_plane_add(size=900,location=(0,300,0));ag=bpy.context.object;mt=bpy.data.materials.new('agua');mt.use_nodes=True;ag.data.materials.append(mt);m=M(mt.node_tree)
p=m.n('NewGeometry').outputs['Position'];n1=m.n('TexNoise',i={0:m.n('Mapping',i={0:p,'Scale':(.5,2.1,1)}).outputs[0],'Scale':1.1,'Detail':5,'Roughness':.6}).outputs[0];n2=m.n('TexNoise',i={0:m.n('Mapping',i={0:p,'Scale':(1.5,5.,1)}).outputs[0],'Scale':2.4,'Detail':3}).outputs[0]
bu=m.n('Bump',i={'Strength':.16,'Distance':.16,'Height':m.ma('MULTIPLY_ADD',n2,.25,n1)}).outputs[0]
g=m.n('BsdfGlossy',i={0:(.86,.84,.95,1),'Roughness':.03,'Normal':bu}).outputs[0];df=m.n('BsdfPrincipled',i={'Base Color':srgb('#0d1236'),'Roughness':.3}).outputs[0];fr=m.n('Fresnel',i={0:1.45,'Normal':bu}).outputs[0]
sh=m.n('MixShader',i={0:m.ma('MINIMUM',m.ma('MULTIPLY_ADD',fr,1.1,.16),1),1:df,2:g}).outputs[0];m.fin(niebla(m,sh,.6))
# jirones de niebla sobre el agua
for y,h,op,sx in((8,1.3,.20,3),(26,2.6,.34,5),(42,4,.42,8),(62,7,.5,3)):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,y,h/2-.05),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(160,h,1);mt=bpy.data.materials.new('j');mt.use_nodes=True;o.data.materials.append(mt);m=M(mt.node_tree)
    p=m.n('NewGeometry').outputs['Position'];uv=m.n('SeparateXYZ',i={0:m.n('TexCoord').outputs['UV']}).outputs[1]
    nn=m.n('TexNoise',i={0:m.n('Mapping',i={0:p,'Scale':(.10,1,.42),'Location':(sx,0,0)}).outputs[0],'Scale':1.6,'Detail':6,'Distortion':.6}).outputs[0]
    b=m.ma('MULTIPLY',m.n('MapRange',i={0:nn,1:.36,2:.7}).outputs[0],m.ma('MULTIPLY',m.ma('POWER',m.ma('SUBTRACT',1,uv),1.4),m.n('MapRange',i={0:uv,1:0,2:.1}).outputs[0]))
    m.fin(m.n('MixShader',i={0:m.ma('MULTIPLY',b,op*1.6),1:m.n('BsdfTransparent').outputs[0],2:m.n('Emission',i={0:srgb('#d98cb4'),1:.55}).outputs[0]}).outputs[0])
    for a_ in('visible_shadow','visible_diffuse'):setattr(o,a_,False)
def sol(d,col,e,ang=.02):
    l=bpy.data.lights.new('l','SUN');l.color=srgb(col)[:3];l.energy=e;l.angle=ang;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler();return o
sol(LUNA,'#ffd0b0',4);sol((-.5,-.6,.7),'#6a62d8',.8,.6)
def punto(x,y,z,e,r=1.2,c='#ff8a3a'):
    l=bpy.data.lights.new('p','POINT');l.color=srgb(c)[:3];l.energy=e;l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);S.collection.objects.link(o);o.location=(x,y,z);o.visible_glossy=False;o.visible_camera=False
for q in((-9,8,4,420),(9.6,11,4.4,420),(-8.6,31,4,500),(9,35,4,500),(0,30,6,300),(0,54,6,700),(-10.5,10.5,10.5,260),(10.6,13,10.8,260)):punto(*q)
R=S.render;R.engine='CYCLES';C=S.cycles;C.samples=N;C.use_denoising=True;C.max_bounces=5;C.sample_clamp_indirect=6;C.use_adaptive_sampling=True;R.resolution_x=W;R.resolution_y=int(W*.625);R.use_persistent_data=False
S.view_settings.view_transform='Khronos PBR Neutral';S.view_settings.exposure=-.05
R.filepath=out;R.image_settings.file_format='PNG';R.image_settings.color_depth='16';t0=time.time();bpy.ops.render.render(write_still=True);print('T',time.time()-t0)
