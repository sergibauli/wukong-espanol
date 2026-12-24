// v34 · Los siete juegos sin objeto propio en su antesala, para el centro de juegos: palacio de fichas, dragón en disco de jade, kart,
// mahjong, brisca, tablero del viaje y mesa de caligrafía. `crear` por nombre: PALACIO, DRAGON… Mismo contrato que los demás objetos.
// De aquí salen también las imágenes del catálogo (scripts/build-portadas-juegos.cjs).
import { BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { suave, tramo } from "../../tres/motor.js";
import { respiro } from "../../tres/relieve.js";
import { hueso, jade, laca, losa, papel, textura } from "../../../pages/juegos/tablero/materiales.js";
import { KAI, TAU, cargarFuentes, encuadrar, luzPrincipal, malla, mano, matLaca, matMadera, oro, pon, sueloSombra, torno, voluta } from "./utiles-demo.js";

/** Escena común: luz, sombra, cámara, giro con la mano y un salto con vuelta al tocar. `construir(obra, vista)` devuelve { cajas, alza, giro, vivo(t) }. */
const pieza = (construir) => async (vista) => {
  const quieto = vista.quieto, escena = new Scene(), camara = new PerspectiveCamera(26, 1, 0.1, 40), mesa = new Group(), obra = new Group();
  await cargarFuentes();
  luzPrincipal(escena, { pos: [-2.6, 5.4, 4.2], int: 2.5, r: 2.3 });
  escena.environmentIntensity = 0.95;
  escena.add(mesa); mesa.add(obra);
  const { cajas, alza = 0.3, giro = 0, sombra = [3, 2.4], vivo } = await construir(obra, vista);
  sueloSombra(mesa, { an: sombra[0], fo: sombra[1], op: 0.7, lado: 7 });
  const m = mano({ topeY: 0.6, topeX: 0.14, ix: 0.2, iy: 0.05 });
  let t = 0, toque = -1;
  const colocar = () => {
    const p = toque < 0 ? 0 : tramo(toque, 0, 1.1);
    obra.rotation.y = giro + m.y.x + suave(p) * TAU; obra.position.y = Math.sin(p * Math.PI) * 0.16; mesa.rotation.x = m.x.x;
    vivo?.(t);
  };
  colocar();
  return {
    escena, camara,
    redim(w, h) { encuadrar(camara, w, h, { cajas, giros: [giro - 0.12, giro, giro + 0.12], alza, lleno: 0.93 }); },
    actualizar() {},
    puntero: m.puntero,
    arrastre: m.arrastre,
    pulsar() { if (!quieto && toque < 0) { toque = 0; vista.repintar(); } },
    paso(dt) {
      if (quieto) return false;
      t += dt;
      if (toque >= 0 && (toque += dt) > 1.15) toque = -1;
      m.paso(dt); colocar();
      return true;
    },
    fuera() {},
  };
};

const imagen = async (ruta) => { const i = new Image(); i.src = ruta; await i.decode(); return i; };
const caja = (x, y, z, p, r) => pon(new BoxGeometry(x, y, z), p, r);
const cil = (r1, r2, h, p, r, n = 40) => pon(new CylinderGeometry(r1, r2, h, n), p, r);
const mate = (color, extra) => new MeshStandardMaterial({ color, roughness: 0.55, ...extra });

/** Cara de ficha: letra grabada (y traducción pequeña si la hay). */
const cara = (texto, { tono = "#4a1016", chino = false, pie = "", fondo = ["#fffaf0", "#efdfbd"], h = 320 } = {}) => textura(256, h, (x, w, a) => {
  const g = x.createLinearGradient(0, 0, w, a); g.addColorStop(0, fondo[0]); g.addColorStop(1, fondo[1]);
  x.fillStyle = g; x.fillRect(0, 0, w, a);
  x.textAlign = "center"; x.textBaseline = "middle";
  let cuerpo = pie ? a * 0.5 : a * 0.72; const fuente = () => { x.font = `700 ${cuerpo}px ${chino ? KAI : "Cinzel, serif"}`; };
  fuente(); const an = x.measureText(texto).width; if (an > w * 0.82) { cuerpo *= (w * 0.82) / an; fuente(); }
  const cy = pie ? a * 0.4 : a * 0.53;
  x.fillStyle = "rgba(255,255,255,.9)"; x.fillText(texto, w / 2 + 3, cy + 4); x.fillStyle = tono; x.fillText(texto, w / 2, cy);
  if (pie) { x.font = `800 ${a * 0.17}px 'Plus Jakarta Sans', sans-serif`; x.fillStyle = "#7a4a20"; x.fillText(pie, w / 2, a * 0.8); }
});

/** Ficha de pie mirando a la cámara; `trasera` = color del dorso (la mitad de atrás, como en el mahjong). */
function ficha(geo, mapa, mCanto, mDorso) { const o = new Mesh(geo, [hueso({ color: "#fff", map: mapa }), mCanto, mDorso]); o.castShadow = o.receiveShadow = true; return o; }

/** Tejado de aleros curvos: `a`×`f` en el alero, cumbrera de `c`, alto `h`; las esquinas se levantan `alza`. */
function tejado(a, f, h, { c = a * 0.35, alza = 0.14, tejas = 64, y = 0 } = {}) {
  const N = tejas * 6, M = 14, pos = [], idx = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const t = j / M, q = (i / N) * 4, lado = Math.floor(q) % 4, u = (q % 1) * 2 - 1;
    const w = c + (a - c) * t, d = 0.03 + (f - 0.03) * t;
    const [x, z] = [[u * w, d], [w, -u * d], [-u * w, -d], [-w, u * d]][lado];
    const esq = Math.abs(u) ** 5 * t ** 2.4, onda = Math.abs(Math.cos((i / N) * tejas * Math.PI)) * 0.02 * Math.min(1, t * 4);
    pos.push(x * (1 + esq * 0.07), y + h * (1 - t) ** 1.55 + esq * alza + onda, z * (1 + esq * 0.07));
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i; idx.push(p, p + N + 1, p + 1, p + 1, p + N + 1, p + N + 2); }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const teja = (color = "#1f7a55") => new MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2, side: 2, envMapIntensity: 0.9 });
/** Filete de oro que sigue el alero (mismo cálculo que `tejado`). */
function alero(a, f, alza, y, r = 0.022) {
  const p = [];
  for (let i = 0; i < 160; i++) { const q = i / 40, l = Math.floor(q) % 4, u = (q % 1) * 2 - 1, e = Math.abs(u) ** 5, k = 1 + e * 0.07, [x, z] = [[u * a, f], [a, -u * f], [-u * a, -f], [-a, u * f]][l]; p.push(new Vector3(x * k, y + e * alza, z * k)); }
  return new TubeGeometry(new CatmullRomCurve3(p, true, "catmullrom", 0.1), 220, r, 7, true);
}

