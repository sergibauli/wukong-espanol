// v34 · Las piezas de papel se levantan al llegar a ellas (solo transform y opacity) y, al tocar el fondo de papel de una ficha, se
// inclinan. Nada queda oculto de antemano: si algo falla, el contenido ya está puesto.
import * as React from "react";

const SALTO = "cubic-bezier(.3, 1.45, .5, 1)";
const ENTRADAS = [
  [".un34e-verbos > *", () => [{ transform: "perspective(900px) translateY(18px) rotateX(-78deg)", opacity: 0.2 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }], 620, 55],
  [".un34e-luces > *", () => [{ transform: "translateY(-60%) rotate(9deg)", opacity: 0.2 }, { opacity: 1, transform: "translateY(4%) rotate(-5deg)", offset: 0.5 }, { transform: "rotate(2.5deg)", offset: 0.75 }, { transform: "none", opacity: 1 }], 1000, 60],
  [".un34e-vinetas > *", (x) => [{ transform: `translateY(50px) rotate(${x.classList.contains("otro") ? 5 : -5}deg) scale(.9)`, opacity: 0.2 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }], 620, 110],
  [".un34e-cab > :first-child, .un34e-sub", () => [{ transform: "translateY(26px) scale(.94)" }, { transform: "none" }], 480, 0],
  [".un34e-idea, .un34e-cartulina, .un34e-aviso__linea:not(.duelo)", () => [{ transform: "translateY(34px) rotate(-1.4deg)", opacity: 0.3 }, { transform: "none", opacity: 1 }], 560, 0],
  [".un34e-duelo s", () => [{ transform: "scale(.8)" }, { transform: "none" }], 420, 0],
  [".un34e-duelo > b", () => [{ transform: "translateY(30%) scale(.4)", opacity: 0.2 }, { transform: "none", opacity: 1 }], 640, 0, 260],
  [".un34e-hoja > .un34e-mono", () => [{ transform: "translateY(110%) rotate(8deg)" }, { transform: "none" }], 760, 0, 120],
];

export function useEscenas(rollo, clave, activa) {
  React.useEffect(() => {
    const el = rollo.current;
    if (!activa || !el || !el.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const ojo = new IntersectionObserver(
      (ents) => {
        const turno = new Map();
        ents
          .filter((e) => e.isIntersecting)
          .forEach(({ target: x }) => {
            ojo.unobserve(x);
            const [, pasos, dura, entre, tras = 0] = ENTRADAS.find(([s]) => x.matches(s));
            const k = turno.get(x.parentElement) || 0;
            turno.set(x.parentElement, k + 1);
            x.animate(pasos(x), { duration: dura, delay: tras + Math.min(k, 7) * entre, easing: SALTO, fill: "backwards" });
          });
      },
      { root: el, rootMargin: "0px 0px -9% 0px" },
    );
    el.querySelectorAll(ENTRADAS.map((x) => x[0]).join(", ")).forEach((x) => ojo.observe(x));
    // Wukong salta si se le toca
    const tocar = (e) => {
      const m = e.target.closest?.(".un34e-tocable, .un34e-mono");
      m?.animate([{ translate: "0 0", scale: "1" }, { scale: "1.08 .88", offset: 0.15 }, { translate: "0 -16%", scale: ".95 1.06", offset: 0.45 }, { translate: "0 0", scale: "1.06 .92", offset: 0.78 }, { translate: "0 0", scale: "1" }], { duration: 800, easing: "ease-in-out" });
    };
    el.addEventListener("click", tocar);
    return () => {
      ojo.disconnect();
      el.removeEventListener("click", tocar);
    };
  }, [rollo, clave, activa]);
}
