// v39 · Viaje del Rey Mono · resplandor: lo que brilla (faroles, templos, fuego, fuegos artificiales) derrama su luz alrededor.
// Tras pintar la escena copia el lienzo a baja resolución, se queda con lo más claro, lo desenfoca y lo suma encima.
import { AddEquation, CustomBlending, FramebufferTexture, HalfFloatType, LinearFilter, Mesh, OneFactor, OrthographicCamera, PlaneGeometry, ShaderMaterial, Vector2, WebGLRenderTarget, ZeroFactor } from "three";

const VERT = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const pase = (frag, uniforms, mas) => new ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec2 v; ${frag}`, uniforms, depthTest: false, depthWrite: false, ...mas });

export class Brillo {
  constructor(mesa) {
    this.mesa = mesa; this.fuerza = 0.5; this.umbral = 0.85; this.tam = new Vector2();
    this.camara = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.cuadro = new Mesh(new PlaneGeometry(2, 2)); this.cuadro.frustumCulled = false;
    this.claro = pase("uniform sampler2D t; uniform vec2 px; uniform float umbral; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., (i == 0 || i == 2) ? -1. : 1.); vec3 q = texture2D(t, v + o * px).rgb; float m = max(q.r, max(q.g, q.b)), s = (m - min(q.r, min(q.g, q.b))) / max(m, .01); c += q * smoothstep(umbral, umbral + .2, m) * (.12 + smoothstep(.12, .6, s)) * .25; } gl_FragColor = vec4(c, 1.); }", { t: { value: null }, px: { value: new Vector2() }, umbral: { value: 0.85 } });
    this.borra = pase("uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, v).rgb * .227; c += (texture2D(t, v + d * 1.385).rgb + texture2D(t, v - d * 1.385).rgb) * .316; c += (texture2D(t, v + d * 3.231).rgb + texture2D(t, v - d * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }", { t: { value: null }, d: { value: new Vector2() } });
    this.suma = pase("uniform sampler2D t; uniform float f; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb * f, 0.); }", { t: { value: null }, f: { value: 0.5 } }, { transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor });
  }
  medir() {
    const t = this.mesa.renderer.getDrawingBufferSize(new Vector2()); if (t.equals(this.tam)) return;
    this.tam.copy(t); this.limpiar();
    const w = Math.max(2, Math.round(t.x / 6)), h = Math.max(2, Math.round(t.y / 6)), op = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false };
    this.copia = new FramebufferTexture(t.x, t.y); this.copia.minFilter = this.copia.magFilter = LinearFilter;
    this.a = new WebGLRenderTarget(w, h, op); this.b = new WebGLRenderTarget(w, h, op);
  }
  pasar(material, destino) { const r = this.mesa.renderer; this.cuadro.material = material; r.setRenderTarget(destino); r.render(this.cuadro, this.camara); }
  pintar() {
    const r = this.mesa.renderer, sombra = r.shadowMap.autoUpdate, limpia = r.autoClear; this.medir();
    r.copyFramebufferToTexture(this.copia);
    r.shadowMap.autoUpdate = false; r.autoClear = false;
    const { claro, borra, suma, a, b } = this; claro.uniforms.t.value = this.copia; claro.uniforms.px.value.set(1.5 / this.tam.x, 1.5 / this.tam.y); claro.uniforms.umbral.value = this.umbral; this.pasar(claro, a);
    for (const paso of [1, 2.6, 5]) { borra.uniforms.t.value = a.texture; borra.uniforms.d.value.set(paso / a.width, 0); this.pasar(borra, b); borra.uniforms.t.value = b.texture; borra.uniforms.d.value.set(0, paso / a.height); this.pasar(borra, a); }
    suma.uniforms.t.value = a.texture; suma.uniforms.f.value = this.fuerza; this.pasar(suma, null);
    r.shadowMap.autoUpdate = sombra; r.autoClear = limpia;
  }
  limpiar() { this.copia?.dispose(); this.a?.dispose(); this.b?.dispose(); }
  soltar() { this.limpiar(); this.cuadro.geometry.dispose(); for (const m of [this.claro, this.borra, this.suma]) m.dispose(); }
}
