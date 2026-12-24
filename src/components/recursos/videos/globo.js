// v34 · «El salto en la nube»: esfera armilar de bronce con el globo lacado dentro. Al elegir país, la nube dorada
// salta en arco hasta él, globo y anillos giran con su peso y el farolillo de allí se enciende.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, RingGeometry, Scene, ShaderMaterial, ShadowMaterial, SphereGeometry, Sprite, SpriteMaterial, Vector2, Vector3,
} from "three";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro } from "../../tres/relieve.js";
import { ALZA, ATLANTICO, encuadrar, mira, VISION } from "./encuadre.js";
import { PAISES } from "./tierras.js";
import { pintarBronce, pintarGlobo, pintarLimbo } from "./globoTexturas.js";
import { anillo, banda, dragon, farol, nube, unir, voluta } from "./piezasArmilla.js";

const G = Math.PI / 180, NOMBRES = Object.keys(PAISES), VUELO = 1.45, DURA = 2;
const punto = ([lon, lat], r = 1) => new Vector3(Math.cos(lat * G) * Math.cos(lon * G) * r, Math.sin(lat * G) * r, -Math.cos(lat * G) * Math.sin(lon * G) * r);
const sitio = (p) => (PAISES[p] ? PAISES[p].faro : ATLANTICO);

