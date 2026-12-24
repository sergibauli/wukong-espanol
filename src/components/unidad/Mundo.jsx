// v34 · El mundo del nivel, vivo, detrás de la guía: invierno en Pekín, la ruta de la seda, Shanghái de noche y los ríos de
// Guilin. Todo en un lienzo (mundoMotor.js; qué hay en cada mundo, en mundoNiveles.js).
// 30 fotogramas por segundo como mucho, y menos si el equipo no puede; se para con la pestaña oculta. Con movimiento reducido,
// una imagen fija que solo cambia de luz al leer.
import * as React from "react";
import { crearMundo } from "./mundoMotor.js";
import { NIVELES } from "./mundoNiveles.js";

/** Lo que SalaGuia le cuenta al mundo. Se escribe sin volver a pintar React. */
export const nuevoGuion = () => ({ s: 0, leyendo: 0, plano: 0, punto: 0, fin: 0, avisar: null, brotar: null });

export const Escena = React.memo(function Escena({ nivel, guion }) {
  const n = NIVELES[nivel.toUpperCase()] ? nivel.toUpperCase() : "A1";
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = lienzo.current;
    const G = guion.current;
    const mundo = crearMundo(c, n, G, quieto);
    const ojo = new ResizeObserver(() => {
      mundo.medir();
      if (quieto) mundo.foto();
    });
    ojo.observe(c);
    mundo.medir();
    if (quieto) {
      let espera = 0;
      let pedido = 0;
      const revelar = () => {
        mundo.foto();
        if (!mundo.listo()) espera = setTimeout(revelar, 250);
      };
      revelar();
      // Al empezar o dejar de leer cambia la luz, de una vez
      let antes = "";
      G.avisar = () => {
        const ahora = `${G.leyendo > 0.5}${G.fin > 0.5}${G.plano}`;
        if (ahora === antes) return;
        antes = ahora;
        cancelAnimationFrame(pedido);
        pedido = requestAnimationFrame(() => mundo.foto());
      };
      return () => {
        clearTimeout(espera);
        cancelAnimationFrame(pedido);
        G.avisar = null;
        ojo.disconnect();
      };
    }
    const mover = (e) => mundo.mover(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    window.addEventListener("pointermove", mover, { passive: true });
    let id = 0;
    let antes = 0; // último fotograma del mundo
    let ultimo = 0; // última vuelta del navegador
    let pinto = false;
    let coste = 10; // lo que cuesta un fotograma, medido
    let lentos = 0;
    const vuelta = (ahora) => {
      id = requestAnimationFrame(vuelta);
      if (pinto) {
        coste += (Math.min(200, ahora - ultimo - 14) - coste) * 0.12;
        lentos = coste > 34 ? lentos + 1 : 0;
        if (lentos > 24 && mundo.aligerar()) lentos = 0;
      }
      ultimo = ahora;
      pinto = false;
      // El mundo nunca se queda con más de un tercio del tiempo: lo primero es que la lectura vaya fluida
      const pausa = Math.min(140, Math.max(G.leyendo > 0.5 ? 40 : 31, coste * 2.6));
      if (ahora - antes < pausa) return;
      const dt = Math.min(0.12, (ahora - antes) / 1000);
      antes = ahora;
      pinto = true;
      mundo.paso(dt);
    };
    const visible = () => {
      cancelAnimationFrame(id);
      pinto = false;
      if (!document.hidden) id = requestAnimationFrame(vuelta);
    };
    document.addEventListener("visibilitychange", visible);
    visible();
    return () => {
      cancelAnimationFrame(id);
      ojo.disconnect();
      window.removeEventListener("pointermove", mover);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [n, guion]);
  return (
    <div className="un34m" data-nivel={n} aria-hidden="true">
      <canvas className="un34m-lienzo" ref={lienzo} />
      <i className="un34m-cine" />
      <i className="un34m-cine un34m-cine--b" />
    </div>
  );
});
