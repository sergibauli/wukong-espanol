// v34 · La guía por fuera: el cartel que abre cada punto, el dintel de cada capítulo, el índice y el final.
// `portadaDe` decide qué parte de la lámina sube al cartel (título, regla y frase de entrada) y qué queda como contenido.
import * as React from "react";
import { ArrowRightIcon } from "lucide-react";
import { speak } from "../lesson/fx.js";
import { Volteable } from "../ui/Volteable.jsx";
import { EJEMPLOS, tipoLista } from "./teoria-tipos.js";
import { Luna, Nudo } from "./Adornos.jsx";
import { Rico, barras, frase, limpio, partirTitulo } from "./GuiaBloques.jsx";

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

// Un titular no deja solas en una línea las palabras cortas: «de superioridad», «- TÚ (informal)»
export const titular = (s) =>
  barras(
    limpio(s)
      .split(/\s+/)
      .reduce((v, w) => {
        const previa = v[v.length - 1];
        if (previa && /(^|\u00a0)\S{1,3}$/.test(previa) && previa.length + w.length < 17) v[v.length - 1] = `${previa}${/[-–]$/.test(previa) ? "\u2060" : ""}\u00a0${w}`;
        else v.push(w);
        return v;
      }, [])
      .join(" "),
  );

// Ancho, en «em», de lo más largo que no se puede partir: una «m» ocupa casi el triple que una «i»
const ANCHOS = [[/[mwMW]/, 1], [/\p{Lu}/u, 0.76], [/[fijlrtíï\s.,:;¡!()/-]/, 0.42]];
export const LARGA = (s) => Math.max(...titular(s).split(/[ \u200b]+/).map((w) => [...w].reduce((n, l) => n + (ANCHOS.find(([r]) => r.test(l))?.[1] ?? 0.65), 0))).toFixed(2);

/** Portada de un punto: un cartel de cine. El título en oro, enorme, y Wukong: en la puerta de luna los puntos impares; al otro lado, de cerca y ante un abanico, los pares. */
export function Portada({ t, dice, tipo, n }) {
  const letras = limpio(t.titulo).length;
  const saludo = dice?.es || "¡Vamos a verlo juntos!";
  return (
    <header className="un34t-portada" data-comp={n % 2 ? "abanico" : "luna"} data-tipo={tipo} data-largo={letras > 44 ? "3" : letras > 26 ? "2" : "1"} data-doble="" style={{ "--p": LARGA(t.titulo) }}>
      <div className="un34t-heroe" aria-hidden="true">
        {n % 2 ? <span className="un34t-telon abanico" /> : <Luna />}
        <img className="un34t-portada__mono" src="./theme/bienvenida/mono.webp" alt="" />
      </div>
      <div className="un34t-rotulo">
        {n !== null && (
          <p className="un34t-portada__punto">
            Punto <b>{n + 1}</b>
          </p>
        )}
        <h3>{titular(t.titulo)}</h3>
        {t.tituloChino && (
          <p className="un34t-rotulo__zh zhx" lang="zh">
            {limpio(t.tituloChino)}
          </p>
        )}
        <div className="un34t-presenta">
          <Volteable as="p" cara="un34t-portada__dice" onToque={() => speak(limpio(saludo))} es={<Rico t={saludo} />} zh={dice ? (dice.zh ? limpio(dice.zh) : null) : "我们一起来看看吧！"} />
        </div>
      </div>
    </header>
  );
}

// Quién acompaña a cada capítulo. Cambia de uno a otro, y uno de cada tres va sin nadie: si saliera siempre, dejaría de verse
const PAREJAS = [["chico", "rosa"], ["estudiante", "senora"], ["senor", "azul"], ["vendedor", "dependienta"]];
export const parejaDe = (semilla) => PAREJAS[semilla % PAREJAS.length];
// De medio cuerpo o de cuerpo entero («lejos»), para que las caras salgan a la misma escala
const TELONES = ["abanico", "luna", "biombo"];
const REPARTO = [["maestro", "lejos"], ["azul", "cerca"], ["vendedor", "lejos"], ["dependienta", "cerca"], ["senor", "lejos"]];
function acompanante(tipo, semilla) {
  if (tipo === "frases" || TELONES[semilla % 3] !== "luna") return null;
  const [quien, plano] = REPARTO[semilla % REPARTO.length];
  return [plano, `./dialogo/pj-${quien}.webp`];
}

/** Final de la guía: el pabellón del nivel, sobre su peana de laca, abre las puertas a la sala siguiente. */
export function FinGuia({ nivel, siguiente }) {
  return (
    <footer className="un34t-fin" data-doble="">
      <div className="un34t-fin__pabellon" aria-hidden="true">
        <Luna />
        <img src={`./theme/ruta/pabellones/${nivel.toUpperCase()}-abierto.webp`} alt="" loading="lazy" />
      </div>
      <div className="un34t-peana">
        <Nudo />
        <div>
          <h3>¡Explicación completa!</h3>
          <p>Ahora te espera la siguiente sala: {siguiente.es}</p>
          <p className="zhx" lang="zh">
            讲解完成！下一站：{siguiente.zh}
          </p>
        </div>
        <Nudo />
      </div>
    </footer>
  );
}

