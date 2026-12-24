// Los tres modelos navideños, en una fila en la portada de exámenes modelo (en cada nivel son un filtro y una cinta de MesaModelos). Solo en temporada y con la decoración puesta.
import * as React from "react";
import { Link } from "react-router";
import { SnowflakeIcon } from "lucide-react";
import { AVISO_QUITAR, navidadActiva } from "../navidad/Navidad.jsx";
import { useMarcoApp } from "../layout/marco.js";
import { TITULOS } from "../../data/oficial/titulos.js";
import { Emblema } from "./EmblemasModelo.jsx";

export const MODELOS_NAVIDAD = [["A1", 24], ["A1", 25], ["A2", 25]];

export function FilaNavidad() {
  const marcoApp = useMarcoApp(); // con la barra superior, la decoración se quita desde su botón
  const [activa, setActiva] = React.useState(navidadActiva);
  if (!activa) return null;
  return (
    <section className="de34o-nav" aria-label="Exámenes de Navidad · 圣诞模拟题">
      <h2>
        Navidad <span lang="zh">圣诞</span>
      </h2>
      <ul>
        {MODELOS_NAVIDAD.map(([n, id]) => {
          const t = TITULOS[`${n}-${id}`];
          return (
            <li key={`${n}${id}`}>
              <Link to={`/oficial/${n}/${id}`}>
                <Emblema e={t.e} size={24} />
                <span>
                  <b>{n}</b> {t.es} <span lang="zh">{t.zh}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {!marcoApp && (
        <button type="button" aria-label="Quitar la decoración de Navidad · 关闭圣诞装饰" title="Quitar la decoración · 关闭装饰" onClick={() => (window.dispatchEvent(new Event(AVISO_QUITAR)), setActiva(false))}>
          <SnowflakeIcon size={20} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