/** Dado de marfil de lado `D`, apoyado en y = 0: 5 arriba, 3 delante, 2 a los lados. */
function dado(D) {
  const pips = [], P = (x, y, z) => pips.push(pon(new SphereGeometry(D * 0.1, 18, 12), [x, y, z])), q = D * 0.26, h = D / 2, o = h - D * 0.022, X = new Group();
  for (const [a, b] of [[-q, -q], [q, q], [0, 0], [-q, q], [q, -q]]) P(a, h + o, b);
  for (const [a, b] of [[-q, -q], [q, q], [0, 0]]) P(a, h + b, o);
  for (const [a, b] of [[-q, -q], [q, q]]) { P(o, h + a, b); P(-o, h + a, b); }
  X.add(malla([losa(D, D, D, D * 0.2, D * 0.14, 6)], hueso()), malla(pips, laca("#b4142b")));
  return X;
}

/* 随机一局 · los dos dados de «Que elijan los dados» */
export const DADOS = pieza(async (g) => {
  const a = dado(1), b = dado(0.86);
  a.position.set(-0.5, 0, 0); a.rotation.y = 0.35; b.position.set(0.62, 0, 0.28); b.rotation.y = -0.5;
  g.add(a, b);
  return { cajas: [[-1.12, 1.2, 0, 1, -0.6, 0.8]], alza: 0.5, sombra: [3, 2.2] };
});

