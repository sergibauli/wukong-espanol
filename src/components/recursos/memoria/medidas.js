// v34 · Dónde cae cada cosa de la mesa, en píxeles. Lo comparten la escena 3D, los rótulos y el dibujo plano: así coinciden.
export const CAJAS = 6, INCLINA = (48 * Math.PI) / 180, FOV = 20;
export function medidas(w, h, reserva) {
  const chica = w < 560, baja = h < 700;
  const yMarco = chica ? 50 : 66, margen = chica ? 3 : 14, grueso = chica ? 17 : 34;
  const paso = Math.min(150, (w - (chica ? 12 : 90)) / CAJAS), col = chica ? 2 : 3, fil = baja ? 2 : 3;
  const yMuro = yMarco + (chica ? 36 : 58) + paso * (chica ? 0.9 : 0.72) * (fil / 3);
  const yRotulo = yMuro + (chica ? 8 : 10), yAlta = yRotulo + (chica ? 48 : 58), yBase = h - reserva - (chica ? 14 : 20);
  // la perspectiva: cuánto se ensancha el suelo de una fila de la pantalla a otra
  const k = (y) => Math.sin(INCLINA) - Math.cos(INCLINA) * Math.tan((FOV * Math.PI) / 360) * (1 - (2 * y) / h);
  return { w, h, chica, yMarco, margen, grueso, paso, col, fil, yMuro, yRotulo, yAlta, yBase, xs: Array.from({ length: CAJAS }, (_, i) => w / 2 + (i - 2.5) * paso), medio: (y) => ((w / 2 - margen) * k(y)) / k(yMarco) };
}
