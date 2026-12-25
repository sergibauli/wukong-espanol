// v38 · La voz de los mandos: espera a que la mano pare, y una frase nueva calla a la anterior.
import * as React from "react";
import { speakWait, stopSpeak } from "../../lesson/fx.js";

export function useVoz() {
  const reloj = React.useRef(0);
  React.useEffect(() => () => clearTimeout(reloj.current), []);
  return React.useCallback((texto, espera = 420) => {
    clearTimeout(reloj.current);
    stopSpeak();
    reloj.current = setTimeout(() => speakWait(texto), espera);
  }, []);
}
