// v34 · El encuadre de la mesa, común al 3D y a su versión plana: así el relevo entre los dos no se nota.
export const VISION = 26, ALZA = 0.92, REPOSO = [0.92, 0.42, 0.62], INCLINA = [-0.3, -0.34]; // cámara; pincel en reposo
export const PAPEL = 2.0, CAJA = 1.36, GIRO_PAPEL = 0.035, TINTERO = [1.86, -0.12], LARGO = 0.34; // LARGO: cerdas

/** Apaisado se ven los cuatro tesoros; más estrecho: papel, pincel y tintero. */
export function encuadrar(W, H) {
  const asp = W / H, tg = Math.tan((13 * Math.PI) / 180);
  return { distancia: Math.max(1.98 / tg / 2 + 0.55, (asp > 1.9 ? 4.9 : 3.9) / 2 / tg / asp), corre: asp > 1.9 ? 0 : 0.4 };
}

/** Proyecta [x, y, z] a [píxel x, píxel y, píxeles por unidad a esa hondura], con la cámara en reposo de la escena. */
export function proyector(W, H) {
  const { distancia: d, corre } = encuadrar(W, H), ojo = [0.1, Math.sin(ALZA) * d, Math.cos(ALZA) * d + 0.06], a = [0.1 + corre, 0.05, 0.06];
  const uni = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, cruz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], por = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const f = uni(a.map((x, i) => x - ojo[i])), r = uni(cruz(f, [0, 1, 0])), u = cruz(r, f), k = H / 2 / Math.tan((VISION * Math.PI) / 360);
  return (p) => { const v = p.map((x, i) => x - ojo[i]), h = Math.max(0.2, por(v, f)); return [W / 2 + (por(v, r) / h) * k, H / 2 - (por(v, u) / h) * k, k / h]; };
}
