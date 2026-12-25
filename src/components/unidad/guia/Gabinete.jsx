// v38 · Vocabulario con cosas que se abren: el chino en la etiqueta y, al tocar, la palabra. Primero se piensa y luego se abre.
// Con comida, ropa o casa, cada palabra lleva su objeto (escenarios.js, Escaparate.jsx); con lo demás, el mueble de boticario (百子柜).
import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon, SwordsIcon, XIcon } from "lucide-react";
import { sfx } from "../../lesson/fx.js";
import { Hueco } from "./Escaparate.jsx";
import { TEXTOS, escenarioDe } from "./escenarios.js";
import { Img, Recado, Vueltas, barajar, useBajito, useMovil, useTumbado } from "./piezas.jsx";
import { suena } from "./sonidos.js";
import { useVoz } from "./useVoz.js";

const RONDAS = 3, SON = { casa: "puerta", ropa: "salto" };
// En el teléfono el mueble tiene que caber con sus botones: menos cajones por hoja, y más hojas
const partir = (cuerpos, topeDe) =>
  cuerpos.flatMap((c) => {
    const n = Math.ceil(c.items.length / topeDe(c)), cada = Math.ceil(c.items.length / n);
    return Array.from({ length: n }, (_, i) => ({ ...c, items: c.items.slice(i * cada, (i + 1) * cada) }));
  });
