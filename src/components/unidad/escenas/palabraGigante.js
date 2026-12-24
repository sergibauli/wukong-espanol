// v34 · La palabra gigante de una regla: las letras del infinitivo salen de un lago, la terminación roja tiembla y se va, y de
// la misma agua nace la forma nueva con sus signos. Cada grupo tiene su «variante»: otra cámara, otra luz y otra manera de irse.
// La usa Palabra3D.jsx a través de tres/EscenaBase.jsx, que pone el lienzo, la visibilidad y el único contexto WebGL.
//   valores: { ficha (ver cambios.js), variante, luz: { cielo, alto, tinte, agua, a, b }, toma (sube al pedir «otra vez») }
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { suave } from "../../tres/motor.js";
import letras from "./letras3d.json";

const ALTO = 2.7; // cuerpo de letra
const AIRE = 0.1; // entre letras
const FIN = 7.4; // lo que dura la escena
const IDEA = 5.2; // desde aquí la palabra ya está entera
const lim = (x) => Math.min(1, Math.max(0, x));
const tr = (t, a, d) => lim((t - a) / d);
const mez = (a, b, k) => a + (b - a) * k;
const rebote = (x, k = 1.7) => {
  x = lim(x);
  return 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2;
};
const cae = (x) => (x < 0.6 ? 1 - (x / 0.6) ** 2 : Math.sin(((x - 0.6) / 0.4) * Math.PI) * 0.08); // cae y bota una vez

const AGUA = {
  name: "agua",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 }, fuerza: { value: 1 }, hondo: { value: new T.Color() }, claro: { value: new T.Color() }, ondas: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, -99, 0)) } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 w; varying vec3 ojo;
    void main(){ vUv = textureMatrix * vec4(position,1.); w = (modelMatrix*vec4(position,1.)).xyz; ojo = cameraPosition; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 color, hondo, claro; uniform sampler2D tDiffuse; uniform float t, fuerza; uniform vec4 ondas[8]; varying vec4 vUv; varying vec3 w; varying vec3 ojo;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float olas(vec2 p){ return n(vec2(p.x*.45+t*.22,p.y*2.1+t*.42))*.62+n(vec2(p.x*1.2-t*.3,p.y*5.2+t*.6))*.38; }
    void main(){
      vec2 p=w.xz; float o=olas(p);
      vec2 g=vec2(olas(p+vec2(.12,0.))-o, olas(p+vec2(0.,.06))-o)*vec2(1.1,.8);
      float brillo=0.;
      for(int i=0;i<8;i++){ float q=t-ondas[i].z; if(q<0.||q>4.5) continue; vec2 v=p-ondas[i].xy; float d=length(v)+.001; float a=sin((d-q*3.6)*4.4)*exp(-abs(d-q*3.2)*.75)*exp(-q*.8)*ondas[i].w; g+=v/d*a*.34; brillo+=max(a,0.); }
      float lejos=smoothstep(4.,34.,length(ojo-w));
      vec4 u=vUv; u.xy+=g*u.w*mix(.075,.018,lejos);
      vec3 r=texture2DProj(tDiffuse,u).rgb;
      float f=pow(1.-clamp(normalize(ojo-w).y,0.,1.),2.4);
      vec3 c=mix(hondo,r*mix(vec3(1.),color,.35),clamp((.34+f*.6)*fuerza,0.,.9));
      c+=claro*(smoothstep(.70,.86,o)*.16*(1.-lejos*.6)+brillo*.55);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

// Punto de luz difuso, pintado una vez
function halo(tonos = [[0, "rgba(255,255,255,1)"], [0.25, "rgba(255,255,255,.55)"], [1, "rgba(255,255,255,0)"]]) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  tonos.forEach(([p, x]) => r.addColorStop(p, x));
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}
function cielo(alto, bajo) {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const g = c.getContext("2d");
  const r = g.createLinearGradient(0, 0, 0, 256);
  r.addColorStop(0, alto);
  r.addColorStop(0.72, bajo);
  g.fillStyle = r;
  g.fillRect(0, 0, 4, 256);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
// El palacio se funde con el cielo por arriba y por los lados
function borde() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 256, 128);
  g.globalCompositeOperation = "multiply";
  let r = g.createLinearGradient(0, 0, 0, 40);
  r.addColorStop(0, "#000");
  r.addColorStop(1, "#fff");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 128);
  r = g.createLinearGradient(0, 0, 256, 0);
  r.addColorStop(0, "#000");
  r.addColorStop(0.1, "#fff");
  r.addColorStop(0.9, "#fff");
  r.addColorStop(1, "#000");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 128);
  return new T.CanvasTexture(c);
}

