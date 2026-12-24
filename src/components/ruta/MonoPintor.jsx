/*
  Pintor del Rey Mono de la Ruta: prepara en <canvas> (una vez por pose, en caché) lo que luego solo se mueve con transform.
  - Las seis imágenes de public/mono tienen encuadres distintos: aquí se llevan todas a la misma altura y a los mismos pies.
  - Limpia el recorte: quita motas sueltas, sustituye el color del borde por el de dentro, difumina lo que venía cortado por el marco
    (cola, cintas) y borra la marca de agua.
  - Separa la cabeza del cuerpo (para que mire) y pinta los párpados (para que parpadee).
  - Pinta la nube 筋斗云 por capas: bolas de vapor con luz, canto de oro y volutas.
*/
export const LIENZO = { ancho: 340, alto: 350, pieX: 170, pieY: 338, figura: 300 };
const ORIGEN = { ancho: 236, alto: 420 };

// Medidas sobre la imagen original: alto de la figura, centro de los pies, barbilla, elipses de la cabeza y ojos [x, y, rx, ry]
const POSES = {
  saluda: { arriba: 31, pies: 407, cx: 116, barbilla: 238, cabeza: [[126, 134, 112, 106], [27, 184, 26, 44], [222, 182, 26, 44]], ojos: [[82, 177, 19, 22], [154, 175, 21, 23]], bordes: [16, 18], borrar: [158, 391] },
  guino: { arriba: 40, pies: 384, cx: 116, barbilla: 233, cabeza: [[122, 135, 106, 100], [32, 180, 24, 40], [212, 178, 23, 42]], ojos: [[85, 184, 17, 20]], bordes: [12, 14] },
  poder: { arriba: 63, pies: 347, cx: 118, barbilla: 218, cabeza: [[118, 138, 80, 80], [50, 178, 21, 34], [189, 170, 22, 36]], ojos: [[92, 178, 15, 17], [141, 172, 16, 17]] },
  feliz: { arriba: 68, pies: 337, cx: 117, barbilla: 203, cabeza: [[132, 133, 80, 74], [64, 162, 18, 32], [193, 174, 19, 32]], ojos: [[95, 151, 14, 17], [142, 159, 15, 18]] },
  serio: { arriba: 57, pies: 356, cx: 117, barbilla: 229, cabeza: [[125, 142, 94, 90], [46, 176, 20, 38], [202, 186, 20, 36]], ojos: [[86, 176, 16, 19], [142, 184, 17, 19]], bordes: [10, 12] },
  trofeo: { arriba: 67, pies: 333, cx: 117.5, barbilla: 208, cabeza: [[130, 137, 80, 74], [61, 168, 18, 34], [192, 178, 19, 32]], ojos: [[94, 160, 15, 18], [141, 165, 16, 18]] },
};

const lienzo = (ancho, alto) => {
  const c = document.createElement("canvas");
  c.width = ancho;
  c.height = alto;
  return c;
};
const suave = (a, b, x) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