/* 字母宫殿 · un palacio cuyas paredes son fichas de letras: PAL / ACIO */
export const PALACIO = pieza(async (g) => {
  const mOro = oro(256), mLaca = matLaca(256, { tono: "#9a1026" }), mTeja = teja(), canto = hueso({ color: "#ecd9b0" }), geo = losa(0.44, 0.5, 0.16, 0.06, 0.02);
  geo.rotateX(Math.PI / 2);
  g.add(malla([caja(2.5, 0.12, 1.5, [0, 0.06, 0]), caja(2.26, 0.12, 1.28, [0, 0.18, 0])], hueso({ color: "#e8dcc4" })), malla([caja(2.3, 0.035, 1.32, [0, 0.255, 0])], mOro));
  g.add(malla([caja(1.96, 0.62, 0.8, [0, 0.56, -0.06]), caja(1.5, 0.6, 0.6, [0, 1.46, -0.06])], mLaca));
  const fila = async (letras, y, z) => { for (const [i, l] of [...letras].entries()) { const f = ficha(geo, cara(l, { tono: "#a30d22", h: 290 }), canto, canto); f.position.set((i - (letras.length - 1) / 2) * 0.48, y, z); g.add(f); await respiro(); } };
  await fila("ACIO", 0.55, 0.36); await fila("PAL", 1.45, 0.26);
  for (const [n, y, z, h] of [[2, 0.27, 0.45, 0.6], [1.56, 1.17, 0.36, 0.58]]) g.add(malla([-1, 1].map((s) => cil(0.045, 0.045, h, [(s * n) / 2, y + h / 2, z])), mLaca));
  g.add(malla([tejado(1.32, 0.86, 0.34, { c: 0.8, alza: 0.17, y: 0.86 }), tejado(1.06, 0.72, 0.52, { c: 0.5, alza: 0.18, y: 1.75, tejas: 52 })], mTeja));
  g.add(malla([alero(1.32, 0.86, 0.17, 0.86), alero(1.06, 0.72, 0.18, 1.75), pon(new CapsuleGeometry(0.045, 1, 6, 14), [0, 2.29, 0], [0, 0, Math.PI / 2]), ...[-1, 1].map((s) => pon(new TorusGeometry(0.085, 0.032, 10, 24, Math.PI * 1.5), [s * 0.56, 2.36, 0], [0, 0, s > 0 ? -0.6 : 2.2])), pon(new SphereGeometry(0.09, 24, 16), [0, 2.4, 0])], mOro));
  return { cajas: [[-1.4, 1.4, 0, 1.1, -0.9, 0.9], [-1.1, 1.1, 1.1, 2.46, -0.5, 0.7]], alza: 0.16, giro: -0.36, sombra: [3.5, 2.6] };
});

