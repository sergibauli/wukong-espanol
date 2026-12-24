# Mazo del gong (auditiva): cabeza de fieltro rojo, mango de madera y borla. Fondo transparente.
# python mazo.py w=520 n=64 o=salida   → salida.exr con alfa; luego recortar y pasar a public/theme/sala/comun/mazo.webp
import sys,os
_d=os.path.dirname(os.path.abspath(sys.argv[0]));exec(open(_d+'/comun.py').read())
RES=(1000,420);camara((0,-8,0),3.0,.5)
def eje(t):return mueve(t,Matrix.Rotation(math.pi/2,4,'Y'))
fie=mate('f',lambda m:pr(m,Base_Color=m.rampa(rui(m,9,7),[(.3,'#8a0f12'),(.7,'#d8301f')]),Roughness=.85,Sheen_Weight=.6,Normal=bump(m,rui(m,45,4),.5,.02)),0)
mad=mate('m',lambda m:pr(m,Base_Color=m.rampa(rui(m,3,8,(.25,5,5),.8),[(.3,'#2a0f08'),(.55,'#6b2c14'),(.75,'#a85a28')]),Roughness=.3,Coat_Weight=.6,Coat_Roughness=.1),0)
oro=mate('o',lambda m:pr(m,Base_Color=srgb('#e8ae42'),Metallic=1.,Roughness=.24),0)
def p(per,mt,s=64):v,f,u=eje(torno(per,s));pon(geo('x',v,f,mt,u))
a=np.linspace(0,1,40);p(np.stack([.42*np.sin(np.pi*a)**.42,-1.28+a*.72],1),fie)
for x in(-1.13,-.71):p([[.36,x-.03],[.435,x-.03],[.45,x],[.435,x+.03],[.36,x+.03]],oro)
p([[0,-.60],[.12,-.60],[.15,-.55],[.12,-.50],[.085,-.44],[0,-.44]],oro)
p([[0,-.5],[.065,-.5],[.055,.3],[.075,.9],[.085,1.15],[.06,1.24],[0,1.25]],mad)
for x in(1.18,.55):p([[.05,x-.025],[.10,x-.025],[.105,x],[.10,x+.025],[.05,x+.025]],oro,40)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.25,.16,.14,1)
S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
sol((-.5,-.6,.9),'#ffe0b0',4.,.15);sol((.7,-.3,.4),'#ff8a50',1.6,.3);sol((0,-1,-.6),'#8a60ff',.5,.5);render(4)
