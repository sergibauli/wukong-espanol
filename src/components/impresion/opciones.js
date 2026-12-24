import * as React from "react";

// Opciones de impresión recordadas en este navegador (nunca nombres ni notas de alumnos)
export function useOpciones(clave, porDefecto) {
  const [opciones, setOpciones] = React.useState(() => {
    try {
      return { ...porDefecto, ...JSON.parse(localStorage.getItem(clave) || "{}") };
    } catch {
      return { ...porDefecto };
    }
  });
  React.useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(opciones));
    } catch {}
  }, [clave, opciones]);
  const cambiar = React.useCallback((k) => setOpciones((o) => ({ ...o, [k]: !o[k] })), []);
  return [opciones, cambiar];
}

export const OPCION_PAPEL = { k: "ahorrarPapel", es: "Ahorrar papel", zh: "省纸", d: "Junta ejercicios cortos en una página, sin cortarlos" };
export const OPCION_TINTA = { k: "ahorrarTinta", es: "Ahorrar tinta", zh: "省墨", d: "Blanco y negro, con dibujos a pincel" };
