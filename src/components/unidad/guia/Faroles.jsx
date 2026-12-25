// v38 · Acertijos de farol (灯谜): la explicación es el acertijo y la respuesta está escrita en la seda. Acertar enciende el farol.
import * as React from "react";
import { ArrowRightIcon } from "lucide-react";
import { Rico, Zh } from "../GuiaBloques.jsx";
import { Img, Recado, Vueltas, barajar, useRondas } from "./piezas.jsx";
import { useVoz } from "./useVoz.js";

const igual = (a, b) => {
  const [p, q] = [a, b].map((t) => t.toLowerCase().replace(/[^\p{L}]+/gu, " ").trim());
  return p.startsWith(q) || q.startsWith(p);
};

export function ActoFaroles({ acto, brotar }) {
  const { items } = acto;
  const J = useRondas(items.length, brotar);
  const decir = useVoz();
  const x = items[J.i];
  // Tres faroles: el suyo y otros dos de la misma lista, nunca uno con la misma explicación («¡Perdón!» y «¡Perdón! Fue sin querer»)
  const tres = React.useMemo(() => {
    const otros = items.length > 3 ? barajar(items.filter((y) => y !== x && !igual(y.d, x.d)), x.t).slice(0, 2) : items.filter((y) => y !== x);
    return items.length > 3 ? barajar([x, ...otros], x.d) : items;
  }, [items, x]);
  const malo = J.mal !== null && tres[J.mal];
  return (
    <div className="un38g-acto" data-acto="faroles">
      <div className="un38g-escena" ref={J.caja}>
        {tres.map((y, i) => {
          const luz = J.bien && y === x;
          return (
            <button key={y.t} type="button" className="un38g-farol" data-luz={luz || undefined} data-mal={J.mal === i || undefined} style={{ "--i": i }} aria-label={`Farol: ${y.t}`} onClick={() => {
              if (J.bien) return decir(y.t, 120);
              if (y !== x) return J.fallar(i);
              J.acertar();
              decir(y.t, 380);
            }}>
              <span key={J.mal === i ? J.veces : 0}>
                <Img n="farol-noche" />
                <Img n="farol-luz" />
                <b data-largo={y.t.length > 22 ? 3 : y.t.length > 13 ? 2 : undefined}>{y.t}</b>
              </span>
            </button>
          );
        })}
      </div>
      <div className="un38g-frente">
        <p className="un38g-acertijo" key={J.i} data-doble="">
          <Rico t={x.d[0].toUpperCase() + x.d.slice(1)} />
          <Zh t={x.zh} />
        </p>
        {J.bien ? (
          <Recado es={x.t} zh="点亮了！" tono="bien" />
        ) : malo ? (
          <Recado es={`«${malo.t}» es otro:`} zh="这是另一个" tono="mal">
            <span className="un38g-otro">{malo.d}</span>
          </Recado>
        ) : (
          <Recado es="¿Qué farol lo dice?" zh="猜灯谜：是哪盏灯？" />
        )}
        <div className="un38g-mandos">
          <Vueltas n={items.length} i={J.i} bien={J.bien} />
          {J.bien && (
            <button type="button" className="un38g-boton es-oro" onClick={J.seguir}>
              {J.ultima ? "Otra vez" : "Otro farol"} <i lang="zh">{J.ultima ? "再来" : "下一盏"}</i> <ArrowRightIcon size={19} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
