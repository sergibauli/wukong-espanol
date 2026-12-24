// Buscador rápido (Ctrl+K / ⌘K): ir a cualquier sección, unidad, nivel o juego. Se carga la primera vez que se abre.
import * as React from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import CATALOGO from "../../data/modulos/catalog.json";
import { useCapaAtras } from "../../lib/capaAtras.js";
import { precargar } from "../../lib/precarga.js";
import { DESTINOS_BUSCADOR } from "./destinos.js";
import { IconoMarco } from "./IconosMarco.jsx";
import { Nube } from "./NubeKinton.jsx";

const llano = (t) =>
  String(t)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿?¡!.,:;«»"()·-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const UNIDADES = {
  clave: "unidades",
  es: "Unidades",
  zh: "单元",
  items: CATALOGO.map((u) => ({
    to: `/modulos/modulo-${u.numero}`,
    numero: u.numero,
    nivel: u.nivel,
    es: u.titulo,
    zh: u.tituloChino,
    mas: `unidad ${u.numero} u${u.numero} modulo ${u.nivel} 第${u.numero}单元`,
  })),
};
const [SECCIONES, NIVELES, JUEGOS] = DESTINOS_BUSCADOR;
const GRUPOS = [SECCIONES, UNIDADES, NIVELES, JUEGOS].map((g) => ({
  ...g,
  items: g.items.map((d) => ({ ...d, _es: llano(d.es), _todo: ` ${llano(`${d.es} ${d.zh} ${d.mas || ""}`)}` })),
}));
const INICIAL = [
  { ...SECCIONES, items: GRUPOS[0].items.slice(0, 10) },
  GRUPOS[2],
];

// Todas las palabras tienen que aparecer; gana lo que empieza igual que lo escrito
function puntos(d, consulta, palabras) {
  if (d.numero && /^\d+$/.test(consulta)) return String(d.numero) === consulta ? 100 : String(d.numero).startsWith(consulta) ? 40 : 0;
  let p = 0;
  for (const w of palabras) {
    // Los números van enteros: «unidad 1» no debe traer las unidades 10 a 19 por delante
    if (/^\d+$/.test(w)) {
      if (!`${d._todo} `.includes(` ${w} `)) return 0;
      p += 6;
    } else if (d._todo.includes(` ${w}`)) p += 6;
    else if (d._todo.includes(w)) p += w.length > 1 || /[^a-z]/.test(w) ? 2 : 0;
    else return 0;
  }
  if (!p) return 0;
  if (d._es === consulta || d._es.endsWith(` dele ${consulta}`)) p += 30; // «b1» → primero el nivel, luego sus unidades
  else if (d._es.startsWith(consulta)) p += 14;
  return p;
}
function buscar(texto) {
  const consulta = llano(texto);
  if (!consulta) return INICIAL;
  const palabras = consulta.split(" ");
  return GRUPOS.map((g) => {
    const items = g.items
      .map((d) => [puntos(d, consulta, palabras), d])
      .filter(([p]) => p > 0)
      .sort((a, b) => b[0] - a[0]);
    return { ...g, mejor: items[0]?.[0] ?? 0, items: items.slice(0, 12).map(([, d]) => d) };
  })
    .filter((g) => g.items.length)
    .sort((a, b) => b.mejor - a.mejor);
}