/* 玉龙 · disco de jade con el dragón de oro, sobre pie de madera */
export const DRAGON = pieza(async (g) => {
  const mOro = oro(256), mMad = matMadera(256), mJade = jade("#0f6b45", { clearcoat: 1, roughness: 0.2, sheen: 0.35, envMapIntensity: 0.8 }), CY = 1.28, img = await imagen("./theme/dragon-luz.webp");
  const disco = new Group(); disco.position.y = CY; g.add(disco);
  const plano = (p) => torno(p, 120).rotateX(Math.PI / 2);
  disco.add(malla([plano([[0, 0.06], [0.82, 0.06], [0.88, 0.1], [1, 0.1], [1.05, 0.05], [1.05, -0.05], [1, -0.1], [0, -0.1]])], mJade));
  disco.add(malla([pon(new TorusGeometry(1.06, 0.045, 14, 120), [0, 0, 0]), pon(new TorusGeometry(0.85, 0.016, 10, 120), [0, 0, 0.085]), ...Array.from({ length: 24 }, (_, i) => pon(new SphereGeometry(0.03, 14, 10), [Math.cos((i / 24) * TAU) * 0.94, Math.sin((i / 24) * TAU) * 0.94, 0.1]))], mOro));
  const mapa = textura(img.width * 2, img.height * 2, (x, w, h) => x.drawImage(img, 0, 0, w, h)), alto = 1.86, an = (alto * img.width) / img.height;
  // el dragón va en cinco láminas: da canto y sombra propia sin modelarlo
  for (let i = 0; i < 6; i++) { const o = new Mesh(new PlaneGeometry(an, alto), new MeshStandardMaterial({ map: mapa, color: i < 5 ? "#8a5a14" : "#ffe2a8", alphaTest: 0.5, metalness: 0.25, roughness: 0.42, emissive: "#ffb52e", emissiveMap: mapa, emissiveIntensity: i < 5 ? 0 : 0.1 })); o.position.set(0.02, 0.1, 0.13 + i * 0.014); o.castShadow = i === 5; o.receiveShadow = true; disco.add(o); }
  // nube de oro que recoge la cola
  disco.add(malla([[0.36, -0.74, 0.17, 0.4], [0.12, -0.8, 0.13, 2.4], [0.6, -0.66, 0.12, 0]].flatMap(([x, y, r, a]) => [voluta(x, y, 0.25, r, a, 1.6, 1, 0.028), pon(new SphereGeometry(r * 0.96, 30, 16), [x, y, 0.2], [0, 0, 0], [1, 1, 0.28])]), mOro));
  const perla = malla([pon(new SphereGeometry(0.13, 40, 28), [0.5, -0.42, 0.22])], new MeshPhysicalMaterial({ color: "#fff3dc", roughness: 0.12, clearcoat: 1, iridescence: 0.7, emissive: "#ffcf80", emissiveIntensity: 0.25 }));
  disco.add(perla);
  g.add(malla([caja(1.7, 0.12, 0.72, [0, 0.06, 0]), caja(1.42, 0.1, 0.54, [0, 0.17, 0]), ...[-1, 1].map((s) => pon(new TorusGeometry(0.3, 0.075, 12, 36, Math.PI * 0.95), [s * 0.62, 0.34, 0], [0, 0, s > 0 ? -1.75 : 1.9]))], mMad), malla([caja(1.72, 0.025, 0.74, [0, 0.125, 0])], mOro));
  return { cajas: [[-1.12, 1.12, 0, 2.42, -0.3, 0.34]], alza: 0.1, giro: -0.3, sombra: [2.7, 1.7], vivo(t) { perla.position.y = Math.sin(t * 1.4) * 0.03; } };
});

