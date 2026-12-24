# Piezas comunes de los guiones del Valle del eco (Blender como módulo de Python: pip install bpy)
import bpy, math, random
from mathutils import Vector, noise

def srgb(h, a=1):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c) + (a,)

class M:
    """Atajo para escribir nodos de un material."""
    def __init__(s, nt): s.t = nt; nt.nodes.clear()
    def n(s, k, **a):
        n = s.t.nodes.new('ShaderNode' + k); inp = a.pop('i', {})
        for q, v in a.items(): setattr(n, q, v)
        for q, v in inp.items():
            z = n.inputs[q]
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, z)
            else: z.default_value = v
        return n
    def ma(s, op, a, b=0, c=0): return s.n('Math', operation=op, i={0: a, 1: b, 2: c}).outputs[0]
    def mapa(s, v, a, b, c=0, d=1, suave=False): return s.n('MapRange', interpolation_type='SMOOTHSTEP' if suave else 'LINEAR', i={0: v, 1: a, 2: b, 3: c, 4: d}).outputs[0]
    def rampa(s, f, ps):
        r = s.n('ValToRGB', i={0: f}); e = r.color_ramp.elements
        while len(e) < len(ps): e.new(.5)
        for q, (p, c) in zip(e, ps): q.position = p; q.color = c if not isinstance(c, str) else srgb(c)
        return r.outputs[0]
    def mix(s, f, a, b, modo='MIX'):
        n = s.n('Mix', data_type='RGBA', blend_type=modo)
        for q, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, str): v = srgb(v)
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, n.inputs[q])
            else: n.inputs[q].default_value = v
        return n.outputs[2]
    def ruido(s, esc, det=6, sc=(1, 1, 1), dist=0, ru=.55, v=None):
        v = v or s.n('NewGeometry').outputs['Position']
        return s.n('TexNoise', i={0: s.n('Mapping', i={0: v, 'Scale': sc}).outputs[0], 'Scale': esc, 'Detail': det, 'Distortion': dist, 'Roughness': ru}).outputs[0]
    def bump(s, h, f, d=.02): return s.n('Bump', i={'Strength': f, 'Distance': d, 'Height': h}).outputs[0]
    def fin(s, sh, k='Material'): return s.n('Output' + k, i={0: sh})

def mate(n, fn):
    mt = bpy.data.materials.new(n); mt.use_nodes = True; m = M(mt.node_tree); m.fin(fn(m)); return mt
def pr(m, **i): return m.n('BsdfPrincipled', i={k.replace('_', ' '): v for k, v in i.items()}).outputs[0]
def sol(d, col, e, ang=.02):
    l = bpy.data.lights.new('l', 'SUN'); l.color = srgb(col)[:3]; l.energy = e; l.angle = ang
    o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = (-Vector(d)).to_track_quat('-Z', 'Y').to_euler(); return o
def malla(n, v, f, mat, liso=True):
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.materials.append(mat); me.update()
    if liso: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o); return o
def render(out, w, h, n, alfa=False, exp=0, vista='AgX', look=None):
    S = bpy.context.scene; R = S.render; R.engine = 'CYCLES'; C = S.cycles
    C.samples = n; C.use_denoising = True; C.max_bounces = 5; C.sample_clamp_indirect = 5; C.use_adaptive_sampling = True
    R.resolution_x = w; R.resolution_y = h; R.film_transparent = alfa
    S.view_settings.view_transform = vista; S.view_settings.exposure = exp
    if look: S.view_settings.look = look
    R.filepath = out; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA' if alfa else 'RGB'
    bpy.ops.render.render(write_still=True)
