// v30 · Contenido de la Guía con jerarquía de estudio. Cada bloque de teoría se clasifica y se pinta a su manera:
//   vocabulario → platos de porcelana con dibujo, o fichas de mahjong · «comer → ¡Come!» → de la seda a la laca, con lo que cambia marcado
//   «"Buenos días" se usa…» y «término: definición» → rollo colgado: la expresión en seda y debajo su uso
//   frases/ejemplos → bocadillos con audio · conjugaciones «hable, hables…» → botica, un cajón por persona
//   listas numeradas → escalera · resto → tablillas de bambú atadas, con las expresiones citadas resaltadas
//   tablas → celosía con greca · notas/errores/consejos → placas de laca «Ojo · 注意»
// La traducción china sale del texto chino de la teoría («perro = 狗»). Doble toque → cara china (Volteable).
import * as React from "react";
import { ArrowRightIcon, CheckIcon, LightbulbIcon, TriangleAlertIcon, Volume2Icon } from "lucide-react";
import { Volteable } from "../ui/Volteable.jsx";
import { speak } from "../lesson/fx.js";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { emojiDe } from "./emojiPalabra.js";
import { columnas, EJEMPLOS, esConj, limpio, tipoLista } from "./teoria-tipos.js";

const HAN = /\p{Script=Han}/u;
const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu;
export const NUM_ZH = ["壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖", "拾", "拾壹", "拾贰", "拾叁", "拾肆", "拾伍"];

// Las barras («adjetivo/adverbio») dejan partir la línea
export const barras = (s) => s.replace(/(\p{L})\/(?=\p{L})/gu, "$1/\u200b");
// La palabra más larga de un texto, para dar a la letra el tamaño que la deja entera
const larga = (s) => Math.max(...s.split(/[\s/]+/).map((w) => w.length));

