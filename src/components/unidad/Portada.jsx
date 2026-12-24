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
  entrada();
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

export function Portada({ p, l, nivel }) {
  const punto = p.titulo === l.t.titulo ? null : l.t.titulo;
  return (
    <header className={`un34t-portada ${p.dice ? "habla" : ""}`} data-tipo={p.tipo} data-doble="">
      <img className="un34t-portada__mundo" src={`./theme/mundos/${nivel}-fondo.webp`} alt="" aria-hidden="true" />
      <div className="un34t-portada__txt">
        {punto && <p className="un34t-portada__punto">{punto}</p>}
        <h3>{p.titulo}</h3>
        {p.zh && (
          <p className="zhx" lang="zh">
            {limpio(p.zh)}
          </p>
        )}
        {p.regla && (
          <p className="un34t-portada__regla">
            <Rico t={p.regla} />
          </p>
        )}
      </div>
      {p.dice && <Volteable as="p" cara="un34t-portada__dice" es={<Rico t={p.dice.es} />} zh={p.dice.zh ? limpio(p.dice.zh) : null} />}
      <img className="un34t-portada__mono" src="./theme/bienvenida/mono.webp" alt="" aria-hidden="true" />
    </header>
  );
}
