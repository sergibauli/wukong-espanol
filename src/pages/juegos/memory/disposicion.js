// v37 · Memory: cuántas columnas y qué forma de carta aprovechan mejor el hueco (sin three: lo usan la mesa 3D y la plana).
const FORMAS = [0.74, 1, 1.3]; // ancho / alto de la carta; tres fijas para no rehacer el reverso a cada cambio de tamaño
export const HX = 0.13, HZ = 0.16; // hueco entre cartas (el lado corto de la carta mide 1)

export function disponer(n, w, h) {
  const mr = w < 620 || h < 360 ? 0.62 : 1; // moldura de la bandeja, más fina en el teléfono
  let mejor = null;
  for (let cols = 2; cols <= n / 2; cols++) {
    // hay unidades con 11, 13 o 17 parejas: mejor un hueco al final que una bandeja de dos filas larguísimas
    const filas = Math.ceil(n / cols), huecos = cols * filas - n;
    if (cols * filas > 36 || huecos > cols / 2) continue;
    for (const k of FORMAS) {
      const cw = k < 1 ? 1 : k, ch = k < 1 ? 1 / k : 1;
      const bw = cols * (cw + HX) + 0.1, bd = filas * (ch + HZ) + 0.1;
      const e = Math.min(w / (bw + 0.8 * mr), h / ((bd + 0.8 * mr) * 0.76 + 1.9));
      const nota = e * Math.sqrt(cw * ch) * (k < 1 ? 1.06 : 1) * (huecos ? 0.9 : 1);
      if (!mejor || nota > mejor.nota) mejor = { nota, cols, filas, k, cw, ch, bw, bd, mr, e };
    }
  }
  return mejor;
}

/** Los cuadros que esconde la bandeja: uno por nivel de la partida, empezando por el mundo de la unidad.
    `piezas`: lo que se levanta al despertar ([recorte, x, z, alto, vuelo]; ver teatro.js), de atrás adelante. */
export const CUADROS = [
  { id: "bambu", es: "El puente del bambú", zh: "竹林小桥", luz: "#eaffc8",
    piezas: [["bambu", -0.4, -0.38, 0.62], ["arbol-A1", 0.36, -0.36, 0.5], ["templo-bambu", 0, -0.12, 0.58], ["bambu", 0.43, -0.02, 0.46], ["arbol-A1", -0.33, 0.06, 0.36], ["loto", 0.24, 0.33, 0.15], ["loto", -0.14, 0.4, 0.12], ["nube", -0.2, -0.42, 0.1, 0.52]] },
  { id: "faroles", es: "La noche de los faroles", zh: "花灯之夜", luz: "#ffb868",
    piezas: [["pagoda", -0.36, -0.36, 0.52], ["arbol-A2", 0.36, -0.36, 0.5], ["templo-labios", 0, -0.12, 0.58], ["arbol-A2", -0.36, 0.08, 0.34], ["junco", 0.28, 0.26, 0.26], ["loto", -0.08, 0.4, 0.12], ["loto", -0.32, 0.38, 0.1], ["nube", 0.2, -0.42, 0.1, 0.54]] },
  { id: "barca", es: "La barca al amanecer", zh: "晨江渔舟", luz: "#ffd9b8",
    piezas: [["arbol-B1", -0.37, -0.36, 0.5], ["pagoda", 0.36, -0.36, 0.5], ["templo-campana", -0.08, -0.16, 0.52], ["arbol-B1", 0.4, 0, 0.34], ["junco", 0.12, 0.24, 0.38], ["loto", -0.28, 0.34, 0.14], ["nube", 0.18, -0.42, 0.1, 0.52]] },
  { id: "palacio", es: "El palacio de la luna", zh: "月下宫殿", luz: "#ffc070",
    piezas: [["pagoda", -0.38, -0.36, 0.5], ["pagoda", 0.38, -0.36, 0.5], ["templo-trueno", 0, -0.16, 0.66], ["arbol-B2", -0.38, 0.06, 0.36], ["arbol-B2", 0.38, 0.06, 0.36], ["loto", -0.14, 0.4, 0.13], ["loto", 0.16, 0.38, 0.13], ["nube", 0.05, -0.45, 0.1, 0.6]] },
  { id: "eco", es: "El valle del eco", zh: "回声谷", luz: "#ffe0b0",
    piezas: [["pagoda", 0.34, -0.34, 0.56], ["arbol-B1", -0.36, -0.34, 0.5], ["pabellon-B2", -0.02, -0.1, 0.52], ["bambu", -0.42, 0.04, 0.42], ["arbol-B1", 0.36, 0.1, 0.34], ["loto", 0.08, 0.4, 0.13], ["nube", -0.1, -0.42, 0.11, 0.52], ["nube", 0.3, -0.1, 0.08, 0.44]] },
  { id: "nubes", es: "El mar de nubes", zh: "云海日出", luz: "#ffe3a0",
    piezas: [["arbol-B2", 0.37, -0.36, 0.5], ["pagoda", -0.36, -0.34, 0.56], ["templo-montana", 0.02, -0.12, 0.56], ["arbol-A2", -0.38, 0.08, 0.34], ["nube", 0.22, 0.28, 0.12, 0.05], ["nube", -0.18, 0.36, 0.11, 0.03], ["nube", 0.1, -0.42, 0.12, 0.56], ["nube", -0.34, -0.1, 0.09, 0.46]] },
];
const PRIMERO = { A1: 0, A2: 1, B1: 2, B2: 3 };
export const cuadroDe = (nivelUnidad, nivel) => CUADROS[((PRIMERO[nivelUnidad] ?? 0) + nivel - 1) % CUADROS.length];
export const imagenCuadro = (cuadro, vertical) => `./juegos/memory/${cuadro.id}${vertical ? "-v" : ""}.webp`;

