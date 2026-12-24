// Las cuatro columnas del aprobado: pabellón 3D (o su alternativa plana), y debajo las cuatro notas alineadas con sus columnas.
import * as React from "react";
import { BookOpenIcon, PenLineIcon, HeadphonesIcon, MicIcon, CheckIcon } from "lucide-react";
import { Objeto } from "../tres/index.jsx";
import { esperaPabellon } from "../dele/esperasDele.jsx";
import { ORDEN, EJES, MARCA, PIE, altura, tejado } from "./pabellonReglas.js";
import { perezosaAdorno } from "../../lib/perezosa.js";

export const ICONO = { lectura: BookOpenIcon, audicion: HeadphonesIcon, escritura: PenLineIcon, oral: MicIcon };
export const NOMBRE = { lectura: ["Lectura", "阅读"], audicion: ["Audición", "听力"], escritura: ["Escritura", "写作"], oral: ["Oral", "口语"] };
export const coma = (n) => String(Math.round(n * 10) / 10).replace(".", ",");
const Pieza = perezosaAdorno(() => import("../tres/ObjetoPabellon.jsx"));

// Solo si no hay WebGL: el pabellón con las notas del alumno, dibujado plano. Mientras carga el 3D no sale (ver esperasDele.jsx)
function PabellonPlano({ notas, apto, elegida }) {
  const t = tejado(notas, apto), E = 50, X = (x) => 243 + x * E, Y = (y) => 268 - y * E;
  const giro = (-Math.atan(t.b) * 180) / Math.PI;
  return (
    <svg className="de34p-plano" viewBox="0 0 486 324" aria-hidden="true">
      <defs>
        <linearGradient id="de34p-laca" x1="0" x2="1"><stop offset="0" stopColor="#5d0810" /><stop offset=".35" stopColor="#c0222c" /><stop offset="1" stopColor="#5a0710" /></linearGradient>
        <linearGradient id="de34p-teja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c5a4a" /><stop offset="1" stopColor="#1c9079" /></linearGradient>
        <linearGradient id="de34p-marmol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe4cf" /><stop offset="1" stopColor="#a8957c" /></linearGradient>
      </defs>
      <ellipse cx="243" cy="308" rx="236" ry="12" fill="#1a0205" opacity=".5" />
      <path d="M36 268h414v8h-6v18h10v12H32v-12h10v-18h-6z" fill="url(#de34p-marmol)" />
      <path d="M196 276h94l8 30H188z" fill="#d9cbb1" /><path d="M193 284h100M191 292h104M189 300h108" stroke="#8e7a60" strokeWidth="1.5" />
      {t.modo === "obra" && <path d="M92 268V14M394 268V14M76 18h334M170 18l-44 78M170 18l36 78M316 18l-36 78M316 18l44 78" stroke="#c79a45" strokeWidth="4" fill="none" />}
      {EJES.map((x, i) => {
        const n = notas[i], alto = t.a + t.b * x, viga = Y(alto), falta = n == null ? 0 : alto - altura(n), pie = <path d={`M${X(x) - 18} 268v-8h5l3-7h20l3 7h5v8z`} fill="url(#de34p-marmol)" stroke={i === elegida ? "#f2c14e" : "none"} strokeWidth="2" />;
        return (
          <g key={x}>
            {pie}
            {falta > 0.05 && (apto
              ? <path d={`M${X(x) - 13} ${viga}h26l-5 7h-16zM${X(x) - 7} ${viga}h14V${Y(altura(n))}h-14z`} fill="#e2a93a" />
              : <path d={`M${X(x) - 5} ${viga}V${Y(altura(n))}M${X(x) + 5} ${viga}V${Y(altura(n))}M${X(x) - 21} ${viga}V268M${X(x) + 21} ${viga}V268M${X(x) - 27} ${Y(altura(n)) + 4}h54`} stroke="#c79a45" strokeWidth="4" fill="none" />)}
            {n == null ? (
              <path d={`M${X(x) - 22} 268V188M${X(x) + 22} 268V188M${X(x) - 28} 208h56M${X(x) - 28} 236h56`} stroke="#c79a45" strokeWidth="3" fill="none" />
            ) : (
              <>
                <rect x={X(x) - 10} y={Y(altura(n))} width="20" height={Math.max(0, (altura(n) - PIE) * E)} fill="url(#de34p-laca)" />
                <rect x={X(x) - 12} y={Y(altura(n))} width="24" height="8" fill="#e2a93a" />
              </>
            )}
          </g>
        );
      })}
      <path d={`M${X(-3.7)} ${Y(MARCA)}H${X(3.7)}`} stroke="#ffd36e" strokeWidth="2" />
      <g transform={`translate(243 ${Y(t.a)}) rotate(${giro})`}>
        <rect x="-182" y="-17" width="364" height="17" fill="#17509a" stroke="#e2a93a" strokeWidth="1.5" />
        <path d="M-222 -58C-190 -46 -170 -44 -150 -44H150C170 -44 190 -46 222 -58C186 -66 160 -78 138 -100H-138C-160 -78 -186 -66 -222 -58z" fill="url(#de34p-teja)" />
        <path d="M-144 -100l-6 -24q14 2 16 14H134q2 -12 16 -14l-6 24z" fill="#e2a93a" />
        <path d="M-222 -58C-190 -46 -170 -44 -150 -44H150C170 -44 190 -46 222 -58" fill="none" stroke="#e2a93a" strokeWidth="4" />
        <rect x="-40" y="-46" width="80" height="40" rx="3" fill={apto ? "#c01722" : "#0c1f45"} stroke="#e2a93a" strokeWidth="4" />
        <text x="0" y="-17" textAnchor="middle" fontSize="25" fontWeight="700" fill="#ffd36e">{apto ? "合格" : "贡院"}</text>
      </g>
    </svg>
  );
}

