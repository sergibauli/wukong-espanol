import os
def mate(n,fn):
    mt=bpy.data.materials.new(n);mt.use_nodes=True;m=M(mt.node_tree);m.fin(fn(m));return mt
def pr(m,**i):
    q={k.replace('_',' '):v for k,v in i.items()};return m.n('BsdfPrincipled',i=q).outputs[0]
def ruidoN(m,esc_,det=5,sc=(1,1,1),dist=0):return m.n('TexNoise',i={0:m.n('Mapping',i={0:m.n('NewGeometry').outputs['Position'],'Scale':sc}).outputs[0],'Scale':esc_,'Detail':det,'Distortion':dist}).outputs[0]
def bump(m,h,f,d=.02):return m.n('Bump',i={'Strength':f,'Distance':d,'Height':h}).outputs[0]
def _madera(m,a='#1d0607',b='#3c0f0e',pol=.5,ca=.55):
    v=ruidoN(m,2.2,8,(.35,2,4.5),1.2);q=m.n('NewGeometry').outputs['Position']
    # laca con polvo de oro (sajin): motas irregulares, mas densas a jirones
    vo=m.n('TexVoronoi',i={0:q,'Scale':17.});r=m.n('SeparateColor',i={0:vo.outputs['Color']}).outputs;zo=m.n('MapRange',i={0:ruidoN(m,.9,3),1:.42,2:.68}).outputs[0]
    mo=m.ma('MULTIPLY',m.ma('LESS_THAN',vo.outputs['Distance'],m.ma('MULTIPLY',r[0],.21)),m.ma('LESS_THAN',r[1],m.ma('MULTIPLY',zo,pol)))
    c=m.mix(mo,m.rampa(v,[(.3,a),(.5,b),(.68,a)]),srgb('#e0a448'))
    return pr(m,Base_Color=c,Metallic=mo,Roughness=m.mix(mo,(.36,)*3+(1,),(.3,)*3+(1,)),Coat_Weight=ca,Coat_Roughness=.07,Specular_IOR_Level=.35,Normal=bump(m,v,.10))
laca=mate('laca',lambda m:_madera(m,pol=0.));lacaN=mate('lacaN',lambda m:_madera(m,'#120406','#260a0c',.6))
lacaT=mate('lacaT',lambda m:_madera(m,'#080203','#160507',0.,.12))
def _oro(m,r=.24,c='#e2a13c',pat=.5):
    v=ruidoN(m,5,7);return pr(m,Base_Color=m.rampa(v,[(.35,'#a8681c'),(.6,c)]),Metallic=1.,Roughness=m.n('MapRange',i={0:v,1:.3,2:.7,3:r+.14,4:r-.04}).outputs[0],Normal=bump(m,ruidoN(m,38,3),.05))
oro=mate('oro',_oro);oroL=mate('oroL',lambda m:_oro(m,.15,'#f0b850'))
def _cepillo(m):
    v=ruidoN(m,30,3,(.05,1,3));return pr(m,Base_Color=m.rampa(v,[(.3,'#e0a850'),(.7,'#ffdc90')]),Metallic=1.,Roughness=.33,Emission_Color=srgb('#ffcc70'),Emission_Strength=.24,Normal=bump(m,v,.12))
laton=mate('laton',_cepillo)
cinabrio=mate('cinabrio',lambda m:pr(m,Base_Color=m.rampa(ruidoN(m,3,6),[(.35,'#52070b'),(.65,'#7a0e10')]),Roughness=.3,Coat_Weight=1.,Coat_Roughness=.05,Subsurface_Weight=.08))
hiloR=mate('hiloR',lambda m:pr(m,Base_Color=srgb('#c0141c'),Roughness=.5,Sheen_Weight=.6,Sheen_Tint=srgb('#ff8a70'),Normal=bump(m,ruidoN(m,60,2),.3)))
def _jade(m,sel=0):
    p=m.ma('MULTIPLY_ADD',ruidoN(m,.8,9,(1,1,1.6),1.1),.62,.19);f=ruidoN(m,5,6);g=m.n('SeparateXYZ',i={0:m.n('TexCoord').outputs['Generated']})
    bo=m.ma('MAXIMUM',m.ma('POWER',m.ma('ABSOLUTE',m.ma('MULTIPLY_ADD',g.outputs[1],2,-1)),4),m.ma('POWER',m.ma('ABSOLUTE',m.ma('MULTIPLY_ADD',g.outputs[0],2,-1)),22))
    c=m.rampa(p,[(.32,'#2f8560'),(.46,'#58a87a'),(.56,'#7fc391'),(.7,'#b2dfb4')]) if not sel else m.rampa(p,[(.32,'#7ab868'),(.46,'#9ccc7c'),(.56,'#b9dc92'),(.7,'#d4ebaa')])
    e=srgb('#8fe0a0') if not sel else srgb('#ffd860')
    return pr(m,Base_Color=c,Roughness=m.n('MapRange',i={0:f,3:.10,4:.24}).outputs[0],Subsurface_Weight=1.,Subsurface_Radius=(.35,.6,.35),Subsurface_Scale=.45,IOR=1.6,Coat_Weight=.8,Coat_Roughness=.04,Emission_Color=e,Emission_Strength=m.ma('MULTIPLY_ADD',bo,.30 if not sel else .55,.02 if not sel else .05),Normal=bump(m,f,.04))
jade=mate('jade',_jade);jadeS=mate('jadeS',lambda m:_jade(m,1))
marfil=mate('marfil',lambda m:pr(m,Base_Color=m.rampa(ruidoN(m,6,5),[(.3,'#e6d2a8'),(.7,'#fbf0d6')]),Roughness=.22,Subsurface_Weight=.6,Subsurface_Radius=(.3,.2,.1),Subsurface_Scale=.15,Coat_Weight=.6))
def _seda(m):
    uv=m.n('TexCoord').outputs['UV'];T_=[]
    for f in('t-seda.png','t-seda-h.png','t-seda-m.png'):
        t=m.n('TexImage',i={0:uv});t.image=bpy.data.images.load(os.path.abspath(f));T_.append(t)
        if f!='t-seda.png':t.image.colorspace_settings.name='Non-Color'
    return pr(m,Base_Color=T_[0].outputs[0],Metallic=m.ma('MULTIPLY',T_[2].outputs[0],.55),Roughness=.5,Anisotropic=.4,Sheen_Weight=.25,Sheen_Tint=srgb('#ffe2a0'),Normal=bump(m,T_[1].outputs[0],.35,.012))

seda=mate('seda',_seda)
def _bronce(m):
    q=m.n('NewGeometry').outputs['Position'];vo=m.n('TexVoronoi',feature='SMOOTH_F1',i={0:q,'Scale':11.,'Smoothness':.8}).outputs['Distance'];v=ruidoN(m,4,6)
    return pr(m,Base_Color=m.rampa(v,[(.3,'#a8602a'),(.5,'#dc9440'),(.7,'#f6c26a')]),Metallic=1.,Roughness=.36,Normal=bump(m,vo,.34,.05))
bronce=mate('bronce',_bronce)

oroB=mate('oroB',lambda m:pr(m,Base_Color=srgb('#ffcf6a'),Metallic=.8,Roughness=.3,Emission_Color=srgb('#ffc45a'),Emission_Strength=.45))
