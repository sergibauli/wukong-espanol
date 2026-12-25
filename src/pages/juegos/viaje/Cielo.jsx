// v34 · Cielo del viaje: de la mañana del valle a las estrellas del templo, según lo alto que se esté (--alt de 0 a 1).
import * as React from "react";
import "../../../styles/v34-juegos-viaje.css";

export const Cielo = React.forwardRef(function Cielo(_, ref) {
  return (
    <div className="vj-cielo" ref={ref} aria-hidden="true">
      <i className="vj-cielo__noche" /><i className="vj-cielo__lejos" /><i className="vj-cielo__tarde" /><i className="vj-cielo__estrellas" />
      <i className="vj-cielo__valle" />
    </div>
  );
});

/** Entrada del juego: la montaña entera, girando despacio. Mientras se construye (o sin WebGL) se ve su retrato, en el mismo sitio. */
export function MundoViaje() {
  const lienzo = React.useRef(null), caja = React.useRef(null), cielo = React.useRef(null);
  const [lista, setLista] = React.useState(false);
  React.useEffect(() => {
    let fuera = false, m = null, ro = null;
    import("./montana.js").then(({ Montana }) => {
      if (fuera) return;
      m = new Montana(lienzo.current, { alSeguir: (e) => cielo.current?.style.setProperty("--giro", (e.giro || 0).toFixed(4)), alListo: () => !fuera && setLista(true) });
      m.ponerFichas([{ color: "jade" }, { color: "oro", cpu: true }]);
      m.gira = 0.05;
      const medir = () => { const a = lienzo.current?.getBoundingClientRect(), b = caja.current?.getBoundingClientRect(); if (a && b) { m.ponerLibre({ arriba: b.top - a.top, abajo: a.bottom - b.bottom, izq: b.left - a.left, der: a.right - b.right }); m.recolocar(true); } };
      medir(); ro = new ResizeObserver(medir); ro.observe(lienzo.current.parentElement); ro.observe(caja.current);
    }).catch(() => {});
    return () => { fuera = true; ro?.disconnect(); m?.destruir(); };
  }, []);
  return (
    <div className={`vj-mundo${lista ? " es-lista" : ""}`} aria-hidden="true">
      <Cielo ref={cielo} />
      <div className="vj-mundo__caja" ref={caja}><img src="./juegos/viaje/montana.webp" alt="" /></div>
      <div className="vj-mundo__lienzo"><canvas ref={lienzo} /></div>
    </div>
  );
}
