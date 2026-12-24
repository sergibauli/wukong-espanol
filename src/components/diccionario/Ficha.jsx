import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon, HeartIcon, SnailIcon, Volume2Icon } from "lucide-react";
import { temaZh } from "../../lib/temasDiccionario.js";
import { partesZh } from "../../lib/buscadorDiccionario.js";
import { useLanguage } from "../../lib/i18n.jsx";
import { PiezaViva } from "./Pieza.jsx";
import { sinMovimiento } from "../herramientas/comun.jsx";

const Zh = ({ children, ...r }) => <span lang="zh-CN" {...r}>{children}</span>;
const GENERO = { m: ["masculino", "阳性"], f: ["femenino", "阴性"], mf: ["masculino y femenino", "阳性/阴性"] };
// «el/f»: femenina con «el» (el agua, el aula)
export const soloArticulo = (a) => a.replace("/f", "");
const generoDe = (a) => (a === "el/f" ? "f" : a.includes("/") ? "mf" : a[1] === "a" ? "f" : "m");

const HANZI = /^\p{Script=Han}{1,6}$/u;

/** La traducción en cuadrícula: el carácter está impreso en rojo desde el primer momento y el pincel lo repasa en negro (描红). */
function Calco({ zh, escribe }) {
  const caja = React.useRef(null), pincel = React.useRef(null);
  const letras = [...zh];
  React.useEffect(() => {
    const n = pincel.current, c = caja.current;
    if (!n || !c || sinMovimiento() || !n.animate) return;
    const pasos = [], casillas = [...c.querySelectorAll("span")], total = casillas.length;
    casillas.forEach((k, i) => {
      const { offsetLeft: x, offsetTop: y, offsetWidth: w } = k;
      [[0.2, 0.22], [0.78, 0.26], [0.26, 0.5], [0.8, 0.52], [0.3, 0.8], [0.84, 0.82]].forEach(([a, b], j) => pasos.push({ transform: `translate(${x + w * a}px, ${y + w * b}px) rotate(${j % 2 ? 7 : -5}deg)`, offset: 0.08 + ((i + j / 6) / total) * 0.84 }));
    });
    const [p0, p1] = [pasos[0], pasos.at(-1)];
    const v = n.animate(
      [{ transform: `${p0.transform} translate(90px, -80px)`, opacity: 0, offset: 0 }, ...pasos.map((p) => ({ ...p, opacity: 1 })), { transform: `${p1.transform} translate(110px, -70px)`, opacity: 0, offset: 1 }],
      { duration: (TRAZO * total) / 0.84, delay: ESPERA - (0.08 * TRAZO * total) / 0.84, fill: "both" },
    );
    return () => v.cancel();
  }, [zh]);
  return (
    <p className="bt34-calco" ref={caja} lang="zh-CN" translate="no" role="img" aria-label={zh} data-escribe={escribe || undefined} style={{ "--n": letras.length, "--trazo": `${TRAZO}ms`, "--espera": `${ESPERA}ms` }}>
      {letras.map((c, i) => <span key={i} data-c={c} style={{ "--i": i }}>{c}</span>)}
      {escribe && <i ref={pincel} className="bt34-pincel" />}
    </p>
  );
}
const TRAZO = 520, ESPERA = 420;

