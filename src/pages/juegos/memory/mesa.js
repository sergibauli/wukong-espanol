// v37 · Memory: la mesa 3D. Bandeja de laca con un cuadro dormido en tinta en el fondo y las cartas encima. Las cartas
// tienen peso (suben con impulso, giran, caen, rebotan y hacen saltar a las vecinas); cada pareja se une en el aire y
// devuelve el color a su trozo de cuadro. Contrato de escena: components/tres/EscenaBase.jsx. La partida la gobierna con las
// órdenes de `api` (montar, alzar, soltar, pareja, revelar…), que llegan por vista.alPasar({ tipo: "api" }).
import {
  AddEquation, CustomBlending, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DataTexture, DynamicDrawUsage, ExtrudeGeometry, Group, InstancedMesh, LinearFilter, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, PointLight, Points, Scene, ShaderMaterial, ShapeGeometry, SRGBColorSpace, TextureLoader, Vector2, Vector3, Vector4,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle, suave, tramo } from "../../../components/tres/motor.js";
import { lienzo, respiro } from "../../../components/tres/relieve.js";
import { colocar, cotas, dado, fuentes, incrustar, luzMesa, madera, meandro, moldura, rectRedondo } from "../../../components/juegos/tres/taller.js";
import { aura, chispa, hojas, rayos } from "./arte.js";
import { crearCaras, crearDorso } from "./fichas.js";
import { HX, HZ } from "./disposicion.js";
import { crearFiguras, crearTeatro, placa } from "./teatro.js";
import { crearMundo } from "./mundo.js";
import { trazos } from "./arte.js";

const T = 0.135, SUELO = -0.045, G = 27, MAX = 36, N = 2600;
const PI = Math.PI;
const ORO = new Color("#ffc24a"), ROJO = new Color("#ff3b2f"), JADE = new Color("#ffd977");

