// v34 · Sopa de letras: fichas de marfil y jade en marco de palisandro; una lupa de latón con cristal que aumenta de verdad busca las palabras.
import {
  Group, HalfFloatType, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry,
  Raycaster, Scene, ShaderMaterial, SphereGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderTarget, CircleGeometry, Plane,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle } from "../../tres/motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, respiro, ruido, textura } from "../../tres/relieve.js";
import { colocar, contacto, cotas, encuadre, fuentes, luzMesa, madera, mezcla, moldura, relojes } from "./taller.js";

const NC = 7, NF = 6, P = 0.93, L = 0.87, HJ = 0.17, HM = 0.27, TAPA = HJ + HM, BW = NC * P + 0.08, BD = NF * P + 0.08;
const REJILLA = ["RÑEOPCI", "VMTIDAL", "FAPEBSO", "GILUNAE", "MERSÑOP", "TODIVRU"];
// [columna, fila] de cada letra
const PALABRAS = [
  ["GATO", [[0, 3], [1, 2], [2, 1], [3, 0]]],
  ["CASA", [[5, 0], [5, 1], [5, 2], [5, 3]]],
  ["LUNA", [[2, 3], [3, 3], [4, 3], [5, 3]]],
];
const R = 1.02, ALTURA = 1.25, AUMENTO = 1.55, MANGO = 1.75, MARGEN = 1.2;
const LETRAS = [...new Set(REJILLA.join(""))], NA = 5;
const sitio = (c, f) => [(c - (NC - 1) / 2) * P, (f - (NF - 1) / 2) * P];

/** Caras de marfil con la letra grabada y entintada, en un solo mapa de 5 × 5. */
function atlas(S) {
  const q = S / NA, c = lienzo(S), x = c.getContext("2d", { willReadFrequently: true }), m = lienzo(S), xm = m.getContext("2d", { willReadFrequently: true });
  x.textAlign = "center"; x.fillStyle = xm.strokeStyle = "#fff"; xm.lineWidth = q * 0.016;
  LETRAS.forEach((l, i) => {
    const cx = ((i % NA) + 0.5) * q, cy = (Math.floor(i / NA) + 0.5) * q, t = q * (l === "Ñ" ? 0.72 : 0.8);
    x.font = `800 ${t}px Cinzel, "Times New Roman", serif`;
    const w = x.measureText(l).width, e = Math.min(1, (q * 0.74) / w);
    x.setTransform(e, 0, 0, 1, cx, cy + t * (l === "Ñ" ? 0.42 : 0.35)); x.fillText(l, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
    // filete jade con esquinas entrantes
    const a = q * 0.41, b = q * 0.07;
    xm.beginPath();
    [[-a + b, -a], [a - b, -a], [a - b, -a + b], [a, -a + b], [a, a - b], [a - b, a - b], [a - b, a], [-a + b, a], [-a + b, a - b], [-a, a - b], [-a, -a + b], [-a + b, -a + b]].forEach(([u, v], k) => (k ? xm.lineTo(cx + u, cy + v) : xm.moveTo(cx + u, cy + v))); xm.closePath(); xm.stroke();
  });
  const a = alfaDe(c), f = alfaDe(m), d = desenfocar(distancia(a, S, S), S, S, 1, 1), n = ruido(S, S, 20, 5, 4), alt = new Float32Array(S * S), col = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4);
  for (let i = 0; i < a.length; i++) {
    const p = Math.min(1, d[i] / (q * 0.045)), v = (n[i] - 0.5) * 12, k = i * 4;
    alt[i] = -q * 0.036 * Math.sin((p * Math.PI) / 2) - f[i] * 1.4;
    const marf = [251 + v, 233 + v, 196 + v * 1.4], tin = [38, 20, 14], jad = [38, 112, 72];
    for (let j = 0; j < 3; j++) col[k + j] = cotas(mezcla(mezcla(marf[j], jad[j], f[i] * 0.8), tin[j], a[i]), 0, 255);
    orm[k + 1] = 255 * mezcla(0.3 + (n[i] - 0.5) * 0.1, 0.42, a[i]); orm[k] = col[k + 3] = orm[k + 3] = 255;
  }
  return { map: textura(col, S, S, { srgb: true, aniso: 8 }), roughnessMap: textura(orm, S, S), normalMap: textura(normales(alt, S, S), S, S, { aniso: 8 }) };
}