function halo() {
  const c = lienzo(128), x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, "rgba(255,214,130,1)"); g.addColorStop(0.18, "rgba(255,150,50,.62)"); g.addColorStop(0.5, "rgba(230,70,20,.16)"); g.addColorStop(1, "rgba(200,40,10,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export default async function crearGlobo(vista, ini) {
  const quieto = vista.quieto, grande = (vista.px || 600) > 640;
  await document.fonts?.ready;
  const escena = new Scene(), camara = new PerspectiveCamera(VISION, 1, 0.1, 40);
  escena.environmentIntensity = 0.62;
  const sol = new DirectionalLight("#ffeccb", 2.5);
  sol.position.set(-2.3, 6.4, 3.8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(grande ? 2048 : 1024, grande ? 2048 : 1024);
  Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.8, near: 1, far: 14 });
  sol.shadow.radius = 5; sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.02;
  const filo = new DirectionalLight("#ff9a6a", 0.9);
  filo.position.set(4, 1.5, -3);
  escena.add(sol, filo);
  const obra = new Group();
  escena.add(obra);

  // --- materiales ---
  const tB = pintarBronce(256, false);
  await respiro();
  const tE = pintarBronce(256, true);
  const deTextura = (t, extra) => new MeshStandardMaterial({ map: t.map, roughnessMap: t.orm, metalnessMap: t.orm, normalMap: t.normal, roughness: 1, metalness: 1, ...extra });
  const mBronce = deTextura(tB), mEscama = deTextura(tE);
  const mOro = new MeshStandardMaterial({ color: "#ffc55c", metalness: 1, roughness: 0.24 });
  const mLaca = new MeshPhysicalMaterial({ color: "#6d0a14", roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08 });
  const limbo = (tipo, W = 2048, H = 96) => deTextura(pintarLimbo(grande ? W : W / 2, grande ? H : H / 2, tipo), { side: 2 });
  const mTerm = Object.assign(limbo("terminos"), { envMapIntensity: 1.7 }), mRamas = limbo("ramas"), mLiso = limbo("liso", 2048, 48);
  await respiro();

  // --- globo ---
  const t = await pintarGlobo(grande ? 2048 : 1024);
  const luzPais = { value: 0 }, cualPais = { value: 0 };
  const mGlobo = new MeshPhysicalMaterial({ map: t.color, roughnessMap: t.orm, metalnessMap: t.orm, normalMap: t.normal, normalScale: new Vector2(1.1, 1.1), roughness: 1, metalness: 1, clearcoat: 0.45, clearcoatRoughness: 0.16, envMapIntensity: 1.1 });
  mGlobo.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { marca: { value: t.marca }, luzPais, cualPais });
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D marca; uniform float luzPais, cualPais;")
      // el país elegido se pone al rojo, como esmalte con luz detrás
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float mp = texture2D(marca, vMapUv).r * 5.1;
        float es = (1.0 - smoothstep(0.15, 0.4, abs(mp - cualPais))) * step(0.5, cualPais) * luzPais;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.02, 0.03), es * 0.94);
        metalnessFactor = mix(metalnessFactor, 0.2, es); roughnessFactor = mix(roughnessFactor, 0.3, es);
        totalEmissiveRadiance += vec3(1.0, 0.04, 0.02) * es * 0.24;`);
  };
  t.marca.magFilter = t.marca.minFilter = 1003; t.marca.generateMipmaps = false; t.marca.needsUpdate = true;
  mGlobo.userData.marca = t.marca;
  const giro = new Group(), bola = new Mesh(new SphereGeometry(1, 128, 80), mGlobo);
  giro.rotation.order = "XYZ";
  bola.castShadow = bola.receiveShadow = true;
  giro.add(bola);
  const eje = new Mesh(unir([-1, 1].flatMap((s) => [new CylinderGeometry(0.03, 0.03, 0.24, 16).translate(0, s * 1.1, 0), new SphereGeometry(0.055, 18, 14).translate(0, s * 1.24, 0), new CylinderGeometry(0.1, 0.12, 0.03, 24).translate(0, s * 1.0, 0)])), mOro);
  giro.add(eje);
  obra.add(giro);
  await respiro();

  // --- anillos: dos fijos (meridiano y horizonte) y dos que giran al saltar ---
  const aro = (ri, re, alto, m, donde, ...bandas) => {
    const g = new Group();
    g.add(new Mesh(anillo(ri, re, alto), mBronce));
    for (const [a, b, y, mm] of bandas) g.add(new Mesh(banda(a, b, y), mm || m));
    donde.add(g);
    return g;
  };
  const h = 0.05, horizonte = aro(1.36, 1.62, h, mTerm, obra, [1.38, 1.6, [h / 2 + 0.002, h / 2 + 0.002]], [1.622, 1.622, [-h / 2 + 0.012, h / 2 - 0.012], mLiso]);
  const meridiano = aro(1.66, 1.78, 0.07, mRamas, obra, [1.672, 1.768, [0.037, 0.037]]);
  meridiano.rotation.x = Math.PI / 2;
  meridiano.rotation.y = 0.0;
  const movil = new Group(), dentro = new Group();
  obra.add(movil);
  movil.add(dentro);
  const colur = aro(1.25, 1.32, 0.06, mLiso, movil, [1.322, 1.322, [-0.024, 0.024]], [1.256, 1.314, [0.032, 0.032], mRamas]);
  colur.rotation.set(Math.PI / 2, 0, 0);
  const ecliptica = aro(1.13, 1.21, 0.05, mTerm, dentro, [1.212, 1.212, [-0.024, 0.024]], [1.136, 1.204, [0.027, 0.027], mRamas]);
  // pasadores donde cruzan los anillos
  const pasos = new Mesh(unir([0, 90, 180, 270].map((a) => new SphereGeometry(0.036, 14, 10).translate(Math.cos(a * G) * 1.34, 0, Math.sin(a * G) * 1.34))), mOro);
  obra.add(pasos);

  // --- soporte: cuatro dragones, pilar de nubes y peana ---
  const [cuerpoD, adornoD] = dragon();
  for (let i = 0; i < 4; i++) {
    const d = new Group();
    d.add(new Mesh(cuerpoD, mEscama), new Mesh(adornoD, mOro));
    d.rotation.y = (45 + i * 90) * G;
    obra.add(d);
  }
  const L = (p, m) => new Mesh(new LatheGeometry(p.map((v) => new Vector2(...v)), 96), m);
  const peana = L([[0, -2.12], [1.38, -2.12], [1.42, -2.09], [1.42, -2.0], [1.36, -1.97]], mBronce);
  const faja = L([[1.36, -1.97], [1.3, -1.95], [1.29, -1.88], [1.33, -1.86]], mLaca);
  const tapa = L([[1.33, -1.86], [1.35, -1.84], [1.33, -1.815], [1.2, -1.8], [0.3, -1.8], [0.2, -1.74]], mBronce);
  const borde = new Mesh(banda(1.422, 1.422, [-2.085, -2.005]), mLiso);
  const pilar = L([[0.2, -1.76], [0.26, -1.66], [0.13, -1.55], [0.1, -1.4], [0.17, -1.28], [0.1, -1.2], [0.09, -1.12]], mBronce);
  const nubes = [];
  for (let i = 0; i < 12; i++) nubes.push(voluta(0.1, 0.017, i % 2 ? 1 : -1).translate(0, -1.915 + 0.0, 1.32).rotateY((i * 30 + 15) * G).scale(1, 1, 1));
  for (let i = 0; i < 6; i++) nubes.push(voluta(0.13, 0.022, i % 2 ? 1 : -1).translate(0, -1.62 + (i % 2) * 0.24, 0.17).rotateY(i * 60 * G));
  for (const g of nubes.slice(0, 12)) g.translate(0, 1.915, 0).scale(1, 0.55, 1).translate(0, -1.915, 0);
  obra.add(peana, faja, tapa, borde, pilar, new Mesh(unir(nubes), mOro));
  obra.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const suelo = new Mesh(new PlaneGeometry(9, 9), new ShadowMaterial({ opacity: 0.42 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -2.125; suelo.receiveShadow = true;
  escena.add(suelo);
  await respiro();

  // --- farolillos ---
  const tHalo = halo(), arriba = new Vector3(0, 1, 0);
  const faros = NOMBRES.map((n, i) => {
    const seda = new MeshStandardMaterial({ color: "#a30d18", roughness: 0.5, emissive: new Color("#ff3a0a"), emissiveIntensity: 0, side: 2 });
    const f = farol(seda, mOro), base = punto(PAISES[n].faro), asta = new Mesh(new CylinderGeometry(0.006, 0.008, 1, 8).translate(0, 0.5, 0), mOro);
    const pie = new Mesh(new SphereGeometry(0.02, 12, 10), mOro);
    pie.position.copy(base);
    const luz = new Sprite(new SpriteMaterial({ map: tHalo, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
    giro.add(pie);
    escena.add(asta, f, luz);
    f.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return { n, i, f, asta, luz, seda, base, fuego: { x: 0, v: 0 }, talla: { x: 1, v: 0 }, baila: { x: 0, v: 0 } };
  });
  const lumbre = new PointLight("#ff8a3a", 0, 1.4, 1.6);
  escena.add(lumbre);

  // --- nube, estela, chispas y onda ---
  const mNube = new MeshPhysicalMaterial({ color: "#ffcd68", metalness: 0.9, roughness: 0.24, clearcoat: 0.6, clearcoatRoughness: 0.2, emissive: "#a8560c", emissiveIntensity: 0.22, side: 2 });
  const nimbo = nube(mNube, mOro, new MeshPhysicalMaterial({ color: "#b5101f", roughness: 0.3, clearcoat: 1 }));
  nimbo.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  escena.add(nimbo);
  // la estela recuerda por dónde ha pasado la nube: una cinta que mira a la cámara y se apaga por la cola
  const N = 34, huella = [], gEst = new BufferGeometry(), pEst = new Float32Array(N * 6), uvE = new Float32Array(N * 4), iE = [];
  for (let i = 0; i < N; i++) { uvE.set([i / (N - 1), 0, i / (N - 1), 1], i * 4); if (i) iE.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
  gEst.setAttribute("position", new BufferAttribute(pEst, 3)); gEst.setAttribute("uv", new BufferAttribute(uvE, 2)); gEst.setIndex(iE);
  const uEst = { fuerza: { value: 0 } };
  const estela = new Mesh(gEst, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: uEst, side: 2,
    vertexShader: "varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 q; uniform float fuerza;
      void main(){ float d = 1.0 - q.x, c = abs(q.y - 0.5) * 2.0; float hilos = exp(-c * c * 9.0) + 0.55 * exp(-pow((c - 0.62) * 7.0, 2.0)) * (0.7 + 0.3 * sin(q.x * 40.0));
        float a = pow(d, 1.4) * hilos * fuerza; gl_FragColor = vec4(mix(vec3(1.0, 0.45, 0.12), vec3(1.0, 0.86, 0.5), d) * a, a * 0.85); }`,
  }));
  estela.frustumCulled = false; estela.visible = false;
  escena.add(estela);
  const cinta = () => {
    if (huella.length < 2) return;
    for (let i = 0; i < N; i++) {
      const a = huella[Math.min(i, huella.length - 1)], b = huella[Math.min(i + 1, huella.length - 1)], c = huella[Math.max(0, i - 1)] || a;
      let x = -(c.y - b.y), y = c.x - b.x; const l = Math.hypot(x, y) || 1, w = 0.085 * (1 - (i / N) * 0.75);
      x = (x / l) * w; y = (y / l) * w;
      pEst.set([a.x + x, a.y + y, a.z - 0.06, a.x - x, a.y - y, a.z - 0.06], i * 6);
    }
    gEst.attributes.position.needsUpdate = true;
  };
  const onda = new Mesh(new RingGeometry(0.86, 1, 64), new MeshBasicMaterial({ color: "#ffc860", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: 2 }));
  giro.add(onda);
  const chispas = Array.from({ length: grande ? 22 : 12 }, () => { const s = new Sprite(new SpriteMaterial({ map: tHalo, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); escena.add(s); return { s, p: new Vector3(), v: new Vector3(), vida: 0 }; });
  let turno = 0;
  const chispa = (p, fuerza) => {
    const c = chispas[turno++ % chispas.length];
    c.p.copy(p); c.v.set(Math.random() - 0.5, Math.random() - 0.2, Math.random() - 0.5).multiplyScalar(fuerza); c.vida = 1;
  };

  // --- estado ---
  let pais = ini.pais, activos = ini.activos || {}, desde = ini.pais, salto = -1, primera = true, tiempo = 0, cogido = false, impulso = 0, corta = false;
  const rotY = { x: 0, v: 0 }, rotX = { x: 0, v: 0 }, meta = { x: 0, y: 0 }, a1 = { x: 0, v: 0 }, a2 = { x: 0, v: 0 }, a1m = { x: 0 }, a2m = { x: 0 };
  const cx = { x: 0, v: 0 }, cy = { x: 0, v: 0 }, aplasta = { x: 1, v: 0 }, luzP = { x: 0, v: 0 }, ladeo = { x: 0, v: 0 }, zoom = { x: 1, v: 0 }, pos = new Vector3(), previa = new Vector3(), tmp = new Vector3(), qt = new Quaternion();
  let quietud = 0, vaiven = 0, px = 0, py = 0, onT = -1, toque = null, encuadre = { d: 11, y: -0.18 }, suelto = 0;
  const REPOSO1 = 0.62, REPOSO2 = -0.5;
  const indice = (p) => NOMBRES.indexOf(p) + 1;
  // dónde se posa la nube: junto al farolillo; sin país concreto, sobre el Atlántico
  const posada = (p, out) => {
    const lejosDe = PAISES[p] ? 1.2 : 1.3;
    out.copy(punto(sitio(p), lejosDe)).applyEuler(giro.rotation);
    out.y += PAISES[p] ? 0.3 : 0.06; if (PAISES[p]) out.x -= 0.4;
    return out;
  };
  const arco = (t, out) => { // interpolación por la esfera, con parábola
    const a = punto(sitio(desde)), b = punto(sitio(pais)), w = Math.acos(Math.max(-1, Math.min(1, a.dot(b)))) || 0.001, s = Math.sin(w) || 0.001;
    out.set(0, 0, 0).addScaledVector(a, Math.sin((1 - t) * w) / s).addScaledVector(b, Math.sin(t * w) / s).normalize();
    return out.multiplyScalar(1.16 + Math.sin(t * Math.PI) * Math.min(0.62, 0.2 + w * 0.42));
  };
  const cercania = () => (PAISES[pais] && !encuadre.corto ? 0.94 : 1);
  const cerca = (de, a) => a + Math.round((de - a) / (Math.PI * 2)) * Math.PI * 2;
  const mirar = (p) => { const m = mira(sitio(p)); meta.x = m.x; meta.y = cerca(rotY.x, m.y); };
  const encendido = (f) => (!activos[f.n] ? 0 : pais === f.n ? 1 : PAISES[pais] ? 0.3 : 0.62);
  const llegar = () => {
    if (!PAISES[pais]) return;
    const f = faros[indice(pais) - 1];
    f.fuego.v += 9; f.talla.v += 5; f.baila.v += 5; onT = 0;
    onda.position.copy(f.base).multiplyScalar(1.012); onda.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), f.base);
    for (let i = 0; i < chispas.length; i++) chispa(nimbo.position, 1.1);
    aplasta.v -= 5;
  };
  function saltar(a) {
    desde = pais; pais = a;
    mirar(a);
    if (quieto) return asentar();
    huella.length = 0; estela.visible = true;
    salto = 0; impulso = 0; onT = -1; aplasta.v -= 3.4;
    const s = Math.sign(meta.y - rotY.x) || 1;
    a1m.x += s * Math.PI * 2; a2m.x -= s * Math.PI * 2; // los anillos dan una vuelta entera y acaban donde no tapan el país
  }
  function asentar() {
    rotY.x = meta.y; rotX.x = meta.x; rotY.v = rotX.v = 0; salto = -1; a1.x = a1m.x; a2.x = a2m.x; estela.visible = false;
    for (const f of faros) { f.fuego.x = encendido(f); f.fuego.v = 0; }
    luzP.x = PAISES[pais] ? 1 : 0; cualPais.value = indice(pais);
    colocar(0); vista.repintar();
  }
  function colocar(dt) {
    giro.rotation.set(rotX.x, rotY.x, 0);
    giro.updateMatrixWorld();
    movil.rotation.set(-0.3 + rotX.x * 0.12, REPOSO1 + a1.x, 0.32);
    dentro.rotation.set(1.12, 0.0, 0.0);
    ecliptica.rotation.set(0, 0, 0);
    dentro.rotation.y = REPOSO2 + a2.x;
    colur.rotation.set(Math.PI / 2, 0, 0);
    const lat = quieto ? 0 : Math.sin(tiempo * 1.7) * 0.012;
    let mejor = null;
    for (const f of faros) {
      f.asta.position.copy(f.base).applyEuler(giro.rotation);
      const p = f.f.position.copy(f.asta.position).multiplyScalar(1.1); p.y += 0.24;
      tmp.copy(p).sub(f.asta.position); f.asta.scale.y = tmp.length() - 0.05; f.asta.quaternion.setFromUnitVectors(arriba, tmp.normalize());
      const e = Math.max(0, f.fuego.x);
      const k = f.talla.x * (0.92 + 0.42 * e);
      f.f.scale.setScalar(k);
      f.f.rotation.z = f.baila.x * 0.3 + (quieto ? 0 : Math.sin(tiempo * 1.3 + f.i * 1.7) * 0.05);
      const titila = quieto ? 1 : 1 + Math.sin(tiempo * 9 + f.i) * 0.03 + Math.sin(tiempo * 23 + f.i * 3) * 0.02;
      f.seda.emissiveIntensity = e * 0.95 * titila;
      f.luz.position.copy(p).z += 0.05;
      const delante = Math.max(0, Math.min(1, (p.z + 0.25) * 3));
      f.luz.material.opacity = Math.min(1, e * 0.85) * titila * delante; f.luz.scale.setScalar(0.36 + e * 0.3);
      if (!mejor || e > Math.max(0, mejor.fuego.x)) mejor = f;
    }
    lumbre.position.copy(mejor.f.position); lumbre.position.z += 0.12;
    lumbre.intensity = PAISES[pais] ? Math.max(0, mejor.fuego.x) * 0.3 : 0;
    luzPais.value = Math.max(0, luzP.x);

    previa.copy(nimbo.position);
    if (salto >= 0) {
      const v = suave(tramo(salto, 0.24, VUELO));
      arco(v, pos).applyEuler(giro.rotation);
      const fin = suave(tramo(v, 0.72, 1)), ida = suave(tramo(v, 0, 0.18));
      posada(desde, tmp); pos.lerpVectors(tmp, pos.clone(), ida);
      posada(pais, tmp); pos.lerp(tmp, fin);
      // por delante de los anillos: nunca se mete en la bola
      if (pos.z > -0.2) pos.z = Math.max(pos.z, 0.6);
      pos.y += Math.sin(v * Math.PI) * 0.62; // el salto se dibuja también en pantalla, no solo hacia fuera
      uEst.fuerza.value = suave(tramo(salto, 0.26, 0.5)) * 1.5;
    } else { posada(pais, pos); pos.y += lat * 2; }
    nimbo.position.copy(pos);
    if (dt && estela.visible) { huella.unshift(pos.clone()); if (huella.length > N) huella.pop(); cinta(); }
    if (dt) {
      const vx = (pos.x - previa.x) / dt, vy = (pos.y - previa.y) / dt;
      muelle(ladeo, salto >= 0 ? Math.max(-0.55, Math.min(0.55, Math.atan2(vy, Math.abs(vx) + 0.6) * 0.8 * (vx < 0 ? -1 : 1))) : 0, dt, 70, 11);
      if (Math.abs(vx) > 0.5) nimbo.userData.cara = vx < 0 ? Math.PI : 0;
    }
    const cara = nimbo.userData.cara || 0;
    qt.setFromAxisAngle(arriba, cara + 0.28);
    nimbo.quaternion.slerp(qt, dt ? Math.min(1, dt * 7) : 1);
    nimbo.rotateZ(0);
    const est = 1 / Math.sqrt(Math.max(0.4, aplasta.x)), T = 0.78;
    nimbo.scale.set(T * est * (1 + Math.min(0.3, impulso * 0.3)), T * aplasta.x, T * est);
    nimbo.children.forEach((c, i) => { if (i < 2) c.rotation.z = ladeo.x * (cara ? -1 : 1); });

    const e = ALZA - cy.x * 0.12, a = cx.x * 0.2, d = encuadre.d;
    // al despegar la cámara se retira un poco; al llegar, se acerca al país
    const lej = d * zoom.x;
    camara.position.set(Math.sin(a) * Math.cos(e) * lej, encuadre.y + Math.sin(e) * lej, Math.cos(a) * Math.cos(e) * lej);
    camara.lookAt(0, encuadre.y, 0);
  }

  const boton = vista.canvas.parentElement, alBajar = (ev) => { const b = vista.canvas.getBoundingClientRect(); toque = [ev.clientX - b.left, ev.clientY - b.top]; };
  boton.addEventListener("pointerdown", alBajar);

  return {
    escena, camara,
    fuera() { boton.removeEventListener("pointerdown", alBajar); },
    redim(W, H) {
      encuadre = encuadrar(W, H); // el mismo que la versión plana
      if (encuadre.lado) camara.setViewOffset(W, H, -encuadre.lado, 0, W, H); else camara.clearViewOffset();
      zoom.x = cercania();
      colocar(0);
    },
    actualizar(v) {
      quietud = 0;
      activos = v.activos || {};
      if (primera) {
        primera = false; pais = desde = v.pais; const m = mira(sitio(pais)); meta.x = m.x; meta.y = m.y;
        asentar();
        // arranca ya en su sitio, tal como lo deja la versión plana; solo se acomodan los anillos
        if (!quieto) { a1.v = 1.1; a2.v = -1.4; }
        zoom.x = cercania(); colocar(0);
        return;
      }
      if (v.pais !== pais) saltar(v.pais); else if (quieto) asentar();
      vista.repintar();
    },
    puntero(x, y) { quietud = 0; px = Math.max(-1, Math.min(1, x)); py = Math.max(-1, Math.min(1, y)); },
    arrastre(fase, dx, dy, dt, ancho) {
      if (fase === "inicio") { cogido = true; px = py = 0; rotY.v = 0; }
      else if (fase === "mueve") {
        const k = 3.4 / Math.min(ancho, 620), g = dx * k;
        rotY.x += g; rotY.v = rotY.v * 0.6 + (g / Math.max(8, dt)) * 1000 * 0.4;
        rotX.x = Math.max(-1.1, Math.min(0.9, rotX.x + dy * k * 0.6));
        a1.x += g * 0.25; corta = true; suelto = 0;
      } else { cogido = false; meta.y = rotY.x + rotY.v * 0.55; meta.x = rotX.x * 0.8; a1m.x = Math.round(a1.x / (Math.PI * 2)) * Math.PI * 2; }
    },
    pulsar() {
      quietud = 0;
      if (!toque) return;
      const b = vista.canvas.getBoundingClientRect(); let ganador = null, dist = 40;
      for (const f of faros) {
        if (f.f.position.z < 0.05) continue;
        tmp.copy(f.f.position).project(camara);
        const d = Math.hypot(((tmp.x + 1) / 2) * b.width - toque[0], ((1 - tmp.y) / 2) * b.height - toque[1]);
        if (d < dist) { dist = d; ganador = f; }
      }
      toque = null;
      if (ganador) { ganador.baila.v += 4; vista.alPasar({ pais: ganador.n }); }
      else a2m.x += Math.PI * 2;
    },
    paso(dt) {
      if (quieto) { colocar(0); return false; }
      tiempo += dt;
      if (!cogido) {
        // giro con masa: la nube sale primero, el globo tarda en arrancar y se pasa un poco al frenar
        const arranca = salto >= 0 ? suave(tramo(salto, 0.6, 1.5)) : 1;
        muelle(rotY, meta.y, dt, 15 * arranca + 0.01, 6.2); muelle(rotX, meta.x, dt, 15 * arranca + 0.01, 6.6);
        if (!PAISES[pais] && salto < 0 && !corta) meta.x = mira(ATLANTICO).x, meta.y = mira(ATLANTICO).y + Math.sin(vaiven) * 0.12 + Math.round((rotY.x - mira(ATLANTICO).y) / (Math.PI * 2)) * Math.PI * 2;
      }
      if (!PAISES[pais] && salto < 0 && !corta && !cogido) vaiven += dt * 0.22;
      // si se ha girado a mano, al rato vuelve a su sitio: los farolillos no se quedan nunca a la espalda
      if (corta && !cogido && salto < 0 && (suelto += dt) > 4) { corta = false; vaiven = 0; mirar(pais); }
      muelle(a1, a1m.x, dt, 6.5, 3.6); muelle(a2, a2m.x, dt, 4.6, 2.9);
      muelle(cx, px, dt, 40, 10); muelle(cy, py, dt, 40, 10); muelle(aplasta, 1, dt, 130, 9);
      muelle(zoom, salto >= 0 ? 1.05 : cercania(), dt, 16, 7);
      if (salto >= 0) {
        const antes = salto; salto += dt; impulso = Math.sin(tramo(salto, 0.24, VUELO) * Math.PI);
        if (antes < 0.24 && salto >= 0.24) aplasta.v += 7;
        if (impulso > 0.25 && Math.random() < 0.7) chispa(nimbo.position, 0.35);
        if (antes < VUELO && salto >= VUELO) { cualPais.value = indice(pais); luzP.x = 0; llegar(); }
        if (salto >= DURA) { salto = -1; impulso = 0; corta = false; }
      } else if (uEst.fuerza.value > 0) { uEst.fuerza.value = Math.max(0, uEst.fuerza.value - dt * 2.4); if (!uEst.fuerza.value) estela.visible = false; }
      const llegado = salto < 0 || salto >= VUELO;
      muelle(luzP, PAISES[pais] && llegado ? 1 : 0, dt, 60, 13);
      for (const f of faros) {
        muelle(f.fuego, f.n === pais && !llegado ? 0.3 * !!activos[f.n] : encendido(f), dt, 60, 9);
        muelle(f.talla, 1, dt, 130, 9); muelle(f.baila, 0, dt, 40, 3);
      }
      if (onT >= 0) { onT += dt; const q = Math.min(1, onT / 0.9); onda.scale.setScalar(0.06 + 0.42 * (1 - (1 - q) ** 3)); onda.material.opacity = 0.75 * (1 - q); if (q >= 1) onT = -1; }
      for (const c of chispas) {
        c.vida = Math.max(0, c.vida - dt * 1.5); c.p.addScaledVector(c.v, dt); c.v.y -= dt * 0.5;
        c.s.position.copy(c.p); c.s.material.opacity = c.vida; c.s.scale.setScalar(0.03 + 0.07 * c.vida);
      }
      colocar(dt);
      // los farolillos titilan; tras un rato sin tocar nada, la escena se duerme para no gastar batería
      quietud = salto >= 0 || cogido ? 0 : quietud + dt;
      return quietud < 25;
    },
  };
}
