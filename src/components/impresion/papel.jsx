import * as React from "react";

// Piezas de papel comunes a exámenes, cuadernos y deberes: marco de página, portada, sellos, cabeceras y líneas.
// Arte en public/theme/impresion/ (scripts/impresion/arte.py). Estilos en styles/impresion.css, prefijo hp-.

const BASE = import.meta.env.BASE_URL || "./";
const ARTE = `${BASE}theme/impresion/`;
export const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const CIFRAS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
export const cifraZh = (n) => (n <= 10 ? CIFRAS[n] : n < 20 ? `十${CIFRAS[n - 10]}` : n < 100 ? `${CIFRAS[Math.floor(n / 10)]}十${n % 10 ? CIFRAS[n % 10] : ""}` : String(n));

// { nivel: "a1", tinta: bool, numeros: Map(unidad → n.º en la hoja de deberes), paginaDe: Map(unidad → página) }
export const Hoja = React.createContext({ nivel: "a1", tinta: false, numeros: null, paginaDe: null });
export const nivelArte = (nivel) => /[abAB][12]/.exec(String(nivel || ""))?.[0].toLowerCase() || "a1";

function useArte(nombre) {
  const { nivel, tinta } = React.useContext(Hoja);
  return `${ARTE}${nivel}-${nombre}${tinta ? "-tinta" : ""}.jpg`;
}

export function Zh({ children, bloque = false, cali = false }) {
  if (!children) return null;
  return (
    <span className={`hp-zh ${bloque ? "bloque" : ""} ${cali ? "cali" : ""}`} lang="zh-CN">
      {children}
    </span>
  );
}

