// v34 · Pinball del dragón en la antesala: una máquina pequeña de laca, con el mismo dragón de la partida, sobre peana.
// Mismo contrato que los objetos de components/tres (crear(vista, valores)). Al tocarla, los flippers golpean, la bola sube
// hasta el farol y el dragón se alza y ruge fuego.
import { AdditiveBlending, CatmullRomCurve3, Color, CylinderGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, Scene, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { suave, tramo } from "../../components/tres/motor.js";
import { respiro } from "../../components/tres/relieve.js";
import { encuadrar, luzPrincipal, malla, mano, matLaca, nube, oro, sueloSombra, texHalo, torno } from "../../components/juegos/tres/utiles-demo.js";
import { textura } from "./tablero/materiales.js";
import { ARCO, LARGO_FLIPPER, LINTERNAS, RADIO } from "./pinballMotor.js";
import { Dragon } from "./pinballDragon3d.js";
import { TIEMPOS } from "./pinballMomento.js";
import { E, X, Z, barrer, fundir, placaDe, placaEnMesa } from "./pinballFormas3d.js";

const ESCALA = 0.105, INCLINA = 0.86, MAX_HALOS = 190; // de unidades de la mesa (10 × 18) a la peana
const REPOSO = 0.46, GOLPE = -0.52, DURA = 2.5; // s que dura la jugada
const PIVOTES = [[106, 624, 1], [268, 624, -1]];
// La bola sale del flipper derecho, da en el farol de arriba y vuelve por el mismo lado: nunca cruza la cabeza
const VUELO = new CatmullRomCurve3([[222, 634], [276, 540], [304, 400], [280, 270], [226, 214], [262, 262], [306, 390], [312, 520], [262, 606], [222, 634]].map(([x, y]) => new Vector3(X(x), 0, Z(y))), false, "centripetal");

const tapete = () => textura(512, 922, (g, w, h) => {
  g.scale(w / 400, h / 720);
  g.beginPath(); g.moveTo(8, 720); g.lineTo(8, ARCO.y); g.arc(ARCO.x, ARCO.y, ARCO.r + 4, Math.PI, 0); g.lineTo(399, 720); g.closePath(); g.clip(); // la cabeza de la mesa es redonda
  const f = g.createRadialGradient(190, 380, 20, 190, 400, 470);
  f.addColorStop(0, "#b3142a"); f.addColorStop(0.5, "#8c0b1e"); f.addColorStop(1, "#3a040d");
  g.fillStyle = f; g.fillRect(0, 0, 400, 720);
  g.strokeStyle = "rgba(60,0,10,.34)"; g.lineWidth = 2;
  for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) nube(g, 60 + i * 100 + (j % 2) * 50, 60 + j * 74, 22);
  g.strokeStyle = "#e0ab45"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(36, 516); g.lineTo(36, ARCO.y); g.arc(ARCO.x, ARCO.y, ARCO.r - 24, Math.PI, 0); g.lineTo(371, 440); g.stroke();
  const pozo = g.createLinearGradient(0, 600, 0, 716);
  pozo.addColorStop(0, "rgba(12,0,3,0)"); pozo.addColorStop(1, "rgba(12,0,3,.9)");
  g.fillStyle = pozo; g.fillRect(104, 600, 166, 120);
});

