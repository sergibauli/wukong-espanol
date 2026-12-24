// v34 · La cabeza que enseña el sonido: busto de jade cortado por la mitad (escena en 3d/boca.js, posturas en pron/articulacion.js).
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import { esperaBoca } from "../tres/esperasSecciones.jsx";
import { ARTICULACION, dibujo, sonidosDeSilaba } from "../pron/articulacion.js";
import { perezosaAdorno } from "../../lib/perezosa.js";

const Pieza = perezosaAdorno(() => import("./3d/ObjetoBoca.jsx"));

/**
 * <Boca3D familia="rr" silaba="rra" texto={voz.texto} toma={voz.toma} onPulsar={escuchar} onSilaba={(±1) => …} onMomento={(m) => …} />
 * - toma: sube con cada locución; la boca sigue al audio que suena y luego repite la sílaba a cámara lenta
 * - texto: lo que se dice (sílaba, palabra o frase) · corrido: sin repetición lenta · plano: "busto" | "boca" (más cerca)
 * - entrada="nada": sin la presentación en la que se abre el busto
 * - onMomento: "voz" | "lento" | "contacto" | "suelta" | "vocal" | "fin"
 */
export function Boca3D({ familia, silaba, texto = "", toma = 0, corrido = false, plano = "boca", entrada, onPulsar, onSilaba, onMomento, className = "" }) {
  return (
    <Objeto
      Pieza={Pieza}
      clase="boca"
      className={className}
      valores={{ familia, silaba, texto, toma, corrido, plano, entrada }}
      onPulsar={onPulsar}
      onPasar={(d) => (typeof d === "number" ? onSilaba?.(d) : onMomento?.(d.momento))}
      etiqueta={`Corte de la cabeza: así se coloca la boca para «${silaba}». Escuchar · 头部剖面：${silaba} 的发音口型，点击听`}
      espera={esperaBoca(familia, plano, entrada)}
      alternativa={<Perfil familia={familia} silaba={silaba} suena={texto === silaba} />}
    />
  );
}

// Sin WebGL: el mismo corte dibujado, con la consonante en reposo y la vocal cuando suena
function Perfil({ familia, silaba, suena }) {
  const [vocal, setVocal] = React.useState(false);
  React.useEffect(() => {
    if (!suena) return setVocal(false);
    const id = setTimeout(() => setVocal(true), 280);
    return () => clearTimeout(id);
  }, [suena]);
  const sonidos = sonidosDeSilaba(familia, silaba);
  const d = dibujo(vocal || !ARTICULACION[familia]?.c.length ? sonidos[sonidos.length - 1] : sonidos[0], sonidos[1]);
  return (
    <svg className="vz34-pr-perfil" viewBox="-1.6 -10.5 21 21" preserveAspectRatio="xMinYMid" aria-hidden="true">
      <path d={d.craneo} fill="#ead9b8" />
      <path d={d.maxilar} fill="#ead9b8" />
      <path d={d.mandibula} fill="#ead9b8" />
      <path d={d.lengua} fill="#e9694c" />
      <path d={d.velo} fill="#e79a80" />
      <path d={d.dienteSup} fill="#fffaf0" />
      <path d={d.dienteInf} fill="#fffaf0" />
      {d.toca && <circle cx={d.toca[0]} cy={-d.toca[1]} r="0.55" fill="#f2c14e" stroke="#8f0c21" strokeWidth="0.15" />}
    </svg>
  );
}
