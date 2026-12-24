import {
  MicIcon,
  SparklesIcon,
  GraduationCapIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  TriangleAlertIcon,
  ArrowLeftIcon,
  ClockIcon,
  KeyRoundIcon,
  LoaderCircleIcon,
  TargetIcon,
  SquareIcon,
  EyeOffIcon,
  CircleCheckIcon,
  RotateCcwIcon,
  ArrowRightIcon,
  ClipboardListIcon,
  ImageIcon,
  UserCheckIcon,
} from "lucide-react";
import { EsperaSala } from "../../components/examen/EsperaSala.jsx";
import * as React from "react";
import TextoDele from "../../components/dele/TextoDele.jsx";
import { createPortal } from "react-dom";
import { FileDownIcon } from "lucide-react";
import { CuotaIA } from "../../components/ui/CuotaIA.jsx";
import ImpresionExamen from "../../components/examen/ImpresionExamen.jsx";
import { CapaImpresion } from "../../components/impresion/BotonImprimir.jsx";
import { useDescargaProtegida } from "../../components/impresion/PuertaDescarga.jsx";
import { PRUEBAS_SX, TareasTabs, Instrucciones, OndasCirculares, resaltarFrase, formatoReloj, recurso } from "../../components/examen/SalaExamen.jsx";
import { AvisoBorrar, AvisoPendientes, MapaPreguntas } from "../../components/examen/MapaSala.jsx";
import { Atril, BarraPulgar, CapaSala, Viga } from "../../components/examen/nueva/Marco.jsx";
import { Perla, useSalaAncha } from "../../components/examen/nueva/Perla.jsx";
import { PanelLectura, Pliego, verEnRollo } from "../../components/examen/nueva/Pliego.jsx";
import { Pregunta, esDeLetras, letraDe, ordenDe } from "../../components/examen/nueva/Pregunta.jsx";
import { Gong, PergaminoVivo } from "../../components/examen/nueva/Gong.jsx";
import { Encargo, PanelEscritura, PergaminoEscrito, ReglaPalabras } from "../../components/examen/nueva/Escribania.jsx";
import { ResultadoOficial } from "../../components/examen/ResultadoSala.jsx";
import { ExamenNoExiste } from "../../components/examen/ExamenNoExiste.jsx";
import { HojaInferior } from "../../components/app/HojaInferior.jsx";
import "../../styles/v14-fix-examenes.css";
import { claveOficial } from "../../lib/vocesDele.js";
import { cargarVocesDele } from "../../lib/vocesDeleApp.js";
import { textosPorPregunta } from "../../lib/textosBreves.js";
import { audiosDeGuion, audiosDeTarea, enunciadosRelacionar } from "../../lib/audioPreguntas.js";
import { useDatoReproductor, useReproductorExamen } from "../../lib/reproductorExamen.js";
import { BotonSeguido, ReproductorAudio, ReproductorPartes } from "../../components/examen/AudioPregunta.jsx";
import { TranscripcionViva } from "../../components/examen/TranscripcionViva.jsx";
import { useOlvidarTextoAlSalir } from "../../lib/transcripcionViva.js";
import { useParams } from "react-router";
import { u as u_1, C as C_2 } from "../../components/CorrectionDisplay.jsx";
import { StarfieldBackground } from "../../components/fx/StarfieldBackground.jsx";
import { useLanguage } from "../../lib/i18n.jsx";
import {
  i as i_2,
  b as b_1,
  c as c_2,
  e,
  d,
  f,
  o,
  g,
  m,
  q,
  n,
  s,
  l as listaModelos,
} from "../../lib/oficial-loader.js";
import "../../styles/movil-dele.css";
const c = "#e0b566";
const C = "#f6dfa8";
// Paleta imperial (laca roja + tinta) igual para todos los niveles: el papel es claro, el acento debe ser oscuro (AA)
const ACENTO_IMPERIAL = { color: "#c8102e", glow: "#8f0c21" };
const be = { A1: ACENTO_IMPERIAL, A2: ACENTO_IMPERIAL, B1: ACENTO_IMPERIAL, B2: ACENTO_IMPERIAL };
// La cabecera de la sala (código del modelo, modo, reloj, PDF) cambia de ancho al llegar Cinzel y la fila se
// partía después del primer pintado (salto de diseño, CLS 0,25). Mientras llegan los datos del examen se esperan
// también sus fuentes (1,5 s como mucho): la sala se pinta una sola vez, ya con su aspecto final.
const FUENTES_SALA = ["900 12px Cinzel", '800 12.5px "Plus Jakarta Sans"', '700 18px "JetBrains Mono"'];
function fuentesDeSala(maximo = 1500) {
  const fuentes = typeof document !== "undefined" ? document.fonts : null;
  if (!fuentes?.load) return Promise.resolve();
  return new Promise((listo) => {
    let hecho = false;
    const fin = () => {
      if (hecho) return;
      hecho = true;
      clearTimeout(tope);
      listo();
    };
    const tope = setTimeout(fin, maximo);
    // La hoja de Google Fonts llega asíncrona: hasta que registra sus caras, load() no tiene nada que cargar
    const intentar = () => {
      if (hecho) return;
      if ([...fuentes].some((f) => f.family.replace(/["']/g, "") === "Cinzel")) Promise.all(FUENTES_SALA.map((f) => fuentes.load(f))).then(fin, fin);
      else setTimeout(intentar, 60);
    };
    intentar();
  });
}
// Barajado de opciones estable por examen (semilla = nivel + modelo) para poder guardar y continuar
function zs(t) {
  let semilla = 0;
  for (const ch of `${t.nivel || t.level || ""}-${t.modelo || t.id || ""}`) semilla = (Math.imul(semilla, 31) + ch.charCodeAt(0)) | 0;
  const r = () => {
    semilla = (semilla + 0x6d2b79f5) | 0;
    let x = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const l = (n) => {
    const x = n.slice();
    for (let u = x.length - 1; u > 0; u--) {
      const d = Math.floor(r() * (u + 1));
      [x[u], x[d]] = [x[d], x[u]];
    }
    return x;
  };
  const s = new Map();
  const pruebas = (t.pruebas || []).map((n) => ({
    ...n,
    tareas: (n.tareas || []).map((x) => {
      const items = (x.items || []).map((d) => {
        const b = d.opciones || [];
        if (b.length > 3 || b.every((v) => /^[A-Z]$/.test(String(v).trim())) || b.length < 2) {
          s.set(`${n.prueba}-${x.num}-${d.num}`, d.correcta);
          return d;
        }
        const j = l(b.map((v, N) => N));
        s.set(`${n.prueba}-${x.num}-${d.num}`, j.indexOf(d.correcta));
        return {
          ...d,
          opciones: j.map((v) => b[v]),
          correcta: j.indexOf(d.correcta),
        };
      });
      return {
        ...x,
        items,
      };
    }),
  }));
  let t_claves = t.claves;
  if (t.claves) {
    const n = (x) => {
      if (x === "auditiva") {
        return 2;
      }
      return 1;
    };
    t_claves = Object.fromEntries(
      Object.entries(t.claves).map(([x, u]) => [
        x,
        u.map((d) => ({
          ...d,
          items: (d.items || []).map((b) => {
            const correcta = s.get(`${n(x)}-${d.tarea}-${b.num}`);
            if (correcta === undefined) {
              return b;
            }
            return {
              ...b,
              correcta,
            };
          }),
        })),
      ]),
    );
  }
  return {
    ...t,
    pruebas,
    claves: t_claves,
  };
}
function EsComponent({ texto }) {
  const r = texto.replace(/^\[|\]$/g, "").replace(/^FOTOGRAF[IÍ]A\s*\d*\s*:?\s*/i, "");
  const l = (texto.match(/FOTOGRAF[IÍ]A\s*\d*/i) || ["FOTOGRAFÍA"])[0];
  return (
    <div
      className="rounded-2xl overflow-hidden mb-3.5"
      style={{
        border: `1px solid ${c}35`,
        background: "linear-gradient(140deg, rgba(224,181,102,.07), rgba(0,0,0,.3))",
      }}
    >
      <div
        className="flex items-center gap-2 px-4 py-2.5"
        style={{
          background: "rgba(0,0,0,.3)",
          borderBottom: `1px solid ${c}22`,
        }}
      >
        <ImageIcon
          size={13}
          style={{
            color: c,
          }}
        />
        <span
          className="text-[11px] font-black uppercase tracking-[0.2em]"
          style={{
            color: C,
          }}
        >
          {l.toUpperCase()}
        </span>
      </div>
      <p className="p-4 text-white/70 text-[13px] leading-[1.75]">{r}</p>
    </div>
  );
}
function TsComponent({ escena, semilla }) {
  const l = [
    ["#1e3a5f", "#2d6a8f", "#f4a261", "#e9c46a"],
    ["#2a1e3f", "#4c3a73", "#f6bd60", "#84a98c"],
    ["#0f3d3e", "#1b6b62", "#f2cc8f", "#e07a5f"],
    ["#3d2b1f", "#6b4f3a", "#ffd6a5", "#a3b18a"],
  ];
  const s = l[semilla % l.length];
  return (
    <div
      className="rounded-2xl overflow-hidden relative mb-3.5"
      style={{
        border: `1px solid ${c}35`,
        background: "#0a0d1c",
      }}
    >
      <svg viewBox="0 0 400 240" className="w-full block">
        <defs>
          <linearGradient id="cielo2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={s[0]} />
            <stop offset="100%" stopColor={s[1]} />
          </linearGradient>
        </defs>
        <rect width="400" height="240" fill="url(#cielo2)" />
        <circle cx="318" cy="54" r="26" fill={s[2]} opacity="0.5" />
        <rect x="0" y="150" width="400" height="90" fill={s[3]} opacity="0.7" />
        <rect x="18" y="86" width="46" height="66" fill={s[0]} opacity="0.85" />
        <rect x="300" y="92" width="52" height="60" fill={s[1]} opacity="0.75" />
        <circle cx="120" cy="122" r="12" fill={s[2]} />
        <rect x="110" y="134" width="20" height="34" rx="7" fill={s[1]} />
        <circle cx="272" cy="118" r="12" fill={s[3]} />
        <rect x="262" y="130" width="20" height="38" rx="7" fill={s[2]} />
      </svg>
      {escena && (
        <div
          className="p-3"
          style={{
            background: "rgba(255,255,255,.03)",
            borderTop: `1px solid ${c}20`,
          }}
        >
          <div
            className="text-[11px] font-black uppercase tracking-wider mb-1"
            style={{
              color: c,
            }}
          >
            {escena.titulo}
          </div>
          <p className="text-white/55 text-[12.5px] leading-relaxed">{escena.descripcion}</p>
        </div>
      )}
    </div>
  );
}
function VeComponent({ rubrica, color }) {
  const { t: t_1 } = useLanguage();
  if (f(rubrica)) {
    return (
      <div className="space-y-2.5">
        {rubrica.map((s, g) => (
          <div
            key={g}
            className="rounded-xl overflow-hidden"
            style={{
              background: "rgba(0,0,0,.2)",
              border: "1px solid rgba(255,255,255,.07)",
            }}
          >
            <div
              className="px-3.5 py-2 flex items-center gap-2"
              style={{
                background: `${color}10`,
                borderBottom: "1px solid rgba(255,255,255,.06)",
              }}
            >
              <TargetIcon
                size={12}
                style={{
                  color,
                }}
              />
              <span
                className="text-[11.5px] font-black uppercase tracking-wider"
                style={{
                  color: `${color}dd`,
                }}
              >
                {s.criterio}
              </span>
              {s.descripcion && <span className="text-[11px] text-white/35">{s.descripcion}</span>}
            </div>
            <div
              className="divide-y"
              style={{
                borderColor: "rgba(255,255,255,.05)",
              }}
            >
              {(s.bandas || []).map((i, n) => (
                <div key={n} className="flex items-start gap-3 px-3.5 py-2.5">
                  <span
                    className="shrink-0 mt-0.5 px-2 py-0.5 rounded-md text-[11px] font-black"
                    style={{
                      background: /no apto|insuficiente|0|1/i.test(i.banda)
                        ? "rgba(200,16,46,.13)"
                        : "rgba(46,107,63,.13)",
                      color: /no apto|insuficiente|0|1/i.test(i.banda) ? "#a3122a" : "#2e6b3f",
                    }}
                  >
                    {i.banda}
                    {i.puntos ? ` · ${i.puntos}` : ""}
                  </span>
                  <span className="text-white/60 text-[12px] leading-relaxed flex-1">{i.descriptor}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        <p className="text-[11px] text-white/25">
          {t_1(
            "En el examen real, la expresión escrita la valoran dos calificadores y la oral, el entrevistador (40 %) y un calificador (60 %).",
            "真实考试中，书面表达由两位评分员评定，口语由面试官（40%）和评分员（60%）评定。",
          )}
        </p>
      </div>
    );
  }
  return null;
}
function OsComponent({ entrevistador, color }) {
  const { t: t_1 } = useLanguage();
  if (m(entrevistador)) {
    return (
      <div
        className="rounded-2xl overflow-hidden mb-3.5"
        style={{
          background: "linear-gradient(140deg, rgba(200,150,30,.06), rgba(0,0,0,.26))",
          border: "1px solid rgba(200,150,30,.22)",
        }}
      >
        <div
          className="flex items-center gap-2 px-4 py-3"
          style={{
            background: "rgba(0,0,0,.28)",
            borderBottom: "1px solid rgba(200,150,30,.18)",
          }}
        >
          <UserCheckIcon size={14} className="ofx-acento" />
          <span className="text-[11px] font-black uppercase tracking-[0.18em] ofx-acento">
            {t_1("Guion del entrevistador", "考官脚本")}
          </span>
          {entrevistador.tiempos && (
            <span className="ml-auto text-[11px] font-bold text-white/40">
              <ClockIcon size={10} className="inline mr-1" />
              {entrevistador.tiempos}
            </span>
          )}
        </div>
        <div className="p-4 space-y-3">
          {(entrevistador.fases || []).map((s, g) => (
            <div
              key={g}
              className="rounded-xl p-3.5"
              style={{
                background: "rgba(255,255,255,.03)",
                border: "1px solid rgba(255,255,255,.07)",
              }}
            >
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[11.5px] font-black text-white/85">{s.fase}</span>
                {s.tiempo && (
                  <span
                    className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                    style={{
                      background: "rgba(200,150,30,.14)",
                      color: "#d8b4fe",
                    }}
                  >
                    {s.tiempo}
                  </span>
                )}
              </div>
              {q(s) && <p className="text-white/55 text-[12px] leading-relaxed mb-2">{q(s)}</p>}
              {(s.preguntas || []).length > 0 && (
                <ul className="space-y-1.5">
                  {(s.preguntas || []).map((i, n) => (
                    <li key={n} className="flex items-start gap-2 text-[12.5px] text-white/70">
                      <span
                        className="font-mono text-[11px] mt-0.5 shrink-0"
                        style={{
                          color,
                        }}
                      >
                        {n + 1}.
                      </span>
                      <span className="leading-relaxed">{i}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {n(entrevistador).length > 0 && (
            <div
              className="rounded-xl p-3.5"
              style={{
                background: "rgba(255,255,255,.03)",
                border: "1px solid rgba(255,255,255,.07)",
              }}
            >
              <div className="text-[11px] font-black uppercase tracking-[0.16em] text-white/35 mb-2">
                {t_1("Preguntas de apoyo", "辅助提问")}
              </div>
              <ul className="space-y-1.5">
                {n(entrevistador).map((s, g) => (
                  <li key={g} className="flex items-start gap-2 text-[12.5px] text-white/55">
                    <span className="text-white/25 shrink-0">·</span>
                    <span className="leading-relaxed">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {s(entrevistador) && (
            <div
              className="rounded-xl p-3.5 flex items-start gap-2.5"
              style={{
                background: "rgba(251,191,36,.07)",
                border: "1px solid rgba(251,191,36,.22)",
              }}
            >
              <TriangleAlertIcon size={13} className="text-amber-300 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-black uppercase tracking-[0.16em] text-amber-300 mb-1">
                  {t_1("Si el candidato se bloquea", "若考生卡住")}
                </div>
                <p className="text-white/60 text-[12px] leading-relaxed">{s(entrevistador)}</p>
              </div>
            </div>
          )}
          {entrevistador.notas && (
            <p className="text-white/40 text-[11.5px] leading-relaxed">{entrevistador.notas}</p>
          )}
        </div>
      </div>
    );
  }
  return null;
}
function RsComponent({ encuesta }) {
  return (
    <div
      className="rounded-2xl p-4 mb-3.5"
      style={{
        background: "rgba(0,0,0,.25)",
        border: "1px solid rgba(255,255,255,.08)",
      }}
    >
      <div
        className="text-[11px] font-black uppercase tracking-[0.16em] mb-2"
        style={{
          color: c,
        }}
      >
        ENCUESTA · {String(encuesta.tema || "").toUpperCase()}
      </div>
      <p className="text-white/75 text-[13px] font-bold mb-2.5">{encuesta.pregunta}</p>
      <div className="space-y-1.5">
        {(encuesta.frases || []).map((r, l) => (
          <label key={l} className="flex items-start gap-2 text-[12.5px] text-white/55">
            <input type="radio" name="enc-oficial" className="mt-1 accent-amber-400" />
            {r}
          </label>
        ))}
      </div>
    </div>
  );
}
function IaComponent() {
  const { level = "A1", examId = "1" } = useParams();
  const nivel = String(level).toUpperCase();
  const { t: t_1 } = useLanguage();
  const { correctText, isCorrecting } = u_1();
  const [examen, setExamen] = React.useState(null);
  const [cargando, setCargando] = React.useState(true);
  // null | "no-encontrado" | "error"
  const [fallo, setFallo] = React.useState(null);
  const [intento, setIntento] = React.useState(0);
  const [b, setB] = React.useState("p1");
  const [j, setJ] = React.useState({});
  const [N, setN_1] = React.useState(false);
  const [O, setO] = React.useState(false);
  const [U, setU_1] = React.useState(false);
  const [E, setE] = React.useState({});
  const [P, setP] = React.useState({});
  const [K, setK] = React.useState({});
  const [de, setDe] = React.useState(null);
  const GRef = React.useRef(null);
  // Un solo motor de audio para toda la sala: cada pregunta (o grupo) muestra su reproductor
  const rep = useReproductorExamen();
  useOlvidarTextoAlSalir();
  const ancha = useSalaAncha();
  React.useEffect(() => {
    let activo = true;
    setCargando(true);
    setFallo(null);
    setExamen(null);
    setJ({});
    setN_1(false);
    setO(false);
    setU_1(false);
    setE({});
    setP({});
    setK({});
    setB("p1");
    const numeroModelo = /^\d+$/.test(String(examId)) ? Number(examId) : NaN;
    if (!i_2(nivel) || !Number.isFinite(numeroModelo)) {
      setFallo("no-encontrado");
      setCargando(false);
      return () => {
        activo = false;
      };
    }
    Promise.all([b_1(nivel, numeroModelo), fuentesDeSala()])
      .then(([modelo]) => {
        if (!activo) return;
        if (modelo && Array.isArray(modelo.pruebas)) {
          setExamen(zs(modelo));
        } else {
          setFallo("no-encontrado");
        }
        setCargando(false);
      })
      .catch(() => {
        if (!activo) return;
        setFallo("error");
        setCargando(false);
      });
    return () => {
      activo = false;
      rep.parar();
    };
  }, [nivel, examId, intento, rep]);
  const p = be[nivel] || be.A1;
  const q = React.useCallback(
    (a, o) =>
      setJ((h) => ({
        ...h,
        [a]: o,
      })),
    [],
  );
  const D = React.useCallback(
    (a) => {
      const o = (examen ? c_2(examen, a)?.tareas : []) || [];
      let bien = 0;
      let total = 0;
      o.forEach(($) =>
        ($.items || []).forEach((w) => {
          total += 1;
          if (j[`p${a}-${$.num}-${w.num}`] === w.correcta) {
            bien += 1;
          }
        }),
      );
      return {
        bien,
        total,
        pct: total ? Math.round((bien / total) * 100) : 0,
      };
    },
    [examen, j],
  );
  const Q = React.useMemo(() => D(1), [D]);
  const W = React.useMemo(() => D(2), [D]);
  const ae = React.useCallback((a) => {
    const o = Object.values(a)
      .map((h) => {
        if (typeof h?.puntuacion === "number") {
          return h.puntuacion;
        }
        return null;
      })
      .filter((h) => h !== null);
    if (o.length) {
      return Math.round(o.reduce((acc, item) => acc + item, 0) / o.length);
    }
    return null;
  }, []);
  const mediaEsc = React.useMemo(() => ae(P), [P, ae]);
  const mediaOral = React.useMemo(() => ae(K), [K, ae]);
  React.useEffect(() => {
    if (!examen || (!N && !O)) {
      return;
    }
    const a = [];
    if (N) {
      a.push(Q.pct);
    }
    if (O) {
      a.push(W.pct);
    }
    const total = a.length ? Math.round(a.reduce((acc, item) => acc + item, 0) / a.length) : 0;
    try {
      localStorage.setItem(
        `oficial_res_${nivel}_${examen.modelo}`,
        JSON.stringify({
          lectura: N ? Q.pct : null,
          audicion: O ? W.pct : null,
          total,
          fecha: new Date().toISOString(),
        }),
      );
    } catch {}
  }, [N, O, Q.pct, W.pct, examen, nivel]);
  const Ce = React.useCallback(
    async (a, o, h, m) => {
      if (!o.trim()) {
        return;
      }
      const $ = h === "escritura" ? setP : setK;
      $((I) => ({
        ...I,
        [a]: null,
      }));
      const w = await correctText(o, h, nivel, `${m.titulo}. ${m.instrucciones}`, {
        nivel,
        tipo: m.tipo,
        genero: m.genero,
        situacion: m.situacion,
        destinatario: m.destinatario,
        proposito: m.proposito,
        puntosGuia: m.puntosGuia,
        minPalabras: m.minPalabras,
        maxPalabras: m.maxPalabras,
        rubrica: m.rubrica,
        modeloRespuesta: m.modeloRespuesta,
      });
      $((I) => ({
        ...I,
        [a]: w.data ?? null,
      }));
    },
    [correctText, nivel],
  );
  const es = React.useCallback(
    (a) => {
      const o = window;
      const h = o.SpeechRecognition || o.webkitSpeechRecognition;
      if (!h) {
        alert(t_1("Tu navegador no soporta reconocimiento de voz.", "你的浏览器不支持语音识别。"));
        return;
      }
      try {
        GRef.current?.stop();
      } catch {}
      const m = new h();
      m.lang = "es-ES";
      m.continuous = true;
      m.interimResults = true;
      m.maxAlternatives = 1;
      let $ = "";
      m.onresult = (w) => {
        let I = "";
        for (let L = w.resultIndex; L < w.results.length; L++) {
          if (w.results[L].isFinal) {
            $ += `${w.results[L][0].transcript} `;
          } else {
            I += w.results[L][0].transcript;
          }
        }
        setE((L) => ({
          ...L,
          [a]: $ + I,
        }));
      };
      m.onerror = () => setDe(null);
      m.onend = () => {
        setDe(null);
        setE((w) => ({
          ...w,
          [a]: $.trim(),
        }));
      };
      m.start();
      GRef.current = m;
      setDe(a);
      setE((w) => ({
        ...w,
        [a]: "",
      }));
    },
    [t_1],
  );
  const ss = React.useCallback(() => {
    try {
      GRef.current?.stop();
    } catch {}
    setDe(null);
  }, []);
  // ===== Sala imperial: modo, corrección por pregunta, borrador guardado, temporizadores e impresión
  const [modo, setModo] = React.useState("practica");
  const [comprobadas, setComprobadas] = React.useState({});
  const [tareaIdx, setTareaIdx] = React.useState({});
  const [actual, setActual] = React.useState(null);
  const [guia, setGuia] = React.useState({});
  const [temaOral, setTemaOral] = React.useState({});
  const [tiempos, setTiempos] = React.useState({});
  const [relojEnMarcha, setRelojEnMarcha] = React.useState(true);
  const [prep, setPrep] = React.useState({ restantes: 0, enMarcha: false });
  const [habla, setHabla] = React.useState({});
  const [zoom, setZoom] = React.useState(1);
  const [imprimir, setImprimir] = React.useState(null);
  // Vista previa del examen completo para imprimir (portada, pruebas, hoja de respuestas, solucionario)
  const [vistaImpresion, setVistaImpresion] = React.useState(null);
  // Hojas de la sala: "mapa" | "opciones" | { pendientes: 1|2 } | null, y el aviso antes de borrar respuestas
  const [hoja, setHoja] = React.useState(null);
  const [borrar, setBorrar] = React.useState(null);
  const cerrarHoja = React.useCallback(() => setHoja(null), []);
  const cerrarBorrar = React.useCallback(() => setBorrar(null), []);
  // El sello cae al corregir; si se vuelve luego a la nota, el papel ya está sellado
  const [estampar, setEstampar] = React.useState(null); // null | "corregir" | "tiempo"
  const cerrarVistaImpresion = React.useCallback(() => setVistaImpresion(null), []);
  // El PDF del examen corregido también pide la contraseña de descargas
  const { pedir: pedirDescarga, puerta: puertaDescarga } = useDescargaProtegida();
  const hojaRef = React.useRef(null);
  const salaRef = React.useRef(null);
  const borradorListo = React.useRef(false);
  const porGuardar = React.useRef(null); // guarda el borrador pendiente
  // Sala nueva: texto de lectura desenrollado (teléfono), texto del audio abierto y audio elegido a mano
  const [largo, setLargo] = React.useState(false);
  const [textoAudio, setTextoAudio] = React.useState(false);
  const clasicaRef = React.useRef(null); // Oral y Nota: su hoja se desplaza dentro de la sala
  const teclasRef = React.useRef(null);
  React.useEffect(() => {
    const alPulsar = (e) => teclasRef.current?.(e);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);
  const tareasAudio = (examen && c_2(examen, 2)?.tareas) || [];
  const audio = useAudioTarea(tareasAudio[Math.min(tareaIdx.p2 || 0, Math.max(0, tareasAudio.length - 1))], examen ? claveOficial(examen.nivel || nivel, examen.modelo) : "", modo === "examen" && !O);
  const claveBorrador = examen ? `dele_oficial_borrador_${nivel}_${examen.modelo}` : null;
  // Cargar el borrador guardado (guardar y continuar)
  React.useEffect(() => {
    borradorListo.current = false;
    if (!examen) return;
    let guardado = null;
    try {
      guardado = JSON.parse(localStorage.getItem(claveBorrador) || "null");
    } catch {}
    const base = {};
    (examen.pruebas || []).forEach((pr) => {
      if (pr.duracion) base[`p${pr.prueba}`] = pr.duracion * 60;
    });
    setJ(guardado?.j || {});
    setComprobadas(guardado?.comprobadas || {});
    setE(guardado?.E || {});
    setP(guardado?.P || {});
    setK(guardado?.K || {});
    setN_1(!!guardado?.N);
    setO(!!guardado?.O);
    setModo(guardado?.modo === "examen" ? "examen" : "practica");
    setTiempos({ ...base, ...(guardado?.tiempos || {}) });
    setGuia(guardado?.guia || {});
    setTemaOral(guardado?.temaOral || {});
    setTareaIdx(guardado?.tareaIdx || {});
    if (guardado?.b) setB(guardado.b);
    setPrep({ restantes: (c_2(examen, 4)?.preparacion || 0) * 60, enMarcha: false });
    borradorListo.current = true;
  }, [examen, claveBorrador]);
  React.useEffect(() => {
    if (!examen || !borradorListo.current) return;
    porGuardar.current = () => {
      porGuardar.current = null;
      try {
        localStorage.setItem(claveBorrador, JSON.stringify({ j, comprobadas, E, P, K, N, O, modo, tiempos, guia, temaOral, tareaIdx, b, fecha: Date.now() }));
      } catch {}
    };
    const temporizador = window.setTimeout(() => porGuardar.current?.(), 600);
    return () => window.clearTimeout(temporizador);
  }, [examen, claveBorrador, j, comprobadas, E, P, K, N, O, modo, tiempos, guia, temaOral, tareaIdx, b]);
  // Si se cierra la página, se pasa a otra app o se sale del examen antes de esos 0,6 s, se guarda en ese momento
  React.useEffect(() => {
    const ya = () => porGuardar.current?.();
    const oculta = () => document.visibilityState === "hidden" && ya();
    window.addEventListener("pagehide", ya);
    document.addEventListener("visibilitychange", oculta);
    return () => {
      window.removeEventListener("pagehide", ya);
      document.removeEventListener("visibilitychange", oculta);
      ya();
    };
  }, []);
  // Temporizador de la prueba activa
  const quedaTiempo = (tiempos[b] || 0) > 0;
  React.useEffect(() => {
    if (!examen || !relojEnMarcha || imprimir || vistaImpresion || !quedaTiempo) return;
    const clave = b;
    const intervalo = window.setInterval(() => setTiempos((t) => ({ ...t, [clave]: Math.max(0, (t[clave] || 0) - 1) })), 1000);
    return () => window.clearInterval(intervalo);
  }, [examen, b, relojEnMarcha, imprimir, vistaImpresion, quedaTiempo]);
  // En modo examen, al acabarse el tiempo se entrega la prueba
  React.useEffect(() => {
    if (modo !== "examen") return;
    const fin1 = tiempos.p1 === 0 && !N;
    const fin2 = tiempos.p2 === 0 && !O;
    if (!fin1 && !fin2) return;
    if (fin1) setN_1(true);
    if (fin2) {
      rep.parar();
      setO(true);
    }
    setHoja(null);
    setEstampar("tiempo");
    setB("claves");
  }, [modo, tiempos.p1, tiempos.p2, N, O, rep]);
  // El resultado empieza arriba del todo: se ve entero el sello (la hoja, al cerrarse, puede devolver la página a donde estaba)
  React.useEffect(() => {
    if (b !== "claves" || !estampar) return undefined;
    const arriba = () => clasicaRef.current?.scrollTo(0, 0);
    arriba();
    const temporizador = window.setTimeout(arriba, 280);
    return () => window.clearTimeout(temporizador);
  }, [b, estampar]);
  // Preparación del oral y cronómetro mientras se graba
  const quedaPrep = prep.restantes > 0;
  React.useEffect(() => {
    if (!prep.enMarcha || !quedaPrep) return;
    const intervalo = window.setInterval(() => setPrep((pr) => ({ restantes: Math.max(0, pr.restantes - 1), enMarcha: pr.restantes > 1 })), 1000);
    return () => window.clearInterval(intervalo);
  }, [prep.enMarcha, quedaPrep]);
  React.useEffect(() => {
    if (!de) return;
    const intervalo = window.setInterval(() => setHabla((h) => ({ ...h, [de]: (h[de] || 0) + 1 })), 1000);
    return () => window.clearInterval(intervalo);
  }, [de]);
  // Si en práctica se han comprobado todas las preguntas de una prueba, queda corregida (y se guarda la nota)
  React.useEffect(() => {
    if (!examen) return;
    const todas = (num) => {
      const claves = (c_2(examen, num)?.tareas || []).flatMap((t) => (t.items || []).map((it) => `p${num}-${t.num}-${it.num}`));
      return claves.length > 0 && claves.every((k) => comprobadas[k]);
    };
    const una = !N && todas(1);
    const dos = !O && todas(2);
    if (una) setN_1(true);
    if (dos) setO(true);
    if (una || dos) setEstampar("corregir"); // el sello espera en «Ver la nota»
  }, [examen, comprobadas, N, O]);
  // Descarga en PDF: se pinta la versión imprimible y se abre el diálogo del navegador
  React.useEffect(() => {
    if (!imprimir) return;
    document.body.classList.add("sx-imprimiendo");
    const fin = () => setImprimir(null);
    window.addEventListener("afterprint", fin);
    const temporizador = window.setTimeout(() => window.print(), 400);
    return () => {
      window.clearTimeout(temporizador);
      window.removeEventListener("afterprint", fin);
      document.body.classList.remove("sx-imprimiendo");
    };
  }, [imprimir]);
  if (cargando) return <EsperaSala tipo="oficial" nivel={nivel} numero={examId} />;
  if (!examen) {
    return (
      <StarfieldBackground>
        <ExamenNoExiste
          numero={examId}
          nivel={nivel}
          nivelValido={i_2(nivel)}
          cargar={listaModelos}
          rutaExamen={(id) => `/oficial/${nivel}/${id}`}
          rutaNivel={(n) => `/oficial/${n}`}
          onReintentar={fallo === "error" ? () => setIntento((v) => v + 1) : undefined}
        />
      </StarfieldBackground>
    );
  }
  const ee = c_2(examen, 1);
  const se = c_2(examen, 2);
  const Se = c_2(examen, 3);
  const te = c_2(examen, 4);
  const n_evaluacion = examen.evaluacion;
  const modoExamen = modo === "examen";
  const numPrueba = b === "claves" ? "claves" : Number(b.slice(1));
  const pruebaActual = b === "claves" ? null : c_2(examen, numPrueba);
  const tareasActuales = pruebaActual?.tareas || [];
  const idxTarea = Math.min(tareaIdx[b] || 0, Math.max(0, tareasActuales.length - 1));
  const tareaActual = tareasActuales[idxTarea];
  const cfgPrueba = PRUEBAS_SX[numPrueba] || PRUEBAS_SX[1];
  const corregidaPrueba = (num) => (num === 1 ? N : num === 2 ? O : false);
  const clavesDe = (num, tarea) => (tarea.items || []).map((it) => `p${num}-${tarea.num}-${it.num}`);
  const reveladaItem = (key, num) => corregidaPrueba(num) || (U && (!modoExamen || corregidaPrueba(num))) || (!modoExamen && !!comprobadas[key]);
  const estadoItem = (key, num, it) => {
    const valor = j[key];
    if (reveladaItem(key, num)) return valor === undefined ? "" : valor === it.correcta ? "ok" : "ko";
    return valor === undefined ? "" : "r";
  };
  const pruebaHecha = (num) => {
    if (num <= 2) return corregidaPrueba(num);
    const ts = c_2(examen, num)?.tareas || [];
    const res = num === 3 ? P : K;
    return ts.length > 0 && ts.every((t) => res[`${num === 3 ? "esc" : "oral"}-${t.num}`]);
  };
  const cambiarPrueba = (id) => {
    rep.parar();
    ss();
    if (CSS?.highlights) CSS.highlights.delete("sx-frase");
    if (id !== "claves") setEstampar(null);
    setB(id === "claves" ? "claves" : `p${id}`);
    setActual(null);
    setLargo(false);
    clasicaRef.current?.scrollTo(0, 0);
  };
  const cambiarTarea = (indice) => {
    rep.parar();
    if (CSS?.highlights) CSS.highlights.delete("sx-frase");
    setTareaIdx((t) => ({ ...t, [b]: indice }));
    setActual(null);
    setLargo(false);
    clasicaRef.current?.scrollTo(0, 0);
  };
  const cambiarModo = (m) => {
    if (m === modo) return;
    rep.parar();
    if (m === "examen") setU_1(false);
    setModo(m);
  };
  const irAPregunta = (key) => {
    setHoja(null);
    setEstampar(null);
    setLargo(false);
    if (CSS?.highlights) CSS.highlights.delete("sx-frase");
    const [, num, tnum] = key.match(/^p(\d+)-(\d+)-/) || [];
    const indice = Math.max(0, (c_2(examen, Number(num))?.tareas || []).findIndex((t) => String(t.num) === tnum));
    if (b !== `p${num}` || indice !== idxTarea) rep.parar();
    if (b !== `p${num}`) setB(`p${num}`);
    setTareaIdx((t) => ({ ...t, [`p${num}`]: indice }));
    setActual(key);
  };
  // Una pregunta cada vez: la que se ha pedido o, al llegar a la tarea, la primera sin contestar
  const clavesTarea = numPrueba <= 2 && tareaActual ? clavesDe(numPrueba, tareaActual) : [];
  const claveActual = clavesTarea.includes(actual) ? actual : clavesTarea.find((k) => j[k] === undefined) || clavesTarea[0];
  // Preguntas de una prueba por tareas, con su estado: mapa, avisos, «siguiente» y resultado
  const tareasDe = (num) =>
    (c_2(examen, num)?.tareas || []).filter((t) => (t.items || []).length).map((t) => ({
      num: t.num,
      preguntas: t.items.map((it) => {
        const key = `p${num}-${t.num}-${it.num}`;
        const estado = corregidaPrueba(num) && j[key] === undefined ? "nada" : estadoItem(key, num, it);
        return { key, num: it.num, tarea: t.num, estado, letra: j[key] === undefined ? null : letraDe(it, j[key]) };
      }),
    }));
  // La siguiente desde donde está el alumno, dando la vuelta: sin contestar o, ya corregida, con fallo
  const siguienteDe = (num) => {
    const todas = tareasDe(num).flatMap((t) => t.preguntas);
    const busca = corregidaPrueba(num) ? (p) => p.estado !== "ok" : (p) => !p.estado;
    const desde = Math.max(todas.findIndex((p) => p.key === claveActual), -1);
    const inicio = desde >= 0 ? desde + 1 : Math.max(0, todas.findIndex((p) => p.tarea === tareaActual?.num));
    return [...todas.slice(inicio), ...todas.slice(0, inicio)].find((p) => busca(p) && p.key !== claveActual) || todas.find(busca);
  };
  const corregir = (num) => {
    setHoja(null);
    if (num === 1) setN_1(true);
    else {
      rep.parar();
      setO(true);
    }
    setEstampar("corregir");
    setB("claves");
  };
  const entregar = (num) => (tareasDe(num).some((t) => t.preguntas.some((p) => !p.estado)) ? setHoja({ pendientes: num }) : corregir(num));
  const rehacerPrueba = (num) =>
    setBorrar({
      titulo: "¿Rehacer esta prueba?", tituloZh: "重做本项？", texto: "Se borran tus respuestas de esta prueba.", textoZh: "本项答案将被清除。", accion: "Rehacer", accionZh: "重做",
      aceptar: () => {
        const prefijo = `p${num}-`;
        const sin = (obj) => Object.fromEntries(Object.entries(obj).filter(([k]) => !k.startsWith(prefijo)));
        setJ(sin);
        setComprobadas(sin);
        if (num === 1) setN_1(false);
        else {
          setO(false);
          rep.parar();
          rep.olvidarEscuchas("p2-");
        }
        setU_1(false);
        setActual(null);
        const pr = c_2(examen, num);
        if (pr?.duracion) setTiempos((t) => ({ ...t, [`p${num}`]: pr.duracion * 60 }));
      },
    });
  const clavesFalladas = () => [1, 2].filter(corregidaPrueba).flatMap((num) => tareasDe(num).flatMap((t) => t.preguntas.filter((p) => p.estado !== "ok").map((p) => p.key)));
  const repetirFallos = () => {
    const fallos = clavesFalladas();
    if (!fallos.length) return;
    const fuera = (obj) => Object.fromEntries(Object.entries(obj).filter(([k]) => !fallos.includes(k)));
    setJ(fuera);
    setComprobadas(fuera);
    setN_1(false);
    setO(false);
    setU_1(false);
    setModo("practica");
    irAPregunta(fallos[0]);
  };
  const empezarDeNuevo = () =>
    setBorrar({
      titulo: "¿Empezar de cero?", tituloZh: "全部重来？", texto: "Se borra todo lo que has hecho en este examen.", textoZh: "本套试卷的所有作答将被清除。", accion: "Borrar y empezar", accionZh: "清除并重来",
      aceptar: () => {
        porGuardar.current = null;
        try {
          localStorage.removeItem(claveBorrador);
        } catch {}
        setIntento((v) => v + 1);
      },
    });
  // Puntuación (misma regla que antes: 25 puntos por prueba, APTO con ≥30 en cada grupo)
  const aNota = (bien, total) => (total ? (bien / total) * 25 : 0);
  const pLect = N ? aNota(Q.bien, Q.total) : null;
  const pAud = O ? aNota(W.bien, W.total) : null;
  const pEsc = mediaEsc !== null ? (mediaEsc / 100) * 25 : null;
  const pOral = mediaOral !== null ? (mediaOral / 100) * 25 : null;
  const grupo1 = pLect !== null || pEsc !== null ? (pLect || 0) + (pEsc || 0) : null;
  const grupo2 = pAud !== null || pOral !== null ? (pAud || 0) + (pOral || 0) : null;
  const minimo = n_evaluacion?.grupo1?.minimo ?? 30;
  // Escrita y oral cuentan cuando están corregidas todas sus tareas: con una sola no se puede decir APTO
  const completo = pLect !== null && pAud !== null && pEsc !== null && pOral !== null && pruebaHecha(3) && pruebaHecha(4);
  const apto = completo ? grupo1 >= minimo && grupo2 >= minimo : null;
  const puntuacion = { pLect, pAud, pEsc, pOral, grupo1, grupo2, apto, minimo };
  const tiempoTotal = pruebaActual?.duracion ? pruebaActual.duracion * 60 : 0;
  const reloj =
    b === "p4" && te?.preparacion
      ? { restantes: prep.restantes, total: te.preparacion * 60, enMarcha: prep.enMarcha, etiqueta: ["preparación", "准备"], onToggle: () => setPrep((pr) => ({ ...pr, enMarcha: !pr.enMarcha && pr.restantes > 0 })) }
      : tiempoTotal
        ? { restantes: tiempos[b] ?? tiempoTotal, total: tiempoTotal, enMarcha: relojEnMarcha, onToggle: modoExamen ? undefined : () => setRelojEnMarcha((v) => !v) }
        : null;
  const botonClaves = (num) =>
    (!modoExamen || corregidaPrueba(num)) && (
      <button type="button" className="sx-btn sx-btn-papel sx-btn-sm de34s-claves" aria-pressed={U} onClick={() => setU_1((v) => !v)}>
        {U ? <EyeOffIcon size={16} /> : <KeyRoundIcon size={16} />} {U ? "Ocultar claves · 隐藏答案" : "Ver claves · 查看答案"}
      </button>
    );
  const botonRehacer = (num) =>
    (corregidaPrueba(num) || tareasDe(num).some((t) => t.preguntas.some((p) => p.estado))) && (
      <button type="button" className="sx-btn sx-btn-papel sx-btn-sm" onClick={() => { setHoja(null); rehacerPrueba(num); }}>
        <RotateCcwIcon size={16} /> Rehacer · <span className="sx-zh" lang="zh-CN">重做</span>
      </button>
    );
  const pieTareas = () => {
    const orden = ["p1", "p2", "p3", "p4", "claves"];
    const siguientePrueba = orden[orden.indexOf(b) + 1];
    const hayMasTareas = idxTarea < tareasActuales.length - 1;
    return (
      <div className="sx-pie">
        <button type="button" className="sx-btn sx-btn-papel" disabled={idxTarea === 0} onClick={() => cambiarTarea(idxTarea - 1)}>
          <ArrowLeftIcon size={16} /> Anterior · <span className="sx-zh" lang="zh-CN">上一项</span>
        </button>
        <span className="medio">
          Tarea {idxTarea + 1} de {tareasActuales.length} · <span lang="zh-CN">第{idxTarea + 1}项 / 共{tareasActuales.length}项</span>
        </span>
        {hayMasTareas ? (
          <button type="button" className="sx-btn sx-btn-laca" onClick={() => cambiarTarea(idxTarea + 1)}>
            Tarea {idxTarea + 2} · <span className="sx-zh" lang="zh-CN">下一项</span> <ChevronRightIcon size={16} />
          </button>
        ) : (
          siguientePrueba && (
            <button type="button" className="sx-btn sx-btn-laca" onClick={() => cambiarPrueba(siguientePrueba === "claves" ? "claves" : Number(siguientePrueba.slice(1)))}>
              {siguientePrueba === "claves" ? "Ver la nota · 查看成绩" : `${PRUEBAS_SX[Number(siguientePrueba.slice(1))].es} · ${PRUEBAS_SX[Number(siguientePrueba.slice(1))].zh}`} <ChevronRightIcon size={16} />
            </button>
          )
        )}
      </div>
    );
  };
  const tabsTareas = (
    <TareasTabs
      activa={idxTarea}
      onSelect={cambiarTarea}
      tareas={tareasActuales.map((t) => ({
        id: t.num,
        titulo: (t.titulo || t.genero || t.tipoAudio || "").trim(),
        hechas: numPrueba <= 2 ? clavesDe(numPrueba, t).filter((k) => j[k] !== undefined).length : 0,
        total: numPrueba <= 2 ? (t.items || []).length : 0,
        estado: numPrueba <= 2 ? null : (numPrueba === 3 ? P : K)[`${numPrueba === 3 ? "esc" : "oral"}-${t.num}`] ? "Hecha" : (E[`${numPrueba === 3 ? "esc" : "oral"}-${t.num}`] || "").trim() ? "Sin corregir" : "Pendiente",
        ok: numPrueba <= 2 ? (t.items || []).length > 0 && clavesDe(numPrueba, t).every((k) => reveladaItem(k, numPrueba) || (modoExamen && j[k] !== undefined)) : numPrueba === 3 ? !!P[`esc-${t.num}`] : !!K[`oral-${t.num}`],
      }))}
    />
  );
  // ===== Sala nueva: una pregunta cada vez
  const tareasHoja = numPrueba <= 2 ? tareasDe(numPrueba) : [];
  const todasPreguntas = tareasHoja.flatMap((t) => t.preguntas);
  const corregida = corregidaPrueba(numPrueba);
  const posicion = Math.max(0, clavesTarea.indexOf(claveActual));
  const item = numPrueba <= 2 ? tareaActual?.items?.[posicion] : null;
  const revelada = !!item && reveladaItem(claveActual, numPrueba);
  const elegir = (i) => {
    if (!item || revelada) return;
    q(claveActual, i);
    setActual(claveActual);
  };
  const comprobar = () => {
    if (!item || revelada || modoExamen || j[claveActual] === undefined) return;
    setActual(claveActual);
    setComprobadas((c) => ({ ...c, [claveActual]: true }));
  };
  const lugar = todasPreguntas.findIndex((p) => p.key === claveActual);
  const previa = todasPreguntas[lugar - 1];
  const proxima = todasPreguntas[lugar + 1];
  const nombreEntrega = modoExamen ? ["Entregar", "交卷"] : ["Corregir", "批改"];
  const anterior = { fin: !previa, onClick: () => previa && irAPregunta(previa.key) };
  const siguiente = proxima
    ? { es: proxima.tarea === tareaActual?.num ? "Siguiente" : `Tarea ${proxima.tarea}`, zh: proxima.tarea === tareaActual?.num ? "下一题" : `任务${proxima.tarea}`, onClick: () => irAPregunta(proxima.key) }
    : corregida
      ? { es: "Ver la nota", zh: "成绩", onClick: () => cambiarPrueba("claves") }
      : { es: nombreEntrega[0], zh: nombreEntrega[1], onClick: () => entregar(numPrueba) };
  // El dorado es de «Siguiente»; con todo contestado y sin entregar, pasa a «Entregar / Corregir»
  const contestadas = todasPreguntas.filter((p) => j[p.key] !== undefined).length;
  const completa = todasPreguntas.length > 0 && contestadas === todasPreguntas.length && !corregida;
  if (completa ? proxima : !proxima && !corregida) siguiente.madera = true;
  // Progreso: la perla del pergamino (y, sin pergamino, el hilo de la viga). En escritura, palabras de la tarea frente al mínimo pedido.
  const progreso =
    numPrueba <= 2
      ? contestadas / Math.max(1, todasPreguntas.length)
      : numPrueba === 3
        ? tareaActual?.minPalabras
          ? Math.min(1, Math.floor((d(E[`esc-${tareaActual.num}`] || "") / tareaActual.minPalabras) * 12) / 12) // a saltos: no baila con cada palabra
          : null
        : null;
  const reintentar =
    !modoExamen && !corregida && !U
      ? () => {
          const sin = (obj) => Object.fromEntries(Object.entries(obj).filter(([k]) => k !== claveActual));
          setActual(claveActual);
          setComprobadas(sin);
          setJ(sin);
        }
      : undefined;
  const otroFallo = corregida ? siguienteDe(numPrueba) : null;
  // En las tareas en que cada letra se usa una sola vez, dónde está puesta ya cada una
  const deLetras = esDeLetras(item);
  const usadas = {};
  if (deLetras && item.opciones.length > tareaActual.items.length) {
    tareaActual.items.forEach((it, i) => {
      if (clavesTarea[i] !== claveActual && j[clavesTarea[i]] !== undefined) usadas[letraDe(it, j[clavesTarea[i]])] = it.num;
    });
  }
  const conHuecos = numPrueba === 1 && ["huecos", "fragmentos"].includes(tareaActual?.tipo) && !!tareaActual.texto;
  const fragmentos = numPrueba === 1 && deLetras && tareaActual.material?.fragmentos?.length ? Object.fromEntries(tareaActual.material.fragmentos.map((fr) => [fr.letra, fr.texto])) : null;
  const breve = numPrueba === 1 && tareaActual ? textosPorPregunta(tareaActual)?.[posicion] : null;
  const elegirLetra = (L) => elegir(item.opciones.findIndex((op) => String(op).trim() === L));
  const pregunta = item && (
    <Pregunta
      key={claveActual}
      item={item}
      num={posicion + 1}
      de={clavesTarea.length}
      tarea={idxTarea + 1}
      valor={j[claveActual]}
      revelada={revelada}
      modoExamen={modoExamen}
      textos={numPrueba === 2 ? audio.textos : fragmentos}
      usadas={usadas}
      falta={
        numPrueba === 2 && deLetras && !audio.textos ? (
          <>Este modelo no trae el texto de las opciones. <span lang="zh-CN">本卷缺少各选项的文字。</span></>
        ) : null
      }
      onElegir={(i) => {
        elegir(i);
        if (numPrueba === 1 && deLetras && !fragmentos) verEnRollo(hojaRef.current, hojaRef.current?.querySelector(`[data-letra="${letraDe(item, i)}"]`));
      }}
      onComprobar={comprobar}
      onReintentar={reintentar}
      onVerTexto={numPrueba === 1 && !conHuecos ? (frase) => resaltarFrase(hojaRef.current, frase) : undefined}
      onSiguienteFallo={otroFallo && otroFallo.key !== claveActual ? () => irAPregunta(otroFallo.key) : undefined}
      onConsigna={() => setHoja("consigna")}
      anterior={anterior}
      siguiente={siguiente}
    />
  );
  // Teclado: A, B, C… o 1, 2, 3… eligen; Intro comprueba; las flechas cambian de pregunta
  teclasRef.current = (e) => {
    if (!item || hoja || borrar || vistaImpresion || imprimir || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("textarea, input, [role=dialog]")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const otra = e.key === "ArrowRight" ? proxima : previa;
      if (otra) {
        e.preventDefault();
        irAPregunta(otra.key);
      }
      return;
    }
    if (e.key === "Enter" && !e.target.closest?.("button:not([role=radio]), a")) {
      if (j[claveActual] === undefined) return;
      e.preventDefault();
      comprobar();
      return;
    }
    const orden = ordenDe(item);
    const k = e.key.toUpperCase();
    const i = /^[1-9]$/.test(k) ? orden[Number(k) - 1] : orden.find((o) => letraDe(item, o) === k);
    if (i !== undefined && !revelada) {
      e.preventDefault();
      elegir(i);
      // El foco pasa a la opción: así Intro comprueba, y no repite el último botón pulsado
      document.querySelector(`.de34n-op[data-opcion="${i}"]`)?.focus({ preventScroll: true });
    }
  };
  // Escritura
  const claveEsc = numPrueba === 3 && tareaActual ? `esc-${tareaActual.num}` : null;
  const textoEsc = (claveEsc && E[claveEsc]) || "";
  const corregirEsc = async () => {
    await Ce(claveEsc, textoEsc, "escritura", tareaActual);
    setHoja((h) => h || "correccion");
  };
  const escritoBastante = progreso === null ? !!textoEsc.trim() : progreso >= 1;
  const otraTarea = idxTarea < tareasActuales.length - 1 ? { es: `Tarea ${idxTarea + 2}`, zh: `任务${idxTarea + 2}`, onClick: () => cambiarTarea(idxTarea + 1) } : numPrueba === 3 ? { es: "Oral", zh: "口语", onClick: () => cambiarPrueba(4) } : { es: "Ver la nota", zh: "成绩", onClick: () => cambiarPrueba("claves") };
  const tareaPrevia = { fin: idxTarea === 0, onClick: () => cambiarTarea(idxTarea - 1) };
  const encargo = claveEsc && (
    <Encargo
      tarea={tareaActual}
      marcados={(i) => !!guia[`${claveEsc}-${i}`]}
      onMarcar={(i) => setGuia((g0) => ({ ...g0, [`${claveEsc}-${i}`]: !g0[`${claveEsc}-${i}`] }))}
      audio={tareaActual.material?.guionAudio ? <AudioSuelto rep={rep} id={`p3-${tareaActual.num}`} guion={tareaActual.material.guionAudio} examenClave={claveOficial(examen.nivel || nivel, examen.modelo)} /> : null}
      onRubrica={f(tareaActual.rubrica) ? () => setHoja("rubrica") : undefined}
      onModelo={tareaActual.modeloRespuesta ? () => setHoja("modelo") : undefined}
    />
  );
  const accion =
    numPrueba <= 2
      ? corregida
        ? { es: "Ver la nota", zh: "成绩", onClick: () => cambiarPrueba("claves") }
        : { es: nombreEntrega[0], zh: nombreEntrega[1], oro: completa, onClick: () => entregar(numPrueba) }
      : null;
  const perla = <Perla key={`perla-${numPrueba}`} progreso={progreso} />;
  const pruebasCabecera = [...examen.pruebas.map((pr) => ({ id: pr.prueba, hecho: pruebaHecha(pr.prueba) })), { id: "claves", hecho: apto === true }];
  return (
    <>
      <CapaSala nivel={nivel} prueba={numPrueba} raiz={salaRef} data-largo={numPrueba === 1 && largo ? "" : undefined} data-texto={numPrueba === 2 && textoAudio && (!modoExamen || O) ? "" : undefined} data-entrada="lista" style={{ "--avance": Math.round((progreso || 0) * 100) / 100 }}>
        <Viga nivel={nivel} modelo={examen.modelo} volverA={`/oficial/${nivel}`} modo={modo} prueba={numPrueba} tarea={tareaActual ? idxTarea + 1 : 0} tareas={tareasActuales.length} pruebas={pruebasCabecera} onPrueba={cambiarPrueba} reloj={reloj} accion={accion} onMenu={() => setHoja("opciones")} />
        <main className="de34n-escena">
          {numPrueba === 1 && item && (
            <>
              {ancha && <PanelLectura zoom={zoom} setZoom={setZoom} onConsigna={() => setHoja("consigna")} />}
              <div className="de34n-centro">
              <Pliego
                key={`${tareaActual.num}${breve ? `-${posicion}` : ""}`}
                tarea={tareaActual}
                breve={breve}
                zoom={zoom}
                setZoom={setZoom}
                hojaRef={hojaRef}
                actual={claveActual}
                onIr={irAPregunta}
                largo={largo}
                setLargo={setLargo}
                huecos={conHuecos ? tareaActual.items.map((it, i) => ({ key: clavesTarea[i], num: it.num, estado: estadoItem(clavesTarea[i], 1, it), puesto: j[clavesTarea[i]] === undefined ? "" : fragmentos ? letraDe(it, j[clavesTarea[i]]) : it.opciones[j[clavesTarea[i]]] })) : null}
                letras={deLetras && !fragmentos ? { onElegir: revelada ? undefined : elegirLetra, elegida: j[claveActual] === undefined ? null : letraDe(item, j[claveActual]), correcta: revelada ? letraDe(item, item.correcta) : null, usadas } : null}
              />
              {perla}
              </div>
              {pregunta}
            </>
          )}
          {numPrueba === 2 && item && (
            <Auditiva key={tareaActual.num} rep={rep} audio={audio} posicion={posicion} onPosicion={(i) => clavesTarea[i] && irAPregunta(clavesTarea[i])} texto={textoAudio} setTexto={setTextoAudio} cerrado={modoExamen && !O} perla={perla}>
              {pregunta}
            </Auditiva>
          )}
          {claveEsc && (
            <>
              {ancha && <PanelEscritura onRubrica={f(tareaActual.rubrica) ? () => setHoja("rubrica") : undefined} onModelo={tareaActual.modeloRespuesta ? () => setHoja("modelo") : undefined} />}
              <div className="de34n-centro">
              <PergaminoEscrito
                key={claveEsc}
                tareas={tareasActuales.map((t) => ({ num: t.num, hecha: !!P[`esc-${t.num}`] }))}
                activa={idxTarea}
                onTarea={cambiarTarea}
                valor={textoEsc}
                onValor={(v) => setE((le) => ({ ...le, [claveEsc]: v }))}
                etiqueta={`Tu respuesta a la tarea ${tareaActual.num} · 你的作文`}
                onEncargo={() => setHoja("encargo")}
                puntos={(tareaActual.puntosGuia || []).length}
                hechos={(tareaActual.puntosGuia || []).filter((_x, i) => guia[`${claveEsc}-${i}`]).length}
              />
              {perla}
              </div>
              <section className="de34n-col" aria-label="Qué tienes que escribir · 写作要求">
                <div key={claveEsc} className="de34n-col-corre">{encargo}</div>
              </section>
            </>
          )}
          {(numPrueba === 4 || numPrueba === "claves") && (
            <div className="light-page light-legacy de34n-clasica" ref={clasicaRef} tabIndex={0} role="region" aria-label={cfgPrueba.titulo}>
              <div className="sx de34s">
                <div key={`${b}-${idxTarea}`} className="sx-sala">
          {numPrueba === 4 && tabsTareas}
          {numPrueba === 4 && tareaActual && (() => {
            const a = tareaActual;
            const o = `oral-${a.num}`;
            const grabando = de === o;
            const palabras = d(E[o]);
            return (
              <>
                <Instrucciones sello="说" texto={a.instrucciones} zh="先准备，再按麦克风开始说。说完可以请求批改（计入每周5次额度）。" />
                <div className="sx-oral">
                  <div>
                    <div className="sx-lamina">
                      <div className="sx-lamina-k">
                        Lámina · Tarea {a.num} {a.tiempo ? `· ${a.tiempo}` : ""} · <span lang="zh-CN">题卡</span>
                      </div>
                      <h3>{a.titulo}</h3>
                      {a.situacion && <p style={{ margin: "0 0 10px", fontSize: 14.5, lineHeight: 1.5 }}>{a.situacion}</p>}
                      {(a.opciones || []).length > 0 && (
                        <div className="sx-temas" role="group" aria-label="Elige un tema · 选一个题目">
                          {a.opciones.map((op, i) => (
                            <button key={i} type="button" className="sx-tema" aria-pressed={temaOral[o] === i} onClick={() => setTemaOral((t) => ({ ...t, [o]: i }))}>
                              {op}
                            </button>
                          ))}
                        </div>
                      )}
                      {(a.propuestas || []).length > 0 && (
                        <ul className="sx-lista-num" style={{ margin: "8px 0" }}>
                          {a.propuestas.map((pp, i) => (
                            <li key={i}>
                              <span>{i + 1}</span>
                              <span>{pp}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {a.foto && <EsComponent texto={a.foto} />}
                      {!a.foto && a.escena && <TsComponent escena={a.escena} semilla={(examen.modelo || 0) + a.num} />}
                      {a.encuesta && <RsComponent encuesta={a.encuesta} />}
                      {(a.puntosGuia || []).length > 0 && (
                        <ul className="sx-aspectos">
                          {a.puntosGuia.map((pg, i) => (
                            <li key={i}>
                              <span>{i + 1}</span>
                              <span>{pg}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {a.cuadernilloCandidato && a.cuadernilloCandidato !== a.instrucciones && (
                        <details className="sx-plegable">
                          <summary>
                            <ClipboardListIcon size={16} /> Cuadernillo del candidato · <span lang="zh-CN">考生手册</span>
                          </summary>
                          <div>
                            <TextoDele texto={a.cuadernilloCandidato} variante="compacto" />
                          </div>
                        </details>
                      )}
                    </div>
                    <a
                      className="sx-examinador"
                      href={`#/examinador-oral?nivel=${encodeURIComponent(nivel || "")}&tema=${encodeURIComponent(a.titulo || "")}&tarea=${encodeURIComponent(a.instrucciones || "")}`}
                    >
                      <img src={recurso("mono/serio.webp")} alt="" aria-hidden="true" />
                      <p>
                        Hacer esta tarea con el examinador (cuenta como 1 uso)
                        <span className="sx-zh" lang="zh-CN">用考官模拟本项（计1次）</span>
                      </p>
                    </a>
                  </div>
                  <section className="sx-estudio gm-no-adapt">
                    <div className="sx-fases">
                      <button
                        type="button"
                        className={`sx-fase ${prep.enMarcha ? "on" : ""}`}
                        onClick={() => setPrep((pr) => (pr.restantes > 0 ? { ...pr, enMarcha: !pr.enMarcha } : { restantes: (te.preparacion || 0) * 60, enMarcha: true }))}
                        disabled={!te.preparacion}
                      >
                        Preparación · 准备
                        <b>{te.preparacion ? formatoReloj(prep.restantes) : "—"}</b>
                        {te.preparacion ? (prep.enMarcha ? "Pausar · 暂停" : "Empezar · 开始") : ""}
                      </button>
                      <div className={`sx-fase ${grabando ? "on" : ""}`}>
                        Hablando · 发言
                        <b>{formatoReloj(habla[o] || 0)}</b>
                        {a.tiempo ? `objetivo ${a.tiempo}` : ""}
                      </div>
                    </div>
                    <div className={`sx-micz ${grabando ? "graba" : ""}`}>
                      <OndasCirculares n={80} r0={66} r1={98} frac={1} color="#ffd27a" tenue="#ffd27a" />
                      <i className="halo" />
                      <i className="halo b" />
                      <button
                        type="button"
                        className="sx-micb"
                        aria-label={grabando ? "Detener grabación · 停止录音" : "Grabar con micrófono · 麦克风录音"}
                        onClick={() => {
                          if (grabando) return ss();
                          setHabla((h) => ({ ...h, [o]: 0 }));
                          return es(o);
                        }}
                      >
                        {grabando ? <SquareIcon fill="currentColor" /> : <MicIcon />}
                      </button>
                    </div>
                    <div className={`sx-grabando ${grabando ? "on" : ""}`}>
                      {grabando ? "Grabando · 录音中 — pulsa para parar" : "Pulsa el micrófono y habla · 点击麦克风开始说"}
                    </div>
                    <textarea
                      className="sx-renglones oral"
                      value={E[o] || ""}
                      onChange={(ev) => setE((w) => ({ ...w, [o]: ev.target.value }))}
                      placeholder="Aquí aparece lo que dices (o escribe tus ideas)… · 识别出的文字会显示在这里…"
                      aria-label="Transcripción de tu respuesta · 你的回答"
                    />
                    <div className="sx-iabar">
                      <span className="cuenta">
                        {palabras} palabras · <span lang="zh-CN">词</span>
                      </span>
                      <button type="button" className="sx-btn sx-btn-oro" onClick={() => Ce(o, E[o] || "", "monologo", a)} disabled={isCorrecting || !(E[o] || "").trim()}>
                        {isCorrecting ? <LoaderCircleIcon size={16} className="animate-spin" /> : <SparklesIcon size={16} />}
                        {isCorrecting ? "Corrigiendo… · 批改中" : "Corregir · 批改"}
                      </button>
                    </div>
                  </section>
                </div>
                <div style={{ marginTop: 14 }}>
                  <CuotaIA />
                </div>
                {K[o] && (
                  <div className="sx-veredicto">
                    <C_2 data={K[o]} />
                  </div>
                )}
                {a.entrevistador && (
                  <details className="sx-plegable">
                    <summary>
                      <UserCheckIcon size={16} /> Guion del entrevistador · <span lang="zh-CN">考官脚本</span>
                    </summary>
                    <div>
                      <OsComponent entrevistador={a.entrevistador} color={p.glow} />
                    </div>
                  </details>
                )}
                {f(a.rubrica) && (
                  <details className="sx-plegable">
                    <summary>
                      <TargetIcon size={16} /> Rúbrica de evaluación · <span lang="zh-CN">评分标准</span>
                    </summary>
                    <div>
                      <VeComponent rubrica={a.rubrica || []} color={p.glow} />
                    </div>
                  </details>
                )}
                {a.ejemploEsperado && (
                  <details className="sx-plegable">
                    <summary>
                      <GraduationCapIcon size={16} /> Ejemplo de lo esperado · <span lang="zh-CN">示例回答</span>
                    </summary>
                    <div>
                      <TextoDele texto={a.ejemploEsperado} variante="compacto" />
                    </div>
                  </details>
                )}
                {pieTareas()}
              </>
            );
          })()}
          {numPrueba === "claves" && (
            <>
              <ResultadoOficial
                pruebas={[1, 2, 3, 4].map((num) => {
                  if (num <= 2) {
                    const res = num === 1 ? Q : W;
                    const tareas = tareasDe(num);
                    return { num, puntos: num === 1 ? pLect : pAud, bien: res.bien, total: res.total, respondidas: tareas.flatMap((t) => t.preguntas).filter((x) => x.estado).length, tareas };
                  }
                  const ts = c_2(examen, num)?.tareas || [];
                  const prefijo = num === 3 ? "esc" : "oral";
                  const corregidas = ts.filter((t) => (num === 3 ? P : K)[`${prefijo}-${t.num}`]).length;
                  const puntos = num === 3 ? pEsc : pOral;
                  return { num, puntos, total: ts.length, corregidas, parcial: puntos !== null && !pruebaHecha(num), respondidas: ts.filter((t) => (E[`${prefijo}-${t.num}`] || "").trim()).length };
                })}
                grupo1={grupo1}
                grupo2={grupo2}
                minimo={minimo}
                apto={apto}
                estampar={estampar !== null}
                porTiempo={estampar === "tiempo"}
                onIr={irAPregunta}
                onPrueba={cambiarPrueba}
                otroModelo={`/oficial/${nivel}`}
                onRepetir={empezarDeNuevo}
                onFallos={() => irAPregunta(clavesFalladas()[0])}
              >
                <div className="exs-nota-acciones">
                  {(N || O) && clavesFalladas().length > 0 && (
                    <button type="button" className="sx-btn sx-btn-papel" onClick={repetirFallos}>
                      <RotateCcwIcon size={16} /> Repetir fallos · <span className="sx-zh" lang="zh-CN">重做错题</span>
                    </button>
                  )}
                  <button type="button" className="sx-btn sx-btn-papel" onClick={() => pedirDescarga(() => setImprimir("corregido"))}>
                    <FileDownIcon size={17} /> PDF corregido · <span className="sx-zh" lang="zh-CN">下载批改版</span>
                  </button>
                  <button type="button" className="sx-btn sx-btn-papel" onClick={() => setVistaImpresion({ tipo: "oficial", examen, nivel })}>
                    <FileDownIcon size={17} /> Imprimir / PDF · <span className="sx-zh" lang="zh-CN">打印 / PDF</span>
                  </button>
                  {apto === null && (
                    <button type="button" className="sx-btn sx-btn-papel" onClick={empezarDeNuevo}>
                      <RotateCcwIcon size={16} /> Empezar de cero · <span className="sx-zh" lang="zh-CN">全部重来</span>
                    </button>
                  )}
                </div>
              </ResultadoOficial>
              <div className="sx-claves">
                <UeComponent titulo="Claves de lectura · 阅读答案" claves={examen.claves?.lectura || []} tareas={ee?.tareas || []} />
                <UeComponent titulo="Claves de auditiva · 听力答案" claves={examen.claves?.auditiva || qs(examen, 2)} tareas={se?.tareas || []} />
              </div>
            </>
          )}
                </div>
              </div>
            </div>
          )}
        </main>
        {numPrueba <= 2 && (
          <Atril
            tareas={tareasHoja}
            activa={tareaActual?.num}
            actual={claveActual}
            hechas={todasPreguntas.filter((p) => (corregida ? p.estado === "ok" : p.estado)).length}
            total={todasPreguntas.length}
            corregida={corregida}
            onIr={irAPregunta}
            onTarea={(num) => cambiarTarea(tareasActuales.findIndex((t) => t.num === num))}
            onHoja={() => setHoja("mapa")}
          />
        )}
        {claveEsc && (
          <ReglaPalabras palabras={d(textoEsc)} minimo={tareaActual.minPalabras} maximo={tareaActual.maxPalabras}>
            {P[claveEsc] && (
              <button type="button" className="de34n-lac negra" onClick={() => setHoja("correccion")}>
                <span>Ver corrección <span lang="zh-CN">批改结果</span></span>
              </button>
            )}
            <button type="button" className={`de34n-lac de34n-corr ${escritoBastante ? "oro" : "negra"}`} onClick={corregirEsc} disabled={isCorrecting || !textoEsc.trim()}>
              {isCorrecting ? <LoaderCircleIcon size={19} className="animate-spin" /> : <SparklesIcon size={19} />}
              <span>{isCorrecting ? "Corrigiendo…" : "Corregir"} <span lang="zh-CN">{isCorrecting ? "批改中" : "批改"}</span></span>
            </button>
            <button type="button" className={`de34n-lac de34n-sig ${escritoBastante ? "negra" : "oro"}`} onClick={otraTarea.onClick}>
              <span>{otraTarea.es} <span lang="zh-CN">{otraTarea.zh}</span></span> <ArrowRightIcon size={19} />
            </button>
          </ReglaPalabras>
        )}
        <BarraPulgar
          prueba={numPrueba}
          onPruebas={() => setHoja("pruebas")}
          anterior={item ? anterior : numPrueba === 4 || claveEsc ? tareaPrevia : null}
          principal={item ? siguiente : numPrueba === "claves" ? null : otraTarea}
          oro={
            item
              ? modoExamen || corregida || (proxima && todasPreguntas.every((p) => j[p.key] !== undefined)) // todo contestado: a la vista, corregir
                ? proxima ? { ...accion, manda: completa } : null
                : { es: "Comprobar", zh: "检查", fin: revelada || j[claveActual] === undefined, onClick: comprobar }
              : claveEsc
                ? P[claveEsc] && !isCorrecting
                  ? { es: "Corrección", zh: "批改结果", onClick: () => setHoja("correccion") }
                  : { es: isCorrecting ? "Corrigiendo" : "Corregir", zh: isCorrecting ? "批改中" : "批改", fin: isCorrecting || !textoEsc.trim(), manda: escritoBastante, onClick: corregirEsc }
                : null
          }
        />
      </CapaSala>
      <HojaInferior abierta={hoja === "pruebas"} onCerrar={cerrarHoja} titulo="Cambiar de prueba" subtitulo="切换科目" className="de34s-hoja">
        <div className="de34n-lista-pruebas">
          {pruebasCabecera.map((pr) => (
            <button key={pr.id} type="button" className="de34s-btn" aria-current={pr.id === numPrueba ? "page" : undefined} onClick={() => { setHoja(null); cambiarPrueba(pr.id); }}>
              {PRUEBAS_SX[pr.id].es} <span lang="zh-CN">{PRUEBAS_SX[pr.id].zh}</span> {pr.hecho && <CircleCheckIcon size={18} />}
            </button>
          ))}
        </div>
      </HojaInferior>
      <HojaInferior abierta={hoja === "consigna"} onCerrar={cerrarHoja} titulo={`Tarea ${idxTarea + 1}${tareaActual?.titulo ? ` · ${tareaActual.titulo}` : ""}`} subtitulo="答题说明" className="de34s-hoja">
        <p className="de34s-hoja-texto" style={{ whiteSpace: "pre-line" }}>{tareaActual?.instrucciones}</p>
      </HojaInferior>
      <HojaInferior abierta={hoja === "encargo"} onCerrar={cerrarHoja} titulo="Qué tienes que escribir" subtitulo="写作要求" className="de34s-hoja de34n-hoja-encargo">
        {encargo}
      </HojaInferior>
      <HojaInferior abierta={hoja === "rubrica"} onCerrar={cerrarHoja} titulo="Rúbrica de evaluación" subtitulo="评分标准" className="de34s-hoja de34n-hoja-ancha">
        <VeComponent rubrica={tareaActual?.rubrica || []} color={p.glow} />
      </HojaInferior>
      <HojaInferior abierta={hoja === "modelo"} onCerrar={cerrarHoja} titulo="Modelo de respuesta" subtitulo="参考范文" className="de34s-hoja de34n-hoja-ancha">
        {tareaActual?.modeloRespuesta && <TextoDele texto={tareaActual.modeloRespuesta} variante="compacto" />}
      </HojaInferior>
      <HojaInferior abierta={hoja === "correccion"} onCerrar={cerrarHoja} titulo="Corrección" subtitulo="批改结果" className="de34s-hoja de34n-hoja-ancha">
        {claveEsc && P[claveEsc] ? <div className="light-page light-legacy" style={{ display: "contents" }}><div className="sx sx-veredicto"><C_2 data={P[claveEsc]} /></div></div> : <p className="de34s-hoja-texto">No se ha podido corregir. Tu texto sigue guardado. <span lang="zh-CN">批改未成功，作文已保存。</span></p>}
        {claveEsc && (
          <div className="de34s-hoja-acciones">
            <button type="button" className="sx-btn sx-btn-laca" onClick={corregirEsc} disabled={isCorrecting || !textoEsc.trim()}>
              {isCorrecting ? <LoaderCircleIcon size={16} className="animate-spin" /> : <SparklesIcon size={16} />} {isCorrecting ? "Corrigiendo… · 批改中" : "Corregir otra vez · 重新批改"}
            </button>
          </div>
        )}
      </HojaInferior>
      {numPrueba <= 2 && (
        <MapaPreguntas abierta={hoja === "mapa"} onCerrar={cerrarHoja} titulo={cfgPrueba.titulo} tituloZh={cfgPrueba.tituloZh} tareas={tareasDe(numPrueba)} actual={claveActual} corregida={corregidaPrueba(numPrueba)} onIr={irAPregunta}>
          {!corregidaPrueba(numPrueba) && (
            <button type="button" className="sx-btn sx-btn-laca sx-btn-sm" onClick={() => entregar(numPrueba)}>
              <CircleCheckIcon size={16} /> {modoExamen ? "Entregar · 交卷" : "Corregir · 批改"}
            </button>
          )}
          {botonClaves(numPrueba)}
          {botonRehacer(numPrueba)}
        </MapaPreguntas>
      )}
      <AvisoPendientes abierta={!!hoja?.pendientes} onCerrar={cerrarHoja} tareas={tareasDe(hoja?.pendientes || (numPrueba === 2 ? 2 : 1))} onIr={irAPregunta} onCorregir={() => corregir(hoja?.pendientes || numPrueba)} accion={modoExamen ? ["Entregar así", "直接交卷"] : ["Corregir así", "直接批改"]} />
      <AvisoBorrar aviso={borrar} onCerrar={cerrarBorrar} />
      <HojaInferior abierta={hoja === "opciones"} onCerrar={cerrarHoja} titulo={`${nivel} · ${String(examen.modelo).padStart(2, "0")} ${examen.temaCentral || ""}`} subtitulo="考试选项" className="de34s-hoja">
        <div className="de34s-modos" role="radiogroup" aria-label="Modo · 模式">
          {[["practica", "Práctica", "练习", "Compruebas cada pregunta al momento", "每题即时批改"], ["examen", "Examen", "模考", "Con reloj y corrección al entregar", "计时，交卷后批改"]].map(([id, es, zh, que, queZh]) => (
            <button key={id} type="button" role="radio" aria-checked={modo === id} onClick={() => cambiarModo(id)}>
              <b>{es} <span lang="zh-CN">{zh}</span></b>
              <small>{que} <span lang="zh-CN">{queZh}</span></small>
            </button>
          ))}
        </div>
        <div className="de34s-hoja-acciones">
          {numPrueba <= 2 && botonClaves(numPrueba)}
          {numPrueba <= 2 && botonRehacer(numPrueba)}
          {!modoExamen && tiempoTotal > 0 && b !== "p4" && (
            <button type="button" className="sx-btn sx-btn-papel sx-btn-sm" onClick={() => { setTiempos((t) => ({ ...t, [b]: tiempoTotal })); setHoja(null); }}>
              <ClockIcon size={16} /> Reiniciar el reloj · 重置计时
            </button>
          )}
          {!modoExamen && b === "p4" && te?.preparacion > 0 && (
            <button type="button" className="sx-btn sx-btn-papel sx-btn-sm" onClick={() => { setPrep({ restantes: te.preparacion * 60, enMarcha: false }); setHoja(null); }}>
              <ClockIcon size={16} /> Reiniciar la preparación · 重置准备时间
            </button>
          )}
          {numPrueba === 2 && audio.porPregunta && <BotonSeguido rep={rep} pista={audio.pista} />}
          <button type="button" className="sx-btn sx-btn-papel sx-btn-sm" onClick={() => { setHoja(null); setVistaImpresion({ tipo: "oficial", examen, nivel }); }}>
            <FileDownIcon size={16} /> Imprimir / PDF · 打印
          </button>
        </div>
      </HojaInferior>
      {vistaImpresion && <CapaImpresion fuente={vistaImpresion} onCerrar={cerrarVistaImpresion} />}
      {puertaDescarga}
      {imprimir &&
        createPortal(
          <ImpresionExamen examen={examen} nivel={nivel} variante={imprimir} respuestas={j} textos={E} correccionesEsc={P} correccionesOral={K} temaOral={temaOral} puntuacion={puntuacion} />,
          document.body,
        )}
    </>
  );
}
const NOMBRES_AUDIO = { grupo: ["Audio de la tarea", "本项音频"] };
const nombreAudio = (segmentos) => (i) => (segmentos.length === 1 ? NOMBRES_AUDIO.grupo : [`Audio ${segmentos[i]?.numero || i + 1}`, `第${segmentos[i]?.numero || i + 1}段音频`]);

// Los audios de la tarea que se ve. porPregunta: cada pregunta tiene el suyo; si uno sirve para varias (o no consta cuál es
// de cada una), se queda el mismo mientras se responden.
function useAudioTarea(tarea, examenClave, modoExamen) {
  React.useEffect(() => {
    cargarVocesDele(); // el índice de voces ya está listo al primer toque
  }, []);
  return React.useMemo(() => {
    const { modo, segmentos } = tarea ? audiosDeTarea(tarea) : { modo: "grupo", segmentos: [] };
    const letras = tarea ? enunciadosRelacionar(tarea).map((en) => [en.letra, en.texto]) : [];
    const bloques = (tarea?.material?.bloques || []).map((bl) => [bl.letra, [bl.titulo, bl.texto].filter(Boolean).join(". ")]);
    return {
      porPregunta: modo === "pregunta" && segmentos.length > 1,
      partes: modo === "fijo" && segmentos.length > 1,
      textos: letras.length ? Object.fromEntries(letras) : bloques.length ? Object.fromEntries(bloques) : null,
      pista: { id: `p2-${tarea?.num}`, segmentos, examenClave, modoExamen, nombre: nombreAudio(segmentos) },
    };
  }, [tarea, examenClave, modoExamen]);
}

// Gong, pergamino con el texto del audio y pregunta
function Auditiva({ rep, audio, posicion, onPosicion, texto, setTexto, cerrado, perla, children }) {
  const { pista, porPregunta, partes } = audio;
  const [parte, setParte] = React.useState(0);
  const indice = porPregunta ? posicion : partes ? Math.min(parte, pista.segmentos.length - 1) : 0;
  // «Todo seguido»: al cambiar de audio pasa a su pregunta. Con las partes, se enseña la que suena.
  const suena = useDatoReproductor(rep, (e) => (e.pista?.id === pista.id && (partes || (porPregunta && e.seguido)) ? e.indice : -1));
  const ir = React.useRef(null);
  ir.current = partes ? setParte : onPosicion;
  React.useEffect(() => {
    if (suena >= 0) ir.current(suena);
  }, [suena]);
  const abierto = texto && !cerrado;
  if (!pista.segmentos.length) {
    return (
      <>
        <p className="de34n-oido de34n-aviso">Este modelo no incluye el guion de audio. <span lang="zh-CN">该模型未包含音频脚本。</span></p>
        {children}
      </>
    );
  }
  return (
    <>
      <Gong rep={rep} pista={pista} indice={indice} partes={partes} setParte={setParte} cerrado={cerrado} texto={abierto} setTexto={setTexto} onIrAudio={(i) => ir.current(i)} seguido={porPregunta && <BotonSeguido rep={rep} pista={pista} />} />
      <div className="de34n-centro">
        {abierto && <PergaminoVivo key={`${pista.id}:${indice}`} rep={rep} pista={pista} indice={indice} />}
        {abierto && perla}
      </div>
      {children}
    </>
  );
}

// Audio de apoyo fuera de la prueba auditiva (estímulo oral de una tarea de escritura)
function AudioSuelto({ rep, id, guion, examenClave }) {
  const { segmentos } = React.useMemo(() => audiosDeGuion(guion), [guion]);
  const pista = React.useMemo(() => ({ id, segmentos, examenClave, modoExamen: false, nombre: nombreAudio(segmentos) }), [id, segmentos, examenClave]);
  if (!segmentos.length) return null;
  return (
    <>
      {segmentos.length > 1 ? <ReproductorPartes rep={rep} pista={pista} /> : <ReproductorAudio rep={rep} pista={pista} variante="grupo" />}
      <TranscripcionViva rep={rep} pista={pista} indice={segmentos.length > 1 ? undefined : 0} />
    </>
  );
}
function qs(t, r) {
  return (c_2(t, r)?.tareas || []).map((l) => ({
    tarea: l.num,
    items: (l.items || []).map((s) => ({
      num: s.num,
      correcta: s.correcta,
      justificacion: s.justificacion,
      fraseSoporte: s.fraseSoporte,
    })),
  }));
}
function UeComponent({ titulo, claves, tareas }) {
  // Plegadas: que no se vean las soluciones sin querer (los fallos se revisan en su sitio)
  const [abierto, setAbierto] = React.useState(false);
  const totalItems = claves.reduce((acc, clave) => acc + (clave.items || []).length, 0);
  if (!claves.length) {
    return null;
  }
  return (
    <section className="ofx-claves gm-no-adapt">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className="ofx-claves-cab"
        aria-expanded={abierto}
      >
        <KeyRoundIcon size={18} aria-hidden="true" className="ofx-claves-ico" />
        <span className="ofx-claves-tit">
          <strong>{titulo}</strong>
          <small>
            {totalItems} ítems con justificación · {totalItems} 题含依据
          </small>
        </span>
        <ChevronDownIcon size={18} aria-hidden="true" className={abierto ? "ofx-rot" : ""} />
      </button>
      {abierto && (
        <div className="ofx-claves-cuerpo">
          {claves.map((clave) => {
            const tarea = tareas.find((t) => t.num === clave.tarea);
            return (
              <div key={clave.tarea} className="ofx-claves-tarea">
                <div className="ofx-claves-tarea-cab">
                  <span className="ofx-claves-chip">
                    Tarea {clave.tarea} · <span lang="zh-CN">任务{clave.tarea}</span>
                  </span>
                  {tarea?.titulo && <span className="ofx-claves-tarea-tit">{tarea.titulo}</span>}
                </div>
                <ol className="ofx-claves-lista">
                  {(clave.items || []).map((itemClave) => {
                    const itemTarea = (tarea?.items || []).find((it) => it.num === itemClave.num);
                    const letra = g(itemClave.correcta);
                    const textoOpcion = itemTarea?.opciones?.[itemClave.correcta];
                    const mostrarTexto =
                      textoOpcion && String(textoOpcion).trim().toUpperCase() !== String(letra).trim().toUpperCase();
                    const frase = itemClave.fraseSoporte || itemTarea?.fraseSoporte;
                    const justificacion = itemClave.justificacion || itemTarea?.justificacion;
                    return (
                      <li key={itemClave.num} className="ofx-clave">
                        <div className="ofx-clave-cab">
                          <span className="ofx-clave-num">{itemClave.num}</span>
                          <span className="ofx-clave-resp">
                            <b>{letra}</b>
                            {mostrarTexto ? ` · ${textoOpcion}` : ""}
                          </span>
                        </div>
                        {justificacion && <p className="ofx-clave-just">{justificacion}</p>}
                        {frase && <p className="ofx-clave-frase">«{frase}»</p>}
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
export { IaComponent as default };