/* 西游极速 · kart de laca con el piloto del casco rojo */
export const KART = pieza(async (g) => {
  const mOro = oro(256), rojo = laca("#c4152f", { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1 }), goma = mate("#17131a", { roughness: 0.75 }), acero = mate("#3b3440", { metalness: 0.7, roughness: 0.35 }), luz = new MeshBasicMaterial({ color: "#5ff0dc" });
  const blando = (x, y, z, r, p, rot) => { const l = losa(x, z, y, r, Math.min(y * 0.42, 0.09), 5); return pon(l, p, rot); };
  g.add(malla([blando(0.98, 0.2, 2.1, 0.3, [0, 0.24, 0]), blando(0.72, 0.24, 0.86, 0.26, [0, 0.4, 0.72], [0.16, 0, 0]), blando(0.34, 0.26, 1.05, 0.14, [-0.6, 0.27, -0.08]), blando(0.34, 0.26, 1.05, 0.14, [0.6, 0.27, -0.08]), blando(1.36, 0.1, 0.34, 0.05, [0, 1.12, -1.06], [-0.18, 0, 0]), blando(0.66, 0.62, 0.24, 0.1, [0, 0.42, -0.5], [-0.12, 0, 0])], rojo));
  g.add(malla([blando(1.24, 0.07, 0.34, 0.1, [0, 0.2, 1.12]), caja(0.05, 0.5, 0.12, [-0.42, 0.88, -1.02]), caja(0.05, 0.5, 0.12, [0.42, 0.88, -1.02]), caja(0.08, 0.03, 0.7, [0, 0.645, 0.74], [0.16, 0, 0]), ...[-1, 1].map((s) => caja(0.05, 0.32, 0.42, [s * 0.7, 1.14, -1.06], [-0.18, 0, 0]))], mOro));
  const ruedas = [];
  for (const [x, z, r, a] of [[-0.68, 0.8, 0.31, 0.27], [0.68, 0.8, 0.31, 0.27], [-0.72, -0.74, 0.39, 0.36], [0.72, -0.74, 0.39, 0.36]]) {
    const e = new Group(), s = Math.sign(x); e.position.set(x, r, z); g.add(e); ruedas.push([e, r]);
    const perfil = [[r * 0.55, -a / 2], [r * 0.9, -a / 2], [r, -a * 0.32], [r, a * 0.32], [r * 0.9, a / 2], [r * 0.55, a / 2]];
    e.add(malla([torno(perfil.slice().reverse(), 56).rotateZ(Math.PI / 2)], new MeshStandardMaterial({ color: "#17131a", roughness: 0.75, side: 2 })));
    e.add(malla([cil(r * 0.57, r * 0.57, a * 0.8, [0, 0, 0], [0, 0, Math.PI / 2])], acero), malla([cil(r * 0.2, r * 0.24, 0.08, [s * a * 0.44, 0, 0], [0, 0, -s * Math.PI / 2]), pon(new TorusGeometry(r * 0.56, 0.025, 10, 40), [s * a * 0.46, 0, 0], [0, Math.PI / 2, 0]), ...Array.from({ length: 5 }, (_, i) => caja(0.045, r * 0.5, 0.07, [s * a * 0.42, Math.cos((i / 5) * TAU) * r * 0.32, Math.sin((i / 5) * TAU) * r * 0.32], [(i / 5) * TAU, 0, 0]))], mOro));
    await respiro();
  }
  // piloto
  g.add(malla([pon(new CapsuleGeometry(0.25, 0.26, 10, 28), [0, 0.76, -0.14]), ...[-1, 1].map((s) => pon(new CapsuleGeometry(0.075, 0.36, 6, 16), [s * 0.24, 0.8, 0.12], [1.15, 0, -s * 0.22]))], mate("#26324f")));
  g.add(malla([pon(new SphereGeometry(0.36, 56, 40), [0, 1.3, -0.12], [0, 0, 0], [1, 0.98, 1.05])], rojo));
  g.add(malla([pon(new SphereGeometry(0.352, 48, 20, Math.PI * 0.14, Math.PI * 0.72, 1.18, 0.62), [0, 1.3, -0.09], [0, 0, 0], [1.02, 1, 1.05])], new MeshPhysicalMaterial({ color: "#0b1220", roughness: 0.06, clearcoat: 1, envMapIntensity: 1.6 })));
  g.add(malla([pon(new TorusGeometry(0.365, 0.02, 10, 60, Math.PI), [0, 1.3, -0.12], [0, Math.PI / 2, 0], [1.05, 0.98, 1]), pon(new TorusGeometry(0.17, 0.028, 10, 32), [0, 0.86, 0.38], [-0.5, 0, 0])], mOro));
  g.add(malla([caja(0.2, 0.05, 0.04, [-0.3, 0.42, 1.14]), caja(0.2, 0.05, 0.04, [0.3, 0.42, 1.14])], luz, 0));
  g.add(malla([-1, 1].map((s) => cil(0.09, 0.11, 0.3, [s * 0.24, 0.5, -1.08], [Math.PI / 2, 0, 0])), acero));
  return { cajas: [[-0.94, 0.94, 0, 0.8, -1.22, 1.3], [-0.7, 0.7, 0.8, 1.66, -1.2, 0.3]], alza: 0.24, giro: 0.72, sombra: [2.9, 3.4], vivo(t) { for (const [e] of ruedas) e.rotation.x = t * 3; } };
});

