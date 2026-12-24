import * as React from "react";
import { ZapIcon, TargetIcon, ClockIcon } from "lucide-react";
import { MedallonUnidad } from "../tres/index.jsx";
import { esperaMedalla } from "../tres/esperasSecciones.jsx";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { numeroChino } from "../tres/trazos.js";
import { sinMovimiento, vibrar } from "./Pieza.jsx";

/*
 * Final: las piezas acertadas salen de sus cuentas en la barra, se abren en el aire enseñando lo aprendido y vuelan al
 * medallón 3D, que se va llenando de oro. Todo ocurre en una capa sin eventos: «Continuar» funciona desde el principio.
 */
const MAX_PIEZAS = 8;

function Volar({ palabras, medalla, alLlegar }) {
  const capa = React.useRef(null);
  React.useEffect(() => {
    // Despega cuando el medallón 3D ya está en su sitio (o sin él, si tarda)
    const t0 = performance.now();
    let vuelos = [];
    const espera = setInterval(() => {
      if (!medalla.current?.querySelector(".tres:is(.listo, .fallo)") && performance.now() - t0 < 1200) return;
      clearInterval(espera);
      vuelos = despegar();
    }, 60);
    return () => {
      clearInterval(espera);
      vuelos.forEach((a) => a.cancel());
    };
  }, []);
  const despegar = () => {
    const nodos = [...capa.current.children];
    const marco = capa.current.closest(".un34-lec").getBoundingClientRect();
    const cuentas = [...document.querySelectorAll(".un34-hilo__cuenta.is-ok")];
    // Sitio para leer cada pieza: alrededor del medallón (su centro queda libre), sin pisar el título, la barra ni otra pieza. Si no cabe, no se abre
    const titulo = capa.current.parentElement.querySelector("h2").getBoundingClientRect();
    const m0 = medalla.current.getBoundingClientRect();
    const alLado = titulo.left > m0.right; // en PC el texto va a la derecha
    const zona = { l: marco.left + 8, r: alLado ? titulo.left - 12 : marco.right - 8, t: marco.top + 64, b: alLado ? marco.bottom - 130 : titulo.top - 20 };
    const puestas = [];
    const sitio = (w, h, k) => {
      for (let j = 0; j < 72; j++) {
        const ang = -Math.PI / 2 + ((k + 0.5) / nodos.length) * Math.PI * 2 + (((j % 24) + 1) >> 1) * (j % 2 ? 0.26 : -0.26);
        const radio = [0.62, 0.52, 0.42][Math.floor(j / 24)];
        const x = Math.max(zona.l, Math.min(zona.r - w, m0.left + m0.width / 2 + Math.cos(ang) * m0.width * radio - w / 2));
        const y = Math.max(zona.t, Math.min(zona.b - h, m0.top + m0.height / 2 + Math.sin(ang) * m0.height * radio - h / 2));
        if (puestas.every((q) => x + w + 6 < q.x || q.x + q.w + 6 < x || y + h + 12 < q.y || q.y + q.h + 12 < y)) {
          puestas.push({ x, y, w, h });
          return [x, y];
        }
      }
      return null;
    };
    return nodos.map((n, k) => {
      const m = medalla.current.getBoundingClientRect();
      const w = n.offsetWidth / 2;
      const h = n.offsetHeight / 2;
      const c = cuentas[Math.floor((k * cuentas.length) / nodos.length)]?.getBoundingClientRect();
      const x0 = (c ? c.left + c.width / 2 : innerWidth / 2) - w;
      const y0 = (c ? c.top + c.height / 2 : 30) - h;
      const cx = m.left + m.width / 2 - w;
      const cy = m.top + m.height / 2 - h;
      const lugar = sitio(w * 2, h * 2, k);
      const [x1, y1] = lugar || [(x0 + cx) / 2, (y0 + cy) / 2];
      const abierta = lugar ? 1 : 0.12;
      const an = n.animate(
        [
          { transform: `translate(${x0}px, ${y0}px) perspective(700px) rotateX(-180deg) scale(.12)`, opacity: 0, easing: "cubic-bezier(.2,.8,.3,1)" },
          { transform: `translate(${x1}px, ${y1}px) perspective(700px) rotateX(0deg) scale(${abierta})`, opacity: 1, offset: 0.4 },
          { transform: `translate(${x1}px, ${y1 - 6}px) perspective(700px) rotateX(0deg) scale(${abierta})`, opacity: 1, offset: 0.68, easing: "cubic-bezier(.6,0,.8,.4)" },
          { transform: `translate(${cx}px, ${cy}px) perspective(700px) rotateY(160deg) scale(.1)`, opacity: 0 },
        ],
        { duration: 1500, delay: 120 + k * 150, fill: "both" },
      );
      an.onfinish = () => alLlegar(k + 1);
      return an;
    });
  };
  return (
    <div className="un34-enjambre" ref={capa} aria-hidden="true">
      {palabras.map((p, i) => (
        <span key={i}>{p}</span>
      ))}
    </div>
  );
}