// Texto con **negritas** y pronunciación «(VEIN-te)» resaltadas (sin emojis)
export function Rico({ t }) {
  const partes = barras(String(t ?? "").replace(EMOJI, ""))
    .split(/(\*\*[^*]+\*\*|«[^»]+»|"[^"]+"|“[^”]+”|\([A-Za-zÁÉÍÓÚÑáéíóúñ-]*[A-ZÁÉÍÓÚÑ]{2,}[A-Za-zÁÉÍÓÚÑáéíóúñ-]*\))/g);
  return partes.map((p, i) =>
    /^\*\*.+\*\*$/.test(p) ? (
      <strong key={i} className="ud-marca">
        {p.slice(2, -2)}
      </strong>
    ) : /^[«"“].+[»"”]$/.test(p) ? (
      <q key={i} className="un34t-cita">
        {p.slice(1, -1)}
      </q>
    ) : /^\(.*-.*\)$|^\([A-ZÁÉÍÓÚÑ-]+\)$/.test(p) ? (
      <span key={i} className="ud-pron">
        {p}
      </span>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    ),
  );
}

export { limpio };
const sinParentesis = (s) => limpio(s).replace(/\s*[（(][^）)]*[）)]\s*/g, " ").trim();
const clave = (s) =>
  sinParentesis(s)
    .toLowerCase()
    .replace(/[«»"“”.,;:!?¡¿…]/g, "")
    .replace(/\s+/g, " ")
    .trim();
// «Mascotas comunes» en vez de «MASCOTAS COMUNES»
const PROPIOS = /(?<![\p{L}])(españa|méxico|argentina|colombia|perú|china|madrid|barcelona|sevilla|pekín|américa|europa|navidad)(?![\p{L}])/gu;
export const frase = (s) => {
  const t = limpio(s);
  const sinNotas = t.replace(/\([^)]*\)/g, "");
  return t.length > 3 && sinNotas === sinNotas.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(sinNotas) ? t.charAt(0) + t.slice(1).toLowerCase().replace(PROPIOS, (n) => n[0].toUpperCase() + n.slice(1)) : t;
};

// Traducción de un punto chino: «perro = 狗» → 狗 · «ladrar（狗）= 叫» → 叫（狗） · «我希望…» → tal cual
function traducir(zi) {
  const raw = limpio(zi?.raw ?? (zi ? (zi.def ? `${zi.term} = ${zi.def}` : zi.term) : ""));
  if (!raw || !HAN.test(raw)) return { k: "", tr: "" };
  const m = raw.match(/^(.*?)\s*[=＝→]\s*(.*)$/u);
  if (m && HAN.test(m[2]) && !HAN.test(sinParentesis(m[1]))) {
    const nota = (m[1].match(/[（(]([^）)]*\p{Script=Han}[^）)]*)[）)]/u) || [])[1];
    return { k: clave(m[1]), tr: nota && !m[2].includes(nota) ? `${m[2]}（${nota}）` : m[2] };
  }
  const lat = raw.match(/^([A-Za-zÁÉÍÓÚÑÜáéíóúñü¿¡'\s/,-]{2,}?)\s*[（(:：]?\s*(\p{Script=Han}.*)$/u);
  if (lat && /[a-z]/i.test(lat[1])) return { k: clave(lat[1]), tr: lat[2].replace(/[）)]$/, "") };
  return { k: "", tr: raw };
}
export function traducciones(esItems = [], zhItems = []) {
  const zs = zhItems.map(traducir);
  const mapa = new Map(zs.filter((z) => z.k).map((z) => [z.k, z.tr]));
  return esItems.map((x, i) => mapa.get(clave(x.raw ?? x.term)) || mapa.get(clave(x.term)) || (zs[i] && (!zs[i].k || zhItems.length === esItems.length) ? zs[i].tr : ""));
}

const PERSONAS = ["yo", "tú", "él / ella / usted", "nosotros", "vosotros", "ellos / ustedes"];

// ---------- Piezas ----------
function Altavoz() {
  return (
    <span className="gx-altavoz" aria-hidden="true">
      <Volume2Icon size={16} strokeWidth={2.4} />
    </span>
  );
}

// «cansado/a», «terraza / balcón»: vale el dibujo de cualquiera de sus formas
const dibujoDe = (x) => {
  const w = sinParentesis(x.term);
  for (const v of [w, ...w.split(/\s+\/\s+/), w.replace(/\/\p{L}+/gu, "")]) if (emojiDe(v)) return emojiDe(v);
  return null;
};

// Un color se enseña con su color
const COLORES = { rojo: "#d8232f", azul: "#1f5fd0", verde: "#2a9d4a", amarillo: "#f8cf1c", negro: "#1d1b20", blanco: "#ffffff", naranja: "#f5821f", rosa: "#f58bb0", morado: "#7b3fb5", marrón: "#7a4a26", gris: "#8d9199", celeste: "#7cc8f2", turquesa: "#1fbfb8", beige: "#e6d3ae", dorado: "#d9a521", plateado: "#c3c8cf", violeta: "#8a4fc9", fucsia: "#d4148a", burdeos: "#6b1230", caqui: "#a39a62", mostaza: "#d2a01c", granate: "#7a1428", lila: "#b795dd" };
const colorDe = (x) => COLORES[sinParentesis(x.term).toLowerCase().split(/\s*\/\s*/)[0]];

function FichaVocab({ x, tr, i, placa }) {
  const color = colorDe(x);
  const palabra = sinParentesis(x.term);
  const notas = [...limpio(x.term).matchAll(/[（(]([^）)]+)[）)]/g)].map((m) => m[1]).filter((n) => n.toLowerCase() !== palabra.toLowerCase());
  // «ratón» es también el animal: sin el chino del aparato (鼠标), no se enseña el de ordenador
  const emoji = /^ratón$/i.test(palabra) && tr && !tr.includes("鼠标") ? null : dibujoDe(x);
  return (
    <Volteable
      cara="un34t-ficha"
      style={{ "--i": i }}
      onToque={() => speak(palabra)}
      aria-label={`${palabra}. Toca para escuchar`}
      es={
        <span className="un34t-ficha__in">
          {color ? <i className="un34t-color" style={{ "--tono": color }} aria-hidden="true" /> : emoji ? <Emoji3D emoji={emoji} size={placa ? 44 : 96} /> : !placa && <i className="un34t-inicial" aria-hidden="true" translate="no">{palabra.replace(/^[¡¿]/, "").charAt(0)}</i>}
          <span className="un34t-ficha__txt">
            <b>{palabra}</b>
            {notas.map((n) => (
              <em key={n}>{n}</em>
            ))}
            {x.def && limpio(x.def).toLowerCase() !== palabra.toLowerCase() && <em>{limpio(x.def)}</em>}
            {tr && (
              <small className="zhx" lang="zh">
                {tr}
              </small>
            )}
          </span>
        </span>
      }
      zh={tr ? <span className="un34t-ficha__in">{tr}</span> : null}
    />
  );
}

