// v34 · Mesa de UNO sin WebGL: las mismas cartas (dibujadas en un lienzo) colocadas con CSS en los mismos píxeles.
import * as React from "react";
import { MOTIVO, trazoSvg, dibujarCara, dibujarDorso, PALO, PROPORCION } from "./unoCaras.js";
import { alzada } from "./unoDisposicion.js";

const ORDEN = ["blue", "green", "red", "yellow"]; // sellos del anillo, desde la derecha y en el sentido del reloj
const guardadas = new Map();
function imagen(carta, letra) {
  const clave = carta ? `${Math.round(letra)}|${carta.color}${carta.type}${carta.value}|${carta.word}` : "dorso";
  if (!guardadas.has(clave)) {
    const l = document.createElement("canvas");
    l.width = 300; l.height = Math.round(300 * PROPORCION);
    const c = l.getContext("2d");
    if (carta) dibujarCara(c, l.width, l.height, carta, letra); else dibujarDorso(c, l.width, l.height);
    guardadas.set(clave, `url(${l.toDataURL("image/webp", 0.92)})`);
    if (guardadas.size > 140) guardadas.delete(guardadas.keys().next().value);
  }
  return guardadas.get(clave);
}

function Naipe({ carta, letra = 88, dorso, x, y, w, giro = 0, z = 0, halo, apagada }) {
  return (
    <i className={`jt34-uno-naipe${halo ? " es-jugable" : ""}${apagada ? " es-apagada" : ""}`}
      style={{ width: w, height: w * PROPORCION, zIndex: z, backgroundImage: imagen(dorso ? null : carta, letra), transform: `translate(${x - w / 2}px, ${y - (w * PROPORCION) / 2}px) rotate(${giro}rad)` }} />
  );
}

export default function UnoPlana({ estado, d, elegida, jugables, activa, puedeRobar }) {
  const { disco } = d, plano = Math.cos((d.mesa.inclinacion * Math.PI) / 180), giro = ORDEN.indexOf(estado.color) * -90, pila = estado.descarte.slice(-5);
  return (
    <div className="jt34-uno-plana" aria-hidden="true">
      <div className="un-disco" style={{ left: disco.x, top: disco.y, width: disco.r * 2, height: disco.r * 2, "--plano": plano, "--hilo": PALO[estado.color].hilo }}>
        <div className="un-disco__anillo" style={{ rotate: `${giro}deg` }}>
          {ORDEN.map((k, i) => <i key={k} className={`es-${k}${k === estado.color ? " es-activo" : ""}`} style={{ "--a": `${i * 90}deg`, "--v": `${-i * 90 - giro}deg` }}><svg viewBox="-1.25 -1.25 2.5 2.5">{MOTIVO[k].map((t, j) => <path key={j} d={trazoSvg(t)} />)}</svg></i>)}
        </div>
      </div>
      {estado.manos[1].map((c, i) => d.rival[i] && <Naipe key={c.id} carta={c} dorso {...d.rival[i]} z={i + 1} />)}
      {[0, 1, 2, 3].slice(0, Math.ceil(estado.mazo.length / 25)).map((i) => <Naipe key={`m${i}`} dorso x={d.mazo.x - i * 2} y={d.mazo.y - i * 3} w={d.wc} z={2 + i} halo={i === 0 && puedeRobar} />)}
      {pila.map((c, i) => <Naipe key={c.id} carta={c} letra={d.letraCarta} x={d.descarte.x} y={d.descarte.y} w={d.wc} giro={i === pila.length - 1 ? 0.03 : ((c.id % 9) - 4) * 0.09} z={10 + i} />)}
      {estado.manos[0].map((c, i) => {
        const h = d.mano.cartas[i];
        if (!h) return null;
        const sube = c.id === elegida, vale = jugables.has(c.id);
        const sitio = sube ? alzada(d, h) : { x: h.x, y: h.y - (vale ? h.h * 0.06 : 0), w: h.w, giro: h.giro };
        return <Naipe key={c.id} carta={c} letra={d.letraCarta} {...sitio} z={sube ? 90 : 20 + i} halo={vale} apagada={activa && !vale && !sube} />;
      })}
    </div>
  );
}
