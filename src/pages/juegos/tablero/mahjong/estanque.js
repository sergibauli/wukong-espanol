// Fichas del palacio · el estanque: agua viva vista desde arriba, a pantalla completa, detrás de las fichas.
// Tres pasadas baratas: 1) fondo de cantos, sombras y carpas en una textura pequeña; 2) ondas en otra de 256 px;
// 3) el agua las junta (refracción, red de luz, cielo) y encima flotan hojas, lotos, rocas, pétalos y gotas.
// Coordenadas: px CSS de la ventana, con la Y hacia abajo, las mismas que el HTML.
import {
  AddEquation, CustomBlending, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearSRGBColorSpace, Mesh, MirroredRepeatWrapping, NoColorSpace, NormalBlending,
  OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera, PlaneGeometry, RepeatWrapping, RGBAFormat, Scene, ShaderMaterial, TextureLoader, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget, ZeroFactor,
} from "three";
import { soltarContexto } from "../../../../lib/compilar3d.js";
import { azar } from "../materiales.js";

const RUTA = "./juegos/fichas/";
export const PIELES = 6;
const col = (h) => new Vector3(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));

/** Hora y luz del estanque: una por disposición. noche: 0 día … 1 noche (los lotos se encienden). */
export const AMBIENTES = {
  patio: { claro: "#8fe3c4", hondo: "#0e6b63", sol: "#fff3cf", cielo: "#e9fbff", luz: "#ffffff", red: 0.55, noche: 0 }, // mañana
  pagoda: { claro: "#a5dcd6", hondo: "#1d5f7c", sol: "#ffe3ea", cielo: "#ffe0ec", luz: "#fff4f6", red: 0.48, noche: 0 }, // primavera
  puerta: { claro: "#f0c98a", hondo: "#7a4a35", sol: "#ffc36b", cielo: "#ffd9a0", luz: "#ffdcae", red: 0.6, noche: 0.12 }, // tarde de oro
  tortuga: { claro: "#7fe6dc", hondo: "#0a5f7d", sol: "#fffbe0", cielo: "#dff7ff", luz: "#ffffff", red: 0.62, noche: 0 }, // mediodía
  dragon: { claro: "#5a86c9", hondo: "#0b1c4d", sol: "#a9c8ff", cielo: "#8fb0ff", luz: "#8ea6e8", red: 0.42, noche: 1 }, // noche
};
const NUMEROS = ["red", "noche"], COLORES = ["claro", "hondo", "sol", "cielo", "luz"];

const PLANO = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const TODO = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }";
const GIRA = "vec2 gira(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }";
// Las ondas llegan con signo repartido en dos canales: (R−G, B−A)
const LEE_ONDA = "vec2 leeOnda(sampler2D t, vec2 u){ vec4 o = texture2D(t, u); return vec2(o.r - o.g, o.b - o.a); }";

/** Malla de n copias de una geometría, con sus atributos por copia. */
function copias(base, n, atributos, material) {
  const g = new InstancedBufferGeometry();
  g.index = base.index;
  for (const k of ["position", "uv"]) g.setAttribute(k, base.attributes[k]);
  const datos = {};
  for (const [k, t] of Object.entries(atributos)) { datos[k] = new InstancedBufferAttribute(new Float32Array(n * t), t); g.setAttribute(k, datos[k]); }
  g.instanceCount = 0;
  const m = new Mesh(g, material);
  m.frustumCulled = false;
  return Object.assign(m, { datos, tope: n, cuantas(c) { g.instanceCount = c; for (const k in datos) datos[k].needsUpdate = true; } });
}

const VERTICE_CARPA = `attribute vec4 aSitio; attribute vec4 aVida; attribute vec2 aAire; uniform vec2 uDesv; uniform float uCapa;
  varying vec2 vUv; varying vec4 vVida; varying float vAire; ${GIRA}
  void main(){
    float cola = .5 - position.x, f = pow(cola, 1.5);
    vec2 p = vec2(position.x, position.y);
    p.y += .085 * f * sin(aVida.y - cola * 4.4) + aVida.z * cola * cola * .55;
    p.x -= abs(aVida.z) * f * .08;
    float vuela = step(.001, aAire.x), visible = uCapa < .5 ? 1. - vuela : (uCapa > 1.5 ? 1. : vuela);
    vec2 q = aSitio.xy + gira(p, aSitio.z) * aSitio.w * (1. + aAire.x * .55) * visible;
    q += uDesv * (1. + aAire.x * 3.);
    vUv = (vec2(mod(aVida.x, 2.), 2. - floor(aVida.x / 2.)) + uv) / vec2(2., 3.); vVida = aVida; vAire = aAire.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 0., 1.);
  }`;