const NUM = ({ hasta, antes = "", despues = "" }) => {
  const [n, setN] = React.useState(() => (sinMovimiento() ? hasta : 0));
  React.useEffect(() => {
    if (sinMovimiento()) return undefined;
    let raf = 0;
    const t0 = performance.now();
    const paso = (t) => {
      const p = Math.min(1, Math.max(0, t - t0) / 900);
      setN(Math.round(hasta * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [hasta]);
  return <>{antes}{n}{despues}</>;
};

// Mientras carga la medalla 3D (o si no la hay): la misma pieza en plano, jade y oro, con el número de la unidad
function MedallaPlana({ numero, pct }) {
  const cifras = [...numeroChino(numero)];
  const lado = [54, 33, 21][cifras.length - 1];
  return (
    <svg className="un34-fin__plano" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="58" fill="#c98f2c" stroke="#6d420c" strokeWidth="2" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="#4d0913" strokeWidth="7" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="#ffe08a" strokeWidth="7" pathLength="100" strokeDasharray={`${pct} 100`} transform="rotate(-90 60 60)" />
      <circle cx="60" cy="60" r="43" fill="#d9a13a" stroke="#6d420c" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="37" fill="#0f5c3c" stroke="#ffe39a" strokeWidth="2" />
      <g fill="#ffd873" textAnchor="middle" lang="zh" translate="no" style={{ fontSize: lado }}>
        {cifras.map((c, i) => (
          <text key={i} x="60" y={60 + (i - (cifras.length - 1) / 2) * lado * 0.92 + lado * 0.36}>{c}</text>
        ))}
      </g>
    </svg>
  );
}

export function FinalLeccion({ result, lesson, nivel, ganadas }) {
  const medalla = React.useRef(null);
  const palabras = React.useMemo(() => [...new Set(ganadas)].filter((p) => String(p).length <= 28 && !/[\u3400-\u9fff]/.test(p)).slice(-MAX_PIEZAS), [ganadas]);
  const vuela = palabras.length > 0 && !sinMovimiento();
  // Con lección de clase, el oro es el avance de la clase (lecciones hechas de 5); en prácticas sueltas, la precisión
  const meta = result.hechas ? (result.hechas / 5) * 100 : result.accuracy;
  const base = result.hechas ? ((result.hechas - 1) / 5) * 100 : 0;
  const [llenas, setLlenas] = React.useState(0);
  const pct = vuela ? base + ((meta - base) * llenas) / palabras.length : meta;
  const llegar = React.useCallback((k) => {
    setLlenas(k);
    vibrar("toque");
    if (!sinMovimiento()) medalla.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
  }, []);
  const titulo = result.unitDone ? `¡Clase ${result.clase} de la unidad ${result.unit} completada!` : result.perfect ? "¡Lección perfecta!" : "¡Lección completada!";
  const tituloZh = result.unitDone ? `第${result.clase}课完成` : result.perfect ? "满分完成！" : "课程完成！";
  return (
    <div className="un34-fin">
      <div className="un34-fin__medalla" ref={medalla}>
        <span className="un34-fin__halo" aria-hidden="true" />
        <MedallonUnidad
          unidad={Number(lesson.modulo) || 1}
          nivel={nivel}
          icono={lesson.emoji}
          progreso={pct}
          entrada={false}
          espera={esperaMedalla(Number(lesson.modulo) || 1, nivel || "A1", pct)}
          alternativa={
            <MedallaPlana numero={Number(lesson.modulo) || 1} pct={pct} />
          }
          style={{ width: "100%" }}
        />
        <span key={llenas} className={llenas ? "un34-fin__golpe" : ""} aria-hidden="true" />
      </div>
      <div className="un34-fin__texto">
        <h2>{titulo}</h2>
        <p lang="zh">{tituloZh}</p>
        {result.hechas > 0 && (
          <div className="un34-fin__clase">
            <span>
              Clase {result.clase} · 第{result.clase}课
            </span>
            <span className="un34-fin__cinco" role="img" aria-label={`${result.hechas}/5`}>
              {[1, 2, 3, 4, 5].map((k) => (
                <i key={k} className={k <= result.hechas ? "is-hecha" : ""} />
              ))}
            </span>
            <b>{result.hechas}/5</b>
          </div>
        )}
        <dl className="un34-fin__datos">
          <div>
            <dt><ZapIcon size={18} aria-hidden="true" /> XP</dt>
            <dd><NUM hasta={result.xp} antes="+" /></dd>
          </div>
          <div>
            <dt><TargetIcon size={18} aria-hidden="true" /> Precisión · 正确率</dt>
            <dd><NUM hasta={result.accuracy} despues="%" /></dd>
          </div>
          <div>
            <dt><ClockIcon size={18} aria-hidden="true" /> Tiempo · 用时</dt>
            <dd>{Math.floor(result.seconds / 60)}:{String(result.seconds % 60).padStart(2, "0")}</dd>
          </div>
        </dl>
        {(result.levelUp || result.goalReached || result.newBadges?.length > 0) && (
          <ul className="un34-fin__logros">
            {result.levelUp && <li><ZapIcon size={18} aria-hidden="true" /> ¡Subes de nivel! · 升级了！</li>}
            {result.goalReached && <li><TargetIcon size={18} aria-hidden="true" /> ¡Meta diaria cumplida! · 完成今日目标</li>}
            {result.newBadges?.map((b) => (
              <li key={b.id}><Emoji3D emoji={b.emoji} size={24} style={{ filter: "none" }} /> Logro: {b.es} · {b.zh}</li>
            ))}
          </ul>
        )}
      </div>
      {vuela && <Volar palabras={palabras} medalla={medalla} alLlegar={llegar} />}
    </div>
  );
}