/** El material sabe dorarse por ficha (aOro) y, en las caras, elegir letra del mapa (aCelda). */
function dorable(m, color, metal, brillo, celda) {
  m.customProgramCacheKey = () => `sopa-${celda ? 1 : 0}-${color}-${metal}-${brillo}`;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute float aOro; varying float vOro;${celda ? "attribute vec2 aCelda;" : ""}`)
      .replace("#include <uv_vertex>", `#include <uv_vertex>\nvOro = aOro;${celda ? `vMapUv = vNormalMapUv = vRoughnessMapUv = (uv + aCelda) / ${NA}.0;` : ""}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vOro;")
      .replace("#include <map_fragment>", `#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(${color}), vOro);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, ${metal}, vOro);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vOro * ${brillo};`);
  };
  return m;
}

export default async function crear(vista) {
  const quieto = vista.quieto, chico = (vista.px || 500) < 500;
  await fuentes();
  const escena = new Scene(), camara = new PerspectiveCamera(23, 1, 4, 60);
  escena.environmentIntensity = 0.85;
  escena.environmentRotation.set(0.25, 0.7, 0);
  escena.add(luzMesa({ x: -3.2, y: 6, z: 0.6, r: 5, fuerza: 2.3 }), contacto(BW + 1, BD + 1, -0.33, 0.7, 0.9));

  // --- marco de palisandro, cantoneras de latón y fondo de laca verde ---
  const mLaton = new MeshPhysicalMaterial({ color: "#e0ae52", metalness: 1, roughness: 0.27, envMapIntensity: 1.15 });
  const veta = madera(chico ? 256 : 512, { osc: [34, 9, 8], med: [96, 30, 18], cla: [150, 62, 34], semilla: 6, vetas: 4, rug: 0.3, onda: 1.3, poro: 0.25 });
  const perfil = (e) => [[0.42 + e, -0.33], [0.46 + e, -0.28], [0.47 + e, -0.02], [0.43 + e, 0.04 + e], [0.45 + e, 0.12 + e], [0.45 + e, 0.38 + e], [0.4 + e * 0.7, 0.46 + e], [0.3, 0.5 + e], [0.14, 0.5 + e], [0.05 - e * 0.5, 0.45 + e], [-e * 0.4, 0.36], [-e * 0.4, -0.04]];
  const gm = moldura(perfil(0), BW, BD, 0.12, { u: 4.4, seg: 6, liso: 0.75 });
  const marco = new Mesh(gm, new MeshPhysicalMaterial({ ...veta, roughness: 1, clearcoat: 0.65, clearcoatRoughness: 0.14 }));
  const clavo = (x, z) => new SphereGeometry(0.05, 14, 8, 0, 6.2832, 0, 1.5).scale(1, 0.6, 1).translate(x, 0.515, z).toNonIndexed(), clavos = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const X = sx * (BW / 2 + 0.22), Z = sz * (BD / 2 + 0.22); clavos.push(clavo(X, Z), clavo(X - sx * 0.62, Z), clavo(X, Z - sz * 0.62)); }
  const cantos = moldura(perfil(0.018), BW, BD, 0.12, { esquina: 0.72, seg: 6, liso: 0.75 }), junta = (o, y, r) => moldura(Array.from({ length: 6 }, (_, i) => { const a = (i / 5) * 3.6 - 0.3; return [o + Math.cos(a) * r, y + Math.sin(a) * r]; }), BW, BD, 0.12);
  const latones = new Mesh(mergeGeometries([cantos, ...clavos, junta(0.045, 0.462, 0.02), junta(0.445, 0.05, 0.022)]), mLaton);
  const fondo = new Mesh(new PlaneGeometry(BW + 0.1, BD + 0.1).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: "#0a2417", roughness: 0.5 }));
  fondo.position.y = 0.002;
  marco.castShadow = latones.castShadow = true;
  for (const o of [marco, latones, fondo]) o.receiveShadow = true;
  escena.add(marco, latones, fondo);
  await respiro();

  // --- fichas ---
  const N = NC * NF, oros = new InstancedBufferAttribute(new Float32Array(N), 1), celdas = new InstancedBufferAttribute(new Float32Array(N * 2), 2);
  const gJ = new RoundedBoxGeometry(L, HJ + 0.05, L, 2, 0.05), gM = new RoundedBoxGeometry(L, HM, L, 3, 0.075), gC = new PlaneGeometry(L - 0.13, L - 0.13).rotateX(-Math.PI / 2);
  gJ.translate(0, (HJ + 0.05) / 2, 0); gM.translate(0, HJ + HM / 2, 0); gC.translate(0, TAPA + 0.004, 0);
  for (const g of [gJ, gM, gC]) g.setAttribute("aOro", oros);
  gC.setAttribute("aCelda", celdas);
  const jade = new InstancedMesh(gJ, dorable(new MeshPhysicalMaterial({ color: "#1f7a4a", roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.1, emissive: "#0a3a20", emissiveIntensity: 0.5 }), "1.1, 1.5, 1.2", "0.0", "0.5"), N);
  const marfil = new InstancedMesh(gM, dorable(new MeshPhysicalMaterial({ color: "#fbe6c2", roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.2 }), "1.12, 0.66, 0.16", "0.92", "0.16"), N);
  const caras = new InstancedMesh(gC, dorable(new MeshPhysicalMaterial({ ...atlas(chico ? 768 : 1024), roughness: 1, clearcoat: 0.4, clearcoatRoughness: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), "1.12, 0.66, 0.16", "0.92", "0.16", true), N);
  for (const m of [jade, marfil, caras]) { m.receiveShadow = true; m.frustumCulled = false; escena.add(m); }
  marfil.castShadow = true;
  const fichas = Array.from({ length: N }, (_, i) => {
    const c = i % NC, f = Math.floor(i / NC), k = LETRAS.indexOf(REJILLA[f][c]);
    celdas.setXY(i, k % NA, NA - 1 - Math.floor(k / NA));
    const [x, z] = sitio(c, f);
    return { c, f, x, z, y: { x: 0, v: 0 }, oro: 0, metaY: 0, metaOro: 0, giro: ((i * 37) % 11 - 5) * 0.0022 };
  });
  await respiro();

  // --- lupa ---
  const lupa = new Group(), cuello = new Group();
  const v2 = (l) => l.map((p) => new Vector2(...p));
  const aro = new LatheGeometry(v2([[R - 0.02, -0.07], [R + 0.05, -0.1], [R + 0.13, -0.075], [R + 0.16, 0], [R + 0.13, 0.075], [R + 0.05, 0.1], [R - 0.02, 0.07], [R - 0.05, 0.03], [R - 0.05, -0.03], [R - 0.02, -0.07]]), 72);
  const perlas = []; for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; perlas.push(new SphereGeometry(0.026, 6, 4).translate(Math.cos(a) * (R + 0.07), 0.098, Math.sin(a) * (R + 0.07))); }
  // el mango sale hacia +Z
  const torno = (l, seg = 28) => new LatheGeometry(v2(l), seg).rotateX(Math.PI / 2);
  const z0 = R + 0.1, z1 = z0 + 0.36, z2 = z0 + MANGO;
  const latonMango = torno([[0, z0 - 0.02], [0.09, z0], [0.13, z0 + 0.05], [0.085, z0 + 0.1], [0.08, z0 + 0.17], [0.12, z0 + 0.21], [0.155, z0 + 0.27], [0.155, z1], [0.12, z1 + 0.01]]);
  const pomo = torno([[0.13, z2 - 0.02], [0.17, z2], [0.17, z2 + 0.06], [0.13, z2 + 0.1], [0.11, z2 + 0.17], [0.05, z2 + 0.22], [0, z2 + 0.23]]);
  const anillas = [0.24, 0.8].map((t) => new TorusGeometry(mezcla(0.135, 0.17, Math.sin(t * 3)), 0.022, 8, 28).translate(0, 0, mezcla(z1, z2, t)));
  const metal = new Mesh(mergeGeometries([aro, ...perlas, latonMango, pomo, ...anillas]), mLaton);
  const mango = new Mesh(torno([[0.115, z1 - 0.02], [0.125, z1 + 0.05], [0.135, mezcla(z1, z2, 0.25)], [0.165, mezcla(z1, z2, 0.5)], [0.17, mezcla(z1, z2, 0.65)], [0.15, mezcla(z1, z2, 0.85)], [0.125, z2]]),
    new MeshPhysicalMaterial({ color: "#6d0a1a", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2 }));
  metal.castShadow = mango.castShadow = metal.receiveShadow = true;
  // cristal: la escena vista desde la misma cámara con más aumento, curvada y con irisación en el borde
  const rt = new WebGLRenderTarget(chico ? 320 : 640, chico ? 320 : 640, { type: HalfFloatType, samples: 4 }), camLupa = new PerspectiveCamera(5, 1, 6, 60);
  const mVidrio = new ShaderMaterial({
    uniforms: { t: { value: rt.texture } }, transparent: true, premultipliedAlpha: true, depthWrite: false,
    vertexShader: `varying vec2 vOff; varying vec2 vDis; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); vOff = (p.xy - c.xy) / ${R.toFixed(2)}; vDis = position.xz / ${R.toFixed(2)}; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform sampler2D t; varying vec2 vOff; varying vec2 vDis;
      float mancha(vec2 p, float r0, float r1, float a0, float a1) { float r = length(p), a = atan(p.y, p.x); return smoothstep(r0, r0 + .05, r) * (1. - smoothstep(r1 - .05, r1, r)) * smoothstep(a0, a0 + .12, a) * (1. - smoothstep(a1 - .12, a1, a)); }
      void main() {
        float r = length(vDis), r4 = r * r * r * r;
        vec2 o = vOff * .5 / ${MARGEN.toFixed(2)};
        float k = .94 + .22 * r4;
        vec4 g = texture2D(t, .5 + o * k);
        vec3 c = vec3(texture2D(t, .5 + o * (k - .025 * r4)).r, g.g, texture2D(t, .5 + o * (k + .025 * r4)).b);
        c *= 1.06 - .5 * smoothstep(.8, 1., r);
        float br = .5 * mancha(vDis, .7, .9, -2.75, -1.75) + .16 * mancha(vDis, .76, .88, .5, 1.25) + .035 * smoothstep(.2, 1., -vDis.y - vDis.x * .4);
        float a = max(g.a, .1 + .2 * r4) ;
        gl_FragColor = vec4(c + vec3(1., .97, .9) * br + vec3(.02, .035, .03) * (1. - g.a), min(1., a + br));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const vidrio = new Mesh(new CircleGeometry(R - 0.02, 56).rotateX(-Math.PI / 2), mVidrio);
  vidrio.position.y = 0.02;
  cuello.add(metal, mango, vidrio);
  lupa.add(cuello);
  escena.add(lupa);

  // --- guion ---
  const reloj = relojes(vista), px = { x: 0, v: 0 }, pz = { x: 0, v: 0 }, vaiven = { x: 0, v: 0 }, orb = { x: 0, v: 0 }, alz = { x: 0, v: 0 }, salto = { x: 0, v: 0 };
  let cam = null, giro = -0.2, alza = 1, rumbo = 0, n = 0, letra = -1, t = 0, auto = true, sigue = false, metaX = 0, metaZ = 0, ix = 0, iy = 0, fin = -1, pausa = false, cogida = false, pulsada = false, espera = 0;
  const de = (c, f) => fichas[f * NC + c], palabra = () => PALABRAS[n % 3][1].map((p) => de(...p));
  const encender = (f, y = 0.2) => { f.metaOro = 1; f.metaY = y; f.y.v += 1.6; };
  const siguiente = () => {
    n++; pausa = false; letra = -1; t = 0; fin = -1; auto = true;
    // al completar las tres, el tablero vuelve a empezar
    if (n % 3 === 0) for (const f of fichas) { f.metaOro = 0; f.metaY = 0; }
  };
  const cerrar = () => {
    fin = 0; vista.alPasar({ tipo: "encontrada", palabra: PALABRAS[n % 3][0] });
    palabra().forEach((f) => { f.metaY = 0.07; });
  };
  const apuntar = (x, z) => { metaX = cotas(x, -BW / 2 + 0.4, BW / 2 - 0.4); metaZ = cotas(z, -BD / 2 + 0.4, BD / 2 - 0.4); };
  const rayo = new Raycaster(), plano = new Plane(new Vector3(0, 1, 0), -TAPA), pt = new Vector3(), o3 = new Object3D(), T = new Vector3();

  const colocarLupa = () => {
    // la lente se pone en la línea que va del ojo a la letra: lo que se lee dentro es justo lo que hay debajo
    T.set(px.x, TAPA, pz.x);
    const h = ALTURA + salto.x, k = h / (camara.position.y - T.y);
    lupa.position.copy(T).addScaledVector(pt.copy(camara.position).sub(T), k);
    lupa.quaternion.identity();
    cuello.rotation.set((Math.PI / 2 - alza) * 0.62, 0, 0);
    cuello.rotation.order = "XYZ"; cuello.rotation.y = rumbo + vaiven.x;
    lupa.rotation.y = giro + orb.x;
  };
  const aumentar = () => {
    const r = vista.motor.renderer;
    if (vista.motor.perdido || !escena.environment) return;
    camLupa.position.copy(camara.position);
    camLupa.lookAt(T);
    camLupa.fov = (Math.atan(((R / AUMENTO) * MARGEN) / camara.position.distanceTo(lupa.position)) * 360) / Math.PI;
    camLupa.updateProjectionMatrix();
    lupa.visible = false;
    const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    r.info.render.frame++; // si no, three da por subidas las matrices que acaban de cambiar
    r.setRenderTarget(rt); r.clear(); r.render(escena, camLupa); r.setRenderTarget(null);
    r.shadowMap.autoUpdate = s;
    lupa.visible = true;
  };
  const posar = () => {
    fichas.forEach((f, i) => {
      o3.position.set(f.x, Math.max(0, f.y.x), f.z); o3.rotation.set(0, f.giro, 0); o3.updateMatrix();
      jade.setMatrixAt(i, o3.matrix); marfil.setMatrixAt(i, o3.matrix); caras.setMatrixAt(i, o3.matrix); oros.setX(i, f.oro);
    });
    jade.instanceMatrix.needsUpdate = marfil.instanceMatrix.needsUpdate = caras.instanceMatrix.needsUpdate = oros.needsUpdate = true;
  };
  const fija = () => {
    for (const f of fichas) { f.metaY = f.metaOro = 0; }
    for (let i = 0; i <= n % 3; i++) for (const p of PALABRAS[i][1]) { const f = de(...p); f.metaOro = 1; f.metaY = i === n % 3 ? 0.14 : 0.05; }
    for (const f of fichas) { f.y.x = f.metaY; f.oro = f.metaOro; }
    const u = palabra()[1]; px.x = metaX = u.x; pz.x = metaZ = u.z;
  };
  px.x = metaX = 1.4; pz.x = metaZ = 1.6;

  return {
    escena, camara,
    redim(w, h) {
      const as = w / h, ancho = as > 1.3;
      alza = cotas(1.16 - (as - 0.85) * 0.28, 0.9, 1.18);
      giro = ancho ? -0.26 : -0.16;
      // el mango busca el lado donde sobra sitio
      rumbo = ancho ? 1.22 : 0.42;
      const ps = [], X = BW / 2 + 0.47, Z = BD / 2 + 0.47;
      for (const x of [-X, X]) for (const z of [-Z, Z]) ps.push([x, 0.5, z], [x, -0.33, z]);
      // hasta dónde llegan aro y mango cuando la lupa pasa por las letras de las tres palabras
      for (const [, l] of PALABRAS) for (const [c, f] of l) {
        const [x, z] = sitio(c, f), an = giro + rumbo, lx = x + Math.sin(giro) * ALTURA * 0.6, lz = z + Math.cos(giro) * ALTURA * 0.5;
        ps.push([lx + Math.sin(an) * (R + MANGO + 0.3), ALTURA * 0.5, lz + Math.cos(an) * (R + MANGO + 0.3)]);
      }
      cam = encuadre(camara, ps, as, { giro, alza, lleno: 0.92 });
      if (quieto) fija();
    },
    actualizar(v, primera) { if (primera && quieto) fija(); },
    puntero(x, y) {
      if (quieto) return;
      if (!x && !y) { sigue = false; ix = iy = 0; if (letra >= 0 && fin < 0) t = 0; return; }
      ix = cotas(x, -1, 1) * 0.05; iy = cotas(y, -1, 1) * -0.03;
      if (auto && (letra >= 0 || fin >= 0) && pulsada) return;
      sigue = true;
      // si el puntero se queda quieto, la lupa retoma la búsqueda sola
      reloj.quitar(espera); espera = reloj.en(2.8, () => { if (sigue && !cogida) { sigue = false; t = 0; } });
      rayo.setFromCamera(new Vector2(x, -y), camara);
      if (rayo.ray.intersectPlane(plano, pt)) apuntar(pt.x, pt.z);
    },
    arrastre(f, dx, dy, dt, ancho) {
      if (f === "inicio") { cogida = sigue = true; pulsada = false; metaX = px.x; metaZ = pz.x; }
      else if (f === "mueve") { const e = (BW * 1.15) / (ancho || 300); apuntar(metaX + dx * e, metaZ + (dy * e) / Math.sin(alza)); }
      else { cogida = false; sigue = false; t = 0; }
    },
    pulsar() {
      if (quieto) { n++; fija(); vista.repintar(); return; }
      reloj.parar();
      if (!pausa && fin < 0) { palabra().forEach((f) => { f.metaOro = 1; f.metaY = 0.07; f.y.v += 1.2; }); cerrar(); }
      siguiente(); letra = 0; t = 0; sigue = false; pulsada = true; salto.v = 5;
    },
    paso(dt) {
      let vivo = false;
      if (!quieto) {
        const ps = palabra();
        if (fin >= 0) {
          fin += dt; vivo = true;
          // ola de celebración por la palabra
          ps.forEach((f, i) => { const s = fin - i * 0.09; if (s > 0 && s - dt <= 0) f.y.v += 2.6; });
          if (fin > 1.5 && !pausa) { pausa = true; pulsada = false; fin = -2; reloj.en(1.2, siguiente); }
        } else if (fin > -2 && sigue) {
          // la lleva el alumno: cada letra de la palabra que pasa bajo la lente se enciende
          for (const f of ps) if (f.metaOro < 1 && Math.hypot(px.x - f.x, pz.x - f.z) < 0.42) { encender(f); if (ps.every((q) => q.metaOro === 1)) cerrar(); }
        } else if (fin > -2) {
          vivo = true;
          if (letra < 0) { t += dt; if (t > 0.35) { letra = 0; t = 0; } } else {
            const f = ps[Math.min(letra, 3)];
            apuntar(f.x, f.z); t += dt;
            if (Math.hypot(px.x - f.x, pz.x - f.z) < 0.26) { if (f.metaOro < 1 || f.metaY < 0.1) encender(f); if (t > 0.42) { t = 0; if (++letra > 3) cerrar(); } }
          }
        }
        const vx = px.v;
        vivo = muelle(px, metaX, dt, sigue ? 90 : 46, sigue ? 17 : 11.5) || vivo; vivo = muelle(pz, metaZ, dt, sigue ? 90 : 46, sigue ? 17 : 11.5) || vivo;
        vivo = muelle(vaiven, cotas(vx * -0.05, -0.35, 0.35), dt, 50, 8) || vivo; vivo = muelle(salto, 0, dt, 60, 10) || vivo;
        vivo = muelle(orb, ix, dt, 30, 10) || vivo; vivo = muelle(alz, iy, dt, 30, 10) || vivo;
        for (const f of fichas) {
          vivo = muelle(f.y, f.metaY, dt, 130, 12) || vivo;
          if (f.y.x < 0) { f.y.x = 0; f.y.v *= -0.25; }
          if (f.oro !== f.metaOro) { f.oro += (f.metaOro - f.oro) * Math.min(1, dt * 7); if (Math.abs(f.oro - f.metaOro) < 0.004) f.oro = f.metaOro; vivo = true; }
        }
      }
      posar();
      if (cam) { colocar(camara, cam.obj, cam.dist, giro + orb.x, alza + alz.x); camara.updateMatrixWorld(); colocarLupa(); aumentar(); }
      return vivo || cogida;
    },
    fuera() { reloj.parar(); rt.dispose(); },
  };
}
