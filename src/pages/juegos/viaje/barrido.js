// v77 · El barrido del dado que gira en el duelo, hecho entero en la tarjeta gráfica: suma varias posturas del mismo fotograma y las devuelve como una sola capa. Antes cada postura se copiaba a un lienzo 2D (hasta doce copias por fotograma), y ahí se iban los fotogramas de la tirada.
import { CustomBlending, AddEquation, FramebufferTexture, HalfFloatType, LinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera, PlaneGeometry, ShaderMaterial, Vector2, WebGLRenderTarget } from "three";

const pase = (blendDst) => new ShaderMaterial({ vertexShader: "varying vec2 v; uniform vec2 e; void main(){ v = uv * e; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "varying vec2 v; uniform sampler2D t; uniform float f; void main(){ gl_FragColor = texture2D(t, v) * f; }", uniforms: { t: { value: null }, f: { value: 1 }, e: { value: new Vector2(1, 1) } }, depthTest: false, depthWrite: false, transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst, toneMapped: false });
export class Barrido {
  constructor(r) { this.r = r; this.w = this.h = 0; this.camara = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.suma = pase(OneFactor); this.capa = pase(OneMinusSrcAlphaFactor); this.cuadro = new Mesh(new PlaneGeometry(2, 2), this.suma); this.cuadro.frustumCulled = false; this.sitio = new Vector2(); }
  /** `caja`: [x, y, ancho, alto] en píxeles del lienzo, con la y hacia arriba. `f`: píxeles por píxel CSS. */
  empezar(caja) {
    this.caja = caja; const [, , w, h] = caja; if (w > this.w || h > this.h) { this.limpiar(); this.w = Math.ceil(Math.max(w, this.w) / 64) * 64; this.h = Math.ceil(Math.max(h, this.h) / 64) * 64; this.foto = new FramebufferTexture(this.w, this.h); this.foto.minFilter = this.foto.magFilter = LinearFilter; this.rt = new WebGLRenderTarget(this.w, this.h, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }); }
    const { r } = this; r.setRenderTarget(this.rt); r.clear(); r.setRenderTarget(null);
  }
  /** Suma lo que hay ahora en el lienzo, dentro de la caja, con ese peso. */
  sumar(peso) { const { r, suma } = this; this.sitio.set(this.caja[0], this.caja[1]); r.copyFramebufferToTexture(this.foto, this.sitio); suma.uniforms.t.value = this.foto; suma.uniforms.f.value = peso; this.cuadro.material = suma; r.setRenderTarget(this.rt); r.render(this.cuadro, this.camara); r.setRenderTarget(null); }
  /** Pinta la suma en su sitio, encima de lo que haya. `marco`: la misma caja en píxeles CSS, como la pide three. */
  poner(fuerza, [a, b, an, al], W, H) { const { r, capa, caja } = this; capa.uniforms.t.value = this.rt.texture; capa.uniforms.f.value = fuerza; capa.uniforms.e.value.set(caja[2] / this.w, caja[3] / this.h); this.cuadro.material = capa; r.setViewport(a, H - b - al, an, al); r.render(this.cuadro, this.camara); r.setViewport(0, 0, W, H); }
  limpiar() { this.foto?.dispose(); this.rt?.dispose(); }
  soltar() { this.limpiar(); this.cuadro.geometry.dispose(); this.suma.dispose(); this.capa.dispose(); }
}
