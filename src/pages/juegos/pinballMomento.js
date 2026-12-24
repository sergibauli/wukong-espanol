// Pinball del dragón · el momento del acierto: el dragón se alza, retrocede, golpea y sopla la palabra con su fuego.
// Todo (cuello, fuego, letras, banda, marcador y ronda siguiente) lee el mismo reloj: los ms que lleva el momento.
export const TIEMPOS = {
  corto: { alza: 170, golpe: 175, embiste: 90, fuego: 215, fuegoFin: 660, baja: 700, fin: 1040, letras: 235, reparto: 110, vuelo: 200, banda: 270, apaga: 300, velo: 1090, quita: 1190, ronda: 1220 },
  mayor: { alza: 340, golpe: 470, embiste: 110, fuego: 535, fuegoFin: 1130, baja: 1250, fin: 1620, letras: 560, reparto: 170, vuelo: 240, banda: 610, apaga: 640, velo: 1860, quita: 1960, ronda: 2050 },
};
export const suave = (t) => { const k = t < 0 ? 0 : t > 1 ? 1 : t; return k * k * (3 - 2 * k); };

/** Postura del dragón a los `t` ms: cada valor va de 0 a 1. */
export function gesto(t, mayor) {
  const T = TIEMPOS[mayor ? "mayor" : "corto"], cae = suave((T.fin - t) / (T.fin - T.baja)), da = suave((t - T.golpe) / T.embiste);
  return {
    sube: suave(t / T.alza) * cae,
    atras: suave(t / T.alza) * (1 - da),
    golpe: da * cae,
    boca: suave((t - T.golpe + 90) / 120) * suave((T.fuegoFin + 130 - t) / 130),
    onda: -0.12 + 1.14 * suave(t / (T.golpe * 1.25)),
    luz: suave((T.fin - t) / 380),
  };
}

const huecos = new WeakMap();
/** Sitio donde se posa cada letra, medido una vez por tamaño de la banda. */
function medir(el) {
  const clave = `${el.offsetWidth}x${el.offsetHeight}`, antes = huecos.get(el);
  if (antes?.clave === clave) return antes.lista;
  const piezas = [...el.querySelectorAll("strong i"), ...el.querySelectorAll("em")];
  for (const p of piezas) p.style.transform = "none";
  const r = el.getBoundingClientRect();
  const lista = piezas.map((p) => { const q = p.getBoundingClientRect(); return { p, zh: p.tagName === "EM", x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height / 2 }; });
  huecos.set(el, { clave, lista });
  return lista;
}

/** Pinta banda y letras a los `t` ms. `boca`: punto del que salen, en px de la escena. */
export function pintarAliento(el, t, { mayor, quieto, boca }) {
  const T = TIEMPOS[mayor ? "mayor" : "corto"];
  el.style.opacity = suave((T.quita - t) / (T.quita - T.velo));
  if (quieto) { el.style.setProperty("--abre", t >= T.letras ? 1 : 0); el.classList.toggle("es-vacia", t < T.letras); return; }
  el.style.setProperty("--abre", suave((t - T.banda) / 150).toFixed(3));
  const lista = medir(el), n = lista.length - 1, caja = el.getBoundingClientRect(), base = el.offsetParent.getBoundingClientRect();
  // En las frases largas las letras salen más espaciadas y crecen menos por el camino: así no se montan
  const larga = Math.min(1, Math.max(0, n - 8) / 10), reparto = T.reparto + 95 * larga;
  const bx = boca.x - (caja.left - base.left), by = boca.y - (caja.top - base.top);
  lista.forEach(({ p, zh, x, y }, i) => {
    if (zh) { // el chino prende en su sitio cuando la palabra ya se ha posado: así no se cruzan
      const k = suave((t - T.letras - reparto - T.vuelo + 50) / 130);
      p.style.opacity = k; p.style.transform = `scale(${(0.8 + 0.2 * k).toFixed(3)})`;
      return;
    }
    const k = Math.min(1, Math.max(0, (t - T.letras - (i / Math.max(1, n - 1)) * reparto) / T.vuelo));
    const e = 1 - (1 - k) * (1 - k), ancho = Math.pow(e, 2 - 0.5 * larga), tam = k < 1 ? 0.22 + 0.78 * Math.pow(e, 1 + larga) + Math.sin(Math.PI * k) * 0.22 * (1 - larga) : 1;
    p.style.opacity = Math.min(1, k * 7);
    p.style.transform = k < 1 ? `translate(${((bx - x) * (1 - ancho)).toFixed(1)}px, ${((by - y) * (1 - e)).toFixed(1)}px) rotate(${((1 - e) * (i % 2 ? 26 : -26)).toFixed(1)}deg) scale(${tam.toFixed(3)})` : "none";
    const brasa = 1 - suave((t - T.letras - reparto - T.vuelo) / 260);
    p.style.textShadow = brasa > 0.02 ? `0 0 ${(4 + 12 * brasa).toFixed(0)}px rgba(255,${(120 + 70 * k) | 0},40,${brasa.toFixed(2)})` : "none";
  });
}
