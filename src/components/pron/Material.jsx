// Palabras, frases, textos y consejo de una sílaba: escuchar, pronunciar con reconocimiento y guardar en favoritos.
import * as React from "react";
import { HeartIcon, MicIcon, SnailIcon, Volume2Icon } from "lucide-react";
import { useFavorites } from "../../lib/favorites.js";
import { materialDe, cargarSilabas, silabasCargadas } from "./datos.js";
import { ARTICULACION } from "./articulacion.js";
import { salaDeFamilia } from "./salas.js";
import { Sello } from "./Sello.jsx";
import { normalizar, Resaltar } from "./textos.jsx";

const PESTANAS = [["palabras", "Palabras", "单词"], ["frases", "Frases", "句子"], ["textos", "Textos", "短文"], ["consejo", "Consejo", "要诀"]];

export function Consejo({ familia }) {
  const sala = salaDeFamilia(familia.id), nota = ARTICULACION[familia.id]?.nota;
  return (
    <div className="vz34-pr-consejo">
      <p>
        {familia.pista || sala.pista} {nota?.[0]}
      </p>
      <p lang="zh-Hans">
        {familia.consejoZh || sala.pistaZh}
        {nota?.[1]}
      </p>
    </div>
  );
}

export function Material({ familia, silaba, voz, perfectas, perfecta, conConsejo }) {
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
        {activa === "consejo" ? <Consejo familia={familia} /> : <Lista tipo={activa} items={material[activa]} silaba={silaba} voz={voz} perfectas={perfectas} perfecta={perfecta} />}
      </div>
    </div>
  );
}

function Lista({ tipo, items, silaba, voz, perfectas, perfecta }) {
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const [escuchando, setEscuchando] = React.useState("");
  const [resultado, setResultado] = React.useState({});
  const reconocedor = React.useRef(null);
  React.useEffect(() => () => reconocedor.current?.abort?.(), []);

  const pronunciar = (objetivo) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return setResultado((r) => ({ ...r, [objetivo]: { estado: "sin", oido: "" } }));
    if (escuchando === objetivo) return reconocedor.current?.stop?.();
    reconocedor.current?.abort?.();
    voz.parar();
    const rec = new SR();
    reconocedor.current = rec;
    rec.lang = "es-ES";
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    setEscuchando(objetivo);
    setResultado((r) => ({ ...r, [objetivo]: undefined }));
    rec.onresult = (evento) => {
      const meta = normalizar(objetivo);
      const alternativas = [...evento.results[0]].map((alt) => normalizar(alt.transcript));
      const bien = alternativas.some((oido) => oido && (oido.includes(meta) || meta.includes(oido)));
      setResultado((r) => ({ ...r, [objetivo]: { estado: bien ? "ok" : "mal", oido: evento.results[0][0].transcript } }));
      if (bien) perfecta(objetivo);
    };
    rec.onerror = (e) => {
      if (e?.error === "no-speech") setResultado((r) => ({ ...r, [objetivo]: { estado: "mal", oido: "" } }));
      else if (e?.error && e.error !== "aborted") setResultado((r) => ({ ...r, [objetivo]: { estado: "sin", oido: "" } }));
    };
    rec.onend = () => setEscuchando((actual) => (actual === objetivo ? "" : actual));
    try {
      rec.start();
    } catch {
      setEscuchando("");
    }
  };

  return (
    <ul className={`vz34-pr-lista is-${tipo}`}>
      {items.map(({ es, zh }) => {
        const r = resultado[es], oyendo = escuchando === es, bien = perfectas.has(es) || r?.estado === "ok", fav = isFavorite(es);
        return (
          <li key={es} className={`${voz.texto === es ? "is-sonando" : ""}${oyendo ? " is-oyendo" : ""}`}>
            <button type="button" className="vz34-pr-oir" onClick={() => voz.hablar(es, 0.9)} aria-label={`Escuchar «${es}» · 听`}>
              <Volume2Icon size={18} aria-hidden="true" />
              <span>
                <b>
                  <Resaltar texto={es} silaba={silaba.s} />
                </b>
                <small lang="zh-Hans">{zh}</small>
              </span>
              {bien && <Sello texto="好" quieto={r?.estado !== "ok"} />}
            </button>
            <span className="vz34-pr-botones">
              {tipo !== "textos" && (
                <button type="button" onClick={() => voz.hablar(es, 0.55)} aria-label={`Lento «${es}» · 慢速`} title="Lento · 慢速">
                  <SnailIcon size={19} aria-hidden="true" />
                </button>
              )}
              <button type="button" className={oyendo ? "is-on" : ""} onClick={() => pronunciar(es)} aria-label={oyendo ? "Parar · 停止" : `Pronunciar «${es}» · 跟读`} title="Pronunciar · 跟读">
                <MicIcon size={19} aria-hidden="true" />
              </button>
              {tipo === "palabras" && (
                <button type="button" className={fav ? "is-fav" : ""} onClick={() => (fav ? removeFavorite(es) : addFavorite(es, zh, `Pronunciación · ${silaba.s}`, "A1-B2"))} aria-label="Favorito · 收藏" aria-pressed={fav} title="Favorito · 收藏">
                  <HeartIcon size={19} fill={fav ? "currentColor" : "none"} aria-hidden="true" />
                </button>
              )}
            </span>
            {(oyendo || r) && (
              <p role="status" className={r?.estado === "ok" ? "is-bien" : ""}>
                {oyendo
                  ? "Te escucho… · 正在听…"
                  : r.estado === "ok"
                    ? "¡Perfecto! · 太棒了！"
                    : r.estado === "mal"
                      ? r.oido
                        ? `Te he oído «${r.oido}». ¡Otra vez! · 再试一次`
                        : "No te he oído. ¡Otra vez! · 没听清，再试一次"
                      : "Usa Chrome o Edge para el reconocimiento de voz · 请用 Chrome 或 Edge 进行语音识别"}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