/* 宫殿麻将 · pirámide de fichas de marfil y jade */
export const FICHAS = pieza(async (g) => {
  const W = 0.62, H = 0.8, D = 0.42, geo = losa(W, H, D * 0.62, 0.09, 0.04), base = losa(W, H, D * 0.42, 0.09, 0.04);
  geo.rotateX(Math.PI / 2); base.rotateX(Math.PI / 2); geo.translate(0, H / 2, 0); base.translate(0, H / 2, -D * 0.38);
  const canto = hueso(), verde = jade("#1f8a58");
  const poner = async (t, o, x, y, z, ry = 0, rx = 0) => { const e = new Group(); e.add(ficha(geo, cara(t, o), canto, canto), malla([base], verde)); e.position.set(x, y, z); e.rotation.set(rx, ry, 0); g.add(e); await respiro(); };
  const z = (t, pie, tono = "#a30d22") => [t, { chino: true, pie, tono }], es = (t, tono = "#155c3c") => [t, { tono }];
  const filas = [[z("水", "shuǐ", "#1c4f9a"), es("agua", "#1c4f9a"), z("猫", "māo"), es("gato", "#a30d22")], [es("sol", "#b4560c"), z("日", "rì", "#b4560c"), es("té")], [z("家", "jiā", "#155c3c"), es("casa")], [z("龙", "lóng")]];
  for (const [f, l] of filas.entries()) for (const [i, [t, o]] of l.entries()) await poner(t, o, (i - (l.length - 1) / 2) * (W + 0.015), 0.1 + f * (H + 0.004), 0, ((i * 7 + f * 3) % 5 - 2) * 0.012);
  g.add(malla([pon(losa(3, 1.15, 0.1, 0.16, 0.03), [0, 0, 0])], matLaca(256, { tono: "#7a0d1e" })), malla([pon(losa(3.05, 1.2, 0.035, 0.18, 0.012), [0, 0.02, 0])], oro(256)));
  return { cajas: [[-1.5, 1.5, 0, 0.95, -0.6, 0.6], [-1, 1, 0.9, 1.75, -0.3, 0.3], [-0.34, 0.34, 1.7, 3.32, -0.3, 0.3]], alza: 0.12, giro: -0.42, sombra: [3.7, 2] };
});

/* 美猴王纸牌 · abanico de la baraja española y monedas de oros */
export const BRISCA = pieza(async (g) => {
  const caras = await Promise.all(["copas-1", "oros-12", "espadas-3"].map((c) => imagen(`./baraja/${c}.webp`))), dorso = await imagen("./baraja/dorso.webp"), mOro = oro(256);
  const AN = 1.05, AL = AN * 1.54, geo = losa(AN, AL, 0.022, 0.07, 0.005), canto = papel({ color: "#f3ead6" }); geo.rotateX(Math.PI / 2); geo.translate(0, AL / 2 + 0.1, 0);
  const lamina = (img) => papel({ map: textura(414, 638, (x, w, h) => { x.fillStyle = "#fbf7ec"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h); }) }), atras = lamina(dorso);
  const mazo = new Group(); mazo.position.set(0, 0.36, 0); g.add(mazo);
  const cartas = caras.map((c, i) => { const o = ficha(geo, null, canto, atras); o.material = [lamina(c), canto, atras]; o.position.z = i * 0.05; mazo.add(o); return o; });
  g.add(malla([torno([[0, 0.3], [0.74, 0.3], [0.8, 0.27], [0.8, 0.22], [0.76, 0.18], [0.86, 0.13], [1.12, 0.09], [1.15, 0.05], [1.12, 0], [0, 0]], 96)], matLaca(256, { tono: "#0f5a3c" })), malla([pon(new TorusGeometry(0.79, 0.024, 10, 90), [0, 0.285, 0], [Math.PI / 2, 0, 0]), pon(new TorusGeometry(1.13, 0.03, 10, 100), [0, 0.06, 0], [Math.PI / 2, 0, 0])], mOro));
  const moneda = (p, r) => [cil(0.23, 0.23, 0.05, p, r, 56), ...[1, -1].map((s) => { const q = pon(new TorusGeometry(0.2, 0.018, 8, 48), [0, s * 0.026, 0], [Math.PI / 2, 0, 0]), n = pon(new SphereGeometry(0.085, 20, 12), [0, s * 0.02, 0], [0, 0, 0], [1, 0.3, 1]); return [pon(q, p, r), pon(n, p, r)]; }).flat()];
  g.add(malla([...moneda([0.62, 0.16, 0.74], [0, 0, 0]), ...moneda([0.6, 0.215, 0.76], [0, 0.4, 0.03]), ...moneda([0.63, 0.27, 0.73], [0, 0.9, 0]), ...moneda([-0.66, 0.36, 0.62], [1.2, 0, 0.25])], mOro));
  const colocar = (t) => cartas.forEach((c, i) => { c.rotation.z = -(i - 1) * (0.36 + Math.sin(t * 1.1) * 0.012); });
  colocar(0);
  return { cajas: [[-1.12, 1.12, 0, 0.3, -0.9, 1], [-1.2, 1.2, 0.5, 1.95, -0.05, 0.15], [-0.4, 0.4, 1.9, 2.1, 0, 0.1]], alza: 0.16, giro: -0.2, sombra: [3, 2.6], vivo: colocar };
});