export class Estanque {
  constructor(canvas, { quieto = false, ambiente = "patio", alFallar } = {}) {
    this.canvas = canvas;
    this.quieto = quieto;
    this.movil = Math.min(innerWidth, innerHeight) < 600;
    const r = (this.renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "low-power", stencil: false, depth: false }));
    r.debug.checkShaderErrors = Boolean(import.meta.env.DEV); // pedir el informe de cada sombreador para la página: solo al desarrollar
    r.autoClear = false;
    r.outputColorSpace = LinearSRGBColorSpace; // se trabaja directamente en el color de las imágenes
    this.nitidez = this.movil ? 1.25 : 1.4;
    this.tiempo = 40;
    this.camara = new OrthographicCamera(0, 1, 0, 1, -1, 1);
    this.u = {
      uT: { value: 0 }, uTam: { value: new Vector2(1, 1) }, uS: { value: 1 }, tFondo: { value: null }, tOnda: { value: null }, tLuz: { value: null }, tCantos: { value: null },
      tCarpas: { value: null }, tFlora: { value: null }, uFuerza: { value: quieto ? 0.5 : 1 }, uOro: { value: 0 }, uEntra: { value: 0 },
    };
    this.meta = AMBIENTES[ambiente] || AMBIENTES.patio;
    for (const k of COLORES) this.u[k] = { value: col(this.meta[k]) };
    for (const k of NUMEROS) this.u[k] = { value: this.meta[k] };
    this.carpas = [];
    this.ondas = [];
    this.gotas = [];
    this.flora = [];
    this.azar = azar(11);
    this.progreso = 0;
    this.crear();
    const t = new TextureLoader(), carga = (n) => new Promise((ok, mal) => t.load(RUTA + n + ".webp", ok, undefined, mal));
    this.lista = Promise.all(["fondo", "luz", "carpas", "flora"].map(carga)).then(([fondo, luz, carpas, flora]) => {
      if (this.muerto) return [fondo, luz, carpas, flora].forEach((x) => x.dispose());
      fondo.wrapS = fondo.wrapT = MirroredRepeatWrapping;
      luz.wrapS = luz.wrapT = RepeatWrapping;
      for (const x of [fondo, luz, carpas, flora]) { x.colorSpace = NoColorSpace; x.premultiplyAlpha = x === carpas || x === flora; }
      Object.assign(this, { texturas: [fondo, luz, carpas, flora] });
      this.u.tCantos.value = fondo; this.u.tLuz.value = luz; this.u.tCarpas.value = carpas; this.u.tFlora.value = flora;
      this.cargado = true;
      this.pedir();
      return undefined;
    });
    this.lista.catch(() => alFallar?.());
    this.alCambiar = () => this.medir();
    this.alOcultar = () => { this.antes = 0; this.pedir(); };
    addEventListener("resize", this.alCambiar);
    document.addEventListener("visibilitychange", this.alOcultar);
    this.alPerder = (e) => { e.preventDefault(); this.perdido = true; };
    this.alVolver = () => { this.perdido = false; this.pedir(); };
    canvas.addEventListener("webglcontextlost", this.alPerder);
    canvas.addEventListener("webglcontextrestored", this.alVolver);
    this.medir();
    for (let i = 0; i < 3; i++) this.sumarCarpa({ piel: [0, 4, 1][i], de: "orilla" });
  }

  crear() {
    const u = this.u, mat = (v, f, o = {}) => new ShaderMaterial({ uniforms: { ...u, ...o.uniforms }, vertexShader: v, fragmentShader: f, side: DoubleSide, depthTest: false, depthWrite: false, transparent: true, premultipliedAlpha: true, blending: NormalBlending, ...o.mas });
    const plano = new PlaneGeometry(1, 1), tira = new PlaneGeometry(1, 0.5, 26, 1);
    const poner = (esc, ...ms) => ms.forEach((m, i) => { m.renderOrder = i; esc.add(m); });
    // ---- 1. Bajo el agua. El canal alfa guarda dónde hay carpa: el agua las tiñe menos que al fondo
    const deSombra = { blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor };
    this.bajo = new Scene();
    const suelo = new Mesh(plano, mat(TODO, `varying vec2 vUv; uniform sampler2D tCantos, tLuz; uniform vec2 uTam; uniform float uS;
      void main(){ vec2 p = vec2(vUv.x, 1. - vUv.y) * uTam; vec3 c = texture2D(tCantos, p / (620. * uS)).rgb;
        float arena = smoothstep(.42, .72, texture2D(tLuz, p / (1500. * uS) + .3).g); c = mix(c, vec3(.62,.66,.55) * (.8 + .4 * dot(c, vec3(.33))), arena * .55);
        gl_FragColor = vec4(c, 0.); }`, { mas: { transparent: false } }));
    suelo.frustumCulled = false;
    const VSOMBRA = `attribute vec4 aSitio; attribute float aAlto; varying vec2 vP; varying vec2 vTam; varying float vAlto; uniform float uS;
      void main(){ float b = (10. + aAlto * 7.) * uS; vTam = aSitio.zw * .5; vP = position.xy * (aSitio.zw + b * 4.); vAlto = b;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(aSitio.xy + aSitio.zw * .5 + vec2(.75, 1.2) * 24. * uS + vP, 0., 1.); }`;
    this.sombras = copias(plano, 64, { aSitio: 4, aAlto: 1 }, mat(VSOMBRA, `varying vec2 vP; varying vec2 vTam; varying float vAlto;
      void main(){ vec2 q = abs(vP) - vTam + 8.; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 8.; gl_FragColor = vec4(vec3(0.), .78 * (1. - smoothstep(-vAlto, vAlto * 1.5, d))); }`, { mas: deSombra }));
    const carpa = { aSitio: 4, aVida: 4, aAire: 2 };
    const FCARPA = `uniform sampler2D tCarpas; uniform vec3 hondo, luz; uniform float noche, uOro, uCapa; varying vec2 vUv; varying vec4 vVida; varying float vAire;
      void main(){ vec4 c = texture2D(tCarpas, vUv) * vAire; c.rgb = mix(c.rgb, hondo * c.a, uCapa > .5 ? 0. : vVida.w * .28);
        c.rgb *= mix(vec3(1.12), luz * .9 + .2, noche * .55); c.rgb += c.a * uOro * vec3(.42,.24,.02); gl_FragColor = c; }`;
    this.pecesSombra = copias(tira, 60, carpa, mat(VERTICE_CARPA, "uniform sampler2D tCarpas; varying vec2 vUv; varying float vAire; void main(){ gl_FragColor = vec4(0., 0., 0., texture2D(tCarpas, vUv).a * .42 * vAire); }", { uniforms: { uDesv: { value: new Vector2(13, 24) }, uCapa: { value: 2 } }, mas: deSombra }));
    this.peces = copias(tira, 60, carpa, mat(VERTICE_CARPA, FCARPA, { uniforms: { uDesv: { value: new Vector2() }, uCapa: { value: 0 } } }));
    this.saltan = copias(tira, 60, carpa, mat(VERTICE_CARPA, FCARPA, { uniforms: { uDesv: { value: new Vector2(0, -26) }, uCapa: { value: 1 } } }));
    // ---- Flora: hojas, lotos y rocas; celda 9 = pétalo, 10 = resplandor del loto de noche
    const VFLORA = `attribute vec4 aSitio; attribute vec4 aTipo; uniform sampler2D tOnda; uniform vec2 uTam; uniform float uT, uS, uFuerza; uniform vec2 uDesv;
      varying vec2 vUv; varying vec4 vTipo; varying vec2 vC; varying float vInc; ${GIRA} ${LEE_ONDA}
      void main(){ vec2 c = aSitio.xy, o = leeOnda(tOnda, vec2(c.x, uTam.y - c.y) / uTam); float suelta = aTipo.z;
        c += (o * 26. + vec2(sin(uT * .5 + aTipo.y), cos(uT * .37 + aTipo.y * 1.7)) * 3. * uFuerza) * suelta * uS;
        vec2 q = c + gira(vec2(position.x, -position.y), aSitio.z + (sin(uT * .31 + aTipo.y) * .05 + o.x * .25) * suelta) * aSitio.w * aTipo.w * (1. + (o.x + o.y) * .06 * suelta) + uDesv * uS * (suelta > .5 ? 1. : .55);
        vC = position.xy; vTipo = aTipo; vInc = (o.x + o.y);
        vUv = (vec2(mod(aTipo.x, 3.), 2. - floor(aTipo.x / 3. + .01)) + uv) / 3.; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 0., 1.); }`;
    this.floraSombra = copias(plano, 90, { aSitio: 4, aTipo: 4 }, mat(VFLORA, "uniform sampler2D tFlora; varying vec2 vUv; varying vec4 vTipo; void main(){ if (vTipo.x > 8.5) discard; gl_FragColor = vec4(0., 0., 0., texture2D(tFlora, vUv).a * .55); }", { uniforms: { uDesv: { value: new Vector2(15, 26) } }, mas: deSombra }));
    poner(this.bajo, suelo, this.floraSombra, this.sombras, this.pecesSombra, this.peces);
    // ---- 2. Ondas
    this.aguas = new Scene();
    this.anillos = copias(plano, 40, { aSitio: 4 }, mat(`attribute vec4 aSitio; varying vec2 vP; varying vec4 vS; uniform float uS;
      void main(){ vS = aSitio; vP = position.xy * 2. * (aSitio.z + 60. * uS); gl_Position = projectionMatrix * modelViewMatrix * vec4(aSitio.xy + vP, 0., 1.); }`,
      `varying vec2 vP; varying vec4 vS; uniform float uS;
      void main(){ float r = length(vP), d = (r - vS.z) / (15. * uS), h = exp(-d * d * .55) * cos(d * 1.9) * vS.w; vec2 g = vP / max(r, 1.) * h * smoothstep(0., 14. * uS, r); gl_FragColor = vec4(max(g.x, 0.), max(-g.x, 0.), max(g.y, 0.), max(-g.y, 0.)); }`,
      { mas: { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor } }));
    this.aguas.add(this.anillos);
    // ---- 3. El agua y lo que flota
    this.encima = new Scene();
    const agua = new Mesh(plano, mat(TODO, `varying vec2 vUv; uniform sampler2D tFondo, tOnda, tLuz; uniform vec2 uTam; uniform float uT, uS, uFuerza, red, noche, uOro, uEntra; uniform vec3 claro, hondo, sol, cielo, luz; ${LEE_ONDA}
      void main(){ vec2 p = vec2(vUv.x, 1. - vUv.y) * uTam / uS;
        vec2 o = leeOnda(tOnda, vUv), n = o * 1.15;
        n += uFuerza * .055 * vec2(cos(p.x * .021 + p.y * .013 + uT * .9) + .8 * cos(p.x * -.017 + p.y * .033 + uT * 1.25) + .5 * cos(p.x * .061 + p.y * .021 - uT * 1.7),
          cos(p.x * .012 + p.y * .024 + uT * .8) + .8 * cos(p.x * .029 - p.y * .018 - uT * 1.1) + .5 * cos(p.x * -.02 + p.y * .058 + uT * 1.5));
        vec4 f = texture2D(tFondo, vUv + vec2(n.x, -n.y) * 13. * uS / uTam); vec3 c = f.rgb;
        float bajio = texture2D(tLuz, p / 1300. + .1).g; vec2 v = vUv - .5; float hon = clamp(.30 + dot(v, v) * 1.15 + (.5 - bajio) * .9, 0., 1.);
        c *= mix(claro * 1.18, hondo * 1.35 + .06, hon); c = mix(c, hondo, .16 + hon * .30); c = mix(c, f.rgb * mix(vec3(1.06), hondo + .55, .18 + noche * .25), f.a * .88);
        vec2 k = p + n * 26.; float r1 = texture2D(tLuz, k / 330. + vec2(.013, .009) * uT).r, r2 = texture2D(tLuz, k / 270. - vec2(.011, .014) * uT + .37).r, red2 = min(r1, r2) + .35 * r1 * r2;
        c += sol * red2 * red * (1. - hon * .5) * (1. - f.a * .55) * (.12 + c * .8);
        float nube = smoothstep(.45, .85, texture2D(tLuz, p / 1700. + n * .05 + vec2(.0035, .002) * uT).g); c = mix(c, cielo * mix(1., .55, noche), nube * mix(.20, .10, noche));
        float lomo = dot(n, vec2(-.62, -.78)); c += cielo * max(lomo, 0.) * .42; c *= 1. - max(-lomo, 0.) * .5;
        c += sol * pow(max(0., lomo * 1.9 + .02), 5.) * .9; c += vec3(1.,.72,.25) * uOro * (.10 + red2 * .5);
        c *= 1. - dot(v, v) * mix(.35, .75, noche); c = mix(hondo * .8, c, uEntra); gl_FragColor = vec4(c, 1.); }`, { mas: { transparent: false } }));
    agua.frustumCulled = false;
    this.flotan = copias(plano, 90, { aSitio: 4, aTipo: 4 }, mat(VFLORA, `uniform sampler2D tFlora; uniform vec3 luz; uniform float noche, uEntra; varying vec2 vUv, vC; varying vec4 vTipo; varying float vInc;
      void main(){ vec4 c;
        if (vTipo.x > 9.5) { float d = length(vC) * 2.; gl_FragColor = vec4(vec3(1.,.62,.24) * pow(max(0., 1. - d), 2.2) * noche * .85 * uEntra, 0.); return; }
        if (vTipo.x > 8.5) { vec2 q = vC * 2.; float a = q.y * .5 + .5, w = .62 * sin(3.14 * pow(clamp(a, 0., 1.), .7)); float m = smoothstep(0., .1, w - abs(q.x)); vec3 t = mix(vec3(1.,.93,.92), vec3(1.,.62,.74), a) * (1. - .18 * abs(q.x)); c = vec4(t * m, m) * .96; }
        else c = texture2D(tFlora, vUv);
        float loto = step(2.5, vTipo.x) * step(vTipo.x, 5.5); vec3 dia = mix(vec3(1.), luz, .55 + noche * .45);
        c.rgb *= mix(dia, vec3(1.25,.95,.72), loto * noche * .8) * (1. + clamp(vInc, -.4, .6) * .5); gl_FragColor = c * uEntra; }`, { uniforms: { uDesv: { value: new Vector2() } } }));
    this.salpica = copias(plano, 70, { aSitio: 4 }, mat("attribute vec4 aSitio; varying vec2 vP; varying float vA; void main(){ vP = position.xy * 2.; vA = aSitio.w; gl_Position = projectionMatrix * modelViewMatrix * vec4(aSitio.xy + position.xy * aSitio.z, 0., 1.); }",
      "varying vec2 vP; varying float vA; uniform vec3 cielo; void main(){ float d = length(vP), m = 1. - smoothstep(.75, 1., d), b = 1. - smoothstep(0., .55, length(vP + vec2(.3, .3))); gl_FragColor = vec4(mix(cielo * .75, vec3(1.), b) * m, m * .8) * vA; }"));
    poner(this.encima, agua, this.flotan, this.saltan, this.salpica);
    this.rtOnda = new WebGLRenderTarget(256, 256, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, format: RGBAFormat });
    this.rtFondo = new WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
    u.tOnda.value = this.rtOnda.texture; u.tFondo.value = this.rtFondo.texture;
  }

  // ---------------------------------------------------------------- Tamaño y plantas
  medir() {
    const w = innerWidth, h = innerHeight;
    if (!w || !h) return;
    const vieja = this.w ? { w: this.w, h: this.h } : null;
    this.w = w; this.h = h;
    this.s = Math.max(0.52, Math.min(1.25, Math.sqrt(w * h) / 1080));
    this.u.uS.value = this.s;
    this.u.uTam.value.set(w, h);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, this.nitidez));
    this.renderer.setSize(w, h, false);
    const k = Math.min(1, this.nitidez * 0.8);
    this.rtFondo.setSize(Math.round(w * k), Math.round(h * k));
    this.camara.right = w; this.camara.bottom = h; this.camara.updateProjectionMatrix();
    if (vieja) for (const c of this.carpas) { c.x *= w / vieja.w; c.y *= h / vieja.h; }
    this.plantar();
    this.pedir();
  }

  /** Hojas, rocas y lotos en las orillas (siempre las mismas para cada tamaño); los lotos se abren con el progreso. */
  plantar() {
    const { w, h, s } = this, r = azar(23), alto = h > w, P = [], u = Math.min(1, s * 1.05);
    const pon = (tipo, x, y, tam, o = {}) => P.push({ tipo, x, y, rot: r() * 6.28, tam: tam * u, fase: r() * 6.28, suelta: tipo > 5 && tipo < 9 ? 0 : 1, ...o });
    const mata = (x, y, dx, dy, n) => {
      for (let i = 0; i < n; i++) pon(Math.floor(r() * 3), x + dx * u * (i * 74 + r() * 30) + (r() - 0.5) * 60 * u, y + dy * u * (i * 52 + r() * 40) + (r() - 0.5) * 50 * u, 105 + r() * 78);
    };
    // Rocas en dos esquinas opuestas, matas en las otras; en vertical, más pegadas al borde
    pon(6, w - 26 * u, h - 30 * u, 330); pon(8, w - 250 * u, h + 14 * u, 210); pon(7, 10 * u, alto ? 74 : 86, 270);
    mata(w - 70 * u, alto ? 84 : 96, -1, 0.35, alto ? 3 : 5); mata(60 * u, h - 46 * u, 1, -0.42, alto ? 3 : 5);
    mata(w - 40 * u, h - 230 * u, -0.25, -0.8, 3); mata(26 * u, 250 * u, 0.12, 0.9, 3);
    const L = [[w - 120 * u, alto ? 102 : 128, 0, 118], [w - 300 * u, alto ? 80 : 84, 2, 86], [104 * u, h - 74 * u, 1, 122], [266 * u, h - 52 * u, 0, 96], [w - 52 * u, h - 330 * u, 0, 100], [40 * u, 356 * u, 1, 92]];
    L.forEach(([x, y, t, tam], i) => { pon(3 + t, x, y, tam, { loto: true, umbral: i < 3 ? 0 : (i - 2) / 5 }); });
    for (let i = 0; i < (this.movil ? 9 : 16); i++) pon(9, r() * w, r() * h, 15 + r() * 10, { petalo: true, vx: 3 + r() * 6, vy: 2 + r() * 4 });
    this.nuevas = (this.nuevas || []).filter(() => false);
    this.flora = P;
  }

  /** Una planta nueva brota en el agua que ha quedado libre. */
  brotar(x, y, tipo = 0) { if (this.flora.length < 84) this.flora.push({ tipo, x, y, rot: this.azar() * 6.28, tam: (tipo > 2 ? 84 : 96) * Math.min(1, this.s * 1.05), fase: this.azar() * 6, suelta: 1, nace: 0, loto: tipo > 2, umbral: 0 }); }

  // ---------------------------------------------------------------- Órdenes del juego
  /** Sombras de las fichas que flotan: [{ x, y, w, h, z }] en px de la ventana. */
  ponerFichas(lista) {
    const { aSitio, aAlto } = this.sombras.datos, n = Math.min(lista.length, this.sombras.tope);
    for (let i = 0; i < n; i++) { const f = lista[i]; aSitio.setXYZW(i, f.x, f.y, f.w, f.h); aAlto.setX(i, f.z || 0); }
    this.sombras.cuantas(n);
    this.cajas = lista;
    this.pedir();
  }

  onda(x, y, fuerza = 0.5, retraso = 0) {
    if (this.quieto) return;
    if (this.ondas.length > 38) this.ondas.shift();
    this.ondas.push({ x, y, f: fuerza, t: -retraso });
    this.pedir();
  }

  /** El dedo toca el agua: onda y las carpas cercanas se asustan. */
  tocar(x, y) {
    this.onda(x, y, 0.55);
    for (const c of this.carpas) { const d = Math.hypot(c.x - x, c.y - y), R = 190 * this.s; if (d < R) { c.huye = 1 - d / R; c.rumbo = Math.atan2(c.y - y, c.x - x); } }
  }

  chapuzon(x, y, f = 1) {
    if (this.quieto) return;
    this.onda(x, y, 0.95 * f); this.onda(x, y, 0.7 * f, 0.13); this.onda(x, y, 0.5 * f, 0.3);
    for (let i = 0; i < 16 * f; i++) { const a = this.azar() * 6.28, v = (50 + this.azar() * 130) * this.s * f; this.gotas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 0, vz: (150 + this.azar() * 170) * this.s, r: (3 + this.azar() * 6) * this.s, t: 0 }); }
  }

  sumarCarpa({ piel = 0, x, y, de, id } = {}) {
    if (this.carpas.length >= 58) return null;
    const r = this.azar, orilla = de === "orilla";
    const c = {
      id, piel: piel % PIELES, x: x ?? (r() < 0.5 ? -60 : this.w + 60), y: y ?? this.h * (0.2 + r() * 0.6), rumbo: r() * 6.28, giro: 0, fase: r() * 6, vel: 0, pide: 0,
      prof: 0.15 + r() * 0.75, tam: (158 + r() * 54) * this.s, ritmo: 0.8 + r() * 0.5, deriva: r() * 100, edad: orilla || this.quieto ? 1 : 0, alto: 0, impulso: orilla ? 0 : 1,
    };
    c.ang = c.rumbo;
    if (this.quieto && x == null) { c.x = this.w * (0.1 + r() * 0.8); c.y = this.h * (0.15 + r() * 0.75); }
    this.carpas.push(c);
    this.pedir();
    return c;
  }

  quitarCarpa(id) { this.carpas = this.carpas.filter((c) => c.id == null || c.id !== id); this.pedir(); }
  /** Partida nueva: solo quedan las tres carpas de la casa. */
  vaciar() { this.carpas = this.carpas.filter((c) => c.id == null); this.flora = this.flora.filter((f) => f.nace == null); this.ronda = null; this.progreso = 0; this.metaOro = 0; this.pedir(); }
  florecer(p) { this.progreso = p; this.pedir(); }

  /** Una carpa cercana salta fuera del agua. */
  saltar(c = this.carpas[Math.floor(this.azar() * this.carpas.length)]) {
    if (!c || c.salto != null || this.quieto) return;
    c.salto = 0;
    this.chapuzon(c.x, c.y, 0.6);
  }

  /** Fin de partida: todas las carpas, doradas, giran en fila alrededor de la figura y van saltando. */
  fiesta(caja) { this.ronda = { ...caja, t: 0, toca: 0.9 }; this.metaOro = 1; this.pedir(); }

  ambiente(id) { const a = AMBIENTES[id] || AMBIENTES.patio; if (a === this.meta) return; this.meta = a; if (this.quieto) this.ponerLuz(1); this.pedir(); }
  ponerLuz(k) {
    for (const n of NUMEROS) this.u[n].value += (this.meta[n] - this.u[n].value) * k;
    for (const n of COLORES) this.u[n].value.lerp(col(this.meta[n]), k);
  }

  // ---------------------------------------------------------------- Vida
  nadar(c, dt, i) {
    const { w, h, s } = this, ro = this.ronda;
    let vel = (26 + c.ritmo * 20) * s;
    c.edad = Math.min(1, c.edad + dt * 1.6);
    c.impulso = Math.max(0, c.impulso - dt * 0.6);
    c.huye = Math.max(0, (c.huye || 0) - dt * 0.9);
    let quiere = c.rumbo;
    if (ro) {
      const n = this.carpas.length, a = ro.t * 0.62 + (i / n) * 6.283, X = ro.x + Math.cos(a) * ro.rx, Y = ro.y + Math.sin(a) * ro.ry, d = Math.hypot(X - c.x, Y - c.y);
      quiere = Math.atan2(Y - c.y, X - c.x);
      vel = Math.min(420 * s, 60 * s + d * 1.6);
    } else {
      c.deriva += dt;
      c.rumbo += (Math.sin(c.deriva * 0.7) + Math.sin(c.deriva * 0.31 + c.fase0 || 0)) * 0.35 * dt;
      const m = 40 * s, bx = c.x < m ? 1 : c.x > w - m ? -1 : 0, by = c.y < m + 40 ? 1 : c.y > h - m ? -1 : 0;
      if (bx || by) c.rumbo = Math.atan2(by || Math.sin(c.rumbo) * 0.4, bx || Math.cos(c.rumbo) * 0.4);
      for (const o of this.carpas) { // no se amontonan
        if (o === c) continue;
        const dx = c.x - o.x, dy = c.y - o.y, d2 = dx * dx + dy * dy, R = 74 * s;
        if (d2 < R * R && d2 > 1) c.rumbo += Math.sin(Math.atan2(dy, dx) - c.rumbo) * dt * 1.4;
      }
      quiere = c.rumbo;
      vel *= 1 + c.impulso * 4 + c.huye * 5;
    }
    const dif = Math.atan2(Math.sin(quiere - c.ang), Math.cos(quiere - c.ang)), tope = (ro ? 5 : 1.5 + c.huye * 6 + c.impulso * 3) * dt, da = Math.max(-tope, Math.min(tope, dif * Math.min(1, dt * 4)));
    c.ang += da;
    c.giro += (Math.max(-0.75, Math.min(0.75, (-da / Math.max(dt, 0.001)) * 0.42)) - c.giro) * Math.min(1, dt * 5);
    c.vel += (vel - c.vel) * Math.min(1, dt * 3);
    c.fase += dt * (2.6 + (c.vel / s) * 0.055);
    if (c.salto != null) {
      c.salto += dt / 0.95;
      c.alto = Math.sin(Math.PI * Math.min(1, c.salto));
      c.vel = Math.max(c.vel, 190 * s);
      if (c.salto >= 1) { c.salto = null; c.alto = 0; this.chapuzon(c.x, c.y, 0.75); }
    }
    c.x += Math.cos(c.ang) * c.vel * dt;
    c.y += Math.sin(c.ang) * c.vel * dt;
  }

  avanzar(dt) {
    const u = this.u, r = this.azar;
    this.tiempo += dt;
    u.uT.value = this.tiempo;
    u.uEntra.value = Math.min(1, u.uEntra.value + dt * 1.6);
    this.ponerLuz(1 - Math.exp(-dt * 2.2));
    u.uOro.value += ((this.metaOro || 0) - u.uOro.value) * (1 - Math.exp(-dt * 1.5));
    if (this.ronda) {
      this.ronda.t += dt;
      this.ronda.toca -= dt;
      if (this.ronda.toca < 0) { this.ronda.toca = this.ronda.t < 9 ? 0.42 : 1.8; this.saltar(); }
    }
    this.carpas.forEach((c, i) => this.nadar(c, dt, i));
    for (const o of this.ondas) o.t += dt;
    this.ondas = this.ondas.filter((o) => o.t < 2.4);
    for (const g of this.gotas) { g.t += dt; g.x += g.vx * dt; g.y += g.vy * dt; g.vz -= 620 * this.s * dt; g.z += g.vz * dt; if (g.z < 0 && g.t > 0.05) { g.fin = true; if (r() < 0.3) this.onda(g.x, g.y, 0.16); } }
    this.gotas = this.gotas.filter((g) => !g.fin);
    // De vez en cuando una carpa sube a respirar
    this.burbuja = (this.burbuja ?? 2) - dt;
    if (this.burbuja < 0 && this.carpas.length) { this.burbuja = 1.6 + r() * 2.6; const c = this.carpas[Math.floor(r() * this.carpas.length)]; this.onda(c.x + Math.cos(c.ang) * c.tam * 0.4, c.y + Math.sin(c.ang) * c.tam * 0.4, 0.26); }
    for (const f of this.flora) {
      if (f.petalo) { f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * 0.12; if (f.x > this.w + 20) f.x = -20; if (f.y > this.h + 20) f.y = -20; }
      if (f.nace != null) f.nace = Math.min(1, f.nace + dt * 0.9);
      if (f.loto) { const meta = this.progreso >= f.umbral ? 1 : 0.42; f.abre = (f.abre ?? meta) + (meta - (f.abre ?? meta)) * (1 - Math.exp(-dt * 2)); }
    }
  }

  volcar() {
    const peces = [this.peces, this.pecesSombra, this.saltan];
    this.carpas.forEach((c, i) => {
      const k = c.edad * (2 - c.edad);
      for (const m of peces) {
        m.datos.aSitio.setXYZW(i, c.x, c.y, c.ang, c.tam * (0.35 + 0.65 * k) * (1.06 - c.prof * 0.22));
        m.datos.aVida.setXYZW(i, c.piel, c.fase, c.giro, c.prof);
        m.datos.aAire.setXY(i, c.alto, k);
      }
    });
    peces.forEach((m) => m.cuantas(this.carpas.length));
    let n = 0;
    const plantas = [this.flotan, this.floraSombra], echar = (f, tipo, tam, e) => {
      if (n >= 90) return;
      for (const m of plantas) { m.datos.aSitio.setXYZW(n, f.x, f.y, f.rot, tam); m.datos.aTipo.setXYZW(n, tipo, f.fase, f.suelta, e); }
      n++;
    };
    const noche = this.u.noche.value > 0.05;
    for (const f of this.flora) {
      const e = f.nace != null ? 1 - Math.pow(1 - f.nace, 3) * Math.cos(f.nace * 5) : 1;
      if (f.loto && noche) echar(f, 10, f.tam * 3.2, e);
      echar(f, f.loto && (f.abre ?? 1) < 0.6 ? 5 : f.tipo, f.tam, e * (f.loto ? Math.max(0.5, f.abre ?? 1) : 1));
    }
    plantas.forEach((m) => m.cuantas(n));
    let j = 0;
    for (const o of this.ondas) if (o.t > 0) { const k = 1 - o.t / 2.4; this.anillos.datos.aSitio.setXYZW(j++, o.x, o.y, (6 + o.t * 150) * this.s, o.f * k * k * Math.min(1, o.t * 9)); }
    this.anillos.cuantas(j);
    const g = this.gotas.slice(0, 70);
    g.forEach((q, i) => this.salpica.datos.aSitio.setXYZW(i, q.x, q.y - q.z * 0.55, q.r * 2 * (1 + q.z * 0.004), Math.min(1, 1.4 - q.t)));
    this.salpica.cuantas(g.length);
  }

  pintar() {
    const r = this.renderer, c = this.camara;
    this.volcar();
    r.setClearColor(0, 0);
    r.setRenderTarget(this.rtOnda); r.clear(); r.render(this.aguas, c);
    r.setRenderTarget(this.rtFondo); r.render(this.bajo, c);
    r.setRenderTarget(null); r.render(this.encima, c);
  }

  pedir() { if (!this.cuadro && !this.muerto && this.cargado && !this.parado && !document.hidden) this.cuadro = requestAnimationFrame(this.latido); }

  latido = (ahora) => {
    this.cuadro = 0;
    if (this.muerto || this.perdido) return;
    if (this.quieto) { this.u.uEntra.value = 1; this.u.uOro.value = this.metaOro || 0; this.u.uT.value = 40; for (const f of this.flora) { f.nace &&= 1; if (f.nace === 0) f.nace = 1; f.abre = this.progreso >= (f.umbral || 0) ? 1 : 0.42; } this.pintar(); return; }
    // El agua va a 30 imágenes por segundo: se ve fluida y deja libre el aparato para las fichas
    if (this.antes && ahora - this.antes < 30) { this.pedir(); return; }
    const dt = this.antes ? ahora - this.antes : 33;
    this.antes = ahora;
    this.medirRitmo(dt);
    this.avanzar(Math.min(0.066, dt / 1000));
    this.pintar();
    this.pedir();
  };

  /** Aparato lento: menos nitidez en el agua, hasta dos veces. */
  medirRitmo(dt) {
    if (dt > 400) return;
    this.media = (this.media || 33) * 0.95 + dt * 0.05;
    this.vistos = (this.vistos || 0) + 1;
    if (this.vistos > 45 && this.media > 46 && this.nitidez > 0.6) { this.nitidez *= 0.72; this.vistos = 0; this.media = 33; const f = this.flora; this.medir(); this.flora = f; }
  }

  destruir() {
    this.muerto = true;
    cancelAnimationFrame(this.cuadro);
    removeEventListener("resize", this.alCambiar);
    document.removeEventListener("visibilitychange", this.alOcultar);
    this.canvas.removeEventListener("webglcontextlost", this.alPerder);
    this.canvas.removeEventListener("webglcontextrestored", this.alVolver);
    for (const e of [this.bajo, this.aguas, this.encima]) e.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    this.texturas?.forEach((t) => t.dispose());
    this.rtOnda.dispose(); this.rtFondo.dispose();
    this.renderer.dispose();
    soltarContexto(this.renderer);
  }
}