// Borde limpio: fuera las motas y los flecos claros del recorte
function limpiar(datos, m) {
  const { ancho: W, alto: H } = ORIGEN;
  const p = datos.data;
  // 1 · Solo la figura: las motas sueltas (componentes pequeños) desaparecen
  const grupo = new Int32Array(W * H);
  const tamanos = [0];
  const pila = [];
  for (let i = 0; i < W * H; i++) {
    if (grupo[i] || p[i * 4 + 3] < 60) continue;
    const id = tamanos.length;
    let n = 0;
    pila.push(i);
    grupo[i] = id;
    while (pila.length) {
      const j = pila.pop();
      n++;
      const x = j % W;
      for (const k of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) {
        if (k < 0 || k >= W * H || grupo[k] || p[k * 4 + 3] < 60) continue;
        grupo[k] = id;
        pila.push(k);
      }
    }
    tamanos.push(n);
  }
  const [izq = 0, der = 0] = m.bordes || [];
  const copia = new Uint8ClampedArray(p);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let a = copia[i * 4 + 3];
      if (!a) continue;
      if (!grupo[i] || tamanos[grupo[i]] < 700) a = 0;
      if (m.borrar && x > m.borrar[0] && y > m.borrar[1]) a = 0; // marca de agua junto al pie
      if (a && a < 250) {
        // 2 · Color del borde = media de los vecinos opacos (sin halo del fondo original)
        let r = 0, g = 0, b = 0, n = 0;
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++) {
            const X = x + dx, Y = y + dy;
            if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
            const j = (Y * W + X) * 4;
            if (copia[j + 3] < 250) continue;
            r += copia[j]; g += copia[j + 1]; b += copia[j + 2]; n++;
          }
        if (n) {
          p[i * 4] = r / n;
          p[i * 4 + 1] = g / n;
          p[i * 4 + 2] = b / n;
        }
      }
      a = 255 * suave(70, 235, a);
      // 3 · Lo que el marco cortaba (cola, cintas, bastón) se desvanece
      if (izq) a *= suave(0, izq, x);
      if (der) a *= suave(0, der, W - 1 - x);
      p[i * 4 + 3] = a;
    }
  }
}

function preparar(img, m) {
  const { ancho: W, alto: H } = ORIGEN;
  const base = lienzo(W, H);
  const c = base.getContext("2d", { willReadFrequently: true });
  c.drawImage(img, 0, 0, W, H);
  const datos = c.getImageData(0, 0, W, H);
  limpiar(datos, m);
  const cabeza = new ImageData(new Uint8ClampedArray(datos.data), W, H);
  const cuerpo = new ImageData(new Uint8ClampedArray(datos.data), W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4 + 3;
      if (!datos.data[i]) continue;
      let d = 9;
      for (const [ex, ey, rx, ry] of m.cabeza) d = Math.min(d, Math.hypot((x - ex) / rx, (y - ey) / ry));
      const enCabeza = y < m.barbilla - 34 ? suave(1.16, 1.08, d) : suave(1.04, 0.97, d) * suave(m.barbilla + 7, m.barbilla - 1, y);
      cabeza.data[i] *= enCabeza;
      // Bajo la barbilla se solapan un poco: al girar la cabeza no se abre ninguna rendija
      cuerpo.data[i] *= y < m.barbilla - 34 ? 1 - enCabeza : suave(0.84, 0.9, d);
    }
  }
  const s = LIENZO.figura / (m.pies - m.arriba);
  const colocar = (trozo, conSombra) => {
    const suelto = lienzo(W, H);
    suelto.getContext("2d").putImageData(trozo, 0, 0);
    const salida = lienzo(LIENZO.ancho, LIENZO.alto);
    const o = salida.getContext("2d");
    o.imageSmoothingQuality = "high";
    // Contorno oscuro muy fino: lo separa del paisaje, sea nieve o noche
    if (conSombra) {
      o.shadowColor = "rgba(48,14,4,.62)";
      o.shadowBlur = 5;
    }
    o.setTransform(s, 0, 0, s, LIENZO.pieX - m.cx * s, LIENZO.pieY - m.pies * s);
    o.drawImage(suelto, 0, 0);
    o.shadowColor = "transparent";
    o.setTransform(1, 0, 0, 1, 0, 0);
    // Luz de la nube por abajo y del cielo por arriba: queda metido en la escena
    o.globalCompositeOperation = "source-atop";
    let luz = o.createLinearGradient(0, LIENZO.pieY, 0, LIENZO.pieY - 130);
    luz.addColorStop(0, "rgba(255,214,130,.38)");
    luz.addColorStop(1, "rgba(255,206,104,0)");
    o.fillStyle = luz;
    o.fillRect(0, 0, LIENZO.ancho, LIENZO.alto);
    luz = o.createLinearGradient(60, 30, 180, 190);
    luz.addColorStop(0, "rgba(255,250,226,.2)");
    luz.addColorStop(1, "rgba(255,250,226,0)");
    o.fillStyle = luz;
    o.fillRect(0, 0, LIENZO.ancho, LIENZO.alto);
    return salida;
  };
  // Párpados: piel del propio personaje y una pestaña curva
  const parpados = lienzo(LIENZO.ancho, LIENZO.alto);
  const o = parpados.getContext("2d");
  o.setTransform(s, 0, 0, s, LIENZO.pieX - m.cx * s, LIENZO.pieY - m.pies * s);
  for (const [x, y, rx, ry] of m.ojos) {
    const piel = o.createLinearGradient(0, y - ry, 0, y + ry);
    piel.addColorStop(0, "#dfa47c");
    piel.addColorStop(0.45, "#f6cfae");
    piel.addColorStop(1, "#fbdcc0");
    o.fillStyle = piel;
    o.beginPath();
    o.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    o.fill();
    o.strokeStyle = "#3a1a0e";
    o.lineCap = "round";
    o.lineWidth = rx * 0.2;
    o.beginPath();
    o.ellipse(x, y + ry * 0.02, rx * 0.86, ry * 0.42, 0, Math.PI * 0.06, Math.PI * 0.94);
    o.stroke();
  }
  return {
    cuerpo: colocar(cuerpo, true),
    cabeza: colocar(cabeza, true),
    parpados,
    cuello: `${(((LIENZO.pieX + (m.cabeza[0][0] - m.cx) * s) / LIENZO.ancho) * 100).toFixed(1)}% ${(((LIENZO.pieY - (m.pies - m.barbilla) * s) / LIENZO.alto) * 100).toFixed(1)}%`,
  };
}

