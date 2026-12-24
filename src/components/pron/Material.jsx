// Palabras, frases, textos y consejo de una sílaba: escuchar, llevarlos al valle para decirlos y guardar en favoritos.
import * as React from "react";
import { HeartIcon, MicIcon, SnailIcon, Volume2Icon } from "lucide-react";
import { useFavorites } from "../../lib/favorites.js";
import { materialDe, cargarSilabas, silabasCargadas } from "./datos.js";
import { Sello } from "./Sello.jsx";
import { Resaltar } from "./textos.jsx";

const PESTANAS = [["palabras", "Palabras", "单词"], ["frases", "Frases", "句子"], ["textos", "Textos", "短文"], ["consejo", "Consejo", "要诀"]];

export function Consejo({ familia }) {
  return (
    <div className="vz34-pr-consejo">
      <p>{familia.pista}</p>
      <p lang="zh-Hans">{familia.consejoZh}</p>
    </div>
  );
}

export function Material({ familia, silaba, voz, perfectas, conConsejo, onPracticar }) {
  const [pestana, setPestana] = React.useState("palabras");
  const [completas, setCompletas] = React.useState(silabasCargadas);
  React.useEffect(() => {
    if (completas) return undefined;
    let vivo = true;
    cargarSilabas().then((ok) => vivo && ok && setCompletas(true));
    return () => void (vivo = false);
  }, [completas]);
  const material = React.useMemo(() => materialDe(silaba), [silaba, completas]);
  const hay = PESTANAS.filter(([k]) => (k === "consejo" ? conConsejo : material[k].length));
  const activa = hay.some(([k]) => k === pestana) ? pestana : "palabras";
  const conFlechas = (e) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const i = (hay.findIndex(([k]) => k === activa) + paso + hay.length) % hay.length;
    setPestana(hay[i][0]);
    e.currentTarget.children[i]?.focus();
  };
  return (
    <div className="vz34-pr-material">
      <div className="vz34-pr-pestanas" role="tablist" aria-label={`Material de «${silaba.s}» · 练习材料`} onKeyDown={conFlechas}>
        {hay.map(([k, es, zh]) => (
          <button key={k} type="button" role="tab" aria-selected={k === activa} tabIndex={k === activa ? 0 : -1} onClick={() => setPestana(k)}>
            {es}
            <small>
              {zh} {material[k]?.length || ""}
            </small>
          </button>
        ))}
      </div>
      <div className="vz34-pr-hojas" role="tabpanel" key={silaba.s + activa}>
        {activa === "consejo" ? <Consejo familia={familia} /> : <Lista tipo={activa} items={material[activa]} silaba={silaba} voz={voz} perfectas={perfectas} onPracticar={onPracticar} />}
      </div>
    </div>
  );
}

function Lista({ tipo, items, silaba, voz, perfectas, onPracticar }) {
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const [abierta, setAbierta] = React.useState(items[0]?.es); // solo la fila tocada enseña todas sus acciones
  return (
    <ul className={`vz34-pr-lista is-${tipo}`}>
      {items.map(({ es, zh }) => {
        const fav = isFavorite(es);
        return (
          <li key={es} className={`${voz.texto === es ? "is-sonando" : ""}${abierta === es ? " is-abierta" : ""}`}>
            <button type="button" className="vz34-pr-oir" onClick={() => (setAbierta(es), voz.hablar(es, 0.9))} aria-label={`Escuchar «${es}» · 听`}>
              <Volume2Icon size={18} aria-hidden="true" />
              <span>
                <b lang="es">
                  <Resaltar texto={es} silaba={silaba.s} />
                </b>
                <small lang="zh-Hans">{zh}</small>
              </span>
              {perfectas.has(es) && <Sello texto="好" quieto />}
            </button>
            <span className="vz34-pr-botones">
              <button type="button" className="is-extra" onClick={() => voz.hablar(es, 0.55)} aria-label={`Lento «${es}» · 慢速`} title="Lento · 慢速">
                <SnailIcon size={19} aria-hidden="true" />
              </button>
              {tipo !== "textos" && (
                <button type="button" className="is-decir" onClick={() => onPracticar({ es, zh }, tipo === "frases" ? "frase" : "palabra")} aria-label={`Decir «${es}» · 跟读`} title="Decirlo · 跟读">
                  <MicIcon size={19} aria-hidden="true" />
                </button>
              )}
              {tipo === "palabras" && (
                <button type="button" className={`is-extra${fav ? " is-fav" : ""}`} onClick={() => (fav ? removeFavorite(es) : addFavorite(es, zh, `Pronunciación · ${silaba.s}`, "A1-B2"))} aria-label="Favorito · 收藏" aria-pressed={fav} title="Favorito · 收藏">
                  <HeartIcon size={19} fill={fav ? "currentColor" : "none"} aria-hidden="true" />
                </button>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