export async function crearPalabra(vista, valores) {
  const { ficha, variante, luz, fondo, mono: srcMono } = valores;
  const carga = new T.TextureLoader();
  const imagen = async (u) => {
    const t = await carga.loadAsync(u);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const [tPal, tMono, tFar] = await Promise.all([imagen(fondo.palacio), imagen(srcMono), imagen(fondo.farol)]);
  const fuente = new FontLoader().parse(letras);

  const escena = new T.Scene();
  escena.background = cielo(luz.alto, luz.cielo);
  escena.environmentIntensity = 0.95;
  escena.fog = new T.Fog(luz.cielo, 24, 70);
  const camara = new T.PerspectiveCamera(32, 16 / 9, 0.1, 160);

  // ---------- El lugar ----------
  const plano = (map, w, h, x, y, z, extra = {}) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true, fog: false, ...extra }));
    m.position.set(x, y, z);
    escena.add(m);
    return m;
  };
  const tHalo = halo();
  const brillo = (color, w, h, x, y, z, opacity) => plano(tHalo, w, h, x, y, z, { color, opacity, blending: T.AdditiveBlending, depthWrite: false });
  tPal.repeat.set(1, 0.865);
  tPal.offset.set(0, 0.135);
  const palacio = plano(tPal, 46, 46 * (940 / 1720) * 0.865, 0, 46 * (940 / 1720) * 0.4325 - 0.35, -18, { color: luz.tinte, alphaMap: borde() });
  brillo(luz.a, 60, 26, 0, 4, -17.5, 0.34);
  const astro = brillo(luz.b, 20, 20, 10, 15, -19, 0.42);

  // Farolillos que cuelgan delante, recortados de la lámina del nivel
  const faroles = [[-9.5, -4.5, 1], [9.8, -5.5, 0.9], [-6.2, -9, 0.75], [6.4, -10, 0.7], [-14, -8, 0.9], [14.5, -8, 1]].map(([x, z, k], i) => {
    const g = new T.PlaneGeometry(1.55 * k, 7.9 * k);
    g.translate(0, -3.95 * k, 0);
    const uv = g.attributes.uv;
    for (let j = 0; j < 4; j++) uv.setXY(j, mez(0.04, 0.128, uv.getX(j)), mez(0.485, 1, uv.getY(j)));
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tFar, transparent: true, fog: false, color: 0xffd9b0, depthWrite: false }));
    m.position.set(x, 10.6 + (i % 3) * 0.7, z);
    const l = new T.Mesh(new T.PlaneGeometry(4.6 * k, 4.6 * k), new T.MeshBasicMaterial({ map: tHalo, color: 0xff7a35, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    l.position.set(0, -5.9 * k, 0.05);
    m.add(l);
    m.userData.fase = i * 1.7;
    escena.add(m);
    return m;
  });

  // ---------- Las letras ----------
  // Oro batido: claro arriba, una franja honda a media altura y otra vez claro; encima, un destello que cruza la palabra entera
  const batido = document.createElement("canvas");
  batido.width = 4;
  batido.height = 256;
  const gb = batido.getContext("2d");
  const rb = gb.createLinearGradient(0, 0, 0, 256);
  [[0, "#fff6cf"], [0.2, "#ffdf7e"], [0.45, "#ffc23c"], [0.6, "#d9780f"], [0.68, "#ffb52e"], [0.86, "#ffd768"], [1, "#e08a18"]].forEach(([p, c]) => rb.addColorStop(p, c));
  gb.fillStyle = rb;
  gb.fillRect(0, 0, 4, 256);
  const tOro = new T.CanvasTexture(batido);
  tOro.colorSpace = T.SRGBColorSpace;
  tOro.wrapS = tOro.wrapT = T.RepeatWrapping;
  tOro.repeat.set(1, 1 / (ALTO * 0.82));
  const barrido = { value: -99 };
  const brilla = (m) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.barrido = barrido;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSitio;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSitio = (modelMatrix * vec4(position, 1.)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSitio; uniform float barrido;").replace("#include <opaque_fragment>", "float raya = vSitio.x + vSitio.y * .45 - barrido; outgoingLight += vec3(1., .86, .5) * (smoothstep(.55, 0., abs(raya)) * .95 + smoothstep(.12, 0., abs(raya + .95)) * .6);\n#include <opaque_fragment>");
    };
    return m;
  };
  const oro = [brilla(new T.MeshPhysicalMaterial({ map: tOro, color: 0xffffff, metalness: 0.7, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x3a1500, emissiveIntensity: 0.35 })), new T.MeshStandardMaterial({ color: 0xb4520c, metalness: 1, roughness: 0.28, emissive: 0x2a0600 })];
  const laca = [new T.MeshPhysicalMaterial({ color: 0xe3122f, metalness: 0.1, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x5a0010, emissiveIntensity: 0.8 }), new T.MeshStandardMaterial({ color: 0x7a0318, metalness: 0.25, roughness: 0.28, emissive: 0x240006 })];
  const geos = new Map();
  const sitio = new T.Group();
  escena.add(sitio);
  const ancho = (c) => (c === " " ? ALTO * 0.32 : (fuente.data.glyphs[c].ha / fuente.data.resolution) * ALTO + AIRE);
  // Cada letra gira alrededor de su base, en el centro
  const pieza = (c, mat) => {
    if (!geos.has(c)) {
      const g = new TextGeometry(c, { font: fuente, size: ALTO, depth: 0.95, curveSegments: 9, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.055, bevelSegments: 4 });
      g.translate(-(ancho(c) - AIRE) / 2, 0, -0.45);
      geos.set(c, g);
    }
    const m = new T.Mesh(geos.get(c), mat);
    m.castShadow = m.receiveShadow = true;
    sitio.add(m);
    return m;
  };
  const { de, corte, previa, forma, ini, fin } = ficha;
  const coloca = (texto) => {
    const total = [...texto].reduce((a, c) => a + ancho(c), 0) - AIRE;
    let x = -total / 2;
    return { total, xs: [...texto].map((c) => ((x += ancho(c)), x - (ancho(c) + AIRE) / 2)) };
  };
  const antes = coloca(de);
  const final = `${ini}${previa ? `${previa} ` : ""}${forma}${fin}`;
  const despues = coloca(final);
  const base = ini.length + (previa ? previa.length + 1 : 0); // dónde empieza el verbo en la forma nueva
  const raiz = [...de.slice(0, corte)].map((c, i) => {
    const otra = forma[i] !== c;
    return { a: pieza(c, oro), b: otra ? pieza(forma[i], oro) : null, x0: antes.xs[i], x1: despues.xs[base + i], i };
  });
  const cola = [...de.slice(corte)].map((c, i) => ({ a: pieza(c, laca), x: antes.xs[corte + i], i }));
  const nueva = [...forma.slice(corte)].map((c, i) => ({ a: pieza(c, oro), x: despues.xs[base + corte + i], i }));
  const signos = [];
  [...ini].forEach((c, i) => signos.push({ a: pieza(c, oro), x: despues.xs[i], t: 4.55 }));
  [...(previa || "")].forEach((c, i) => signos.push({ a: pieza(c, laca), x: despues.xs[ini.length + i], t: 2.75 + i * 0.14, no: true }));
  [...fin].forEach((c, i) => signos.push({ a: pieza(c, oro), x: despues.xs[final.length - fin.length + i], t: 4.8 + i * 0.12 }));
  if (previa) signos.forEach((s) => !s.no && (s.t += 0.1));
  const xCola = cola.length ? cola[cola.length - 1].x : antes.total / 2;
  const largo = Math.max(antes.total, despues.total);

  const resplandor = brillo(luz.a, 1, 1, 0, 1.2, -1.6, 0);
  const estrellas = [0.12, 0.46, 0.83].map((p, i) => {
    const e = brillo(0xfff3c8, 1, 1, mez(-despues.total / 2, despues.total / 2, p), [2.1, 1.5, 2.2][i], 0.75, 0);
    return e;
  });

  // Wukong, de pie en el agua
  const wukong = plano(tMono, 3.55, 4.1, 0, 2, -1.4, { color: 0xf0dcd8, alphaTest: 0.02 });

  // Su nube (solo en vertical)
  const nubeMono = new T.Group();
  const algodon = new T.MeshStandardMaterial({ color: 0xffe9c4, roughness: 0.55, metalness: 0.05, emissive: luz.b, emissiveIntensity: 0.28 });
  [[0, 0, 0.62], [-0.8, -0.06, 0.48], [0.82, -0.05, 0.5], [-1.45, -0.14, 0.32], [1.5, -0.12, 0.34], [0.35, 0.05, 0.5], [2, -0.2, 0.18]].forEach(([x, y, r]) => {
    const b = new T.Mesh(new T.SphereGeometry(r, 20, 14), algodon);
    b.position.set(x, y, 0);
    b.scale.set(1.15, 0.72, 0.7);
    nubeMono.add(b);
  });
  escena.add(nubeMono);

  // Gotas: salen del punto del golpe y vuelven al agua
  const N = 240;
  const gotas = Array.from({ length: N }, () => {
    const a = Math.random() * 6.283;
    const v = 0.6 + Math.random() * 2.7;
    return [Math.cos(a) * v, 2.6 + Math.random() * 6.2, Math.sin(a) * v * 0.7, 0.4 + Math.random() * 0.9];
  });
  const gota = new T.InstancedMesh(new T.IcosahedronGeometry(0.075, 1), new T.MeshStandardMaterial({ color: 0xffe2b0, metalness: 0.2, roughness: 0.08, emissive: luz.b, emissiveIntensity: 0.5 }), N);
  gota.frustumCulled = false;
  gota.count = 0;
  escena.add(gota);
  const M = new T.Matrix4();

  // Pavesas doradas en el aire
  const P = 70;
  const pav = Array.from({ length: P }, () => [(Math.random() - 0.5) * 30, Math.random() * 9, -8 + Math.random() * 12, Math.random() * 6]);
  const gp = new T.BufferGeometry();
  gp.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(P * 3), 3));
  const pavesas = new T.Points(gp, new T.PointsMaterial({ map: tHalo, color: 0xffc56a, size: 0.26, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }));
  pavesas.frustumCulled = false;
  escena.add(pavesas);

  // ---------- El agua ----------
  const agua = new Reflector(new T.PlaneGeometry(160, 80), { shader: AGUA, color: luz.a, textureWidth: 640, textureHeight: 400, multisample: 0, clipBias: 0.003 });
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(0, 0, 21);
  const U = agua.material.uniforms;
  U.hondo.value.set(luz.agua);
  U.claro.value.set(luz.b);
  escena.add(agua);

  // ---------- Las luces ----------
  const foco = new T.SpotLight(0xffe6c0, 230, 70, 0.55, 0.65);
  foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024);
  foco.shadow.bias = -0.0005;
  foco.shadow.normalBias = 0.02;
  escena.add(foco, foco.target);
  const la = new T.PointLight(luz.a, 260, 44);
  const lb = new T.PointLight(luz.b, 170, 34);
  // De frente, para que las letras de los lados no se queden a oscuras
  const frente = new T.DirectionalLight(0xfff0d0, 1.5);
  frente.position.set(-3, 6, 20);
  escena.add(la, lb, frente, new T.AmbientLight(luz.a, 0.35));

  // ---------- Encuadre ----------
  const E = { D: 20, sy: 1, cx: 0, mira: 1.6, vertical: false };
  const redim = (W, H) => {
    const asp = W / H;
    E.vertical = asp < 1.15;
    E.sy = E.vertical ? 1.5 : 1.12;
    camara.fov = E.vertical ? 40 : 30;
    const tan = Math.tan((camara.fov * Math.PI) / 360);
    const conMono = E.vertical ? largo + 1.1 : largo + 4.4;
    const porAncho = conMono / (E.vertical ? 0.87 : 0.84) / (2 * tan * asp);
    const porAlto = (ALTO * 0.8 * E.sy) / (E.vertical ? 0.3 : 0.4) / (2 * tan);
    E.D = Math.max(porAncho, porAlto) + 1.4;
    E.cx = E.vertical ? 0 : 1.75;
    E.mira = E.vertical ? 1.9 : 1.75 * (E.D / 19) ** 0.6;
    sitio.scale.y = E.sy;
    wukong.position.set(E.vertical ? largo * 0.17 : largo / 2 + 2.15, 0, E.vertical ? -1.6 : -0.6);
    wukong.scale.setScalar(E.vertical ? 1.02 : Math.min(1.25, 0.86 + E.D / 90));
    // En vertical no cabe al lado: mira la palabra desde su nube, por encima
    E.sube = E.vertical ? ALTO * E.sy + 1.15 : 0;
    nubeMono.visible = E.vertical;
    U.fuerza.value = E.vertical ? 0.34 : 1;
    resplandor.scale.set(largo * 1.5, 7.5, 1);
    foco.position.set(-largo * 0.8, 12, 13);
    foco.target.position.set(0.5, 0.5, 0);
    la.position.set(largo * 0.95, 5, -4);
    lb.position.set(-largo * 0.95, 3, -3);
    agua.getRenderTarget().setSize(Math.min(960, Math.round(W * 0.55)), Math.min(960, Math.round(H * 0.55)));
    palacio.scale.setScalar(E.vertical ? 0.84 : 1);
    palacio.position.y = 46 * (940 / 1720) * 0.4325 * palacio.scale.y - 0.35;
    astro.position.x = E.vertical ? 5 : 11;
  };

  // De dónde viene la cámara en cada variante: [lado, alto, cerca] en fracciones de la distancia
  const TOMAS = [
    { de: [-0.34, 0.045, 0.94], a: [-0.05, 0.1, 1] },
    { de: [0.05, 0.62, 1.02], a: [0.06, 0.1, 1] },
    { de: [0.46, 0.13, 0.86], a: [0.08, 0.1, 1] },
    { de: [-0.06, 0.05, 0.52], a: [-0.06, 0.1, 1] },
    { de: [-0.42, 0.34, 1], a: [0.03, 0.09, 1] },
    { de: [0.02, 0.07, 1.22], a: [-0.04, 0.12, 1] },
  ];
  const toma = TOMAS[variante % TOMAS.length];

  // Cuándo y dónde golpea algo el agua: [x, z, segundo, fuerza]
  const golpes = [];
  raiz.forEach((l) => golpes.push([l.x0, 0.2, 0.2 + l.i * 0.12, 0.35]));
  const T0 = 2.75; // la terminación se va
  const caidas = [T0 + 0.78, T0 + 0.5, T0 + 0.95, T0 + 0.62, 0, T0 + 0.8];
  const modo = previa ? 5 : variante % 5;
  if (modo !== 4) cola.forEach((l) => golpes.push([l.x + [1.1, 0, 3.4, 0, 0, 1.6][modo], [0.4, 0.2, 2.6, -1.4, 0, 0.6][modo], caidas[modo] + l.i * 0.14, 1.15]));
  if (previa) golpes.push([signos.find((s) => s.no).x + 1, 0.3, 3.05, 0.9]);
  nueva.forEach((l) => golpes.push([l.x, 0.3, 3.75 + l.i * 0.14, 0.7]));
  const gordo = [...golpes].filter((g) => g[3] > 1).sort((a, b) => a[2] - b[2])[0] || golpes[golpes.length - 1];

  let t = vista.quieto ? FIN : 0; // segundos de la escena; espera en 0 hasta que se llega a ella (toma > 0)
  let reloj = 0;
  let tomaN = valores.toma;
  let raton = 0;
  let ratonX = 0;

  let calma = 0;
  let luego = 0;
  let antesMs = 0;
  // Si el equipo no puede, primero menos puntos; si aun así va a tirones, la versión en papel
  let cuadros = 0;
  let suma = 0;
  let grado = 0;
  const medir = (ms) => {
    if (++cuadros <= 3) return;
    suma += Math.min(400, ms);
    const m = cuadros - 3;
    const media = suma / m;
    if ((m >= 4 && media > 170) || (grado && m >= 14 && media > 62)) valores.alLento?.(2);
    else if (!grado && m >= 14 && media > 40) {
      grado = 1;
      cuadros = suma = 0;
      valores.alLento?.(1);
    }
  };

  const gira = (m, x, a) => {
    m.position.x = x;
    m.rotation.y = a;
  };
  const poner = () => {
    U.t.value = reloj;
    // Las ocho últimas ondas
    const vivas = golpes.filter((g) => t >= g[2]).sort((a, b) => b[2] - a[2]);
    for (let i = 0; i < 8; i++) {
      const g = vivas[i];
      U.ondas.value[i].set(g ? g[0] : 0, g ? g[1] : 0, g ? reloj - (t - g[2]) : -99, g ? g[3] : 0);
    }
    const pasa = suave(tr(t, previa ? 2.6 : 3.45, 0.7)); // la raíz se recoloca
    for (const l of raiz) {
      const e = rebote(tr(t, 0.2 + l.i * 0.12, 0.85));
      const y = -3.6 * (1 - e) + Math.sin(reloj * 1.3 + l.i * 0.7) * 0.02;
      const x = mez(l.x0, l.x1, pasa);
      const v = suave(tr(t, 3.95 + l.i * 0.05, 0.65));
      const salto = Math.sin(tr(t, 4.95 + l.i * 0.06, 0.45) * Math.PI) * 0.34;
      l.a.position.y = y + salto;
      if (l.b) {
        l.a.visible = v < 0.5;
        l.b.visible = v >= 0.5;
        l.b.position.y = y + salto;
        gira(l.a, x, v * Math.PI);
        gira(l.b, x, (v - 1) * Math.PI);
      } else gira(l.a, x, 0);
    }
    for (const l of cola) {
      const e = rebote(tr(t, 0.2 + (corte + l.i) * 0.12, 0.85));
      const m = l.a;
      const temor = suave(tr(t, 2.05, 0.45)) * (t < T0 + l.i * 0.12 ? 1 : 0);
      m.position.set(l.x + Math.sin(t * 61 + l.i) * 0.02 * temor, -3.6 * (1 - e) + Math.abs(Math.sin(t * 27 + l.i * 2)) * 0.07 * temor, 0);
      m.rotation.set(0, 0, Math.sin(t * 36 + l.i * 1.4) * 0.055 * temor);
      m.scale.setScalar(1);
      m.visible = true;
      const q = t - T0 - l.i * 0.12;
      if (q <= 0) continue;
      if (modo === 0) {
        // Pierde el equilibrio, se vuelca y cae al lago
        m.rotation.z = -2.3 * Math.min(1, q) ** 2 * (1.1 + l.i * 0.2);
        m.position.x = l.x + q * 1.25;
        m.position.y = 1.7 * q - 4.4 * q * q;
      } else if (modo === 1) {
        // El agua la sorbe girando
        m.rotation.y = q * q * 11;
        m.position.y = 0.55 * Math.sin(Math.min(1, q / 0.3) * Math.PI) - 4.6 * Math.max(0, q - 0.22) ** 1.5;
        m.scale.setScalar(Math.max(0.3, 1 - q * 0.35));
      } else if (modo === 2) {
        // Sale despedida hacia el que mira y se hunde delante
        m.position.set(l.x + q * 3.1, 6.1 * q - 6.6 * q * q, q * 2.7);
        m.rotation.set(q * 5, q * 3 + l.i, -q * 4.2);
      } else if (modo === 3) {
        // Cae de espaldas, como una ficha de dominó
        const k = Math.min(1, (q / 0.55) ** 2);
        m.rotation.x = -k * 1.57;
        m.position.y = (q > 0.55 ? -1.5 * (q - 0.55) : 0) + m.position.y;
        m.position.z = -k * 0.3;
      } else if (modo === 4) {
        // Se vuelve farolillo: sube, encoge y se pierde en el cielo
        const k = q * q * 1.15 + q * 0.5;
        m.position.set(l.x + Math.sin(q * 2.2 + l.i) * 0.5 * q, k * 2, -q * 1.6);
        m.rotation.set(0, Math.sin(q * 2 + l.i) * 0.5, Math.sin(q * 3) * 0.2);
        m.scale.setScalar(Math.max(0.001, 1 - q * 0.36));
      } else {
        // «No» golpea y la echa del sitio
        m.position.set(l.x + q * 2.4, 3.4 * q - 5.6 * q * q, q * 0.8);
        m.rotation.set(q * 1.2, 0, -q * 5);
      }
      m.visible = m.position.y > -4.5 && m.scale.x > 0.02 && m.position.y < 14;
    }
    for (const l of nueva) {
      const e = rebote(tr(t, 3.65 + l.i * 0.14, 0.8), 2.2);
      const salto = Math.sin(tr(t, 4.95 + (corte + l.i) * 0.06, 0.45) * Math.PI) * 0.34;
      l.a.visible = t > 3.6;
      l.a.position.set(l.x, -3.6 * (1 - e) + salto + Math.sin(reloj * 1.3 + 4) * 0.02, 0);
      l.a.rotation.y = (1 - suave(tr(t, 3.65 + l.i * 0.14, 1.1))) * -4.2;
    }
    for (const s of signos) {
      const q = tr(t, s.t, 0.55);
      s.a.visible = t > s.t;
      s.a.position.set(s.x, cae(q) * 7, 0);
      s.a.rotation.z = (1 - q) * 0.25;
    }
    const entera = suave(tr(t, IDEA - 0.6, 0.8));
    barrido.value = -largo * 0.75 + tr(t, IDEA - 0.2, 1.3) * largo * 1.7;
    resplandor.material.opacity = 0.1 * suave(tr(t, 0.5, 1)) + entera * 0.2 + Math.sin(reloj * 1.1) * 0.03 * entera;
    estrellas.forEach((e, i) => {
      const k = Math.sin(tr(t, IDEA - 0.25 + i * 0.22, 0.75) * Math.PI);
      e.material.opacity = k;
      e.scale.set(0.5 + k * 3.4, 0.3 + k * 1.1, 1);
    });
    // Gotas de los golpes gordos
    let n = 0;
    for (const g of golpes) {
      const q = t - g[2];
      if (q < 0 || q > 1.7) continue;
      const cuantas = Math.min(N - n, Math.round(g[3] * (g === gordo ? 130 : 26)));
      for (let i = 0; i < cuantas; i++) {
        const s = gotas[(i * 7 + n) % N];
        const y = s[1] * q * Math.min(1, g[3] + 0.15) - 4.9 * q * q;
        if (y < 0) continue;
        const r = s[3] * (g === gordo ? 1.25 : 0.8);
        M.makeScale(r, r * 1.25, r);
        M.setPosition(g[0] + s[0] * q, y, g[1] + 0.5 + s[2] * q);
        gota.setMatrixAt(n++, M);
      }
    }
    gota.count = n;
    gota.instanceMatrix.needsUpdate = true;
    const A = gp.attributes.position;
    pav.forEach((p, i) => A.setXYZ(i, p[0] + Math.sin(reloj * 0.3 + p[3]) * 0.8, (p[1] + reloj * 0.22) % 9, p[2]));
    A.needsUpdate = true;
    faroles.forEach((f) => (f.rotation.z = Math.sin(reloj * 0.8 + f.userData.fase) * 0.045));
    // Wukong da un respingo con el chapuzón y salta cuando la palabra está entera
    const susto = Math.sin(tr(t, gordo[2], 0.4) * Math.PI) * 0.35;
    const fiesta = t > 5 ? Math.abs(Math.sin((t - 5) * 5.4)) * Math.exp(-(t - 5) * 1.1) * 0.85 : 0;
    wukong.position.y = 2.05 * wukong.scale.x - 0.08 + E.sube + susto + fiesta * (E.sube ? 0.45 : 1) + Math.sin(reloj * 1.7) * (E.sube ? 0.09 : 0.03);
    nubeMono.position.set(wukong.position.x, E.sube - 0.12 + Math.sin(reloj * 1.7) * 0.09, wukong.position.z + 0.05);
    wukong.rotation.z = Math.sin(reloj * 1.2) * 0.014 - susto * 0.12;
    // Cámara
    const z = suave(tr(t, 0, 3.1));
    const empuje = suave(tr(t, 4.4, 1.8)) * 0.045;
    const tiembla = Math.exp(-Math.max(0, t - gordo[2]) * 6) * (t > gordo[2] ? 1 : 0) * 0.09;
    const c = [0, 1, 2].map((i) => mez(toma.de[i], toma.a[i], z));
    const D = E.D;
    camara.position.set(E.cx + (c[0] + ratonX * 0.05) * D + Math.sin(reloj * 0.25) * 0.12, Math.max(0.5, c[1] * D * (E.vertical ? 1.9 : 1)) + tiembla * Math.sin(t * 50), (c[2] - empuje) * D);
    camara.lookAt(E.cx, E.mira + tiembla * Math.sin(t * 43), 0);
  };

  return {
    escena,
    camara,
    redim,
    actualizar(v) {
      if (v.toma !== tomaN) {
        tomaN = v.toma;
        t = vista.quieto ? FIN : 0;
        reloj += 6;
      }
      poner();
    },
    puntero: (x) => {
      raton = x;
      calma = 0;
    },
    paso(dt) {
      if (vista.quieto) {
        poner();
        return false;
      }
      // Montada pero aún sin llegar a ella: un cuadro, y a esperar
      if (!tomaN) {
        poner();
        return false;
      }
      const activa = tomaN > 0 && t < FIN;
      const ahora = performance.now();
      const real = antesMs ? ahora - antesMs : 16;
      antesMs = ahora;
      if (activa) {
        t = Math.min(FIN, t + dt);
        reloj += dt;
        medir(real);
      } else reloj += Math.min(0.1, real / 1000);
      ratonX += (raton - ratonX) * Math.min(1, dt * 4);
      poner();
      if (activa) {
        calma = 0;
        return true;
      }
      // Con la palabra ya en pie, el agua sigue viva un rato a medio ritmo y luego se queda quieta
      calma += real;
      clearTimeout(luego);
      if (calma < 14000) luego = setTimeout(() => vista.repintar(), 26);
      else antesMs = 0;
      return false;
    },
    fuera() {
      clearTimeout(luego);
      agua.getRenderTarget().dispose();
      escena.background.dispose();
      tOro.dispose();
      geos.forEach((g) => g.dispose());
    },
  };
}
