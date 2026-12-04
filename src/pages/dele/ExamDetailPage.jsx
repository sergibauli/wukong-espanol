import { recordAnswer } from "../../lib/progresoDele.js";
import TextoDele from "../../components/dele/TextoDele.jsx";
import {
  XIcon,
  SparklesIcon,
  Volume2Icon,
  PenLineIcon,
  BookOpenIcon,
  MicIcon,
  LightbulbIcon,
  ZapIcon,
  StarIcon,
  HeartIcon,
  CircleQuestionMarkIcon,
  AwardIcon,
  ChevronRightIcon,
  TrophyIcon,
  CameraIcon,
  LayersIcon,
  RepeatIcon,
  ShuffleIcon,
  ListChecksIcon,
  CircleCheckBigIcon,
  CircleXIcon,
  PlayIcon,
  EyeIcon,
  MessageCircleIcon,
  PenToolIcon,
  HeadphonesIcon,
  FileTextIcon,
  ArrowLeftIcon,
  TargetIcon,
  RotateCcwIcon,
  PauseIcon,
  LoaderCircleIcon,
  GaugeIcon,
  EyeOffIcon,
  TypeIcon,
  KeyboardIcon,
  ChevronLeftIcon,
  ArrowLeftRightIcon,
  TrendingUpIcon,
  CrownIcon,
} from "lucide-react";
import * as React from "react";
import { useParams, Link } from "react-router";
import { BotonImprimir } from "../../components/impresion/BotonImprimir.jsx";
import { u, C as C_1 } from "../../components/CorrectionDisplay.jsx";
import { StarfieldBackground } from "../../components/fx/StarfieldBackground.jsx";
import { GRAMMAR_TOPICS } from "../../data/gramatica.js";
import { a } from "../../lib/exams-loader.js";
import { useLanguage } from "../../lib/i18n.jsx";
import "../../data/generated-content.js";
import "../../styles/v14-fix-examenes.css";
import "../../styles/sala-examen.css";
import { turnosPractica, clavePractica } from "../../lib/vocesDele.js";
import { cargarVocesDele, reproducirMp3 } from "../../lib/vocesDeleApp.js";
import {
  AvisoAudioExamen,
  desbloquearAudioExamen,
  empezarAudioExamen,
  esperarAudioExamen,
  pararAudioExamen,
  pausarAudioExamen,
  reanudarAudioExamen,
  terminarAudioExamen,
  useAudioExamen,
} from "../../lib/audioExamen.jsx";
import "../../styles/movil-dele.css";
// Hoja de esta sección: fuera del paquete inicial (auditoría 2026-11)
import "../../styles/v12-examenes.css";
function BsComponent({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{
        background: "rgba(3,4,17,.85)",
        backdropFilter: "blur(20px)",
      }}
    >
      <div
        className="relative max-w-sm w-full rounded-3xl p-8 text-center"
        style={{
          background: "linear-gradient(135deg, rgba(107,74,43,0.95), rgba(10,15,40,0.98))",
          border: "2px solid rgba(138,90,26,0.3)",
          boxShadow: "0 0 40px rgba(138,90,26,0.15)",
        }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/30 hover:text-white/60 transition-colors"
        >
          <XIcon size={18} />
        </button>
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
          style={{
            background: "rgba(138,90,26,0.12)",
            border: "2px solid rgba(138,90,26,0.25)",
          }}
        >
          <SparklesIcon size={28} className="xd-oro" />
        </div>
        <h3 className="text-white font-black text-xl mb-2">Limite alcanzado / 已达到限制</h3>
        <p className="text-white/50 text-sm mb-6">
          Has usado todas tus correcciones de hoy. Vuelve manana para mas. /
          你今天的批改次数已用完。明天再来。
        </p>
        <button
          onClick={onClose}
          className="px-6 py-3 rounded-xl text-white font-bold transition-all hover:scale-105"
          style={{
            background: "linear-gradient(135deg, #8a5a1a, #a8741e)",
            boxShadow: "0 0 20px rgba(138,90,26,0.2)",
          }}
        >
          Entendido / 明白
        </button>
      </div>
    </div>
  );
}
function ae(i) {
  return i
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[.,!?¿¡]/g, "");
}
function Ys(text) {
  const window_speechSynthesis = window.speechSynthesis;
  if (!window_speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") {
    return;
  }
  window_speechSynthesis.cancel();
  const s = new window.SpeechSynthesisUtterance(text);
  s.lang = "es-ES";
  window_speechSynthesis.speak(s);
}
const Lt = {
  trueFalse: {
    icon: ListChecksIcon,
    color: "#8a5a1a",
    title: "Verdadero o falso",
    titleCn: "判断对错",
  },
  matching: {
    icon: ArrowLeftRightIcon,
    color: "#6b4a2b",
    title: "Emparejar",
    titleCn: "配对",
  },
  fillBlanks: {
    icon: PenLineIcon,
    color: "#2e6b3f",
    title: "Rellenar huecos",
    titleCn: "完形填空",
  },
  order: {
    icon: ShuffleIcon,
    color: "#6b4a2b",
    title: "Ordenar la frase",
    titleCn: "组词成句",
  },
  transform: {
    icon: RepeatIcon,
    color: "#8f0c21",
    title: "Transformar frases",
    titleCn: "改写句子",
  },
  dictation: {
    icon: Volume2Icon,
    color: "#8f0c21",
    title: "Dictado con audio",
    titleCn: "听写",
  },
  cloze: {
    icon: LayersIcon,
    color: "#a8741e",
    title: "Rellenar huecos en el texto",
    titleCn: "文本填空",
  },
};
function Ne1Component({ color, title, titleCn, children, right }) {
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: "linear-gradient(180deg, rgba(107,74,43,.5), rgba(5,8,27,.4))",
        border: `1px solid ${color}30`,
      }}
    >
      <div
        className="flex items-center justify-between flex-wrap gap-2 px-4 py-3"
        style={{
          background: `${color}0d`,
          borderBottom: `1px solid ${color}22`,
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="h-1.5 w-6 rounded-full"
            style={{
              background: `linear-gradient(90deg, ${color}, transparent)`,
              boxShadow: `0 0 8px ${color}`,
            }}
          />
          <h3 className="text-white font-black text-base">
            {title}{" "}
            <span
              className="text-sm font-bold ml-1"
              style={{
                color,
              }}
            >
              {titleCn}
            </span>
          </h3>
        </div>
        {right}
      </div>
      <div className="p-4 space-y-3">{children}</div>
    </div>
  );
}
// Botón y sello de la corrección frase a frase (sala imperial de examen)
function BotonFrase({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="sx-btn sx-btn-laca sx-btn-sm sx-frase-btn gm-no-adapt">
      <CircleCheckBigIcon size={14} /> Comprobar · <span className="sx-zh" lang="zh-CN">检查</span>
    </button>
  );
}
function SelloFrase({ ok }) {
  return (
    <span className={`sx-frase-sello gm-no-adapt ${ok ? "ok" : "ko"}`} aria-label={ok ? "Correcta · 正确" : "Incorrecta · 错误"} translate="no">
      {ok ? "对" : "错"}
    </span>
  );
}
function DsComponent({ exercises }) {
  const { t } = useLanguage();
  const [s, setS] = React.useState({});
  const [m, setM] = React.useState(false);
  const [C, setC] = React.useState({});
  const [g, setG] = React.useState({});
  const [k, setK] = React.useState(false);
  const [E, setE] = React.useState({});
  const [L, setL] = React.useState({});
  const [I, setI] = React.useState(false);
  const [G, setG_1] = React.useState({});
  const [xe, setXe] = React.useState(false);
  const [Ee, setEe] = React.useState({});
  // Corrección frase a frase (además del botón «Comprobar» de cada bloque)
  const [rev, setRev] = React.useState({});
  const revelar = (clave) => setRev((x) => ({ ...x, [clave]: true }));
  const F = Object.keys(Lt)
    .filter((r) => exercises[r]?.length > 0)
    .map((r) => Lt[r]);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {F.map((r) => (
          <span
            key={r.title}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
            style={{
              background: `${r.color}14`,
              border: `1px solid ${r.color}30`,
              color: r.color,
            }}
          >
            <r.icon size={12} /> {r.titleCn}
          </span>
        ))}
        {F.length === 0 && (
          <span
            className="px-3 py-1.5 rounded-full text-xs font-bold text-white/40"
            style={{
              background: "rgba(255,255,255,.05)",
              border: "1px solid rgba(255,255,255,.1)",
            }}
          >
            {t("Este examen no tiene ejercicios adicionales.", "此考试暂无附加练习。")}
          </span>
        )}
      </div>
      {exercises.trueFalse?.length ? (
        <Ne1Component
          color="#8a5a1a"
          title="Verdadero o falso"
          titleCn="判断对错"
          right={
            <button
              onClick={() => setM(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-black"
              style={{
                background: "rgba(138,90,26,0.2)",
                border: "1px solid rgba(138,90,26,0.4)",
                color: "#8a5a1a",
              }}
            >
              {t("Comprobar", "检查")}
            </button>
          }
        >
          {exercises.trueFalse.map((r) => {
            const f = s[r.id] !== undefined && s[r.id] === r.answer;
            const mx = m || !!rev[`tf-${r.id}`];
            return (
              <div
                key={r.id}
                className="rounded-xl p-3 relative sx-frase-item"
                style={{
                  background: "rgba(0,0,0,0.25)",
                  border: `1px solid ${mx ? (f ? "rgba(46,107,63,.4)" : "rgba(200,16,46,.4)") : "rgba(255,255,255,.08)"}`,
                }}
              >
                {mx && s[r.id] !== undefined && <SelloFrase ok={f} />}
                <p className="text-white/90 text-sm font-medium">
                  {r.id}. {r.statement}
                </p>
                <p className="text-white/40 text-xs mb-2">{r.statementCn}</p>
                <div className="flex gap-2">
                  <button
                    disabled={mx}
                    onClick={() =>
                      setS((D) => ({
                        ...D,
                        [r.id]: true,
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg text-xs font-bold"
                    style={
                      s[r.id] === true
                        ? {
                            background: "rgba(46,107,63,.2)",
                            border: "1px solid rgba(46,107,63,.5)",
                            color: "#2e6b3f",
                          }
                        : {
                            background: "rgba(255,255,255,.04)",
                            border: "1px solid rgba(255,255,255,.1)",
                            color: "rgba(255,255,255,.6)",
                          }
                    }
                  >
                    {t("Verdadero", "正确")}
                  </button>
                  <button
                    disabled={mx}
                    onClick={() =>
                      setS((D) => ({
                        ...D,
                        [r.id]: false,
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg text-xs font-bold"
                    style={
                      s[r.id] === false
                        ? {
                            background: "rgba(200,16,46,.2)",
                            border: "1px solid rgba(200,16,46,.5)",
                            color: "#c8102e",
                          }
                        : {
                            background: "rgba(255,255,255,.04)",
                            border: "1px solid rgba(255,255,255,.1)",
                            color: "rgba(255,255,255,.6)",
                          }
                    }
                  >
                    {t("Falso", "错误")}
                  </button>
                  {!mx && s[r.id] !== undefined && <BotonFrase onClick={() => revelar(`tf-${r.id}`)} />}
                  {mx && (
                    <span
                      className="flex items-center gap-1 text-xs font-bold"
                      style={{
                        color: f ? "#2e6b3f" : "#c8102e",
                      }}
                    >
                      {f ? <CircleCheckBigIcon size={14} /> : <CircleXIcon size={14} />}{" "}
                      {f ? t("¡Correcto!", "正确！") : t("Incorrecto", "错误")}
                    </span>
                  )}
                </div>
                {mx && (
                  <p className="text-white/50 text-xs mt-2">
                    {r.explanation} <span className="text-white/35">{r.explanationCn}</span>
                  </p>
                )}
              </div>
            );
          })}
        </Ne1Component>
      ) : null}
      {exercises.matching?.length ? (
        <Ne1Component color="#6b4a2b" title="Emparejar" titleCn="配对">
          {exercises.matching.map((r) => (
            <div
              key={r.id}
              className="rounded-xl p-3"
              style={{
                background: "rgba(0,0,0,0.25)",
                border: "1px solid rgba(255,255,255,.08)",
              }}
            >
              <p className="text-white/90 text-sm font-bold">
                {r.left} {r.leftCn && <span className="text-white/40 font-medium">{r.leftCn}</span>}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {exercises.matching.map((y) => (
                  <button
                    key={y.id}
                    onClick={() =>
                      setC((f) => ({
                        ...f,
                        [r.id]: y.id,
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg text-xs font-bold transition-all"
                    style={
                      C[r.id] === y.id
                        ? {
                            background: "rgba(107,74,43,.3)",
                            border: "1px solid rgba(107,74,43,.6)",
                            color: "#6b4a2b",
                          }
                        : {
                            background: "rgba(255,255,255,.04)",
                            border: "1px solid rgba(255,255,255,.1)",
                            color: "rgba(255,255,255,.55)",
                          }
                    }
                  >
                    {y.right} {y.rightCn}
                  </button>
                ))}
              </div>
              {C[r.id] === r.id && (
                <p className="flex items-center gap-1 text-xs font-bold mt-1.5 xd-ok">
                  <CircleCheckBigIcon size={13} /> {t("¡Correcto!", "正确！")}
                </p>
              )}
            </div>
          ))}
        </Ne1Component>
      ) : null}
      {exercises.fillBlanks?.length ? (
        <Ne1Component
          color="#2e6b3f"
          title="Rellenar huecos"
          titleCn="完形填空"
          right={
            <button
              onClick={() => setK(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-black"
              style={{
                background: "rgba(46,107,63,0.2)",
                border: "1px solid rgba(46,107,63,0.4)",
                color: "#2e6b3f",
              }}
            >
              {t("Comprobar", "检查")}
            </button>
          }
        >
          {exercises.fillBlanks.map((r) => {
            const f = g[r.id] !== undefined && g[r.id] === r.answer;
            const kx = k || !!rev[`fb-${r.id}`];
            return (
              <div
                key={r.id}
                className="rounded-xl p-3 relative sx-frase-item"
                style={{
                  background: "rgba(0,0,0,0.25)",
                  border: `1px solid ${kx ? (f ? "rgba(46,107,63,.4)" : "rgba(200,16,46,.4)") : "rgba(255,255,255,.08)"}`,
                }}
              >
                {kx && g[r.id] !== undefined && <SelloFrase ok={f} />}
                <p className="text-white/90 text-sm">
                  {r.id}. {r.before}{" "}
                  <span
                    className="px-2 py-0.5 rounded font-bold xd-oro"
                    style={{
                      background: "rgba(138,90,26,.15)",
                      border: "1px dashed rgba(138,90,26,.4)",
                    }}
                  >
                    ____
                  </span>{" "}
                  {r.after}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {r.options.map((D, T) => (
                    <button
                      key={T}
                      disabled={kx}
                      onClick={() =>
                        setG((Z) => ({
                          ...Z,
                          [r.id]: T,
                        }))
                      }
                      className="px-2.5 py-1 rounded-lg text-xs font-bold"
                      style={
                        g[r.id] === T
                          ? {
                              background: "rgba(46,107,63,.2)",
                              border: "1px solid rgba(46,107,63,.5)",
                              color: "#2e6b3f",
                            }
                          : {
                              background: "rgba(255,255,255,.04)",
                              border: "1px solid rgba(255,255,255,.1)",
                              color: "rgba(255,255,255,.55)",
                            }
                      }
                    >
                      {D}
                    </button>
                  ))}
                </div>
                {!kx && g[r.id] !== undefined && <BotonFrase onClick={() => revelar(`fb-${r.id}`)} />}
                {kx && (
                  <>
                    <span
                      className="flex items-center gap-1 text-xs font-bold mt-2"
                      style={{
                        color: f ? "#2e6b3f" : "#c8102e",
                      }}
                    >
                      {f ? <CircleCheckBigIcon size={14} /> : <CircleXIcon size={14} />}{" "}
                      {f ? t("¡Correcto!", "正确！") : `${t("Respuesta", "答案")}: ${r.options[r.answer]}`}
                    </span>
                    <p className="text-white/50 text-xs mt-1">{r.explanation}</p>
                  </>
                )}
              </div>
            );
          })}
        </Ne1Component>
      ) : null}
      {exercises.dictation?.length ? (
        <Ne1Component
          color="#8f0c21"
          title="Dictado con audio"
          titleCn="听写"
          right={
            <button
              onClick={() => setXe(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-black"
              style={{
                background: "rgba(143,12,33,0.2)",
                border: "1px solid rgba(143,12,33,0.4)",
                color: "#8f0c21",
              }}
            >
              {t("Comprobar", "检查")}
            </button>
          }
        >
          {exercises.dictation.map((r) => {
            const y = G[r.id] || "";
            const xx = xe || !!rev[`dc-${r.id}`];
            const f = xx && y.trim() && ae(y) === ae(r.text);
            return (
              <div
                key={r.id}
                className="rounded-xl p-3 relative sx-frase-item"
                style={{
                  background: "rgba(0,0,0,0.25)",
                  border: "1px solid rgba(255,255,255,.08)",
                }}
              >
                {xx && y.trim() && <SelloFrase ok={!!f} />}
                <div className="flex items-center gap-2 mb-2">
                  <button
                    onClick={() => Ys(r.text)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                    style={{
                      background: "rgba(143,12,33,0.18)",
                      border: "1px solid rgba(143,12,33,0.4)",
                      color: "#8f0c21",
                    }}
                  >
                    <PlayIcon size={13} fill="currentColor" /> {t("Escuchar", "播放")}
                  </button>
                  <span className="text-white/40 text-xs">{r.textCn}</span>
                </div>
                <input
                  value={y}
                  onChange={(D) =>
                    setG_1((T) => ({
                      ...T,
                      [r.id]: D.target.value,
                    }))
                  }
                  placeholder={t("Escribe lo que escuchas…", "写下你听到的内容…")}
                  className="w-full rounded-lg px-3 py-2 text-sm text-white outline-none"
                  style={{
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid rgba(255,255,255,.12)",
                  }}
                />
                {!xx && y.trim() && <BotonFrase onClick={() => revelar(`dc-${r.id}`)} />}
                {xx && y.trim() && (
                  <p
                    className="flex items-center gap-1 text-xs font-bold mt-2"
                    style={{
                      color: f ? "#2e6b3f" : "#c8102e",
                    }}
                  >
                    {f ? <CircleCheckBigIcon size={14} /> : <CircleXIcon size={14} />}{" "}
                    {f ? t("¡Correcto!", "正确！") : `${t("Texto", "原文")}: ${r.text}`}
                  </p>
                )}
              </div>
            );
          })}
        </Ne1Component>
      ) : null}
      {exercises.cloze?.length ? (
        <Ne1Component color="#a8741e" title="Rellenar huecos en el texto" titleCn="文本填空">
          {exercises.cloze.map((r) => (
            <div
              key={r.id}
              className="rounded-xl p-3"
              style={{
                background: "rgba(0,0,0,0.25)",
                border: "1px solid rgba(255,255,255,.08)",
              }}
            >
              <p className="text-white/90 text-sm leading-relaxed">
                {r.text.split(/(\[\d+\])/).map((y, f) => {
                  if (/^\[\d+\]$/.test(y)) {
                    return (
                      <span
                        key={f}
                        className="inline-block px-2 py-0.5 mx-0.5 rounded font-bold xd-oro"
                        style={{
                          background: "rgba(138,90,26,.15)",
                          border: "1px dashed rgba(138,90,26,.5)",
                        }}
                      >
                        {y}
                      </span>
                    );
                  }
                  return <span key={f}>{y}</span>;
                })}
              </p>
              {r.answers.map((y, f) => {
                const D = Ee[r.id]?.[f];
                return (
                  <div key={f} className="mt-2">
                    <span className="text-white/40 text-xs font-bold">
                      {t("Hueco", "空格")} [{f + 1}]:{" "}
                    </span>
                    <span className="inline-flex flex-wrap gap-1.5">
                      {r.options[f].map((T, Z) => {
                        const X = D === Z;
                        const fe = X && T === y;
                        return (
                          <button
                            key={Z}
                            onClick={() =>
                              setEe(($e) => ({
                                ...$e,
                                [r.id]: {
                                  ...$e[r.id],
                                  [f]: Z,
                                },
                              }))
                            }
                            className="px-2.5 py-1 rounded-lg text-xs font-bold"
                            style={
                              X
                                ? fe
                                  ? {
                                      background: "rgba(46,107,63,.25)",
                                      border: "1px solid rgba(46,107,63,.6)",
                                      color: "#2e6b3f",
                                    }
                                  : {
                                      background: "rgba(200,16,46,.25)",
                                      border: "1px solid rgba(200,16,46,.6)",
                                      color: "#c8102e",
                                    }
                                : {
                                    background: "rgba(255,255,255,.04)",
                                    border: "1px solid rgba(255,255,255,.1)",
                                    color: "rgba(255,255,255,.55)",
                                  }
                            }
                          >
                            {T}
                          </button>
                        );
                      })}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </Ne1Component>
      ) : null}
      {exercises.order?.length ? (
        <Ne1Component color="#6b4a2b" title="Ordenar la frase" titleCn="组词成句">
          {exercises.order.map((r) => (
            <div
              key={r.id}
              className="rounded-xl p-3"
              style={{
                background: "rgba(0,0,0,0.25)",
                border: "1px solid rgba(255,255,255,.08)",
              }}
            >
              <div className="flex flex-wrap gap-1.5 mb-2">
                {r.words.map((y, f) => (
                  <span
                    key={f}
                    className="px-2 py-1 rounded-lg text-xs font-bold xd-tinta"
                    style={{
                      background: "rgba(107,74,43,.15)",
                      border: "1px solid rgba(107,74,43,.3)",
                    }}
                  >
                    {y}
                  </span>
                ))}
              </div>
              <input
                value={E[r.id] || ""}
                onChange={(y) =>
                  setE((f) => ({
                    ...f,
                    [r.id]: y.target.value,
                  }))
                }
                placeholder={t("Escribe la frase ordenada…", "写出正确的句子…")}
                className="w-full rounded-lg px-3 py-2 text-sm text-white outline-none"
                style={{
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid rgba(255,255,255,.12)",
                }}
              />
              {(E[r.id] || "").trim() && ae(E[r.id]) === ae(r.answer) && (
                <p className="text-xs font-bold mt-2 xd-ok">
                  ✅ {t("¡Correcto!", "正确！")}
                </p>
              )}
              {ae(E[r.id] || "") !== ae(r.answer) && (
                <button
                  onClick={() =>
                    setE((y) => ({
                      ...y,
                      [r.id]: r.answer,
                    }))
                  }
                  className="flex items-center gap-1.5 text-xs font-bold mt-2 text-white/40 transition-colors"
                >
                  <EyeIcon size={13} /> {t("Ver respuesta", "看答案")}:{" "}
                  <span className="xd-oro">
                    {r.answer} ({r.answerCn})
                  </span>
                </button>
              )}
            </div>
          ))}
        </Ne1Component>
      ) : null}
      {exercises.transform?.length ? (
        <Ne1Component
          color="#8f0c21"
          title="Transformar frases"
          titleCn="改写句子"
          right={
            <button
              onClick={() => setI(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-black"
              style={{
                background: "rgba(143,12,33,0.2)",
                border: "1px solid rgba(143,12,33,0.4)",
                color: "#8f0c21",
              }}
            >
              {t("Comprobar", "检查")}
            </button>
          }
        >
          {exercises.transform.map((r) => {
            const y = L[r.id] || "";
            const ix = I || !!rev[`tr-${r.id}`];
            const f = ix && y.trim() && ae(y) === ae(r.answer);
            return (
              <div
                key={r.id}
                className="rounded-xl p-3 relative sx-frase-item"
                style={{
                  background: "rgba(0,0,0,0.25)",
                  border: "1px solid rgba(255,255,255,.08)",
                }}
              >
                {ix && y.trim() && <SelloFrase ok={!!f} />}
                <p className="text-white/90 text-sm font-bold">
                  {r.instruction} <span className="text-white/40 font-medium">{r.instructionCn}</span>
                </p>
                <p className="text-white/60 text-sm italic mt-1">{r.sentence}</p>
                <input
                  value={y}
                  onChange={(D) =>
                    setL((T) => ({
                      ...T,
                      [r.id]: D.target.value,
                    }))
                  }
                  placeholder={t("Escribe la frase transformada…", "写出改写后的句子…")}
                  className="w-full rounded-lg px-3 py-2 text-sm text-white outline-none mt-2"
                  style={{
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid rgba(255,255,255,.12)",
                  }}
                />
                {!ix && y.trim() && <BotonFrase onClick={() => revelar(`tr-${r.id}`)} />}
                {ix && y.trim() && (
                  <p
                    className="flex items-center gap-1 text-xs font-bold mt-2"
                    style={{
                      color: f ? "#2e6b3f" : "#c8102e",
                    }}
                  >
                    {f ? <CircleCheckBigIcon size={14} /> : <CircleXIcon size={14} />}{" "}
                    {f ? t("¡Correcto!", "正确！") : `${t("Respuesta", "答案")}: ${r.answer} (${r.answerCn})`}
                  </p>
                )}
              </div>
            );
          })}
        </Ne1Component>
      ) : null}
    </div>
  );
}
// Primera respuesta de cada pregunta → progreso por destreza y cuaderno de errores
const respondidas = new Set();
function registrarUnaVez(skill, level, q, choice) {
  const k = `${skill}|${q.id}|${q.question}`;
  if (respondidas.has(k)) return;
  respondidas.add(k);
  recordAnswer({ skill, level: level || "A1", ok: choice === q.correctAnswer, src: "examen de práctica", error: { prompt: q.question, given: q.options?.[choice], correct: q.options?.[q.correctAnswer], explain: q.explanation, options: q.options, answer: q.correctAnswer, type: "choice" } });
}
// Enunciado y requisitos de la tarea escrita de práctica, para que la corrección sea tan exigente como en los oficiales
const tareaEscrita = (op) => [op?.title, op?.description].filter(Boolean).join(". ");
function contextoEscrita(op, nivel) {
  if (!op) return undefined;
  const m = String(op.wordCount || "").match(/(\d+)\D+(\d+)/);
  return {
    nivel,
    puntosGuia: Object.values(op.structure || {}).filter(Boolean),
    minPalabras: m ? Number(m[1]) : undefined,
    maxPalabras: m ? Number(m[2]) : undefined,
  };
}
// Tarea oral de práctica: los puntos a tratar son sus preguntas guía
const tareaOral = (t) => [t?.title, t?.description].filter(Boolean).join(". ");
const contextoOral = (t, nivel) => (t ? { nivel, puntosGuia: (t.guideQuestions || []).slice(0, 5) } : undefined);
// Cada vez que se abre un examen de práctica las opciones cambian de orden (se recoloca la respuesta correcta)
function barajarOpciones(exam) {
  if (!exam) return exam;
  const out = { ...exam };
  for (const k of Object.keys(out)) {
    const sec = out[k];
    if (!sec || !Array.isArray(sec.questions)) continue;
    out[k] = {
      ...sec,
      questions: sec.questions.map((q) => {
        if (!Array.isArray(q.options) || typeof q.correctAnswer !== "number" || !q.options[q.correctAnswer]) return q;
        const order = H(q.options.map((_, i) => i));
        return { ...q, options: order.map((i) => q.options[i]), correctAnswer: order.indexOf(q.correctAnswer) };
      }),
    };
  }
  return out;
}
function H(i) {
  const c = [...i];
  for (let s = c.length - 1; s > 0; s--) {
    const w = Math.floor(Math.random() * (s + 1));
    [c[s], c[w]] = [c[w], c[s]];
  }
  return c;
}
const Vs = new Set([
  "el",
  "la",
  "los",
  "las",
  "un",
  "una",
  "unos",
  "unas",
  "de",
  "del",
  "y",
  "o",
  "que",
  "en",
  "a",
  "con",
  "por",
  "para",
  "es",
  "son",
  "está",
  "están",
  "muy",
  "no",
  "se",
  "me",
  "te",
  "lo",
  "le",
  "su",
  "mi",
  "tu",
  "al",
  "como",
  "pero",
  "sin",
  "hay",
  "tengo",
  "tiene",
  "tienen",
  "hace",
  "hago",
  "hoy",
  "años",
  "año",
]);
function dt(i) {
  return i.replace(/[.,;:!?¿¡()"«»]/g, "");
}
function Os(i) {
  return i
    .split(/\s+/)
    .map((s, index) => ({
      word: dt(s),
      index,
    }))
    .filter((s) => s.word.length >= 4 && s.word.length <= 14 && !Vs.has(s.word.toLowerCase()));
}
function Gs(i) {
  const c = i.vocabulary ?? [];
  const s = {};
  if (c.length >= 4) {
    const h = H(c).slice(0, 4);
    s.matching = h.map((g, j) => ({
      id: j + 1,
      left: g.word,
      leftCn: "",
      right: g.chinese,
      rightCn: "",
    }));
  }
  const w = c.filter((h) => h.example && h.example.includes(h.word));
  if (w.length >= 3) {
    const h = H(w).slice(0, 3);
    s.fillBlanks = h.map((g, j) => {
      const k = g.example.indexOf(g.word);
      const before = k >= 0 ? g.example.slice(0, k) : g.example;
      const after = k >= 0 ? g.example.slice(k + g.word.length) : "";
      const A = H(c.filter((I) => I.word !== g.word))
        .slice(0, 2)
        .map((I) => I.word);
      const L = H([g.word, ...A]);
      const answer = L.indexOf(g.word);
      return {
        id: j + 1,
        before,
        after,
        options: L,
        answer,
        explanation: `${g.word} (${g.chinese})`,
      };
    });
  }
  const m = w.filter((h) => h.example.split(/\s+/).length <= 9);
  if (m.length >= 2) {
    const h = H(m).slice(0, 2);
    s.order = h.map((g, j) => ({
      id: j + 1,
      words: H(
        g.example
          .split(/\s+/)
          .map((k) => dt(k))
          .filter(Boolean),
      ),
      answer: g.example,
      answerCn: g.chinese,
    }));
  }
  const b = w.filter((h) => h.example.split(/\s+/).length <= 12);
  if (b.length >= 2) {
    const h = H(b).slice(0, 2);
    s.dictation = h.map((g, j) => ({
      id: j + 1,
      text: g.example,
      textCn: g.chinese,
    }));
  }
  const C = (i.reading?.text ?? "")
    .split(new RegExp("(?<=[.!?])\\s+"))
    .map((h) => h.trim())
    .filter((h) => h && h.split(/\s+/).length >= 6);
  if (C.length >= 2 && c.length >= 2) {
    const h = C.slice(0, 2);
    const g = [];
    const answers = [];
    const k = [];
    let z = 1;
    for (const E of h) {
      const A = Os(E);
      if (A.length === 0) {
        continue;
      }
      const L = A[Math.floor(A.length / 2)];
      const B = L.word;
      answers.push(B);
      const I = H(c.map((G) => G.word).filter((G) => dt(G) !== B)).slice(0, 2);
      k.push(H([B, ...I]));
      const M = E.split(/\s+/);
      M[L.index] = `[${z}]`;
      g.push(M.join(" "));
      z += 1;
    }
    if (g.length === 2 && answers.length === 2) {
      s.cloze = [
        {
          id: 1,
          text: g.join(" "),
          textCn: "",
          answers,
          options: k,
        },
      ];
    }
  }
  return s;
}
const Ne = [
  "vocabulario",
  "lectura",
  "audicion",
  "ejercicios",
  "gramatica",
  "descripcion-fotografia",
  "escritura",
  "monologo",
  "interaccion",
];
function de() {
  if (typeof window === "undefined") {
    return null;
  }
  const window_speechSynthesis = window.speechSynthesis;
  if (
    window_speechSynthesis &&
    typeof window_speechSynthesis.cancel === "function" &&
    typeof window_speechSynthesis.speak === "function"
  ) {
    return window_speechSynthesis;
  }
  return null;
}
// Audio de la comprensión auditiva con voces de España (MP3, reproductor único apto para iPhone/WeChat);
// ie() lo para igual que la voz del navegador
let turnoAudioPractica = 0;
function ie() {
  de()?.cancel();
  turnoAudioPractica += 1;
  pararAudioExamen();
}
// Frases con su MP3 si el examen tiene todas sus voces generadas; si no, null (se usa la voz del navegador)
async function planVozEspana(transcripcion, nivel, id) {
  const { claves, repartos } = await cargarVocesDele();
  const reparto = repartos[clavePractica(nivel, id)];
  if (!reparto) return null;
  const turnos = turnosPractica(transcripcion, reparto);
  return turnos.length && turnos.every((turno) => !turno.clave || claves.has(turno.clave)) ? turnos : null;
}
// Reproduce las frases en orden; avisa del avance de cada una. Devuelve false si se interrumpe.
async function reproducirPlan(turnos, velocidad, alAvanzar) {
  const turno = turnoAudioPractica;
  const sesion = empezarAudioExamen();
  for (let indice = 0; indice < turnos.length; indice++) {
    if (turno !== turnoAudioPractica) return false;
    alAvanzar(indice, 0);
    if (!turnos[indice].clave) continue;
    await reproducirMp3(turnos[indice].clave, velocidad * 0.9, {
      alAvanzar: (avance) => turno === turnoAudioPractica && alAvanzar(indice, avance),
    });
    if (turno === turnoAudioPractica && indice < turnos.length - 1) await esperarAudioExamen(250);
  }
  terminarAudioExamen(sesion);
  return turno === turnoAudioPractica;
}
const It = {
  vocabulario: {
    label: "Vocabulario · 词汇",
    icon: BookOpenIcon,
    color: "#c8102e",
    glow: "rgba(200,16,46,0.35)",
    gradient: "from-orange-500 to-red-500",
  },
  lectura: {
    label: "Lectura · 阅读",
    icon: FileTextIcon,
    color: "#c8102e",
    glow: "rgba(200,16,46,0.35)",
    gradient: "from-blue-500 to-indigo-500",
  },
  audicion: {
    label: "Audición · 听力",
    icon: HeadphonesIcon,
    color: "#c8102e",
    glow: "rgba(200,16,46,0.35)",
    gradient: "from-emerald-500 to-teal-500",
  },
  ejercicios: {
    label: "Ejercicios · 练习",
    icon: ZapIcon,
    color: "#c8102e",
    glow: "rgba(200,16,46,0.35)",
    gradient: "from-amber-500 to-yellow-500",
  },
  gramatica: {
    label: "Gramática · 语法",
    icon: LightbulbIcon,
    color: "#c8102e",
    glow: "rgba(200,16,46,0.35)",
    gradient: "from-cyan-500 to-sky-500",
  },
  "descripcion-fotografia": {
    label: "Fotografía · 照片",
    icon: CameraIcon,
    color: "#c8102e",
    glow: "rgba(200,16,46,0.35)",
    gradient: "from-orange-400 to-amber-500",
  },
  escritura: {
    label: "Escritura · 写作",
    icon: PenToolIcon,
    color: "#c8102e",
    glow: "rgba(200,16,46,0.35)",
    gradient: "from-violet-500 to-purple-500",
  },
  monologo: {
    label: "Monólogo · 独白",
    icon: MicIcon,
    color: "#c8102e",
    glow: "rgba(200,16,46,0.35)",
    gradient: "from-pink-500 to-rose-500",
  },
  interaccion: {
    label: "Interacción · 互动",
    icon: MessageCircleIcon,
    color: "#c8102e",
    glow: "rgba(200,16,46,0.35)",
    gradient: "from-cyan-500 to-blue-500",
  },
};
function nt(i) {
  return i.replace(/^[a-dA-D][)\.\]]\s*/, "");
}
function WComponent({ children, className = "", delay = 0 }) {
  const wRef = React.useRef(null);
  const [m, setM] = React.useState(false);
  React.useEffect(() => {
    const wRef_current = wRef.current;
    if (!wRef_current) {
      return;
    }
    const h = new IntersectionObserver(
      (j) => {
        j.forEach((k) => {
          if (k.isIntersecting) {
            setM(true);
          }
        });
      },
      {
        threshold: 0.08,
      },
    );
    h.observe(wRef_current);
    const g = requestAnimationFrame(() => setM((j) => j));
    // Red de seguridad: si el observador no avisa (pestaña ya visible), mostrar igualmente
    const safety = setTimeout(() => setM(true), 700);
    return () => {
      h.disconnect();
      cancelAnimationFrame(g);
      clearTimeout(safety);
    };
  }, []);
  return (
    <div
      ref={wRef}
      className={className}
      style={{
        opacity: m ? 1 : 0,
        transform: m
          ? "perspective(1200px) translateY(0) rotateX(0deg)"
          : "perspective(1200px) translateY(36px) rotateX(6deg)",
        transition: `opacity 0.7s cubic-bezier(.16,1,.3,1) ${delay}s, transform 0.7s cubic-bezier(.16,1,.3,1) ${delay}s`,
        transformStyle: "preserve-3d",
        willChange: "transform, opacity",
      }}
    >
      {children}
    </div>
  );
}
function OComponent({ children, className = "", glowColor, color, tilt = true }) {
  const background = glowColor || "#8a5a1a";
  const C = color || background;
  const hRef = React.useRef(null);
  const [g, setG] = React.useState({
    rx: 0,
    ry: 0,
  });
  const [k, setK] = React.useState({
    x: 50,
    y: 50,
  });
  const [E, setE] = React.useState(false);
  const L = (I) => {
    if (!tilt || !hRef.current) {
      return;
    }
    const M = hRef.current.getBoundingClientRect();
    const G = I.clientX - M.left;
    const Y = I.clientY - M.top;
    setG({
      rx: ((Y - M.height / 2) / M.height) * -4,
      ry: ((G - M.width / 2) / M.width) * 4,
    });
    setK({
      x: (G / M.width) * 100,
      y: (Y / M.height) * 100,
    });
  };
  const B = () => {
    setG({
      rx: 0,
      ry: 0,
    });
    setE(false);
  };
  return (
    <div
      ref={hRef}
      className={`relative ${className}`}
      style={{
        perspective: "1400px",
      }}
      onMouseMove={L}
      onMouseEnter={() => setE(true)}
      onMouseLeave={B}
    >
      <div
        className="relative"
        style={{
          transform: `rotateX(${g.rx}deg) rotateY(${g.ry}deg)`,
          transformStyle: "preserve-3d",
          transition: "transform 0.25s ease-out",
        }}
      >
        <div
          className="absolute -inset-[1.5px] rounded-3xl opacity-80"
          style={{
            background: `linear-gradient(135deg, ${background}80, ${C}40, ${background}80)`,
            backgroundSize: "200% 200%",
            animation: "gradientRotate 4s ease infinite",
            filter: "blur(0.5px)",
          }}
        />
        <div
          className="absolute -inset-[2px] rounded-3xl overflow-hidden pointer-events-none opacity-0 transition-opacity duration-500"
          style={{
            opacity: E ? 0.9 : 0,
          }}
        >
          <div
            className="absolute inset-0 rounded-3xl"
            style={{
              background: `conic-gradient(from 0deg, ${background}, ${C}, transparent, ${background})`,
              animation: "spinBorder 2.5s linear infinite",
            }}
          />
        </div>
        <div
          className="relative rounded-3xl overflow-hidden h-full"
          style={{
            background:
              "linear-gradient(135deg, rgba(107,74,43,0.95) 0%, rgba(107,74,43,0.98) 50%, rgba(10,15,40,0.99) 100%)",
            border: `2px solid ${background}50`,
            boxShadow: E
              ? `0 0 35px ${background}30, 0 20px 50px rgba(0,0,0,0.4), inset 0 0 30px ${background}06`
              : `0 0 20px ${background}15, inset 0 0 30px ${background}04`,
            transition: "box-shadow 0.3s ease-out",
          }}
        >
          {tilt && (
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-300"
              style={{
                opacity: E ? 1 : 0,
                background: `radial-gradient(280px circle at ${k.x}% ${k.y}%, ${background}10, transparent 70%)`,
              }}
            />
          )}
          <div
            className="absolute top-0 left-0 right-0 h-[3px]"
            style={{
              background: `linear-gradient(90deg, transparent, ${background}, transparent)`,
              opacity: 0.8,
            }}
          />
          <div
            className="absolute top-2 left-2 w-1 h-1 rounded-full pointer-events-none"
            style={{
              background,
              boxShadow: `0 0 6px ${background}`,
              animation: "sparkleTwinkle 2.6s ease-in-out infinite",
            }}
          />
          <div
            className="absolute bottom-2 right-2 w-1 h-1 rounded-full pointer-events-none"
            style={{
              background,
              boxShadow: `0 0 6px ${background}`,
              animation: "sparkleTwinkle 2.6s ease-in-out infinite 1.1s",
            }}
          />
          <div
            style={{
              transform: "translateZ(20px)",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
function XsComponent({ text, className = "", speed = 25 }) {
  const [w, setW] = React.useState("");
  const b = text.split(" ");
  React.useEffect(() => {
    let C = 0;
    setW(b[0] || "");
    const h = setInterval(() => {
      C++;
      if (C < b.length) {
        setW((g) => `${g} ${b[C]}`);
      } else {
        clearInterval(h);
      }
    }, speed);
    return () => clearInterval(h);
  }, [text, speed]);
  return (
    <span className={className}>
      {w}
      <span className="animate-pulse">|</span>
    </span>
  );
}
function Ue1Component({ children, className = "", style }) {
  const wRef = React.useRef(null);
  const [transform, setTransform] = React.useState(
    "perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)",
  );
  const [C, setC] = React.useState({
    x: 50,
    y: 50,
    o: 0,
  });
  const g = (k) => {
    if (!wRef.current) {
      return;
    }
    const z = wRef.current.getBoundingClientRect();
    const E = k.clientX - z.left;
    const A = k.clientY - z.top;
    const L = z.width / 2;
    const B = z.height / 2;
    const I = ((A - B) / B) * -8;
    const M = ((E - L) / L) * 8;
    setTransform(`perspective(1200px) rotateX(${I}deg) rotateY(${M}deg) scale(1.02) translateZ(10px)`);
    setC({
      x: (E / z.width) * 100,
      y: (A / z.height) * 100,
      o: 1,
    });
  };
  const j = () => {
    setTransform("perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)");
    setC((k) => ({
      ...k,
      o: 0,
    }));
  };
  return (
    <div
      ref={wRef}
      className={`relative ${className}`}
      style={{
        ...style,
        transform,
        transition: "transform 0.2s ease-out",
        transformStyle: "preserve-3d",
      }}
      onMouseMove={g}
      onMouseLeave={j}
    >
      <div
        className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-200"
        style={{
          opacity: C.o * 0.5,
          background: `radial-gradient(220px circle at ${C.x}% ${C.y}%, rgba(255,255,255,0.15), transparent 70%)`,
          zIndex: 5,
        }}
      />
      {children}
    </div>
  );
}
function FtComponent({ show }) {
  if (!show) {
    return null;
  }
  const c = Array.from(
    {
      length: 30,
    },
    (s, id) => ({
      id,
      x: Math.random() * 300 - 150,
      y: Math.random() * -250 - 50,
      rot: Math.random() * 720,
      color: ["#8f0c21", "#6b4a2b", "#8a5a1a", "#2e6b3f", "#a8741e", "#8f0c21"][id % 6],
      size: 5 + Math.random() * 10,
      delay: Math.random() * 0.25,
      shape: id % 3 === 0 ? "50%" : id % 3 === 1 ? "2px" : "0px",
    }),
  );
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
      {c.map((s) => (
        <div
          key={s.id}
          className="absolute left-1/2 top-1/2"
          style={{
            width: s.size,
            height: s.size,
            background: s.color,
            borderRadius: s.shape,
            animation: `confettiFly 0.9s ease-out ${s.delay}s forwards`,
            transform: `translate(-50%, -50%) rotate(${s.rot}deg)`,
            boxShadow: `0 0 10px ${s.color}`,
          }}
        />
      ))}
    </div>
  );
}
function WaComponent() {
  const { level, examId } = useParams();
  const { t: t_1 } = useLanguage();
  const { correctText, isCorrecting, remainingTokens } = u();
  const C = remainingTokens === 0;
  const [h, setH] = React.useState(false);
  const [j, setJ] = React.useState("vocabulario");
  const [z, setZ] = React.useState({});
  const [A, setA] = React.useState({});
  const [B, setB] = React.useState(false);
  const [M, setM] = React.useState(new Set());
  const [Y, setY] = React.useState({});
  const [$, set$] = React.useState(false);
  const [_, set_] = React.useState(false);
  const [r, setR] = React.useState(1);
  // true si la audición de este examen tiene sus voces de España generadas (MP3)
  const [vozEspana, setVozEspana] = React.useState(false);
  const audioExamen = useAudioExamen();
  const [f, setF] = React.useState(0);
  const [T, setT] = React.useState([]);
  const [X, setX] = React.useState(false);
  const [$e, set$e] = React.useState(false);
  const [Gt, setGt] = React.useState(-1);
  const [Xt, setXt] = React.useState(false);
  const [xt, setXt_1] = React.useState("");
  const [_t, set_t] = React.useState(false);
  const [Ae, setAe] = React.useState("cards");
  const [gt, setGt_1] = React.useState(-1);
  const [Ht, setHt] = React.useState(0);
  const jeRef = React.useRef(undefined);
  const weRef = React.useRef(undefined);
  const yeRef = React.useRef(null);
  const MeRef = React.useRef("");
  const [Te, setTe] = React.useState("A");
  const [Re, setRe] = React.useState("");
  const [Ke, setKe] = React.useState(null);
  const [ut, setUt] = React.useState("escribir");
  const [Le, setLe] = React.useState("");
  const [Je, setJe] = React.useState("");
  const [Kt, setKt] = React.useState(false);
  const [qe, setQe] = React.useState(null);
  const [jt, setJt] = React.useState("escribir");
  const [Fe, setFe] = React.useState("");
  const [et, setEt] = React.useState("");
  const [es, setEs] = React.useState(false);
  const [tt, setTt] = React.useState(null);
  const [ts, setTs] = React.useState(false);
  const [Be, setBe] = React.useState([]);
  const [at, setAt] = React.useState(() => Math.floor(Math.random() * 10000));
  const [vt, setVt] = React.useState(false);
  const [_s, set_s] = React.useState({
    1: "",
    2: "",
    3: "",
  });
  const [Nt, setNt] = React.useState(null);
  const [Ye, setYe] = React.useState("");
  const De = (level || "A2").toUpperCase();
  const [n, setN] = React.useState(null);
  const [ns, setNs] = React.useState(true);
  const [is, setIs] = React.useState(false);
  const exercises = React.useMemo(() => {
    if (n) {
      if (n.exercises) {
        return n.exercises;
      }
      return Gs(n);
    }
    return {};
  }, [n]);
  React.useEffect(() => {
    let t = false;
    setNs(true);
    setIs(false);
    a(De, Number(examId))
      .then((a) => {
        if (!t) {
          setN(barajarOpciones(a));
        }
      })
      .catch((a) => {
        console.error("Failed to load exam:", a);
        if (!t) {
          setN(null);
          setIs(true);
        }
      })
      .finally(() => {
        if (!t) {
          setNs(false);
        }
      });
    return () => {
      t = true;
    };
  }, [De, examId]);
  React.useEffect(
    () => () => {
      ie();
      if (jeRef.current) {
        clearInterval(jeRef.current);
      }
      if (weRef.current) {
        clearInterval(weRef.current);
      }
      yeRef.current = null;
    },
    [],
  );
  React.useEffect(() => {
    const t = de();
    if (!t) {
      setT([]);
      return;
    }
    const a = () => {
      const x = t
        .getVoices()
        .filter((l) => l.lang.toLowerCase().startsWith("es"))
        .filter((l, d, p) => p.findIndex((u) => u.voiceURI === l.voiceURI) === d);
      if (x.length > 0) {
        setT(x);
      }
    };
    a();
    t.onvoiceschanged = a;
    return () => {
      t.onvoiceschanged = null;
    };
  }, []);
  const activeCfg = It[j];
  const rt = (t) => {
    if (T.length !== 0) {
      return T[Math.min(Math.max(t, 0), T.length - 1)];
    }
  };
  React.useEffect(() => {
    let vivo = true;
    setVozEspana(false);
    if (n?.listening?.transcription) {
      planVozEspana(n.listening.transcription, level, n.id).then((plan) => vivo && setVozEspana(Boolean(plan)));
    }
    return () => {
      vivo = false;
    };
  }, [n, level]);
  const ds = async () => {
    if (!n?.listening?.transcription) {
      return;
    }
    // Con las voces de España el botón pausa y reanuda (desde el toque, como exige iOS)
    if (_ && audioExamen.sonando) {
      if (audioExamen.pausado) reanudarAudioExamen();
      else pausarAudioExamen();
      return;
    }
    if (_) {
      ie();
      set_(false);
      if (jeRef.current) {
        clearInterval(jeRef.current);
      }
      if (weRef.current) {
        clearInterval(weRef.current);
      }
      yeRef.current = null;
      setGt_1(-1);
      return;
    }
    const transcription = n.listening.transcription;
    desbloquearAudioExamen(); // en el toque, antes de cualquier await
    const plan = await planVozEspana(transcription, level, n.id);
    if (plan) {
      ie();
      const palabrasPorFrase = plan.map((turno) => turno.frase.split(/\s+/).filter(Boolean).length);
      const totalPalabras = palabrasPorFrase.reduce((suma, total) => suma + total, 0) || 1;
      set_(true);
      setHt(0);
      setGt_1(0);
      const completo = await reproducirPlan(plan, r, (indice, avance) => {
        const antes = palabrasPorFrase.slice(0, indice).reduce((suma, total) => suma + total, 0);
        const actual = antes + Math.floor(avance * palabrasPorFrase[indice]);
        setGt_1(Math.min(totalPalabras - 1, actual));
        setHt(Math.min(100, ((antes + avance * palabrasPorFrase[indice]) / totalPalabras) * 100));
      });
      if (completo) {
        set_(false);
        setGt_1(-1);
        setHt(100);
      }
      return;
    }
    const t = de();
    if (!t || typeof window.SpeechSynthesisUtterance !== "function") {
      alert(t_1("Tu navegador no permite reproducir este audio.", "你的浏览器无法播放此音频。"));
      return;
    }
    const x = transcription.split(/\s+/).filter(Boolean);
    const d = (transcription.length * 68) / r;
    const p = d / x.length;
    set_(true);
    setHt(0);
    setGt_1(0);
    const u = Date.now();
    let N = 0;
    const P = setInterval(() => {
      N++;
      if (N < x.length) {
        setGt_1(N);
      }
    }, p);
    jeRef.current = P;
    const S = setInterval(() => {
      const me = Math.min(((Date.now() - u) / d) * 100, 100);
      setHt(me);
      if (me >= 100) {
        clearInterval(S);
      }
    }, 80);
    weRef.current = S;
    const R = new window.SpeechSynthesisUtterance(transcription);
    yeRef.current = R;
    R.lang = "es-ES";
    R.rate = r;
    const V = rt(f);
    if (V) {
      R.voice = V;
    }
    R.onend = () => {
      set_(false);
      setGt_1(-1);
      clearInterval(P);
      clearInterval(S);
      setHt(100);
      yeRef.current = null;
    };
    R.onerror = () => {
      set_(false);
      setGt_1(-1);
      clearInterval(P);
      clearInterval(S);
      setHt(0);
      yeRef.current = null;
    };
    t.cancel();
    t.resume?.();
    window.setTimeout(() => de()?.speak(R), 40);
  };
  const xs = async () => {
    desbloquearAudioExamen(); // en el toque, antes de cualquier await
    const plan = n?.listening?.transcription ? await planVozEspana(n.listening.transcription, level, n.id) : null;
    if (plan) {
      ie();
      setHt(0);
      setX(true);
      setXt(false);
      set$e(true);
      set_(true);
      setGt(0);
      const completo = await reproducirPlan(plan, r, (indice) => setGt(indice));
      if (completo) {
        set_(false);
        setGt(-1);
      }
      return;
    }
    const t = de();
    if (!t || !n?.listening?.transcription) {
      return;
    }
    ie();
    set_(false);
    setHt(0);
    const a = n.listening.transcription.split(new RegExp("(?<=[.!?])\\s+")).filter((d) => d.trim());
    if (a.length === 0) {
      return;
    }
    setX(true);
    setXt(false);
    set$e(true);
    set_(true);
    let x = 0;
    setGt(0);
    const l = () => {
      if (x >= a.length) {
        set_(false);
        setGt(-1);
        return;
      }
      setGt(x);
      const d = new window.SpeechSynthesisUtterance(a[x]);
      d.lang = "es-ES";
      d.rate = r;
      const p = rt(f);
      if (p) {
        d.voice = p;
      }
      d.onend = () => {
        x += 1;
        l();
      };
      d.onerror = () => {
        x += 1;
        l();
      };
      t.speak(d);
    };
    l();
  };
  const bs = () => {
    ie();
    set_(false);
    setGt(-1);
    set$e(false);
    setXt_1("");
    set_t(false);
    setXt(true);
  };
  const pe = async (t, a, x, l, ctx) => {
    if (!t.trim()) {
      return;
    }
    x(null);
    const d = await correctText(t, a, n?.level, l, ctx);
    if (d.limitReached) {
      setH(true);
      return;
    }
    x(d.data ?? null);
  };
  const q = (t) => {
    const a = de();
    if (!a || typeof window.SpeechSynthesisUtterance !== "function") {
      alert(t_1("Tu dispositivo no permite reproducir este audio.", "你的设备无法播放此音频。"));
      return;
    }
    a.cancel();
    const x = new window.SpeechSynthesisUtterance(t);
    x.lang = "es-ES";
    x.rate = r;
    const l = rt(f);
    if (l) {
      x.voice = l;
    }
    a.resume?.();
    window.setTimeout(() => de()?.speak(x), 40);
  };
  const zt = (t, a, x) => {
    const l = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!l) {
      alert(t_1("Tu navegador no soporta reconocimiento de voz", "你的浏览器不支持语音识别"));
      return;
    }
    t(true);
    a("");
    x(null);
    MeRef.current = "";
    const d = new l();
    d.lang = "es-ES";
    d.continuous = true;
    d.interimResults = true;
    d.maxAlternatives = 1;
    let p = -1;
    d.onresult = (u) => {
      let MeRef_current = MeRef.current;
      let P = "";
      for (let S = u.resultIndex; S < u.results.length; S++) {
        if (u.results[S].isFinal) {
          if (S > p) {
            MeRef_current += u.results[S][0].transcript;
            p = S;
          }
        } else {
          P += u.results[S][0].transcript;
        }
      }
      MeRef.current = MeRef_current;
      a(MeRef_current + P);
    };
    d.onerror = () => t(false);
    d.onend = () => {
      t(false);
      a(MeRef.current);
    };
    d.start();
    window._rec = d;
  };
  const Et = (t) => {
    t(false);
    if (window._rec) {
      window._rec.stop();
    }
  };
  const Ve = Ne.indexOf(j);
  const onNext = () => {
    if (Ve < Ne.length - 1) {
      setJ(Ne[Ve + 1]);
    }
  };
  const onPrev = () => {
    if (Ve > 0) {
      setJ(Ne[Ve - 1]);
    }
  };
  const ps = () => {
    const t = [];
    const a = n?.reading?.questions?.filter((p) => z[p.id] === p.correctAnswer).length || 0;
    const x = n?.reading?.questions?.length || 1;
    t.push({
      name: "Lectura / 阅读",
      score: Math.round((a / x) * 100),
      icon: FileTextIcon,
      color: "xd-tinta",
    });
    const l = n?.listening?.questions?.filter((p) => Y[p.id] === p.correctAnswer).length || 0;
    const d = n?.listening?.questions?.length || 1;
    t.push({
      name: "Audicion / 听力",
      score: Math.round((l / d) * 100),
      icon: HeadphonesIcon,
      color: "xd-ok",
    });
    t.push({
      name: "Escritura / 写作",
      score: Ke?.puntuacion || 0,
      icon: PenToolIcon,
      color: "xd-laca",
    });
    t.push({
      name: "Monologo / 独白",
      score: qe?.puntuacion || 0,
      icon: MicIcon,
      color: "xd-laca",
    });
    t.push({
      name: "Interaccion / 互动",
      score: tt?.puntuacion || 0,
      icon: MessageCircleIcon,
      color: "xd-tinta",
    });
    setBe(t);
    setTs(true);
  };
  const U = Be.length > 0 ? Math.round(Be.reduce((acc, item) => acc + item.score, 0) / Be.length) : 0;
  const ge = (t) => {
    if (t >= 90) {
      return {
        label: "Sobresaliente",
        labelCn: "优秀",
        color: "xd-oro",
        bg: "from-yellow-500/20 to-amber-500/10",
        border: "border-yellow-500/20",
      };
    }
    if (t >= 75) {
      return {
        label: "Notable",
        labelCn: "良好",
        color: "xd-ok",
        bg: "from-emerald-500/20 to-green-500/10",
        border: "border-emerald-500/20",
      };
    }
    if (t >= 60) {
      return {
        label: "Aprobado",
        labelCn: "及格",
        color: "xd-tinta",
        bg: "from-blue-500/20 to-cyan-500/10",
        border: "border-blue-500/20",
      };
    }
    if (t >= 40) {
      return {
        label: "En progreso",
        labelCn: "进行中",
        color: "xd-oro",
        bg: "from-orange-500/20 to-amber-500/10",
        border: "border-orange-500/20",
      };
    }
    return {
      label: "Necesita practica",
      labelCn: "需练习",
      color: "xd-mal",
      bg: "from-red-500/20 to-pink-500/10",
      border: "border-red-500/20",
    };
  };
  if (ns) {
    return (
      <StarfieldBackground>
        <div className="ofx-estado gm-no-adapt" role="status" aria-live="polite">
          <div className="ofx-estado-card">
            <span className="ofx-spinner" aria-hidden="true" />
            <p className="ofx-estado-es">Preparando tu examen…</p>
            <p className="ofx-estado-zh" lang="zh-CN">正在准备考试…</p>
          </div>
        </div>
      </StarfieldBackground>
    );
  }
  if (!n || is) {
    return (
      <StarfieldBackground>
        <div className="ofx-estado gm-no-adapt">
          <div className="ofx-estado-card" role="alert">
            <span className="ofx-sello" aria-hidden="true" translate="no">无</span>
            <h1 className="ofx-estado-titulo">
              Examen no encontrado
              <span className="ofx-estado-zh" lang="zh-CN">未找到该考试</span>
            </h1>
            <div className="ofx-estado-acciones">
              <Link to={`/examenes-nivel/${De}`} className="ofx-btn ofx-btn-laca">
                <ArrowLeftIcon size={16} aria-hidden="true" /> Volver a los exámenes · 返回考试列表
              </Link>
            </div>
          </div>
        </div>
      </StarfieldBackground>
    );
  }
  return (
    n.reading?.questions?.filter((t) => z[t.id] === t.correctAnswer).length,
    (
      <StarfieldBackground>
        <div
          className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none opacity-20 transition-all duration-700"
          style={{
            background: `radial-gradient(ellipse at center, ${activeCfg.glow}, transparent 70%)`,
            filter: "blur(60px)",
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
        @keyframes gradientRotate { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        @keyframes iconBounce { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
        @keyframes neonPulse { 0%, 100% { box-shadow: 0 0 20px currentColor; } 50% { box-shadow: 0 0 40px currentColor, 0 0 80px currentColor; } }
        @keyframes borderGlow { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        @keyframes pulseGlow { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
        @keyframes shake { 0% { transform: translateX(0); } 25% { transform: translateX(-5px); } 50% { transform: translateX(5px); } 75% { transform: translateX(-5px); } 100% { transform: translateX(0); } }
        @keyframes flashGreen { 0% { background: rgba(46,107,63,0); } 50% { background: rgba(46,107,63,0.2); } 100% { background: rgba(46,107,63,0); } }
        @keyframes barBounce { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.5); } }
        @keyframes confettiFly { 0% { transform: translate(-50%, -50%) rotate(0deg) scale(1); opacity: 1; } 100% { transform: translate(calc(-50% + var(--tx, 0px)), calc(-50% + var(--ty, -200px))) rotate(var(--tr, 360deg)) scale(0); opacity: 0; } }
        @keyframes scrollGlow { 0%, 100% { box-shadow: 0 0 30px rgba(107,74,43,0.3), inset 0 0 60px rgba(107,74,43,0.08); } 50% { box-shadow: 0 0 60px rgba(107,74,43,0.5), inset 0 0 80px rgba(107,74,43,0.15); } }
        @keyframes floatParticle { 0%, 100% { transform: translateY(0) scale(1); opacity: 0.6; } 50% { transform: translateY(-20px) scale(1.2); opacity: 1; } }
        @keyframes spinBorder { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes sparkleTwinkle { 0%, 100% { opacity: 0.2; transform: scale(1); } 50% { opacity: 1; transform: scale(1.8); } }
        @keyframes medalFlipIn { from { transform: rotateY(180deg) scale(0.7); opacity: 0; } to { transform: rotateY(0deg) scale(1); opacity: 1; } }
        @keyframes dockFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes trophySpinIn { 0% { transform: rotateY(-540deg) scale(0.3); opacity: 0; } 60% { opacity: 1; } 100% { transform: rotateY(0deg) scale(1); opacity: 1; } }
        @keyframes modalRiseIn { from { opacity: 0; transform: perspective(1400px) translateY(60px) rotateX(14deg) scale(0.94); } to { opacity: 1; transform: perspective(1400px) translateY(0) rotateX(0deg) scale(1); } }
        @keyframes ringOrbit { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes voiceAvatarFloat { 0%, 100% { transform: translateY(0) rotateY(-8deg); } 50% { transform: translateY(-7px) rotateY(8deg); } }
        @keyframes voiceWave { 0%, 100% { transform: scaleY(.35); opacity: .45; } 50% { transform: scaleY(1); opacity: 1; } }
        @keyframes voiceHalo { to { transform: rotate(360deg); } }
        .voice-cockpit { width: 100%; border: 1px solid rgba(46,107,63,.16); background: linear-gradient(145deg,rgba(4,20,31,.78),rgba(8,12,34,.92)); box-shadow: inset 0 1px 0 rgba(255,255,255,.06),0 24px 70px rgba(0,0,0,.32),0 0 50px rgba(46,107,63,.07); border-radius: 28px; padding: 20px; overflow: hidden; position: relative; }
        .voice-character-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(132px,1fr)); gap: 12px; }
        .voice-character-card { min-height: 154px; border-radius: 22px; padding: 14px 10px; border: 1px solid rgba(255,255,255,.08); background: linear-gradient(155deg,rgba(255,255,255,.07),rgba(255,255,255,.018)); position: relative; overflow: hidden; transform: perspective(700px) rotateX(0) translateY(0); transition: transform .28s ease,border-color .28s ease,box-shadow .28s ease; }
        .voice-character-card:hover { transform: perspective(700px) rotateX(4deg) translateY(-5px); }
        .voice-character-card.is-active { border-color: var(--voice-color); box-shadow: 0 14px 34px color-mix(in srgb,var(--voice-color) 24%,transparent),inset 0 0 32px color-mix(in srgb,var(--voice-color) 11%,transparent); }
        .voice-avatar-3d { width: 66px; height: 66px; margin: 0 auto 10px; border-radius: 22px; display:flex; align-items:center; justify-content:center; font-size:36px; position:relative; isolation:isolate; animation: voiceAvatarFloat 4s ease-in-out infinite; filter: drop-shadow(0 12px 10px rgba(0,0,0,.3)); }
        .voice-avatar-3d::before { content:''; position:absolute; inset:-7px; border-radius:25px; border:1px dashed var(--voice-color); opacity:.45; animation:voiceHalo 9s linear infinite; }
        .voice-wave-mini { display:flex; height:14px; gap:3px; justify-content:center; align-items:center; }
        .voice-wave-mini span { width:3px; height:100%; border-radius:99px; background:var(--voice-color); animation:voiceWave .8s ease-in-out infinite; animation-play-state:paused; }
        .voice-character-card.is-active .voice-wave-mini span { animation-play-state:running; }
        .voice-speed-button { border:1px solid rgba(255,255,255,.08); background:rgba(255,255,255,.045); color:rgba(255,255,255,.5); border-radius:16px; min-width:58px; padding:10px 12px; font-weight:900; transition:.25s ease; }
        .voice-speed-button:hover { transform:translateY(-2px); color:white; }
        .voice-speed-button.is-active { color:#071a16; background:linear-gradient(135deg,#2e6b3f,#6b4a2b); border-color:transparent; box-shadow:0 10px 28px rgba(46,107,63,.28); }
        @media (max-width: 640px) { .voice-cockpit { padding:14px; border-radius:22px; } .voice-character-grid { display:flex; overflow-x:auto; scroll-snap-type:x mandatory; padding:3px 2px 10px; } .voice-character-card { min-width:138px; scroll-snap-align:center; } }
        .dele-medal-inner { transition: transform 0.7s cubic-bezier(0.2,0.9,0.3,1); transform-style: preserve-3d; }
        .group\\/medal:hover .dele-medal-inner { transform: rotateY(180deg); }
        .dele-medal-face { backface-visibility: hidden; }
        .dele-medal-back { transform: rotateY(180deg); }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
      `,
          }}
        />
        <div className="exam-experience relative max-w-5xl mx-auto px-4 py-8">
          <Link
            to={`/examenes-nivel/${De}`}
            className="inline-flex items-center gap-2 text-white/40 transition-all mb-6 text-sm group"
          >
            <ArrowLeftIcon size={16} className="group-hover:-translate-x-1 transition-transform" />
            {t_1("Volver", "返回")}
          </Link>
          <OComponent glowColor={activeCfg.glow} color={activeCfg.color} className="mb-8">
            <div className="p-8 relative">
              <div className="xd-sello gm-no-adapt hidden lg:flex" aria-hidden="true" translate="no">
                <span>考</span>
                <b>试</b>
              </div>
              <div
                className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-40"
                style={{
                  background: `radial-gradient(circle, ${activeCfg.glow}, transparent)`,
                }}
              />
              <div
                className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full blur-3xl opacity-20"
                style={{
                  background: `radial-gradient(circle, ${activeCfg.glow}, transparent)`,
                }}
              />
              <div className="flex items-center gap-5 relative">
                <div
                  className="relative w-20 h-20 shrink-0"
                  style={{
                    perspective: "700px",
                  }}
                >
                  <div
                    className="absolute -inset-3 rounded-full border pointer-events-none"
                    style={{
                      borderColor: `${activeCfg.color}30`,
                      animation: "ringOrbit 8s linear infinite",
                    }}
                  >
                    <span
                      className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                      style={{
                        background: activeCfg.color,
                        boxShadow: `0 0 8px ${activeCfg.glow}`,
                      }}
                    />
                  </div>
                  <div
                    key={j}
                    className="group/medal relative w-full h-full"
                    style={{
                      animation: "medalFlipIn 0.6s cubic-bezier(0.2,0.9,0.3,1)",
                    }}
                  >
                    <div className="dele-medal-inner relative w-full h-full">
                      <div
                        className="dele-medal-face absolute inset-0 rounded-2xl flex items-center justify-center"
                        style={{
                          background: `linear-gradient(135deg, ${activeCfg.color}, ${activeCfg.color}dd)`,
                          boxShadow: `0 0 40px ${activeCfg.glow}, 0 0 80px ${activeCfg.glow}40`,
                        }}
                      >
                        <activeCfg.icon size={36} className="text-white" />
                        <div
                          className="absolute -top-1 -left-1 w-2.5 h-2.5 rounded-full"
                          style={{
                            background: activeCfg.color,
                            boxShadow: `0 0 8px ${activeCfg.glow}`,
                          }}
                        />
                        <div
                          className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full"
                          style={{
                            background: activeCfg.color,
                            boxShadow: `0 0 6px ${activeCfg.glow}`,
                          }}
                        />
                      </div>
                      <div
                        className="dele-medal-face dele-medal-back absolute inset-0 rounded-2xl flex items-center justify-center"
                        style={{
                          background: `radial-gradient(circle at 30% 30%, ${activeCfg.color}, ${activeCfg.color}aa)`,
                          boxShadow: `0 0 40px ${activeCfg.glow}, inset 0 0 20px rgba(255,255,255,0.25)`,
                        }}
                      >
                        <span className="font-mono font-black text-white text-sm">{n.level}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <span
                    className="text-xs font-bold px-4 py-1.5 rounded-xl text-white inline-block mb-2"
                    style={{
                      background: `linear-gradient(135deg, ${activeCfg.color}, ${activeCfg.color}cc)`,
                      boxShadow: `0 0 15px ${activeCfg.glow}40`,
                    }}
                  >
                    {n.level}-{n.id}
                  </span>
                  <h1
                    className="xd-titulo text-3xl md:text-4xl font-black"
                    style={{
                      textShadow: `0 0 30px ${activeCfg.glow}40`,
                    }}
                  >
                    {n.theme}
                  </h1>
                  <div className="ip-boton-fila">
                    <BotonImprimir fuente={{ tipo: "practica", examen: n }} />
                  </div>
                </div>
              </div>
            </div>
          </OComponent>
          <div
            className="xm-dr-tabs gm-no-adapt flex flex-wrap gap-3 mb-8"
            role="tablist"
            style={{
              perspective: "1000px",
            }}
          >
            {Ne.map((t) => {
              const a = It[t];
              const x = j === t;
              return (
                <button
                  key={t}
                  role="tab"
                  aria-selected={x}
                  onClick={() => setJ(t)}
                  className={`xm-dr-tab ${x ? "on" : ""} relative flex items-center gap-2.5 px-5 py-3 rounded-2xl text-sm font-bold transition-all duration-300 overflow-hidden`}
                  style={
                    x
                      ? {
                          background: `linear-gradient(135deg, ${a.glow}25, ${a.color}12)`,
                          border: `2px solid ${a.color}`,
                          color: "#fff",
                          boxShadow: `0 0 35px ${a.glow}50, 0 0 70px ${a.glow}25, inset 0 0 30px ${a.glow}15`,
                          textShadow: `0 0 15px ${a.glow}80`,
                          transform: "translateZ(18px) translateY(-2px)",
                          animation: "dockFloat 2.4s ease-in-out infinite",
                        }
                      : {
                          background: "rgba(255,255,255,0.03)",
                          border: "2px solid rgba(255,255,255,0.08)",
                          color: "rgba(255,255,255,0.35)",
                          transform: "translateZ(0px)",
                        }
                  }
                >
                  {x && (
                    <>
                      <span
                        className="absolute inset-0 animate-pulse rounded-2xl opacity-20"
                        style={{
                          boxShadow: `0 0 40px ${a.color}`,
                        }}
                      />
                      <div
                        className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full"
                        style={{
                          background: a.color,
                          boxShadow: `0 0 8px ${a.glow}80`,
                        }}
                      />
                      <div
                        className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
                        style={{
                          background: a.color,
                          boxShadow: `0 0 8px ${a.glow}80`,
                        }}
                      />
                      <div
                        className="absolute bottom-1 left-1 w-1.5 h-1.5 rounded-full"
                        style={{
                          background: a.color,
                          boxShadow: `0 0 8px ${a.glow}80`,
                        }}
                      />
                      <div
                        className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full"
                        style={{
                          background: a.color,
                          boxShadow: `0 0 8px ${a.glow}80`,
                        }}
                      />
                    </>
                  )}
                  <a.icon
                    size={16}
                    style={
                      x
                        ? {
                            color: a.color,
                            filter: `drop-shadow(0 0 6px ${a.glow})`,
                          }
                        : {}
                    }
                  />
                  <span className="relative">{a.label}</span>
                </button>
              );
            })}
          </div>
          {j === "vocabulario" && n.vocabulary && (
            <WComponent key="vocabulario">
              <div className="flex items-center gap-4 mb-8">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{
                    background: "rgba(168,116,30,0.2)",
                    border: "2px solid rgba(168,116,30,0.4)",
                    boxShadow: "0 0 25px rgba(168,116,30,0.2)",
                  }}
                >
                  <BookOpenIcon size={26} className="xd-oro" />
                </div>
                <div>
                  <h2
                    className="text-white font-black text-2xl"
                    style={{
                      textShadow: "0 0 20px rgba(168,116,30,0.3)",
                    }}
                  >
                    {t_1("Vocabulario del examen", "考试词汇")}
                  </h2>
                  <p className="xd-oro text-sm font-bold">
                    {n.vocabulary.length} {t_1("palabras", "词")}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {n.vocabulary.map((t, a) => {
                  const x = [
                    "#a8741e",
                    "#8a5a1a",
                    "#2e6b3f",
                    "#2e6b3f",
                    "#6b4a2b",
                    "#6b4a2b",
                    "#8f0c21",
                    "#8f0c21",
                  ];
                  const l = x[a % x.length];
                  return (
                    <Ue1Component
                      key={a}
                      className="rounded-3xl overflow-hidden"
                      style={{
                        background: `linear-gradient(135deg, ${l}18, rgba(0,0,0,0.15))`,
                        border: `2px solid ${l}50`,
                        boxShadow: `0 0 25px ${l}30`,
                      }}
                    >
                      <div
                        className="absolute top-0 left-0 right-0 h-[3px] opacity-70"
                        style={{
                          background: `linear-gradient(90deg, transparent, ${l}, transparent)`,
                          boxShadow: `0 0 10px ${l}80`,
                        }}
                      />
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black"
                              style={{
                                background: `${l}25`,
                                border: `2px solid ${l}45`,
                                color: l,
                                boxShadow: `0 0 15px ${l}40`,
                              }}
                            >
                              {a + 1}
                            </span>
                            <span
                              className="text-white font-black text-xl md:text-2xl"
                              style={{
                                textShadow: `0 0 20px ${l}50`,
                              }}
                            >
                              {t.word}
                            </span>
                          </div>
                          <button
                            onClick={() => q(t.word)}
                            aria-label={`Escuchar · 听: ${t.word}`}
                            className="p-3 rounded-xl transition-all hover:scale-110 opacity-60 hover:opacity-100"
                            style={{
                              background: `${l}20`,
                              border: `1px solid ${l}40`,
                              boxShadow: `0 0 10px ${l}30`,
                            }}
                          >
                            <Volume2Icon
                              size={16}
                              style={{
                                color: l,
                                filter: `drop-shadow(0 0 4px ${l})`,
                              }}
                            />
                          </button>
                        </div>
                        <p
                          className="font-bold text-lg"
                          style={{
                            color: `${l}dd`,
                          }}
                        >
                          {t.chinese}
                        </p>
                        {t.example && (
                          <div
                            className="mt-3 rounded-xl p-3"
                            style={{
                              background: "rgba(0,0,0,0.25)",
                              border: `1px solid ${l}20`,
                            }}
                          >
                            <p
                              className="text-white/50 text-sm italic"
                              style={{
                                textShadow: `0 0 8px ${l}20`,
                              }}
                            >
                              “{t.example}”
                            </p>
                          </div>
                        )}
                      </div>
                    </Ue1Component>
                  );
                })}
              </div>
              <Re1Component onNext={onNext} onPrev={onPrev} activeCfg={activeCfg} />
            </WComponent>
          )}
          {j === "lectura" && n.reading && (
            <WComponent key="lectura" className="space-y-6">
              <div className="flex items-center gap-4 mb-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{
                    background: "rgba(107,74,43,0.2)",
                    border: "2px solid rgba(107,74,43,0.4)",
                    boxShadow: "0 0 30px rgba(107,74,43,0.2)",
                  }}
                >
                  <FileTextIcon size={32} className="xd-tinta" />
                </div>
                <div>
                  <h2
                    className="text-white font-black text-2xl md:text-3xl"
                    style={{
                      textShadow: "0 0 25px rgba(107,74,43,0.3)",
                    }}
                  >
                    {n.reading.title}
                  </h2>
                  <span className="xd-tinta text-sm font-bold">{n.reading.textType}</span>
                </div>
              </div>
              <OComponent glowColor="rgba(107,74,43,0.8)" color="#6b4a2b">
                <div className="p-6 md:p-8">
                  <div
                    className="xm-dr-frame relative rounded-2xl p-[2px] overflow-hidden"
                    style={{
                      animation: "gradientRotate 3s linear infinite",
                      background: "linear-gradient(90deg, #6b4a2b, #6b4a2b, #6b4a2b, #6b4a2b)",
                      backgroundSize: "300% 300%",
                    }}
                  >
                    <div
                      className="dele-reading-scroll rounded-2xl p-8 md:p-10 relative overflow-hidden"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(107,74,43,0.95) 0%, rgba(107,74,43,0.98) 50%, rgba(10,18,40,0.99) 100%)",
                        border: "1px solid rgba(107,74,43,0.25)",
                        boxShadow: "0 0 50px rgba(107,74,43,0.25), inset 0 0 80px rgba(107,74,43,0.1)",
                        animation: "scrollGlow 4s ease-in-out infinite",
                      }}
                    >
                      {Array.from({
                        length: 8,
                      }).map((t, a) => (
                        <div
                          key={a}
                          className="absolute rounded-full pointer-events-none"
                          style={{
                            width: 3 + (a % 4),
                            height: 3 + (a % 4),
                            top: `${14 + ((a * 31) % 70)}%`,
                            left: `${7 + ((a * 43) % 86)}%`,
                            background: ["#6b4a2b", "#6b4a2b", "#6b4a2b"][a % 3],
                            boxShadow: "0 0 8px currentColor",
                            animation: `floatParticle ${2.4 + (a % 3) * 0.7}s ease-in-out ${(a % 4) * 0.35}s infinite`,
                          }}
                        />
                      ))}
                      <div className="flex items-center justify-center gap-3 mb-6">
                        <div
                          className="h-px flex-1"
                          style={{
                            background:
                              "linear-gradient(90deg, transparent, rgba(107,74,43,0.6), transparent)",
                          }}
                        />
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{
                            background: "rgba(107,74,43,0.15)",
                            border: "1px solid rgba(107,74,43,0.3)",
                            boxShadow: "0 0 15px rgba(107,74,43,0.3)",
                          }}
                        >
                          <BookOpenIcon size={20} className="xd-tinta" />
                        </div>
                        <span
                          className="text-sm font-bold uppercase tracking-widest"
                          style={{
                            color: "#60a5faa0",
                          }}
                        >
                          {n.reading.textType}
                        </span>
                        <div
                          className="h-px flex-1"
                          style={{
                            background:
                              "linear-gradient(90deg, transparent, rgba(107,74,43,0.6), transparent)",
                          }}
                        />
                      </div>
                      <div className="xm-dr-text gm-no-adapt">
                        <TextoDele texto={n.reading.text} variante="lectura" />
                      </div>
                      <div className="flex items-center justify-center gap-2 mt-6">
                        <div
                          className="h-px w-12"
                          style={{
                            background: "linear-gradient(90deg, transparent, rgba(107,74,43,0.5))",
                          }}
                        />
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{
                            background: "#6b4a2b",
                            boxShadow: "0 0 10px #6b4a2b",
                          }}
                        />
                        <div
                          className="h-px w-12"
                          style={{
                            background: "linear-gradient(270deg, transparent, rgba(107,74,43,0.5))",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </OComponent>
              <OComponent glowColor="rgba(107,74,43,0.6)" color="#6b4a2b" tilt={false}>
                <div className="p-6 md:p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-white font-bold text-xl flex items-center gap-2">
                      <TargetIcon size={20} className="xd-tinta" /> {t_1("Preguntas", "问题")}
                    </h3>
                    <div className="flex items-center gap-3">
                      <span
                        className="text-lg font-black px-5 py-2 rounded-xl"
                        style={{
                          background: "rgba(107,74,43,0.1)",
                          color: "#6b4a2b",
                          border: "1px solid rgba(107,74,43,0.2)",
                        }}
                      >
                        {Object.keys(A).length}/{n.reading.questions.length} {t_1("verificadas", "已验证")}
                      </span>
                      <button
                        onClick={() => {
                          setZ({});
                          setA({});
                          setM(new Set());
                        }}
                        className="px-4 py-2 rounded-xl text-white/50 font-bold text-sm transition-all flex items-center gap-2 hover:text-white hover:bg-white/10"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        <RotateCcwIcon size={14} /> {t_1("Reintentar", "重试")}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-8">
                    {n.reading.questions.map((t, a) => {
                      const x = ["#6b4a2b", "#6b4a2b", "#6b4a2b", "#6b4a2b"];
                      const l = x[a % x.length];
                      const d = ["#c8102e", "#6b4a2b", "#2e6b3f", "#8a5a1a"];
                      const p = [TargetIcon, StarIcon, HeartIcon, ZapIcon];
                      const u = A[t.id];
                      const N = u && z[t.id] === t.correctAnswer;
                      const show = N && M.has(t.id);
                      return (
                        <Ue1Component
                          key={t.id}
                          className="dele-question-card rounded-3xl p-6 md:p-8 relative overflow-hidden group"
                          style={{
                            background: u
                              ? N
                                ? "linear-gradient(135deg, rgba(46,107,63,0.15), rgba(0,0,0,0.25))"
                                : "linear-gradient(135deg, rgba(200,16,46,0.15), rgba(0,0,0,0.25))"
                              : "linear-gradient(135deg, rgba(107,74,43,0.12), rgba(0,0,0,0.25))",
                            border: u
                              ? N
                                ? "2px solid rgba(46,107,63,0.6)"
                                : "2px solid rgba(200,16,46,0.6)"
                              : "2px solid rgba(107,74,43,0.3)",
                            boxShadow: u
                              ? N
                                ? "0 0 40px rgba(46,107,63,0.25)"
                                : "0 0 40px rgba(200,16,46,0.25)"
                              : "0 0 40px rgba(107,74,43,0.15)",
                          }}
                        >
                          <FtComponent show={show} />
                          <div
                            className="absolute top-0 left-0 right-0 h-[3px] opacity-60 group-hover:opacity-100 transition-opacity"
                            style={{
                              background: `linear-gradient(90deg, transparent, ${l}, transparent)`,
                              boxShadow: `0 0 10px ${l}60`,
                            }}
                          />
                          <div className="flex items-start gap-4 mb-6">
                            <span
                              className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-black shrink-0"
                              style={{
                                background: u
                                  ? N
                                    ? "rgba(46,107,63,0.2)"
                                    : "rgba(200,16,46,0.2)"
                                  : `${l}20`,
                                border: `2px solid ${u ? (N ? "rgba(46,107,63,0.7)" : "rgba(200,16,46,0.7)") : `${l}50`}`,
                                color: u ? (N ? "#2e6b3f" : "#c8102e") : l,
                                boxShadow: `0 0 25px ${u ? (N ? "rgba(46,107,63,0.4)" : "rgba(200,16,46,0.4)") : `${l}40`}`,
                              }}
                            >
                              {t.id}
                            </span>
                            <p className="text-white text-xl font-black leading-relaxed flex-1">
                              {t.question}
                            </p>
                            {u && (
                              <span
                                className="px-3 py-1 rounded-xl text-xs font-black uppercase"
                                style={{
                                  background: N ? "rgba(46,107,63,0.2)" : "rgba(200,16,46,0.2)",
                                  color: N ? "#2e6b3f" : "#c8102e",
                                  border: `1px solid ${N ? "rgba(46,107,63,0.4)" : "rgba(200,16,46,0.4)"}`,
                                }}
                              >
                                {N ? "✓ Correcta" : "✗ Incorrecta"}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {t.options.map((S, R) => {
                              const V = d[R % d.length];
                              const Me1 = p[R % p.length];
                              const ve = z[t.id] === R;
                              const se = R === t.correctAnswer;
                              const gs = u && ve && !se;
                              const ms = u && se;
                              return (
                                <button
                                  key={R}
                                  onClick={() => {
                                    if (!u) {
                                      registrarUnaVez("lectura", n?.level, t, R);
                                      setZ((us) => ({
                                        ...us,
                                        [t.id]: R,
                                      }));
                                    }
                                  }}
                                  className="dele-answer-option relative p-5 rounded-2xl text-base transition-all font-bold flex items-center gap-4 border-2 overflow-hidden group/opt hover:scale-[1.02]"
                                  style={{
                                    background: ve
                                      ? u
                                        ? se
                                          ? "rgba(46,107,63,0.25)"
                                          : "rgba(200,16,46,0.25)"
                                        : `${V}20`
                                      : u && se
                                        ? "rgba(46,107,63,0.25)"
                                        : "rgba(255,255,255,0.05)",
                                    borderColor: ve
                                      ? u
                                        ? se
                                          ? "rgba(46,107,63,0.9)"
                                          : "rgba(200,16,46,0.9)"
                                        : `${V}70`
                                      : u && se
                                        ? "rgba(46,107,63,0.9)"
                                        : "rgba(255,255,255,0.15)",
                                    boxShadow:
                                      ve && !u
                                        ? `0 0 35px ${V}50, inset 0 0 30px ${V}20`
                                        : u && se
                                          ? "0 0 30px rgba(46,107,63,0.4)"
                                          : "none",
                                    transform: ve && !u ? "scale(1.04)" : "scale(1)",
                                    animation: gs
                                      ? "shake 0.5s ease-in-out"
                                      : ms
                                        ? "flashGreen 0.8s ease-out"
                                        : "none",
                                  }}
                                >
                                  <span
                                    className="w-12 h-12 rounded-xl flex items-center justify-center text-base font-black shrink-0"
                                    style={{
                                      background: `${V}30`,
                                      border: `2px solid ${V}60`,
                                      color: V,
                                      boxShadow: `0 0 20px ${V}50`,
                                    }}
                                  >
                                    <Me1 size={18} />
                                  </span>
                                  <span className="text-white/90 text-base font-bold">{nt(S)}</span>
                                  {u && se && (
                                    <CircleCheckBigIcon
                                      size={22}
                                      className="xd-ok ml-auto shrink-0"
                                      style={{
                                        filter: "drop-shadow(0 0 6px #2e6b3f)",
                                      }}
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          {!u && (
                            <div className="mt-5 flex justify-end">
                              <button
                                onClick={() => {
                                  if (z[t.id] !== undefined) {
                                    setA((S) => ({
                                      ...S,
                                      [t.id]: true,
                                    }));
                                    if (z[t.id] === t.correctAnswer) {
                                      setM((S) => new Set(S).add(t.id));
                                    }
                                  }
                                }}
                                disabled={z[t.id] === undefined}
                                className="px-6 py-3 rounded-2xl text-white font-bold text-sm transition-all shadow-lg hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 flex items-center gap-2"
                                style={{
                                  background: "linear-gradient(135deg, #6b4a2b, #6b4a2b)",
                                  boxShadow: "0 0 25px rgba(107,74,43,0.3)",
                                }}
                              >
                                <CircleCheckBigIcon size={16} /> {t_1("Comprobar", "检查")}
                              </button>
                            </div>
                          )}
                          {u && (
                            <div
                              className="mt-4 p-5 rounded-2xl text-base font-medium"
                              style={{
                                background: N ? "rgba(46,107,63,0.1)" : "rgba(200,16,46,0.1)",
                                border: `1px solid ${N ? "rgba(46,107,63,0.25)" : "rgba(200,16,46,0.25)"}`,
                              }}
                            >
                              <p className={N ? "xd-ok" : "xd-mal"}>{t.explanation}</p>
                            </div>
                          )}
                        </Ue1Component>
                      );
                    })}
                  </div>
                </div>
              </OComponent>
              <Re1Component onNext={onNext} onPrev={onPrev} activeCfg={activeCfg} />
            </WComponent>
          )}{" "}
          {j === "audicion" && n.listening && (
            <WComponent key="audicion" className="space-y-6">
              <div className="flex items-center gap-4 mb-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{
                    background: "rgba(46,107,63,0.2)",
                    border: "2px solid rgba(46,107,63,0.4)",
                    boxShadow: "0 0 30px rgba(46,107,63,0.2)",
                  }}
                >
                  <HeadphonesIcon size={32} className="xd-ok" />
                </div>
                <div>
                  <h2 className="text-white font-black text-2xl md:text-3xl">
                    {n.listening.title || t_1("Comprension auditiva", "听力理解")}
                  </h2>
                  <p className="text-white/40 text-sm font-medium">
                    {t_1("Escucha y responde", "听并回答")}
                  </p>
                </div>
              </div>
              <OComponent glowColor="#2e6b3f" tilt={false}>
                <div className="p-6 md:p-8">
                  <div
                    className="absolute top-0 left-0 right-0 h-[3px] opacity-100"
                    style={{
                      background: "linear-gradient(90deg, transparent, #2e6b3f, transparent)",
                    }}
                  />
                  <div
                    className="rounded-2xl p-6 mb-6 overflow-hidden"
                    style={{
                      background: "rgba(0,0,0,0.4)",
                      border: "2px solid rgba(46,107,63,0.3)",
                      boxShadow: "0 0 40px rgba(46,107,63,0.15), inset 0 0 40px rgba(46,107,63,0.05)",
                    }}
                  >
                    <div className="h-28 flex items-center justify-center gap-[3px] px-4 overflow-hidden">
                      {Array.from(
                        {
                          length: 40,
                        },
                        (t, a) => {
                          const x = 20 + Math.abs(Math.sin(a * 0.7)) * 60;
                          const l = a * 0.04;
                          return (
                            <div
                              key={a}
                              className="w-[3px] rounded-full bg-gradient-to-t from-emerald-600 via-emerald-400 to-emerald-200"
                              style={{
                                height: `${x}%`,
                                animation: _
                                  ? `barBounce ${0.4 + Math.abs(Math.sin(a * 0.3)) * 0.4}s ease-in-out ${l}s infinite`
                                  : "none",
                                transformOrigin: "bottom",
                                opacity: _ ? 0.9 : 0.3,
                              }}
                            />
                          );
                        },
                      )}
                    </div>
                  </div>
                  <div
                    className="h-3 bg-white/5 rounded-full overflow-hidden relative mb-8"
                    style={{
                      boxShadow: "0 0 15px rgba(46,107,63,0.1)",
                    }}
                  >
                    <div
                      className="h-full rounded-full relative transition-all duration-200"
                      style={{
                        width: `${Ht}%`,
                        background: "linear-gradient(90deg, #2e6b3f, #2e6b3f, #6b4a2b)",
                        boxShadow: "0 0 25px rgba(46,107,63,0.8), 0 0 50px rgba(46,107,63,0.3)",
                      }}
                    >
                      <div
                        className="absolute right-0 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white"
                        style={{
                          boxShadow: "0 0 30px rgba(46,107,63,1), 0 0 60px rgba(46,107,63,0.5)",
                        }}
                      />
                    </div>
                  </div>
                  <AvisoAudioExamen className="mb-4" />
                  <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                    <button
                      onClick={ds}
                      className="relative w-20 h-20 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                      style={{
                        background: "linear-gradient(135deg, #2e6b3f, #2e6b3f)",
                        boxShadow: "0 0 50px rgba(46,107,63,0.5), 0 0 100px rgba(46,107,63,0.2)",
                      }}
                    >
                      {_ && !audioExamen.pausado ? (
                        <PauseIcon size={32} className="text-white" />
                      ) : (
                        <PlayIcon size={32} className="text-white ml-1" />
                      )}
                      {_ && !audioExamen.pausado && (
                        <>
                          <span
                            className="absolute inset-0 rounded-full animate-ping opacity-20"
                            style={{
                              background: "#2e6b3f",
                            }}
                          />
                          <span className="absolute -inset-3 rounded-full border-2 border-emerald-400/30 animate-pulse" />
                        </>
                      )}
                    </button>
                    <div className="voice-cockpit">
                      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div>
                          <p className="flex items-center gap-2 text-sm font-black text-white">
                            <Volume2Icon size={17} className="xd-ok" />{" "}
                            {t_1("Estudio de voces", "语音工作室")}
                          </p>
                          <p className="mt-1 text-xs text-white/40">
                            {vozEspana
                              ? t_1(
                                  "Este examen tiene sus propias voces nativas de España.",
                                  "本考试使用专属的西班牙本地声音。",
                                )
                              : t_1(
                                  "Elige un personaje y todo el examen sonará con esa voz.",
                                  "选择角色，整场考试将使用该声音。",
                                )}
                          </p>
                        </div>
                        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-black uppercase tracking-[.18em] xd-ok">
                          Audio del examen
                        </span>
                      </div>
                      {vozEspana ? null : T.length === 0 ? (
                        <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/5 bg-white/[.025] py-8 text-sm text-white/35">
                          <LoaderCircleIcon size={18} className="animate-spin xd-ok" />{" "}
                          {t_1("Preparando voces del dispositivo…", "正在准备设备语音…")}
                        </div>
                      ) : (
                        <div className="voice-character-grid relative z-10">
                          {T.slice(0, 6).map((t, a) => {
                            const x =
                              /female|mujer|femen|helena|laura|monica|victoria|sabina|elvira|dalia/i.test(
                                t.name,
                              );
                            const l = /male|hombre|mascul|pablo|alvaro|diego|jorge|roberto|arnau/i.test(
                              t.name,
                            );
                            const d = x
                              ? {
                                  color: "#8f0c21",
                                  avatar: "👩‍🏫",
                                  role: t_1("Mentora", "女导师"),
                                }
                              : l
                                ? {
                                    color: "#6b4a2b",
                                    avatar: "👨‍🎙️",
                                    role: t_1("Locutor", "男播音员"),
                                  }
                                : {
                                    color: "#6b4a2b",
                                    avatar: "🧑‍🚀",
                                    role: t_1("Voz digital", "数字语音"),
                                  };
                            const p = f === a;
                            return (
                              <button
                                key={t.voiceURI || t.name + a}
                                className={`voice-character-card ${p ? "is-active" : ""}`}
                                style={{
                                  "--voice-color": d.color,
                                }}
                                aria-pressed={p}
                                aria-label={`${d.role}: ${t.name}`}
                                onClick={() => {
                                  setF(a);
                                  ie();
                                  set_(false);
                                  setGt_1(-1);
                                  setHt(0);
                                }}
                              >
                                {p && (
                                  <CircleCheckBigIcon
                                    size={17}
                                    className="absolute right-3 top-3 z-20"
                                    style={{
                                      color: d.color,
                                    }}
                                  />
                                )}
                                <div
                                  className="voice-avatar-3d"
                                  style={{
                                    "--voice-color": d.color,
                                    background: `linear-gradient(145deg, ${d.color}38, ${d.color}0b)`,
                                    boxShadow: `inset 0 1px 0 rgba(255,255,255,.18),0 12px 28px ${d.color}22`,
                                  }}
                                >
                                  {d.avatar}
                                </div>
                                <p className="text-sm font-black text-white">{d.role}</p>
                                <p className="mt-1 truncate text-[11px] text-white/38">{t.name}</p>
                                <div
                                  className="voice-wave-mini mt-3"
                                  style={{
                                    "--voice-color": d.color,
                                  }}
                                >
                                  {[0, 1, 2, 3, 4].map((u) => (
                                    <span
                                      key={u}
                                      style={{
                                        animationDelay: `${u * 0.1}s`,
                                      }}
                                    />
                                  ))}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      <div className="relative z-10 mt-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 rounded-2xl border border-white/[.07] bg-black/20 p-3">
                        <div className="flex items-center justify-between gap-3 px-2">
                          <div className="flex items-center gap-2">
                            <GaugeIcon size={18} className="xd-tinta" />
                            <div>
                              <p className="text-xs font-black text-white">
                                {t_1("Ritmo de escucha", "播放速度")}
                              </p>
                              <p className="text-[11px] text-white/35">
                                {t_1("Adáptalo a tu nivel", "适应你的水平")}
                              </p>
                            </div>
                          </div>
                          <span className="text-xl font-black xd-ok">
                            {r.toFixed(2).replace(/0$/, "")}x
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                          {[0.75, 1, 1.25, 1.5].map((t) => (
                            <button
                              key={t}
                              onClick={() => {
                                setR(t);
                                if (_) {
                                  ie();
                                  set_(false);
                                  setHt(0);
                                  setGt_1(-1);
                                }
                              }}
                              className={`voice-speed-button ${Math.abs(r - t) < 0.01 ? "is-active" : ""}`}
                            >
                              {t}x
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => {
                            ie();
                            set_(false);
                            setGt_1(-1);
                            setHt(0);
                          }}
                          className="flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 text-xs font-black text-white/45 transition hover:border-emerald-400/30"
                        >
                          <RotateCcwIcon size={16} /> {t_1("Reiniciar", "重新开始")}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </OComponent>
              <OComponent glowColor="#2e6b3f" tilt={false}>
                <div className="p-6 md:p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-white font-bold text-lg flex items-center gap-2">
                      <FileTextIcon size={20} className="xd-ok" /> {"Transcripción · 转录"}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={xs}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition-all hover:scale-105"
                        style={{
                          background: "rgba(46,107,63,0.1)",
                          border: "1px solid rgba(46,107,63,0.28)",
                          color: "#2e6b3f",
                        }}
                      >
                        <RepeatIcon size={14} /> {t_1("Frase a frase", "逐句播放")}
                      </button>
                      <button
                        onClick={bs}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition-all hover:scale-105"
                        style={{
                          background: "rgba(107,74,43,0.1)",
                          border: "1px solid rgba(107,74,43,0.28)",
                          color: "#6b4a2b",
                        }}
                      >
                        <PenToolIcon size={14} /> {t_1("Dictado", "听写")}
                      </button>
                      <button
                        onClick={() => {
                          setX(!X);
                          if (X) {
                            set$e(false);
                            setGt(-1);
                          }
                        }}
                        className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all"
                        style={{
                          background: X ? "rgba(46,107,63,0.12)" : "rgba(255,255,255,0.05)",
                          border: `1px solid ${X ? "rgba(46,107,63,0.2)" : "rgba(255,255,255,0.08)"}`,
                          color: X ? "#2e6b3f" : "rgba(255,255,255,0.5)",
                        }}
                      >
                        {X ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                        {X ? t_1("Ocultar", "隐藏") : t_1("Mostrar", "显示")}
                      </button>
                    </div>
                  </div>
                  {Xt ? (
                    <div
                      className="rounded-2xl p-6 backdrop-blur-md"
                      style={{
                        background: "rgba(0,0,0,0.3)",
                        border: "1px solid rgba(107,74,43,0.25)",
                      }}
                    >
                      <p className="text-white/70 text-sm font-bold mb-3 flex items-center gap-2">
                        <HeadphonesIcon size={16} className="xd-tinta" />{" "}
                        {t_1("Escucha y escribe lo que oyes", "听并写下你听到的内容")}
                      </p>
                      <button
                        onClick={() => q(n.listening.transcription)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all mb-3"
                        style={{
                          background: "rgba(107,74,43,0.15)",
                          border: "1px solid rgba(107,74,43,0.3)",
                          color: "#6b4a2b",
                        }}
                      >
                        <PlayIcon size={14} fill="currentColor" /> {t_1("Escuchar audio", "播放音频")}
                      </button>
                      <textarea
                        value={xt}
                        onChange={(t) => setXt_1(t.target.value)}
                        rows={6}
                        placeholder={t_1("Escribe aquí lo que escuchas…", "在这里写下你听到的内容…")}
                        className="w-full rounded-xl p-3 text-sm text-white outline-none resize-y"
                        style={{
                          background: "rgba(0,0,0,0.4)",
                          border: "1px solid rgba(255,255,255,0.12)",
                        }}
                      />
                      <div className="flex items-center gap-3 mt-3">
                        <button
                          onClick={() => set_t(true)}
                          className="px-4 py-2 rounded-xl text-xs font-black transition-all"
                          style={{
                            background: "linear-gradient(135deg, #6b4a2b, #6b4a2b)",
                            color: "#fff",
                            boxShadow: "0 0 15px rgba(107,74,43,0.25)",
                          }}
                        >
                          {t_1("Comprobar", "检查")}
                        </button>
                        <button
                          onClick={() => setXt(false)}
                          className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(255,255,255,0.12)",
                            color: "rgba(255,255,255,0.6)",
                          }}
                        >
                          {t_1("Salir", "退出")}
                        </button>
                      </div>
                      {_t &&
                        (() => {
                          const t = n.listening.transcription
                            .toLowerCase()
                            .replace(/[^\wáéíóúñü\s]/g, " ")
                            .split(/\s+/)
                            .filter(Boolean);
                          const a = xt
                            .toLowerCase()
                            .replace(/[^\wáéíóúñü\s]/g, " ")
                            .split(/\s+/)
                            .filter(Boolean);
                          const x = new Set(a);
                          let l = 0;
                          for (const p of t) {
                            if (x.has(p)) {
                              l += 1;
                            }
                          }
                          const d = t.length ? Math.round((l / t.length) * 100) : 0;
                          return (
                            <div
                              className="mt-4 rounded-xl p-4"
                              style={{
                                background: "rgba(107,74,43,0.08)",
                                border: "1px solid rgba(107,74,43,0.25)",
                              }}
                            >
                              <p className="text-white font-black">
                                🎯 {t_1("Precisión", "准确率")}: {d}%
                              </p>
                              <p className="text-white/40 text-xs mt-2 font-bold">
                                {t_1("Texto correcto", "正确文本")}:
                              </p>
                              <p className="text-white/85 text-sm mt-1 whitespace-pre-wrap leading-relaxed">
                                {n.listening.transcription}
                              </p>
                            </div>
                          );
                        })()}
                    </div>
                  ) : X ? (
                    <div
                      className="rounded-2xl p-6 md:p-8 backdrop-blur-md"
                      style={{
                        background: "rgba(0,0,0,0.3)",
                        border: "1px solid rgba(46,107,63,0.2)",
                        boxShadow: "0 0 30px rgba(46,107,63,0.1), inset 0 0 60px rgba(46,107,63,0.02)",
                      }}
                    >
                      {$e ? (
                        <div className="text-base md:text-lg leading-[2.2]">
                          {n.listening.transcription
                            .split(new RegExp("(?<=[.!?])\\s+"))
                            .filter((t) => t.trim())
                            .map((t, a) => (
                              <span
                                key={a}
                                onClick={() => {
                                  setGt(a);
                                  q(t);
                                }}
                                className={`transition-all duration-200 inline rounded px-1.5 py-0.5 cursor-pointer ${Gt === a ? "bg-emerald-500/30 xd-ok font-bold shadow-lg shadow-emerald-500/30" : "text-white/70 hover:bg-white/5"}`}
                              >
                                {t}{" "}
                              </span>
                            ))}
                        </div>
                      ) : (
                        <p className="text-base md:text-lg leading-[2.2]">
                          {n.listening.transcription
                            .split(/\s+/)
                            .filter(Boolean)
                            .map((t, a) => (
                              <span
                                key={a}
                                className={`transition-all duration-150 inline-block mr-[0.3em] rounded px-1.5 py-0.5 ${_ && a === gt ? "bg-emerald-500/30 xd-ok font-bold shadow-lg shadow-emerald-500/30 scale-110 border border-emerald-500/30" : _ && a < gt ? "xd-ok" : "text-white/70"}`}
                              >
                                {t}
                              </span>
                            ))}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 mt-6">
                        <button
                          onClick={() => q(n.listening.transcription)}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
                          style={{
                            background: "linear-gradient(135deg, #2e6b3f, #2e6b3f)",
                            color: "#fff",
                            boxShadow: "0 0 15px rgba(46,107,63,0.2)",
                          }}
                        >
                          <Volume2Icon size={16} /> {t_1("Escuchar", "听")}
                        </button>
                        <div
                          className="flex items-center gap-1 rounded-lg px-2 py-1"
                          style={{
                            background: "rgba(255,255,255,0.03)",
                            border: "1px solid rgba(255,255,255,0.06)",
                          }}
                        >
                          <GaugeIcon size={12} className="text-white/30" />
                          {[0.75, 1, 1.25].map((t) => (
                            <button
                              key={t}
                              onClick={() => setR(t)}
                              className="px-2 py-1 rounded text-[11px] font-bold transition-all"
                              style={
                                r === t
                                  ? {
                                      background: "rgba(46,107,63,0.15)",
                                      color: "#2e6b3f",
                                    }
                                  : {
                                      color: "rgba(255,255,255,0.3)",
                                    }
                              }
                            >
                              {t}x
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="rounded-2xl p-10 text-center backdrop-blur-md"
                      style={{
                        background: "rgba(0,0,0,0.2)",
                        border: "1px solid rgba(255,255,255,0.05)",
                      }}
                    >
                      <EyeOffIcon size={40} className="text-white/10 mx-auto mb-4" />
                      <p className="text-white/30 text-base font-medium">
                        {t_1("Escucha primero y luego revela el texto.", "请先听，然后再显示文本。")}
                      </p>
                      <button
                        onClick={() => setX(true)}
                        className="mt-4 px-5 py-2.5 rounded-full text-sm font-bold transition-all hover:scale-105"
                        style={{
                          background: "rgba(46,107,63,0.1)",
                          color: "#2e6b3f",
                          border: "1px solid rgba(46,107,63,0.2)",
                        }}
                      >
                        {t_1("Revelar texto", "显示文本")}
                      </button>
                    </div>
                  )}
                </div>
              </OComponent>
              <OComponent glowColor="#2e6b3f" tilt={false}>
                <div className="p-6 md:p-8">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-white font-bold text-xl flex items-center gap-2">
                        <TargetIcon size={20} className="xd-ok" />{" "}
                        {t_1("Preguntas de audición", "听力问题")}
                      </h3>
                      <p className="text-white/35 text-sm mt-1">
                        {t_1(
                          "Escúchalas individualmente o revisa todas en una sola pantalla.",
                          "可逐题收听，或在同一屏幕查看全部问题。",
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          q(n.listening.questions.map((t, a) => `${a + 1}. ${t.question}`).join(". "))
                        }
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-black transition-all hover:-translate-y-0.5"
                        style={{
                          background: "linear-gradient(135deg, rgba(46,107,63,.28), rgba(107,74,43,.2))",
                          border: "1px solid rgba(46,107,63,.45)",
                          color: "#2e6b3f",
                          boxShadow: "0 0 22px rgba(46,107,63,.14)",
                        }}
                      >
                        <PlayIcon size={15} fill="currentColor" /> {t_1("Escuchar todas", "收听全部")}
                      </button>
                      <button
                        onClick={() =>
                          setAe((t) => {
                            if (t === "cards") {
                              return "all";
                            }
                            return "cards";
                          })
                        }
                        aria-pressed={Ae === "all"}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-black transition-all"
                        style={
                          Ae === "all"
                            ? {
                                background: "rgba(107,74,43,.18)",
                                border: "1px solid rgba(107,74,43,.55)",
                                color: "#6b4a2b",
                                boxShadow: "0 0 22px rgba(107,74,43,.16)",
                              }
                            : {
                                background: "rgba(255,255,255,.05)",
                                border: "1px solid rgba(255,255,255,.12)",
                                color: "rgba(255,255,255,.65)",
                              }
                        }
                      >
                        <FileTextIcon size={16} />
                        {Ae === "all"
                          ? t_1("Vista detallada", "详细视图")
                          : t_1("Todas en una pantalla", "同屏查看全部")}
                      </button>
                    </div>
                  </div>
                  {Ae === "all" ? (
                    <div
                      className="rounded-3xl overflow-hidden"
                      style={{
                        border: "1px solid rgba(46,107,63,.24)",
                        background: "rgba(2,12,22,.55)",
                        boxShadow: "inset 0 1px rgba(255,255,255,.05), 0 24px 70px rgba(0,0,0,.28)",
                      }}
                    >
                      {n.listening.questions.map((t, a) => (
                        <article key={t.id} className="p-4 md:p-5 border-b border-white/5 last:border-b-0">
                          <div className="flex items-start gap-3">
                            <span
                              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-black xd-ok"
                              style={{
                                background: "rgba(46,107,63,.15)",
                                border: "1px solid rgba(46,107,63,.3)",
                              }}
                            >
                              {a + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-3 mb-3">
                                <p className="text-white font-black leading-relaxed">
                                  {t.question}
                                </p>
                                <button
                                  onClick={() => q(t.question)}
                                  aria-label={t_1(`Escuchar pregunta ${a + 1}`, `收听问题 ${a + 1}`)}
                                  className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center xd-ok transition-all hover:scale-105"
                                  style={{
                                    background: "rgba(46,107,63,.14)",
                                    border: "1px solid rgba(46,107,63,.3)",
                                  }}
                                >
                                  <PlayIcon size={15} fill="currentColor" />
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {t.options.map((x, l) => {
                                  const d = Y[t.id] === l;
                                  const p = l === t.correctAnswer;
                                  return (
                                    <button
                                      key={l}
                                      onClick={() => {
                                        if (!$) {
                                          registrarUnaVez("audicion", n?.level, t, l);
                                          setY((u) => ({
                                            ...u,
                                            [t.id]: l,
                                          }));
                                        }
                                      }}
                                      className="text-left px-3 py-2.5 rounded-xl text-sm font-bold transition-all"
                                      style={{
                                        background:
                                          $ && p
                                            ? "rgba(46,107,63,.18)"
                                            : d
                                              ? "rgba(46,107,63,.18)"
                                              : "rgba(255,255,255,.035)",
                                        border: `1px solid ${$ && p ? "rgba(46,107,63,.65)" : d ? "rgba(46,107,63,.55)" : "rgba(255,255,255,.08)"}`,
                                        color: d || ($ && p) ? "#fff" : "rgba(255,255,255,.62)",
                                      }}
                                    >
                                      <span className="xd-ok mr-2">
                                        {String.fromCharCode(65 + l)}
                                      </span>
                                      {nt(x)}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-8">
                      {n.listening.questions.map((t, a) => {
                        const x = ["#2e6b3f", "#2e6b3f", "#2e6b3f", "#2e6b3f"];
                        const l = x[a % x.length];
                        return (
                          <Ue1Component
                            key={t.id}
                            className="dele-question-card dele-question-audio rounded-3xl p-6 md:p-8 relative overflow-hidden group"
                            style={{
                              background: "linear-gradient(135deg, rgba(46,107,63,0.1), rgba(0,0,0,0.2))",
                              border: "2px solid rgba(46,107,63,0.25)",
                              boxShadow: "0 0 30px rgba(46,107,63,0.1)",
                            }}
                          >
                            <div
                              className="absolute top-0 left-0 right-0 h-[3px] opacity-60 group-hover:opacity-100 transition-opacity"
                              style={{
                                background: `linear-gradient(90deg, transparent, ${l}, transparent)`,
                                boxShadow: `0 0 10px ${l}60`,
                              }}
                            />
                            <div className="flex items-start gap-4 mb-6">
                              <span
                                className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-black shrink-0"
                                style={{
                                  background: `${l}20`,
                                  border: `2px solid ${l}50`,
                                  color: l,
                                  boxShadow: `0 0 25px ${l}40`,
                                }}
                              >
                                {t.id}
                              </span>
                              <p className="text-white text-xl font-black leading-relaxed flex-1">
                                {t.question}
                              </p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {t.options.map((d, p) => {
                                const u = ["#c8102e", "#6b4a2b", "#2e6b3f", "#8a5a1a"];
                                const N = u[p % u.length];
                                const P = Y[t.id] === p;
                                const S = p === t.correctAnswer;
                                const R = $ && P && !S;
                                const V = $ && S;
                                return (
                                  <button
                                    key={p}
                                    onClick={() => {
                                      if (!$) {
                                        registrarUnaVez("audicion", n?.level, t, p);
                                        setY((me) => ({
                                          ...me,
                                          [t.id]: p,
                                        }));
                                      }
                                    }}
                                    className="dele-answer-option relative p-5 rounded-2xl text-base transition-all font-bold flex items-center gap-4 border-2 overflow-hidden group/opt hover:scale-[1.02]"
                                    style={{
                                      background: P
                                        ? $
                                          ? S
                                            ? "rgba(46,107,63,0.2)"
                                            : "rgba(200,16,46,0.2)"
                                          : `${N}18`
                                        : $ && S
                                          ? "rgba(46,107,63,0.2)"
                                          : "rgba(255,255,255,0.05)",
                                      borderColor: P
                                        ? $
                                          ? S
                                            ? "rgba(46,107,63,0.8)"
                                            : "rgba(200,16,46,0.8)"
                                          : `${N}60`
                                        : $ && S
                                          ? "rgba(46,107,63,0.8)"
                                          : "rgba(255,255,255,0.12)",
                                      boxShadow:
                                        P && !$
                                          ? `0 0 30px ${N}40, inset 0 0 25px ${N}15`
                                          : $ && S
                                            ? "0 0 25px rgba(46,107,63,0.3)"
                                            : "none",
                                      transform: P && !$ ? "scale(1.03)" : "scale(1)",
                                      animation: R
                                        ? "shake 0.5s ease-in-out"
                                        : V
                                          ? "flashGreen 0.8s ease-out"
                                          : "none",
                                    }}
                                  >
                                    <span
                                      className="w-12 h-12 rounded-xl flex items-center justify-center text-base font-black shrink-0"
                                      style={{
                                        background: `${N}25`,
                                        border: `2px solid ${N}50`,
                                        color: N,
                                        boxShadow: `0 0 18px ${N}40`,
                                      }}
                                    >
                                      {String.fromCharCode(65 + p)}
                                    </span>
                                    <span className="text-white/90 text-base font-bold">{nt(d)}</span>
                                    {$ && S && (
                                      <CircleCheckBigIcon
                                        size={22}
                                        className="xd-ok ml-auto shrink-0"
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                            {$ && Y[t.id] !== undefined && (
                              <div
                                className="mt-4 p-5 rounded-2xl text-base font-medium"
                                style={{
                                  background:
                                    Y[t.id] === t.correctAnswer
                                      ? "rgba(46,107,63,0.08)"
                                      : "rgba(200,16,46,0.08)",
                                  border: `1px solid ${Y[t.id] === t.correctAnswer ? "rgba(46,107,63,0.15)" : "rgba(200,16,46,0.15)"}`,
                                }}
                              >
                                <p
                                  className={Y[t.id] === t.correctAnswer ? "xd-ok" : "xd-mal"}
                                >
                                  {t.explanation}
                                </p>
                              </div>
                            )}
                          </Ue1Component>
                        );
                      })}
                    </div>
                  )}
                  <div className="flex gap-3 mt-6">
                    {$ ? (
                      <button
                        onClick={() => {
                          set$(false);
                          setY({});
                        }}
                        className="px-8 py-4 rounded-2xl text-white/50 font-bold text-base transition-all flex items-center gap-2 hover:text-white hover:bg-white/10"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        <RotateCcwIcon size={16} /> {t_1("Reintentar", "重试")}
                      </button>
                    ) : (
                      <button
                        onClick={() => set$(true)}
                        disabled={Object.keys(Y).length < (n.listening?.questions?.length || 0)}
                        className="px-8 py-4 rounded-2xl text-white font-bold text-base transition-all shadow-lg hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
                        style={{
                          background: "linear-gradient(135deg, #2e6b3f, #2e6b3f)",
                          boxShadow: "0 0 30px rgba(46,107,63,0.3)",
                        }}
                      >
                        {t_1("Comprobar", "检查")}
                      </button>
                    )}
                  </div>
                </div>
              </OComponent>
              <Re1Component onNext={onNext} onPrev={onPrev} activeCfg={activeCfg} />
            </WComponent>
          )}
          {j === "ejercicios" && (
            <WComponent key="ejercicios" className="space-y-6">
              <div className="flex items-center gap-4 mb-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{
                    background: "rgba(138,90,26,0.2)",
                    border: "2px solid rgba(138,90,26,0.4)",
                    boxShadow: "0 0 30px rgba(138,90,26,0.2)",
                  }}
                >
                  <ZapIcon size={32} className="xd-oro" />
                </div>
                <div>
                  <h2 className="text-white font-black text-2xl md:text-3xl">
                    {t_1("Ejercicios variados", "多样练习")}
                  </h2>
                  <p className="xd-oro text-sm font-bold">
                    {t_1(
                      "Estilo examen: verdadero/falso, emparejar, huecos, ordenar y transformar",
                      "考试风格：判断、配对、填空、排序和改写",
                    )}
                  </p>
                </div>
              </div>
              <DsComponent exercises={exercises} />
              <Re1Component onNext={onNext} onPrev={onPrev} activeCfg={activeCfg} />
            </WComponent>
          )}
          {j === "gramatica" && (
            <WComponent key="gramatica" className="space-y-4">
              <div className="flex items-center gap-4 mb-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{
                    background: "rgba(107,74,43,0.2)",
                    border: "2px solid rgba(107,74,43,0.4)",
                    boxShadow: "0 0 30px rgba(107,74,43,0.2)",
                  }}
                >
                  <LightbulbIcon size={32} className="xd-tinta" />
                </div>
                <div>
                  <h2 className="text-white font-black text-2xl md:text-3xl">
                    {t_1("Gramatica del nivel", "本级语法")} {n.level}
                  </h2>
                  <p className="xd-tinta text-sm font-bold">
                    {t_1("Puntos clave para tu nivel", "你的级别的关键语法点")}
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                {GRAMMAR_TOPICS.filter((t) => t.level.includes(n.level)).map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl p-4"
                    style={{
                      background: "linear-gradient(180deg, rgba(107,74,43,.55), rgba(5,8,27,.45))",
                      border: "1px solid rgba(107,74,43,0.2)",
                    }}
                  >
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span
                        className="text-xs font-black px-2 py-0.5 rounded-full"
                        style={{
                          background: "rgba(107,74,43,0.15)",
                          color: "#6b4a2b",
                          border: "1px solid rgba(107,74,43,0.3)",
                        }}
                      >
                        {t.level}
                      </span>
                      <h3 className="text-white font-black">
                        {t.title} <span className="text-sm font-bold xd-tinta">{t.titleCn}</span>
                      </h3>
                    </div>
                    <p className="text-white/70 text-sm leading-relaxed">{t.explanationCn}</p>
                    {t.examples[0] && (
                      <p className="text-white/50 text-sm mt-1.5">
                        💬 {t.examples[0].es} <span className="text-white/35">{t.examples[0].zh}</span>
                      </p>
                    )}
                    <Link
                      to="/gramatica"
                      className="inline-block mt-2 text-xs font-bold xd-tinta"
                    >
                      {t_1("Ver gramática completa", "查看完整语法")} →
                    </Link>
                  </div>
                ))}
              </div>
              <Re1Component onNext={onNext} onPrev={onPrev} activeCfg={activeCfg} />
            </WComponent>
          )}
          {j === "descripcion-fotografia" && n.photoDescription && (
            <WComponent key="foto" className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{
                      background: "rgba(168,116,30,0.2)",
                      border: "2px solid rgba(168,116,30,0.4)",
                      boxShadow: "0 0 30px rgba(168,116,30,0.2)",
                    }}
                  >
                    <CameraIcon size={32} className="xd-oro" />
                  </div>
                  <div>
                    <h2
                      className="text-white font-black text-2xl md:text-3xl"
                      style={{
                        textShadow: "0 0 25px rgba(168,116,30,0.3)",
                      }}
                    >
                      {t_1("Descripcion de fotografia", "照片描述")}
                    </h2>
                    <p className="text-white/40 text-sm font-medium">
                      {t_1("Describe la imagen en voz alta o por escrito", "口头或书面描述图片")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setVt((t) => !t)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
                    style={
                      vt
                        ? {
                            background: "linear-gradient(135deg, #8a5a1a, #a8741e)",
                            color: "#fff",
                            boxShadow: "0 0 30px rgba(168,116,30,0.4)",
                          }
                        : {
                            background: "rgba(168,116,30,0.12)",
                            border: "1px solid rgba(168,116,30,0.35)",
                            color: "#a8741e",
                          }
                    }
                  >
                    <CameraIcon size={16} /> {t_1("Comparar 2 fotos", "比较2张照片")}
                  </button>
                  <button
                    onClick={() => setAt(Math.floor(Math.random() * 10000))}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold transition-all hover:scale-105"
                    style={{
                      background: "linear-gradient(135deg, #a8741e, #a8741e)",
                      boxShadow: "0 0 30px rgba(168,116,30,0.4)",
                    }}
                  >
                    <RotateCcwIcon size={16} /> {t_1("Nueva foto", "新照片")}
                  </button>
                </div>
              </div>
              <Ue1Component
                className="rounded-3xl overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, rgba(168,116,30,0.08), rgba(0,0,0,0.15))",
                  border: "2px solid rgba(168,116,30,0.25)",
                  boxShadow: "0 0 40px rgba(168,116,30,0.15), 0 0 80px rgba(168,116,30,0.08)",
                }}
              >
                <div
                  className="absolute top-0 left-0 right-0 h-[3px]"
                  style={{
                    background: "linear-gradient(90deg, transparent, #a8741e, transparent)",
                    boxShadow: "0 0 15px #a8741e",
                  }}
                />
                <div className="p-4 md:p-6">
                  <div
                    className="relative rounded-2xl p-[3px] overflow-hidden"
                    style={{
                      animation: "gradientRotate 3s linear infinite",
                      background: "linear-gradient(90deg, #a8741e, #8a5a1a, #a8741e, #a8741e)",
                      backgroundSize: "300% 300%",
                    }}
                  >
                    <div
                      className="relative rounded-2xl overflow-hidden"
                      style={{
                        boxShadow: "0 0 60px rgba(168,116,30,0.3), inset 0 0 30px rgba(168,116,30,0.1)",
                      }}
                    >
                      <img
                        src={`https://picsum.photos/seed/dele-foto-${at}/800/500`}
                        alt={t_1("Fotografia del examen", "考试照片")}
                        className="w-full h-auto object-cover transition-transform duration-700"
                        style={{
                          minHeight: "320px",
                          maxHeight: "500px",
                        }}
                        loading="eager"
                      />
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)",
                        }}
                      />
                      <div
                        className="absolute top-3 left-3 w-2.5 h-2.5 rounded-full"
                        style={{
                          background: "#a8741e",
                          boxShadow: "0 0 10px #a8741e",
                        }}
                      />
                      <div
                        className="absolute top-3 right-3 w-2 h-2 rounded-full"
                        style={{
                          background: "#8a5a1a",
                          boxShadow: "0 0 8px #8a5a1a",
                        }}
                      />
                      <div
                        className="absolute bottom-3 left-3 w-2 h-2 rounded-full"
                        style={{
                          background: "#a8741e",
                          boxShadow: "0 0 8px #a8741e",
                        }}
                      />
                      <div
                        className="absolute bottom-3 right-3 w-2.5 h-2.5 rounded-full"
                        style={{
                          background: "#a8741e",
                          boxShadow: "0 0 10px #a8741e",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </Ue1Component>
              {vt && (
                <OComponent glowColor="#8a5a1a" color="#a8741e" tilt={false}>
                  <div className="p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <CameraIcon size={20} className="xd-oro" />
                      <h3 className="text-white font-black text-lg">
                        {t_1("Compara las dos fotos", "比较两张照片")}
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      <div
                        className="rounded-xl overflow-hidden"
                        style={{
                          border: "2px solid rgba(168,116,30,0.3)",
                        }}
                      >
                        <img
                          src={`https://picsum.photos/seed/dele-foto-${at}/400/500`}
                          alt="Foto A"
                          className="w-full h-48 object-cover"
                        />
                        <p
                          className="text-center text-xs font-bold py-1"
                          style={{
                            background: "rgba(168,116,30,0.15)",
                            color: "#a8741e",
                          }}
                        >
                          Foto A
                        </p>
                      </div>
                      <div
                        className="rounded-xl overflow-hidden"
                        style={{
                          border: "2px solid rgba(168,116,30,0.3)",
                        }}
                      >
                        <img
                          src={`https://picsum.photos/seed/dele-foto2-${at}/400/500`}
                          alt="Foto B"
                          className="w-full h-48 object-cover"
                        />
                        <p
                          className="text-center text-xs font-bold py-1"
                          style={{
                            background: "rgba(168,116,30,0.15)",
                            color: "#a8741e",
                          }}
                        >
                          Foto B
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-white/85">
                      <p>
                        1. {t_1("¿Qué tienen en común las dos fotos?", "这两张照片有什么共同点？")}
                      </p>
                      <p>2. {t_1("¿En qué se diferencian?", "它们有什么不同？")}</p>
                      <p>
                        3. {t_1("¿Cuál prefieres y por qué?", "你更喜欢哪一张？为什么？")}
                      </p>
                    </div>
                  </div>
                </OComponent>
              )}
              <OComponent glowColor="#a8741e" color="#8a5a1a" tilt={false}>
                <div className="p-6 md:p-8 relative">
                  <div
                    className="absolute top-0 left-0 right-0 h-[3px]"
                    style={{
                      background: "linear-gradient(90deg, transparent, #a8741e, transparent)",
                      boxShadow: "0 0 15px #a8741e",
                    }}
                  />
                  <div className="flex items-center gap-3 mb-5">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{
                        background: "rgba(168,116,30,0.15)",
                        border: "1px solid rgba(168,116,30,0.3)",
                        boxShadow: "0 0 15px rgba(168,116,30,0.3)",
                      }}
                    >
                      <TypeIcon size={20} className="xd-oro" />
                    </div>
                    <h3
                      className="text-white font-black text-lg"
                      style={{
                        textShadow: "0 0 15px rgba(168,116,30,0.3)",
                      }}
                    >
                      {t_1("Practica tu descripcion", "练习你的描述")}
                    </h3>
                  </div>
                  <textarea
                    value={Ye}
                    onChange={(t) => setYe(t.target.value)}
                    placeholder={t_1(
                      "Escribe tu descripcion de la foto aqui...",
                      "在这里写你对照片的描述...",
                    )}
                    className="w-full h-56 rounded-2xl p-5 text-white text-base placeholder-white/25 focus:outline-none resize-none leading-relaxed font-medium"
                    style={{
                      background: "rgba(0,0,0,0.3)",
                      border: "2px solid rgba(168,116,30,0.3)",
                      boxShadow: "0 0 30px rgba(168,116,30,0.15), inset 0 0 30px rgba(168,116,30,0.05)",
                    }}
                    onFocus={(t) => {
                      t.target.style.borderColor = "rgba(168,116,30,0.8)";
                      t.target.style.boxShadow =
                        "0 0 40px rgba(168,116,30,0.3), 0 0 80px rgba(168,116,30,0.1), inset 0 0 30px rgba(168,116,30,0.1)";
                    }}
                    onBlur={(t) => {
                      t.target.style.borderColor = "rgba(168,116,30,0.3)";
                      t.target.style.boxShadow =
                        "0 0 30px rgba(168,116,30,0.15), inset 0 0 30px rgba(168,116,30,0.05)";
                    }}
                  />
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-3">
                      <span className="text-white/30 text-sm font-medium">
                        {Ye.split(/\s+/).filter(Boolean).length} {t_1("palabras", "词")}
                      </span>
                      <span
                        className="text-xs px-3 py-1 rounded-lg font-bold"
                        style={{
                          background: remainingTokens === 0 ? "rgba(200,16,46,0.15)" : "rgba(168,116,30,0.1)",
                          color: remainingTokens === 0 ? "#c8102e" : "#a8741e",
                          border: `1px solid ${remainingTokens === 0 ? "rgba(200,16,46,0.3)" : "rgba(168,116,30,0.2)"}`,
                        }}
                      >
                        {remainingTokens.toLocaleString()} {t_1("tokens hoy", "tokens今日剩余")}
                      </span>
                    </div>
                    <button
                      onClick={() => pe(Ye, "monologo", setNt, "Descripcion de fotografia")}
                      disabled={isCorrecting || !Ye.trim() || C}
                      className="flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-bold transition-all hover:scale-105 disabled:opacity-40"
                      style={{
                        background: "linear-gradient(135deg, #a8741e, #a8741e)",
                        boxShadow: "0 0 40px rgba(168,116,30,0.5), 0 0 80px rgba(168,116,30,0.2)",
                      }}
                    >
                      {isCorrecting ? (
                        <LoaderCircleIcon size={18} className="animate-spin" />
                      ) : (
                        <SparklesIcon size={18} />
                      )}
                      {isCorrecting ? t_1("Corrigiendo...", "批改中...") : t_1("Corregir", "批改")}
                    </button>
                  </div>
                </div>
              </OComponent>
              {Nt && <C_1 data={Nt} />}
              <Re1Component onNext={onNext} onPrev={onPrev} activeCfg={activeCfg} />
            </WComponent>
          )}
          {j === "escritura" && n.writing && (
            <WComponent key="escritura" className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: "rgba(143,12,33,0.15)",
                    border: "2px solid rgba(143,12,33,0.25)",
                  }}
                >
                  <PenToolIcon size={20} className="xd-laca" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">{t_1("Escritura", "写作")}</h2>
                  <p className="text-white/30 text-xs">
                    {t_1("Elige una opcion", "选择一个选项")}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {["A", "B"].map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTe(t);
                      setRe("");
                      setKe(null);
                    }}
                    className="flex-1 py-3.5 rounded-xl text-sm font-bold transition-all relative overflow-hidden"
                    style={
                      Te === t
                        ? {
                            background: "linear-gradient(135deg, #8f0c21, #8f0c21)",
                            color: "#fff",
                            boxShadow: "0 0 30px rgba(143,12,33,0.5), 0 0 60px rgba(143,12,33,0.2)",
                            border: "2px solid rgba(143,12,33,0.6)",
                          }
                        : {
                            background: "rgba(255,255,255,0.04)",
                            color: "rgba(255,255,255,0.4)",
                            border: "1px solid rgba(255,255,255,0.12)",
                          }
                    }
                  >
                    {Te === t && (
                      <span
                        className="absolute inset-0 animate-pulse rounded-xl opacity-30"
                        style={{
                          boxShadow: "0 0 40px #8f0c21",
                        }}
                      />
                    )}
                    <span className="relative">
                      {t_1("Opcion", "选项")} {t}
                    </span>
                  </button>
                ))}
              </div>
              {(() => {
                const t = Te === "A" ? n.writing.optionA : n.writing.optionB;
                return (
                  <>
                    <Ue1Component
                      className="rounded-3xl overflow-hidden"
                      style={{
                        background: "linear-gradient(135deg, rgba(143,12,33,0.12), rgba(0,0,0,0.2))",
                        border: "2px solid rgba(143,12,33,0.3)",
                        boxShadow: "0 0 40px rgba(143,12,33,0.15)",
                      }}
                    >
                      <div
                        className="absolute top-0 left-0 right-0 h-[3px]"
                        style={{
                          background: "linear-gradient(90deg, transparent, #8f0c21, transparent)",
                          boxShadow: "0 0 15px #8f0c21",
                        }}
                      />
                      <div className="p-6 md:p-8 relative">
                        <h3
                          className="text-white font-black text-xl md:text-2xl mb-3"
                          style={{
                            textShadow: "0 0 15px rgba(143,12,33,0.2)",
                          }}
                        >
                          {t.title}
                        </h3>
                        <p className="text-white/50 text-base font-medium mb-5">
                          {t.description}
                        </p>
                        <div className="grid grid-cols-3 gap-3 mb-5">
                          {["Intro / 开头", "Cuerpo / 主体", "Final / 结尾"].map((a, x) => (
                            <div
                              key={x}
                              className="rounded-2xl p-4 text-center transition-all hover:-translate-y-0.5"
                              style={{
                                background: "rgba(143,12,33,0.15)",
                                border: "1px solid rgba(143,12,33,0.3)",
                                boxShadow: "0 0 15px rgba(143,12,33,0.1)",
                              }}
                            >
                              <span className="xd-laca text-sm font-black">{a.split(" / ")[0]}</span>
                              <p className="text-white/30 text-xs mt-2 font-medium">
                                {[t.structure.intro, t.structure.body, t.structure.conclusion][x]}
                              </p>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-2 mb-4">
                          <span className="text-white/25 text-sm font-bold mr-1">
                            {t_1("Conectores", "连接词")}:
                          </span>
                          {t.connectors.map((a, x) => (
                            <button
                              key={x}
                              onClick={() => setRe((l) => l + (l ? " " : "") + a)}
                              className="text-sm px-3 py-1 rounded-lg transition-all hover:scale-105 font-bold"
                              style={{
                                background: "rgba(143,12,33,0.1)",
                                color: "#8f0c21",
                                border: "1px solid rgba(143,12,33,0.15)",
                              }}
                            >
                              {a}
                            </button>
                          ))}
                        </div>
                        <span className="text-white/25 text-sm font-medium">
                          {t_1("Palabras", "词数")}:{" "}
                          <span className="text-white/50 font-bold">{t.wordCount}</span>
                        </span>
                      </div>
                    </Ue1Component>
                    <div
                      className="rounded-3xl overflow-hidden relative"
                      style={{
                        background: "linear-gradient(135deg, rgba(143,12,33,0.08), rgba(0,0,0,0.15))",
                        border: "2px solid rgba(143,12,33,0.2)",
                        boxShadow: "0 0 30px rgba(143,12,33,0.1)",
                      }}
                    >
                      <div
                        className="absolute top-0 left-0 right-0 h-[3px]"
                        style={{
                          background: "linear-gradient(90deg, transparent, #8f0c21, transparent)",
                          boxShadow: "0 0 15px #8f0c21",
                        }}
                      />
                      <div className="p-6 relative">
                        <textarea
                          value={Re}
                          onChange={(a) => setRe(a.target.value)}
                          placeholder={t_1("Escribe tu texto aqui...", "在此写你的文本...")}
                          className="w-full h-52 rounded-2xl p-5 text-white text-base placeholder-white/25 focus:outline-none resize-none leading-relaxed font-medium"
                          style={{
                            background: "rgba(0,0,0,0.3)",
                            border: "2px solid rgba(143,12,33,0.3)",
                            boxShadow: "0 0 30px rgba(143,12,33,0.15), inset 0 0 30px rgba(143,12,33,0.05)",
                          }}
                          onFocus={(a) => {
                            a.target.style.borderColor = "rgba(143,12,33,0.8)";
                            a.target.style.boxShadow =
                              "0 0 40px rgba(143,12,33,0.3), 0 0 80px rgba(143,12,33,0.1), inset 0 0 30px rgba(143,12,33,0.1)";
                          }}
                          onBlur={(a) => {
                            a.target.style.borderColor = "rgba(143,12,33,0.3)";
                            a.target.style.boxShadow =
                              "0 0 30px rgba(143,12,33,0.15), inset 0 0 30px rgba(143,12,33,0.05)";
                          }}
                        />
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-3">
                            <span className="text-white/30 text-sm font-medium">
                              {Re.split(/\s+/).filter(Boolean).length} {t_1("palabras", "词")}
                            </span>
                            <span
                              className="text-xs px-3 py-1 rounded-lg font-bold"
                              style={{
                                background:
                                  remainingTokens === 0 ? "rgba(200,16,46,0.15)" : "rgba(138,90,26,0.1)",
                                color: remainingTokens === 0 ? "#c8102e" : "#8a5a1a",
                                border: `1px solid ${remainingTokens === 0 ? "rgba(200,16,46,0.3)" : "rgba(138,90,26,0.2)"}`,
                              }}
                            >
                              {remainingTokens.toLocaleString()} {t_1("tokens hoy", "tokens今日剩余")}
                            </span>
                          </div>
                          <button
                            onClick={() =>
                              pe(
                                Re,
                                "escritura",
                                setKe,
                                tareaEscrita(Te === "A" ? n?.writing?.optionA : n?.writing?.optionB),
                                contextoEscrita(Te === "A" ? n?.writing?.optionA : n?.writing?.optionB, n?.level),
                              )
                            }
                            disabled={isCorrecting || !Re.trim() || C}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-bold transition-all hover:scale-105 disabled:opacity-40"
                            style={{
                              background: "linear-gradient(135deg, #8f0c21, #8f0c21)",
                              boxShadow: "0 0 40px rgba(143,12,33,0.5), 0 0 80px rgba(143,12,33,0.2)",
                            }}
                          >
                            {isCorrecting ? (
                              <LoaderCircleIcon size={18} className="animate-spin" />
                            ) : (
                              <SparklesIcon size={18} />
                            )}
                            {isCorrecting
                              ? t_1("Corrigiendo...", "批改中...")
                              : t_1("Corregir", "批改")}
                          </button>
                        </div>
                      </div>
                    </div>
                    {Ke && <C_1 data={Ke} />}
                  </>
                );
              })()}
              <Re1Component onNext={onNext} onPrev={onPrev} activeCfg={activeCfg} />
            </WComponent>
          )}
          {j === "monologo" && n.monologue && (
            <WComponent key="monologo" className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: "rgba(143,12,33,0.15)",
                    border: "2px solid rgba(143,12,33,0.25)",
                  }}
                >
                  <MicIcon size={20} className="xd-laca" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">{"Monólogo · 独白"}</h2>
                  <p className="text-white/30 text-xs">
                    {t_1("Elige un tema", "选择一个主题")}
                  </p>
                </div>
              </div>
              {[n.monologue.topic1, n.monologue.topic2].map((t, a) => {
                const x = ["#8f0c21", "#c8102e", "#c8102e"];
                const l = x[a % x.length];
                return (
                  <Ue1Component
                    key={a}
                    className="rounded-3xl overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${l}12, rgba(0,0,0,0.15))`,
                      border: `2px solid ${l}35`,
                      boxShadow: `0 0 25px ${l}20`,
                    }}
                  >
                    <div
                      className="absolute top-0 left-0 right-0 h-[3px]"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${l}, transparent)`,
                        boxShadow: `0 0 10px ${l}60`,
                      }}
                    />
                    <div className="p-6 md:p-8 relative">
                      <div className="flex items-center gap-3 mb-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{
                            background: `${l}12`,
                            border: `1px solid ${l}20`,
                          }}
                        >
                          <MicIcon
                            size={20}
                            style={{
                              color: l,
                            }}
                          />
                        </div>
                        <h3
                          className="text-white font-black text-xl"
                          style={{
                            textShadow: `0 0 10px ${l}15`,
                          }}
                        >
                          {t.title}
                        </h3>
                      </div>
                      <p className="text-white/50 text-base font-medium mb-5">
                        {t.description}
                      </p>
                      <div className="mb-5">
                        <p
                          className="font-bold text-sm mb-3 flex items-center gap-2"
                          style={{
                            color: `${l}60`,
                          }}
                        >
                          <ZapIcon size={12} /> {t_1("Conectores utiles", "有用连接词")}:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {t.connectors.map((d, p) => (
                            <button
                              key={p}
                              onClick={() => q(d)}
                              className="text-sm px-3 py-1.5 rounded-xl transition-all hover:scale-105 font-bold"
                              style={{
                                background: `${l}15`,
                                color: l,
                                border: `1px solid ${l}30`,
                                boxShadow: `0 0 8px ${l}20`,
                              }}
                            >
                              {d}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p
                          className="font-bold text-sm mb-3 flex items-center gap-2"
                          style={{
                            color: `${l}60`,
                          }}
                        >
                          <CircleQuestionMarkIcon size={12} /> {t_1("Preguntas guia", "引导问题")}:
                        </p>
                        <ul className="space-y-2">
                          {t.guideQuestions.map((d, p) => (
                            <li
                              key={p}
                              className="flex items-start gap-3 rounded-xl p-3"
                              style={{
                                background: "rgba(0,0,0,0.1)",
                                border: `1px solid ${l}15`,
                              }}
                            >
                              <div
                                className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0"
                                style={{
                                  background: `${l}20`,
                                  color: l,
                                  boxShadow: `0 0 6px ${l}30`,
                                }}
                              >
                                {p + 1}
                              </div>
                              <span className="text-white/70 text-base font-medium">{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Ue1Component>
                );
              })}
              <OComponent glowColor="#8f0c21" tilt={false}>
                <div className="p-6">
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-100"
                    style={{
                      background: "linear-gradient(90deg, transparent, #8f0c21, transparent)",
                    }}
                  />
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <ZapIcon size={18} className="xd-laca" />{" "}
                    {t_1("Practica tu monologo", "练习你的独白")}
                  </h3>
                  <div className="flex gap-2 mb-5">
                    {["escribir", "grabar"].map((t) => (
                      <button
                        key={t}
                        onClick={() => {
                          setUt(t);
                          setJe("");
                          setQe(null);
                        }}
                        className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 relative overflow-hidden"
                        style={
                          ut === t
                            ? {
                                background: "rgba(143,12,33,0.12)",
                                color: "#8f0c21",
                                border: "1px solid rgba(143,12,33,0.25)",
                              }
                            : {
                                background: "rgba(255,255,255,0.04)",
                                color: "rgba(255,255,255,0.4)",
                                border: "1px solid rgba(255,255,255,0.06)",
                              }
                        }
                      >
                        {t === "escribir" ? <KeyboardIcon size={15} /> : <MicIcon size={15} />}
                        {t === "escribir" ? t_1("Escribir", "写作") : t_1("Grabar", "录音")}
                      </button>
                    ))}
                  </div>
                  {ut === "escribir" ? (
                    <div>
                      <textarea
                        value={Le}
                        onChange={(t) => setLe(t.target.value)}
                        placeholder={t_1("Escribe tu monologo aqui...", "在这里写你的独白...")}
                        className="w-full h-48 rounded-2xl p-5 text-white text-base placeholder-white/25 focus:outline-none resize-none leading-relaxed font-medium"
                        style={{
                          background: "rgba(0,0,0,0.3)",
                          border: "2px solid rgba(143,12,33,0.3)",
                          boxShadow: "0 0 30px rgba(143,12,33,0.15), inset 0 0 30px rgba(143,12,33,0.05)",
                        }}
                        onFocus={(t) => {
                          t.target.style.borderColor = "rgba(143,12,33,0.8)";
                          t.target.style.boxShadow =
                            "0 0 40px rgba(143,12,33,0.3), 0 0 80px rgba(143,12,33,0.1), inset 0 0 30px rgba(143,12,33,0.1)";
                        }}
                        onBlur={(t) => {
                          t.target.style.borderColor = "rgba(143,12,33,0.3)";
                          t.target.style.boxShadow =
                            "0 0 30px rgba(143,12,33,0.15), inset 0 0 30px rgba(143,12,33,0.05)";
                        }}
                      />
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-3">
                          <span className="text-white/30 text-sm font-medium">
                            {Le.split(/\s+/).filter(Boolean).length} {t_1("palabras", "词")}
                          </span>
                          <span
                            className="text-xs px-3 py-1 rounded-lg font-bold"
                            style={{
                              background:
                                remainingTokens === 0 ? "rgba(200,16,46,0.15)" : "rgba(143,12,33,0.1)",
                              color: remainingTokens === 0 ? "#c8102e" : "#8f0c21",
                              border: `1px solid ${remainingTokens === 0 ? "rgba(200,16,46,0.3)" : "rgba(143,12,33,0.2)"}`,
                            }}
                          >
                            {remainingTokens.toLocaleString()} {t_1("tokens hoy", "tokens今日剩余")}
                          </span>
                        </div>
                        <button
                          onClick={() => pe(Le, "monologo", setQe, tareaOral(n?.monologue?.topic1), contextoOral(n?.monologue?.topic1, n?.level))}
                          disabled={isCorrecting || !Le.trim() || C}
                          className="flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-bold transition-all hover:scale-105 disabled:opacity-40"
                          style={{
                            background: "linear-gradient(135deg, #8f0c21, #8f0c21)",
                            boxShadow: "0 0 40px rgba(143,12,33,0.5), 0 0 80px rgba(143,12,33,0.2)",
                          }}
                        >
                          {isCorrecting ? (
                            <LoaderCircleIcon size={18} className="animate-spin" />
                          ) : (
                            <SparklesIcon size={18} />
                          )}
                          {isCorrecting
                            ? t_1("Corrigiendo...", "批改中...")
                            : t_1("Corregir", "批改")}
                        </button>
                        <a className="oe-link" href={`#/examinador-oral?nivel=${encodeURIComponent(n?.level || "")}&tema=${encodeURIComponent(n?.monologue?.topic1?.title || "")}&tarea=${encodeURIComponent(n?.monologue?.topic1?.description || "")}&puntos=${encodeURIComponent(JSON.stringify(n?.monologue?.topic1?.guideQuestions || []))}`}>
                        🎙️ Hacer esta tarea con el examinador · 用考官模拟
                      </a>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex gap-3 mb-4">
                        {Kt ? (
                          <button
                            onClick={() => Et(setKt)}
                            className="flex-1 py-3 rounded-xl font-medium animate-pulse flex items-center justify-center gap-2"
                            style={{
                              background: "rgba(200,16,46,0.2)",
                              color: "#c8102e",
                              border: "2px solid rgba(200,16,46,0.4)",
                              boxShadow: "0 0 30px rgba(200,16,46,0.4)",
                            }}
                          >
                            <div
                              className="w-3 h-3 rounded-full bg-red-400 animate-ping"
                              style={{
                                boxShadow: "0 0 10px #c8102e",
                              }}
                            />{" "}
                            {t_1("Detener", "停止")}
                          </button>
                        ) : (
                          <button
                            onClick={() => zt(setKt, setJe, setQe)}
                            className="flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
                            style={{
                              background: "rgba(143,12,33,0.2)",
                              color: "#8f0c21",
                              border: "2px solid rgba(143,12,33,0.4)",
                              boxShadow: "0 0 25px rgba(143,12,33,0.3)",
                            }}
                          >
                            <MicIcon size={18} /> {t_1("Grabar", "录音")}
                          </button>
                        )}
                      </div>
                      {Je && (
                        <div className="mb-4">
                          <p className="text-white/30 text-xs mb-1">
                            {"Transcripción · 转录"}:
                          </p>
                          <div
                            className="rounded-xl p-4"
                            style={{
                              background: "rgba(0,0,0,0.2)",
                              border: "1px solid rgba(255,255,255,0.05)",
                            }}
                          >
                            <p className="text-white/75 text-sm">{Je}</p>
                          </div>
                          <button
                            onClick={() => pe(Je, "monologo", setQe, tareaOral(n?.monologue?.topic1), contextoOral(n?.monologue?.topic1, n?.level))}
                            disabled={isCorrecting}
                            className="mt-3 flex items-center gap-2 px-5 py-2 rounded-xl text-white text-sm font-medium disabled:opacity-40 transition-all hover:scale-105"
                            style={{
                              background: "linear-gradient(135deg, #8f0c21, #8f0c21)",
                            }}
                          >
                            {isCorrecting ? (
                              <LoaderCircleIcon size={16} className="animate-spin" />
                            ) : (
                              <SparklesIcon size={16} />
                            )}
                            {isCorrecting
                              ? t_1("Corrigiendo...", "批改中...")
                              : t_1("Corregir", "批改")}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  {qe && <C_1 data={qe} />}
                </div>
              </OComponent>
              <Re1Component onNext={onNext} onPrev={onPrev} activeCfg={activeCfg} />
            </WComponent>
          )}
          {j === "interaccion" && n.interaction && (
            <WComponent key="interaccion" className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: "rgba(107,74,43,0.15)",
                    border: "2px solid rgba(107,74,43,0.25)",
                  }}
                >
                  <MessageCircleIcon size={20} className="xd-tinta" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">{"Interacción oral · 口语互动"}</h2>
                  <p className="text-white/30 text-xs">
                    {t_1("Practica con el tutor", "和导师练习")}
                  </p>
                </div>
              </div>
              <OComponent glowColor="#6b4a2b">
                <div className="p-6">
                  <div
                    className="absolute top-0 left-0 right-0 h-[3px] opacity-100"
                    style={{
                      background: "linear-gradient(90deg, transparent, #6b4a2b, transparent)",
                      boxShadow: "0 0 15px #6b4a2b",
                    }}
                  />
                  <div className="flex items-center gap-2 mb-4">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{
                        background: "rgba(107,74,43,0.2)",
                        border: "1px solid rgba(107,74,43,0.3)",
                        boxShadow: "0 0 10px rgba(107,74,43,0.3)",
                      }}
                    >
                      <LightbulbIcon size={18} className="xd-tinta" />
                    </div>
                    <h3
                      className="text-white font-black text-lg"
                      style={{
                        textShadow: "0 0 15px rgba(107,74,43,0.4)",
                      }}
                    >
                      {"Situación · 情境"}
                    </h3>
                  </div>
                  <p
                    className="text-white/80 text-base leading-relaxed font-medium"
                    style={{
                      textShadow: "0 0 10px rgba(107,74,43,0.1)",
                    }}
                  >
                    {n.interaction.situation}
                  </p>
                </div>
              </OComponent>
              {n.interaction.questions.map((t, a) => (
                <OComponent key={a} glowColor="#6b4a2b">
                  <div className="p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black shrink-0"
                        style={{
                          background: "rgba(107,74,43,0.2)",
                          color: "#6b4a2b",
                          border: "1px solid rgba(107,74,43,0.35)",
                          boxShadow: "0 0 15px rgba(107,74,43,0.3)",
                        }}
                      >
                        {a + 1}
                      </span>
                      <h4
                        className="text-white font-bold text-base leading-relaxed flex-1"
                        style={{
                          textShadow: "0 0 10px rgba(107,74,43,0.2)",
                        }}
                      >
                        {t.question}
                      </h4>
                    </div>
                    <div
                      className="rounded-xl p-4 mb-4"
                      style={{
                        background: "rgba(0,0,0,0.25)",
                        border: "1px solid rgba(107,74,43,0.15)",
                        boxShadow: "0 0 15px rgba(107,74,43,0.05)",
                      }}
                    >
                      <p className="xd-tinta text-xs mb-1 font-bold uppercase tracking-wider">
                        {t_1("Ayuda / 帮助", "帮助")}:
                      </p>
                      <p className="text-white/65 text-base font-medium">{t.help}</p>
                    </div>
                    <div>
                      <p className="xd-tinta text-xs mb-2 font-bold uppercase tracking-wider">
                        {"Frases útiles · 有用的句子"}:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {t.usefulPhrases.map((x, l) => {
                          const d = ["#6b4a2b", "#6b4a2b", "#6b4a2b", "#6b4a2b"];
                          const p = d[l % d.length];
                          return (
                            <button
                              key={l}
                              onClick={() => q(x)}
                              className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl transition-all hover:scale-105 font-bold"
                              style={{
                                background: `${p}15`,
                                color: p,
                                border: `1px solid ${p}30`,
                                boxShadow: `0 0 8px ${p}20`,
                              }}
                            >
                              <Volume2Icon size={12} /> {x}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </OComponent>
              ))}
              <OComponent glowColor="#6b4a2b" tilt={false}>
                <div className="p-6">
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-100"
                    style={{
                      background: "linear-gradient(90deg, transparent, #6b4a2b, transparent)",
                    }}
                  />
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <ZapIcon size={18} className="xd-tinta" />{" "}
                    {t_1("Practica la interaccion oral", "练习口语互动")}
                  </h3>
                  <div className="flex gap-2 mb-5">
                    {["escribir", "grabar"].map((t) => (
                      <button
                        key={t}
                        onClick={() => {
                          setJt(t);
                          setEt("");
                          setTt(null);
                        }}
                        className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2"
                        style={
                          jt === t
                            ? {
                                background: "rgba(107,74,43,0.12)",
                                color: "#6b4a2b",
                                border: "1px solid rgba(107,74,43,0.25)",
                              }
                            : {
                                background: "rgba(255,255,255,0.04)",
                                color: "rgba(255,255,255,0.4)",
                                border: "1px solid rgba(255,255,255,0.06)",
                              }
                        }
                      >
                        {t === "escribir" ? <KeyboardIcon size={15} /> : <MicIcon size={15} />}
                        {t === "escribir" ? t_1("Escribir", "写作") : t_1("Grabar", "录音")}
                      </button>
                    ))}
                  </div>
                  {jt === "escribir" ? (
                    <div>
                      <textarea
                        value={Fe}
                        onChange={(t) => setFe(t.target.value)}
                        placeholder={t_1("Escribe tus respuestas aqui...", "在这里写你的回答...")}
                        className="w-full h-48 rounded-2xl p-5 text-white text-base placeholder-white/25 focus:outline-none resize-none leading-relaxed font-medium"
                        style={{
                          background: "rgba(0,0,0,0.3)",
                          border: "2px solid rgba(107,74,43,0.3)",
                          boxShadow: "0 0 30px rgba(107,74,43,0.15), inset 0 0 30px rgba(107,74,43,0.05)",
                        }}
                        onFocus={(t) => {
                          t.target.style.borderColor = "rgba(107,74,43,0.8)";
                          t.target.style.boxShadow =
                            "0 0 40px rgba(107,74,43,0.3), 0 0 80px rgba(107,74,43,0.1), inset 0 0 30px rgba(107,74,43,0.1)";
                        }}
                        onBlur={(t) => {
                          t.target.style.borderColor = "rgba(107,74,43,0.3)";
                          t.target.style.boxShadow =
                            "0 0 30px rgba(107,74,43,0.15), inset 0 0 30px rgba(107,74,43,0.05)";
                        }}
                      />
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-3">
                          <span className="text-white/30 text-xs">
                            {Fe.split(/\s+/).filter(Boolean).length} {t_1("palabras", "词")}
                          </span>
                          <span
                            className="text-[11px] px-2 py-0.5 rounded-lg"
                            style={{
                              background:
                                remainingTokens === 0 ? "rgba(200,16,46,0.15)" : "rgba(107,74,43,0.1)",
                              color: remainingTokens === 0 ? "#c8102e" : "#6b4a2b",
                              border: `1px solid ${remainingTokens === 0 ? "rgba(200,16,46,0.3)" : "rgba(107,74,43,0.2)"}`,
                            }}
                          >
                            {remainingTokens.toLocaleString()} {t_1("tokens hoy", "tokens今日剩余")}
                          </span>
                        </div>
                        <button
                          onClick={() => pe(Fe, "interaccion", setTt, n?.interaction?.situation)}
                          disabled={isCorrecting || !Fe.trim() || C}
                          className="flex items-center gap-2 px-5 py-2 rounded-xl text-white text-sm font-medium disabled:opacity-40 transition-all hover:scale-105"
                          style={{
                            background: "linear-gradient(135deg, #8f0c21, #8f0c21)",
                            boxShadow: "0 0 20px rgba(143,12,33,0.25)",
                          }}
                        >
                          {isCorrecting ? (
                            <LoaderCircleIcon size={16} className="animate-spin" />
                          ) : (
                            <SparklesIcon size={16} />
                          )}
                          {isCorrecting
                            ? t_1("Corrigiendo...", "批改中...")
                            : t_1("Corregir", "批改")}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex gap-3 mb-4">
                        {es ? (
                          <button
                            onClick={() => Et(setEs)}
                            className="flex-1 py-3 rounded-xl font-medium animate-pulse flex items-center justify-center gap-2"
                            style={{
                              background: "rgba(200,16,46,0.2)",
                              color: "#c8102e",
                              border: "2px solid rgba(200,16,46,0.4)",
                              boxShadow: "0 0 30px rgba(200,16,46,0.4)",
                            }}
                          >
                            <div
                              className="w-3 h-3 rounded-full bg-red-400 animate-ping"
                              style={{
                                boxShadow: "0 0 10px #c8102e",
                              }}
                            />{" "}
                            {t_1("Detener", "停止")}
                          </button>
                        ) : (
                          <button
                            onClick={() => zt(setEs, setEt, setTt)}
                            className="flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
                            style={{
                              background: "rgba(107,74,43,0.2)",
                              color: "#6b4a2b",
                              border: "2px solid rgba(107,74,43,0.4)",
                              boxShadow: "0 0 25px rgba(107,74,43,0.3)",
                            }}
                          >
                            <MicIcon size={18} /> {t_1("Grabar respuesta", "录制回答")}
                          </button>
                        )}
                      </div>
                      {et && (
                        <div className="mb-4">
                          <p className="text-white/30 text-xs mb-1">
                            {"Transcripción · 转录"}:
                          </p>
                          <div
                            className="rounded-xl p-4"
                            style={{
                              background: "rgba(0,0,0,0.2)",
                              border: "1px solid rgba(255,255,255,0.05)",
                            }}
                          >
                            <p className="text-white/75 text-sm">{et}</p>
                          </div>
                          <button
                            onClick={() => pe(et, "interaccion", setTt, n?.interaction?.situation)}
                            disabled={isCorrecting}
                            className="mt-3 flex items-center gap-2 px-5 py-2 rounded-xl text-white text-sm font-medium disabled:opacity-40 transition-all hover:scale-105"
                            style={{
                              background: "linear-gradient(135deg, #8f0c21, #8f0c21)",
                            }}
                          >
                            {isCorrecting ? (
                              <LoaderCircleIcon size={16} className="animate-spin" />
                            ) : (
                              <SparklesIcon size={16} />
                            )}
                            {isCorrecting
                              ? t_1("Corrigiendo...", "批改中...")
                              : t_1("Corregir", "批改")}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  {tt && <C_1 data={tt} />}
                </div>
              </OComponent>
              <div className="flex flex-col items-center gap-4 pt-6 pb-8">
                <button
                  onClick={ps}
                  className="relative flex items-center gap-3 px-10 py-4 rounded-2xl font-bold text-lg transition-all hover:scale-105 overflow-hidden"
                  style={{
                    background: "linear-gradient(135deg, rgba(138,90,26,0.2), rgba(168,116,30,0.2))",
                    border: "1px solid rgba(138,90,26,0.3)",
                    color: "#8a5a1a",
                    boxShadow: "0 0 30px rgba(138,90,26,0.1)",
                  }}
                >
                  <span
                    className="absolute inset-0 animate-pulse rounded-2xl opacity-10"
                    style={{
                      boxShadow: "0 0 40px rgba(138,90,26,0.3)",
                    }}
                  />
                  <AwardIcon size={24} />{" "}
                  <span className="relative">{t_1("Finalizar examen", "完成考试")}</span>{" "}
                  <ChevronRightIcon size={20} />
                </button>
                <p className="text-white/20 text-xs">
                  {t_1("Ver certificado con todas las calificaciones", "查看所有成绩的证书")}
                </p>
              </div>
            </WComponent>
          )}
        </div>
        {ts && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              perspective: "1600px",
            }}
          >
            <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={() => setTs(false)} />
            <div
              className="relative w-full max-w-2xl rounded-3xl border overflow-hidden"
              style={{
                background: "linear-gradient(135deg, #6b4a2b, #6b4a2b)",
                borderColor: "rgba(138,90,26,0.2)",
                boxShadow: "0 0 60px rgba(138,90,26,0.15), 0 40px 100px rgba(0,0,0,0.5)",
                animation: "modalRiseIn 0.55s cubic-bezier(0.2,0.9,0.25,1)",
              }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-1.5"
                style={{
                  background: "linear-gradient(90deg, #8a5a1a, #8a5a1a, #a8741e)",
                }}
              />
              <div
                className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl"
                style={{
                  background: "rgba(138,90,26,0.08)",
                }}
              />
              <div
                className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full blur-3xl"
                style={{
                  background: "rgba(168,116,30,0.06)",
                }}
              />
              <button
                onClick={() => setTs(false)}
                className="absolute top-4 right-4 p-2 rounded-xl transition-all hover:scale-110 z-10"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  color: "rgba(255,255,255,0.4)",
                }}
              >
                <XIcon size={18} />
              </button>
              <div className="p-8 pt-10 text-center relative">
                <FtComponent show={U >= 60} />
                <div
                  className="relative w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-5"
                  style={{
                    perspective: "600px",
                  }}
                >
                  <div
                    className="absolute -inset-2 rounded-full border pointer-events-none"
                    style={{
                      borderColor: "rgba(138,90,26,0.25)",
                      animation: "ringOrbit 6s linear infinite",
                    }}
                  />
                  <div
                    className="relative w-full h-full rounded-full flex items-center justify-center"
                    style={{
                      background: "linear-gradient(135deg, rgba(138,90,26,0.2), rgba(168,116,30,0.1))",
                      border: "2px solid rgba(138,90,26,0.3)",
                      boxShadow: "0 0 40px rgba(138,90,26,0.15)",
                      animation: "trophySpinIn 0.9s cubic-bezier(0.2,0.9,0.25,1)",
                    }}
                  >
                    <TrophyIcon size={40} className="xd-oro" />
                    <div
                      className="absolute inset-0 rounded-full animate-pulse opacity-20"
                      style={{
                        boxShadow: "0 0 30px rgba(138,90,26,0.4)",
                      }}
                    />
                  </div>
                </div>
                <h2 className="text-3xl font-bold text-white mb-1">
                  {t_1("Certificado de Practica", "练习证书")}
                </h2>
                <p className="text-white/35 text-sm mb-2">
                  {n.level} - {n.theme}
                </p>
                <div
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-mono mb-6"
                  style={{
                    background: "rgba(138,90,26,0.1)",
                    border: "1px solid rgba(138,90,26,0.2)",
                    color: "#8a5a1a",
                  }}
                >
                  <StarIcon size={10} /> {t_1("Evaluacion completada", "评估已完成")}
                </div>
                <div
                  className="inline-flex items-center gap-4 px-8 py-5 rounded-2xl mb-6"
                  style={{
                    background: `linear-gradient(135deg, ${ge(U).bg.split(" ")[0].replace("from-", "").replace("/20", "/15")}, rgba(255,255,255,0.02))`,
                    border: `1px solid ${ge(U).border.replace("border-", "").replace("/20", "/15")}`,
                  }}
                >
                  <div className="text-left">
                    <p className="text-white/35 text-xs">
                      {t_1("Calificacion Global", "总分")}
                    </p>
                    <p className={`text-5xl font-bold ${ge(U).color}`}>
                      {U}
                      <span className="text-xl text-white/25">/100</span>
                    </p>
                  </div>
                  <div className="h-12 w-px bg-white/10" />
                  <div className="text-left">
                    <p className={`text-lg font-bold ${ge(U).color}`}>{ge(U).label}</p>
                    <p className="text-white/25 text-xs">{ge(U).labelCn}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                  {Be.map((t, a) => (
                    <div
                      key={a}
                      className="rounded-xl p-4 transition-all hover:-translate-y-0.5"
                      style={{
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        animation: `modalRiseIn 0.5s cubic-bezier(0.2,0.9,0.25,1) ${0.15 + a * 0.07}s backwards`,
                      }}
                    >
                      <t.icon size={18} className={`${t.color} mx-auto mb-2`} />
                      <p className="text-white/50 text-xs mb-1">{t.name}</p>
                      <div className="flex items-center justify-center gap-1">
                        <span className={`text-xl font-bold ${t.color}`}>{t.score}</span>
                        <span className="text-white/15 text-xs">/100</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mt-2">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${t.score}%`,
                            background:
                              t.score >= 75
                                ? "#2e6b3f"
                                : t.score >= 60
                                  ? "#6b4a2b"
                                  : t.score >= 40
                                    ? "#a8741e"
                                    : "#c8102e",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div
                  className="rounded-xl p-4"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <div className="flex items-center gap-2 justify-center mb-2">
                    <CrownIcon size={16} className="xd-oro" />
                    <TrendingUpIcon size={16} className="xd-ok" />
                  </div>
                  <p className="text-white/45 text-sm">
                    {U >= 75
                      ? t_1("Excelente trabajo! Estas muy preparado.", "出色的工作！你已经非常准备好了。")
                      : U >= 60
                        ? t_1("Buen progreso! Sigue practicando.", "不错的进步！继续练习。")
                        : t_1(
                            "No te rindas! La practica constante te llevara al exito.",
                            "不要放弃！坚持练习会带你走向成功。",
                          )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
        {h && <BsComponent onClose={() => setH(false)} />}
      </StarfieldBackground>
    )
  );
}
function Re1Component({ onNext, onPrev }) {
  return (
    <div className="xd-pasos gm-no-adapt">
      <button type="button" onClick={onPrev} className="ofx-btn xd-paso-ant">
        <ChevronLeftIcon size={18} aria-hidden="true" /> Anterior · 上一步
      </button>
      <button type="button" onClick={onNext} className="ofx-btn ofx-btn-laca">
        Siguiente · 下一步 <ChevronRightIcon size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
export { WaComponent as default };
