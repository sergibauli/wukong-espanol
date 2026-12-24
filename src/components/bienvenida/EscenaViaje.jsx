import * as React from "react";
import { prefiereQuietud } from "../portada/vida.js";
import MUNDOS from "../ruta/mundos.json";
import { DibujoMotivo } from "./dibujos.jsx";

// Escena de la bienvenida: el mar de nubes del otro lado de la puerta y, al elegir nivel, el mundo de la Ruta donde
// empezará el alumno. Son las mismas capas pintadas de la Ruta, colocadas a distinta profundidad en CSS 3D.
const PUERTA = "./theme/puerta/";
const FOCO = 1000; // igual que `perspective` en el CSS
const CAPAS = Object.fromEntries(Object.entries(MUNDOS).map(([nivel, m]) => [nivel, m.capas.slice(0, nivel === "A1" ? 4 : 5)]));

export function precargarMundo(nivel) {
  for (const c of CAPAS[nivel]) new Image().src = `./theme/ruta/mundo/${c.src}`;
}

function Mundo({ nivel, visible }) {
  return (
    <div className={`mk34-bv-mundo ${visible ? "visible" : ""}`}>
      {CAPAS[nivel].map((c, i) => {
        const z = -900 + i * 210;
        return <img key={c.id} src={`./theme/ruta/mundo/${c.src}`} alt="" draggable="false" style={{ "--cy": c.y / 100, top: `${c.y}%`, height: `${c.h}%`, transform: `translateZ(${z}px) scale(${(FOCO - z) / FOCO})` }} />;
      })}
    </div>
  );
}

export const EscenaViaje = React.memo(function EscenaViaje({ nivel, faroles, despega }) {
  const raiz = React.useRef(null);
  // Los mundos ya vistos se quedan montados para fundir de uno a otro
  const [vistos, setVistos] = React.useState([]);
  React.useEffect(() => {
    if (nivel) setVistos((v) => (v.includes(nivel) ? v : [...v, nivel]));
  }, [nivel]);

  // Con ratón, la cámara acompaña un poco al puntero
  React.useEffect(() => {
    if (prefiereQuietud()) return undefined;
    let cuadro = 0;
    const alMover = (e) => {
      if (e.pointerType !== "mouse" || cuadro) return;
      cuadro = requestAnimationFrame(() => {
        cuadro = 0;
        raiz.current?.style.setProperty("--mx", ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
        raiz.current?.style.setProperty("--my", ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
      });
    };
    addEventListener("pointermove", alMover, { passive: true });
    return () => { cancelAnimationFrame(cuadro); removeEventListener("pointermove", alMover); };
  }, []);

  return (
    <div ref={raiz} className={`mk34-bv-escena ${nivel ? `nivel-${nivel}` : ""} ${despega ? "despega" : ""}`} aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={`${PUERTA}mundo-m.webp`} />
        <img className="mk34-bv-cielo" src={`${PUERTA}mundo.webp`} alt="" draggable="false" fetchPriority="high" />
      </picture>
      <div className="mk34-bv-camara">
        {vistos.map((n) => <Mundo key={n} nivel={n} visible={n === nivel} />)}
      </div>
      {nivel && (
        <div key={nivel} className="mk34-bv-barrido">
          {[0, 1, 2, 3].map((i) => <img key={i} src={`${PUERTA}nube.webp`} alt="" />)}
        </div>
      )}
      <div className="mk34-bv-faroles">
        {[1, 2, 3, 4].map((n) => <i key={n} className={n <= faroles ? "sube" : ""}><b /></i>)}
      </div>
      <img className="mk34-bv-banco a" src={`${PUERTA}nube.webp`} alt="" />
      <img className="mk34-bv-banco b" src={`${PUERTA}nube.webp`} alt="" />
    </div>
  );
});

// Farol volador 天灯: prisma de seis caras; al cambiar de deseo da una vuelta y enseña el nuevo dibujo
export function Farol({ motivo }) {
  const [vuelta, setVuelta] = React.useState(0);
  const [pintado, setPintado] = React.useState(motivo);
  React.useEffect(() => {
    if (motivo === pintado) return undefined;
    setVuelta((v) => v + 1);
    const t = setTimeout(() => setPintado(motivo), prefiereQuietud() ? 0 : 260);
    return () => clearTimeout(t);
  }, [motivo]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className={`mk34-farol3d ${motivo ? "encendido" : ""}`} aria-hidden="true">
      <span className="mk34-farol3d-vaiven">
        <span className="mk34-farol3d-prisma" style={{ transform: `rotateY(${vuelta * 360}deg)` }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <i key={i} style={{ "--i": i }}>{pintado && i % 2 === 0 ? <DibujoMotivo clave={pintado} /> : pintado ? <em translate="no">愿</em> : null}</i>
          ))}
          <u />
        </span>
      </span>
    </span>
  );
}
