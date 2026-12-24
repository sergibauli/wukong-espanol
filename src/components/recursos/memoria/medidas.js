// v34 · Dónde cae cada cosa de la mesa, en píxeles. Lo comparten la escena 3D, los rótulos y el dibujo plano: así coinciden.
export const CAJAS = 6, INCLINA = (48 * Math.PI) / 180, FOV = 20;
export const ANCHA = 1000; // desde aquí los textos y las respuestas van a los lados de la ficha
export function medidas(w, h, reserva, fin = false) {
  const chica = w < 560, baja = h < 700, ancha = w >= ANCHA;
  const yMarco = chica ? 50 : 66, margen = chica ? 3 : 14, grueso = chica ? 17 : 34;
  const paso = Math.min(ancha ? 178 : 150, (w - (chica ? 12 : 90)) / CAJAS), col = chica ? 2 : 3, fil = baja ? 2 : 3;
  const yMuro = yMarco + (chica ? 36 : 58) + paso * (chica ? 0.9 : 0.72) * (fil / 3);
  const yRotulo = yMuro + (chica ? 8 : 10), yAlta = yRotulo + (chica ? 48 : 58), yBase = h - reserva - (chica ? 14 : 20);
  const regla = chica ? w - 34 : ancha && !fin ? w * 0.36 : Math.min(w * 0.86, 1080);
  // la perspectiva: cuánto se ensancha el suelo de una fila de la pantalla a otra
  const k = (y) => Math.sin(INCLINA) - Math.cos(INCLINA) * Math.tan((FOV * Math.PI) / 360) * (1 - (2 * y) / h);
  return { w, h, chica, ancha, yMarco, margen, grueso, paso, col, fil, yMuro, yRotulo, yAlta, yBase, regla, alta: ancha ? 390 : chica ? 330 : 365, xs: Array.from({ length: CAJAS }, (_, i) => w / 2 + (i - 2.5) * paso), medio: (y) => ((w / 2 - margen) * k(y)) / k(yMarco) };
}
/** Fin de la sesión: cuántas fichas caben con la palabra legible, en cuántas reglas y a qué altura va cada regla (0 = delante). */
export function repartoMano(m, n) {
  const minimo = m.chica ? 94 : 122, junta = m.chica ? 33 : 56, util = m.regla * 0.95 - (m.chica ? 14 : 30), hueco = m.yBase - m.yAlta;
  const tope = Math.max(3, Math.min(7, Math.floor(util / (minimo * 1.05)))), filas = n > tope && hueco > 2 * (minimo * 1.22 + junta) ? 2 : 1;
  const muestra = Math.min(n, tope * filas), enFila = Math.max(1, Math.ceil(muestra / filas));
  const ancho = Math.max(minimo * 0.8, Math.min(util / (Math.max(3, enFila) * 1.05), (hueco / filas - junta) / 1.22, m.chica ? 118 : 176));
  const alto = ancho * 1.22 + junta, sobra = Math.max(0, hueco - alto * filas);
  return { filas, muestra, enFila, ancho, y: [m.yBase - sobra * 0.5, m.yBase - sobra * 0.5 - alto] };
}
