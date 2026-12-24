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
  RotateCcwIcon,
  LoaderCircleIcon,
  TypeIcon,
  KeyboardIcon,
  ChevronLeftIcon,
  ArrowLeftRightIcon,
  TrendingUpIcon,
  CrownIcon,
} from "lucide-react";
import * as React from "react";
import { useParams, useSearchParams, Link } from "react-router";
import { BotonImprimir } from "../../components/impresion/BotonImprimir.jsx";
import { u, C as C_1 } from "../../components/CorrectionDisplay.jsx";
import { StarfieldBackground } from "../../components/fx/StarfieldBackground.jsx";
import { GRAMMAR_TOPICS } from "../../data/gramatica.js";
import { a } from "../../lib/exams-loader.js";
import { useLanguage } from "../../lib/i18n.jsx";
import "../../data/generated-content.js";
import "../../styles/v14-fix-examenes.css";
import { MarcoPractica, useAltoBarraApp } from "../../components/examen/SalaExamen.jsx";
import { AudicionPractica, LecturaPractica } from "../../components/examen/PracticaExamen.jsx";
import { clavePractica } from "../../lib/vocesDele.js";
import {
  pararAudioExamen,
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
// Calla la voz del navegador y el audio del examen
function ie() {
  de()?.cancel();
  pararAudioExamen();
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
function WComponent({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}
function OComponent({ children, className = "" }) {
  return (
    <section className={`relative ${className}`}>
      <div className="exs-tarjeta">{children}</div>
    </section>
  );
}
function Ue1Component({ children, className = "" }) {
  return <div className={`relative exs-tarjeta ${className}`}>{children}</div>;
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
  // ?p=lectura abre directamente esa prueba (enlaces de la estantería de rollos)
  const [consulta] = useSearchParams();
  const [j, setJ] = React.useState(() => (Ne.includes(consulta.get("p")) ? consulta.get("p") : "vocabulario"));
  const [z, setZ] = React.useState({});
  const [A, setA] = React.useState({});
  const [B, setB] = React.useState(false);
  const [Y, setY] = React.useState({});
  const [$, set$] = React.useState(false);
  const [T, setT] = React.useState([]);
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
  const salaRef = React.useRef(null);
  useAltoBarraApp(salaRef, n);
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
    x.rate = 1;
    const l = rt(0);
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
        <style
          dangerouslySetInnerHTML={{
            __html: `
        @keyframes iconBounce { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
        @keyframes pulseGlow { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
        @keyframes shake { 0% { transform: translateX(0); } 25% { transform: translateX(-5px); } 50% { transform: translateX(5px); } 75% { transform: translateX(-5px); } 100% { transform: translateX(0); } }
        @keyframes flashGreen { 0% { background: rgba(46,107,63,0); } 50% { background: rgba(46,107,63,0.2); } 100% { background: rgba(46,107,63,0); } }
        @keyframes confettiFly { 0% { transform: translate(-50%, -50%) rotate(0deg) scale(1); opacity: 1; } 100% { transform: translate(calc(-50% + var(--tx, 0px)), calc(-50% + var(--ty, -200px))) rotate(var(--tr, 360deg)) scale(0); opacity: 0; } }
        @keyframes trophySpinIn { 0% { transform: rotateY(-540deg) scale(0.3); opacity: 0; } 60% { opacity: 1; } 100% { transform: rotateY(0deg) scale(1); opacity: 1; } }
        @keyframes modalRiseIn { from { opacity: 0; transform: perspective(1400px) translateY(60px) rotateX(14deg) scale(0.94); } to { opacity: 1; transform: perspective(1400px) translateY(0) rotateX(0deg) scale(1); } }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
      `,
          }}
        />
        <div className="sx" ref={salaRef}>
          <MarcoPractica
            codigo={n.id >= 1000 ? `${n.level} · Propio ${n.id - 999}` : `${n.level} · ${n.id}`}
            tema={n.theme}
            volverA={`/examenes-nivel/${De}`}
            activa={j}
            onSeccion={setJ}
            secciones={Ne.map((id) => {
              const [es, zh] = It[id].label.split(" · ");
              return { id, es, zh, Icono: It[id].icon };
            })}
          >
            <BotonImprimir fuente={{ tipo: "practica", examen: n }} compacto etiqueta="PDF" />
          </MarcoPractica>
          <div className="sx-sala">
          {j === "lectura" && n.reading && (
            <>
              <LecturaPractica
                lectura={n.reading}
                respuestas={z}
                comprobadas={A}
                onResponder={(pregunta, opcion) => {
                  registrarUnaVez("lectura", n?.level, pregunta, opcion);
                  setZ((v) => ({ ...v, [pregunta.id]: opcion }));
                }}
                onComprobar={(id) => setA((v) => ({ ...v, [id]: true }))}
                onReintentar={() => {
                  setZ({});
                  setA({});
                }}
              />
              <Re1Component onNext={onNext} onPrev={onPrev} />
            </>
          )}
          {j === "audicion" && n.listening && (
            <>
              <AudicionPractica
                audicion={n.listening}
                claveVoces={clavePractica(level, n.id)}
                respuestas={Y}
                corregida={$}
                onResponder={(pregunta, opcion) => {
                  registrarUnaVez("audicion", n?.level, pregunta, opcion);
                  setY((v) => ({ ...v, [pregunta.id]: opcion }));
                }}
                onCorregir={() => set$(true)}
                onReintentar={() => {
                  set$(false);
                  setY({});
                }}
              />
              <Re1Component onNext={onNext} onPrev={onPrev} />
            </>
          )}
          <div className="exam-experience">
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
          </div>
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
