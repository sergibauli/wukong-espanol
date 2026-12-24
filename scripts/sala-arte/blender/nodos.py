def srgb(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)+(1,)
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