/* 美猴王之旅 · tablero en isla: camino de casillas, templo, dado y el Rey Mono de ficha */
export const VIAJE = pieza(async (g) => {
  const mOro = oro(256), mono = await imagen("./mono/feliz.webp");
  g.add(malla([torno([[0, 0.2], [1.36, 0.2], [1.42, 0.16], [1.42, 0.1], [1.34, 0.02], [1.2, 0], [0, 0]], 110)], matLaca(256, { tono: "#3f1f6e" })), malla([pon(new TorusGeometry(1.41, 0.035, 12, 120), [0, 0.13, 0], [Math.PI / 2, 0, 0])], mOro));
  g.add(malla([torno([[0, 0.25], [1.28, 0.25], [1.32, 0.2], [0, 0.2]], 100)], mate("#2f7d4f", { roughness: 0.9 })));
  const tonos = ["#d8283f", "#f0b429", "#2c8a5a", "#2f6fc4", "#f4ead2"], paso = (i) => { const u = i / 19, a = 2.3 + u * TAU * 1.42, r = 1.13 - u * 0.62; return [Math.cos(a) * r, 0.25 + u * 0.02, Math.sin(a) * r, u]; };
  const por = tonos.map(() => []), aros = [];
  for (let i = 0; i < 19; i++) { const [x, y, z, u] = paso(i), s = 0.142 - u * 0.02; por[i % 5].push(cil(s * 0.92, s, 0.07, [x, y + 0.035, z])); aros.push(pon(new TorusGeometry(s * 0.95, 0.012, 8, 32), [x, y + 0.068, z], [Math.PI / 2, 0, 0])); }
  por.forEach((l, i) => g.add(malla(l, laca(tonos[i], { roughness: 0.35 })))); g.add(malla(aros, mOro));
  // templo de la meta
  const T = new Group(); T.position.set(0.08, 0.25, -0.26); T.scale.setScalar(0.62); g.add(T);
  T.add(malla([caja(1, 0.12, 0.8, [0, 0.06, 0])], hueso({ color: "#e8dcc4" })), malla([caja(0.72, 0.62, 0.5, [0, 0.42, 0]), caja(0.5, 0.42, 0.36, [0, 1.14, 0])], matLaca(256, { tono: "#a3122a" })), malla([tejado(0.66, 0.52, 0.26, { c: 0.36, alza: 0.13, tejas: 36, y: 0.72 }), tejado(0.52, 0.42, 0.42, { c: 0.2, alza: 0.13, tejas: 30, y: 1.34 })], teja("#d9961f")), malla([alero(0.66, 0.52, 0.13, 0.72), alero(0.52, 0.42, 0.13, 1.34), pon(new SphereGeometry(0.08, 20, 14), [0, 1.82, 0]), caja(0.22, 0.4, 0.02, [0, 0.33, 0.255])], mOro));
  // el Rey Mono, recortado como ficha de cartón con su peana
  const F = new Group(), al = 1.62, an = (al * 224) / 273; F.position.set(-0.46, 0.27, 0.66); g.add(F);
  const mapa = textura(448, 546, (x, w, h) => x.drawImage(mono, 12, 68, 224, 273, 0, 0, w, h)); // sin el aire del recorte
  for (let i = 0; i < 4; i++) { const o = new Mesh(new PlaneGeometry(an, al), new MeshStandardMaterial({ map: mapa, color: i < 3 ? "#e9d6b0" : "#fff", alphaTest: 0.5, roughness: 0.6, side: 2 })); o.position.set(0, al / 2 + 0.05, i * 0.012); o.castShadow = o.receiveShadow = true; F.add(o); }
  F.add(malla([torno([[0, 0.08], [0.2, 0.08], [0.26, 0.04], [0.26, 0], [0, 0]], 48)], mOro)); F.rotation.y = 0.32;
  const X = dado(0.36); X.position.set(0.66, 0.27, 0.86); X.rotation.y = -0.2; g.add(X);
  return { cajas: [[-1.4, 1.4, 0, 0.3, -1.3, 1.36], [-1.05, 0.5, 0.3, 1.95, -0.6, 0.8]], alza: 0.42, giro: -0.2, sombra: [3.6, 3.6], vivo(t) { F.position.y = 0.27 + Math.abs(Math.sin(t * 1.5)) * 0.05; } };
});