// Los huecos [1] y ___ se imprimen como casilla numerada o raya para escribir
export function conHuecos(texto) {
  const partes = String(texto || "").split(/(\[\d{1,2}\]|_{2,})/);
  if (partes.length === 1) return texto;
  return partes.map((x, i) => {
    const m = /^\[(\d{1,2})\]$/.exec(x);
    if (m)
      return (
        <span key={i} className="hp-hueco">
          <b>{m[1]}</b>
        </span>
      );
    if (/^_{2,}$/.test(x)) return <span key={i} className="hp-hueco" />;
    return <React.Fragment key={i}>{x}</React.Fragment>;
  });
}
export const parrafosDe = (texto) =>
  String(texto || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

// ---------- Adornos en vector (nítidos a cualquier tamaño) ----------
// Greca 回纹 de `n` vueltas
const GRECAS = new Map();
function trazoGreca(n) {
  if (!GRECAS.has(n)) {
    let d = "";
    for (let i = 0; i < n; i++) d += `M${i * 12} 10H${i * 12 + 10}V1H${i * 12 + 2}V7H${i * 12 + 7}V4H${i * 12 + 4.6}M${i * 12 + 10} 10H${i * 12 + 12}`;
    GRECAS.set(n, d);
  }
  return GRECAS.get(n);
}
export function Greca({ n = 60, className = "" }) {
  return (
    <svg className={`hp-greca ${className}`} viewBox={`0 0 ${n * 12} 11`} aria-hidden="true">
      <path d={trazoGreca(n)} fill="none" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}
function Esquina({ className }) {
  return (
    <svg className={`hp-esquina ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M1 40V1H40M5 40V13H13V5H40M9 20V17H17V9H20M9 9h4v4H9z" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
export function Nube({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 220 90" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        <path d="M14 70c-9-2-12-14-4-20 6-5 15-2 16 5" />
        <path d="M26 55c-2-14 10-25 24-22 4-13 22-18 33-8 8-12 30-11 36 3 12-4 25 5 23 18 10 0 17 9 14 18" />
        <path d="M60 52c-1-8 6-13 12-11 5 1 7 7 4 11-3 3-8 2-8-2" />
        <path d="M104 46c1-9 10-13 17-9 6 4 5 12-1 14-4 1-7-2-6-5" />
        <path d="M150 62c0-7 7-11 13-8 5 3 4 10-1 11-3 0-5-2-4-4" />
        <path d="M8 76h160c14 0 20-8 26-12" />
      </g>
    </svg>
  );
}

/** Sello de piedra con un número o un carácter en blanco */
export function Sello({ children, className = "" }) {
  const { tinta } = React.useContext(Hoja);
  return (
    <span className={`hp-sello ${className}`} translate="no" aria-hidden="true">
      <img src={`${ARTE}sello${tinta ? "-tinta" : ""}.webp`} alt="" />
      <b>{children}</b>
    </span>
  );
}

// ---------- Marco de cada página ----------
export function Pagina({ n, total, izquierda, centro, pie, limpia = false, apertura = false, children }) {
  const viga = useArte("viga");
  const { tinta } = React.useContext(Hoja);
  return (
    <section className={`hp-pagina ${apertura ? "con-apertura" : ""}`} data-pagina={n}>
      {!apertura && (
        <header className="hp-viga">
          {tinta ? <Greca n={98} /> : <img src={viga} alt="" aria-hidden="true" />}
          <div>
            <span translate="no">
              Wukong Español <span className="cali">悟空西语</span>
            </span>
            <span>{centro}</span>
            <span>{izquierda}</span>
          </div>
        </header>
      )}
      {!apertura && !limpia && (
        <div className="hp-alumno-mini">
          <span>
            Nombre <Zh>姓名</Zh> <i className="l" />
          </span>
          <span>
            Fecha <Zh>日期</Zh> <i />
          </span>
        </div>
      )}
      <Esquina className="ii" />
      <Esquina className="id" />
      <div className="hp-cuerpo">{children}</div>
      <footer className="hp-pie">
        <span>{pie}</span>
        <b className="hp-pie-n" translate="no">
          {n}
        </b>
        <span>
          Página {n} de {total} <Zh>第{n}页，共{total}页</Zh>
        </span>
      </footer>
    </section>
  );
}

// ---------- Portada (libro cosido con funda de brocado) ----------
export function Portada({ nivel, tipo, tipoZh, rotulo, titulo, subtitulo, datos, sello, n = 1 }) {
  const paisaje = useArte("portada");
  const { tinta } = React.useContext(Hoja);
  const vertical = String(rotulo || "").replace(/\s+/g, "");
  return (
    <section className="hp-pagina hp-portada" data-pagina={n}>
      <div className="hp-funda" style={tinta ? undefined : { borderImageSource: `url("${ARTE}brocado.webp")` }}>
        <div className="hp-paisaje">
          <img src={paisaje} alt="" aria-hidden="true" />
        </div>
        <img className="hp-portada-dragon" src={`${ARTE}dragon${tinta ? "-tinta" : ""}.webp`} alt="" aria-hidden="true" />
        <div className="hp-rotulo" translate="no" aria-hidden="true">
          <span className={vertical.length > 9 ? "largo" : ""}>{vertical}</span>
          <Sello>{sello}</Sello>
        </div>
        <div className="hp-portada-titulo">
          <p>
            {tipo} <Zh>{tipoZh}</Zh>
          </p>
          <h1 className={titulo.length > 38 ? "largo" : ""}>{titulo}</h1>
          {subtitulo && <h2>{subtitulo}</h2>}
          <p className="hp-portada-datos">{datos}</p>
          <div className="hp-portada-alumno">
            <span>
              Nombre <Zh>姓名</Zh> <i />
            </span>
            <span>
              Grupo <Zh>班级</Zh> <i />
            </span>
          </div>
        </div>
        {nivel && (
          <div className="hp-medalla" translate="no">
            <small>Nivel</small>
            <b className={nivel.length > 2 ? "largo" : ""}>{nivel}</b>
          </div>
        )}
        <div className="hp-portada-marca" translate="no">
          Wukong Español <span className="cali">悟空西语</span>
        </div>
      </div>
    </section>
  );
}

// ---------- Cabeceras ----------
/** Franja ilustrada con la que empieza una clase o una prueba */
export function Apertura({ sello, sobre, titulo, zh, datos = [] }) {
  const franja = useArte("franja");
  return (
    <header className="hp-apertura">
      <img src={franja} alt="" aria-hidden="true" />
      <div className="hp-apertura-placa">
        <Sello>{sello}</Sello>
        <div>
          <small>{sobre}</small>
          <h2 className={String(titulo).length > 44 ? "largo" : ""}>{titulo}</h2>
          <Zh cali bloque>
            {zh}
          </Zh>
        </div>
        {datos.length > 0 && (
          <ul>
            {datos.map(([valor, que]) => (
              <li key={que}>
                <b>{valor}</b> {que}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Greca n={98} />
    </header>
  );
}

/** Cabecera de un ejercicio o tarea: rótulo con su número en un sello sobre un trozo del paisaje del nivel */
export function CabEjercicio({ id, numero, titulo, zh, origen, meta }) {
  const { numeros } = React.useContext(Hoja);
  const franja = useArte("franja");
  // Cada ejercicio enseña un trozo distinto del paisaje
  const trozo = (Number(numero) * 37) % 100;
  return (
    <header className="hp-ejcab">
      <img src={franja} alt="" aria-hidden="true" style={{ objectPosition: `50% ${20 + trozo * 0.6}%` }} />
      <div className="hp-ejcab-placa">
        <Sello>{numeros?.get(id) ?? numero}</Sello>
        <div>
          <small>{origen}</small>
          <h3 className={String(titulo).length > 58 ? "largo" : ""}>{titulo}</h3>
          <Zh bloque cali>
            {zh}
          </Zh>
        </div>
      </div>
      {meta && <span className="hp-ejcab-meta">{meta}</span>}
    </header>
  );
}

/** Cabecera de teoría, vocabulario… (sigue en la misma página) */
export function CabSeccion({ sello, titulo, zh }) {
  return (
    <header className="hp-seccab">
      <Sello className="mini">{sello}</Sello>
      <h3>
        {titulo} <Zh cali>{zh}</Zh>
      </h3>
      <i aria-hidden="true" />
    </header>
  );
}

export function Continuacion({ titulo }) {
  return (
    <div className="hp-cont">
      <b>{titulo}</b> <span>continuación</span> <Zh>续</Zh>
      <i aria-hidden="true" />
    </div>
  );
}

// ---------- Para escribir ----------
export function Lineas({ n = 2 }) {
  return (
    <div className="hp-lineas" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}

/** Pliego de redacción con pauta bermellón, como el papel de carta tradicional (朱丝栏) */
export function Folio({ lineas, extension }) {
  return (
    <div className="hp-folio">
      <div className="hp-folio-cab">
        <b>
          Mi texto <Zh>我的作文</Zh>
        </b>
        {extension && (
          <span>
            Extensión <Zh>字数</Zh> {extension}
          </span>
        )}
        <span>
          He escrito <Zh>已写</Zh> <i /> palabras
        </span>
      </div>
      <Lineas n={lineas} />
    </div>
  );
}

const MM = 96 / 25.4;
/** Lo que sobra en la página: apuntes con pauta y, si hay mucho sitio, un paisaje a la aguada */
export function Apuntes({ libre, titulo = ["Apuntes y correcciones", "笔记与订正"] }) {
  const { nivel, tinta } = React.useContext(Hoja);
  const mm = libre / MM - 7;
  const conPaisaje = mm > 88;
  const lineas = Math.max(1, Math.floor((mm - 10 - (conPaisaje ? 45 : 0)) / 9));
  return (
    <aside className="hp-apuntes" style={{ height: `${mm}mm` }}>
      <b>
        {titulo[0]} <Zh>{titulo[1]}</Zh>
      </b>
      <Lineas n={lineas} />
      {conPaisaje && <img src={`${ARTE}${nivel}-${tinta ? "franja-tinta" : "aguada"}.jpg`} alt="" aria-hidden="true" />}
    </aside>
  );
}

export function Opciones({ opciones }) {
  const largo = Math.max(0, ...opciones.map((o) => (o.texto || "").length));
  const columnas = opciones.length >= 3 && largo <= 13 ? Math.min(4, opciones.length) : opciones.length === 3 && largo <= 20 ? 3 : largo <= 34 ? 2 : 1;
  return (
    <ul className={`hp-opciones c${columnas}`}>
      {opciones.map((o) => (
        <li key={o.letra}>
          <b className="hp-letra">{o.letra}</b>
          <span>{o.texto}</span>
        </li>
      ))}
    </ul>
  );
}

/** Página del papel: A4 sin márgenes (los pone cada hoja). Solo mientras el componente está montado. */
export function EstiloPagina() {
  return <style>{"@media print { @page { size: A4 portrait; margin: 0; } }"}</style>;
}
