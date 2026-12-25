// v38 · Un punto de la guía con escenas: el título sobre el paisaje, el objeto que se maneja y, debajo, la hoja para consultar.
import * as React from "react";
import { CheckIcon, PointerIcon } from "lucide-react";
import { Formula, GuiaBloques, Numeros, Rico, Zh } from "../GuiaBloques.jsx";
import { ActoAbaco } from "./Abaco.jsx";
import { ActoGenero } from "./Genero.jsx";
import { ActoY } from "./LaY.jsx";
import { ActoBaston } from "./Baston.jsx";
import { ActoCampana } from "./Campana.jsx";
import { ActoFaroles } from "./Faroles.jsx";
import { ActoGabinete } from "./Gabinete.jsx";
import { ActoLugar, ActoReloj, ActoRueda, ActoTorre } from "./Propias.jsx";
import { useMovil } from "./piezas.jsx";
import { ActoPuertas } from "./Puertas.jsx";
import { ActoTipos } from "./Tipos.jsx";

/** El paisaje del nivel, quieto detrás de todo: una imagen y unas motas de luz en CSS. No gasta en cada fotograma. */
export const Paraje = React.memo(function Paraje({ nivel }) {
  const n = ["a1", "a2", "b1", "b2"].includes(nivel) ? nivel : "a1";
  return (
    <div className="un38g-paraje" data-nivel={n} aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={`./theme/sala/${n}/fondo-movil.webp`} />
        <img src={`./theme/sala/${n}/fondo.webp`} alt="" />
      </picture>
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37 + 9) % 100}%`, top: `${(i * 23 + 30) % 80}%`, animationDelay: `${-i * 1.9}s`, animationDuration: `${9 + (i % 4) * 2.5}s` }} />
      ))}
    </div>
  );
});

const ACTOS = {
  abaco: ActoAbaco, genero: ActoGenero, y: ActoY, baston: ActoBaston, puertas: ActoPuertas, gabinete: ActoGabinete, faroles: ActoFaroles,
  tipos: ActoTipos, campana: ActoCampana, reloj: ActoReloj, rueda: ActoRueda, torre: ActoTorre, lugar: ActoLugar,
};

export const PuntoVivo = React.memo(function PuntoVivo({ p, total, unidad, leido, onMarcar, brotar }) {
  // En el teléfono, si el punto empieza con una escena, la introducción va debajo: arriba solo queda el título
  const debajo = useMovil() && Boolean(p.secciones[0]?.acto && ACTOS[p.secciones[0].acto.tipo]);
  const mandos = React.useRef(null); // el ábaco del punto: los números de la hoja lo mueven
  const alTocar = (e) => {
    const n = e.target.closest("[data-numero]")?.dataset.numero;
    if (n) mandos.current?.(Number(n));
  };
  const fila = (
    <p className="un34g-punto__n">
      <span>
        {p.n === 0 && <>{unidad} · </>}Punto {p.n + 1}
        {total > 1 && ` de ${total}`} <i lang="zh">语法点</i>
      </span>
      <button type="button" className={`un34u-leido ${leido ? "on" : ""}`} aria-pressed={leido} onClick={(e) => onMarcar(p.id, e.currentTarget)} title="Marcar como leído · 标记为已读">
        {leido ? <CheckIcon size={16} strokeWidth={3.4} aria-hidden="true" /> : <i aria-hidden="true" />}
        <em>{leido ? "Leído" : "Marcar"}</em> <span lang="zh">{leido ? "已读" : "标记"}</span>
      </button>
    </p>
  );
  const entrada = (
    <>
      {p.idea && (
        <p className="un38g-idea" data-bloque="">
          <Rico t={p.idea.es} />
          <Zh t={p.idea.zh} />
        </p>
      )}
      {p.n === 0 && (
        <p className="un38g-gesto">
          <PointerIcon size={17} aria-hidden="true" />
          <span>
            <b>Toca</b> para escuchar <i lang="zh">点击听</i> · <b>doble toque</b> para traducir <i lang="zh">双击看翻译</i>
          </span>
        </p>
      )}
    </>
  );
  return (
    <article className="un34g-punto un38g-punto" data-punto={p.n} onClick={alTocar}>
      <header data-doble="">
        {!debajo && fila}
        <h3>{p.titulo}</h3>
        <Zh t={p.zh} />
        {!debajo && entrada}
      </header>
      {p.secciones.map((s) => {
        const Acto = s.acto && ACTOS[s.acto.tipo];
        const { lista, rotulo } = s.acto || {};
        return (
          <section key={s.id} data-seccion={s.id} data-con-acto={Acto ? "" : undefined} aria-label={s.titulo || undefined}>
            {Acto && s.titulo && (
              <h4 className="un38g-titulo" data-doble="">
                {s.titulo}
                {s.regla && <span><Formula t={s.regla} /></span>}
                <Zh t={s.zh} />
              </h4>
            )}
            {Acto && (
              <Acto
                acto={s.acto}
                brotar={brotar}
                mandos={mandos}
                titulo={s.titulo || p.titulo}
                lista={
                  lista && (
                    <div className="un38g-lista" data-bloque="">
                      {rotulo && (
                        <h5 data-doble="">
                          {rotulo.es}
                          <Zh t={rotulo.zh} />
                        </h5>
                      )}
                      <Numeros items={lista.items} />
                    </div>
                  )
                }
              />
            )}
            {debajo && s === p.secciones[0] && (
              <div className="un38g-entrada" data-doble="">
                {fila}
                {entrada}
              </div>
            )}
            {(s.bloques.length > 0 || !Acto) && (
              <div className="un38g-papel">
                {!Acto && s.titulo && (
                  <h4 data-doble="">
                    {s.titulo}
                    <Zh t={s.zh} />
                  </h4>
                )}
                {!Acto && s.regla && (
                  <p className="un34g-regla">
                    <Formula t={s.regla} />
                  </p>
                )}
                <GuiaBloques bloques={s.bloques} />
              </div>
            )}
          </section>
        );
      })}
    </article>
  );
});