// Frase o ejemplo: un bocadillo, como lo diría alguien
/** Conversación: en pantallas anchas, los dos personajes en pie a los lados; en las demás, su cara junto a cada frase. */
export function Dialogo({ children }) {
  return (
    <div className="un34t-escenario" data-n={Math.min(3, React.Children.count(children))}>
      <i className="un34t-actor a" aria-hidden="true" />
      <div className="gx-grid un34t-dialogo">{children}</div>
      <i className="un34t-actor b" aria-hidden="true" />
    </div>
  );
}

export function Bocadillo({ texto, tr, i }) {
  const [, dicho, nota] = texto.match(/^(.*\S)\s*[（(]([^）)]{3,})[）)]$/) || [null, texto, ""];
  const entera = /^[«"“][^»"”]*[»"”]$/.test(dicho) ? dicho.slice(1, -1) : dicho;
  return (
    <Volteable
      cara="un34t-dice"
      className={i % 2 ? "un34t-otro" : ""}
      style={{ "--i": i }}
      onToque={() => speak(entera.replace(/\s*[（(][^）)]*[）)]/g, ""))}
      es={
        <span className="un34t-dice__in">
          <span>
            <b>
              <Rico t={entera} />
            </b>
            {nota && <em>{nota}</em>}
            {tr && (
              <small className="zhx" lang="zh">
                {tr}
              </small>
            )}
          </span>
          <Altavoz />
        </span>
      }
      zh={tr ? <span className="un34t-dice__in">{tr}</span> : null}
    />
  );
}

// «comer → ¡Come!»: lo que se conserva en tinta y lo que cambia en rojo
const base = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function Cambio({ x, tr, z, i }) {
  const de = limpio(x.term);
  const a = limpio(x.def);
  const [, ini, letras, fin] = a.match(/^([¡¿"«]*)(.*?)([!?."»]*)$/);
  let n = 0;
  while (n < de.length && n < letras.length && base(de[n]) === base(letras[n])) n++;
  const suelta = /\s/.test(de) || n < 2;
  return (
    <Volteable
      cara="un34t-cambio"
      style={{ "--i": i, "--c": Math.max(de.length, a.length), "--w": Math.max(larga(de), larga(a)) }}
      onToque={() => speak(a)}
      aria-label={`${de} → ${a}. Toca para escuchar`}
      es={
        <span className="un34t-cambio__in">
          <span className="un34t-de">
            {suelta ? (
              de
            ) : (
              <>
                {de.slice(0, n)}
                <s>{de.slice(n)}</s>
              </>
            )}
          </span>
          <span className="un34t-moneda" aria-hidden="true">
            <ArrowRightIcon size={22} strokeWidth={3} />
          </span>
          <b>
            {suelta ? (
              a
            ) : (
              <>
                {ini}
                {letras.slice(0, n)}
                <i>{letras.slice(n)}</i>
                {fin}
              </>
            )}
          </b>
          {tr && (
            <small className="zhx" lang="zh">
              {tr}
            </small>
          )}
        </span>
      }
      zh={tr || z ? <span className="un34t-cambio__in">{tr || limpio(z.raw ?? z.term)}</span> : null}
    />
  );
}

function TiraConj({ x, tr }) {
  const formas = limpio(x.raw ?? x.term).split(/\s*,\s*/);
  const seis = formas.length === 6;
  const term = formas.every((f) => f.startsWith("-"));
  return (
    <div className={`gx-conj ${term ? "terminaciones" : ""}`} data-doble="" style={{ "--c": Math.max(...formas.map((f) => f.length)) }}>
      {formas.map((f, k) => (
        <button key={k} type="button" className="gx-conj-celda" style={{ "--i": k }} onClick={() => !term && speak(f)} tabIndex={term ? -1 : 0}>
          {seis && <small>{PERSONAS[k]}</small>}
          <b>{term ? f : <ResaltaFinal f={f} />}</b>
        </button>
      ))}
      {tr && HAN.test(tr) && !esConj(tr) && <span className="gx-conj-tr zhx" lang="zh">{tr}</span>}
    </div>
  );
}
// «hablemos» → habl + emos (la terminación en rojo) cuando la raíz es común
function ResaltaFinal({ f }) {
  const m = f.match(/^(.*?)(as|es|is|a|e|o|amos|emos|imos|áis|éis|ís|an|en|é|ó|aste|iste|aron|ieron|aba|ía|ará|erá|irá|aría|ería|iría)$/i);
  if (!m || m[1].length < 2) return f;
  return (
    <>
      {m[1]}
      <span className="ud-term">{m[2]}</span>
    </>
  );
}

