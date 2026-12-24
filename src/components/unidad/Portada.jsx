// v34 · Panel que abre cada lámina de la guía: Wukong presenta el apartado delante del mundo del nivel.
// `portadaDe` decide qué parte de la lámina sube al panel (título, regla y frase de entrada) y qué queda como contenido.
import * as React from "react";
import { Volteable } from "../ui/Volteable.jsx";
import { EJEMPLOS, tipoLista } from "./teoria-tipos.js";
import { Rico, frase, limpio, partirTitulo } from "./GuiaBloques.jsx";

const AVISOS = { note: "Ojo", tip: "Consejo", error: "Error típico" };

export function portadaDe(l) {
  if (!l.bloques) return { titulo: "Ejemplos", zh: "例句", tipo: "frases", resto: [] };
  const resto = [...l.bloques];
  let dice = null;
  const entrada = () => {
    const [b, z] = resto[0] || [];
    if (!dice && b && resto.length > 1 && ((b.type === "p" && b.text.length <= 150) || (b.type === "h" && b.nivel === 2 && b.text.length > 24 && resto[1]?.[0].type === "h"))) {
      dice = { es: b.text, zh: z?.text };
      resto.shift();
    }
  };
  if (l.primera) entrada();
  let titulo = null;
  let regla = null;
  let zh = null;
  const suya = resto[0]?.[0].type === "h" && resto.length > 1;
  const cab = suya ? resto.shift() : l.titulo;
  // «En español usamos diferentes saludos según el momento del día:» no es un título: lo dice Wukong
  if (suya && l.primera && !dice && cab[0].nivel === 2 && cab[0].text.length > 32) dice = { es: cab[0].text, zh: cab[1]?.text };
  else if (cab) {
    [titulo, regla] = partirTitulo(cab[0].text);
    zh = cab[1]?.text;
  }
  // En los demás capítulos la frase de entrada se queda en el texto: ahí no hay portada que la diga
  if (l.primera) entrada();
  const b = resto.find(([x]) => x.type !== "h")?.[0];
  const aviso = AVISOS[b?.type];
  if (!titulo && !l.primera && aviso) titulo = b.titulo ? frase(b.titulo) : aviso;
  // El aviso que da título a la portada no lo repite dentro
  if (aviso && resto[0]?.[0] === b && titulo === (b.titulo ? frase(b.titulo) : aviso)) resto[0] = [{ ...b, titulado: true }, resto[0][1]];
  const enEjemplos = EJEMPLOS.test(cab?.[0].text || "") || l.enEjemplos;
  const tipo = !b ? "regla" : aviso ? b.type : b.type === "list" ? b.tipo || tipoLista(b, enEjemplos) : b.type;
  return { titulo: titulo || l.t.titulo, zh: titulo ? zh : l.t.tituloChino, regla, dice, tipo, resto };
}

/** En pantallas anchas el mundo del nivel llena la sala entera y cambia de luz según lo que se explica. */
export function Escena({ nivel, tipo }) {
  return (
    <div className="un34t-escena" data-tipo={tipo} aria-hidden="true">
      <img src={`./theme/mundos/${nivel}-fondo.webp`} alt="" />
      <img src={`./theme/mundos/${nivel}-cerca.webp`} alt="" />
    </div>
  );
}

/** Portada de un punto de gramática, dentro del pergamino: título y lo que Wukong dice para empezar. */
export function Portada({ t, dice, tipo, n, nivel }) {
  return (
    <header className="un34t-portada" data-tipo={tipo} data-doble="">
      <img className="un34t-portada__mundo" src={`./theme/mundos/${nivel}-fondo.webp`} alt="" aria-hidden="true" />
      <div className="un34t-portada__txt">
        {n !== null && <p className="un34t-portada__punto">Punto {n + 1}</p>}
        <h3>{t.titulo}</h3>
        {t.tituloChino && (
          <p className="zhx" lang="zh">
            {limpio(t.tituloChino)}
          </p>
        )}
        {dice && <Volteable as="p" cara="un34t-portada__dice" es={<Rico t={dice.es} />} zh={dice.zh ? limpio(dice.zh) : null} />}
      </div>
      <img className="un34t-portada__mono" src="./theme/bienvenida/mono.webp" alt="" aria-hidden="true" />
    </header>
  );
}

/** Título de un capítulo: número, nombre y, si la hay, la regla en una línea. */
export function CabeceraCapitulo({ p, n, titulo }) {
  if (!titulo && !p.regla) return null;
  return (
    <header className="un34t-cap__cab" data-doble="">
      <span className="un34t-cap__num" translate="no" aria-hidden="true">
        {n + 1}
      </span>
      <div>
        {titulo && <h4>{titulo}</h4>}
        {titulo && p.zh && (
          <p className="zhx" lang="zh">
            {limpio(p.zh)}
          </p>
        )}
        {p.regla && (
          <p className="un34t-cap__regla">
            <Rico t={p.regla} />
          </p>
        )}
      </div>
    </header>
  );
}

/** Columna fija de las pantallas anchas: qué punto se lee, sus capítulos y Wukong. */
export function Guia({ caps, actual, onIr }) {
  return (
    <aside className="un34t-guia" aria-label="Índice del punto · 本节目录">
      <h3>{actual.t.titulo}</h3>
      {caps.length > 1 && (
        <ol>
          {caps.map((c) => (
            <li key={c.id}>
              <button type="button" aria-current={c === actual ? "true" : undefined} onClick={() => onIr(c)}>
                <span aria-hidden="true">{c.num + 1}</span>
                <b>{c.p.titulo === c.t.titulo ? "Para empezar" : c.p.titulo}</b>
              </button>
            </li>
          ))}
        </ol>
      )}
      <img src="./theme/bienvenida/mono.webp" alt="" aria-hidden="true" />
    </aside>
  );
}
