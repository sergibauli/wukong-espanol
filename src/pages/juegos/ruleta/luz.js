// v40 · Ruleta · la feria como fondo vivo (dos cuadros, apagado y encendido, que se funden barrio a barrio, con agua y luces que
// titilan) y el revelado final: la escena se pinta con más luz de la que cabe en la pantalla y lo que sobra se derrama alrededor.
import { HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, OrthographicCamera, PlaneGeometry, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, Vector4, WebGLRenderTarget } from "three";

const RUIDO = "float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }";

export class Fondo {
  constructor(alCargar) {
    this.u = { a: { value: null }, b: { value: null }, marco: { value: new Vector4(1, 1, 0, 0) }, t: { value: 0 }, luz: { value: 0 }, foco: { value: 0 }, mira: { value: new Vector2() }, rueda: { value: new Vector3(0.5, 0.5, 0.3) }, onda: { value: 9 }, destello: { value: new Vector3() }, calor: { value: 0 }, aspecto: { value: 1 }, alto: { value: 0 }, hay: { value: 0 } };
    this.malla = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
      uniforms: this.u, depthTest: false, depthWrite: false,
      vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 1., 1.); }",
      fragmentShader: `varying vec2 v; uniform sampler2D a, b; uniform vec4 marco; uniform vec3 rueda, destello; uniform vec2 mira; uniform float t, luz, foco, onda, calor, aspecto, alto, hay; ${RUIDO}
        vec3 antiAces(vec3 y) { y = min(y, vec3(.885)); vec3 A = 2.51 - 2.43 * y, B = .03 - .59 * y; return (-B + sqrt(B * B + 4. * A * .14 * y)) / (2. * A); }
        void main() {
          vec2 s = vec2(v.x, 1. - v.y), z = (s - rueda.xy) * (1. - .05 - .13 * foco) + rueda.xy;
          vec2 q = z * marco.xy + marco.zw + mira * marco.xy;
          // agua del canal: ondula más cuanto más cerca
          float y0 = mix(.60, .585, alto), an = mix(mix(.10, .42, clamp((q.y - y0) / (1. - y0), 0., 1.)), mix(.13, .60, clamp((q.y - y0) / .22, 0., 1.)), alto), agua = smoothstep(y0, y0 + .05, q.y) * smoothstep(an, an - .04, abs(q.x - .5));
          vec2 o = vec2(ru(vec2(q.x * 14., q.y * 120. - t * 1.3)) - .5, (ru(vec2(q.x * 7. + 7., q.y * 60. + t * .8)) - .5) * .4) * .008 * agua * (.35 + smoothstep(y0, 1., q.y) * 1.6) * (1. + calor);
          vec2 p = vec2(q.x + o.x, 1. - q.y - o.y); float bias = foco * 3.2;
          vec3 ca = texture2D(a, p, bias).rgb, cb = texture2D(b, p, bias).rgb;
          // cada barrio se enciende a su hora; al completar una palabra, una onda de luz sale de la rueda
          float r = length((s - rueda.xy) * vec2(aspecto, 1.)), n = ru(q * vec2(9., 6.)) * .7 + ru(q * vec2(23., 15.)) * .3;
          float m = smoothstep(n - .16, n + .16, luz * 1.32 - .16); m = max(m, .3) ; m = max(m, smoothstep(.34, 0., abs(r - onda)) * .95);
          vec3 c = antiAces(mix(ca, cb, clamp(m, 0., 1.)));
          float vivo = smoothstep(.5, 1.6, c.r); c *= 1. + vivo * (.4 * (ru(vec2(floor(q.x * 60.) * 3.7, t * 1.7 + floor(q.y * 50.))) - .4) + calor * .3);
          c += vec3(1., .66, .3) * pow(ru(vec2(q.x * 40., q.y * 210. - t * 1.7)), 9.) * agua * (.5 + luz + calor * 2.);
          c += c * vec3(1.5, .85, .4) * exp(-r * r * 6.) * (calor * .9 + .08) + vec3(.035, .012, .002) * calor * exp(-r * r * 4.);
          c += destello * (.004 + .05 * exp(-r * r * 5.)) + c * destello * .9;
          c *= mix(1., .3 + .7 * exp(-r * r * 2.6), foco * .85);
          gl_FragColor = vec4(c * hay, 1.);
        }` }));
    this.malla.frustumCulled = false; this.malla.renderOrder = -100; this.alCargar = alCargar; this.fotos = {};
  }
  medir(W, H, ruta) {
    const alto = W / H <= 1, cual = alto ? "alto" : "ancho", rf = alto ? 900 / 1500 : 1600 / 900, r = W / H, mx = Math.min(1, r / rf), my = Math.min(1, rf / r);
    this.u.marco.value.set(mx, my, (1 - mx) * 0.5, (1 - my) * 0.6); this.u.aspecto.value = r; this.u.alto.value = alto ? 1 : 0;
    if (this.cual === cual) return; this.cual = cual;
    this.fotos[cual] ||= Promise.all([0, 1].map((k) => new TextureLoader().loadAsync(ruta(`feria-${cual}-${k}`)).then((t) => { t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return t; })));
    this.lista = this.fotos[cual].then(([a, b]) => { if (this.cual !== cual) return; this.u.a.value = a; this.u.b.value = b; this.u.hay.value = 1; this.alCargar?.(); });
  }
  soltar() { for (const f of Object.values(this.fotos)) f.then((l) => l.forEach((t) => t.dispose()), () => {}); this.malla.geometry.dispose(); this.malla.material.dispose(); }
}

