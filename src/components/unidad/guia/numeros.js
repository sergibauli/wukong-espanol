// v38 · Del número a sus palabras, por piezas: 32 → treinta · y · dos; 28 → veinti|ocho (soldadas); 145 → ciento · cuarenta · y · cinco.
//   k: c centena · d decena · y · u unidad      pega: la pieza se suelda con la siguiente
const U = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince"];
const D = ["", "", "veinte", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const TILDE = { dos: "dós", tres: "trés", seis: "séis" };

export function partes(n) {
  if (n === 100) return [{ t: "cien", k: "c" }];
  if (n > 100) return [{ t: "ciento", k: "c" }, ...(n % 100 ? partes(n % 100) : [])];
  if (n < 16) return [{ t: U[n], k: "u" }];
  const d = Math.floor(n / 10);
  const u = n % 10;
  const suelta = U[u];
  if (n < 20) return [{ t: "dieci", k: "d", pega: true }, { t: TILDE[suelta] || suelta, k: "u" }];
  if (!u) return [{ t: D[d], k: "d" }];
  if (d === 2) return [{ t: "veinti", k: "d", pega: true }, { t: TILDE[suelta] || suelta, k: "u" }];
  return [{ t: D[d], k: "d" }, { t: "y", k: "y" }, { t: suelta, k: "u" }];
}
export const enPalabras = (n) => partes(n).reduce((s, p, i, t) => s + p.t + (p.pega || i === t.length - 1 ? "" : " "), "");
/** «veintidós», solo si lo escrito es de verdad ese número: así el color no se pone nunca sobre otra cosa. */
export const piezasDe = (cifra, palabra) => (Number(cifra) <= 199 && enPalabras(Number(cifra)) === palabra ? partes(Number(cifra)) : null);
