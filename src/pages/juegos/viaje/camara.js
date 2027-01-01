// v82 · Viaje del Rey Mono · la cámara y el reloj del choque del duelo.
// El reloj: el ataque está escrito en «segundos de coreografía» (CHOQUE, 2300 ms). `hora` dice por cuál va, más deprisa en las rondas de en medio y casi parada un instante en el golpe. Lo leen los cuerpos (Cuerpo.jsx), las láminas (Duelo.jsx) y el lienzo (Ataque.jsx): así se paran todos a la vez.
// La cámara: la misma escala y el mismo desplazamiento en todas las capas del duelo (campo, dados y luchadores). La lleva Ataque.jsx. Las placas y los letreros quedan fuera.
const SALE = 1930; // ms de coreografía en que sueltan la bola
let inicio = 0, desde = 0, base = 0, tope = Infinity, fin = 0, tramos = []; // [ms reales, velocidad al empezar, velocidad al acabar]

/** En qué ms de coreografía estamos. Sin choque, corre como el reloj de verdad. */
export function hora(ahora = performance.now()) {
  let t = Math.max(0, ahora - desde), h = base; for (const [d, a, b] of tramos) { if (t < d) return Math.min(tope, h + a * t + ((b - a) * t * t) / (2 * d)); h += ((a + b) / 2) * d; t -= d; }
  return Math.min(tope, h + t);
}
/** Cuándo empezó lo que se monta ahora: en el choque, con el propio choque, aunque la pantalla se pinte unos ms después. */
export const nace = () => (tope < Infinity ? inicio : hora());
const corre = (h, lista) => { base = h; desde = performance.now(); tramos = lista; };
/** Vuelve al reloj de verdad (al empezar y al acabar un duelo). */
export function libre() { corre(hora(), []); tope = Infinity; }
/** Empieza el choque. `luce`: 0 las rondas de en medio, 1 el primer ataque, 2 el que decide. `cuerpo`: cruza él mismo, y se le ha de ver. `choque`: su duración en coreografía. Devuelve { sale, da }: ms reales hasta que suelta la bola y hasta que da. */
export function empezar(choque, luce, cuerpo = false) {
  const h = (inicio = hora()), [carga, vuelo] = (cuerpo ? [[1.3, 0.72], [1, 0.7], [0.95, 0.5]] : [[1.42, 1.1], [1, 0.85], [1, 0.55]])[luce], a = SALE / carga, b = (choque - SALE) / vuelo; tope = Infinity; corre(h, [[a, carga, carga], [b, vuelo, vuelo]]); tope = fin = h + choque; // espera en el choque a que la partida diga «golpe»: imagen y sonido van juntos
  return { sale: a, da: a + b };
}
/** El golpe: un instante casi parado y vuelta rápida. Si se ha tocado para saltar, el choque se da por acabado. */
export function golpear(luce, fuerte = 0.5) { tope = Infinity; corre(fin, luce === 2 ? [[90, 0.04, 0.04], [240, 0.2, 0.34], [260, 0.5, 1]] : [[60 + 60 * fuerte, 0.05, 0.05], [200, 0.25, 1]]); }

/** Mueve a la vez las capas del duelo. `raiz`: la partida; `propia`: la de los luchadores. */
export function crearCamara(propia) {
  const raiz = propia.closest(".es-duelo") || document, capas = [propia, ...raiz.querySelectorAll(".vj-duelo, .vj-lienzos, .vj-dado-encima")], W = propia.clientWidth, H = propia.clientHeight, v = { s: 1, x: W / 2, y: H / 2 };
  for (const c of capas) { c.style.transformOrigin = "0 0"; c.style.willChange = "transform"; }
  const dados = raiz.querySelector(".vj-dado-encima"); if (dados) { dados.style.transition = "opacity .25s"; dados.style.opacity = 0; } // ya se ha leído lo que han sacado: se apartan mientras dura el ataque, que con el acercamiento pisaban el letrero
  return {
    dados(si) { if (dados) dados.style.opacity = si ? 1 : 0; },
    /** `ladea`: radianes que se inclina. Se acerca a `x`, `y` con `s` aumentos; `prisa`, cuánto recorre por segundo; `dx`, `dy`, la sacudida. Nunca enseña el borde. */
    lleva(dt, [x, y], s, prisa, dx = 0, dy = 0, ladea = 0) {
      const k = 1 - Math.exp(-dt * prisa); v.s += (s - v.s) * k; v.x += (x - v.x) * k; v.y += (y - v.y) * k;
      const q = Math.max(1, v.s), px = Math.min(0, Math.max(W - W * q, W / 2 - v.x * q + dx)), py = Math.min(0, Math.max(H - H * q, H / 2 - v.y * q + dy)); let t = q < 1.002 ? "" : `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${q.toFixed(4)})`; if (Math.abs(ladea) > 0.0005) { const c = Math.cos(ladea), s = Math.sin(ladea), k2 = c + Math.max(W / H, H / W) * Math.abs(s), ox = W / 2, oy = H / 2; t = `translate(${ox}px, ${oy}px) rotate(${ladea.toFixed(4)}rad) scale(${k2.toFixed(4)}) translate(${-ox}px, ${-oy}px) ${t}`; } // ladeada, sin enseñar las esquinas
      for (const c of capas) c.style.transform = t;
    },
    soltar() { for (const c of capas) c.style.transform = c.style.transformOrigin = c.style.willChange = ""; if (dados) dados.style.opacity = dados.style.transition = ""; },
  };
}
/** Un rectángulo de la pantalla, en px de la capa `n` sin aumentos. */
export function dentro(n, r) { const f = n.getBoundingClientRect(), k = f.width / n.clientWidth || 1; return { left: (r.left - f.left) / k, top: (r.top - f.top) / k, bottom: (r.bottom - f.top) / k, width: r.width / k, height: r.height / k }; }
