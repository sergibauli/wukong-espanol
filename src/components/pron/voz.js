// Voz de la pantalla de pronunciación: qué texto suena ahora mismo (leído del audio de verdad, no cronometrado).
import * as React from "react";
import { speak, stopSpeak } from "../lesson/fx.js";
import { leerPulso } from "../voz/pulso.js";

/**
 * { texto, toma, hablar, parar }
 * - texto: lo que suena ahora («» en silencio) · toma: sube con cada locución (despierta la cabeza 3D)
 * - hablar(texto, velocidad) → promesa: true si terminó, false si otra voz o parar() la cortó
 */
export function useVoz() {
  const [estado, setEstado] = React.useState({ texto: "", toma: 0 });
  const turno = React.useRef(0);
  const parar = React.useCallback(() => {
    turno.current++;
    stopSpeak();
    setEstado((e) => (e.texto ? { ...e, texto: "" } : e));
  }, []);
  React.useEffect(() => () => (turno.current++, stopSpeak()), []);
  const hablar = React.useCallback((texto, velocidad = 0.85) => {
    const yo = ++turno.current;
    speak(texto, velocidad);
    setEstado((e) => ({ texto, toma: e.toma + 1 }));
    return new Promise((listo) => {
      const inicio = Date.now(), tope = 5000 + (texto.length * 160) / velocidad;
      let sono = false, callado = 0;
      const id = setInterval(() => {
        const fin = (si) => (clearInterval(id), si && setEstado((e) => ({ ...e, texto: "" })), listo(si));
        if (yo !== turno.current) return fin(false);
        if (leerPulso().sonando) (sono = true), (callado = 0);
        else callado++;
        const pasado = Date.now() - inicio;
        if ((sono && callado > 1) || (!sono && pasado > 3000) || pasado > tope) fin(true);
      }, 70);
    });
  }, []);
  return { ...estado, hablar, parar };
}
