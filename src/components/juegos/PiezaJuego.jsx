import * as React from "react";
import { sinMovimiento } from "../herramientas/comun.jsx";

// La pieza 3D del juego elegido (scripts/juegos-arte/iconos.py). Se ve quieta desde el principio; al asentarse la elección se descarga su
// acción (30 fotogramas en una tira) y la hace: la rueda gira, el gong suena, el cofre se abre… Se repite cada pocos segundos y al tocarla.
const LADO = 384, COLUMNAS = 6, FOTOS = 30, DURA = 2100, DESCANSA = 5200, DESCANSA_MOVIL = 11000;
const ahorra = () => navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || "");

export function PiezaJuego({ juego }) {
  const lienzo = React.useRef(null);
  const actuar = React.useRef(null);
  const { id } = juego;
  React.useEffect(() => {
    const c = lienzo.current;
    const boton = c.parentNode;
    const x = c.getContext("2d");
    let tira = null, marco = 0, reloj = 0, viva = true, desde = 0;
    const parar = () => {
      cancelAnimationFrame(marco);
      marco = 0;
      boton.classList.remove("es-accion");
    };
    const pinta = (ahora) => {
      desde ||= ahora;
      const f = ((ahora - desde) / DURA) * FOTOS;
      if (f >= FOTOS) {
        parar();
        espera(matchMedia("(max-width: 767px)").matches ? DESCANSA_MOVIL : DESCANSA);
        return;
      }
      const i = Math.floor(f);
      const foto = (n, alfa) => {
        x.globalAlpha = alfa;
        x.drawImage(tira, (n % COLUMNAS) * LADO, Math.floor(n / COLUMNAS) * LADO, LADO, LADO, 0, 0, LADO, LADO);
      };
      x.clearRect(0, 0, LADO, LADO);
      foto(i, 1);
      if (f - i > 0.35) foto((i + 1) % FOTOS, (f - i - 0.35) * 1.1); // funde con la siguiente: se ve seguido con la mitad de fotogramas
      boton.classList.add("es-accion");
      marco = requestAnimationFrame(pinta);
    };
    const empezar = async () => {
      clearTimeout(reloj);
      if (marco || !viva) return;
      if (!tira) {
        const im = new Image();
        im.src = `./juegos/piezas/${id}-accion.webp`;
        try {
          await im.decode();
        } catch {
          return; // sin tira (o sin red), la pieza se queda quieta
        }
        if (!viva || marco) return;
        tira = im;
      }
      desde = 0;
      marco = requestAnimationFrame(pinta);
    };
    const espera = (ms) => {
      clearTimeout(reloj);
      reloj = setTimeout(() => (document.hidden || boton.getBoundingClientRect().bottom < 60 ? espera(1500) : empezar()), ms);
    };
    actuar.current = () => !sinMovimiento() && empezar();
    if (!sinMovimiento() && !ahorra()) espera(480);
    return () => {
      viva = false;
      clearTimeout(reloj);
      parar();
      if (tira) tira.src = ""; // suelta la memoria de la tira
    };
  }, [id]);
  return (
    <button type="button" className="jc41-pieza" onClick={() => actuar.current?.()} aria-label={`${juego.name}: ver la pieza en acción · ${juego.nameCn}：看动画`}>
      <img key={id} src={`./juegos/piezas/${id}.webp`} alt="" width="640" height="640" decoding="async" draggable={false} />
      <canvas ref={lienzo} width={LADO} height={LADO} aria-hidden="true" />
    </button>
  );
}
