// v34 · Los bloques de la guía, en formato de consulta: filas que se comparan, listas compactas y recuadros discretos.
//   defs → tabla «expresión · cuándo se usa» · frases → lista en dos columnas · vocab → fichas pequeñas con dibujo
//   cambio → «hablar → ¡Habla!» en columnas · conj → una celda por persona · pasos, reglas, pares y tablas
// data-voz = lo que se oye al tocar · data-doble = lo que descubre su traducción (.zhx) con doble toque (ver SalaGuia y Traduccion.jsx).
// Cada bloque lleva data-bloque: de ellos depende qué se ha leído.
import * as React from "react";
import { ArrowRightIcon, CheckIcon, LightbulbIcon, TriangleAlertIcon, Volume2Icon, XIcon } from "lucide-react";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { useVerTraduccion } from "./Traduccion.jsx";
import { emojiDe } from "./emojiPalabra.js";
import { partirRegla } from "./escenas/cambios.js";
import { Coloreada } from "./guia/Tablillas.jsx";
import { HAN, esConj, limpio, sinParentesis, desnudo, esRotulo } from "./teoria-tipos.js";

const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu;
// Las barras («adjetivo/adverbio») dejan partir la línea; las terminaciones («-AR») no se separan de su guion
const barras = (s) => s.replace(/(\p{L}{3})\/(?=\p{L}{3})/gu, "$1/\u200b").replace(/(^|[\s(/])-(?=\p{L})/gu, "$1-\u2060");
const larga = (s) => Math.max(0, ...barras(limpio(s)).split(/[\s\u200b]+/).map((w) => w.length));
// Lo que ocupa la palabra más larga, en negrita de 17 px
const pide = (s) => Math.max(0, ...barras(limpio(s)).split(/[\s\u200b]+/).map((w) => [...w].reduce((n, c) => n + (/[ijlí.,'!¡]/.test(c) ? 5.4 : /[ftr\/-]/.test(c) ? 7.4 : /[mwMWÑ]/.test(c) ? 16 : /\p{Lu}/u.test(c) ? 12.6 : 10.5), 0)));
const largo = (x) => limpio(x.raw ?? x.term).length;

/** Texto con **negritas**, pronunciación «(VEIN-te)» y expresiones citadas, que se oyen al tocarlas. */
export function Rico({ t }) {
  return barras(String(t ?? "").replace(EMOJI, ""))
    .split(/(\*\*[^*]+\*\*|«[^»]+»|"[^"]+"|“[^”]+”|\([A-Za-zÁÉÍÓÚÑáéíóúñ-]*[A-ZÁÉÍÓÚÑ]{2,}[A-Za-zÁÉÍÓÚÑáéíóúñ-]*\))/g)
    .map((p, i) =>
      /^\*\*.+\*\*$/.test(p) ? (
        <strong key={i}>{p.slice(2, -2)}</strong>
      ) : /^[«"“].+[»"”]$/.test(p) ? (
        <q key={i} data-voz={p.slice(1, -1).replace(/[\u200b\u2060]/g, "")}>
          {p.slice(1, -1)}
        </q>
      ) : /^\(.*-.*\)$|^\([A-ZÁÉÍÓÚÑ-]+\)$/.test(p) ? (
        <span key={i} className="un34g-pron">
          {p}
        </span>
      ) : (
        <React.Fragment key={i}>{p}</React.Fragment>
      ),
    );
}

export const Zh = ({ t }) =>
  t ? (
    <span className="zhx" lang="zh">
      {t}
    </span>
  ) : null;

const Voz = ({ t }) =>
  esRotulo(t) ? null : (
    <button type="button" className="un34g-voz" aria-label={`Escuchar: ${t}`}>
      <Volume2Icon size={18} strokeWidth={2.3} aria-hidden="true" />
    </button>
  );

// Las frases de debajo de una línea: con su traducción se sabe que son español para decir, y se oyen al tocarlas
const Sub = ({ x, zh }) =>
  x?.length > 0 && (
    <ul className="un34g-subs">
      {x.map((s, k) => (
        <li key={k} data-voz={zh?.[k] ? sinParentesis(s) : undefined}>
          <Rico t={s} />
          <Zh t={zh?.[k]} />
        </li>
      ))}
    </ul>
  );

// ---------- Expresión · cuándo se usa ----------
// «Lo hago por ti. / Gracias por venir.» y «Son las tres. Hoy es lunes.» → cada frase en su renglón
function renglones(def) {
  const barra = def.split(/\s+\/\s+/);
  if (barra.length > 1 && barra.every((x) => /\s/.test(x.trim()))) return barra;
  const puntos = def.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [];
  return puntos.length > 1 && puntos.length < 6 && puntos.join("").length >= def.length - 1 && puntos.every((x) => x.length < 48) ? puntos.map((x) => x.trim()) : null;
}
const Uso = ({ t, cita }) => {
  const lineas = t && !cita ? renglones(t) : null;
  if (!lineas) return <Rico t={t} />;
  return lineas.map((l) => (
    <span key={l} className="un34g-renglon" data-voz={sinParentesis(l)}>
      <Rico t={l} />
    </span>
  ));
};

function Definiciones({ items, cita }) {
  // Sin definición, lo que lleva entre paréntesis («coloquial, España») es la explicación
  const filas = items.map((x) => {
    const nota = !x.def && !x.sub && x.term.match(/^([^()]{2,}?)\s+\(([^()]{4,})\)$/);
    return nota ? { ...x, term: nota[1], def: nota[2].charAt(0).toUpperCase() + nota[2].slice(1) } : x;
  });
  // La misma expresión explicada en otra lista con nombre propio («Tabla de frecuencia») tiene su columna
  const rotulo = filas.flatMap((x) => x.extra).find((e) => e.rotulo)?.rotulo;
  const soloExtra = rotulo && filas.every((x) => !x.def);
  const cortas = !rotulo && !cita && filas.length >= 6 && filas.every((x) => !x.sub && !x.extra.length && larga(x.term) <= 13 && x.term.length <= 24 && x.def.length <= 34);
  return (
    <div className="un34g-defs" data-cols={rotulo && !soloExtra ? 3 : 2} data-doble-col={cortas || undefined} data-largas={filas.some((x) => x.term.length > 44) || undefined}>
      {(cita || rotulo) && (
        <div className="un34g-defs__cab" aria-hidden="true">
          <span>
            {cita ? "Expresión" : "Término"} <i lang="zh">{cita ? "表达" : "词语"}</i>
          </span>
          {!soloExtra && (
            <span>
              {cita ? "Cuándo se usa" : "Explicación"} <i lang="zh">{cita ? "用法" : "解释"}</i>
            </span>
          )}
          {rotulo && (
            <span>
              {rotulo.es} <i lang="zh">{rotulo.zh}</i>
            </span>
          )}
        </div>
      )}
      {filas.map((x, i) => {
        const propias = x.extra.filter((e) => !e.rotulo);
        const otras = x.extra.filter((e) => e.rotulo);
        const voz = sinParentesis(x.term).replace(/\s*[+[].*$/, "");
        return (
          <div key={i} className="un34g-def" data-fila="" data-doble="" data-voz={voz}>
            <b className="un34g-termino">
              {x.n && <i className="un34g-num">{x.n}</i>}
              <span>
                <Rico t={x.term} />
                {soloExtra && <Zh t={otras.some((e) => e.tr === x.tr) ? "" : x.tr} />}
              </span>
            </b>
            {!soloExtra && (
              <span className="un34g-uso">
                {x.def && <Uso t={x.def} cita={x.cita} />}
                <Sub x={x.sub} zh={x.subZh} />
                <Zh t={x.tr} />
                {propias.map((e, k) => (
                  <span key={k} className="un34g-mas">
                    <Rico t={e.es} />
                    <Sub x={e.sub} zh={e.subZh} />
                    <Zh t={e.tr} />
                  </span>
                ))}
              </span>
            )}
            {rotulo && (
              <span className="un34g-uso un34g-tercera" data-rotulo={otras.length && !soloExtra ? rotulo.es : undefined}>
                {otras.map((e, k) => (
                  <React.Fragment key={k}>
                    <Rico t={e.es} />
                    <Sub x={e.sub} zh={e.subZh} />
                    <Zh t={e.tr} />
                  </React.Fragment>
                ))}
              </span>
            )}
            <Voz t={voz} />
          </div>
        );
      })}
    </div>
  );
}

// ---------- Ejemplos: lista compacta, en dos columnas si caben ----------
function Frases({ items }) {
  return (
    <ul className="un34g-frases" data-dos={(items.length > 1 && items.every((x) => largo(x) <= 74)) || undefined}>
      {items.map((x, i) => {
        const texto = limpio(x.raw ?? x.term);
        const [, dicho, nota] = texto.match(/^(.*\S)\s*[（(]([^）)]{3,})[）)]$/) || [null, texto, ""];
        const entera = /^[«"“][^»"”]*[»"”]$/.test(dicho) ? dicho.slice(1, -1) : dicho;
        const voz = entera.replace(/\s*[（(][^）)]*[）)]/g, "");
        return (
          <li key={i} data-fila="" data-doble="" data-voz={voz}>
            <Voz t={voz} />
            <span>
              <Rico t={entera} />
              {nota && <em> ({nota})</em>}
              <Zh t={x.tr} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// ---------- Palabras sueltas ----------
// Un color se enseña con su color
const COLORES = { rojo: "#d8232f", azul: "#1f5fd0", verde: "#2a9d4a", amarillo: "#f8cf1c", negro: "#1d1b20", blanco: "#ffffff", naranja: "#f5821f", rosa: "#f58bb0", morado: "#7b3fb5", marrón: "#7a4a26", gris: "#8d9199", celeste: "#7cc8f2", turquesa: "#1fbfb8", beige: "#e6d3ae", dorado: "#d9a521", plateado: "#c3c8cf", violeta: "#8a4fc9", fucsia: "#d4148a", burdeos: "#6b1230", caqui: "#a39a62", mostaza: "#d2a01c", granate: "#7a1428", lila: "#b795dd" };
const colorDe = (x) => COLORES[sinParentesis(x.term).toLowerCase().split(/\s*\/\s*/)[0]];
// Las que faltan en el diccionario de dibujos y dejaban el grupo cojo
const DIBUJOS = { dormir: "😴", bostezar: "🥱", corbata: "👔", "gafas de ver": "👓", monedero: "👛", kimono: "👘", "brócoli": "🥦", espinacas: "🥬", harina: "🌾", "ver la televisión": "📺", "cafetería": "☕", bar: "🍺", "la catedral": "⛪", "la fuente": "⛲", "bañera": "🛁", ayuntamiento: "🏛️", "el ayuntamiento": "🏛️", "la estación de tren": "🚉", "la estación de metro": "🚇", "la parada de autobús": "🚏", tienda: "🏪", "WiFi gratis": "📶", "caja fuerte": "🔒", "sala de embarque": "🛫", "pista de aterrizaje": "🛬", "control de pasaportes": "🛂", DNI: "🪪", "farmacéutico": "💊", "centro de salud": "🏥", "pastelería": "🍰", apartamento: "🏢", "la carta de vinos": "🍷" };
// «cansado/a», «terraza / balcón»: vale el dibujo de cualquiera de sus formas
const dibujoDe = (x) => {
  const w = sinParentesis(x.term);
  for (const v of [w, ...w.split(/\s+\/\s+/), w.replace(/\/\p{L}+/gu, "")]) {
    const e = DIBUJOS[v] || emojiDe(v, x.tr);
    if (e) return e;
  }
  return null;
};
function Palabras({ items }) {
  // El dibujo solo ayuda si lo llevan casi todas
  const conDibujo = items.filter((x) => colorDe(x) || dibujoDe(x)).length >= items.length * 0.6;
  // La columna, lo justo para que no se parta ni se salga la palabra más larga
  const palabra = Math.max(...items.map((x) => Math.max(pide(sinParentesis(x.term)), ...[...limpio(x.term).matchAll(/[（(]([^）)]+)[）)]/g)].map((m) => pide(m[1]) * 0.92), pide(x.def) * 0.92)));
  const ancho = Math.max(150, items.some((x) => sinParentesis(x.term).length > 22) ? 225 : 0, Math.ceil(palabra) + (conDibujo ? 66 : 47));
  return (
    <div className="un34g-vocab" style={{ "--l": `${ancho}px` }}>
      {items.map((x, i) => {
        const palabra = sinParentesis(x.term);
        const notas = [...limpio(x.term).matchAll(/[（(]([^）)]+)[）)]/g)].map((m) => m[1]).filter((n) => n.toLowerCase() !== palabra.toLowerCase());
        if (x.def && limpio(x.def).toLowerCase() !== palabra.toLowerCase()) notas.push(limpio(x.def));
        const color = colorDe(x);
        const emoji = !color && dibujoDe(x);
        return (
          <button key={i} type="button" data-fila="" data-doble="" data-voz={palabra} aria-label={`${[palabra, ...notas].join(", ")}. Toca para escuchar`}>
            {conDibujo && (color ? <i className="un34g-color" style={{ background: color }} aria-hidden="true" /> : emoji ? <Emoji3D emoji={emoji} size={34} style={{ filter: "none" }} /> : <i className="un34g-sello" aria-hidden="true">{palabra.replace(/^(el|la|los|las)\s+/i, "").charAt(0).toUpperCase()}</i>)}
            <span>
              <b>{barras(palabra)}</b>
              {notas.map((n) => (
                <em key={n}>{barras(n)}</em>
              ))}
              <Zh t={x.tr} />
            </span>
            {!conDibujo && <Volume2Icon className="un34g-eco" size={15} strokeWidth={2.4} aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

// ---------- «comer → ¡Come!»: lo que se va, tachado; lo que cambia, en rojo ----------
const base = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function Cambios({ items }) {
  return (
    <div className="un34g-cambios" data-largas={items.some((x) => limpio(x.term).length + limpio(x.def).length > 27) || undefined}>
      {items.map((x, i) => {
        const de = limpio(x.term);
        const a = limpio(x.def);
        const [, ini, letras, fin] = a.match(/^([¡¿"«]*(?:no\s)?)(.*?)([!?."»]*)$/i);
        let n = 0;
        while (n < de.length && n < letras.length && base(de[n]) === base(letras[n])) n++;
        const suelta = /\s/.test(de) || n < 2;
        return (
          <button key={i} type="button" data-fila="" data-doble="" data-voz={a} aria-label={`${de} → ${a}. Toca para escuchar`}>
            <span className="un34g-de">
              {suelta ? de : de.slice(0, n)}
              {!suelta && <s>{de.slice(n)}</s>}
            </span>
            <ArrowRightIcon size={16} strokeWidth={3} aria-label="→" />
            <b>
              {suelta ? a : (
                <>
                  {ini}
                  {letras.slice(0, n)}
                  <i>{letras.slice(n)}</i>
                  {fin}
                </>
              )}
            </b>
            <Volume2Icon className="un34g-eco" size={15} strokeWidth={2.4} aria-hidden="true" />
            <Zh t={x.tr} />
          </button>
        );
      })}
    </div>
  );
}

// ---------- Conjugación: una celda por persona ----------
const PERSONAS = ["yo", "tú", "él / ella / usted", "nosotros", "vosotros", "ellos / ustedes"];
// «hablemos» → habl + emos (la terminación en rojo) cuando la raíz es común
function Terminacion({ f }) {
  const m = f.match(/^(.*?)(as|es|is|a|e|o|amos|emos|imos|áis|éis|ís|an|en|é|ó|aste|iste|aron|ieron|aba|ía|ará|erá|irá|aría|ería|iría)$/i);
  if (!m || m[1].length < 2) return f;
  return (
    <>
      {m[1]}
      <i>{m[2]}</i>
    </>
  );
}
function Conjugacion({ x }) {
  const formas = limpio(x.raw ?? x.term).split(/\s*,\s*/);
  const term = formas.every((f) => f.startsWith("-"));
  return (
    <div className="un34g-conj" data-doble="" data-n={formas.length}>
      {formas.map((f, k) => (
        <button key={k} type="button" data-voz={term ? undefined : f} tabIndex={term ? -1 : 0}>
          {formas.length === 6 && <small>{PERSONAS[k]}</small>}
          <b>{term ? <i>{f}</i> : <Terminacion f={f} />}</b>
        </button>
      ))}
      <Zh t={x.tr && HAN.test(x.tr) && !esConj(x.tr) ? x.tr : ""} />
    </div>
  );
}

// ---------- Pasos y reglas ----------
function Pasos({ items }) {
  return (
    <ol className="un34g-pasos" data-cortos={(items.length > 4 && items.every((x) => largo(x) <= 30 && !x.sub)) || undefined}>
      {items.map((x, i) => {
        const [, titulo, resto] = String(x.raw ?? x.term).match(/^([^:"«“]{3,60}):\s(.+)$/) || [null, "", String(x.raw ?? x.term)];
        return (
          <li key={i} data-doble="">
            <i className="un34g-num">{x.n || i + 1}</i>
            <span>
              {titulo && (
                <>
                  <b>
                    <Rico t={titulo} />:
                  </b>{" "}
                </>
              )}
              {titulo ? <Uso t={resto} /> : <Rico t={resto} />}
              <Sub x={x.sub} zh={x.subZh} />
              <Zh t={x.tr} />
            </span>
          </li>
        );
      })}
    </ol>
  );
}
// Lo que une el término y su explicación, tal como está escrito («:», «=», «→»)
const nexo = ({ raw = "", term, def }) => {
  const i = raw.indexOf(term) + term.length;
  const j = raw.lastIndexOf(def);
  return raw.includes(term) && j > i ? raw.slice(i, j).replace(/^\s*:/, ":") : " ";
};
function Reglas({ items }) {
  return (
    <ul className="un34g-reglas" data-dos={(items.length > 3 && items.every((x) => largo(x) <= 40 && !x.sub)) || undefined}>
      {items.map((x, i) => (
        <li key={i} data-doble="">
          <span>
            {x.def ? (
              <>
                <b>
                  <Rico t={x.term} />
                </b>
                {nexo(x)}
                <Rico t={x.def} />
              </>
            ) : (
              <Rico t={x.raw ?? x.term} />
            )}
            <Sub x={x.sub} zh={x.subZh} />
            <Zh t={x.tr} />
          </span>
        </li>
      ))}
    </ul>
  );
}
function Pares({ items }) {
  const l = Math.max(...items.map((x) => larga(x.term) * 9.6 + 40 + Math.max(larga(x.def) * 9.6, Math.min(150, limpio(x.def).length * 8.6))));
  return (
    <div className="un34g-pares" style={{ "--l": `${Math.ceil(Math.min(340, Math.max(150, l)))}px` }}>
      {items.map((x, i) => (
        <div key={i} data-doble="" data-fila="" data-voz={x.def && !HAN.test(x.def) ? sinParentesis(x.def) : sinParentesis(x.term)}>
          <b>
            <Rico t={x.term} />
          </b>
          {(x.def || x.tr) && (
            <span>
              <Rico t={x.def} />
              <Zh t={x.tr && x.tr !== x.def ? x.tr : ""} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

// ---------- Tablas ----------
// Terminaciones «-amos» en rojo; «¡Haz!», que es lo que se aprende, destacada
const Celda = ({ c }) => (/^¡[^!\s]+!$/.test(limpio(c)) ? <b className="un34g-forma">{limpio(c)}</b> : /^-[a-záéíóúñ]+$/i.test(c) ? <i className="un34g-forma">{c}</i> : <Rico t={c} />);
function Tabla({ filas, zh, ejemplos }) {
  const [cab, ...cuerpo] = filas;
  const ZH = zh?.length === filas.length && zh.every((r, i) => r.length === filas[i].length) ? zh : null;
  const tr = (i, j) => (ZH && HAN.test(ZH[i][j]) && limpio(ZH[i][j]) !== limpio(filas[i][j]) ? limpio(ZH[i][j]) : "");
  // En el teléfono, la que no cabe se apila: una ficha por fila, cada celda con su rótulo
  const apila = cab.reduce((suma, _, i) => suma + Math.max(64, ...filas.map((r) => 27 + larga(r[i]) * 9.6)), 0) > 330 || cab.length > 4;
  const deFrases = cab.map((c) => /ejemplo|frase/i.test(c));
  return (
    <div className="un34g-tabla" data-apila={apila || undefined} data-cols={cab.length}>
      <table>
        <thead>
          <tr>
            {cab.map((c, j) => (
              <th key={j} data-doble="">
                <Rico t={c} />
                <Zh t={tr(0, j)} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cuerpo.map((r, i) => (
            <tr key={i} data-doble="">
              {r.map((c, j) => {
                const C = j ? "td" : "th";
                const voz = !/[+…]|\.\.\.|^[-–\d\s%]*$|^-/.test(c) && c.length < 90 ? sinParentesis(c) : undefined;
                return (
                  <C key={j} scope={j ? undefined : "row"} data-rotulo={j ? limpio(cab[j]) : undefined} data-voz={voz} data-frase={(deFrases[j] && voz) || undefined}>
                    <Celda c={c} />
                    <Zh t={tr(i + 1, j) || ejemplos?.get(desnudo(c))} />
                  </C>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {!ZH && zh && <ZhPie lineas={zh.map((r) => r.join(" · "))} />}
    </div>
  );
}
// Traducción que no casa línea a línea: entera, al pie
function ZhPie({ lineas }) {
  const on = useVerTraduccion();
  return (
    <details key={on} className="un34g-pie" open={on}>
      <summary>
        Traducción <i lang="zh">翻译</i>
      </summary>
      <ul lang="zh">
        {lineas.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
    </details>
  );
}

// ---------- Avisos ----------
const AVISO = {
  note: { es: "Ojo", zh: "注意", Icono: LightbulbIcon },
  tip: { es: "Consejo", zh: "小贴士", Icono: CheckIcon },
  error: { es: "Error típico", zh: "常见错误", Icono: TriangleAlertIcon },
};
function Rotulo({ clase, titulo, zh }) {
  const A = AVISO[clase];
  return (
    <h5>
      <A.Icono size={18} strokeWidth={2.5} aria-hidden="true" />
      <span>{titulo || A.es}</span> <i lang="zh">{titulo ? zh : A.zh}</i>
    </h5>
  );
}
function Aviso({ b }) {
  return (
    <aside className={`un34g-aviso ${b.clase}`} data-bloque="">
      <Rotulo clase={b.clase} titulo={b.titulo} zh={b.zh} />
      {b.lineas.map(({ es: l, zh: z }, k) => {
        const signo = /^[✓✗]/.test(l) && l[0];
        const texto = signo ? l.replace(/^[✓✗]\s*/, "") : l;
        return (
          <p key={k} className={signo === "✓" ? "bien" : signo ? "mal" : undefined} data-doble="" data-voz={signo === "✓" ? sinParentesis(texto) : undefined}>
            {signo && (signo === "✓" ? <CheckIcon size={17} strokeWidth={3.2} aria-label="Bien:" /> : <XIcon size={17} strokeWidth={3.2} aria-label="Mal:" />)}
            <span>
              <Rico t={texto} />
              <Zh t={z} />
            </span>
          </p>
        );
      })}
    </aside>
  );
}

/** «Quita la -AR, añade -A» y «verbo IR + a + infinitivo»: lo que se quita, lo que se pone y con qué se une. */
export function Formula({ t }) {
  if (/-\p{Lu}/u.test(t)) return partirRegla(t).map(({ x, tipo }, i) => (tipo ? <b key={i} className={tipo}>{barras(x)}</b> : <React.Fragment key={i}>{x}</React.Fragment>));
  return t.split(/(\s\+\s)/).map((x, i) => (i % 2 ? <i key={i}>{x}</i> : <Rico key={i} t={x} />));
}

// ---------- Números: la cifra y su palabra, con cada pieza en su color. Donde hay ábaco, tocarla lo mueve (guia/actos.js) ----------
export function Numeros({ items }) {
  return (
    <div className="un38g-numeros">
      {items.map((x) => (
        <button key={x.n} type="button" data-fila="" data-voz={x.palabra} data-numero={x.n} aria-label={`${x.n}, ${x.palabra}. Toca para escuchar`}>
          <b>{x.n}</b>
          <span>
            <Coloreada piezas={x.piezas} />
            {x.pron && <em>{x.pron}</em>}
          </span>
        </button>
      ))}
    </div>
  );
}
// Lo correcto al lado de lo que no se dice
const Contraste = ({ items }) => (
  <div className="un38g-contraste">
    {items.map((x) => (
      <p key={x.bien} data-fila="" data-voz={x.bien}>
        <b>
          <CheckIcon size={20} strokeWidth={3.2} aria-label="Correcto:" /> {x.bien}
        </b>
        <s>
          <XIcon size={18} strokeWidth={3.2} aria-label="Incorrecto:" /> {x.mal}
        </s>
      </p>
    ))}
  </div>
);

const PIEZAS = { defs: Definiciones, frases: Frases, vocab: Palabras, cambio: Cambios, pasos: Pasos, regla: Reglas, pares: Pares, numeros: Numeros, contraste: Contraste };

export function GuiaBloques({ bloques }) {
  return bloques.map((b, i) => {
    if (b.tipo === "sub")
      return (
        <h5 key={i} className="un34g-sub" data-bloque="" data-doble="">
          <Rico t={b.es} />
          <Zh t={b.zh} />
        </h5>
      );
    if (b.tipo === "p")
      return (
        <p key={i} className="un34g-p" data-bloque="" data-doble="">
          <Rico t={b.es} />
          <Zh t={b.zh} />
        </p>
      );
    if (b.tipo === "aviso") return <Aviso key={i} b={b} />;
    if (b.tipo === "recuadro")
      return (
        <aside key={i} className="un34g-aviso note">
          <Rotulo clase="note" titulo={b.titulo} zh={b.zh} />
          <GuiaBloques bloques={b.bloques} />
        </aside>
      );
    const Pieza = PIEZAS[b.tipo];
    return (
      <div key={i} className="un34g-bloque" data-bloque="">
        {b.tipo === "tabla" ? <Tabla filas={b.filas} zh={b.zh} ejemplos={b.ejemplos} /> : b.tipo === "conj" ? b.items.map((x, k) => <Conjugacion key={k} x={x} />) : <Pieza items={b.items} cita={b.cita} />}
        {b.zhPie && <ZhPie lineas={b.zhPie} />}
      </div>
    );
  });
}
