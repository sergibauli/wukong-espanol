// v34 · El encuadre de la mesa, común al 3D y a su versión plana: así el relevo entre los dos no se nota.
export const VISION = 26, ALZA = 1.0, GIRO_PAPEL = 0.03; // cámara: ángulo y altura
export const PAPEL = [3.0, 1.5], CAJA = [2.32, 1.1], CAJA_X = -0.15, SELLO = [1.2, 0.46, 0.32]; // pliego apaisado; renglones; sello rojo (x, z, lado)
export const TINTERO = [2.18, -0.1], POZO = [2.16, 0.14], CERRO = [-2.12, -0.2], JADE = [0, -0.67], TACO = [3.0, 0.2], PIEDRA = [-1.8, 0.5]; // los demás tesoros
export const REPOSO = [2.1, 0.4, 0.2], INCLINA = [-0.3, -0.34], LARGO = 0.34, PINCEL = 0.72; // el pincel espera sobre la tinta, sin tapar la frase; LARGO: cerdas

/** De la hoja (x, z) a la mesa. */
export const enMesa = (x, z) => [x * Math.cos(GIRO_PAPEL) + z * Math.sin(GIRO_PAPEL), -x * Math.sin(GIRO_PAPEL) + z * Math.cos(GIRO_PAPEL)];

/** Apaisado se ven los cuatro tesoros; más estrecho: papel, pincel y tintero. La hoja entra siempre entera. */
export function encuadrar(W, H) {
  const asp = W / H, tg = Math.tan((VISION * Math.PI) / 360), ancha = asp > 2.75;
  return { distancia: Math.max(1.5 / tg / 2 + 0.25, (ancha ? 4.8 : 4.05) / 2 / tg / asp + 0.2), corre: ancha ? 0 : 0.28 };
}

/** Proyecta [x, y, z] a [píxel x, píxel y, píxeles por unidad a esa hondura], con la cámara en reposo de la escena. */
export function proyector(W, H) {
  const { distancia: d, corre } = encuadrar(W, H), ojo = [0.1, Math.sin(ALZA) * d, Math.cos(ALZA) * d + 0.06], a = [0.1 + corre, 0.05, 0.06];
  const uni = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, cruz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], por = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const f = uni(a.map((x, i) => x - ojo[i])), r = uni(cruz(f, [0, 1, 0])), u = cruz(r, f), k = H / 2 / Math.tan((VISION * Math.PI) / 360);
  return (p) => { const v = p.map((x, i) => x - ojo[i]), h = Math.max(0.2, por(v, f)); return [W / 2 + (por(v, r) / h) * k, H / 2 - (por(v, u) / h) * k, k / h]; };
}