export function ActoGabinete({ acto, brotar, titulo }) {
  const movil = useMovil(), bajito = useBajito(), tumbado = useTumbado();
  const cuerpos = React.useMemo(() => partir(acto.cuerpos.map((c) => ({ ...c, lugar: escenarioDe(c.items) })), (c) => (bajito ? 4 : movil || (tumbado && c.lugar) ? 6 : 8)), [acto, movil, bajito, tumbado]);
  const [pagina, setQ] = React.useState(0);
  const q = Math.min(pagina, cuerpos.length - 1);
  const [abiertos, setAbiertos] = React.useState([]); // «cuerpo-cajón»
  const [reto, setReto] = React.useState(null); // { lista, van, bien, mal, veces }
  const decir = useVoz();
  const reloj = React.useRef(0);
  const caja = React.useRef(null);
  React.useEffect(() => () => clearTimeout(reloj.current), []);
  const c = cuerpos[q], lugar = c.lugar;
  const T = TEXTOS[lugar?.tema || "cajones"];
  const columnas = lugar && tumbado && c.items.length === 4 ? 4 : lugar && movil ? (c.items.length === 4 || c.items.length < 3 ? 2 : 3) : movil ? 2 : tumbado || [3, 5, 6].includes(c.items.length) ? 3 : 4;
  const VUELTAS = Math.min(RONDAS, c.items.length);
  const pide = reto && reto.van < VUELTAS ? c.items[reto.lista[reto.van]] : null;
  const abierto = (i) => (reto ? reto.lista.slice(0, reto.van + (reto.bien ? 1 : 0)).includes(i) : abiertos.includes(`${q}-${i}`));

  const tocar = (i) => {
    const x = c.items[i];
    if (!reto) {
      const id = `${q}-${i}`;
      suena(SON[lugar?.tema] || "cajon");
      if (abiertos.includes(id)) return setAbiertos(abiertos.filter((a) => a !== id));
      setAbiertos([...abiertos, id]);
      return decir(x.es, 260);
    }
    if (!pide || reto.bien) return;
    if (x.zh !== pide.zh) {
      suena("no");
      return setReto({ ...reto, mal: i, veces: reto.veces + 1 });
    }
    suena(SON[lugar?.tema] || "cajon");
    sfx("ok");
    const r = caja.current.getBoundingClientRect();
    brotar?.("fiesta", r.left + r.width / 2, r.top + r.height / 2);
    // Dos cajones con el mismo chino valen los dos: se abre el que se ha tocado
    const lista = reto.lista.map((v, k) => (k === reto.van ? i : v));
    setReto({ ...reto, lista, bien: true, mal: null });
    reloj.current = setTimeout(() => {
      const van = reto.van + 1;
      setReto({ lista, van, bien: false, mal: null, veces: 0 });
      if (van < VUELTAS) decir(c.items[lista[van]].es, 200);
    }, 1700);
  };
  const empezar = () => {
    const lista = barajar(c.items.map((_, i) => i), `${Date.now()}`).slice(0, VUELTAS);
    setReto({ lista, van: 0, bien: false, mal: null, veces: 0 });
    decir(c.items[lista[0]].es, 260);
  };
  const salir = () => {
    clearTimeout(reloj.current);
    setReto(null);
  };
  const ir = (d) => {
    salir();
    setQ((q + d + cuerpos.length) % cuerpos.length);
    suena(SON[lugar?.tema] || "cajon");
  };
  const vistos = abiertos.filter((a) => a.startsWith(`${q}-`)).length;
  return (
    <div className="un38g-acto" data-acto="gabinete" data-lugar={lugar?.tema}>
      {lugar ? (
        <div className="un38e-mueble" data-tema={lugar.tema} ref={caja}>
          <div className="un38g-cajones un38e-filas" key={q}>
            {Array.from({ length: Math.ceil(c.items.length / columnas) }, (_, f) => (
              <div key={f} className="un38e-fila" style={{ "--col": columnas }}>
                {c.items.slice(f * columnas, (f + 1) * columnas).map((x, k) => {
                  const i = f * columnas + k, on = abierto(i);
                  return (
                    <button key={x.es} type="button" style={{ "--i": i }} data-abierto={on || undefined} data-mal={reto?.mal === i || undefined} aria-expanded={on} aria-label={on ? `${x.es}, ${x.zh}` : `${T.nombre}: ${x.zh}`} onClick={() => tocar(i)}>
                      <Hueco key={reto?.mal === i ? reto.veces : 0} tema={lugar.tema} objeto={lugar.objetos[x.es]} x={x} on={on} />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="un38g-mueble" ref={caja}>
          <div className="un38g-cajones" key={q} data-n={c.items.length}>
            {c.items.map((x, i) => {
              const on = abierto(i);
              return (
                <button key={x.es} type="button" data-abierto={on || undefined} data-mal={reto?.mal === i || undefined} aria-expanded={on} aria-label={on ? `${x.es}, ${x.zh}` : `Cajón: ${x.zh}`} onClick={() => tocar(i)}>
                  <span className="un38g-cajon" key={reto?.mal === i ? reto.veces : 0}>
                    {!on && <em lang="zh" data-largo={x.zh.length > 5 || undefined}>{x.zh}</em>}
                    {on && (
                      <span className="un38g-fuera">
                        <Img n="cajon-fuera" loading="eager" />
                        <b data-largo={x.es.length > 12 || undefined}>{x.es.replace(/\//g, "/\u200b")}</b>
                        <em lang="zh" data-largo={x.zh.length > 5 || undefined}>{x.zh}</em>
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
            {/* El hueco que sobra lleva un cajón de adorno, para que el mueble quede entero */}
            {Array.from({ length: (columnas - (c.items.length % columnas)) % columnas }, (_, i) => (
              <span key={i} className="un38g-cajon es-adorno" aria-hidden="true"><em lang="zh">福</em></span>
            ))}
          </div>
        </div>
      )}
      <div className="un38g-frente">
        {pide ? (
          <>
            <p className="un38g-frase" data-voz={pide.es}>{pide.es}</p>
            {reto.bien ? <Recado es="¡Ese es!" zh="对了！" tono="bien" /> : reto.mal !== null ? <Recado es={T.no[0]} zh={T.no[1]} tono="mal" /> : <Recado es={T.pregunta[0]} zh={T.pregunta[1]} />}
          </>
        ) : reto ? (
          <Recado es="¡Reto superado!" zh="挑战成功！" tono="bien" />
        ) : (
          <>
            {c.t && c.t !== titulo && <p className="un38g-rotulo">{c.t}</p>}
            {vistos ? <Recado es={`${vistos} de ${c.items.length} ${T.vistos[0]}`} zh={T.vistos[1]} /> : <Recado es={T.abre[0]} zh={T.abre[1]} />}
          </>
        )}
        <div className="un38g-mandos">
          {reto ? (
            <>
              <Vueltas n={VUELTAS} i={reto.van} bien={reto.bien} />
              <button type="button" className="un38g-boton" onClick={salir}>
                <XIcon size={19} aria-hidden="true" /> Salir del reto <i lang="zh">退出</i>
              </button>
            </>
          ) : (
            <>
              {cuerpos.length > 1 && (
                <button type="button" className="un38g-boton es-redondo" aria-label={T.antes} onClick={() => ir(-1)}>
                  <ChevronLeftIcon size={24} strokeWidth={2.6} />
                </button>
              )}
              <button type="button" className="un38g-boton es-oro" onClick={empezar}>
                <SwordsIcon size={19} aria-hidden="true" /> Reto <i lang="zh">挑战</i>
              </button>
              {cuerpos.length > 1 && (
                <>
                  <button type="button" className="un38g-boton es-redondo" aria-label={T.mas} onClick={() => ir(1)}>
                    <ChevronRightIcon size={24} strokeWidth={2.6} />
                  </button>
                  <span className="un38g-cuenta">{q + 1} / {cuerpos.length}</span>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