export default function PaletaComandos({ onCerrar }) {
  const navigate = useNavigate();
  const [texto, setTexto] = React.useState("");
  const [indice, setIndice] = React.useState(0);
  const entrada = React.useRef(null);
  const lista = React.useRef(null);
  const grupos = React.useMemo(() => buscar(texto), [texto]);
  const planos = React.useMemo(() => grupos.flatMap((g) => g.items), [grupos]);
  const actual = planos[Math.min(indice, planos.length - 1)];
  useCapaAtras(true, onCerrar); // «atrás» de la tableta cierra el buscador

  React.useEffect(() => {
    const previo = document.activeElement;
    entrada.current?.focus();
    return () => previo?.isConnected && previo.focus?.({ preventScroll: true });
  }, []);
  React.useEffect(() => {
    lista.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [actual]);

  const ir = (d) => {
    if (!d) return;
    // Sustituye la entrada del historial que puso la capa: «atrás» vuelve a la pantalla de antes, no al buscador
    navigate(d.to, { replace: !!window.history.state?.capa });
    onCerrar();
  };
  const teclas = (e) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return; // el teclado chino usa Intro y flechas para elegir caracteres
    const total = planos.length;
    const mover = (n) => {
      e.preventDefault();
      if (total) setIndice(n);
    };
    const i = Math.min(indice, total - 1);
    if (e.key === "ArrowDown") mover((i + 1) % total);
    else if (e.key === "ArrowUp") mover((i - 1 + total) % total);
    else if (e.key === "PageDown") mover(Math.min(total - 1, i + 6));
    else if (e.key === "PageUp") mover(Math.max(0, i - 6));
    else if (e.key === "Enter") {
      e.preventDefault();
      ir(actual);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (texto) setTexto(""), setIndice(0);
      else onCerrar();
    } else if (e.key === "Tab") e.preventDefault(); // el foco se queda en el campo; se elige con las flechas
  };

  return createPortal(
    <div className="wkp gm-no-adapt" onPointerDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="wkp__caja" role="dialog" aria-modal="true" aria-label="Ir a… · 搜索" onKeyDown={teclas}>
        <div className="wkp__campo">
          <span className="wkm-buscar__lupa">
            <IconoMarco nombre="buscar" />
          </span>
          <input
            ref={entrada}
            type="text"
            value={texto}
            onChange={(e) => (setTexto(e.target.value), setIndice(0))}
            placeholder="Sección, unidad o nivel · 搜索"
            aria-label="Sección, unidad o nivel · 搜索"
            role="combobox"
            aria-expanded="true"
            aria-controls="wkp-lista"
            aria-activedescendant={actual ? `wkp-${planos.indexOf(actual)}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
            enterKeyHint="go"
          />
          <button type="button" className="wkp__cerrar" onClick={onCerrar} tabIndex={-1} aria-label="Cerrar · 关闭">
            <kbd translate="no">Esc</kbd>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="wkp__lista" id="wkp-lista" role="listbox" aria-label="Resultados · 搜索" ref={lista}>
          {grupos.map((g) => (
            <div key={g.clave} role="group" aria-label={`${g.es} · ${g.zh}`}>
              <p className="wkp__grupo" aria-hidden="true">
                {g.es} <span lang="zh">{g.zh}</span>
              </p>
              {g.items.map((d) => {
                const n = planos.indexOf(d);
                const on = d === actual;
                return (
                  <div
                    key={d.to}
                    id={`wkp-${n}`}
                    role="option"
                    aria-selected={on}
                    className={`wkp__fila ${on ? "on" : ""}`}
                    onPointerMove={() => n !== indice && setIndice(n)}
                    onPointerDown={() => precargar(d.to)}
                    onClick={() => ir(d)}
                  >
                    <span className="wkp__ic" translate="no">
                      {on && <Nube />}
                      {d.numero || d.sello ? <b className={d.sello ? "es-nivel" : undefined}>{d.numero || d.sello}</b> : <IconoMarco nombre={d.icono} tamano={28} />}
                    </span>
                    <span className="wkp__txt">
                      <b>{d.es}</b>
                      <small lang="zh">{d.zh}</small>
                    </span>
                    {d.nivel && (
                      <span className="wkp__nivel" translate="no">
                        {d.nivel}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          {!planos.length && (
            <p className="wkp__nada" role="status">
              <b>
                Nada con «{texto}» <span lang="zh">没有找到</span>
              </b>
              Prueba con un número de unidad, un tema o un nivel, como «8», «comida» o «B1».
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