export function PabellonApto({ nivel, prevision, elegida, elegir, className = "" }) {
  const notas = ORDEN.map((k) => prevision.pruebas[k]);
  const { g1, g2 } = prevision;
  const apto = g1 >= 30 && g2 >= 30;
  const n = ORDEN.indexOf(elegida);
  const raiz = React.useRef(null);
  const sitios = React.useRef(EJES.map((x) => 0.5 + x / 9.72));
  const avisar = React.useCallback((v) => {
    sitios.current = v;
    // las notas de debajo se colocan justo bajo cada columna
    raiz.current?.style.setProperty("--ancho", `${(v[1] - v[0]) * 400}%`);
  }, []);
  const faltan = notas.filter((v) => v == null).length;
  const etiqueta = `Pabellón del examen ${nivel}. ${ORDEN.map((k, i) => `${NOMBRE[k][0]}: ${notas[i] == null ? "sin nota" : `${coma(notas[i])} de 25`}`).join("; ")}. ${apto ? "Los dos grupos llegan a 30: apto" : faltan ? "Tejado en obras" : "El tejado aún no encaja"}. Flechas para elegir columna · 四根柱子代表四项考试，用方向键选择`;
  const grupo = (id, es, zh, suma) => (
    <p className={`de34p-grupo ${suma >= 30 ? "ok" : ""}`} key={id}>
      <span>
        {es} <span lang="zh">{zh}</span>
      </span>
      <b>{suma == null ? "—" : coma(suma)}<small>/50</small></b>
      <span className="de34p-grupo__e">{suma == null ? <>mínimo 30 <span lang="zh">最低30</span></> : suma >= 30 ? <><CheckIcon size={14} strokeWidth={3} aria-hidden="true" /> llega <span lang="zh">达标</span></> : <>faltan {coma(30 - suma)} <span lang="zh">还差</span></>}</span>
    </p>
  );
  return (
    <div className={`de34p-pab ${apto ? "apto" : ""} ${className}`} ref={raiz}>
      <Objeto
        Pieza={Pieza}
        clase="pabellon"
        className="de34p-obj"
        etiqueta={etiqueta}
        valores={{ notas, apto, elegida: n, nivel, avisar }}
        espera={esperaPabellon(notas, n)}
        alternativa={<PabellonPlano notas={notas} apto={apto} elegida={n} />}
        onPasar={(d) => elegir(ORDEN[(n + d + 4) % 4 || 0])}
        onPulsar={(e) => {
          if (!e.detail) return elegir(ORDEN[n < 0 ? 0 : n]); // Intro o espacio
          const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
          let i = 0;
          sitios.current.forEach((s, k) => { if (Math.abs(s - x) < Math.abs(sitios.current[i] - x)) i = k; });
          elegir(ORDEN[i]);
        }}
      />
      <div className="de34p-notas" role="group" aria-label="Las cuatro pruebas · 四项考试">
        {ORDEN.map((k, i) => {
          const Icono = ICONO[k], v = notas[i], bien = v >= 15;
          return (
            <button key={k} type="button" className={`de34p-nota ${v == null ? "vacia" : bien ? "ok" : "baja"}`} aria-pressed={k === elegida} onClick={() => elegir(k)}>
              <span className="de34p-nota__n">
                <Icono size={16} aria-hidden="true" /> {NOMBRE[k][0]}
              </span>
              <span lang="zh">{NOMBRE[k][1]}</span>
              <b>{v == null ? "—" : coma(v)}<small>/25</small></b>
              <span className="de34p-nota__e">{v == null ? "Sin nota" : bien ? <><CheckIcon size={13} strokeWidth={3.4} aria-hidden="true" /> Vas bien</> : `Faltan ${coma(15 - v)}`} <span lang="zh">{v == null ? "暂无" : bien ? "不错" : "还差"}</span></span>
            </button>
          );
        })}
      </div>
      <div className="de34p-grupos">
        {grupo("g1", "Grupo 1", "第一组", g1)}
        {grupo("g2", "Grupo 2", "第二组", g2)}
      </div>
    </div>
  );
}
