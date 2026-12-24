import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon, HeartIcon, SnailIcon, Volume2Icon } from "lucide-react";
import { temaZh } from "../../lib/temasDiccionario.js";

const Zh = ({ children, ...r }) => <span lang="zh-CN" {...r}>{children}</span>;
const GENERO = { m: ["masculino", "阳性"], f: ["femenino", "阴性"], mf: ["masculino y femenino", "阳性/阴性"] };
const generoDe = (a) => (a.includes("/") ? "mf" : a[1] === "a" ? "f" : "m");

/** La hoja de la palabra: sale del cajón abierto. Los textos están desde el primer fotograma; lo que se mueve es la hoja. */
export function Ficha({ e, articulo, guardada, sonando, dia, conEsta, delTema, onSonar, onGuardar, onPalabra, onTema, onPaso, hayAntes, hayDespues }) {
  const papel = React.useRef(null);
  React.useLayoutEffect(() => {
    if (papel.current) papel.current.scrollTop = 0;
  }, [e.id]);
  const plural = articulo?.endsWith("s");
  const g = articulo && GENERO[generoDe(articulo)];
  const varios = e.usos.length > 1;
  const tema = e.usos[0].tema;
  return (
    <article className="bt34-ficha" aria-label={`${e.es} · ${e.zhs.join("；")}`}>
      <div className="bt34-hoja" key={e.id}>
        <div className="bt34-papel" ref={papel} tabIndex={-1}>
          <header className="bt34-cab">
            {dia && <p className="bt34-dia">Palabra del día <Zh>每日一词</Zh></p>}
            <h2 data-t={e.es.length > 24 ? "s" : e.es.length > 13 ? "m" : undefined}>
              {articulo && <span className="bt34-art" data-g={generoDe(articulo)}>{articulo} </span>}
              {e.es}
            </h2>
            <p className="bt34-datos">
              {[...(e.niveles || [])].map((k) => <span key={k} className="bt34-nivel" data-nivel={k} translate="no">{k}</span>)}
              {g && <span>{g[0]}{plural ? ", plural" : ""} <Zh>{g[1]}{plural ? "复数" : ""}</Zh></span>}
            </p>
            <button type="button" className="bt34-guardar" aria-pressed={guardada} onClick={onGuardar} aria-label={guardada ? "Guardada: quitar · 已收藏，点击取消" : "Guardar · 收藏"}>
              <HeartIcon size={24} fill={guardada ? "currentColor" : "none"} aria-hidden="true" />
              <span>{guardada ? "Guardada" : "Guardar"}</span> <Zh>{guardada ? "已收藏" : "收藏"}</Zh>
            </button>
          </header>
          <div className="bt34-mandos">
            <button type="button" className="bt34-oro" data-suena={sonando === "palabra" || undefined} onClick={() => onSonar("palabra")}>
              <Volume2Icon size={22} aria-hidden="true" /> Escuchar <Zh>听发音</Zh>
            </button>
            <button type="button" className="bt34-llano" data-suena={sonando === "lento" || undefined} onClick={() => onSonar("lento")}>
              <SnailIcon size={20} aria-hidden="true" /> Lento <Zh>慢速</Zh>
            </button>
          </div>
          <ol className="bt34-usos" data-varios={varios || undefined}>
            {e.usos.map((u) => (
              <li key={u.zh}>
                <p className="bt34-zh"><Zh>{u.zh}</Zh>{varios && u.k && <span className="bt34-nivel" data-nivel={u.k} translate="no">{u.k}</span>}</p>
                {u.notas.length > 0 && <p className="bt34-nota"><Zh>{u.notas.join("；")}</Zh></p>}
                {u.ejemplos.map((x) => (
                  <button key={x.es} type="button" className="bt34-ejemplo" data-suena={sonando === x.es || undefined} onClick={() => onSonar(x.es)} aria-label={`Escuchar el ejemplo · 听例句: ${x.es}`}>
                    <Volume2Icon size={20} aria-hidden="true" />
                    <span>{x.es}<Zh>{x.zh}</Zh></span>
                  </button>
                ))}
              </li>
            ))}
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
