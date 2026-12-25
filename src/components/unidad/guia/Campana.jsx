// v38 · La campana (钟): se toca, se oye una frase y se elige qué ha dicho. La frase escrita sale después, o al pedirla.
import * as React from "react";
import { ArrowRightIcon, EyeIcon } from "lucide-react";
import { Recado, Vueltas, barajar, useRondas } from "./piezas.jsx";
import { suena } from "./sonidos.js";
import { useVoz } from "./useVoz.js";

export function ActoCampana({ acto, brotar }) {
  const { frases } = acto;
  const J = useRondas(frases.length, brotar);
  const [toques, setToques] = React.useState(0);
  const [ver, setVer] = React.useState(false);
  const decir = useVoz();
  const f = frases[J.i];
  const tres = React.useMemo(() => barajar([f, ...barajar(frases.filter((x) => x !== f), f.es).slice(0, 2)], f.zh), [frases, f]);
  const tocar = (x = f) => {
    setToques((t) => t + 1);
    suena("campana");
    decir(x.es, 520);
  };
  const seguir = () => {
    setVer(false);
    J.seguir();
    tocar(frases[(J.i + 1) % frases.length]);
  };
  const dicha = J.bien || ver;
  return (
    <div className="un38g-acto" data-acto="campana">
      <div className="un38g-escena" ref={J.caja}>
        <button type="button" className="un38g-campana" onClick={() => tocar()} aria-label="Tocar la campana y escuchar · 敲钟听句子">
          <span key={toques} data-suena={toques > 0 || undefined}>
            <img src="./theme/botica/piezas/campana-g.webp" alt="" loading="lazy" decoding="async" draggable={false} />
          </span>
          {toques === 0 && <b>Toca <i lang="zh">敲一下</i></b>}
        </button>
        <div className="un38g-carteles" role="group" aria-label="¿Qué ha dicho? · 它说了什么？">
          {tres.map((x, i) => (
            <button key={x.zh} type="button" lang="zh" data-bien={(J.bien && x === f) || undefined} data-mal={J.mal === i || undefined} disabled={J.bien && x !== f} onClick={() => {
              if (J.bien) return;
              if (x !== f) return J.fallar(i);
              J.acertar();
              decir(f.es, 420);
            }}>
              {x.zh}
            </button>
          ))}
        </div>
      </div>
      <div className="un38g-frente">
        <p className="un38g-frase" data-voz={dicha ? f.es : undefined}>{dicha ? f.es : "· · ·"}</p>
        {J.bien ? <Recado es="¡Buen oído!" zh="听对了！" tono="bien" /> : J.mal !== null ? <Recado es="No ha dicho eso: escucha otra vez" zh="不对，再听一遍" tono="mal" /> : <Recado es={toques ? "¿Qué ha dicho?" : "Toca la campana y escucha"} zh={toques ? "它说了什么？" : "敲钟，听一听"} />}
        <div className="un38g-mandos">
          <Vueltas n={frases.length} i={J.i} bien={J.bien} />
          {J.bien ? (
            <button type="button" className="un38g-boton es-oro" onClick={seguir}>
              {J.ultima ? "Otra vez" : "Otra frase"} <i lang="zh">{J.ultima ? "再来" : "下一句"}</i> <ArrowRightIcon size={19} aria-hidden="true" />
            </button>
          ) : (
            !ver && (
              <button type="button" className="un38g-boton" onClick={() => setVer(true)}>
                <EyeIcon size={19} aria-hidden="true" /> Ver la frase <i lang="zh">看句子</i>
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