export default async function crear(vista) {
  const quieto = vista.quieto, escena = new Scene(), camara = new PerspectiveCamera(26, 1, 0.1, 30);
  luzPrincipal(escena, { pos: [-4.4, 4.4, 1.1], int: 2.5, r: 2 });
  escena.environmentIntensity = 0.85;
  const conjunto = new Group(), campo = new Group();
  escena.add(conjunto);
  sueloSombra(conjunto, { an: 2.9, fo: 2.3, op: 0.7, lado: 7 });

  // Peana y atril de laca que sostiene la máquina inclinada
  const mOro = oro(256), mLaca = matLaca(256, { tono: "#8f0c21" }), mNegra = matLaca(256, { tono: "#2b0d10", semilla: 9 });
  conjunto.add(malla([torno([[0, 0.22], [0.78, 0.22], [0.84, 0.2], [0.86, 0.16], [0.82, 0.12], [0.98, 0.09], [1.02, 0.05], [1, 0], [0, 0]], 80)], mLaca));
  conjunto.add(malla([torno([[0.77, 0.224], [0.81, 0.23], [0.85, 0.215], [0.77, 0.21]], 80), torno([[0.95, 0.105], [1.03, 0.085], [1.045, 0.06], [0.95, 0.055]], 80)], mOro));
  campo.scale.setScalar(ESCALA);
  campo.rotation.x = INCLINA;
  campo.position.set(0, 0.22 + Math.sin(INCLINA) * 9.6 * ESCALA + Math.cos(INCLINA) * 1.5 * ESCALA, 0.02);
  conjunto.add(campo);
  // Dos patas de oro por detrás: se ven al girarla
  const pata = (x) => new CylinderGeometry(0.022, 0.03, 1.12, 14).rotateX(-0.2).translate(x, 0.72, -0.56);
  conjunto.add(malla([pata(-0.36), pata(0.36)], mOro));
  await respiro();

  // Mueble: caja de laca negra con canto de oro, cabeza redondeada como la mesa de la partida
  const contorno = (d) => {
    const p = [[12 - d, 722 + d], [12 - d, ARCO.y]];
    for (let i = 1; i < 40; i++) { const a = Math.PI + (Math.PI * i) / 40; p.push([ARCO.x + Math.cos(a) * (ARCO.r + d), ARCO.y + Math.sin(a) * (ARCO.r + d)]); }
    return [...p, [395 + d, ARCO.y], [395 + d, 722 + d]];
  };
  const pieza = (g, m, y = 0) => { const o = new Mesh(g, m); o.position.y = y; o.castShadow = o.receiveShadow = true; campo.add(o); return o; };
  pieza(placaEnMesa(contorno(20), 1.7, 0.12, 3), mNegra, -1.72);
  const cerrar = (p) => [...p, p[0]];
  pieza(fundir([barrer(cerrar(contorno(19)), 3.4, 0.16), barrer(cerrar(contorno(16)), 2, 0.1)]), mOro, -0.04).castShadow = false;
  pieza(barrer(cerrar(contorno(9)), 7.5, 0.62), mLaca);
  pieza(fundir([
    barrer(cerrar(contorno(1)), 2.6, 0.66),
    barrer([[362, 716], [362, 264]], 2.6, 0.4),
    barrer([[12, 532], [106, 624], [106, 716]], 3, 0.4), barrer([[362, 532], [268, 624], [268, 716]], 3, 0.4),
    barrer([[48, 452], [48, 530], [94, 566], [48, 452]], 2.6, 0.4), barrer([[326, 452], [326, 530], [280, 566], [326, 452]], 2.6, 0.4),
    ...[127, 167, 207, 247].map((x) => barrer([[x, 102], [x, 62]], 4, 0.4)),
  ]), mOro);
  const suelo = pieza(new PlaneGeometry(400 * E, 720 * E).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: tapete(), alphaTest: 0.5, roughness: 0.9, envMapIntensity: 0.25 }), 0.004);
  suelo.position.set(X(200), 0.004, 0); suelo.castShadow = false;
  const jade = new MeshStandardMaterial({ color: "#157a4e", roughness: 0.3, envMapIntensity: 0.5, emissive: "#0c5a38", emissiveIntensity: 0.35 });
  pieza(fundir([placaEnMesa([[51, 462], [51, 528], [88, 559]], 0.34, 0.03), placaEnMesa([[323, 462], [323, 528], [286, 559]], 0.34, 0.03)]), jade);
  await respiro();

  // Faroles
  const r = 22 * E, perfil = [];
  for (let i = 0; i <= 12; i++) { const a = -1.12 + (2.24 * i) / 12; perfil.push(new Vector2(Math.cos(a) * r, 0.4 + Math.sin(a) * 0.4)); }
  const cuerpo = new LatheGeometry(perfil, 36), aro = new TorusGeometry(0.3, 0.07, 8, 28).rotateX(Math.PI / 2), tapa = new CylinderGeometry(0.29, 0.29, 0.05, 28);
  const faroles = LINTERNAS.map((l) => {
    const g = new Group(), seda = new MeshStandardMaterial({ color: "#d01a2e", roughness: 0.42, emissive: "#ff5a1c", emissiveIntensity: 0.4 });
    const a = new Mesh(aro, mOro), b = new Mesh(tapa, mOro), c = new Mesh(cuerpo, seda);
    a.position.y = 0.78; b.position.y = 0.76; c.castShadow = true;
    g.add(a, b, c); g.position.set(X(l.x), 0, Z(l.y)); campo.add(g);
    return { g, seda };
  });

  // Flippers de jade y bola
  const s = new Shape(), L = LARGO_FLIPPER * E;
  s.absarc(0, 0, 0.23, Math.PI / 2, Math.PI * 1.5, false); s.absarc(L, 0, 0.13, -Math.PI / 2, Math.PI / 2, false); s.closePath();
  const hoja = placaDe(s, 0.4, 0.05, 3), eje = new CylinderGeometry(0.12, 0.12, 0.12, 18);
  const palas = PIVOTES.map(([x, y]) => {
    const g = new Group(), h = new Mesh(hoja, jade), e = new Mesh(eje, mOro);
    h.castShadow = true; e.position.y = 0.46; g.add(h, e); g.position.set(X(x), 0.04, Z(y)); campo.add(g);
    return g;
  });
  const bola = pieza(new SphereGeometry(RADIO * 1.35 * E, 28, 18), new MeshStandardMaterial({ color: "#f2f4f7", metalness: 1, roughness: 0.1, envMapIntensity: 1.6 }));
  bola.renderOrder = 9;

  // Fuego y chispas: los mismos halos que usa la partida
  const tH = texHalo(), halos = new InstancedMesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: tH, transparent: true, depthWrite: false, blending: AdditiveBlending }), MAX_HALOS);
  halos.frustumCulled = false; halos.renderOrder = 8; campo.add(halos);
  const luz = new PointLight("#ff9a3c", 0, 0, 2); campo.add(luz);
  const aux = new Object3D(), color = new Color(), haciaCamara = new Quaternion();
  let n = 0;
  const maquina = {
    pulso: 0, luzGolpe: { position: luz.position, intensity: 0 },
    halo(x, y, z, tam, a, b, c) {
      if (n >= MAX_HALOS) return;
      aux.position.set(x, y, z); aux.quaternion.copy(haciaCamara); aux.scale.setScalar(tam); aux.updateMatrix();
      halos.setMatrixAt(n, aux.matrix); halos.setColorAt(n++, color.setRGB(a, b, c));
    },
  };
  for (let i = 0; i < MAX_HALOS; i++) halos.setColorAt(i, color.set("#000"));
  const dragon = new Dragon(campo, () => vista.repintar());
  await dragon.lista;
  const ambar = new Color(1, 0.8, 0.52);
  dragon.grupo.traverse((o) => { if (o.material?.envMapIntensity) o.material.envMapIntensity = 0.5; if (o.material?.aoMapIntensity) o.material.color.multiply(ambar); }); // la sala de la antesala es más clara que la de la partida

  const m = mano({ topeY: 0.7, topeX: 0.16, ix: 0.2, iy: 0.05 });
  let t = 0, jugada = -1;
  const colocar = (dt) => {
    conjunto.rotation.set(m.x.x, m.y.x - 0.2, 0);
    conjunto.updateMatrixWorld(true);
    campo.getWorldQuaternion(haciaCamara).invert().multiply(camara.quaternion);
    n = 0; maquina.luzGolpe.intensity = 0;
    // En reposo, un toque suave de flippers cada poco; en la jugada, golpe seco y vuelta
    const j = jugada, en = (a, b, c) => (j < 0 ? 0 : suave(tramo(j, a, a + 0.05)) * (1 - suave(tramo(j, b, c))));
    const golpe = Math.max(en(0.02, 0.2, 0.34), en(2.02, 2.16, 2.3)), leve = j < 0 ? Math.pow(Math.max(0, Math.sin(t * 1.25)), 24) * 0.3 : 0;
    palas.forEach((g, i) => { const a = REPOSO + (GOLPE - REPOSO) * Math.max(golpe, leve); g.rotation.y = PIVOTES[i][2] > 0 ? -a : a - Math.PI; });
    const u = j < 0 ? 0 : 1 - Math.pow(1 - tramo(j, 0.05, 0.62), 1.7), baja = j < 0 ? 0 : Math.pow(tramo(j, 0.62, 2.02), 1.35);
    VUELO.getPointAt(Math.min(1, u * 0.52 + baja * 0.48), bola.position);
    bola.position.y = RADIO * 1.35 * E;
    bola.position.z -= leve * 0.35;
    bola.rotation.x = -(u - baja) * 40;
    maquina.halo(bola.position.x, bola.position.y, bola.position.z, 1.3, 0.3, 0.26, 0.18);
    const choque = j < 0 ? 0 : tramo(j, 0.56, 0.62) * (1 - tramo(j, 0.62, 1.1));
    faroles.forEach((f, i) => { const k = i === 2 ? choque : 0; f.seda.emissiveIntensity = 0.4 + k * 2.4 + Math.sin(t * 1.6 + i * 2) * 0.12; f.g.scale.setScalar(1 + k * 0.14); });
    if (choque > 0) maquina.halo(faroles[2].g.position.x, 0.6, faroles[2].g.position.z, 4, choque * 0.9, choque * 0.4, choque * 0.12);
    maquina.pulso = 0.4 + 0.4 * Math.sin(t * 1.3);
    const ms = (j - 0.1) * 1000;
    dragon.latir(dt, maquina, 2, j >= 0 && ms > 0 && ms < TIEMPOS.mayor.fin ? { t: ms, mayor: true } : null);
    luz.intensity = maquina.luzGolpe.intensity * ESCALA * ESCALA;
    halos.count = Math.max(1, n);
    halos.instanceMatrix.needsUpdate = halos.instanceColor.needsUpdate = true;
  };
  colocar(1);
  return {
    escena, camara,
    redim(w, h) { encuadrar(camara, w, h, { cajas: [[-0.62, 0.62, 0.2, 0.5, 0.2, 0.78], [-0.62, 0.62, 1.4, 1.86, -0.72, -0.4], [-1.02, 1.02, 0, 0.2, -0.72, 0.72]], giros: [-0.35, 0, 0.2], alza: 0.3, lleno: 0.94 }); },
    actualizar() {},
    puntero: m.puntero,
    arrastre: m.arrastre,
    pulsar() { if (!quieto && jugada < 0) { jugada = 0; vista.repintar(); } },
    paso(dt) {
      if (quieto) return false;
      t += dt;
      if (jugada >= 0 && (jugada += dt) > DURA) jugada = -1;
      m.paso(dt);
      colocar(dt);
      return true;
    },
    fuera() { dragon.soltar(); tH.dispose(); },
  };
}