/** La hoja de la palabra: sale del cajón abierto. Los textos están desde el primer fotograma; lo que se mueve es la hoja. */
export function Ficha({ e, articulo, guardada, sonando, dia, conEsta, delTema, onSonar, onGuardar, onPalabra, onTema, onPaso, hayAntes, hayDespues }) {
  const papel = React.useRef(null), ficha = React.useRef(null);
  // La figurita vive fuera de la hoja (asoma por el borde): sube y se desvanece con el texto
  const baja = () => ficha.current?.style.setProperty("--baja", Math.min(160, papel.current?.scrollTop || 0));
  const enChino = (useLanguage().ayuda || "zh") === "zh"; // con otro idioma de ayuda, la traducción va en texto corrido
  React.useLayoutEffect(() => {
    if (papel.current) papel.current.scrollTop = 0;
    baja();
  }, [e.id]);
  const plural = articulo?.endsWith("s");
  const g = articulo && GENERO[generoDe(articulo)];
  const varios = e.usos.length > 1;
  const tema = e.usos[0].tema, calcadas = new Set();
  return (
    <article ref={ficha} className="bt34-ficha" data-k={e.k || undefined} data-pieza={tema ? "" : undefined} aria-label={`${e.es} · ${e.zhs.join("；")}`}>
      {tema && <PiezaViva key={`p${e.id}`} tema={tema} es={e.es} papel={papel} />}
      <i className="bt34-destello" key={`d${e.id}`} aria-hidden="true" />
      <div className="bt34-hoja" key={e.id}>
        <div className="bt34-papel" ref={papel} tabIndex={-1} onScroll={baja}>
          <header className="bt34-cab">
            {dia && <p className="bt34-dia">Palabra del día <Zh>每日一词</Zh></p>}
            <h2 data-t={e.es.length > 24 ? "s" : e.es.length > 13 ? "m" : undefined}>
              {articulo && <span className="bt34-art" data-g={generoDe(articulo)}>{soloArticulo(articulo)} </span>}
              {e.es}
            </h2>
            <p className="bt34-datos">
              {[...(e.niveles || [])].map((k) => <span key={k} className="bt34-nivel" data-nivel={k} translate="no">{k}</span>)}
              {g && <span>{g[0]}{plural ? ", plural" : ""} <Zh>{g[1]}{plural ? "复数" : ""}</Zh></span>}
            </p>
          </header>
          <div className="bt34-mandos">
            <button type="button" className="bt34-oro" data-suena={sonando === "palabra" || undefined} onClick={() => onSonar("palabra")}>
              <Volume2Icon size={22} aria-hidden="true" /> <span>Escuchar <Zh>听发音</Zh></span>
            </button>
            <button type="button" className="bt34-llano" data-suena={sonando === "lento" || undefined} onClick={() => onSonar("lento")}>
              <SnailIcon size={20} aria-hidden="true" /> <span>Lento <Zh>慢速</Zh></span>
            </button>
            <button type="button" className="bt34-guardar" aria-pressed={guardada} onClick={onGuardar} aria-label={guardada ? "Guardada: quitar · 已收藏，点击取消" : "Guardar · 收藏"}>
              <HeartIcon size={24} fill={guardada ? "currentColor" : "none"} aria-hidden="true" />
              <span>{guardada ? "Guardada" : "Guardar"} <Zh>{guardada ? "已收藏" : "收藏"}</Zh></span>
            </button>
          </div>
          <ol className="bt34-usos" data-varios={varios || undefined}>
            {e.usos.map((u, n) => {
              // «朋友/男性朋友»: la primera va en cuadrícula y las demás, al lado
              const partes = partesZh(u.zh), nuevas = partes.filter((x) => !calcadas.has(x)), primera = nuevas[0] || partes[0], otras = partes.filter((x) => x !== primera && !calcadas.has(x));
              const calco = enChino && nuevas.length > 0 && HANZI.test(primera); // un carácter ya calcado arriba no se repite en cuadrícula
              calcadas.add(primera);
              return (
              <li key={u.zh}>
                <p className="bt34-zh" data-calco={calco || undefined}>{!calco && <Zh>{u.zh}</Zh>}{varios && u.k && <span className="bt34-nivel" data-nivel={u.k} translate="no">{u.k}</span>}</p>
                {calco && <div className="bt34-muestra"><Calco zh={primera} escribe={n === 0} />{otras.length > 0 && <Zh>/ {otras.join(" / ")}</Zh>}</div>}
                {u.notas.length > 0 && <p className="bt34-nota"><Zh>{u.notas.join("；")}</Zh></p>}
                {u.ejemplos.map((x) => (
                  <button key={x.es} type="button" className="bt34-ejemplo" data-suena={sonando === x.es || undefined} onClick={() => onSonar(x.es)} aria-label={`Escuchar el ejemplo · 听例句: ${x.es}`}>
                    <Volume2Icon size={20} aria-hidden="true" />
                    <span>{x.es}<Zh>{x.zh}</Zh></span>
                  </button>
                ))}
              </li>
              );
            })}
          </ol>
          {conEsta.length > 0 && <Familia titulo={["Con esta palabra", "含有这个词"]} lista={conEsta} onPalabra={onPalabra} />}
          {delTema.length > 0 && <Familia titulo={[tema, temaZh(tema)]} lista={delTema} onPalabra={onPalabra} onTema={() => onTema(tema)} />}
        </div>
      </div>
      <div className="bt34-abierto">
        <button type="button" onClick={() => onPaso(-1)} disabled={!hayAntes} aria-label="Palabra anterior · 上一个"><ChevronLeftIcon size={28} aria-hidden="true" /></button>
        <span aria-hidden="true">{e.es}</span>
        <button type="button" onClick={() => onPaso(1)} disabled={!hayDespues} aria-label="Palabra siguiente · 下一个"><ChevronRightIcon size={28} aria-hidden="true" /></button>
      </div>
    </article>
  );
}

function Familia({ titulo, lista, onPalabra, onTema }) {
  return (
    <section className="bt34-familia">
      <h3>
        {titulo[0]} <Zh>{titulo[1]}</Zh>
        {onTema && <button type="button" onClick={onTema}>Ver todas <Zh>全部</Zh></button>}
      </h3>
      <ul>
        {lista.map((e) => (
          <li key={e.id}><button type="button" onClick={() => onPalabra(e)}><b>{e.es}</b> <Zh>{e.zhs[0]}</Zh></button></li>
        ))}
      </ul>
    </section>
  );
}
