// v34 · UNO en la antesala: abanico de cuatro cartas (llama, bambú, ola y sol), cada una con su palabra, sobre peana de laca.
// Mismo contrato que los objetos de components/tres (crear(vista, valores)). Al tocarlo, las cartas se cierran, dan una vuelta juntas y se abren.
import { Group, Mesh, PerspectiveCamera, Scene } from "three";
import { muelle, suave, tramo } from "../../../components/tres/motor.js";
import { respiro } from "../../../components/tres/relieve.js";
import { encuadrar, halo, luzPrincipal, malla, mano, matLaca, oro, sueloSombra, texHalo, torno } from "../../../components/juegos/tres/utiles-demo.js";
import { losa, oro as metal } from "../tablero/materiales.js";
import { Baraja3D } from "./unoCarta3d.js";
import { PROPORCION, letrasListas } from "./unoCaras.js";

const CARTAS = [
  { color: "red", type: "number", value: "7", word: "el fuego" },
  { color: "green", type: "number", value: "2", word: "el bambú" },
  { color: "blue", type: "number", value: "5", word: "la ola" },
  { color: "yellow", type: "number", value: "8", word: "el sol" },
];
const AN = 1, AL = AN * PROPORCION, EJE = 0.5, PASO = 0.33; // el abanico gira en un eje bajo las cartas

export default async function crear(vista) {
  const quieto = vista.quieto, px = (vista.px || 400) > 500 ? 512 : 384;
  await letrasListas();
  const baraja = new Baraja3D(px); baraja.alCargar = () => vista.repintar(); // las mismas cartas hondas de la mesa
  const escena = new Scene(), camara = new PerspectiveCamera(26, 1, 0.1, 30);
  luzPrincipal(escena, { pos: [-2.6, 5.2, 4.4], int: 2.3, r: 2.2 });
  escena.environmentIntensity = 0.85;
  const mesa = new Group(), abanico = new Group();
  escena.add(mesa); mesa.add(abanico);
  sueloSombra(mesa, { an: 3, fo: 2.4, op: 0.7, lado: 7 });

  // Peana: disco de laca con filetes de oro; el abanico flota encima
  const mOro = oro(256), mLaca = matLaca(256, { tono: "#8f0c21" });
  mesa.add(malla([torno([[0, 0.3], [0.62, 0.3], [0.68, 0.28], [0.7, 0.24], [0.66, 0.2], [0.72, 0.15], [0.92, 0.11], [0.96, 0.07], [0.95, 0.02], [0.92, 0], [0, 0]], 80)], mLaca));
  mesa.add(malla([torno([[0.6, 0.306], [0.64, 0.312], [0.68, 0.3], [0.6, 0.29]], 72), torno([[0.66, 0.215], [0.72, 0.205], [0.72, 0.19], [0.66, 0.185]], 72), torno([[0.9, 0.12], [0.975, 0.1], [0.985, 0.075], [0.9, 0.07]], 72)], mOro));
  await respiro();

  const geo = losa(AN, AL, 0.02, 0.09, 0.004), canto = metal({ color: "#e2ac48" });
  geo.rotateX(Math.PI / 2); // de pie, con la cara hacia la cámara
  geo.translate(0, AL / 2 + 0.12, -0.01);
  const dorso = baraja.dorso(px);
  const cartas = [];
  for (const [i, c] of CARTAS.entries()) {
    const cara = baraja.cara(c, 150); cara.userData.u.uVale.value = 0.45; cara.color.set("#cfc6bd");
    const m = new Mesh(geo, [cara, canto, dorso]);
    m.castShadow = m.receiveShadow = true;
    const eje = new Group();
    eje.position.set(0, EJE, (i - 1.5) * 0.045);
    eje.add(m); abanico.add(eje);
    cartas.push(eje);
    await respiro();
  }
  const tE = texHalo(true), brillo = halo(tE, "#fff0c8", 0.1);
  brillo.position.set(0.72, 1.55, 0.35); mesa.add(brillo);

  const m = mano({ topeY: 0.7, topeX: 0.16, ix: 0.22, iy: 0.05 });
  const abre = { x: quieto ? 1 : 0, v: 0 };
  let t = 0, jugada = -1; // segundos desde el toque
  const colocar = () => {
    // la baraja cerrada sube, da la vuelta entera y vuelve
    const g = jugada < 0 ? 0 : suave(tramo(jugada, 0.3, 1.1)), sale = jugada < 0 ? 0 : suave(tramo(jugada, 0.12, 0.35)) * (1 - suave(tramo(jugada, 1.05, 1.35)));
    abanico.rotation.y = m.y.x - 0.1 + g * Math.PI * 2; mesa.rotation.x = m.x.x;
    cartas.forEach((eje, i) => {
      eje.rotation.z = -(i - 1.5) * PASO * abre.x + Math.sin(t * 0.9 + i * 0.7) * 0.012;
      eje.position.y = EJE + Math.sin(t * 1.1) * 0.015 + sale * 0.08;
    });
  };
  colocar();
  return {
    escena, camara,
    redim(w, h) { encuadrar(camara, w, h, { cajas: [[-1.32, 1.32, 0.3, 2.16, -0.12, 0.12], [-0.98, 0.98, 0, 0.3, -0.6, 0.6]], giros: [-0.3, 0, 0.3], alza: 0.14, lleno: 0.92 }); },
    actualizar() {},
    puntero: m.puntero,
    arrastre: m.arrastre,
    pulsar() { if (!quieto && jugada < 0) { jugada = 0; vista.repintar(); } },
    paso(dt) {
      if (quieto) return false;
      t += dt;
      if (jugada >= 0 && (jugada += dt) > 1.7) jugada = -1;
      muelle(abre, jugada >= 0 && jugada < 1 ? 0.03 : 1, dt, 60, 9);
      m.paso(dt);
      baraja.u.uMira.value.set(Math.sin(t * 0.7) * 0.9, Math.sin(t * 0.5) * 0.5); baraja.u.uBrillo.value = Math.min(1, (t % 5) / 1.6);
      const p = tramo(t % 5, 0.8, 1.7), s = Math.sin(p * Math.PI);
      brillo.material.opacity = jugada < 0 ? s : 0; brillo.scale.setScalar(0.1 + 0.5 * s); brillo.material.rotation = p * 0.7;
      colocar();
      return true;
    },
    fuera() { tE.dispose(); dorso.map.dispose(); baraja.soltar(); },
  };
}
