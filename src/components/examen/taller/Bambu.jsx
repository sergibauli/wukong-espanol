import * as React from "react";
import { ArrowRightIcon, LightbulbIcon, TriangleAlertIcon, Volume2Icon } from "lucide-react";
import { Link } from "react-router";
import { Rollo, Zh } from "../nueva/Marco.jsx";
import { decir } from "../../../lib/decirPractica.js";

// Gramática del nivel: tiras de bambú atadas (竹简) para elegir el tema y el pergamino para leerlo.
export function Bambu({ temas, actual, onIr }) {
  const t = temas[actual] || temas[0];
  const hoja = React.useRef(null);
  const tiras = React.useRef(null);
  React.useLayoutEffect(() => {
    if (hoja.current) hoja.current.scrollTop = 0;
    const el = tiras.current?.querySelector('[aria-current="true"]');
    const c = tiras.current;
    if (!el) return;
    if (c.scrollWidth > c.clientWidth + 4) c.scrollLeft = el.offsetLeft - (c.clientWidth - el.offsetWidth) / 2;
    else if (el.offsetTop < c.scrollTop || el.offsetTop + el.offsetHeight > c.scrollTop + c.clientHeight) c.scrollTop = el.offsetTop - 40;
  }, [actual]);
  if (!t) return null;
  return (
    <>
      <nav className="pr36-tiras" ref={tiras} aria-label="Temas de gramática · 语法点">
        {temas.map((x, i) => (
          <button key={x.id} type="button" aria-current={x === t ? "true" : undefined} onClick={() => onIr(i)}>
            <b>{x.title}</b> <Zh>{x.titleCn}</Zh>
          </button>
        ))}
      </nav>
      <div className="de34n-centro pr36-leccion">
        <Rollo key={t.id} hojaRef={hoja} role="region" aria-label={`${t.title} · ${t.titleCn}`}>
          <div className="pr36-tema">
            <div>
              <small>{t.level}</small>
              <h2>{t.title} <Zh>{t.titleCn}</Zh></h2>
              {t.explanationCn && <p lang="zh-CN" className="zh">{t.explanationCn}</p>}
              {t.explanation && <p lang="es">{t.explanation}</p>}
              <Link to="/gramatica">Toda la gramática <Zh>完整语法</Zh> <ArrowRightIcon size={17} aria-hidden="true" /></Link>
            </div>
            <div>
              <h3>Ejemplos <Zh>例句</Zh></h3>
              <ul>
                {(t.examples || []).map((e) => (
                  <li key={e.es}>
                    <button type="button" onClick={() => decir(e.es)} aria-label={`Escuchar · 听: ${e.es}`}><Volume2Icon size={20} aria-hidden="true" /></button>
                    <p lang="es">{e.es} <Zh>{e.zh}</Zh></p>
                  </li>
                ))}
              </ul>
              {t.commonError && <p className="pr36-ojo mal"><TriangleAlertIcon size={20} aria-hidden="true" /><span>{t.commonError} <Zh>{t.commonErrorCn}</Zh></span></p>}
              {t.tip && <p className="pr36-ojo bien"><LightbulbIcon size={20} aria-hidden="true" /><span>{t.tip} <Zh>{t.tipCn}</Zh></span></p>}
            </div>
          </div>
        </Rollo>
      </div>
    </>
  );
}
