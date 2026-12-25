// v37 · Entrada de UNO: el abanico de cuatro cartas flota delante de su mundo. Cada pocos segundos (o al tocarlo) se abre el siguiente.
import * as React from "react";
import { ObjetoJuego } from "../../../components/juegos/tres/index.jsx";
import { Mundo } from "./Mundo.jsx";
import "../../../styles/v37-juegos-uno.css";

const ORDEN = ["blue", "red", "green", "yellow"];

export default function EntradaUno() {
  const mundo = React.useRef(null), cartas = React.useRef(null), n = React.useRef(0), [vez, setVez] = React.useState(0);
  const pasar = React.useCallback(() => {
    if (document.hidden) return;
    const r = cartas.current?.getBoundingClientRect();
    n.current = (n.current + 1) % ORDEN.length;
    mundo.current?.ir(ORDEN[n.current], r && { x: r.left + r.width / 2, y: r.top + r.height * 0.45 });
  }, []);
  React.useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setInterval(pasar, 6500);
    return () => clearInterval(t);
  }, [pasar, vez]); // al tocar, la cuenta empieza de nuevo
  return (
    <div className="un-entrada" onPointerMove={(e) => e.pointerType === "mouse" && mundo.current?.mirar((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2)}>
      <Mundo ref={mundo} inicial={ORDEN[0]} />
      <div className="un-entrada__cartas" ref={cartas}>
        <ObjetoJuego juego="uno" etiqueta="Cartas de UNO: toca para cambiar de mundo · 点击切换世界" onPulsar={() => { pasar(); setVez((v) => v + 1); }}
          alternativa={<span className="un-entrada__plana">{ORDEN.map((k, i) => <i key={k} style={{ "--g": `${(i - 1.5) * 13}deg`, backgroundImage: `url(./juegos/uno/carta-${k}.webp)` }} />)}</span>} />
      </div>
    </div>
  );
}
