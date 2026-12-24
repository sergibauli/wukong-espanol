import * as React from "react";
import "../../styles/v35-ruta-vivo.css";

// v35 · Dragón, mar de nubes y tinta viva de la Ruta (mundoVivo.js). Se carga después de pintar la pantalla y no existe en
// equipos lentos, sin WebGL, con ahorro de datos o con «reducir movimiento»: ahí quedan el paisaje y la frontera pintada.
let noPuede = false; // el equipo ya demostró que va justo: no se vuelve a intentar en esta visita
export function MundoVivo({ nivel, momento, calma }) {
  const ref = React.useRef(null);
  const forzado = window.location.hash.includes("vivo=1"); // para probar en equipos sin tarjeta gráfica
  const [lento, setLento] = React.useState(noPuede);
  const apagado = !forzado && (calma || lento || navigator.connection?.saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  React.useEffect(() => {
    const caja = ref.current;
    if (apagado) return undefined;
    let mando = null;
    let fuera = false;
    const reloj = setTimeout(async () => {
      try {
        const { iniciarMundoVivo } = await import("./mundoVivo.js");
        if (fuera || !ref.current) return;
        const cielo = document.createElement("canvas"); // uno nuevo cada vez: el contexto anterior se suelta al salir
        ref.current.replaceChildren(cielo);
        mando = await iniciarMundoVivo({
          cielo, nivel, noche: momento === "noche",
          borde: () => ref.current?.closest(".ruta-main")?.querySelector(".rt34-papel__borde"),
          urlDragon: `${import.meta.env.BASE_URL}theme/ruta/dragon-piezas.webp`,
          alIrLento: forzado ? null : () => { noPuede = true; setLento(true); },
        });
        if (fuera) mando?.parar();
        else {
          ref.current.closest(".ruta-main")?.classList.toggle("rt35-nubes", Boolean(mando)); // sobran las tiras de niebla pintadas
          if (forzado) window.__mundoVivo = mando;
        }
      } catch (e) {
        if (fuera) return;
        ref.current?.replaceChildren();
        console.warn("Mundo vivo no disponible", e);
      }
    }, 600);
    return () => {
      fuera = true;
      clearTimeout(reloj);
      mando?.parar();
      caja?.closest(".ruta-main")?.classList.remove("rt35-nubes");
      caja?.replaceChildren();
    };
  }, [nivel, momento, apagado, forzado]);
  return <div className="rt35-vivo" aria-hidden="true"><div ref={ref} className="rt35-cielo" /></div>;
}
