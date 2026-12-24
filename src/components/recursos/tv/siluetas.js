// v34 · Siluetas de papel recortado del 走马灯: caballo, nube, caballo con el Rey Mono y dragón, en una tira que se repite.
import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping } from "three";
import { lienzo } from "../../tres/relieve.js";

// Miembro que adelgaza: círculos de radio variable a lo largo de una curva suave que pasa por los puntos [x, y, radio]
function miembro(x, pts) {
  const n = pts.length - 1, en = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)];
    const pasos = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.2);
    for (let k = 0; k <= pasos; k++) {
      const t = k / pasos;
      x.beginPath();
      x.arc(en(a[0], b[0], c[0], d[0], t), en(a[1], b[1], c[1], d[1], t), Math.max(0.6, b[2] + (c[2] - b[2]) * t), 0, 7);
      x.fill();
    }
  }
}
const poli = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };

function caballo(x) { // al galope hacia la derecha, en una caja de 256 × 200
  miembro(x, [[78, 92, 23], [112, 97, 21], [150, 92, 24]]); // tronco
  miembro(x, [[156, 86, 21], [180, 62, 14], [196, 44, 10]]); // cuello
  miembro(x, [[194, 42, 11], [212, 52, 9], [226, 63, 6.5]]); // cabeza
  poli(x, [[190, 34], [193, 17], [201, 33]]); poli(x, [[198, 34], [204, 19], [207, 37]]);
  miembro(x, [[160, 100, 14], [186, 112, 8], [212, 100, 5], [230, 110, 4], [240, 106, 5]]); // manos
  miembro(x, [[152, 104, 13], [172, 126, 8], [196, 132, 5], [208, 146, 4], [218, 144, 5]]);
  miembro(x, [[74, 96, 20], [54, 118, 11], [36, 126, 6], [20, 146, 4.5], [10, 144, 5]]); // patas
  miembro(x, [[82, 100, 18], [70, 128, 10], [48, 142, 6], [40, 164, 4.5], [30, 166, 5]]);
  miembro(x, [[60, 78, 8], [38, 68, 11], [18, 76, 7], [2, 72, 1]]); // cola
  miembro(x, [[56, 80, 6], [34, 84, 7], [14, 92, 1]]);
  for (let i = 0; i < 6; i++) { const a = 188 - i * 8, b = 32 + i * 8; miembro(x, [[a, b, 7], [a - 14, b - 5, 5], [a - 28, b + 3, 0.8]]); } // crin
}
function jinete(x) { // el Rey Mono, de pie en los estribos y con la vara
  miembro(x, [[112, 76, 13], [118, 50, 12], [124, 32, 9]]);
  miembro(x, [[124, 20, 13], [127, 19, 12]]);
  miembro(x, [[116, 80, 9], [138, 84, 7], [136, 108, 5], [146, 112, 5]]);
  miembro(x, [[122, 42, 6], [144, 40, 5], [156, 30, 5]]); miembro(x, [[116, 44, 6], [98, 50, 5], [88, 38, 5]]);
  miembro(x, [[48, 58, 3.4], [208, 6, 3.4]]);
  miembro(x, [[120, 8, 2.4], [104, -10, 2], [82, -12, 1]]); miembro(x, [[126, 7, 2.4], [116, -14, 2], [98, -22, 1]]); // plumas del casco
  miembro(x, [[112, 40, 5], [90, 58, 9], [66, 62, 6], [50, 72, 1]]); // capa
}
function nube(x) {
  miembro(x, [[14, 128, 3], [60, 134, 9], [130, 134, 12], [196, 132, 9], [244, 122, 3]]);
  const voluta = (cx, cy, r, s) => { const p = []; for (let i = 0; i <= 22; i++) { const a = -0.4 + i * 0.36, q = r * (1 - i / 26); p.push([cx + s * Math.cos(a) * q, cy - Math.sin(a) * q, 7.5 * (1 - i / 40)]); } miembro(x, p); };
  voluta(84, 100, 34, -1); voluta(148, 88, 44, 1); voluta(204, 112, 22, 1);
}
function dragon(x) { // cuerpo en ondas, cuernos, crin y garras
  miembro(x, [[4, 118, 2], [36, 96, 8], [70, 112, 14], [104, 134, 17], [140, 112, 18], [160, 74, 16], [190, 54, 14]]);
  miembro(x, [[190, 52, 16], [214, 52, 12], [238, 58, 7]]); miembro(x, [[206, 62, 8], [226, 74, 4]]);
  miembro(x, [[192, 42, 5], [178, 22, 4], [160, 16, 1.5]]); miembro(x, [[200, 40, 4], [194, 18, 3], [182, 6, 1]]);
  miembro(x, [[232, 52, 2], [250, 38, 2], [254, 20, 1]]);
  for (const [a, b, s] of [[88, 138, -1], [150, 112, 1]]) { miembro(x, [[a, b, 9], [a + s * 16, b + 22, 6], [a + s * 34, b + 20, 3]]); miembro(x, [[a + s * 16, b + 22, 5], [a + s * 28, b + 34, 2]]); }
  for (let i = 0; i < 12; i++) { const t = i / 11, a = 44 + t * 116, b = [86, 91, 98, 107, 114, 116, 112, 104, 94, 82, 68, 58][i]; poli(x, [[a - 7, b + 4], [a - 9, b - 13], [a + 7, b + 1]]); }
  miembro(x, [[180, 56, 8], [158, 46, 6], [138, 50, 1]]); miembro(x, [[176, 64, 8], [152, 60, 6], [132, 68, 1]]);
}

export function pintarSiluetas(ancho = 2048) {
  const c = lienzo(ancho, ancho / 8), x = c.getContext("2d"), e = ancho / 2048;
  x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#fff"; x.scale(e, e);
  [[caballo], [nube], [caballo, jinete], [dragon]].forEach((figuras, i) => {
    x.save(); x.translate(i * 512 + 110, 44); x.scale(1.18, 1.18);
    for (const f of figuras) f(x);
    x.restore();
  });
  const t = new CanvasTexture(c);
  t.wrapS = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}