// «Quita la -AR, añade -A», «verbo IR + a + infinitivo»: cada parte de la regla es una pieza
function Formula({ t }) {
  if (/\s\+\s/.test(t))
    return t.split(/(\s\+\s)/).map((x, i) =>
      i % 2 ? (
        <i key={i} className="une">
          {" + "}
        </i>
      ) : (
        <b key={i} className={/\p{L}{3}\s*\/\s*\p{L}{3}/u.test(x) ? "pila" : ""}>
          {/\p{L}{3}\s*\/\s*\p{L}{3}/u.test(x)
            ? x.split("/").map((y, k) => (
                <span key={k}>
                  {k > 0 && <span className="un34t-solo-voz"> / </span>}
                  {y.trim()}
                </span>
              ))
            : x.trim()}
        </b>
      ),
    );
  // En una sola pieza, para que una palabra citada siga en su renglón
  if (!/(^|\s)-\p{Lu}/u.test(t))
    return (
      <span>
        <Rico t={t} />
      </span>
    );
  return t.split(", ").map((tramo, k) => (
    <span key={k} className="grupo">
      {k > 0 && (
        <i className="une">
          <span className="un34t-solo-voz">, </span>
          <ArrowRightIcon strokeWidth={3} aria-hidden="true" />
        </i>
      )}
      {tramo.split(/(-\p{Lu}+(?:\/-\p{Lu}+)*)/u).map((x, i) =>
        i % 2 ? (
          <b key={i} className={k ? "pone" : "quita"}>
            {x}
          </b>
        ) : (
          x.trim() && <span key={i}>{x}</span>
        ),
      )}
    </span>
  ));
}


/** Escena que abre un capítulo: un telón (abanico, puerta de luna o biombo), el título y la regla, que es la protagonista. */
export function CabeceraCapitulo({ p, n, titulo, semilla }) {
  // Su lugar entre todos los capítulos de la clase: así nunca salen dos telones iguales seguidos
  const cab = React.useRef(null);
  const [orden, setOrden] = React.useState(semilla);
  React.useLayoutEffect(() => {
    setOrden([...cab.current.closest(".un34t-lectura").querySelectorAll(".un34t-cap__cab")].indexOf(cab.current));
  }, [semilla]);
  const quien = acompanante(p.tipo, orden);
  const telon = TELONES[orden % 3];
  const zh = titulo ? p.zh : "开始";
  // «Usos principales de POR»: la palabra que se estudia, en grande
  const clave = !p.regla && !titulo && (limpio(p.titulo).match(/(?<!\p{L})\p{Lu}{2,9}(?!\p{L})/u) || [])[0];
  return (
    <header ref={cab} className="un34t-cap__cab" data-doble="" data-telon={telon} data-largo={titulo && limpio(titulo).length > 34 ? "" : undefined} data-pieza={p.regla ? "regla" : clave ? "clave" : titulo ? undefined : "nada"}>
      <span className={`un34t-telon ${telon}`} aria-hidden="true">
        {telon === "luna" && <Luna />}
      </span>
      <div className="un34t-cap__dintel">
        <span className="un34t-cap__num" translate="no" aria-hidden="true">
          {n + 1}
        </span>
        <div>
          <h4 style={{ "--p": LARGA(titulo || "Para empezar") }}>{titular(titulo || "Para empezar")}</h4>
          {zh && (
            <p className="zhx" lang="zh">
              {limpio(zh)}
            </p>
          )}
        </div>
        {quien && (
          <span className={`un34t-cap__quien ${quien[0]}`} aria-hidden="true">
            <img src={quien[1]} alt="" loading="lazy" />
          </span>
        )}
      </div>
      {clave && (
        <p className="un34t-cap__clave" style={{ "--p": clave.length }} aria-hidden="true">
          {clave}
        </p>
      )}
      {p.regla && (
        <p className="un34t-cap__regla" style={{ "--p": p.regla.length }}>
          <Formula t={p.regla} />
        </p>
      )}
    </header>
  );
}

/** Hilo de las pantallas anchas: una moneda por capítulo; el nombre sale al pasar por encima o al llegar con el teclado. */
export function Guia({ caps, actual, onIr }) {
  if (caps.length < 2) return null;
  const aqui = caps.indexOf(actual);
  const nombre = (c) => (c.p.titulo === c.t.titulo ? "Para empezar" : c.p.titulo);
  return (
    <nav className="un34t-guia" aria-label="Índice del punto · 本节目录">
      <ol>
        {caps.map((c, i) => (
          <li key={c.id} className={i < aqui ? "hecho" : ""}>
            <button type="button" aria-label={`${c.num + 1}. ${nombre(c)}`} aria-current={c === actual ? "true" : undefined} onClick={() => onIr(c)}>
              <span aria-hidden="true">{c.num + 1}</span>
              <b aria-hidden="true">{nombre(c)}</b>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