/* 神笔 · hoja con 永, pincel, tintero y sello */
export const PINCEL = pieza(async (g) => {
  const mOro = oro(256), mMad = matMadera(256);
  g.add(malla([pon(losa(2.5, 2.3, 0.12, 0.1, 0.03), [0, 0, 0])], mMad), malla([pon(losa(2.54, 2.34, 0.035, 0.11, 0.012), [0, 0.03, 0])], mOro));
  const hoja = new Mesh(losa(1.66, 1.94, 0.02, 0.02, 0.004), [papel({ map: textura(720, 840, (x, w, h) => {
    x.fillStyle = "#fbf3df"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c8203a"; x.lineWidth = 9; x.strokeRect(60, 60, w - 120, h - 120);
    x.lineWidth = 3; x.globalAlpha = 0.6; x.setLineDash([16, 12]); x.beginPath(); x.moveTo(60, 60); x.lineTo(w - 60, h - 60); x.moveTo(w - 60, 60); x.lineTo(60, h - 60); x.moveTo(w / 2, 60); x.lineTo(w / 2, h - 60); x.moveTo(60, h / 2); x.lineTo(w - 60, h / 2); x.stroke();
    x.globalAlpha = 1; x.setLineDash([]); x.fillStyle = "#15100f"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 560px ${KAI}`; x.fillText("永", w / 2, h / 2 + 24);
  }) }), papel({ color: "#efe2c4" }), papel()]);
  hoja.position.set(-0.24, 0.12, 0.02); hoja.rotation.y = 0.06; hoja.castShadow = hoja.receiveShadow = true; g.add(hoja);
  // tintero de piedra con tinta
  g.add(malla([torno([[0, 0.05], [0.2, 0.05], [0.24, 0.13], [0.29, 0.14], [0.31, 0.1], [0.3, 0], [0, 0]], 60).translate(0.88, 0.12, 0.62)], mate("#3a3438", { roughness: 0.4 })), malla([cil(0.225, 0.225, 0.01, [0.88, 0.225, 0.62])], new MeshPhysicalMaterial({ color: "#07060a", roughness: 0.05, clearcoat: 1 })));
  // sello rojo
  g.add(malla([pon(losa(0.27, 0.27, 0.3, 0.04, 0.02), [0.92, 0.12, -0.62], [0, 0.3, 0])], jade("#c43a4a")), malla([pon(new SphereGeometry(0.12, 24, 16), [0.92, 0.47, -0.62])], mOro));
  // pincel: apoya la punta en la hoja
  const B = new Group(); B.position.set(0.2, 0.15, 0.34); B.rotation.set(-0.1, 0, -0.52); g.add(B);
  B.add(malla([torno([[0, 0], [0.018, 0.05], [0.06, 0.16], [0.115, 0.32], [0.12, 0.42], [0.09, 0.5], [0, 0.5]].reverse(), 40)], mate("#1b1416", { roughness: 0.5, side: 2 })), malla([torno([[0.121, 0.4], [0.128, 0.46], [0.095, 0.52], [0, 0.52], [0, 0.4]].reverse(), 40)], mate("#e6d2a8", { side: 2 })));
  B.add(malla([cil(0.105, 0.11, 0.16, [0, 0.58, 0]), cil(0.075, 0.075, 0.05, [0, 1.98, 0]), pon(new SphereGeometry(0.07, 20, 14), [0, 2.05, 0]), pon(new TorusGeometry(0.055, 0.014, 8, 24), [0, 2.15, 0])], mOro), malla([cil(0.07, 0.085, 1.34, [0, 1.3, 0])], matLaca(256, { tono: "#b3142e" })));
  return { cajas: [[-1.27, 1.27, 0, 0.14, -1.17, 1.17], [0.2, 1.42, 1.2, 1.98, 0, 0.35]], alza: 0.62, giro: -0.28, sombra: [3.2, 3], vivo(t) { B.position.y = 0.15 + Math.max(0, Math.sin(t * 1.2)) * 0.05; } };
});