export default async function crear(vista) {
  const quieto = vista.quieto;
  await fuentes();
  const escena = new Scene(), camara = new PerspectiveCamera(26, 1, 0.5, 90);
  escena.environmentIntensity = 0.72;
  const texturas = new TextureLoader();

  /* ---------- luz viva: sombra de hojas que se mecen y onda de oro que recorre la mesa ---------- */
  const u = {
    uHojas: { value: hojas() }, uT: { value: 0 }, uOnda: { value: new Vector4(0, 0, -1, 0) }, uLuz: { value: new Color("#ffc65a") },
  };
  const viva = (m, extra) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u, extra?.uniformes);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundo;").replace("#include <begin_vertex>", `#include <begin_vertex>
        { vec4 wq = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
        #endif
        vMundo = (modelMatrix * wq).xyz; }`);
      for (const [k, codigo] of Object.entries(extra?.tras || {})) s.fragmentShader = s.fragmentShader.replace(`#include <${k}>`, `#include <${k}>\n${codigo}`);
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>
          varying vec3 vMundo; uniform sampler2D uHojas; uniform float uT; uniform vec4 uOnda; uniform vec3 uLuz; ${extra?.cabeza || ""}`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          float dOnda = distance(vMundo.xz, uOnda.xy) - uOnda.z;
          float onda = uOnda.w * (exp(-pow(dOnda / .13, 2.)) + .16 * exp(-pow((dOnda + .35) / .4, 2.))) * step(vMundo.y, .55);
          totalEmissiveRadiance += uLuz * onda;`)
        .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
          vec2 pH = vMundo.xz * .085 + vec2(sin(uT * .43) * .014 + vMundo.y * .03, sin(uT * .31 + 1.) * .01);
          float hoja = mix(1., texture2D(uHojas, pH).r * texture2D(uHojas, pH * 1.7 + vec2(.3 + sin(uT * .6) * .012, .1)).r, .62);
          reflectedLight.directDiffuse *= hoja; reflectedLight.directSpecular *= hoja;
          #ifdef USE_CLEARCOAT
            clearcoatSpecularDirect *= hoja * .3; clearcoatSpecularIndirect *= .55;
          #endif
          ${extra?.mate ? "reflectedLight.indirectSpecular *= mix(.3, 1., metalnessFactor);" : ""}`);
      if (extra?.final) s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `${extra.final}\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => `mm-${extra?.clave || "viva"}`;
    return m;
  };

  // El reflejo del estudio velaba de blanco el rojo y la madera: donde no hay metal, se queda en un tercio
  const MATE = { clave: "mate", mate: true };

  /* ---------- materiales que duran toda la partida ---------- */
  const mLaca = viva(new MeshPhysicalMaterial({ color: "#0c0506", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.09, envMapIntensity: 1.1 }));
  const mRoja = viva(new MeshPhysicalMaterial({ color: "#6d0918", roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 }), MATE);
  const mOro = viva(new MeshStandardMaterial({ color: "#ffc861", metalness: 1, roughness: 0.25, envMapIntensity: 1.2, emissive: "#ff9a1f", emissiveIntensity: 0 }));
  await respiro();
  const cg = lienzo(512, 128), xg = cg.getContext("2d", { willReadFrequently: true });
  xg.strokeStyle = xg.fillStyle = "#fff"; meandro(xg, 0, 22, 128 * 0.667, 6, 9); xg.fillRect(0, 4, 512, 6); xg.fillRect(0, 118, 512, 6);
  const mBanda = viva(new MeshPhysicalMaterial({ ...incrustar(cg, [120, 8, 20], { repetir: true, alto: 0.03, ancho: 0.03, rugBase: 0.3 }), metalness: 1, roughness: 1, clearcoat: 0.6, clearcoatRoughness: 0.1 }));
  const mCanto = viva(new MeshStandardMaterial({ color: "#f3b750", metalness: 1, roughness: 0.34, envMapIntensity: 1.05 }));
  await respiro();

  // El cuadro: dormido en tinta; `mascara` guarda cuánto color ha vuelto a cada casilla
  const datos = new Uint8Array(12 * 18 * 4), color0 = new DataTexture(new Uint8Array([18, 40, 34, 255]), 1, 1);
  color0.needsUpdate = true;
  let mascara = null;
  const p = { uCuadro: { value: color0 }, uMascara: { value: null }, uBrillo: { value: 0 }, uVida: { value: 0 }, uCaja: { value: new Vector2(1, 1) } };
  const mCuadro = viva(new MeshStandardMaterial({ color: "#ffffff", roughness: 0.3, toneMapped: false, envMapIntensity: 0.7 }), {
    clave: "cuadro", uniformes: p, cabeza: `
      uniform sampler2D uCuadro, uMascara; uniform float uBrillo, uVida; uniform vec2 uCaja;
      float az(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5453); }
      float ru(vec2 q) { vec2 i = floor(q), f = fract(q); f *= f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + 1.), f.x), f.y); }`,
    final: `
      vec2 uvC = vMundo.xz / uCaja * vec2(1., -1.) + .5;
      float grano = ru(vMundo.xz * 3.1) * .6 + ru(vMundo.xz * 8.) * .4;
      float v = texture2D(uMascara, uvC).r + (grano - .5) * .5 * step(.02, texture2D(uMascara, uvC).r) * (1. - uVida);
      float col = max(smoothstep(.3, .52, v), uVida);
      vec3 pin = texture2D(uCuadro, uvC).rgb;
      float l = dot(pin, vec3(.3, .59, .11));
      vec3 tinta = (pin * vec3(.2, .3, .62) + vec3(.03, .055, .15) * smoothstep(.0, .7, l) + vec3(.004, .008, .03)) * (.85 + .3 * grano);
      float luzD = smoothstep(.0, .5, dot(reflectedLight.directDiffuse, vec3(.4)));
      float bordeV = exp(-pow((v - .4) / .09, 2.)) * (1. - uVida);
      outgoingLight = mix(tinta, pin * (1. + .1 * uVida), col) * (.42 + .58 * luzD) + (reflectedLight.directSpecular + reflectedLight.indirectSpecular * .5) * .5
        + vec3(1., .62, .18) * bordeV * (.1 + uBrillo) + totalEmissiveRadiance * .8;`,
  });

  /* ---------- luces ---------- */
  const sol = luzMesa({ x: -2.6, y: 6.4, z: -1.2, r: 6, fuerza: 2.7, S: vista.motor.ligero ? 1024 : 2048 });
  const golpeLuz = new PointLight("#ffb648", 0, 14, 1.6);
  escena.add(sol, golpeLuz);

  /* ---------- chispas: suman luz (polvo de oro) o tapan (humo, polvo de mesa) ---------- */
  const gP = new BufferGeometry(), pPos = new Float32Array(N * 3), pCol = new Float32Array(N * 4), pTam = new Float32Array(N);
  for (const [k, a, n] of [["position", pPos, 3], ["aCol", pCol, 4], ["aTam", pTam, 1]]) gP.setAttribute(k, new BufferAttribute(a, n).setUsage(DynamicDrawUsage));
  const mP = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { uMapa: { value: chispa() }, uEsc: { value: 800 } },
    vertexShader: "attribute vec4 aCol; attribute float aTam; uniform float uEsc; varying vec4 vC; void main() { vC = aCol; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = aTam * uEsc / -m.z; }",
    fragmentShader: "uniform sampler2D uMapa; varying vec4 vC; void main() { float a = texture2D(uMapa, gl_PointCoord).a; gl_FragColor = vec4(vC.rgb * a, vC.a * a); }",
  });
  const puntos = new Points(gP, mP);
  puntos.frustumCulled = false; puntos.renderOrder = 20;
  escena.add(puntos);
  const granos = Array.from({ length: N }, () => ({ vida: 0 }));
  let sigGrano = 0;
  const grano = (o) => { if (quieto) return; Object.assign(granos[sigGrano], { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, roce: 1, tam: 0.1, crece: 0, r: 1, v: 0.7, b: 0.25, tapa: 0, fuerza: 1, aleteo: 0, ...o, total: o.vida }); sigGrano = (sigGrano + 1) % N; };
  const az = Math.random;

  /* ---------- montaje: cambia con el tamaño de pantalla y con cada reparto ---------- */
  let D = null, cartas = [], pila = new Group(), fijo = null, cuerpos = null, dorsos = null, gCara = null, gAura = null, reverso = null, caras = null, sitio = null, base = null, W = 1, H = 1, libre = null;
  const auras = []; // filo de luz de las cartas levantadas
  const fig = placa(), teatro = crearTeatro(escena, texturas, () => vista.repintar()); escena.add(fig.g);
  const figuras = crearFiguras(escena, texturas, () => vista.repintar(), { laca: mRoja, oro: mOro });
  const mundo = crearMundo(escena, texturas, () => vista.repintar());
  let figTam = 1;
  const mRayos = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: rayos(), color: "#ffb733", transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  mRayos.renderOrder = -0.5; mRayos.visible = false; escena.add(mRayos);
  const alRayos = { x: 0, v: 0 };
  escena.add(pila);
  const tirar = (o) => o?.traverse((x) => { if (x.geometry) x.geometry.dispose(); });

  const montarBandeja = () => {
    if (fijo) { escena.remove(fijo); tirar(fijo); }
    fijo = new Group();
    const { bw, bd, mr } = D, per = (l) => l.map(([o, y]) => [o * mr, y]);
    const aro = new Mesh(moldura(per([[0.2, -0.36], [0.27, -0.33], [0.35, 0.1], [0.345, 0.17], [0.3, 0.215], [0.12, 0.215], [0.07, 0.19], [0.02, 0.02], [0, -0.05]]), bw, bd, 0.22), mLaca);
    const filo = (o, y, r) => moldura(Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * PI * 1.2 - 0.3; return [o * mr + Math.cos(a) * r, y + Math.sin(a) * r]; }), bw, bd, 0.22);
    const filos = new Mesh(mergeGeometries([filo(0.325, 0.196, 0.028), filo(0.1, 0.205, 0.022), filo(0.27, -0.33, 0.026)]), mOro);
    const banda = new Mesh(moldura(per([[0.286, -0.27], [0.352, 0.1]]), bw, bd, 0.22, { u: 1.5 }), mBanda);
    { const q = banda.geometry.attributes.uv; let m = 0; for (let i = 0; i < q.count; i++) m = Math.max(m, q.getY(i)); for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) / m); }
    const gf = new ShapeGeometry(rectRedondo(bw + 0.02, bd + 0.02, 0.23), 6).rotateX(-PI / 2), fondo = new Mesh(gf, mCuadro);
    fondo.position.y = SUELO; p.uCaja.value.set(bw + 0.02, bd + 0.02);
    aro.castShadow = true;
    for (const o of [aro, filos, banda, fondo]) o.receiveShadow = true;
    fijo.add(aro, filos, banda, fondo, incienso.g);
    escena.add(fijo);
    const L = bw * 0.9;
    incienso.L = L; incienso.g.position.set(-L / 2, 0.262, bd / 2 + 0.21 * mr);
    Object.assign(sol.shadow.camera, { left: -(bw / 2 + 1.4), right: bw / 2 + 1.4, top: bd / 2 + 1.8, bottom: -(bd / 2 + 1.8), far: 30 }); sol.shadow.camera.updateProjectionMatrix();
  };

  // varita de incienso sobre el borde: se consume en el tiempo de la meta (一炷香)
  const incienso = (() => {
    const g = new Group(), geo = new CylinderGeometry(0.026, 0.026, 1, 8).rotateZ(PI / 2).translate(0.5, 0, 0);
    const vara = new Mesh(geo, new MeshStandardMaterial({ color: "#a86a3a", roughness: 0.85 })), brasa = new Mesh(new CylinderGeometry(0.036, 0.036, 0.09, 8).rotateZ(PI / 2), new MeshBasicMaterial({ color: "#ff7a2a", toneMapped: false }));
    vara.castShadow = true; g.add(vara, brasa);
    return { g, vara, brasa, L: 1, f: 0, meta: 0, encendido: false, humo: 0 };
  })();

  // la baraja del mundo: se rehace al cambiar de cuadro o de forma de carta
  const ponerBaraja = () => {
    const templo = api.mundo?.piezas[0][0] || "templo-bambu", clave = `${templo}·${D.k}`, url = api.pedido;
    if (reverso?.clave !== clave) {
      reverso?.fuera(); reverso = crearDorso(viva, D.k, templo, () => vista.repintar()); reverso.clave = clave;
      if (dorsos) dorsos.material = reverso.mat;
    }
    if (url && caras?.clave !== clave + url) { for (const c of cartas) quitarCara(c); caras?.fuera(); caras = crearCaras(viva, D.k, url, () => { caras.preparar(); vista.repintar(); }); caras.clave = clave + url; }
  };
  const montarCartas = () => {
    const { cw, ch, k } = D;
    if (cuerpos) { escena.remove(cuerpos, dorsos); cuerpos.dispose(); dorsos.dispose(); cuerpos.geometry.dispose(); dorsos.geometry.dispose(); gCara.dispose(); }
    for (const a of auras.splice(0)) { escena.remove(a); a.material.map.dispose(); a.material.dispose(); }
    gAura?.dispose();
    const b = 0.028, gc = new ExtrudeGeometry(rectRedondo(cw - b * 2, ch - b * 2, 0.085), { depth: T - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 7 });
    gc.translate(0, 0, -T / 2 + b).rotateX(-PI / 2);
    const gp = new ShapeGeometry(rectRedondo(cw - 0.03, ch - 0.03, 0.083), 7), up = gp.attributes.uv;
    for (let i = 0; i < up.count; i++) up.setXY(i, up.getX(i) / (cw - 0.03) + 0.5, up.getY(i) / (ch - 0.03) + 0.5);
    gp.rotateX(-PI / 2);
    gCara = gp.clone().rotateZ(PI).translate(0, -T / 2 - 0.002, 0);
    gp.translate(0, T / 2 + 0.002, 0);
    ponerBaraja();
    cuerpos = new InstancedMesh(gc, mCanto, MAX); dorsos = new InstancedMesh(gp, reverso.mat, MAX);
    cuerpos.castShadow = cuerpos.receiveShadow = dorsos.receiveShadow = true;
    cuerpos.frustumCulled = dorsos.frustumCulled = false;
    escena.add(cuerpos, dorsos);
    gAura = new PlaneGeometry(cw + 0.45, ch + 0.45).rotateX(-PI / 2);
    const mapa = aura(cw, ch);
    for (let i = 0; i < 6; i++) { const a = new Mesh(gAura, new MeshBasicMaterial({ map: mapa, transparent: true, opacity: 0, depthWrite: false, side: 2, toneMapped: false })); a.visible = false; a.renderOrder = 6; escena.add(a); auras.push(a); }
  };
  const casa = (i) => { const c = i % D.cols, f = Math.floor(i / D.cols); return [(c - (D.cols - 1) / 2) * (D.cw + HX), (f - (D.filas - 1) / 2) * (D.ch + HZ)]; };
  const Y0 = SUELO + T / 2;
  // la figura mide casi lo que la carta que había en ese hueco
  const hueco = (i) => { const [x, z] = casa(i); return { x, z: z + D.ch * 0.36, alto: Math.min(D.cw * 0.95, D.ch) * 0.96 }; };
  const nueva = (c, i) => {
    const [hx, hz] = casa(i), q = dado(c.id + 3 + i);
    return { ...c, i, hx, hz, tuerce: (q() - 0.5) * 0.05, modo: "casa", x: { x: hx, v: 0 }, y: { x: Y0, v: 0 }, z: { x: hz, v: 0 }, giro: { x: 0, v: 0 }, incl: { x: 0, v: 0 }, lado: { x: 0, v: 0 }, esc: { x: 1, v: 0 }, ry: { x: 0, v: 0 }, hov: { x: 0, v: 0 }, sobre: 0, luz: { x: 0, v: 0 }, tono: ORO, tiembla: -1, espera: 0, sonada: true, cara: null };
  };
  const darCara = (c) => {
    if (c.cara) return;
    if (!caras) return;
    const { mat, rev } = caras.cara(c.texto, c.es);
    c.cara = new Mesh(gCara, mat); c.rev = rev; if (quieto || c.hecha) rev.value = 1;
    c.cara.receiveShadow = true; c.cara.visible = false; pila.add(c.cara);
  };
  const quitarCara = (c) => { if (!c.cara) return; pila.remove(c.cara); c.cara.material.map.dispose(); c.cara.material.dispose(); c.cara = null; };

  /* ---------- cámara ---------- */
  const cam = { orb: { x: 0, v: 0 }, alz: { x: 0, v: 0 }, zoom: { x: 1, v: 0 }, sac: 0, mira: [0, 0] };
  let estreno = false, entrada = 0; // la primera vez la cámara llega volando desde lejos
  let vidaFinal = false, baseFin = null, alFin = 0, alFinT = 0; // al despertar, el cuadro viaja al centro de la pantalla
  const v3 = new Vector3(), dx = new Vector3(), dy = new Vector3(), dz = new Vector3();
  const encajar = (alza, rect, bw, bd, alto = 0.2, mas = []) => {
    const obj = new Vector3(), X = bw / 2, Z = bd / 2, ps = [...mas], as = W / H, th = Math.tan((camara.fov * PI) / 360);
    for (const x of [-X, X]) for (const z of [-Z, Z]) ps.push([alto > 0.3 ? x * 0.8 : x, alto, alto > 0.3 ? z * (z < 0 ? 0.8 : 0.2) : z], [x, -0.36, z]);
    let dist = 14; camara.aspect = as; camara.updateProjectionMatrix();
    const cx = ((rect.x + rect.w / 2) / W) * 2 - 1, cy = 1 - ((rect.y + rect.h / 2) / H) * 2;
    for (let n = 0; n < 24; n++) {
      colocar(camara, obj, dist, 0, alza); camara.updateMatrixWorld();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const q of ps) { v3.set(...q).project(camara); x0 = Math.min(x0, v3.x); x1 = Math.max(x1, v3.x); y0 = Math.min(y0, v3.y); y1 = Math.max(y1, v3.y); }
      camara.matrixWorld.extractBasis(dx, dy, dz);
      obj.addScaledVector(dx, ((x0 + x1) / 2 - cx) * th * as * dist).addScaledVector(dy, ((y0 + y1) / 2 - cy) * th * dist);
      dist *= Math.max((x1 - x0) / (rect.w / W), (y1 - y0) / (rect.h / H)) / 2;
    }
    // el punto de giro, a la altura del centro de la bandeja: al rodearla no se va de la pantalla
    colocar(camara, obj, dist, 0, alza); v3.copy(camara.position).sub(obj).normalize();
    const d = -(obj.x * v3.x + (obj.y - alto * 0.4) * v3.y + obj.z * v3.z);
    obj.addScaledVector(v3, d); dist -= d;
    return { obj, dist, alza };
  };
  const mirar = (quieta) => {
    if (!base) return;
    if (quieta) { colocar(camara, base.obj, base.dist, 0, base.alza); return camara.updateMatrixWorld(); }
    const s = cam.sac > 0.001 ? cam.sac : 0, t = u.uT.value * 47, en = entrada ** 3, f = baseFin ? suave(alFin) : 0;
    colocar(camara, f ? v3.copy(base.obj).lerp(baseFin.obj, f) : base.obj, (f ? base.dist + (baseFin.dist - base.dist) * f : base.dist) * cam.zoom.x * (1 + 0.5 * en), cam.orb.x - 0.5 * en, Math.min(1.5, base.alza + (baseFin ? (baseFin.alza - base.alza) * f : 0) + cam.alz.x - 0.42 * en));
    camara.position.x += Math.sin(t) * s * 0.05; camara.position.y += Math.sin(t * 1.3 + 1) * s * 0.05;
    camara.updateMatrixWorld();
  };
  // píxel de la pantalla (en px CSS del lienzo) → punto a `d` de la cámara
  const enPantalla = (px, py, d, v = new Vector3()) => {
    v.set((px / W) * 2 - 1, 1 - (py / H) * 2, 0.5).unproject(camara).sub(camara.position).normalize();
    camara.matrixWorld.extractBasis(dx, dy, dz);
    return v.multiplyScalar(-d / v.dot(dz)).add(camara.position);
  };
  const porPx = (d) => (2 * d * Math.tan((camara.fov * PI) / 360)) / H;

  const encontradas = () => (cartas.length ? cartas.filter((c) => c.hecha).length / cartas.length : 0);
  const brotes = () => 1 + Math.floor(encontradas() * 7 + 0.001);
  const encuadrar = () => {
    if (!D || !libre) return;
    // El decorado ocupa lo que deje libre la bandeja: en el teléfono, vertical, puede ser enorme
    const an = D.bw + 0.72 * D.mr, fo = D.bd + 0.72 * D.mr, bajo = H < 480;
    const u = cotas((libre.h / (libre.w / an) - fo * Math.sin(D.alza) - 0.4) / 1.15, bajo ? 1.5 : 1.75, 3.4);
    if (u !== D.u || D.mundo !== api.mundo) { D.u = u; D.mundo = api.mundo; if (api.mundo) mundo.montar({ bw: D.bw, bd: D.bd, u, mundo: api.mundo, hechas: brotes() }); mundo.dia(encontradas(), true); }
    const cielo = [[0, u * 1.02, -D.bd / 2 - u * 0.62 - 0.35]];
    // el reflejo del estudio gira con el picado: cruza la laca en diagonal en vez de velarla entera
    escena.environmentRotation.set(0.12 + (D.alza - 0.76) * 0.65, 0.5 + (D.alza - 0.76) * 0.9, 0);
    // al final la cámara baja casi a la altura de la mesa: es lo que da fondo al desplegable
    baseFin = vidaFinal ? encajar(D.bw < D.bd * 0.8 ? 0.62 : 0.42, { x: W * 0.06, y: libre.y, w: W * 0.88, h: H - libre.y - (bajo ? 78 : 160) }, an, fo, teatro.techo(D.bw, D.bd), cielo) : null;
    base = encajar(D.alza, libre, an, fo, 0.2, cielo);
    reverso?.mira.set(0, 1 / Math.tan(D.alza)); // desde aquí las capas del reverso quedan centradas
    mirar(true); // los botones van donde acaban las cartas, aunque la cámara aún esté llegando o temblando
    const sitios = [];
    for (let i = 0; i < D.cols * D.filas; i++) {
      const [x, z] = casa(i); let a = 9e9, b = 9e9, c = -9e9, d = -9e9;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { v3.set(x + (sx * D.cw) / 2, Y0 + T / 2, z + (sz * D.ch) / 2).project(camara); const X = ((v3.x + 1) / 2) * W, Y = ((1 - v3.y) / 2) * H; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y); }
      sitios.push([a, b, c - a, d - b]);
    }
    D.px = sitios[0][2] / D.cw; // píxeles por unidad: decide cuánto crece la carta levantada
    mP.uniforms.uEsc.value = vista.canvas.height / (2 * Math.tan((camara.fov * PI) / 360));
    vista.alPasar({ tipo: "sitios", sitios });
    mirar();
  };

  /* ---------- órdenes de la partida ---------- */
  const pares = [];
  let lento = 1, lentoT = 0, onda = { r: -1, f: 0 }, calor = { x: 0, v: 0 }, metaCalor = 0, metaVida = 0, revela = null, vuelo = false, ambiente = 0;
  const objetivo = new Float32Array(MAX), valor = new Float32Array(MAX), retraso = new Float32Array(MAX);
  const pintarMascara = () => { for (let i = 0; i < D.cols * D.filas; i++) { const c = i % D.cols, f = D.filas - 1 - Math.floor(i / D.cols); datos[(f * D.cols + c) * 4] = 255 * suave(valor[i]); } mascara.needsUpdate = true; };
  const de = (id) => cartas.find((c) => c.id === id);
  const lanzarOnda = (x, z, f = 1) => { if (quieto) return; u.uOnda.value.set(x, z, 0.1, f); onda = { r: 0.1, f }; };
  const estallar = (x, y, z, n, vel, extra = {}) => {
    for (let i = 0; i < n; i++) {
      const a = az() * 6.283, s = vel * (0.35 + az() * 0.9), arr = az() * 0.9 + 0.15;
      grano({ x, y, z, vx: Math.cos(a) * s * (1 - arr * 0.4), vy: arr * s, vz: Math.sin(a) * s * (1 - arr * 0.4), g: 5, roce: 2.2, tam: 0.05 + az() ** 3 * 0.2, vida: 0.5 + az() * 0.8, r: 1, v: 0.62 + az() * 0.3, b: 0.2 + az() * 0.3, ...extra });
    }
  };
  // Fuegos artificiales: el cohete sube con su estela y revienta. Se apunta a un sitio de la pantalla, así siempre se ven
  const cohetes = [], COL = [[1, 0.72, 0.25], [1, 0.26, 0.22], [0.35, 0.8, 1], [1, 0.42, 0.82], [0.5, 1, 0.5], [0.72, 0.5, 1]];
  const rayo = new Vector3();
  const alCielo = (px, py, z = -D.bd / 2 - D.u * 1.1) => { // px, py: fracción del hueco libre; devuelve el punto del plano de detrás del decorado
    rayo.set(((libre.x + libre.w * px) / W) * 2 - 1, 1 - ((libre.y + libre.h * py) / H) * 2, 0.5).unproject(camara).sub(camara.position);
    const k = (z - camara.position.z) / rayo.z;
    return { x: camara.position.x + rayo.x * k, y: camara.position.y + rayo.y * k, z };
  };
  const COLA = 5; // cada chispa deja detrás copias más lentas y pequeñas: eso dibuja la estela
  const chispaLarga = (o, vx, vy, vz, tam, vida) => { for (let k = 0; k < COLA; k++) { const q = 1 - k * 0.055; grano({ ...o, vx: vx * q, vy: vy * q, vz: vz * q, tam: tam * (1 - k * 0.15), vida: vida * (1 - k * 0.06), fuerza: (o.fuerza || 1) * (1 - k * 0.17) }); } };
  // las letras van por delante de todo y a lo ancho de la pantalla entera (al final ya no hay paneles)
  const alEscrito = (d) => { const p = alCielo((d * W - libre.x) / libre.w, 0.02 + ladoLetra() / 2 / libre.h, D.bd * 0.1), q = alCielo((d * W - libre.x + ladoLetra()) / libre.w, 0.1, D.bd * 0.1), o = alCielo((d * W - libre.x) / libre.w, 0.1, D.bd * 0.1); return { ...p, l: q.x - o.x }; };
  const ladoLetra = () => Math.min(W * 0.3, libre.h * 0.34, 210);
  const lanzar = (letra, donde) => {
    const p = letra ? alEscrito(donde) : alCielo(...(donde || [0.08 + az() * 0.84, 0.03 + az() * 0.2])), t = 0.5, alto = D.u * 1.3;
    for (let k = 0; k < 9; k++) grano({ x: p.x, y: p.y - alto - k * 0.05 * D.u, z: p.z, vy: alto / t, roce: 0, tam: D.u * (0.075 - k * 0.006), vida: t, v: 0.8, b: 0.45, fuerza: 1.2 - k * 0.12 });
    cohetes.push({ t, p, letra });
  };
  const reventar = ({ p, letra }) => {
    const c = COL[Math.floor(az() * COL.length)], f = D.u * (1.7 + az() * 0.7), giro = az() * 3;
    grano({ ...p, tam: D.u * 2, vida: 0.24, r: c[0], v: c[1], b: c[2], fuerza: 0.9 });
    vista.alPasar({ tipo: "cohete" });
    if (letra) { // el carácter se abre desde el centro y se queda colgado en el cielo
      const { l } = p;
      for (const [x, y] of trazos(letra)) grano({ ...p, vx: x * l * 4.2, vy: y * l * 4.2, roce: 4.2, tam: l * 0.075, vida: 2.8 + az() * 0.5, r: 1, v: 0.6 + az() * 0.2, b: 0.16, fuerza: ladoLetra() > 150 ? 1.25 : 0.8 });
      return;
    }
    const tipo = Math.floor(az() * 3), n = tipo === 2 ? 46 : 58;
    for (let i = 0; i < n; i++) {
      const b = tipo === 1 ? (i / n) * 6.283 : az() * 6.283, h = tipo === 1 ? 0 : 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - h * h), s = f * (0.94 + az() * 0.12);
      let x = Math.cos(b) * q * s, y = h * s, z = Math.sin(b) * q * s;
      if (tipo === 1) { const e = Math.sin(giro) * 0.5; y = z * 0.8 + x * e; z *= 0.5; } // anillo inclinado
      const w = tipo === 2; // sauce: oro que cae despacio
      const o = { ...p, r: w ? 1 : c[0], v: w ? 0.7 : c[1], b: w ? 0.28 : c[2], g: w ? 1.1 : 0.7, roce: w ? 1.15 : 1.5, fuerza: 1.5 };
      chispaLarga(o, x, y, z, D.u * 0.06, (w ? 1.7 : 1.15) + az() * 0.4);
    }
    if (tipo === 1) for (let i = 0; i < 26; i++) { const b = az() * 6.283, s = f * 0.4 * az(); grano({ ...p, vx: Math.cos(b) * s, vy: Math.sin(b) * s, roce: 1.4, g: 0.6, tam: D.u * 0.08, vida: 0.9 + az() * 0.5, r: 1, v: 0.95, b: 0.8, fuerza: 1.4 }); }
  };
  // lo que flota en el aire de cada mundo: [por segundo, sale de…, datos]
  let aire = 0;
  const CLIMA = {
    luciernagas: [9, () => ({ y: 0.1 + az() * D.u, vy: 0.08, aleteo: 1.1, tam: 0.07 + az() * 0.07, vida: 3 + az() * 2, r: 0.75, v: 1, b: 0.3, fuerza: 1.1 })],
    brasas: [13, () => ({ y: -0.4, vy: 0.7 + az() * 0.7, aleteo: 0.9, tam: 0.05 + az() * 0.07, vida: 2.5 + az() * 2, r: 1, v: 0.45 + az() * 0.3, b: 0.12, fuerza: 1.1 })],
    petalos: [11, () => ({ y: D.u * 1.5, vy: -0.55 - az() * 0.35, vx: 0.35, aleteo: 1.5, tam: 0.1 + az() * 0.08, vida: 5, r: 1, v: 0.6, b: 0.74, tapa: 0.95, fuerza: 0.95 })],
    nieve: [18, () => ({ y: D.u * 1.5, vy: -0.45 - az() * 0.3, vx: 0.1, aleteo: 0.8, tam: 0.06 + az() * 0.07, vida: 6, r: 0.95, v: 0.97, b: 1, tapa: 0.8, fuerza: 0.9 })],
    hojas: [8, () => ({ y: D.u * 1.5, vy: -0.6 - az() * 0.35, vx: -0.4, aleteo: 1.9, tam: 0.1 + az() * 0.09, vida: 5, r: 1, v: 0.5 + az() * 0.25, b: 0.12, tapa: 0.95, fuerza: 0.95 })],
    destellos: [10, () => ({ y: az() * D.u * 1.2, vy: 0.12, aleteo: 0.6, tam: 0.06 + az() * 0.12, vida: 1.6 + az() * 1.6, r: 1, v: 0.9, b: 0.6, fuerza: 1 })],
  };
  const soplar = (dt) => {
    const [ritmo, hacer] = CLIMA[api.mundo?.clima] || []; if (!ritmo) return;
    for (aire += dt * ritmo; aire >= 1; aire--) grano({ x: (az() - 0.5) * Math.max(D.bw, D.u * 2.6) * 1.5, z: az() < 0.8 ? -D.bd / 2 - az() * D.u : (az() - 0.5) * D.bd, roce: 0, ...hacer() });
  };
  const saltar = (x, z, f, alcance, menos) => {
    if (quieto) return;
    for (const c of cartas) if (c.modo === "casa" && !menos?.includes(c)) { const d = Math.hypot(c.x.x - x, c.z.x - z); if (d < alcance) { c.salto = { t: d * 0.05, v: f * (1 - d / alcance), dx: (c.x.x - x) / (d + 0.3), dz: (c.z.x - z) / (d + 0.3) }; } }
  };
  const caer = (c) => { c.modo = "casa"; c.sonada = false; c.metaLuz = 0; c.tiembla = -1; c.y.v = Math.min(c.y.v, 0) - 0.6; if (quieto) posarYa(c); };
  const posarYa = (c) => { Object.assign(c.x, { x: c.hx, v: 0 }); Object.assign(c.z, { x: c.hz, v: 0 }); Object.assign(c.y, { x: Y0, v: 0 }); for (const k of ["giro", "incl", "lado", "ry", "luz"]) Object.assign(c[k], { x: 0, v: 0 }); Object.assign(c.esc, { x: 1, v: 0 }); c.sonada = true; };
  const escAlta = () => cotas(104 / (D.px * Math.min(D.cw, D.ch)), 1.16, 1.95);
  // Las cartas levantadas crecen para leerse: que no se tapen entre sí ni se salgan de la bandeja
  const repartirAlto = () => {
    const arr = cartas.filter((c) => c.modo === "alta"), e = escAlta(), w = D.cw * e, h = D.ch * e;
    const lx = Math.max(0, D.bw / 2 + 0.3 * D.mr - w / 2), lz = Math.max(0, D.bd / 2 + 0.2 - h / 2);
    for (const c of arr) { c.mx = cotas(c.hx, -lx, lx); c.mz = cotas(c.hz, -lz, lz); }
    if (arr.length === 2) {
      const [a, b] = arr, fx = w + 0.12 - Math.abs(a.mx - b.mx), fz = h + 0.12 - Math.abs(a.mz - b.mz);
      if (fx > 0 && fz > 0) {
        const eje = fx * (D.bw < w * 2.1 ? 9 : 1) <= fz * (D.bd < h * 2.1 ? 9 : 1) ? "mx" : "mz", l = eje === "mx" ? lx : lz, q = eje === "mx" ? w + 0.12 : h + 0.12, s = (a[eje] - b[eje] || a.hx - b.hx || 1) > 0 ? 1 : -1;
        const m = cotas((a[eje] + b[eje]) / 2, -Math.max(0, l - q / 2), Math.max(0, l - q / 2));
        a[eje] = m + (s * q) / 2; b[eje] = m - (s * q) / 2;
      }
    }
  };
  const alAlbum = (par) => { if (par.fase === "album") return; par.fase = "album"; par.t = 0; par.ini = [par.a, par.b].map((c) => [c.x.x, c.y.x, c.z.x, c.esc.x, c.giro.x]); };

  const api = {
    /** m: { D, cartas, libre, estado: { abiertas, parejas }, reparto } */
    montar(m) {
      const antes = D;
      D = m.D; libre = m.libre;
      for (const c of cartas) quitarCara(c);
      pares.length = 0; fig.g.visible = false; teatro.vaciar(); if (m.reparto) figuras.vaciar(); else figuras.recolocar(hueco);
      if (!antes || antes.cols !== D.cols || antes.filas !== D.filas || antes.k !== D.k || antes.mr !== D.mr) { montarBandeja(); montarCartas(); }
      mascara?.dispose(); mascara = new DataTexture(datos, D.cols, D.filas); mascara.magFilter = mascara.minFilter = LinearFilter; p.uMascara.value = mascara;
      cartas = m.cartas.map(nueva);
      objetivo.fill(0); valor.fill(0); retraso.fill(0); datos.fill(0);
      metaVida = 0; p.uVida.value = 0; vidaFinal = false; baseFin = null; alFin = alFinT = 0; p.uBrillo.value = 0;
      for (const c of cartas) {
        if (m.estado.parejas.has(c.pareja)) { c.modo = "fuera"; c.hecha = true; objetivo[c.i] = valor[c.i] = 1; }
        else if (m.estado.abiertas.includes(c.id)) { darCara(c); c.modo = "alta"; c.metaLuz = 1; }
        else if (m.reparto && !quieto) {
          c.modo = "mazo"; c.espera = 0.15 + c.i * (cartas.length > 24 ? 0.03 : 0.05);
          c.y.x = 0.6 + c.i * 0.02; c.x.x = (c.i % 3) * 0.05; c.z.x = D.bd / 2 + 4.5; c.ry.x = 2.4 + (c.i % 5) * 0.5;
        }
      }
      if (m.reparto) incienso.f = 0;
      D.u = 0; if (m.reparto && !quieto && !estreno) { estreno = true; entrada = 1; }
      repartirAlto(); pintarMascara(); encuadrar(); posar(); vista.motor.pedir();
    },
    /** El hueco ha cambiado de tamaño pero la disposición es la misma: solo se mueve la cámara */
    ajustar(m) { libre = m.libre; encuadrar(); repartirAlto(); vista.motor.pedir(); },
    cuadro(url, piezas, elMundo) {
      api.piezas = piezas; api.mundo = elMundo; api.pedido = url; if (D && cuerpos) ponerBaraja(); if (D && base) encuadrar();
      p.uCuadro.value = color0;
      const pedido = (api.pedido = url);
      texturas.load(url, (t) => { if (vista.muerta || api.pedido !== pedido) return t.dispose(); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; if (p.uCuadro.value !== color0) p.uCuadro.value.dispose(); p.uCuadro.value = t; vista.repintar(); });
    },
    luz(color) { u.uLuz.value.set(color).lerp(ORO, 0.75).multiplyScalar(0.8); },
    alzar(id) {
      const c = de(id); if (!c) return;
      darCara(c); c.modo = "alta"; c.tono = ORO; c.metaLuz = 0.75; c.sobre = 0; c.tiembla = -1; c.y.v = Math.max(c.y.v, 5.2);
      repartirAlto(); for (const q of pares) alAlbum(q);
      if (!quieto) for (let i = 0; i < 7; i++) grano({ x: c.hx + (az() - 0.5) * D.cw, y: 0.05, z: c.hz + (az() - 0.5) * D.ch, vy: 0.6 + az(), roce: 1.5, tam: 0.05 + az() * 0.05, vida: 0.5 + az() * 0.4, fuerza: 0.7 });
      vista.motor.pedir();
    },
    fallo(ids) { for (const id of ids) { const c = de(id); if (c) { c.tono = ROJO; c.metaLuz = 1; c.tiembla = 0; } } metaCalor = 0; vista.motor.pedir(); },
    soltar(ids) { for (const id of ids) { const c = de(id); if (c?.modo === "alta") caer(c); } vista.motor.pedir(); },
    /** Unión: destino(…) da el punto del álbum en px del lienzo cuando toca volar */
    pareja(idA, idB, { racha, figura, ultima, destino }) {
      const a = de(idA), b = de(idB); if (!a || !b) return;
      for (const q of pares) alAlbum(q);
      const par = { a, b, t: 0, fase: "sube", racha, ultima, destino, figura };
      for (const c of [a, b]) { darCara(c); c.modo = "altar"; c.tono = JADE; c.metaLuz = 0.9; c.tiembla = -1; }
      objetivo[a.i] = objetivo[b.i] = 1; retraso[a.i] = retraso[b.i] = quieto ? 0 : 0.42;
      metaCalor = Math.min(1, racha / 5);
      if (api.piezas) teatro.preparar(api.piezas);
      // una vuelta entera mientras suben: se ven el dorso, el canto y la cara
      if (!quieto) { a.giro.x += PI * 2; b.giro.x -= PI * 2; }
      if (figura) {
        par.fig = null; texturas.load(figura, (t) => { t.colorSpace = SRGBColorSpace; if (vista.muerta || par.posada) return t.dispose(); par.fig = t; vista.repintar(); });
      }
      pares.push(par); vista.motor.pedir();
    },
    /** Todo el cuadro despierta desde el último hueco */
    revelar() {
      const n = D.cols * D.filas, o = pares.at(-1)?.a || { hx: 0, hz: 0 };
      for (let i = 0; i < n; i++) { const [x, z] = casa(i); objetivo[i] = 1; retraso[i] = quieto ? 0 : Math.hypot(x - o.hx, z - o.hz) * 0.05; }
      metaVida = 1; vidaFinal = true; metaCalor = 1; revela = 0; mundo.dia(0.45); mundo.fiesta(quieto); if (!quieto) { for (let i = 0; i < 13; i++) cohetes.push({ t: 0.3 + i * 0.42 }); cohetes.push({ t: 1.5, letra: "真", donde: 0.23 }, { t: 1.85, letra: "棒", donde: 0.77 }); } alFin = quieto ? 1 : 0;
      figuras.irse(); teatro.abrir({ bw: D.bw, bd: D.bd, suelo: SUELO, quieto }); encuadrar();
      lanzarOnda(0, 0, 1.3); vista.motor.pedir();
    },
    sobre(id) { let cambia = false; for (const c of cartas) { const s = c.id === id && c.modo === "casa" ? 1 : 0; if (c.sobre !== s) { c.sobre = s; cambia = true; } } if (cambia) vista.motor.pedir(); },
    puntero(x, y) { if (quieto) return; cam.mira = [cotas(x, -1, 1) * 0.026, cotas(y, -1, 1) * -0.03]; vista.motor.pedir(); },
    tiempo(f, encendido) { incienso.meta = cotas(f, 0, 1); incienso.encendido = encendido && f < 1; if (quieto) incienso.f = incienso.meta; vista.repintar(); },
    parar(si) { api.pausa = si; },
  };

  /* ---------- física ---------- */
  const ir = (s, m, dt, k, c) => { if (quieto) { const d = s.x !== m; s.x = m; s.v = 0; return d; } return muelle(s, m, dt, k, c); };
  const moverCarta = (c, dt) => {
    let vivo = false;
    if (c.modo === "mazo") {
      c.espera -= dt; if (c.espera > 0) return true;
      c.modo = "casa"; c.vuela = 0; c.sonada = false; c.y.v = 5.6; c.y.x = 0.5; vivo = true;
    }
    if (c.modo === "casa") {
      if (c.salto) { c.salto.t -= dt; if (c.salto.t <= 0) { if (c.y.x < Y0 + 0.02) { c.y.v = c.salto.v; c.incl.v += c.salto.dz * c.salto.v * 0.9; c.lado.v -= c.salto.dx * c.salto.v * 0.9; } c.salto = null; } vivo = true; }
      // cae de verdad: gravedad, y al girar rueda sobre su canto
      const enAire = c.y.x > Y0 + 0.001 || c.y.v > 0;
      vivo = ir(c.x, c.hx, dt, 90, 17) || vivo; vivo = ir(c.z, c.hz, dt, 90, 17) || vivo; vivo = ir(c.ry, 0, dt, 60, 13) || vivo;
      vivo = ir(c.esc, 1, dt, 120, 20) || vivo; vivo = ir(c.giro, 0, dt, 190, 21) || vivo;
      vivo = ir(c.hov, c.sobre, dt, 160, 18) || vivo;
      vivo = ir(c.incl, 0, dt, 260, 12) || vivo; vivo = ir(c.lado, 0, dt, 260, 12) || vivo;
      if (enAire) {
        c.y.v -= G * dt; c.y.x += c.y.v * dt; vivo = true;
        const suelo = Y0 + Math.abs(Math.sin(c.giro.x)) * D.cw * 0.5 * c.esc.x;
        if (c.y.x < suelo) {
          const v = -c.y.v; c.y.x = suelo;
          if (Math.abs(c.giro.x) < 0.5 && v > 0.5) {
            c.y.v = v > 1.4 ? v * 0.26 : 0;
            if (!c.sonada) {
              c.sonada = true; c.incl.v += (az() - 0.5) * 2.4; c.lado.v += (az() - 0.5) * 2.4;
              vista.alPasar({ tipo: "golpe", fuerza: Math.min(1, v / 8) });
              if (c.vuela === undefined) { saltar(c.hx, c.hz, 1.5, 2.2, [c]); cam.sac = Math.max(cam.sac, 0.35); polvo(c); }
              c.vuela = undefined;
            }
          } else if (c.y.v < 0) c.y.v = suelo > Y0 + 0.02 ? 0 : -c.y.v * 0.1;
          if (Math.abs(c.y.v) < 0.35 && suelo < Y0 + 0.004) { c.y.x = Y0; c.y.v = 0; }
        }
      }
      if (!enAire && c.cara && Math.abs(c.giro.x) < 0.02) quitarCara(c);
    } else if (c.modo === "alta") {
      const e = escAlta();
      // despega recta y solo entonces gira
      const sube = c.y.x > Y0 + 0.22 || quieto;
      vivo = ir(c.y, 0.95, dt, 95, 13) || vivo;
      vivo = ir(c.x, sube ? c.mx : c.hx, dt, 110, 18) || vivo; vivo = ir(c.z, sube ? c.mz : c.hz, dt, 110, 18) || vivo;
      vivo = ir(c.giro, sube ? PI : 0, dt, 105, 14.5) || vivo; vivo = ir(c.incl, sube ? (PI / 2 - D.alza) * 0.9 : 0, dt, 80, 13) || vivo;
      vivo = ir(c.lado, 0, dt, 80, 12) || vivo; vivo = ir(c.ry, 0, dt, 80, 14) || vivo; vivo = ir(c.esc, sube ? e : 1, dt, 90, 14) || vivo; vivo = ir(c.hov, 0, dt, 160, 18) || vivo;
      if (c.tiembla >= 0) { c.tiembla += dt; vivo = true; if (c.tiembla > 0.75) c.tiembla = -1; }
    }
    vivo = ir(c.luz, c.metaLuz || 0, dt, 120, 17) || vivo;
    return vivo;
  };
  const polvo = (c) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + az() * 0.4; grano({ x: c.hx + (Math.cos(a) * D.cw) / 2, y: 0.03, z: c.hz + (Math.sin(a) * D.ch) / 2, vx: Math.cos(a) * 1.3, vz: Math.sin(a) * 1.3, vy: 0.25, roce: 3.4, tam: 0.22, crece: 0.5, vida: 0.55 + az() * 0.2, r: 0.85, v: 0.68, b: 0.45, tapa: 0.5, fuerza: 0.16 }); } };

  const q3 = new Vector3(), arr3 = new Vector3();
  const altar = (par) => {
    const d = base.dist * 0.56, uni = porPx(d), bajo = libre.h < 360;
    const px = Math.min((libre.w * 0.8) / (2 * D.cw), 290 / D.cw, (libre.h * (bajo ? 0.6 : 0.44)) / D.ch, 300 / D.ch);
    enPantalla(libre.x + libre.w / 2, libre.y + libre.h * (par.figura ? (bajo ? 0.64 : 0.57) : 0.5), d, q3);
    return { esc: px * uni, d, px };
  };
  const moverPar = (par, dt) => {
    par.t += dt;
    const { a, b } = par, inc = PI / 2 - base.alza;
    if (par.fase !== "album") {
      // abiertas como un libro y con vaivén: se ve el canto de las cartas
      const V = quieto ? 0 : 0.3, vai = quieto ? 0 : Math.sin(Math.max(0, par.t - 0.5) * 2.1) * 0.2;
      const A = altar(par), junto = par.t > (quieto ? 0 : 0.36), sep = D.cw * A.esc * (junto ? 0.5 * Math.cos(V) + 0.012 : 0.92), fv = -Math.sin(vai) * sep, sube = suave(tramo(par.t, 0, 0.16));
      camara.matrixWorld.extractBasis(dx, dy, dz);
      // la izquierda es la española
      [[a, -1], [b, 1]].forEach(([c, s]) => {
        const k = junto ? 420 : 130, am = junto ? 25 : 17;
        ir(c.x, q3.x + (dx.x * sep + dz.x * fv) * s, dt, k, am); ir(c.y, q3.y + (dx.y * sep + dz.y * fv) * s, dt, k, am); ir(c.z, q3.z + (dx.z * sep + dz.z * fv) * s, dt, k, am);
        ir(c.giro, PI + s * V + vai, dt, junto ? 150 : 60, junto ? 18 : 11); ir(c.incl, inc * sube, dt, 130, 17); ir(c.esc, A.esc, dt, 130, 17); ir(c.lado, 0, dt, 90, 14); ir(c.ry, junto ? 0 : s * -0.16, dt, 160, 16); ir(c.luz, 1, dt, 90, 14);
      });
      if (par.fase === "sube" && par.t > (quieto ? 0 : 0.44)) {
        par.fase = "unida"; par.fig0 = par.t;
        vista.alPasar({ tipo: "union", racha: par.racha });
        a.hecha = b.hecha = true; mundo.dia(encontradas());
        for (const s of mundo.brotar(brotes(), quieto)) if (!quieto) for (let i = 0; i < 40; i++) grano({ x: s.x + (az() - 0.5) * D.u * 0.8, y: -0.1, z: s.z + 0.2, vx: (az() - 0.5) * 1.6, vy: 1.4 + az() * 3.4, vz: az() * 0.6, g: 2.4, roce: 0.9, tam: 0.07 + az() ** 2 * 0.2, vida: 0.9 + az() * 0.9, v: 0.66 + az() * 0.25, b: 0.25 });
        if (!quieto) {
          const n = 46 + par.racha * 14;
          estallar(q3.x, q3.y, q3.z, Math.min(130, n), 3.4 + par.racha * 0.35, { g: 3.4 });
          lanzarOnda(q3.x, q3.z - 0.6, 0.9 + par.racha * 0.12); saltar(q3.x, q3.z - 0.6, 1.5 + Math.min(1.6, par.racha * 0.3), 9);
          golpeLuz.position.copy(q3); golpeLuz.intensity = 16 + par.racha * 3; cam.sac = Math.min(1, 0.5 + par.racha * 0.1);
          if (par.ultima) { lento = 0.3; lentoT = 0.34; }
          cam.zoom.v -= 1.1; if (par.racha >= 3) for (let i = 0; i < Math.min(3, par.racha - 2); i++) cohetes.push({ t: 0.1 + i * 0.28 });
        }
      }
      if (par.fase === "unida") {
        mRayos.visible = true; alRayos.x = Math.min(1, alRayos.x + dt * 6);
        mRayos.position.copy(q3).addScaledVector(dz, -(0.14 + D.cw * 0.5) * A.esc); mRayos.quaternion.copy(camara.quaternion); mRayos.rotateZ(quieto ? 0 : par.t * 0.45);
        mRayos.scale.setScalar(D.cw * A.esc * (3.1 + Math.min(1, par.racha * 0.15)) * (0.7 + 0.3 * suave(tramo(par.t, 0.44, 0.8))));
      }
      if (par.fig) {
        const x = quieto ? 1 : tramo(par.t, 0.5, 0.95), s = x <= 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
        figTam = Math.min(230 * porPx(A.d), Math.min(D.cw, D.ch) * A.esc * (libre.h < 360 ? 0.66 : 1.2));
        fig.g.visible = s > 0.01; fig.poner(par.fig);
        fig.g.quaternion.copy(camara.quaternion); fig.g.scale.setScalar(figTam * Math.max(0.01, s));
        // sale girando y se queda meciéndose: enseña el grosor
        if (!quieto) { fig.g.rotateY((1 - x) ** 2 * -5 + Math.sin(Math.max(0, par.t - 0.6) * 2.4) * 0.42); fig.g.rotateX(0.08); }
        fig.g.position.copy(q3).addScaledVector(dy, (D.ch * A.esc) / 2 + figTam * 0.3 + Math.sin(par.t * 3) * 0.03 * A.esc).addScaledVector(dz, 0.42 * A.esc);
      }
      if (par.t > (par.ultima ? 1.75 : 1.95)) alAlbum(par);
      return true;
    }
    // vuelo al álbum: se pliegan una sobre otra y se van en arco dejando polvo de oro
    const f = quieto ? 1 : tramo(par.t, 0, 0.5), k = f * f * (3 - 2 * f), dest = par.destino?.() || [W / 2, H];
    const fin = enPantalla(dest[0], dest[1], base.dist * 0.6, arr3), chico = (54 * porPx(base.dist * 0.6)) / D.ch;
    [a, b].forEach((c, i) => {
      const o = par.ini[i];
      c.x.x = o[0] + (fin.x - o[0]) * k; c.z.x = o[2] + (fin.z - o[2]) * k; c.y.x = o[1] + (fin.y - o[1]) * k + Math.sin(k * PI) * 0.35;
      c.esc.x = o[3] + (chico - o[3]) * k; c.ry.x = Math.sin(k * PI) * 0.5; c.luz.x = 1 - k * 0.5; c.incl.x = inc; c.giro.x = PI + (o[4] - PI) * (1 - k); c.giro.v = 0;
    });
    // la figura no se va al álbum: cae a la bandeja y se queda en el hueco de su pareja
    if (!par.posada && (f > 0.12 || quieto)) {
      par.posada = true;
      const v = fig.g.visible && par.fig && !pares.some((q) => q !== par && q.fase === "unida"), o = v ? fig.g.position : a.y.x ? { x: a.x.x, y: a.y.x, z: a.z.x } : null;
      if (!vidaFinal) figuras.posar({ pareja: a.pareja, i: b.i, textura: par.fig, casa: hueco(b.i), desde: quieto ? null : { x: o.x, y: o.y, z: o.z, alto: v ? figTam : 0.1 } });
      if (v) fig.g.visible = false;
    }
    if (!quieto) for (let i = 0; i < 2; i++) grano({ x: a.x.x + (az() - 0.5) * 0.4, y: a.y.x, z: a.z.x, vx: (az() - 0.5) * 0.6, vy: (az() - 0.5) * 0.6, vz: 0, g: 1, roce: 1, tam: 0.06 + az() * 0.09, vida: 0.4 + az() * 0.4 });
    if (f >= 1) { a.modo = b.modo = "fuera"; quitarCara(a); quitarCara(b); pares.splice(pares.indexOf(par), 1); vista.alPasar({ tipo: "guardada", pareja: a.pareja }); }
    return true;
  };

  const M = new Group();
  let dtAhora = 0;
  const posar = () => {
    let n = 0, na = 0;
    for (const c of cartas) {
      if (c.modo === "fuera") continue;
      const tem = c.tiembla >= 0 ? Math.sin(c.tiembla * 62) * 0.085 * Math.exp(-c.tiembla * 5.5) : 0;
      M.position.set(c.x.x + tem, c.y.x + c.hov.x * 0.13, c.z.x);
      M.rotation.set(c.incl.x + c.hov.x * 0.13, c.ry.x + c.tuerce * (c.modo === "casa" ? 1 : 0), c.giro.x + c.lado.x + tem * 0.9);
      M.scale.setScalar(c.esc.x); M.updateMatrixWorld();
      cuerpos.setMatrixAt(n, M.matrixWorld); dorsos.setMatrixAt(n++, M.matrixWorld);
      if (c.cara) { c.cara.position.copy(M.position); c.cara.rotation.copy(M.rotation); c.cara.scale.copy(M.scale); c.cara.visible = Math.cos(c.giro.x) < 0.5; c.cara.material.emissiveIntensity = 0.1 + Math.max(0, c.luz.x) * 0.16; if (c.rev.value < 1 && Math.cos(c.giro.x) < -0.1) { c.rev.value = Math.min(1, c.rev.value + dtAhora / 0.6); vista.motor.pedir(); } }
      if (c.luz.x > 0.02 && auras[na]) { const h = auras[na++]; h.visible = true; h.position.copy(M.position); h.rotation.copy(M.rotation); h.scale.copy(M.scale); h.material.opacity = Math.min(1, c.luz.x) * 0.55; h.material.color.copy(c.tono); }
    }
    for (; na < auras.length; na++) auras[na].visible = false;
    if (cuerpos) { cuerpos.count = dorsos.count = n; cuerpos.instanceMatrix.needsUpdate = dorsos.instanceMatrix.needsUpdate = true; }
    const { L, f } = incienso;
    incienso.vara.scale.x = Math.max(0.001, L * (1 - f)); incienso.brasa.position.x = L * (1 - f); incienso.brasa.visible = incienso.encendido || f === 0;
  };

  // Si el aparato no llega a unos 30 fotogramas por segundo mientras se mueven las cartas, baja la nitidez por pasos
  const ritmo = { antes: 0, n: 0, ms: 0 };
  const medirRitmo = () => {
    const t = performance.now(), d = t - ritmo.antes;
    ritmo.antes = t;
    if (d > 400) return; // venía de reposo
    ritmo.n++; ritmo.ms += d;
    if (ritmo.n < 24) return;
    const media = ritmo.ms / ritmo.n, dpr = Math.min(vista.tope, window.devicePixelRatio || 1);
    ritmo.n = ritmo.ms = 0;
    if (media > 36 && dpr > 0.8) vista.nitidez(Math.max(0.8, dpr * 0.8));
  };

  const paso = (dt) => {
    if (!D || !base) return false;
    dt = Math.max(0, dt); // un reloj que salta atrás dejaría las cartas esperando en el mazo
    let vivo = false;
    if (lentoT > 0) { lentoT -= dt; if (lentoT <= 0) lento = 1; }
    const reloj = u.uT.value; u.uT.value = quieto ? 0 : reloj + dt;
    dt *= lento;
    const n = Math.max(1, Math.ceil(dt / 0.0111)), h = dt / n;
    for (let s = 0; s < n; s++) {
      for (const c of cartas) if (c.modo !== "fuera" && c.modo !== "altar") vivo = moverCarta(c, h) || vivo;
      for (const q of [...pares]) vivo = moverPar(q, h) || vivo;
    }
    if (vivo && !document.hidden) medirRitmo();
    for (let i = cohetes.length - 1; i >= 0; i--) if ((cohetes[i].t -= dt) <= 0) { const [c] = cohetes.splice(i, 1); if (c.p) reventar(c); else lanzar(c.letra, c.donde); }
    if (!quieto && !api.pausa) soplar(dt);
    if (entrada > 0) { entrada = Math.max(0, entrada - dt / 2.4); vivo = true; }
    mundo.paso(dt, u.uT.value, camara, quieto); dtAhora = dt;
    // el color vuelve al cuadro
    if (mRayos.visible) { if (!pares.some((q) => q.fase === "unida")) alRayos.x -= dt * 4; mRayos.material.opacity = Math.max(0, alRayos.x) * 0.9; if (alRayos.x <= 0) { alRayos.x = 0; mRayos.visible = false; } vivo = true; }
    let cambia = false;
    for (let i = 0; i < D.cols * D.filas; i++) if (valor[i] < objetivo[i]) { if (retraso[i] > 0) retraso[i] -= dt; else valor[i] = quieto ? 1 : Math.min(1, valor[i] + dt * 0.95); cambia = true; }
    if (cambia) { pintarMascara(); p.uBrillo.value = Math.min(0.9, p.uBrillo.value + dt * 3); vivo = true; } else if (p.uBrillo.value > 0.001) { p.uBrillo.value *= Math.exp(-dt * 2.4); vivo = true; }
    if (metaVida > p.uVida.value) { p.uVida.value = quieto ? 1 : Math.min(1, p.uVida.value + dt * 0.8); vivo = true; }
    if (onda.r > 0) { onda.r += dt * 9.5; const f = Math.max(0, 1 - onda.r / 11); u.uOnda.value.z = onda.r; u.uOnda.value.w = onda.f * f * f; if (f <= 0) onda.r = -1; vivo = true; }
    if (golpeLuz.intensity > 0.05) { golpeLuz.intensity *= Math.exp(-dt * 5); vivo = true; } else golpeLuz.intensity = 0;
    vivo = ir(calor, metaCalor, dt, 20, 8) || vivo;
    mOro.emissiveIntensity = Math.max(0, calor.x) * (0.55 + (quieto ? 0 : 0.18 * Math.sin(u.uT.value * 5)));
    cam.sac *= Math.exp(-dt * 7);
    if (!quieto) {
      // vaivén leve durante el juego y paseo amplio al final: el paralaje es lo que enseña el volumen
      const paseo = vidaFinal ? Math.sin(alFinT * 0.75) * 0.26 * suave(alFin) : Math.sin(u.uT.value * 0.42) * 0.016;
      if (vidaFinal) alFinT += dt;
      vivo = ir(cam.orb, cam.mira[0] * (vidaFinal ? 0.3 : 1) + paseo, dt, 30, 10) || vivo; vivo = ir(cam.alz, vidaFinal ? 0 : cam.mira[1], dt, 30, 10) || vivo; vivo = ir(cam.zoom, 1, dt, 7, 5) || vivo;
      if (vidaFinal && alFin < 1) { alFin = Math.min(1, alFin + dt / 1.5); vivo = true; }
      // brasas del borde con la racha y fuente de polvo de oro cuando el cuadro despierta
      if (calor.x > 0.45 && az() < dt * 26 * calor.x) { const s = az() < 0.5 ? -1 : 1, l = az() < 0.5; grano({ x: l ? (s * D.bw) / 2 : (az() - 0.5) * D.bw, y: 0.25, z: l ? (az() - 0.5) * D.bd : (s * D.bd) / 2, vy: 0.7 + az() * 0.9, vx: (az() - 0.5) * 0.3, aleteo: 0.5, roce: 0.3, tam: 0.05 + az() * 0.08, vida: 1 + az(), v: 0.5 + az() * 0.25, b: 0.12 }); }
      if (revela !== null) { revela += dt; if (revela < 1.9) for (let i = 0; i < Math.ceil(dt * 130); i++) grano({ x: (az() - 0.5) * D.bw, y: 0, z: (az() - 0.5) * D.bd, vy: 1.6 + az() * 3, vx: (az() - 0.5) * 0.8, vz: (az() - 0.5) * 0.8, g: 1.4, aleteo: 1.2, roce: 0.6, tam: 0.05 + az() ** 2 * 0.17, vida: 1 + az() * 1.1, v: 0.66 + az() * 0.25, b: 0.25 }); else revela = null; vivo = true; }
      if (incienso.f !== incienso.meta) { incienso.f += (incienso.meta - incienso.f) * Math.min(1, dt * 2.5); if (Math.abs(incienso.f - incienso.meta) < 0.0004) incienso.f = incienso.meta; }
      if (incienso.encendido) { incienso.humo -= dt; if (incienso.humo < 0) { incienso.humo = 0.16; const g = incienso.g.position; grano({ x: g.x + incienso.L * (1 - incienso.f), y: g.y + 0.04, z: g.z, vy: 0.42, vx: 0.05, aleteo: 0.3, roce: 0.1, tam: 0.09, crece: 0.16, vida: 1.7, r: 0.8, v: 0.85, b: 0.9, tapa: 0.4, fuerza: 0.13 }); } }
    }
    vivo = figuras.paso(dt, u.uT.value, { alza: base.alza, suelo: SUELO, quieto, alCaer(x, z) {
      vista.alPasar({ tipo: "golpe", fuerza: 0.55 }); if (quieto) return;
      cam.sac = Math.max(cam.sac, 0.3); saltar(x, z, 1.1, 1.9); estallar(x, 0.08, z, 16, 1.7, { g: 3.2 });
    } }) || vivo;
    { // el desplegable: cada pieza se pone en pie con un golpe de polvo de oro
      const e = teatro.paso(dt, u.uT.value, quieto);
      if (e) { vivo = true; if (e.salta && !quieto) { const s = e.salta; vista.alPasar({ tipo: "golpe", fuerza: 0.35 }); cam.sac = Math.max(cam.sac, 0.25); estallar(s.x, 0.1, s.z + 0.15, 14, 1.9, { g: 3 }); } }
    }
    let k = 0;
    for (const g of granos) {
      if (g.vida > 0) {
        g.vida -= dt; const q = Math.exp(-g.roce * dt);
        g.vx *= q; g.vz *= q; g.vy = g.vy * q - g.g * dt;
        g.x += (g.vx + Math.sin(g.vida * 5 + k) * g.aleteo * 0.5) * dt; g.y += g.vy * dt; g.z += g.vz * dt; g.tam += g.crece * dt;
        const f = Math.max(0, Math.min(1, (g.vida / g.total) * 1.6)) * Math.min(1, (1 - g.vida / g.total) * 9 + 0.1) * g.fuerza;
        const a = k * 3, b = k * 4; pPos[a] = g.x; pPos[a + 1] = g.y; pPos[a + 2] = g.z; pCol[b] = g.r * f; pCol[b + 1] = g.v * f; pCol[b + 2] = g.b * f; pCol[b + 3] = g.tapa * f; pTam[k] = Math.max(0, g.tam); vivo = true;
      } else pTam[k] = 0;
      k++;
    }
    for (const a of ["position", "aCol", "aTam"]) gP.attributes[a].needsUpdate = true;
    mirar(); posar();
    // las hojas y el humo siguen aunque nadie juegue (el motor baja solo el ritmo en reposo)
    if (!quieto && !api.pausa) { ambiente += dt; vivo = true; }
    return vivo;
  };

  if (import.meta.env.DEV) window.__mm = { vista, paso, api, ver: () => cartas }; // para revisar los efectos fotograma a fotograma
  return {
    escena, camara,
    redim() { W = vista.canvas.clientWidth; H = vista.canvas.clientHeight; vista.alPasar({ tipo: "tamano" }); },
    actualizar(_, primera) { if (primera) vista.alPasar({ tipo: "api", api }); },
    paso,
    fuera() { fig.fuera(); figuras.fuera(); teatro.fuera(); mundo.fuera(); reverso?.fuera(); caras?.fuera(); u.uHojas.value.dispose(); mP.uniforms.uMapa.value.dispose(); mascara?.dispose(); color0.dispose(); if (p.uCuadro.value !== color0) p.uCuadro.value.dispose(); },
  };
}
