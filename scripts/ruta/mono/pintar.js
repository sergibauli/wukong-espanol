// Prepara las poses del Rey Mono de la Ruta (public/mono/ruta/<pose>.webp: cuerpo a la izquierda, cabeza a la derecha).
// Antes lo hacía el teléfono al abrir la Ruta y en cada gesto nuevo (medio segundo parado en un móvil modesto).
// Se ejecuta en el navegador: node scripts/ruta/mono/generar.cjs. Repetir solo si cambian public/mono/*.webp o POSES.
//   - Las imágenes de public/mono tienen encuadres distintos: aquí se llevan todas a la misma altura y a los mismos pies.
//   - Limpia el recorte: quita motas sueltas, sustituye el color del borde por el de dentro, difumina lo que venía cortado
//     por el marco (cola, cintas) y borra la marca de agua.
//   - Separa la cabeza del cuerpo (para que mire).
import { LIENZO, POSES, lienzo } from "/src/components/ruta/MonoPintor.jsx";

const ORIGEN = { ancho: 236, alto: 420 };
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
  const par = lienzo(LIENZO.ancho * 2, LIENZO.alto), p = par.getContext("2d");
  p.drawImage(colocar(cuerpo, true), 0, 0);
  p.drawImage(colocar(cabeza, true), LIENZO.ancho, 0);
  return par;
}

window.poses = Object.keys(POSES);
window.generar = async (pose) => {
  const img = new Image();
  img.src = `/mono/${pose}.webp`;
  await img.decode();
  return preparar(img, POSES[pose]).toDataURL("image/webp", 0.9);
};
