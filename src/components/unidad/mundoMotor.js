// v34 · Motor del mundo de la guía: un solo lienzo con el cielo, las capas del paisaje, la bruma que las separa, los haces de
// luz, el agua que lo refleja y el tiempo que hace. La cámara viaja al leer: cada capítulo tiene su encuadre.
// Lee de `guion` (lo escribe SalaGuia): s = cuánto se ha leído (0 a 1), leyendo = cuánto tapa el texto (0 a 1),
// plano = capítulo, punto, fin = se ve el final.
import { azar, cargar, cirros, dibujo, entre, estrellas, farolillo, halo, haz, lista, luna, luz, petalo } from "./mundoDibujos.js";
import { NIVELES } from "./mundoNiveles.js";

const ANCHO = 1100;
const suaviza = (x) => x * x * (3 - 2 * x);

// Lámina teñida según la hora: se vuelve a pintar solo cuando la luz ha cambiado lo bastante
function tenible(img, ancho, alto, contraste, pintar) {
  let c = null;
  let hecho = -1;
  let trazos = null;
  return {
    listo: () => lista(img),
    pendiente: (n) => lista(img) && Math.abs(n - hecho) > (n === 0 || n === 1 ? 0.002 : 0.045),
    tenir(n) {
      const w = ancho || img.naturalWidth;
      const h = alto || img.naturalHeight;
      if (!c) {
        c = dibujo(w, h);
        trazos = c.getContext("2d");
      }
      hecho = n;
      trazos.globalCompositeOperation = "copy";
      trazos.globalAlpha = 1;
      trazos.drawImage(img, 0, 0, w, h);
      // Más contraste y color, y encima la luz de la hora
      trazos.globalCompositeOperation = contraste || "overlay";
      trazos.globalAlpha = 0.55;
      trazos.drawImage(img, 0, 0, w, h);
      trazos.globalAlpha = 1;
      if (n > 0) pintar(trazos, w, h, n);
      trazos.globalCompositeOperation = "destination-in";
      trazos.globalAlpha = 1;
      trazos.drawImage(img, 0, 0, w, h);
    },
    get dibujo() {
      return hecho < 0 ? null : c;
    },
  };
}
const mezcla = (a, b, k) => {
  const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",")})`;
};
// Del día a la tarde y de la tarde a la noche
const hora = (tarde, noche, n) => (n < 0.42 ? mezcla("#ffffff", tarde, n / 0.42) : mezcla(tarde, noche, (n - 0.42) / 0.58));

export function crearMundo(lienzo, nivel, guion, quieto) {
  const M = NIVELES[nivel];
  const de = (x) => cargar(`./theme/ruta/mundo/${x.includes("/") ? x : `${nivel}/${x}`}.webp`);
  const g = lienzo.getContext("2d", { alpha: false });
  const [rN, gN, bN] = M.noche;
  const nocheRGB = `${rN},${gN},${bN}`;

  // ---------- Láminas ----------
  const tinta = (gg, w, h, n) => {
    gg.globalCompositeOperation = "multiply";
    gg.fillStyle = hora(M.tintes[0], M.tintes[1], n);
    gg.fillRect(0, 0, w, h);
    gg.globalCompositeOperation = "source-atop";
    gg.globalAlpha = Math.max(0, (n - 0.35) / 0.65);
    gg.fillStyle = M.aire;
    gg.fillRect(0, 0, w, h);
  };
  const cieloImg = de("cielo");
  const cielo = tenible(cieloImg, ANCHO, 1540, "", (gg, w, h, n) => {
    const d = gg.createLinearGradient(0, 0, 0, h * 0.62);
    d.addColorStop(0, hora(M.cielo[3] || M.cielo[0], M.cielo[1], n));
    d.addColorStop(1, hora(M.cielo[0], M.cielo[2], n));
    gg.globalCompositeOperation = "multiply";
    gg.fillStyle = d;
    gg.fillRect(0, 0, w, h);
  });
  const capas = M.capas.map(([x, y, z]) => ({ x, y, z, l: tenible(de(x), 0, 0, M.contraste, tinta) }));
  const nubes = M.nubes.map((x) => tenible(de(x), 0, 0, M.contraste, tinta));
  const suelta = (x) => tenible(de(x), 0, 0, M.contraste, tinta);
  const vida = M.vida.map(([x, , y, t, dur], i) => ({ a: suelta(`${x}-a`), b: suelta(`${x}-b`), y, t, dur, f: i * 0.41 + 0.12 }));
  const fijos = M.fijos.map(([x, px, t]) => ({ i: de(x), px, t }));
  const camina = M.camina && { i: suelta(M.camina[0]), d: M.camina };
  const navega = M.navega && { i: suelta(M.navega[0]), d: M.navega };
  const tenibles = [cielo, ...capas.map((c) => c.l), ...nubes, ...vida.flatMap((v) => [v.a, v.b]), ...[camina, navega].filter(Boolean).map((x) => x.i)];
  const bruma = M.bruma && de("bruma");
  const brilloAgua = de(nivel === "A2" || nivel === "B1" ? "brillo" : "B1/brillo");
  const colgado = (M.colgados || M.guirnalda) && de("farol");
  const astro = M.luna && luna();
  const estrellado = M.luna && estrellas(ANCHO, 640);
  const calida = halo("rgba(255,168,64,.95)", 48);
  const punto = luz("rgba(255,214,130,.95)", 12);
  const fria = halo("rgba(190,215,255,.8)", 32);
  const rosa = halo("rgba(255,70,150,.9)", 64);
  const copo = luz("rgba(255,255,255,.75)", 16, 0.3);
  const brasa = luz("rgba(255,140,50,.9)", 12);
  const polvo = luz("rgba(255,206,130,.8)", 16);
  const luciernaga = luz("rgba(206,255,110,.95)", 16);
  const vaho = halo("rgba(255,255,255,.5)", 32);
  // Un haz para el sol, otro para la luna y otro para los focos
  const haces = [M.sol[2], "176,206,255"].map((c) => haz(c));
  const foco = M.neones && haz("190,176,255", 0.05);
  const sol = halo(`rgba(${M.sol[2]},.75)`, 128);
  const velos = cirros();
  // Aire entre capa y capa: nada arriba, denso al pie
  const neblina = ["dia", "noche"].map((x) => dibujo(4, 128, (gg, a, b) => {
    const d = gg.createLinearGradient(0, 0, 0, b);
    const c = M.neblina[x === "dia" ? 0 : 1];
    [[0, 0], [0.45, 0.35], [0.62, 1], [0.78, 0.55], [1, 0.12]].forEach(([p, v]) => d.addColorStop(p, `rgba(${c},${v})`));
    gg.fillStyle = d;
    gg.fillRect(0, 0, a, b);
  }));
  const petalos = [petalo("#ffd9e6", "#f28bb0"), petalo("#fff3f7", "#ffb7cf")];
  const farol = farolillo();
  const chispas = ["255,205,96", "255,104,140", "120,220,255", "190,255,150", "214,160,255"].map((c) => luz(`rgba(${c},.95)`, 12));
  const fogonazo = ["255,205,96", "255,104,140", "120,220,255", "190,255,150", "214,160,255"].map((c) => halo(`rgba(${c},.5)`, 64));

  // Velo de lectura: denso tras la columna de texto y abierto en los bordes, donde sigue viviendo el paisaje
  let velo = null;

  // ---------- Medidas ----------
  let w = 0;
  let h = 0;
  let q = 1; // píxeles del lienzo por píxel de pantalla
  let W = 0; // ancho del escenario
  let calidad = 1;
  let espejo = null; // lo que refleja el agua
  let gE = null;
  let aguas = null;
  let gA = null;
  let resplandor = null; // copia pequeña que devuelve la luz alrededor de lo que brilla
  let gR = null;
  let orilla = null;
  let cuerpos = [];
  const medir = () => {
    w = lienzo.clientWidth;
    h = lienzo.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    q = (w < 700 ? Math.min(dpr, 1.5) : Math.min(dpr, 1500 / w, 1.25)) * calidad;
    lienzo.width = Math.round(w * q);
    lienzo.height = Math.round(h * q);
    W = Math.max(w, h * 1.72);
    const cq = q * 0.5;
    // El reflejo se toma a poca resolución: así sale suave, como en el agua de verdad
    espejo = dibujo(w * q * 0.32, h * 0.62 * q * 0.32);
    gE = espejo.getContext("2d");
    aguas = dibujo(w * cq, h * 0.75 * cq);
    gA = aguas.getContext("2d");
    resplandor = dibujo(w / 10, h / 10);
    gR = resplandor.getContext("2d");
    velo = dibujo(96, 8, (gg, a, b) => {
      const d = gg.createLinearGradient(0, 0, a, 0);
      const c = w > 700 ? [0, 0.2, 0.36, 0.2, 0] : [0.28, 0.36, 0.38, 0.36, 0.28];
      c.forEach((x, i) => d.addColorStop(i / 4, `rgba(${nocheRGB},${x})`));
      gg.fillStyle = d;
      gg.fillRect(0, 0, a, b);
    });
    sembrar();
  };
  // La orilla del agua, en una máscara que se escala con su capa
  const pintarOrilla = () => {
    const a = M.agua;
    orilla = dibujo(ANCHO / 2, (a.hasta - a.espejo) / 2, (gg, ww, hh) => {
      const traza = () => {
        gg.beginPath();
        const P = a.orilla.map(([x, y]) => [x / 2, (y - a.espejo) / 2]);
        const m = (p, r) => [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2];
        gg.moveTo(...m(P.at(-1), P[0]));
        P.forEach((p, i) => gg.quadraticCurveTo(...p, ...m(p, P[(i + 1) % P.length])));
        gg.closePath();
      };
      traza();
      const d = gg.createLinearGradient(0, 0, 0, hh);
      d.addColorStop(0, "#000");
      d.addColorStop(1, "rgba(0,0,0,.4)");
      gg.fillStyle = d;
      gg.shadowColor = "#000";
      gg.shadowBlur = 12;
      gg.fill();
      gg.shadowBlur = 0;
      gg.globalCompositeOperation = "destination-out";
      for (const [x, y, rx, ry] of a.huecos || []) {
        gg.beginPath();
        gg.ellipse(x / 2, (y - a.espejo) / 2, rx / 2, ry / 2, 0, 0, 7);
        gg.fill();
      }
      gg.globalCompositeOperation = "source-over";
    });
  };
  if (M.agua) pintarOrilla();

  // ---------- Lo que flota ----------
  // Lo que sube o estalla va por los lados: el centro es de la lectura
  const orilla2 = () => (Math.random() < 0.5 ? azar(0.02, 0.13) : azar(0.87, 0.98));
  const motas = [];
  const faroles = [];
  const sembrar = () => {
    motas.length = 0;
    faroles.length = 0;
    const k = entre(w / 1100, 0.42, 1.2) * (calidad < 1 ? 0.7 : 1);
    const pon = (n, f) => {
      for (let i = 0; i < Math.round(n * k); i++) motas.push({ x: Math.random() * w, y: Math.random() * h, f: azar(0, 6), ...f(i) });
    };
    if (M.clima === "nieve") {
      pon(110, () => ({ p: 0, t: azar(1.2, 2.4), vy: azar(14, 26), vx: 4 }));
      pon(46, () => ({ p: 1, t: azar(3.5, 7), vy: azar(26, 44), vx: 8 }));
    } else if (M.clima === "arena") {
      pon(50, () => ({ p: 0, t: azar(1.2, 2.2), vy: azar(-4, 5), vx: azar(40, 90) }));
      pon(30, () => ({ p: 1, t: azar(3, 7), vy: azar(-14, 4), vx: azar(20, 48), late: 1 }));
    } else if (M.clima === "lluvia") {
      pon(90, () => ({ p: 4, t: azar(12, 26), vy: azar(520, 760), vx: -50 }));
      pon(18, () => ({ p: 1, t: azar(3, 7), vy: azar(-12, 3), vx: azar(-5, 5), late: 1 }));
      pon(16, () => ({ p: 5, t: azar(0.6, 1.5), vy: 0, vx: 0 }));
    } else {
      pon(24, (i) => ({ p: 6, t: azar(7, 12), vy: azar(14, 28), vx: azar(-24, -8), s: i % 2, giro: azar(0, 6) }));
      pon(28, () => ({ p: 7, t: azar(7, 14), vy: azar(-9, 9), vx: azar(-9, 9), y: h * azar(0.45, 1) }));
    }
    const nF = Math.round(M.faroles * (w > 700 ? 1 : 0.6));
    for (let i = 0; i < nF; i++) faroles.push({ x: orilla2(), y: azar(0.08, 0.7), t: azar(14, 30), f: azar(0, 6) });
  };

  // ---------- Fuegos artificiales ----------
  let cohetes = [];
  let fuegos = [];
  let destellos = [];
  const cohete = (x = Math.random() < 0.5 ? azar(0.06, 0.24) : azar(0.76, 0.94), alto = azar(0.12, 0.34)) => cohetes.push({ x: x * w, y: h * 0.7, a: alto * h, x0: x * w, k: 0, s: Math.floor(azar(0, chispas.length)), tipo: Math.floor(azar(0, 3)) });
  const TONOS = ["255,205,96", "255,120,140", "130,210,255", "180,245,160", "214,170,255"];
  // Un estallido lleno, no un anillo: cada chispa sale en una dirección de la esfera, frena, cae y deja su estela
  const estallar = (c) => {
    const total = Math.round((w > 700 ? 64 : 40) * (calidad < 1 ? 0.7 : 1));
    const fuerza = (w > 700 ? 330 : 220) * azar(0.8, 1.1);
    const sauce = c.tipo === 2; // el sauce dorado, que cae largo
    destellos.push({ x: c.x, y: c.y, s: sauce ? 0 : c.s, vida: 1 });
    for (let i = 0; i < total; i++) {
      const a = i * 2.39996;
      const v = fuerza * Math.sqrt(1 - (1 - (i + 0.5) / total) ** 2) * azar(0.86, 1.06);
      fuegos.push({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, dura: sauce ? azar(2, 2.7) : azar(1.2, 1.8), s: sauce ? 0 : c.s, cae: sauce ? 110 : 78, h: [[c.x, c.y]] });
    }
    if (fuegos.length > 380) fuegos.splice(0, fuegos.length - 380);
  };

  // ---------- Estado ----------
  const cam = { x: 0, z: quieto ? 0 : 0.55, y: quieto ? 0 : 1.15 };
  let raton = [0, 0];
  let mirada = [0, 0];
  let n = M.arranque || 0;
  let ley = 0;
  let t = quieto ? 6 : 0;
  let abre = quieto ? 1 : 0; // la cámara baja despacio al empezar
  let viento = 0;
  let rafaga = 0;
  let vuelo = 2; // viaje de la cámara de un capítulo a otro
  let planoAntes = 0;
  let puntoAntes = 0;
  let finAntes = false;
  let salva = 0; // cohetes que quedan de una celebración
  let entreSalva = 0;

  const capaDe = (nombre) => cuerpos.find((c) => c.x === nombre);
  // Dónde cae cada capa con la cámara de ahora
  const colocar = () => {
    // Al volar de un sitio a otro la cámara se echa adelante y luego se posa
    const zoom = cam.z + (vuelo < 1 ? Math.sin(vuelo * 3.14) * 0.3 : 0);
    const fy = h * 0.42;
    cuerpos = capas.map((c) => {
      const S = 1 + zoom * c.z * 1.15;
      const k = (1.06 * W * S) / ANCHO;
      const ancho = ANCHO * k;
      const libre = Math.max(0, (ancho - w) / 2);
      const dx = entre(-cam.x * W * 0.62 * c.z - mirada[0] * c.z * W * 0.07, -libre, libre);
      const alto = c.l.dibujo ? c.l.dibujo.height * k : 0;
      let y0 = fy + ((c.y / 100) * h - fy) * S + cam.y * h * 0.16 * (0.35 + c.z) - mirada[1] * c.z * h * 0.05;
      if (alto && c.y + 5 + (alto / h / S) * 100 > 100) y0 = Math.max(y0, h - alto);
      return { ...c, k, x0: w / 2 - ancho / 2 + dx, y0 };
    });
  };
  const suma = () => (g.globalCompositeOperation = "lighter");
  const normal = () => {
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  };
  const mancha = (d, x, y, r, a = 1) => {
    if (a <= 0.01 || x < -r || y < -r || x > w + r || y > h + r) return;
    g.globalAlpha = Math.min(1, a);
    g.drawImage(d, x - r, y - r, r * 2, r * 2);
  };

  // Luces de una capa: se encienden de una en una según cae la noche
  const encender = (c) => {
    const L = M.luces[c.x];
    const noche = M.deNoche ? Math.max(0.35, n) : n;
    if (L && noche > 0.2) {
      suma();
      L.forEach(([x, y, r, apagada], i) => {
        const turno = 0.26 + ((i * 7) % L.length) / L.length * 0.44;
        const a = entre((noche - turno) / 0.08, 0, 1) * (0.86 + 0.14 * Math.sin(t * 2.1 + i * 1.7) * Math.sin(t * 5.3 + i));
        if (a <= 0) return;
        const px = c.x0 + x * c.k;
        const py = c.y0 + y * c.k;
        if (apagada) {
          g.globalAlpha = a * 0.85;
          g.fillStyle = "#ffb24a";
          const v = r * 0.38 * c.k;
          g.fillRect(px - v, py - v * 0.8, v * 2, v * 1.6);
        }
        mancha(calida, px, py, r * c.k * (M.deNoche ? 1.5 : 1.35), a * (M.deNoche ? 0.55 : 0.9));
        if (!M.deNoche) mancha(punto, px, py, r * c.k * 0.3, a);
      });
      normal();
    }
    if (M.colgados?.[c.x] && lista(colgado)) {
      const [xs, y, e] = M.colgados[c.x];
      const an = 84 * e * 1.6 * c.k;
      xs.forEach((x, i) => {
        g.globalAlpha = 0.55 + 0.45 * n;
        g.drawImage(colgado, c.x0 + x * c.k - an / 2 + Math.sin(t * 1.4 + i) * an * 0.06, c.y0 + y * c.k, an, an * 1.19);
      });
      normal();
    }
    if (M.humo?.[c.x]) {
      for (const [x, y] of M.humo[c.x])
        for (let i = 0; i < 9; i++) {
          const k = (t * 0.09 + i / 9 + x) % 1;
          const r = (5 + k * 24) * c.k;
          g.globalAlpha = 0.2 * Math.sin(k * 3.14) * (1 - n * 0.55);
          g.drawImage(vaho, c.x0 + (x + k * 26 + viento * k * 8) * c.k - r, c.y0 + (y - k * 74) * c.k - r, r * 2, r * 2);
        }
      normal();
    }
  };

  // Haz de luz: nace en un punto, se abre y se apaga con la distancia
  const rayo = (d, x, y, a, ancho, largo, alfa) => {
    if (alfa < 0.01) return;
    const [co, si] = [Math.cos(a) * q, Math.sin(a) * q];
    g.setTransform(co, si, -si, co, x * q, y * q);
    g.globalAlpha = alfa;
    g.drawImage(d, -ancho / 2, 0, ancho, largo);
    g.setTransform(q, 0, 0, q, 0, 0);
  };
  // De dónde viene la luz: el sol de día, la luna de noche
  let lunaLamina = null;
  const astroDe = (noche) => lunaLamina || (noche && M.luna ? [w * M.luna[0] - cam.x * 30, h * M.luna[1]] : [M.sol[0] * w - cam.x * 40, M.sol[1] * h + cam.y * h * 0.05]);
  const volumen = (oscuro) => {
    suma();
    for (const noche of [0, 1]) {
      const f = noche ? oscuro * 0.34 : (1 - oscuro) * M.sol[3];
      if (f < 0.02) continue;
      const [x, y] = astroDe(noche);
      const hacia = Math.atan2(h * 0.8 - y, w * 0.5 - x) - 1.57;
      for (let i = 0; i < 7; i++) {
        const a = hacia + (i - 3) * 0.24 + Math.sin(t * 0.06 + i * 2) * 0.05;
        rayo(haces[noche], x, y, a, h * (0.22 + ((i * 37) % 5) * 0.09), Math.hypot(w, h) * 0.86, f * (0.45 + 0.4 * Math.sin(t * (0.19 + i * 0.03) + i * 1.9) ** 2));
      }
    }
    normal();
  };

  const neones = (c) => {
    const N = M.neones;
    const f = 0.45 + 0.55 * n;
    suma();
    for (const [x, y, r] of N.perlas) mancha(rosa, c.x0 + x * c.k, c.y0 + y * c.k, r * c.k * (1 + 0.12 * Math.sin(t * 2 + y)), f * (0.7 + 0.3 * Math.sin(t * 2 + y)));
    // Focos que barren el cielo
    N.focos.forEach(([x, y, d], i) => {
      const a = -1.57 + Math.sin(t * 0.32 * d + i * 2) * 0.62;
      const px = c.x0 + x * c.k;
      const py = c.y0 + y * c.k;
      const L = h * 0.75;
      rayo(foco, px, py, a - 1.57, L * 0.34, L, 0.5 * f);
    });
    normal();
  };

  // Hilos de farolillos entre las casas, que se encienden uno tras otro
  const guirnalda = (c) => {
    const G = M.guirnalda;
    if (!lista(colgado)) return;
    const [[xa, ya], [xb, yb]] = G.de;
    G.hilos.forEach(([caida, cuantos], j) => {
      const dy = j * -46;
      const p = (k) => [c.x0 + (xa + (xb - xa) * k) * c.k, c.y0 + (ya + dy + (yb - ya) * k + Math.sin(k * 3.14) * caida + Math.sin(t * 0.9 + k * 5 + j) * 2) * c.k];
      g.strokeStyle = "rgba(20,10,30,.8)";
      g.lineWidth = Math.max(1, c.k * 1.4);
      g.beginPath();
      for (let k = 0; k <= 12; k++) g[k ? "lineTo" : "moveTo"](...p(k / 12));
      g.stroke();
      const an = G.alto * c.k * (j ? 0.8 : 1);
      for (let i = 0; i < cuantos; i++) {
        const [x, y] = p((i + 0.7) / (cuantos + 0.4));
        const enc = entre(t * 1.6 - 1.4 - i * 0.22 - j * 0.6, 0, 1);
        const vaiven = Math.sin(t * 1.3 + i * 0.8) * an * 0.05;
        g.globalAlpha = 0.35 + 0.65 * enc;
        g.drawImage(colgado, x - an / 2 + vaiven, y - an * 0.05, an, an * 1.19);
        suma();
        mancha(calida, x + vaiven, y + an * 0.55, an * 1.15, enc * (0.42 + 0.08 * Math.sin(t * 3 + i)));
        normal();
      }
    });
  };

  const agua = (c) => {
    const a = M.agua;
    const y0 = c.y0 + a.espejo * c.k; // nivel del agua
    const alto = Math.min(h - y0, (a.hasta - a.espejo) * c.k, h * 0.75);
    if (alto < 8 || y0 > h || y0 < 10) return;
    const e = q * 0.5;
    const er = q * 0.32;
    const toma = Math.min(y0, alto, h * 0.62);
    // Foto de lo que hay encima, del revés
    gE.globalCompositeOperation = "copy";
    gE.setTransform(1, 0, 0, -1, 0, toma * er);
    gE.drawImage(lienzo, 0, (y0 - toma) * q, w * q, toma * q, 0, 0, w * er, toma * er);
    // A tiras: cuanto más cerca, más ancha y más larga la onda
    gA.setTransform(1, 0, 0, 1, 0, 0);
    gA.globalCompositeOperation = "source-over";
    gA.globalAlpha = 1;
    gA.clearRect(0, 0, aguas.width, aguas.height);
    let y = 0;
    const he = alto * e;
    const te = toma * er;
    const baja = er / e;
    while (y < he) {
      const k = y / he;
      const paso = Math.max(1, Math.round(1 + k * 1.6 * (calidad < 1 ? 1.5 : 1)));
      const amp = a.onda * (0.5 + k * 6.5) * e * 2;
      const dx = Math.sin(y * (0.55 - k * 0.3) - t * 2.6) * amp + Math.sin(y * 0.13 + t * 1.3) * amp * 0.7;
      const fy = entre((y * 0.96 + Math.sin(y * 0.22 - t * 1.7) * a.onda * (0.6 + k * 4) * e) * baja, 0, te - paso - 1);
      gA.drawImage(espejo, 0, fy, espejo.width, Math.max(1, paso * baja), dx - amp * 2, y, aguas.width + amp * 4, paso + 0.6);
      y += paso;
    }
    // De lejos refleja más; de cerca se ve el fondo. En la línea del agua, una franja de luz
    const hondo = gA.createLinearGradient(0, 0, 0, he);
    hondo.addColorStop(0, `rgba(${M.neblina[n > 0.5 || M.deNoche ? 1 : 0]},.5)`);
    hondo.addColorStop(0.07, a.tinte);
    hondo.addColorStop(1, a.hondo);
    gA.fillStyle = hondo;
    gA.fillRect(0, 0, aguas.width, he);
    // Camino de luz bajo el sol o la luna
    const [ax] = astroDe(n > 0.5);
    gA.globalCompositeOperation = "lighter";
    for (let i = 0; i < 46; i++) {
      const k = ((i * 0.618) % 1) ** 1.5;
      const vive = Math.sin(t * (1.1 + (i % 5) * 0.27) + i * 2.3);
      if (vive < 0.1) continue;
      const an = (16 + k * 74) * e;
      gA.globalAlpha = vive * 0.5 * (1 - k * 0.6);
      gA.drawImage(copo, ax * e + Math.sin(i * 12.9) * (24 + k * 170) * e - an / 2, k * he, an, (1.6 + k * 3.4) * e);
    }
    gA.globalAlpha = 1;
    gA.globalCompositeOperation = "source-over";
    // Reflejos sueltos que cabrillean
    if (lista(brilloAgua)) {
      gA.globalCompositeOperation = "lighter";
      for (let i = 0; i < 9; i++) {
        const k = ((i * 0.618) % 1) * 0.92;
        const an = (120 + k * 260) * e;
        gA.globalAlpha = Math.max(0, Math.sin(t * (0.8 + (i % 3) * 0.3) + i * 2)) * (nivel === "A1" ? 0.25 : 0.5) * (1 - k * 0.5);
        gA.drawImage(brilloAgua, ((i * 0.377 + 0.08) % 1) * aguas.width - an / 2 + Math.sin(t * 0.5 + i) * 12, k * he, an, an * 0.1);
      }
      gA.globalAlpha = 1;
    }
    gA.globalCompositeOperation = "destination-in";
    gA.drawImage(orilla, c.x0 * e, 0, ANCHO * c.k * e, (a.hasta - a.espejo) * c.k * e);
    g.globalAlpha = a.fuerza;
    g.drawImage(aguas, 0, 0, w * e, he, 0, y0, w, alto);
    normal();
  };

  const hoguera = (c) => {
    const x = c.x0 + M.hoguera.x * c.k;
    const y = c.y0 + M.hoguera.y * c.k;
    const f = 0.35 + 0.65 * n;
    const late = 1 + Math.sin(t * 11) * 0.06 + Math.sin(t * 17) * 0.05;
    suma();
    mancha(calida, x, y, 190 * c.k * late, 0.42 * f);
    mancha(calida, x, y - 8 * c.k, 62 * c.k * late, 0.9 * f);
    for (let i = 0; i < 12; i++) {
      const k = (t * (0.7 + (i % 4) * 0.12) + i * 0.137) % 1;
      mancha(brasa, x + (Math.sin(i * 4.1 + k * 4) * 11 * (1 - k * 0.3) + viento * k * 16) * c.k, y - k * (i % 3 ? 44 : 120) * c.k, (i % 3 ? 13 * (1 - k) + 2 : 3) * c.k, (1 - k) * f);
    }
    normal();
  };

  // ---------- Un fotograma ----------
  const pintar = () => {
    g.setTransform(q, 0, 0, q, 0, 0);
    normal();
    colocar();
    // Cielo
    const kC = (1.04 * W * (1 + cam.z * 0.06)) / ANCHO;
    // En Shanghái la luna va en la lámina: el cielo no se estira, para que salga redonda
    const altoC = M.deNoche ? 1540 * kC : h * 1.5;
    const xC = w / 2 - (ANCHO * kC) / 2 - cam.x * W * 0.02;
    const yC = (M.deNoche ? h * 0.13 - 230 * kC : -h * 0.12) + entre(cam.y * h * 0.06, -h * 0.1, h * 0.11);
    if (M.deNoche) lunaLamina = [xC + 820 * kC, yC + 230 * kC];
    if (cielo.dibujo) g.drawImage(cielo.dibujo, xC, yC, ANCHO * kC, altoC);
    else {
      g.fillStyle = M.deNoche ? "#1a2358" : "#9db7d6";
      g.fillRect(0, 0, w, h);
    }
    const oscuro = entre((n - 0.4) / 0.4, 0, 1);
    if (estrellado && oscuro > 0) {
      suma();
      g.globalAlpha = oscuro;
      g.drawImage(estrellado, xC, yC, ANCHO * kC, h * 0.72);
    }
    if (M.luna) {
      const [lx, ly, lt] = M.luna;
      const r = lt * Math.max(h * 0.9, 420);
      suma();
      mancha(astro, w * lx - cam.x * 30, h * ly + (1 - oscuro) * h * 0.5 + yC * 0.5, r, oscuro);
      normal();
    } else {
      // La luna de Shanghái ya está en la lámina: solo respira
      suma();
      mancha(fria, xC + 820 * kC, yC + (230 / 1540) * altoC, 190 * kC, 0.45 + 0.1 * Math.sin(t * 0.8));
    }
    suma();
    const destello = M.deNoche ? 1 : oscuro;
    for (let i = 0; i < 16; i++) mancha(copo, ((i * 0.618 + 0.05) % 1) * w, ((i * 0.377) % 1) * h * 0.38, 2.5 + (i % 3), destello * Math.max(0, Math.sin(t * (0.7 + (i % 5) * 0.23) + i * 2.4)) ** 4);
    normal();
    // Cirros altos, muy lentos
    for (const [i, v] of [0.011, 0.017].entries()) {
      const an = W * 0.9;
      const x = ((((t * v) / 2 + i * 0.55 + 0.35) % 1.6) - 0.6) * W;
      g.globalAlpha = (0.5 - i * 0.14) * (1 - oscuro * 0.62);
      g.drawImage(velos, x, h * (0.02 + i * 0.13), an, h * (0.3 - i * 0.06));
    }
    // El resplandor del sol en el aire
    if (oscuro < 1 && !M.deNoche) {
      const [sx, sy] = astroDe(0);
      suma();
      mancha(sol, sx, sy, h * 0.8, (1 - oscuro) * (M.sol[3] * 1.1 + 0.04 * Math.sin(t * 0.5)));
    }
    normal();
    nubes.forEach((l, i) => {
      if (!l.dibujo) return;
      const an = W * (i ? 0.34 : 0.26);
      const x = (((t / (i ? 105 : 70) + (i ? 0.62 : 0.3) + cam.x * -0.02) % 1.4) - 0.2) * W * 1.1 - an * 0.4;
      g.globalAlpha = 0.9 - ley * 0.5; // detrás del texto no puede quedar una nube blanca
      g.drawImage(l.dibujo, x - (W - w) / 2, h * (i ? 0.17 : 0.06) + cam.y * h * 0.08, an, (an * l.dibujo.height) / l.dibujo.width);
    });
    normal();

    cuerpos.forEach((c, i) => {
      const suya = M.agua && M.agua.capa === c.x;
      // Los fuegos van entre las montañas: el paisaje les pasa por delante
      if (i === 1) pintarFuegos();
      if (i === 2) volumen(oscuro);
      if (c.l.dibujo) g.drawImage(c.l.dibujo, c.x0, c.y0, ANCHO * c.k, c.l.dibujo.height * c.k);
      encender(c);
      if (M.neones?.capa === c.x) neones(c);
      if (M.guirnalda?.capa === c.x) guirnalda(c);
      if (suya) {
        pintarFaroles(true);
        agua(c);
        if (navega && navega.i.dibujo) {
          const [, y, an, dur, a, b] = navega.d;
          const k = a + (b - a) * (0.5 - 0.5 * Math.cos((t / dur) * 3.14 + 1.1));
          const d = navega.i.dibujo;
          const px = c.x0 + ANCHO * c.k * k;
          const py = c.y0 + (y + Math.sin(t * 1.1) * 1.8) * c.k;
          g.save();
          g.translate(px, py);
          g.rotate(Math.sin(t * 0.8) * 0.014);
          g.drawImage(d, (-an / 2) * c.k, 0, an * c.k, ((an * d.height) / d.width) * c.k);
          g.restore();
          suma();
          if (nivel === "B1") mancha(calida, px - an * 0.31 * c.k, py + an * 0.13 * c.k, 46 * c.k, 0.6 + 0.1 * Math.sin(t * 5));
          else mancha(calida, px + an * 0.42 * c.k, py + an * 0.3 * c.k, 40 * c.k, 0.8 * n);
          normal();
        }
      }
      if (camina && camina.d[1] === c.x && camina.i.dibujo) {
        const [, , y, an, dur] = camina.d;
        const k = ((t / dur + 0.2) % 1) * 1.4 - 0.2;
        g.drawImage(camina.i.dibujo, c.x0 + ANCHO * c.k * k, c.y0 + (y + Math.abs(Math.sin(t * 2.6)) * -2.2) * c.k, an * c.k, an * 0.2128 * c.k);
        if (n > 0.3) {
          suma();
          mancha(calida, c.x0 + (ANCHO * k + an * 0.98) * c.k, c.y0 + (y + 16) * c.k, 40 * c.k, n * 0.9);
          normal();
        }
      }
      if (M.hoguera?.capa === c.x) hoguera(c);
      if (bruma && lista(bruma))
        for (const [cual, y, d] of M.bruma) {
          if (cual !== c.x) continue;
          for (let j = 0; j < 3; j++) {
            const an = 620 * c.k;
            const x = (((t * 0.012 * d + j * 0.37 + 2) % 1.4) - 0.3) * ANCHO * c.k;
            g.globalAlpha = (0.42 + 0.12 * Math.sin(t * 0.4 + j)) * (1 - oscuro * 0.55);
            g.drawImage(bruma, c.x0 + x - an / 2, c.y0 + (y - 60) * c.k, an, 120 * c.k);
          }
          normal();
        }
      // La bruma se posa al pie de cada capa y la separa de la siguiente
      if (i < cuerpos.length - 1 && i < 3) {
        const sig = cuerpos[i + 1];
        const alto = h * 0.42;
        const y = sig.y0 + (M.pie[i] || 0) * sig.k - alto * 0.62;
        const f = M.niebla * (1 - i * 0.24) * (1 + 0.1 * Math.sin(t * 0.3 + i * 2) + rafaga * 0.3);
        for (const [j, a] of [1 - oscuro, oscuro].entries()) {
          if (a < 0.02) continue;
          g.globalAlpha = Math.min(1, f * a);
          g.drawImage(neblina[j], 0, y, w, alto);
        }
        normal();
      }
      if (i === 1)
        for (const v of vida) {
          const dibujoA = Math.sin(t * 7 + v.f * 9) > 0 ? v.a.dibujo : v.b.dibujo;
          if (!dibujoA) continue;
          const k = (t / v.dur + v.f) % 1;
          g.drawImage(dibujoA, w * (1.08 - k * 1.22), h * (v.y - k * 0.09) + Math.sin(t * 1.4) * 5, W * v.t, W * v.t * 0.583);
        }
    });
    // Lo que cuelga en primer término
    for (const [i, f] of fijos.entries()) {
      if (!lista(f.i)) continue;
      const an = W * f.t;
      const x = f.px * W - (W - w) / 2 - cam.x * W * 0.12;
      g.save();
      g.translate(x + an / 2, -h * 0.03 + Math.min(0, cam.y * h * 0.1));
      g.rotate(Math.sin(t * 0.9 + i * 2) * 0.08 + viento * 0.02);
      g.drawImage(f.i, -an / 2, 0, an, an * 1.19);
      suma();
      mancha(calida, 0, an * 0.6, an * 1.2, 0.3 + 0.45 * n);
      normal();
      g.restore();
    }
    pintarFaroles(false);
    tiempo();
    // Lo que brilla derrama su luz alrededor
    if (calidad === 1) {
      gR.globalCompositeOperation = "copy";
      gR.drawImage(lienzo, 0, 0, resplandor.width, resplandor.height);
      gR.globalCompositeOperation = "multiply";
      gR.drawImage(resplandor, 0, 0);
      // «screen» y no «lighter»: suaviza lo claro sin quemarlo
      g.globalCompositeOperation = "screen";
      g.globalAlpha = 0.1 + 0.16 * (M.deNoche ? 1 : n);
      g.drawImage(resplandor, 0, 0, w, h);
      normal();
    }
    if (ley > 0.01) {
      g.globalAlpha = ley;
      g.drawImage(velo, 0, 0, w, h);
      normal();
    }
    // Los bordes de arriba y abajo, donde van los mandos
    const b = g.createLinearGradient(0, 0, 0, h);
    const f = (x) => `rgba(${nocheRGB},${x})`;
    b.addColorStop(0, f(0.62));
    b.addColorStop(0.2, f(0));
    b.addColorStop(0.76, f(0));
    b.addColorStop(1, f(0.72));
    g.fillStyle = b;
    g.fillRect(0, 0, w, h);
  };

  const pintarFuegos = () => {
    if (!cohetes.length && !fuegos.length && !destellos.length) return;
    suma();
    const f = 1 - ley * 0.4;
    for (const d of destellos) mancha(fogonazo[d.s], d.x, d.y, h * 0.55, d.vida * d.vida * 0.7 * f);
    for (const c of cohetes) for (let i = 0; i < 6; i++) mancha(chispas[0], c.x, c.y + i * 9, 7 - i, (1 - i / 6) * f);
    g.lineCap = "round";
    for (const p of fuegos) {
      const a = Math.min(1, p.vida * 1.5) * f;
      const H = p.h;
      // La estela, de la punta blanca a la cola apagada
      for (const [desde, grueso, alfa] of [[0, 1, 0.3], [H.length >> 1, 1.6, 0.6]]) {
        g.globalAlpha = a * alfa;
        g.strokeStyle = `rgb(${TONOS[p.s]})`;
        g.lineWidth = grueso;
        g.beginPath();
        g.moveTo(...H[desde]);
        for (let i = desde + 1; i < H.length; i++) g.lineTo(...H[i]);
        g.lineTo(p.x, p.y);
        g.stroke();
      }
      mancha(chispas[p.s], p.x, p.y, 1.6 + p.vida * 1.8, a);
    }
    normal();
  };
  const pintarFaroles = (lejos) => {
    for (const p of faroles) {
      if (p.t < 30 !== lejos) continue;
      g.globalAlpha = (0.86 + Math.sin(t * 3.4 + p.f) * 0.12) * (1 - (lejos ? 0.2 : 0.45) * ley);
      g.drawImage(farol, p.x * w + Math.sin(t * 0.4 + p.f) * 16 - cam.x * p.t * 3 - mirada[0] * p.t, p.y * h, p.t, p.t * 1.25);
    }
    normal();
  };
  const tiempo = () => {
    const f = 1 - ley * 0.6;
    let linea = false;
    for (const m of motas) {
      const x = m.x - (mirada[0] + cam.x * 2) * m.t;
      if (m.p === 0) {
        g.globalAlpha = 0.75 * f;
        g.fillStyle = M.clima === "nieve" ? "#fff" : "#ffd9a0";
        g.fillRect(x, m.y, m.t * (1 + rafaga * 5), m.t);
      } else if (m.p === 1) mancha(M.clima === "nieve" ? copo : M.clima === "arena" ? (m.f > 3 ? polvo : brasa) : punto, x, m.y, m.t / 2, (m.late ? 0.25 + 0.7 * Math.abs(Math.sin(t * 1.3 + m.f)) : 0.95) * f);
      else if (m.p === 4) {
        if (!linea) {
          g.beginPath();
          linea = true;
        }
        g.moveTo(x, m.y);
        g.lineTo(x - m.t * (0.08 + rafaga * 0.3), m.y + m.t);
      } else if (m.p === 5) {
        // Gotas que abren círculos en el canal
        const c = capaDe(M.agua.capa);
        const k = (t * m.t + m.f) % 1;
        const s = Math.floor(t * m.t + m.f);
        const lado = Math.abs(Math.sin(s * 37.7 + m.f * 11));
        const hondo = Math.abs(Math.sin(s * 17.3 + m.f * 5));
        const y = c.y0 + (300 + hondo * 260) * c.k;
        g.globalAlpha = (1 - k) * 0.6 * f;
        g.strokeStyle = "#bcd2ff";
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(lado * w, y, k * (14 + hondo * 34), k * (4 + hondo * 10), 0, 0, 7);
        g.stroke();
      } else if (m.p === 6) {
        const a = m.giro + t * 1.2;
        g.globalAlpha = 0.95 * f;
        g.setTransform(Math.cos(a) * q, Math.sin(a) * 0.6 * q, -Math.sin(a) * q, Math.cos(a) * 0.6 * q, x * q, m.y * q);
        g.drawImage(petalos[m.s], -m.t / 2, -m.t / 2, m.t, m.t);
        g.setTransform(q, 0, 0, q, 0, 0);
      } else mancha(luciernaga, x, m.y, m.t / 2, (0.25 + 0.75 * n) * Math.max(0, Math.sin(t * 1.1 + m.f)) * f);
    }
    if (linea) {
      g.globalAlpha = 0.34 * f;
      g.strokeStyle = "#c4d6ff";
      g.lineWidth = 1;
      g.stroke();
    }
    normal();
  };
  // ---------- El tiempo pasa ----------
  const objetivo = () => {
    const P = M.planos;
    const portada = 1 - guion.leyendo;
    // La portada es un plano general; cada capítulo tiene el suyo, y el final vuelve a abrir
    const [x, z, y] = guion.fin > 0.5 ? [0, 0.06, 0.12] : P[1 + (guion.plano % (P.length - 1))];
    const k = guion.fin > 0.5 ? 1 : 1 - portada * 0.8;
    const lado = [0, 0.8, -0.7, 0.45, -0.4][guion.punto % 5]; // cada punto pasa en otro sitio
    const estrecho = w < 700 ? 1 : 0.8;
    return [entre((x * k + lado * (0.4 + 0.6 * portada)) * estrecho, -1, 1), z * k + guion.s * 0.12, y * k];
  };
  const horaDe = () => {
    const base = M.deNoche ? guion.s * 0.5 : Math.min(0.5, M.arranque + guion.s * 0.7 + (guion.punto ? 0.1 : 0));
    const lectura = Math.max(base, 1);
    const fin = guion.fin > 0.5 ? 1 : 0;
    return Math.max(fin * 0.86, base + (lectura - base) * suaviza(entre(guion.leyendo * 1.25, 0, 1)));
  };
  const festejar = () => {
    salva = w > 700 ? 9 : 6;
    for (let i = 0; i < 6; i++) faroles.push({ x: orilla2(), y: azar(1.02, 1.4), t: azar(14, 32), f: azar(0, 6), v: azar(1.6, 2.6) });
  };
  const avanzar = (dt) => {
    t += dt;
    const sig = (a, b, v) => a + (b - a) * (1 - Math.exp(-dt * v));
    const [x, z, y] = objetivo();
    const v = abre < 1 ? 1.5 : vuelo < 1 ? 3.2 : 2.4;
    cam.x = sig(cam.x, x + Math.sin(t * 0.21) * 0.03, v);
    cam.z = sig(cam.z, z, v);
    cam.y = sig(cam.y, y + Math.sin(t * 0.17) * 0.03, v);
    mirada = [sig(mirada[0], raton[0], 3), sig(mirada[1], raton[1], 3)];
    ley = sig(ley, guion.leyendo * (1 - guion.fin), 2.6);
    n = sig(n, horaDe(), 1.9);
    abre = Math.min(1, abre + dt / 1.9);
    vuelo += dt / 1.3;
    if (guion.plano !== planoAntes) {
      planoAntes = guion.plano;
      rafaga = 1;
      if (vuelo >= 1) vuelo = 0;
    }
    if (guion.punto !== puntoAntes) {
      puntoAntes = guion.punto;
      rafaga = 1;
    }
    rafaga *= Math.exp(-dt * 1.7);
    viento = Math.sin(t * 0.33) + Math.sin(t * 0.83) * 0.4 + rafaga * 4;
    if (guion.fin > 0.5 && !finAntes) {
      finAntes = true;
      festejar();
    }

    for (const m of motas) {
      m.x += (m.vx + viento * (6 + m.t * 2.2) * (m.p === 4 ? 0.3 : m.p === 7 ? 0.2 : 1)) * dt;
      m.y += m.vy * dt * (1 + rafaga * 0.5);
      const b = 60;
      if (m.y > h + 60) m.y = -50;
      else if (m.y < -60) m.y = h + 50;
      if (m.x > w + b) m.x = -b;
      else if (m.x < -b) m.x = w + b;
    }
    for (let i = faroles.length - 1; i >= 0; i--) {
      const p = faroles[i];
      p.y -= dt * 0.0075 * (p.t / 26) * (p.v ? p.v * 4 : 1);
      if (p.y < -0.15) {
        if (!p.v) Object.assign(p, { y: 1.1, x: orilla2() });
        else faroles.splice(i, 1);
      }
    }
    if (salva > 0 && (entreSalva -= dt) < 0) {
      salva--;
      entreSalva = azar(0.12, 0.42);
      cohete();
    }
    for (const c of cohetes) {
      c.k += dt / 0.95;
      const e = 1 - (1 - Math.min(1, c.k)) ** 2;
      c.y = h * 0.7 + (c.a - h * 0.7) * e;
      c.x = c.x0 + Math.sin(c.k * 5) * 5;
      if (c.k >= 1) estallar(c);
    }
    cohetes = cohetes.filter((c) => c.k < 1);
    const roce = Math.exp(-dt * 2);
    for (const p of fuegos) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= roce;
      p.vy = p.vy * roce + p.cae * dt;
      p.vida -= dt / p.dura;
      p.h.push([p.x, p.y]);
      if (p.h.length > 12) p.h.shift();
    }
    fuegos = fuegos.filter((p) => p.vida > 0);
    for (const d of destellos) d.vida -= dt * 1.7;
    destellos = destellos.filter((d) => d.vida > 0);
  };

  const tenirTodo = (cuantas) => {
    for (const l of tenibles) {
      if (!l.pendiente(n)) continue;
      l.tenir(n);
      if (--cuantas < 1) return;
    }
  };

  return {
    medir() {
      medir();
      if (w && h) pintar();
    },
    mover: (x, y) => (raton = [x, y]),
    /** Un paso de tiempo y su dibujo. */
    paso(dt) {
      if (!w || !h) return;
      avanzar(dt);
      tenirTodo(t < 1.5 ? 20 : 2);
      pintar();
    },
    /** Imagen fija y completa, para quien no quiere movimiento. */
    foto() {
      if (!w || !h) return;
      [cam.x, cam.z, cam.y] = objetivo();
      ley = guion.leyendo * (1 - guion.fin);
      n = horaDe();
      planoAntes = guion.plano;
      tenirTodo(99);
      pintar();
    },
    /** Equipo lento: menos resolución y menos piezas. */
    aligerar() {
      if (calidad < 1) return false;
      calidad = 0.8;
      medir();
      pintar(); // al cambiar de medida, el lienzo se queda en negro
      return true;
    },
    listo: () => tenibles.every((l) => l.listo()),
  };
}