function Paso({ x, z, n }) {
  // «Título: explicación» y «un ejemplo / otro ejemplo»: el título en grande y cada ejemplo en su renglón
  const [, titulo, resto] = String(x.raw ?? x.term).match(/^([^:"«“]{3,60}):\s(.+)$/) || [null, "", String(x.raw ?? x.term)];
  const lineas = titulo ? renglones(resto) : null;
  return (
    <Volteable
      cara="gx-paso"
      style={{ "--i": n }}
      es={
        <span className="gx-in">
          <span className="gx-paso-n" translate="no" aria-hidden="true">
            {n + 1}
          </span>
          <span className="gx-paso-txt">
            {titulo && (
              <b className="un34t-paso__tit">
                <Rico t={titulo} />
              </b>
            )}
            {lineas ? (
              lineas.map((l) => (
                <span key={l} className="un34t-renglon">
                  <Rico t={l} />
                </span>
              ))
            ) : (
              <Rico t={resto} />
            )}
            {x.sub?.length > 0 && (
              <ul className="ud-sub">
                {x.sub.map((s, k) => (
                  <li key={k}>
                    <Rico t={s} />
                  </li>
                ))}
              </ul>
            )}
          </span>
        </span>
      }
      zh={z ? <span className="gx-paso-txt">{limpio(z.raw ?? z.term)}</span> : null}
    />
  );
}

// «Lo hago por ti. / Gracias por venir.» y «Son las tres. Hoy es lunes.» → cada frase en su renglón
function renglones(def) {
  const barra = def.split(/\s+\/\s+/);
  if (barra.length > 1 && barra.every((x) => /\s/.test(x.trim()))) return barra;
  if (/^[A-ZÁÉÍÓÚÑ¿¡][^.!?]*[.!?]$/.test(def) && def.length < 48) return [def];
  const puntos = def.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [];
  return puntos.length > 1 && puntos.length < 6 && puntos.join("").length >= def.length - 1 && puntos.every((x) => x.length < 48) ? puntos.map((x) => x.trim()) : null;
}

function Definicion({ x: item, tr, z, i }) {
  // Sin definición, lo que lleva entre paréntesis («coloquial, España») es lo que va debajo
  const nota = !item.def && !item.sub && item.term.match(/^([^()]{2,}?)\s+\(([^()]{4,})\)$/);
  const x = nota ? { ...item, term: nota[1], def: nota[2].charAt(0).toUpperCase() + nota[2].slice(1) } : item;
  const lineas = x.def && !item.cita ? renglones(x.def) : null;
  const tocada = React.useRef(null); // el renglón que se acaba de tocar es el que suena
  return (
    <Volteable
      cara="un34t-uso"
      style={{ "--i": i, "--p": larga(limpio(x.term)) }}
      onToque={() => {
        speak(tocada.current || sinParentesis(x.term).replace(/\s*[+[].*$/, ""));
        tocada.current = null;
      }}
      es={
        <span className="un34t-uso__in">
          <i className="un34t-varilla" aria-hidden="true" />
          <b>
            <Rico t={x.term} />
          </b>
          <span>
            {lineas
              ? lineas.map((l) => (
                  <span key={l} className="un34t-renglon" onPointerDown={() => (tocada.current = sinParentesis(l))}>
                    <span>
                      <Rico t={l} />
                    </span>
                    <Altavoz />
                  </span>
                ))
              : x.def && <Rico t={x.def} />}
            {x.sub?.length > 0 && (
              <ul className="ud-sub">
                {x.sub.map((s, k) => (
                  <li key={k}>
                    <Rico t={s} />
                  </li>
                ))}
              </ul>
            )}
            {tr && x.def && !HAN.test(x.def) && <small className="zhx" lang="zh">{tr}</small>}
          </span>
          <i className="un34t-varilla" aria-hidden="true" />
        </span>
      }
      zh={z ? <span className="un34t-uso__in">{limpio(z.raw ?? z.term)}</span> : null}
    />
  );
}

// Una regla que cita varias expresiones: la idea arriba y cada expresión en su ficha, para oírla
function ReglaConFichas({ texto, z }) {
  const partes = texto.split(/([«"“][^»"”]+[»"”])/);
  const citas = partes.filter((_, k) => k % 2);
  const final = partes.at(-1).replace(/^[\s.,;:]+/, "");
  return (
    <div className="un34t-familia">
      <Volteable cara="un34t-familia__idea" es={<Rico t={`${partes[0].trim().replace(/[:,]$/, "")}${/[.!?]$/.test(partes[0].trim()) ? "" : "…"}`} />} zh={z ? limpio(z.raw ?? z.term) : null} />
      <div className="un34t-familia__fichas">
        {citas.map((c) => (
          <button key={c} type="button" onClick={() => speak(c.slice(1, -1))}>
            {c.slice(1, -1)} <Volume2Icon size={17} aria-hidden="true" />
          </button>
        ))}
      </div>
      {final.length > 3 && <p>{final}</p>}
    </div>
  );
}

function Vineta({ x, z }) {
  const entero = limpio(x.raw ?? x.term);
  if (!x.sub && (entero.match(/[«"“][^»"”]+[»"”]/g) || []).length >= 3 && !/^[«"“]/.test(entero)) return <ReglaConFichas texto={entero} z={z} />;
  return (
    <Volteable
      cara="un34t-regla"
      es={
        <span className="un34t-regla__in">
          {x.def ? (
            <>
              <b>
                <Rico t={x.term} />
              </b>{" "}
              <span>
                <Rico t={x.def} />
              </span>
            </>
          ) : (
            <Rico t={x.term} />
          )}
          {x.sub?.length > 0 && (
            <ul className="ud-sub">
              {x.sub.map((s, k) => (
                <li key={k}>
                  <Rico t={s} />
                </li>
              ))}
            </ul>
          )}
        </span>
      }
      zh={z ? <span className="un34t-regla__in">{limpio(z.raw ?? z.term)}</span> : null}
    />
  );
}

// Celda de tabla: terminaciones «-amos» y negritas en rojo; «¡Haz!», que es lo que se aprende, en grande
const Celda = ({ c }) => (/^¡[^!\s]+!$/.test(limpio(c)) ? <b className="un34t-estrella">{limpio(c)}</b> : /^-[a-záéíóúñ]+$/i.test(c) ? <span className="ud-term">{c}</span> : <Rico t={c} />);
export function TablaConj({ filas }) {
  if (!filas?.length) return null;
  const [cab, ...cuerpo] = filas;
  // Una tabla con mucho texto no cabe en ninguna pantalla: cada fila pasa a ser una ficha
  const ancho = cab.reduce((suma, _, i) => suma + Math.max(...filas.map((r) => (r[i] || "").length)), 0);
  if (cab.length > 3 && ancho > 90)
    return (
      <div className="un34t-filas">
        {cuerpo.map((r, k) => (
          <dl key={k}>
            {r.map((c, n) => (
              <div key={n}>
                <dt>
                  <Rico t={cab[n]} />
                </dt>
                <dd>
                  <Celda c={c} />
                </dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
    );
  // En el teléfono, la que no cabe se apila: una ficha por fila, cada celda con su rótulo
  const apilada = cab.reduce((suma, _, i) => suma + Math.max(92, ...filas.map((r) => 20 + larga(limpio(r[i]).replace(/\p{Script=Han}/gu, " ")) * 9.3)), 0) > 300;
  return (
    <div className={`ud-tabla-marco gx-tabla-marco ${apilada ? "un34t-apilada" : ""}`}>
      <table className="ud-tabla gx-tabla">
        <thead>
          <tr>
            {cab.map((c, i) => (
              <th key={i}>
                <Rico t={c} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cuerpo.map((r, k) => (
            <tr key={k}>
              {r.map((c, n) =>
                n === 0 ? (
                  <th key={n} scope="row">
                    <Rico t={c} />
                  </th>
                ) : (
                  <td key={n} data-rotulo={limpio(cab[n])}>
                    <Celda c={c} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Pares({ items, trs }) {
  // Lo que pide la pareja más ancha: su etiqueta y la palabra más larga de su papel
  const pide = Math.max(...items.map((x) => Math.max(84, 32 + Math.min(120, larga(limpio(x.term)) * 20.4)) + 38 + larga(limpio(x.def).replace(/\p{Script=Han}/gu, " ")) * 13));
  return (
    <div className="gx-pares" style={{ "--l": Math.ceil(pide) }}>
      {items.map((x, i) => (
        <div key={i} className={`gx-par ${x.def ? "" : "solo"}`} style={{ "--i": i, "--c": larga(limpio(x.term)) }}>
          <b>
            <Rico t={x.term} />
          </b>
          {x.def && (
            <span>
              <Rico t={x.def} />
              {trs?.[i] && !HAN.test(x.def) && <small className="zhx" lang="zh">{trs[i]}</small>}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

// «VERBOS -ER: quita la -ER, añade -E» → título y regla
export function partirTitulo(t) {
  const m = limpio(t).match(/^([^:]{3,44}):\s+(.{4,})$/);
  // «Verbos regulares (ej: HABLAR)»: los dos puntos de dentro del paréntesis no separan nada
  return m && !/\([^)]*$/.test(m[1]) ? [frase(m[1]), m[2].charAt(0).toUpperCase() + m[2].slice(1)] : [frase(t), null];
}
function Titulo({ t }) {
  const [titulo, regla] = partirTitulo(t);
  return (
    <>
      <Rico t={titulo} />
      {regla && (
        <em>
          <Rico t={regla} />
        </em>
      )}
    </>
  );
}

const TABLILLA = {
  note: { es: "Ojo", zh: "注意", Icono: LightbulbIcon },
  tip: { es: "Consejo", zh: "小贴士", Icono: CheckIcon },
  error: { es: "Error típico", zh: "常见错误", Icono: TriangleAlertIcon },
};

// ---------- Bloque ----------
function Bloque({ b, z, ctx }) {
  if (b.type === "h") {
    const ejemplos = EJEMPLOS.test(b.text);
    if (ejemplos)
      return (
        <h5 className="gx-sub-ej" data-doble="">
          <span>
            {frase(b.text)}
            <span className="zhx" lang="zh">
              {" · "}
              {z?.text && !/[A-Za-z]/.test(z.text) ? limpio(z.text) : "例句"}
            </span>
          </span>
        </h5>
      );
    if (b.nivel === 1)
      return (
        <Volteable
          as="h4"
          cara="gx-sec"
          es={
            <span className="gx-in">
              <span className="gx-sec-sello" translate="no" aria-hidden="true">
                {NUM_ZH[ctx.seccion] || ctx.seccion + 1}
              </span>
              <span className="gx-sec-txt">
                <Titulo t={b.text} />
                {z?.text && <small className="zhx" lang="zh">{limpio(z.text)}</small>}
              </span>
            </span>
          }
          zh={z?.text ? <span className="gx-sec-txt">{limpio(z.text)}</span> : null}
        />
      );
    return (
      <Volteable
        as="h5"
        cara="gx-h2"
        es={
          <span className="gx-h2-in">
            <Rico t={frase(b.text)} />
          </span>
        }
        zh={z?.text ? <span className="gx-h2-in">{limpio(z.text)}</span> : null}
      />
    );
  }
  if (b.type === "p")
    return <Volteable cara={`gx-p ${ctx.primerP ? "gx-intro" : ""}`} es={<Rico t={b.text} />} zh={z?.text ? limpio(z.text) : null} />;
  if (b.type === "table") return <Volteable cara="gx-tabla-cara" es={<TablaConj filas={b.rows} />} zh={z?.rows ? <TablaConj filas={z.rows} /> : null} />;
  if (b.type === "pares") {
    const trs = traducciones(b.items, z?.items);
    return <Volteable cara="gx-pares-cara" es={<Pares items={b.items} trs={trs} />} zh={z?.items ? <Pares items={z.items} /> : null} />;
  }
  if (b.type === "list") {
    const propio = b.tipo || tipoLista(b, ctx.enEjemplos);
    // Una lista de palabras sueltas («comer», «beber») no es una conversación
    const tipo = propio === "frases" && b.items.every((x) => /^\p{L}+$/u.test(limpio(x.raw ?? x.term))) ? "vocab" : propio;
    const trs = traducciones(b.items, z?.items);
    const zi = (k) => z?.items?.[k] || null;
    if (tipo === "vocab") {
      // Con dibujo para casi todas, láminas ilustradas; si no, placas con la palabra en grande
      const placa = b.items.filter((x) => colorDe(x) || dibujoDe(x)).length < b.items.length * 0.6;
      return (
        <div className={`gx-grid un34t-fichas ${placa ? "placas" : ""}`}>
          {b.items.map((x, k) => (
            <FichaVocab key={k} x={x} tr={trs[k]} i={k} placa={placa} />
          ))}
        </div>
      );
    }
    if (tipo === "frases")
      return (
        <Dialogo>
          {b.items.map((x, k) => (
            <Bocadillo key={k} texto={limpio(x.raw ?? x.term)} tr={trs[k]} i={(b.inicio || 0) + k} />
          ))}
        </Dialogo>
      );
    if (tipo === "conj")
      return (
        <div className="gx-grid gx-conjs">
          {b.items.map((x, k) => (
            <TiraConj key={k} x={x} tr={trs[k]} />
          ))}
        </div>
      );
    if (tipo === "cambio")
      return (
        <div className="gx-grid un34t-cambios" data-n={columnas(b.items, 0)}>
          {b.items.map((x, k) => (
            <Cambio key={k} x={x} tr={trs[k]} z={zi(k)} i={k} />
          ))}
        </div>
      );
    if (tipo === "pasos")
      return (
        <ol className="gx-grid gx-pasos">
          {b.items.map((x, k) => (
            <li key={k} style={{ "--i": Math.min(k, 6) }}>
              <Paso x={x} z={zi(k)} n={x.n ? x.n - 1 : (b.inicio || 0) + k} />
            </li>
          ))}
        </ol>
      );
    if (tipo === "defs")
      return (
        <div className="gx-grid un34t-usos" data-n={columnas(b.items, 90)}>
          {b.items.map((x, k) => (
            <Definicion key={k} x={x} tr={trs[k]} z={zi(k)} i={k} />
          ))}
        </div>
      );
    return (
      <div className="gx-grid un34t-reglas">
        {b.items.map((x, k) => (
          <Vineta key={k} x={x} z={zi(k)} />
        ))}
      </div>
    );
  }
  const t = TABLILLA[b.type];
  // Si la traducción no va línea a línea, entera con la última
  const zhDe = (k) => limpio(z?.lines?.length === b.lines.length ? z.lines[k] : k === b.lines.length - 1 ? (z?.lines || []).join(" ") : "") || null;
  return (
    <aside className={`un34t-aviso ${b.type}`}>
      <span className="un34t-aviso__icono" aria-hidden="true">
        <t.Icono size={26} strokeWidth={2.3} />
      </span>
      {!b.titulado && <p className="un34t-aviso__tit">{b.titulo ? frase(b.titulo) : t.es}</p>}
      {b.lines.map((n, k) => (
        <Volteable key={k} cara={`un34t-aviso__linea ${n[0] === "✓" ? "bien" : n[0] === "✗" ? "mal" : ""}`} es={<Rico t={n} />} zh={zhDe(k)} />
      ))}
    </aside>
  );
}

// `seccion` y `enEjemplos`: por dónde va la numeración cuando se pinta solo un capítulo
export function GuiaBloques({ bloques, seccion: desde = -1, enEjemplos: ej = false }) {
  let seccion = desde;
  let enEjemplos = ej;
  const primerP = desde > 0 ? -1 : bloques.findIndex(([b]) => b.type === "p" && b.text.length > 50);
  return bloques.map(([b, z], i) => {
    if (b.type === "h") {
      enEjemplos = EJEMPLOS.test(b.text);
      if (b.nivel === 1 && !enEjemplos) seccion++;
    } else if (["note", "tip", "error"].includes(b.type)) enEjemplos = false;
    const ctx = { seccion: Math.max(0, seccion), enEjemplos, primerP: i === primerP };
    return <Bloque key={i} b={b} z={z} ctx={ctx} />;
  });
}
