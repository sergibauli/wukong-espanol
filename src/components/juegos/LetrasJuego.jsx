// v34 · Piezas comunes de los juegos de escribir letra a letra (Ruleta, Ahorcado): pergamino con la pista en chino y el
// Rey Mono que reacciona, casillas de marfil que se voltean, reloj de mecha y teclado con volumen (también teclado físico).
import * as React from "react";
import { Volume2Icon } from "lucide-react";
import { speak } from "../lesson/fx.js";
import "../../styles/v34-juegos-palabras-letras.css";

const FILAS = ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"];

/** Letra base de una letra española: «Ó» → «O», «Ñ» se conserva; lo que no es letra → "" */
const base = (c) => {
  const m = c.toLocaleUpperCase("es-ES");
  if (m === "Ñ") return m;
  const b = m.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /^[A-Z]$/.test(b) ? b : "";
};
/** «¿Cómo estás?» → «COMOESTAS» · «año» → «AÑO» */
export const soloLetras = (texto) => [...String(texto || "").normalize("NFC")].map(base).join("");

/** Casillas de la palabra: cada letra se descubre con su tilde; los espacios separan palabras */
export function Casillas({ texto, probadas, estado = "jugando" }) {
  const letras = [];
  for (const c of String(texto).normalize("NFC")) {
    const b = base(c);
    if (b) letras.push({ c: c.toLocaleUpperCase("es-ES"), b });
    else if (/[\s/-]/.test(c) && letras.length && !letras.at(-1).hueco) letras.push({ hueco: true });
  }
  if (letras.at(-1)?.hueco) letras.pop();
  const n = letras.reduce((s, l) => s + (l.hueco ? 0.4 : 1), 0);
  const dichas = letras.map((l) => (l.hueco ? " " : probadas.has(l.b) || estado !== "jugando" ? l.c : "_")).join(" ");
  return (
    <div className="jp34-casillas" data-estado={estado} style={{ "--n": n }} role="img" aria-label={estado === "jugando" ? `Palabra: ${dichas}` : texto} translate="no">
      {letras.map((l, i) => {
        if (l.hueco) return <span key={i} className="jp34-casillas__hueco" />;
        const ve = probadas.has(l.b) || estado !== "jugando";
        return (
          <span key={i} className={`jp34-casilla${ve ? " is-vista" : ""}${ve && !probadas.has(l.b) ? " is-dada" : ""}`} style={{ "--i": i }}>
            <span><i /><b>{ve ? l.c : ""}</b></span>
          </span>
        );
      })}
    </div>
  );
}

export function TecladoLetras({ palabra, probadas, activo, onLetra }) {
  const ref = React.useRef(null);
  ref.current = activo ? onLetra : null;
  React.useEffect(() => {
    const alPulsar = (e) => {
      if (!ref.current || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target?.closest?.("input, textarea, [role=dialog]")) return;
      // Con el IME chino activo la tecla llega como «Process»: se usa el código físico (KeyA → A)
      const letra = e.key.length === 1 ? base(e.key) : /^Key[A-Z]$/.test(e.code || "") ? e.code.slice(3) : "";
      if (letra) ref.current(letra);
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);
  return (
    <div className="jp34-teclado" role="group" aria-label="Teclado · 键盘" translate="no">
      {FILAS.map((fila) => (
        <div key={fila}>
          {[...fila].map((t) => {
            const usada = probadas.has(t), bien = usada && palabra.includes(t);
            return (
              <button key={t} type="button" className={usada ? (bien ? "is-bien" : "is-mal") : undefined} disabled={!activo || usada} onClick={() => onLetra(t)} aria-label={usada ? `${t}: ${bien ? "está en la palabra · 有" : "no está · 没有"}` : t}>
                <span>{t}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Pergamino con el significado en chino y el Rey Mono al lado. `es`: palabra que se puede escuchar (al acabar) */
export function PergaminoPista({ zh, ayuda, mono, es }) {
  return (
    <div className="jp34-pista">
      {mono && <img key={mono.pose} className={`jp34-pista__mono is-${mono.pose}`} src={`./mono/${mono.pose}.webp`} alt="" aria-hidden="true" />}
      <div className="jp34-pista__papel" key={zh}>
        <strong lang="zh-CN" translate="no" style={{ "--largo": Math.max(1, [...zh].length) }}>{zh}</strong>
        <small>{ayuda}</small>
      </div>
      {es && (
        <button type="button" className="jp34-pista__oir" onClick={() => speak(es, 0.85)} aria-label={`Escuchar · 听: ${es}`}><Volume2Icon size={22} aria-hidden="true" /></button>
      )}
    </div>
  );
}

/** Mecha que se consume con el tiempo que queda */
export function Mecha({ segundos, maximo, oculta = false }) {
  const q = maximo ? Math.max(0, Math.min(1, segundos / maximo)) : 0;
  return (
    <div className={`jp34-mecha${q < 0.25 ? " is-poco" : ""}`} style={{ "--q": q, visibility: oculta ? "hidden" : undefined }} role="timer" aria-label={`Tiempo: ${segundos} segundos · 剩余 ${segundos} 秒`}>
      <span><i /><u /></span>
      <b>{segundos} s</b>
    </div>
  );
}
