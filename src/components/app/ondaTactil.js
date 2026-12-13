// Onda al tocar (ripple de Material) en modo app: un único oyente delegado en el documento.
// Al pulsar un botón, enlace o tarjeta se pinta encima una onda que crece desde el dedo y se desvanece.
// Barato: solo transform y opacidad, un span por toque que se quita al acabar; nada con movimiento reducido.
const OBJETIVOS =
  "button:not(:disabled), a[href], [role='button'], [role='tab'], [role='option'], [role='switch'], summary, .m3-fila.pulsable, .app-vibra";
// Lienzos y piezas de juego: nunca (el juego dibuja su propia respuesta)
const EXCLUIDOS = "canvas, input, textarea, select, [data-sin-onda], .m3-interruptor, .game-bg, .app-stage";

let iniciada = false;

export function iniciarOndaTactil() {
  if (iniciada || typeof document === "undefined") return;
  iniciada = true;
  const html = document.documentElement;
  const reducido = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!html.classList.contains("app-nativa") || reducido?.matches) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const t = e.target;
      if (!(t instanceof Element) || t.closest(EXCLUIDOS)) return;
      const el = t.closest(OBJETIVOS);
      if (!el) return;
      const r = el.getBoundingClientRect();
      // Elementos enormes (secciones enteras con enlace) o invisibles: sin onda
      if (r.width < 8 || r.height < 8 || r.width * r.height > 420 * 520) return;
      // La onda va en una caja fija encima del elemento (mismo tamaño y esquinas): no toca su posición ni su overflow
      const cs = getComputedStyle(el);
      const caja = document.createElement("span");
      caja.className = "m3-onda-caja";
      caja.setAttribute("aria-hidden", "true");
      caja.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${cs.borderRadius}`;
      // Fondo oscuro → onda clara; fondo claro → onda de laca
      if (el.closest(".light-top, .m3-nav, .m3-fab, .m3-snackbar, .bottom-nav")) caja.classList.add("clara");
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const radio = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
      const onda = document.createElement("span");
      onda.className = "m3-onda";
      onda.style.cssText = `left:${x - radio}px;top:${y - radio}px;width:${radio * 2}px;height:${radio * 2}px`;
      caja.appendChild(onda);
      document.body.appendChild(caja);
      const soltar = () => {
        if (caja.classList.contains("fuera")) return;
        caja.classList.add("fuera");
        setTimeout(() => caja.remove(), 420);
        window.removeEventListener("pointerup", soltar, true);
        window.removeEventListener("pointercancel", soltar, true);
      };
      window.addEventListener("pointerup", soltar, true);
      window.addEventListener("pointercancel", soltar, true);
      // por si el elemento desaparece o no llega el pointerup
      setTimeout(soltar, 1200);
    },
    { passive: true, capture: true },
  );
}