const pase = (frag, uniforms) => new ShaderMaterial({ vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `varying vec2 v; ${frag}`, uniforms, depthTest: false, depthWrite: false, toneMapped: false });

/** Pinta la escena en un lienzo intermedio y la revela: resplandor en tres tamaños, barrido de velocidad, viñeta y tono de cine. */
export class Revelado {
  constructor(renderer, muestras) {
    this.r = renderer; this.muestras = muestras; this.fuerza = 1; this.tam = new Vector2(); this.camara = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.cuadro = new Mesh(new PlaneGeometry(2, 2)); this.cuadro.frustumCulled = false;
    this.claro = pase("uniform sampler2D t; uniform vec2 px; void main() { vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec3 q = min(texture2D(t, v + px * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.)).rgb, vec3(14.)); float m = max(q.r, max(q.g, q.b)); c += q * smoothstep(1.2, 3., m) * .25; } gl_FragColor = vec4(c, 1.); }", { t: { value: null }, px: { value: new Vector2() } });
    this.borra = pase("uniform sampler2D t; uniform vec2 d; void main() { vec3 c = texture2D(t, v).rgb * .227; c += (texture2D(t, v + d * 1.385).rgb + texture2D(t, v - d * 1.385).rgb) * .316; c += (texture2D(t, v + d * 3.231).rgb + texture2D(t, v - d * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }", { t: { value: null }, d: { value: new Vector2() } });
    this.fin = pase(`uniform sampler2D t, b0, b1, b2; uniform float f, veloz, vin, seg; uniform vec2 centro; ${RUIDO}
      void main() {
        vec2 d = v - centro; vec3 c = texture2D(t, v).rgb;
        if (veloz > .01) { float k = veloz * smoothstep(.12, .6, length(d)); float j = h(gl_FragCoord.xy + seg); vec3 s = vec3(0.); for (int i = 0; i < 8; i++) s += min(texture2D(t, v - d * k * .012 * (float(i) + j)).rgb, vec3(3.)); c = mix(c, s * .125, .8); }
        c += (texture2D(b0, v).rgb * .5 + texture2D(b1, v).rgb * .42 + texture2D(b2, v).rgb * .4) * f;
        c *= 1. - vin * smoothstep(.35, .95, length(v - .5));
        c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.);
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
        gl_FragColor = vec4(c + (h(gl_FragCoord.xy + seg) - .5) * .012, 1.);
      }`, { t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, f: { value: 0.5 }, veloz: { value: 0 }, vin: { value: 0.3 }, seg: { value: 0 }, centro: { value: new Vector2(0.5, 0.5) } });
    this.niveles = [];
  }
  medir() {
    const t = this.r.getDrawingBufferSize(new Vector2()); if (t.equals(this.tam)) return;
    this.limpiar(); this.tam.copy(t); const op = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false };
    this.grande = new WebGLRenderTarget(t.x, t.y, { ...op, depthBuffer: true, samples: this.muestras });
    this.niveles = [4, 10, 24].map((k) => { const w = Math.max(2, Math.round(t.x / k)), h = Math.max(2, Math.round(t.y / k)); return [new WebGLRenderTarget(w, h, op), new WebGLRenderTarget(w, h, op)]; });
  }
  pasar(m, destino) { this.cuadro.material = m; this.r.setRenderTarget(destino); this.r.render(this.cuadro, this.camara); }
  pintar(escena, camara) {
    this.medir(); const { r, claro, borra, fin } = this;
    r.setRenderTarget(this.grande); r.render(escena, camara);
    const sombra = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    let de = this.grande.texture;
    this.niveles.forEach(([a, b], i) => {
      const m = i ? borra : claro; m.uniforms.t.value = de; if (i) borra.uniforms.d.value.set(0, 0); else claro.uniforms.px.value.set(1 / this.tam.x, 1 / this.tam.y); this.pasar(m, a);
      for (const k of [1, 2]) { borra.uniforms.t.value = a.texture; borra.uniforms.d.value.set(k / a.width, 0); this.pasar(borra, b); borra.uniforms.t.value = b.texture; borra.uniforms.d.value.set(0, k / a.height); this.pasar(borra, a); }
      de = a.texture; fin.uniforms[`b${i}`].value = a.texture;
    });
    fin.uniforms.t.value = this.grande.texture; fin.uniforms.f.value = this.fuerza; this.pasar(fin, null);
    r.shadowMap.autoUpdate = sombra;
  }
  limpiar() { this.grande?.dispose(); for (const l of this.niveles) l.forEach((t) => t.dispose()); this.niveles = []; this.tam.set(0, 0); }
  soltar() { this.limpiar(); this.cuadro.geometry.dispose(); for (const m of [this.claro, this.borra, this.fin]) m.dispose(); }
}