/** El mundo que rodea la bandeja en cada cuadro. noche/alba: colores del cielo; clima: lo que flota en el aire;
    piezas: [recorte, x (anchos), z hacia atrás, alto, altura en el aire si es una isla]. La primera, el templo; las del centro antes (en el teléfono son las que se ven). */
export const MUNDOS = {
  bambu: { noche: ["#12407a", "#0b2a55"], alba: ["255,214,110", "120,190,90"], clima: "luciernagas",
    piezas: [["templo-bambu", 0, 0.62, 1.12], ["isla-bambu", -0.36, 0.42, 0.78, 0.12], ["arbol-A1", 0.35, 0.34, 0.74], ["isla-campana", 0.6, 0.75, 0.72, 0.3], ["bambu", -0.6, 0.2, 0.98], ["isla-montana", -0.78, 0.7, 0.62, 0.42], ["junco", 0.8, -0.25, 0.62], ["bambu", 0.7, 0.15, 0.86]] },
  faroles: { noche: ["#3b1a78", "#22104f"], alba: ["255,170,70", "240,90,60"], clima: "brasas",
    piezas: [["templo-labios", 0, 0.62, 1.16], ["isla-linterna", 0.36, 0.42, 0.74, 0.14], ["arbol-A2", -0.35, 0.34, 0.76], ["isla-linterna", -0.6, 0.75, 0.62, 0.36], ["pagoda", 0.62, 0.5, 0.9], ["arbol-A2", 0.8, 0.05, 0.74], ["junco", -0.8, -0.25, 0.62], ["pagoda", -0.74, 0.55, 0.8]] },
  barca: { noche: ["#1c3f86", "#142a60"], alba: ["255,196,170", "250,130,130"], clima: "petalos",
    piezas: [["templo-campana", 0, 0.62, 1.14], ["arbol-A1", -0.35, 0.34, 0.8], ["isla-montana", 0.37, 0.45, 0.74, 0.14], ["junco", 0.62, -0.1, 0.72], ["isla-vocales", -0.62, 0.72, 0.68, 0.32], ["arbol-A1", 0.76, 0.3, 0.8], ["isla-bambu", -0.82, 0.3, 0.6, 0.1], ["junco", -0.78, -0.3, 0.5]] },
  palacio: { noche: ["#43206e", "#241048"], alba: ["255,160,90", "200,70,110"], clima: "nieve",
    piezas: [["templo-trueno", 0, 0.62, 1.1], ["pagoda", -0.36, 0.45, 0.94], ["pagoda", 0.36, 0.45, 0.94], ["isla-linterna", 0.64, 0.75, 0.7, 0.34], ["isla-campana", -0.64, 0.75, 0.7, 0.34], ["arbol-B2", 0.8, 0.05, 0.78], ["arbol-B2", -0.8, 0.05, 0.78], ["isla-montana", 0.92, 0.7, 0.6, 0.5]] },
  eco: { noche: ["#23437c", "#182b58"], alba: ["255,206,140", "210,140,90"], clima: "hojas",
    piezas: [["templo-linterna", 0, 0.62, 0.98], ["isla-vocales", 0.37, 0.4, 0.8, 0.12], ["isla-campana", -0.37, 0.42, 0.78, 0.16], ["isla-montana", 0.62, 0.8, 0.74, 0.44], ["isla-montana", -0.64, 0.8, 0.8, 0.4], ["arbol-B1", -0.8, 0.05, 0.76], ["isla-bambu", 0.8, 0.3, 0.7, 0.16], ["bambu", -0.95, 0.3, 0.8]] },
  nubes: { noche: ["#24489a", "#16306e"], alba: ["255,220,130", "250,160,90"], clima: "destellos",
    piezas: [["templo-montana", 0, 0.62, 1.12], ["isla-montana", -0.37, 0.42, 0.8, 0.16], ["isla-bambu", 0.37, 0.42, 0.78, 0.2], ["isla-vocales", 0.64, 0.75, 0.72, 0.42], ["isla-linterna", -0.64, 0.75, 0.7, 0.46], ["arbol-B2", 0.8, 0.1, 0.76], ["isla-campana", -0.84, 0.25, 0.66, 0.1], ["pagoda", 0.94, 0.5, 0.8]] },
};

/** Color de las fichas de cada mundo, por su templo. laca: borde de la carta; luz: el cielo junto al sol. Cada color contrasta con el cuadro que hay debajo. */
const BARAJAS = {
  "templo-bambu": { laca: [150, 8, 24], luz: [236, 60, 34] },
  "templo-labios": { laca: [58, 16, 128], luz: [150, 64, 214] },
  "templo-campana": { laca: [4, 74, 92], luz: [28, 158, 170] },
  "templo-trueno": { laca: [120, 8, 50], luz: [226, 62, 92] },
  "templo-linterna": { laca: [6, 78, 56], luz: [40, 164, 104] },
  "templo-montana": { laca: [18, 44, 140], luz: [70, 132, 232] },
};
export const baraja = (templo) => BARAJAS[templo] || BARAJAS["templo-bambu"];