const figuras = new Map();
/** Pose lista para pintar: { cuerpo, cabeza, parpados, cuello } (promesa, en caché) */
export function cargarFigura(pose) {
  const clave = POSES[pose] ? pose : "saluda";
  if (!figuras.has(clave)) {
    const promesa = new Promise((bien, mal) => {
      const img = new Image();
      img.onload = () => {
        try {
          bien(preparar(img, POSES[clave]));
        } catch (error) {
          mal(error);
        }
      };
      img.onerror = mal;
      img.src = `./mono/${clave}.webp`;
    });
    promesa.catch(() => figuras.delete(clave));
    figuras.set(clave, promesa);
  }
  return figuras.get(clave);
}

// ---------------------------------------------------------------- Nube 筋斗云
export const NUBE = { ancho: 420, alto: 200 };
// [x, y, radio]: la cabeza de la nube a la izquierda (hacia donde mira) y la cola que se afila a la derecha
const ATRAS = [[92, 100, 28], [306, 98, 30], [262, 82, 36], [132, 74, 40], [218, 62, 45], [172, 58, 42]];
const DELANTE = [[318, 124, 24], [44, 136, 20], [276, 122, 36], [80, 124, 33], [232, 134, 42], [122, 138, 40], [178, 140, 47]];

function voluta(c, x, y, r, sentido = 1) {
  // Rizo de nube auspiciosa: espiral de línea, con sombra y brillo
  const trazar = () => {
    c.beginPath();
    for (let i = 0; i <= 34; i++) {
      const k = i / 34;
      const a = Math.PI * (0.95 + k * 2.55) * sentido + (sentido < 0 ? Math.PI : 0);
      const rr = r * (1 - k * 0.8);
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.92 * sentido;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.stroke();
  };
  c.lineCap = "round";
  c.strokeStyle = "rgba(164,92,22,.8)";
  c.lineWidth = 3.2;
  trazar();
  c.translate(-0.8, -1);
  c.strokeStyle = "#e9ae3c";
  c.lineWidth = 2;
  trazar();
  c.translate(0.8, 1);
}

// Cola que se afila hacia atrás (la nube corre hacia la izquierda)
function cola(c) {
  c.moveTo(262, 96);
  c.bezierCurveTo(322, 74, 356, 118, 408, 94);
  c.bezierCurveTo(398, 118, 372, 128, 348, 129);
  c.bezierCurveTo(372, 134, 388, 131, 398, 126);
  c.bezierCurveTo(384, 146, 340, 160, 262, 158);
  c.closePath();
}

function vapor(c, lista, fondo, conCola) {
  const silueta = (extra) => {
    c.beginPath();
    for (const [x, y, r] of lista) {
      c.moveTo(x + r + extra, y);
      c.arc(x, y, r + extra, 0, Math.PI * 2);
    }
    if (conCola) cola(c);
  };
  // Canto de oro: la misma silueta, algo mayor, por debajo
  const oro = c.createLinearGradient(0, 20, 0, 190);
  oro.addColorStop(0, "#f4c65a");
  oro.addColorStop(0.55, "#c98324");
  oro.addColorStop(1, "#7d430f");
  c.lineJoin = "round";
  for (const [grosor, tinta] of [[6, oro], [2.6, "#ffe9a6"]]) {
    c.strokeStyle = tinta;
    c.lineWidth = grosor;
    silueta(0);
    c.stroke();
  }
  const masa = c.createLinearGradient(0, 40, 0, 186);
  masa.addColorStop(0, "#fff6da");
  masa.addColorStop(0.5, fondo ? "#f6d48a" : "#fbdc97");
  masa.addColorStop(1, "#d8954a");
  c.fillStyle = masa;
  silueta(0);
  c.fill();
  c.save();
  silueta(0);
  c.clip();
  for (const [x, y, r] of lista) {
    // Hueco en sombra alrededor de cada bola: la separa de la de detrás
    const hueco = c.createRadialGradient(x, y, r * 0.86, x, y, r * 1.3);
    hueco.addColorStop(0, "rgba(176,92,34,.62)");
    hueco.addColorStop(0.45, "rgba(196,116,46,.22)");
    hueco.addColorStop(1, "rgba(196,116,46,0)");
    c.fillStyle = hueco;
    c.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
    // La bola: cresta blanca arriba, que se funde en la masa por abajo
    const bola = c.createLinearGradient(x - r * 0.3, y - r, x + r * 0.25, y + r);
    bola.addColorStop(0, fondo ? "#fff8e2" : "#ffffff");
    bola.addColorStop(0.3, fondo ? "#ffeebf" : "#fff7de");
    bola.addColorStop(0.62, fondo ? "#f5cf80" : "#fbdf9f");
    bola.addColorStop(1, fondo ? "#dca052" : "#e9b260");
    c.fillStyle = bola;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  if (conCola) {
    // Hebras de luz a lo largo de la cola
    c.lineCap = "round";
    for (const [grosor, tinta, dy] of [[4, "rgba(255,255,255,.8)", 0], [2, "rgba(178,98,34,.45)", 9]]) {
      c.strokeStyle = tinta;
      c.lineWidth = grosor;
      c.beginPath();
      c.moveTo(300, 101 + dy);
      c.bezierCurveTo(330, 95 + dy, 356, 116 + dy, 396, 103 + dy * 0.8);
      c.stroke();
    }
  }
  const vientre = c.createLinearGradient(0, 112, 0, 184);
  vientre.addColorStop(0, "rgba(150,62,34,0)");
  vientre.addColorStop(1, "rgba(140,54,34,.5)");
  c.fillStyle = vientre;
  c.fillRect(0, 0, NUBE.ancho, NUBE.alto);
  c.restore();
}

let nube = null;
/** Capas de la nube: { atras, delante, jiron } (lienzos en caché) */
export function pintarNube() {
  if (nube) return nube;
  const atras = lienzo(NUBE.ancho, NUBE.alto);
  vapor(atras.getContext("2d"), ATRAS, true, false);
  const delante = lienzo(NUBE.ancho, NUBE.alto);
  const d = delante.getContext("2d");
  vapor(d, DELANTE, false, true);
  voluta(d, 172, 144, 27);
  voluta(d, 238, 137, 21, -1);
  voluta(d, 112, 138, 18);
  voluta(d, 288, 124, 14, -1);
  const jiron = lienzo(96, 60);
  const j = jiron.getContext("2d");
  j.scale(0.62, 0.62);
  vapor(j, [[122, 56, 10], [102, 52, 17], [32, 54, 17], [68, 46, 30]], false, false);
  voluta(j, 66, 46, 16);
  nube = { atras, delante, jiron };
  return nube;
}

// ---------------------------------------------------------------- Ola de tinta que se vuelve color (celebración)
let ola = null;
/** Anillo de pincel seco 圆相: { tinta, color }, el mismo trazo en negro y con los colores del mapa */
export function pintarOla() {
  if (ola) return ola;
  const L = 640;
  const tinta = lienzo(L, L);
  const c = tinta.getContext("2d");
  c.translate(L / 2, L / 2);
  c.lineCap = "butt";
  c.lineJoin = "round";
  // Hebras del pincel: cada una con su radio, su temblor y sus calvas secas (más cuanto más afuera)
  const PASOS = 300;
  const GIRO = (Math.PI * 2) / PASOS;
  for (let h = 0; h < 130; h++) {
    const k = h / 129;
    const fase = Math.abs(Math.sin(h * 12.9898) * 43758.5453) % 1;
    const radio = 190 + k * 112 + (fase - 0.5) * 3;
    const carga = 0.94 - 0.86 * k ** 1.3; // cuánta tinta lleva la hebra
    c.lineWidth = 0.9 + 2.6 * (1 - k) * (0.4 + fase);
    let alfaAnterior = -1;
    c.beginPath();
    for (let i = 0; i <= PASOS; i++) {
      const a = i * GIRO;
      const veta = Math.sin(a * 2 + fase * 6.3) * 0.34 + Math.sin(a * 5 + fase * 17) * 0.3 + Math.sin(a * 9 - h * 0.13) * 0.22;
      const alfa = Math.round(Math.max(0, Math.min(1, (veta * 0.5 + carga) * 1.25)) * 8) / 8;
      const r = radio + Math.sin(a + 0.6) * 9 + Math.sin(a * 3 + 1.4) * 4 + Math.sin(a * 7 + h * 0.05) * 1.6;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (alfa !== alfaAnterior) {
        if (i) {
          c.lineTo(x, y);
          c.stroke();
        }
        c.beginPath();
        c.strokeStyle = `rgba(20,16,24,${(alfa * (0.9 - k * 0.25)).toFixed(3)})`;
        c.moveTo(x, y);
        alfaAnterior = alfa;
      } else c.lineTo(x, y);
    }
    c.stroke();
  }
  // Aguada hacia dentro y gotas sueltas hacia fuera
  const aguada = c.createRadialGradient(0, 0, 60, 0, 0, 215);
  aguada.addColorStop(0, "rgba(20,16,24,0)");
  aguada.addColorStop(1, "rgba(20,16,24,.5)");
  c.fillStyle = aguada;
  c.beginPath();
  c.arc(0, 0, 212, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "rgba(20,16,24,.85)";
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996;
    const r = 286 + ((i * 37) % 30);
    c.beginPath();
    c.arc(Math.cos(a) * r, Math.sin(a) * r, 0.8 + ((i * 7) % 5) * 0.8, 0, Math.PI * 2);
    c.fill();
  }
  const color = lienzo(L, L);
  const d = color.getContext("2d");
  d.drawImage(tinta, 0, 0);
  d.globalCompositeOperation = "source-in";
  d.translate(L / 2, L / 2);
  const TONOS = ["#f2b632", "#e2483a", "#f08a4b", "#2fae78", "#2b9fc4", "#f2b632"];
  let rueda = null;
  if (d.createConicGradient) {
    rueda = d.createConicGradient(-0.6, 0, 0);
    TONOS.forEach((tono, i) => rueda.addColorStop(i / (TONOS.length - 1), tono));
  }
  d.fillStyle = rueda || TONOS[0];
  d.fillRect(-L / 2, -L / 2, L, L);
  ola = { tinta, color };
  return ola;
}
