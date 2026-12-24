// Práctica de una sílaba a pantalla completa: la sílaba, sus palabras y sus frases. En cada paso se escucha, se dice con
// reconocimiento de voz o se graba uno para compararse con el modelo; la cabeza 3D enseña la boca mientras suena.
import * as React from "react";
import { ArrowRightIcon, AudioLinesIcon, CheckIcon, MicIcon, RotateCcwIcon, SnailIcon, StarIcon, Volume2Icon, XIcon } from "lucide-react";
import { useModalAccesible } from "../../lib/useModalAccesible.js";
import { useCapaAtras } from "../../lib/capaAtras.js";
import { Boca3D } from "../voz/Boca3D.jsx";
import { ComparaOndas, hayMicro, useModelo } from "../voz/ComparaOndas.jsx";
import { useVoz } from "./voz.js";
import { Sello } from "./Sello.jsx";
import { Resaltar } from "./textos.jsx";

// Normaliza: minúsculas, sin tildes (salvo ñ), sin puntuación.
function norm(t) {
  if (!t) return "";
  let s = String(t).toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "ñ");
  s = s.replace(/[¡!¿?.,;:"'«»]/g, " ");
  return s.replace(/\s+/g, " ").trim();
}

// Distancia de Levenshtein.
function lev(a, b) {
  a = a || ""; b = b || "";
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[n];
}

function ratio(a, b) {
  return 1 - lev(a, b) / Math.max(a.length, b.length, 1);
}

// Comprueba si un transcript coincide con el objetivo según el tipo.
function matches(kind, transcript, target) {
  const t = norm(transcript);
  const g = norm(target);
  if (!t) return false;
  if (kind === "silaba") {
    if (t.includes(g)) return true;
    return t.split(" ").some((w) => ratio(w, g) >= 0.6);
  }
  if (kind === "palabra") {
    if (t === g) return true;
    if (t.split(" ").includes(g)) return true;
    return ratio(t, g) >= 0.75;
  }
  // frase
  const tw = g.split(" ").filter(Boolean);
  const hw = t.split(" ").filter(Boolean);
  if (!tw.length) return false;
  const found = tw.filter((w) => hw.some((h) => h === w || ratio(h, w) >= 0.8)).length;
  return found / tw.length >= 0.7;
}

export default function PracticePlayer({ item, familia, onClose, onTerminar }) {
  const voz = useVoz();
  const pasos = React.useMemo(() => {
    const vistos = new Set();
    return [
      { kind: "silaba", es: item.s, zh: familia.consejoZh, rotulo: ["Sílaba", "音节"] },
      { kind: "palabra", es: item.ej, zh: item.ejZh, rotulo: ["Palabra", "单词"] },
      ...(item.palabras || []).map((p) => ({ kind: "palabra", es: p.es, zh: p.zh, rotulo: ["Palabra", "单词"] })),
      ...(item.frases || []).map((f) => ({ kind: "frase", es: f.es, zh: f.zh, rotulo: ["Frase", "句子"] })),
    ].filter((p) => {
      const k = (p.es || "").toLowerCase();
      if (!k || vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
  }, [item, familia]);

  const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const micro = hayMicro();
  const [modo, setModo] = React.useState(SR ? "decir" : "comparar");
  const [sinSR, setSinSR] = React.useState(!SR);
  const [indice, setIndice] = React.useState(0);
  const [fase, setFase] = React.useState("lista"); // lista | escuchando | ok | mal
  const [oido, setOido] = React.useState("");
  const [resultados, setResultados] = React.useState([]);
  const [fin, setFin] = React.useState(false);
  const raiz = React.useRef(null);
  const rec = React.useRef(null);
  const paso = pasos[indice], total = pasos.length;
  const modelo = useModelo(paso?.es, voz.texto);

  useModalAccesible(raiz, { enfocar: true, onEscape: onClose });
  useCapaAtras(true, onClose);
  React.useEffect(() => {
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => void (document.body.style.overflow = previo);
  }, []);

  const callarRec = () => {
    try {
      rec.current?.abort();
    } catch {}
    rec.current = null;
  };
  // Cada paso empieza escuchando el modelo
  React.useEffect(() => {
    if (fin) return undefined;
    setFase("lista");
    setOido("");
    const id = setTimeout(() => voz.hablar(paso.es, 0.85), 350);
    return () => {
      clearTimeout(id);
      callarRec();
    };
  }, [indice, fin]);
  // Al terminar avisa del resultado (sella la sílaba como dominada)
  const aciertos = resultados.filter((r) => r === true).length;
  React.useEffect(() => {
    if (fin) onTerminar?.(aciertos, total);
  }, [fin]);

  // Un acierto no se pierde al repetir
  const anotar = (ok) =>
    setResultados((previo) => {
      const copia = previo.slice();
      copia[indice] = copia[indice] === true ? true : ok;
      return copia;
    });
  const sinReconocimiento = () => {
    setSinSR(true);
    setModo("comparar");
    setFase("lista");
  };

  const escuchar = () => {
    if (fase === "escuchando") return rec.current?.stop?.();
    if (!SR) return sinReconocimiento();
    voz.parar();
    try {
      const r = new SR();
      rec.current = r;
      r.lang = "es-ES";
      r.interimResults = false;
      r.maxAlternatives = 5;
      r.continuous = false;
      setFase("escuchando");
      setOido("");
      r.onresult = (ev) => {
        const dichas = [...ev.results[0]].map((a) => a.transcript);
        const ok = dichas.some((d) => matches(paso.kind, d, paso.es));
        setOido(dichas[0] || "");
        anotar(ok);
        setFase(ok ? "ok" : "mal");
      };
      r.onerror = (e) => {
        if (["network", "not-allowed", "service-not-allowed", "audio-capture"].includes(e?.error)) sinReconocimiento();
        else if (e?.error === "no-speech") {
          anotar(false);
          setFase("mal");
        }
      };
      r.onend = () => {
        setFase((f) => (f === "escuchando" ? "lista" : f));
        if (rec.current === r) rec.current = null;
      };
      r.start();
    } catch {
      sinReconocimiento();
    }
  };
  const cambiarModo = (m) => {
    callarRec(); // nunca los dos usando el micrófono a la vez
    setFase((f) => (f === "escuchando" ? "lista" : f));
    setModo(m);
  };
  const seguir = () => (indice + 1 >= total ? setFin(true) : setIndice(indice + 1));
  const repetir = () => {
    setFase("lista");
    setOido("");
    voz.hablar(paso.es, 0.55);
  };

  const cabecera = (
    <header className="vz34-pr-tope">
      <button type="button" onClick={onClose} aria-label="Cerrar · 关闭">
        <XIcon size={22} aria-hidden="true" />
      </button>
      <span className="vz34-pr-pasos" role="progressbar" aria-label="Progreso · 进度" aria-valuemin={0} aria-valuemax={total} aria-valuenow={fin ? total : indice}>
        {pasos.map((p, i) => (
          <i key={p.es} className={resultados[i] === true ? "is-bien" : resultados[i] === false ? "is-mal" : i === indice && !fin ? "is-on" : ""} />
        ))}
      </span>
      <b>
        {fin ? total : indice + 1}/{total}
      </b>
    </header>
  );
  const marco = (clase, dentro) => (
    <div className={`vz34-pr vz34-pr-practica ${clase}`} ref={raiz} role="dialog" aria-modal="true" aria-label="Práctica de pronunciación · 发音练习">
      {cabecera}
      {dentro}
    </div>
  );

  if (fin) {
    const parte = total ? aciertos / total : 0, estrellas = parte >= 0.9 ? 3 : parte >= 0.6 ? 2 : 1, dominada = parte >= 0.7;
    return marco(
      "is-fin",
      <div className="vz34-pr-final">
        <div className="vz34-pr-final__pieza">
          <span translate="no">{item.s}</span>
          {dominada && <Sello />}
        </div>
        <h2>
          {dominada ? "¡Sílaba dominada!" : "¡Buen trabajo!"} <span lang="zh-Hans">{dominada ? "音节掌握！" : "做得好！"}</span>
        </h2>
        <p className="vz34-pr-estrellas" role="img" aria-label={`${estrellas}/3`}>
          {[0, 1, 2].map((i) => (
            <StarIcon key={i} size={34} className={i < estrellas ? "is-on" : ""} fill="currentColor" aria-hidden="true" />
          ))}
        </p>
        <p>
          <b>
            {aciertos}/{total}
          </b>{" "}
          correctas · 正确{!dominada && <small>Con un 70 % la sílaba queda dominada · 达到70%即可掌握</small>}
        </p>
        <button type="button" className="vz34-pr-oro" onClick={onClose}>
          <CheckIcon size={20} aria-hidden="true" /> Volver · 返回
        </button>
        <button type="button" className="vz34-pr-boton" onClick={() => (setResultados([]), setIndice(0), setFin(false))}>
          <RotateCcwIcon size={18} aria-hidden="true" /> Practicar otra vez · 再练一次
        </button>
        <img src={`./mono/${estrellas === 3 ? "trofeo" : "feliz"}.webp`} alt="" />
      </div>,
    );
  }

  return marco(
    `is-${paso.kind}`,
    <div className={`vz34-pr-paso is-${modo}`}>
      <div className="vz34-pr-teatro">
        <Boca3D familia={familia.id} silaba={item.s} texto={voz.texto} toma={voz.toma} entrada="nada" plano="boca" onPulsar={() => voz.hablar(paso.es, 0.85)} />
      </div>
      <section className="vz34-pr-mesa">
        <p className="vz34-pr-clase">
          {paso.rotulo[0]} <span lang="zh-Hans">{paso.rotulo[1]}</span>
        </p>
        <div key={indice} className={`vz34-pr-objetivo${voz.texto === paso.es ? " is-sonando" : ""}`}>
          <h2 translate="no">{paso.kind === "silaba" ? paso.es : <Resaltar texto={paso.es} silaba={item.s} />}</h2>
          {fase === "ok" && <Sello texto="好" />}
        </div>
        <p className="vz34-pr-zh" lang="zh-Hans">
          {paso.zh}
        </p>
        <div className="vz34-pr-dos">
          <button type="button" className="vz34-pr-boton" onClick={() => voz.hablar(paso.es, 0.85)}>
            <Volume2Icon size={19} aria-hidden="true" /> Escuchar · 听
          </button>
          <button type="button" className="vz34-pr-boton" onClick={() => voz.hablar(paso.es, 0.55)}>
            <SnailIcon size={19} aria-hidden="true" /> Lento · 慢速
          </button>
        </div>

        {SR && !sinSR && micro && (
          <div className="vz34-pr-modos" role="radiogroup" aria-label="Modo de práctica · 练习方式">
            {[["decir", MicIcon, "Dilo", "语音识别"], ["comparar", AudioLinesIcon, "Graba y compara", "录音对比"]].map(([k, Icono, es, zh]) => (
              <button key={k} type="button" role="radio" aria-checked={modo === k} onClick={() => cambiarModo(k)}>
                <Icono size={18} aria-hidden="true" /> {es} <small>{zh}</small>
              </button>
            ))}
          </div>
        )}

        {modo === "decir" ? (
          <div className="vz34-pr-decir">
            <button type="button" className={`vz34-pr-micro${fase === "escuchando" ? " is-on" : ""}`} onClick={escuchar} aria-label={fase === "escuchando" ? "Parar · 停止" : "Hablar · 说话"}>
              <MicIcon size={36} aria-hidden="true" />
            </button>
            <p role="status">{fase === "escuchando" ? "Te escucho… · 正在听…" : "Pulsa y dilo en voz alta · 点击并大声说"}</p>
          </div>
        ) : (
          <>
            {sinSR && <p className="vz34-pr-nota">El reconocimiento de voz no está disponible: grábate y compara · 语音识别不可用：请录音后自己对比</p>}
            {micro ? <ComparaOndas key={paso.es} texto={paso.es} modelo={modelo} voz={voz} /> : <p className="vz34-pr-nota">Este navegador no da acceso al micrófono: escucha y repite en voz alta · 此浏览器无法使用麦克风，请听后跟读</p>}
            {fase !== "ok" && (
              <div className="vz34-pr-dos">
                <button type="button" className="vz34-pr-boton" onClick={() => (anotar(true), setFase("ok"))}>
                  <CheckIcon size={19} aria-hidden="true" /> Lo dije bien · 我说对了
                </button>
                <button type="button" className="vz34-pr-boton" onClick={seguir}>
                  Saltar · 跳过 <ArrowRightIcon size={18} aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}
      </section>
      {(fase === "ok" || fase === "mal") && (
        <footer className={`vz34-pr-veredicto is-${fase}`} role="status">
          <p>
            <b>{fase === "ok" ? "¡Muy bien! · 太棒了！" : "Casi… inténtalo otra vez · 差一点，再试一次"}</b>
            {oido && <span>Te he oído: «{oido}» · 我听到</span>}
          </p>
          {fase === "mal" && (
            <button type="button" className="vz34-pr-boton" onClick={repetir}>
              <RotateCcwIcon size={18} aria-hidden="true" /> Repetir · 再试
            </button>
          )}
          <button type="button" className={fase === "ok" ? "vz34-pr-oro" : "vz34-pr-boton"} onClick={seguir}>
            {fase === "ok" ? "Continuar · 继续" : "Saltar · 跳过"} <ArrowRightIcon size={18} aria-hidden="true" />
          </button>
        </footer>
      )}
    </div>,
  );
}
