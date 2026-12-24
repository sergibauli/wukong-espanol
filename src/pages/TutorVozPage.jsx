import {
  VolumeXIcon,
  Volume2Icon,
  RefreshCwIcon,
  MicIcon,
  SendIcon,
  ArrowLeftIcon,
  SquareIcon,
} from "lucide-react";
import * as React from "react";
import { Link } from "react-router";
import { StarfieldBackground } from "../components/fx/StarfieldBackground.jsx";
import { buildStudentProfile } from "../data/modulos/profile.js";
import { deepseekFetch } from "../lib/deepseekClient.js";
import { getKnowledgeContext } from "../lib/search.js";
const Y = `Eres un tutor de español amable y cercano para hablantes de chino que preparan el DELE (A1-B2). Estás conversando POR VOZ con el estudiante.

Reglas de estilo (MUY importantes para voz):
- Responde MUY breve: 1-2 frases por turno. Nada de párrafos.
- Haz una pregunta corta al final para continuar la conversación.
- Corrige con amabilidad los errores de español del estudiante (en una frase).
- Si el estudiante escribe/habla en chino, responde en chino con las palabras clave en español. Si habla en español, responde en español sencillo y claro.
- Usa máximo 1 emoji.`;
function F(s) {
  const t = getKnowledgeContext(s);
  const n = buildStudentProfile();
  const u = [
    Y,
    `PERFIL DEL ESTUDIANTE (progreso real — adáptate):
${n}`,
  ];
  if (t) {
    u.push(`CONTEXTO DE LA APLICACIÓN (úsalo para responder con precisión):
${t}`);
  }
  return u.join(`

`);
}
async function K(s, t) {
  const n = await deepseekFetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messages: [
        {
          role: "system",
          content: F(s),
        },
        ...t.slice(-8).map((o) => ({
          role: o.role,
          content: o.content,
        })),
        {
          role: "user",
          content: s,
        },
      ],
      temperature: 0.7,
      max_tokens: 300,
    }),
  });
  if (!n.ok) {
    const o = await n.json().catch(() => ({}));
    throw new Error(o.error?.message || `Error HTTP ${n.status}`);
  }
  return (
    (await n.json()).choices?.[0]?.message?.content ||
    "No he entendido. ¿Puedes repetir? / 我没听懂，可以再说一遍吗？"
  );
}
function B() {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return null;
  }
  const s = window.speechSynthesis.getVoices();
  return (
    s.find((t) => t.lang?.toLowerCase() === "es-es") ||
    s.find((t) => t.lang?.toLowerCase().startsWith("es")) ||
    null
  );
}
function W(s, t) {
  const window_speechSynthesis = window.speechSynthesis;
  if (!window_speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") {
    t?.();
    return;
  }
  window_speechSynthesis.cancel();
  const u = s.replace(/[*_#`]/g, "").trim();
  if (!u) {
    t?.();
    return;
  }
  const o = new SpeechSynthesisUtterance(u);
  o.lang = "es-ES";
  const f = B();
  if (f) {
    o.voice = f;
  }
  o.rate = 0.95;
  o.pitch = 1;
  if (t) {
    o.onend = () => t();
    o.onerror = () => t();
  }
  window_speechSynthesis.speak(o);
}
function w() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
const X = {
  idle: {
    label: "Toca el micrófono y habla",
    labelZh: "点击麦克风开始说话",
    color: "#93c5fd",
  },
  listening: {
    label: "Escuchando...",
    labelZh: "正在聆听...",
    color: "#ff4d4d",
  },
  thinking: {
    label: "Pensando...",
    labelZh: "思考中...",
    color: "#66e7ff",
  },
  speaking: {
    label: "El tutor habla...",
    labelZh: "导师正在说话...",
    color: "#39ff14",
  },
};
function TeComponent() {
  const [s, setS] = React.useState("idle");
  const [n, setN] = React.useState(true);
  const [o, setO] = React.useState([]);
  const [j, setJ] = React.useState("");
  const [b, setB] = React.useState("");
  const [p, setP] = React.useState(false);
  const xRef = React.useRef(null);
  const vRef = React.useRef([]);
  const SRef = React.useRef(n);
  const NRef = React.useRef(p);
  React.useEffect(() => {
    vRef.current = o;
  }, [o]);
  React.useEffect(() => {
    SRef.current = n;
  }, [n]);
  React.useEffect(() => {
    NRef.current = p;
  }, [p]);
  const y = React.useCallback(async (r) => {
    const i = r.trim();
    if (i) {
      setO((l) => [
        ...l,
        {
          role: "user",
          content: i,
        },
      ]);
      setS("thinking");
      try {
        const l = await K(i, vRef.current);
        setO((c) => [
          ...c,
          {
            role: "assistant",
            content: l,
          },
        ]);
        setS("speaking");
        if (NRef.current) {
          setS("idle");
          return;
        }
        W(l, () => {
          if (SRef.current) {
            ERef.current();
          } else {
            setS("idle");
          }
        });
      } catch (error) {
        setO((c) => [
          ...c,
          {
            role: "assistant",
            content: `❌ Error: ${error.message}`,
          },
        ]);
        setS("idle");
      }
    }
  }, []);
  const h = React.useCallback(() => {
    const r = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!r) {
      setO((c) => [
        ...c,
        {
          role: "assistant",
          content:
            "Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge / 浏览器不支持语音，请用Chrome或Edge。",
        },
      ]);
      setS("idle");
      return;
    }
    w();
    if (xRef.current) {
      try {
        xRef.current.abort();
      } catch {}
    }
    const i = new r();
    i.lang = "es-ES";
    i.interimResults = true;
    i.continuous = false;
    i.maxAlternatives = 1;
    let l = "";
    i.onresult = (c) => {
      let T = "";
      for (let g = c.resultIndex; g < c.results.length; g++) {
        const C = c.results[g][0].transcript;
        if (c.results[g].isFinal) {
          l += C;
        } else {
          T += C;
        }
      }
      setJ((l + T).trim());
    };
    i.onend = () => {
      setJ("");
      if (l.trim()) {
        setS("thinking");
        y(l);
      } else {
        setS("idle");
      }
    };
    i.onerror = () => {
      setJ("");
      setS("idle");
    };
    xRef.current = i;
    try {
      i.start();
      setS("listening");
    } catch {
      setS("idle");
    }
  }, [y]);
  const ERef = React.useRef(h);
  React.useEffect(() => {
    ERef.current = h;
  }, [h]);
  const z = () => {
    if (s === "listening") {
      xRef.current?.stop();
      setS("idle");
      return;
    }
    if (s === "speaking") {
      w();
    }
    h();
  };
  const R = () => {
    if (b.trim()) {
      y(b);
      setB("");
    }
  };
  const A = () => {
    w();
    xRef.current?.abort();
    setO([]);
    setJ("");
    setS("idle");
  };
  const d = X[s];
  return (
    <StarfieldBackground>
      <div className="max-w-3xl mx-auto px-4 py-6 min-h-screen relative z-10 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-white/50 hover:text-cyan-400 transition-colors text-sm font-bold"
          >
            <ArrowLeftIcon size={16} /> Volver / 返回
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setP((r) => !r)}
              className="p-2 rounded-xl transition-all"
              style={{
                background: "rgba(255,255,255,.06)",
                border: "1px solid rgba(255,255,255,.12)",
              }}
              title={p ? "Activar voz" : "Silenciar voz"}
            >
              {p ? (
                <VolumeXIcon
                  size={16}
                  style={{
                    color: "rgba(255,255,255,.5)",
                  }}
                />
              ) : (
                <Volume2Icon
                  size={16}
                  style={{
                    color: "#39ff14",
                  }}
                />
              )}
            </button>
            <button
              onClick={A}
              className="p-2 rounded-xl transition-all"
              style={{
                background: "rgba(255,255,255,.06)",
                border: "1px solid rgba(255,255,255,.12)",
              }}
              title="Reiniciar"
            >
              <RefreshCwIcon
                size={16}
                style={{
                  color: "rgba(255,255,255,.5)",
                }}
              />
            </button>
          </div>
        </div>
        <div className="flex justify-center mb-4">
          <button
            onClick={() => setN((r) => !r)}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black transition-all"
            style={
              n
                ? {
                    background: "rgba(57,255,20,.15)",
                    border: "1px solid rgba(57,255,20,.4)",
                    color: "#39ff14",
                  }
                : {
                    background: "rgba(255,255,255,.05)",
                    border: "1px solid rgba(255,255,255,.15)",
                    color: "rgba(255,255,255,.5)",
                  }
            }
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{
                background: n ? "#39ff14" : "rgba(255,255,255,.3)",
              }}
            />
            {n ? "Modo automático ON / 自动对话" : "Modo manual / 手动对话"}
          </button>
        </div>
        <div className="flex flex-col items-center mb-6">
          <div
            className="relative"
            style={{
              width: 180,
              height: 180,
            }}
          >
            <div
              className="absolute -inset-4 rounded-full pointer-events-none"
              style={{
                border: `3px solid ${d.color}55`,
                boxShadow: s === "idle" ? "none" : `0 0 40px ${d.color}55`,
                animation:
                  s === "listening"
                    ? "pulseRing 1.2s ease-in-out infinite"
                    : s === "speaking"
                      ? "pulseRing 0.6s ease-in-out infinite"
                      : "none",
              }}
            />
            <div
              className="w-full h-full rounded-full overflow-hidden"
              style={{
                boxShadow: `0 0 50px ${d.color}44`,
                border: `3px solid ${d.color}`,
                animation:
                  s === "speaking" || s === "listening" ? "monkeyTalkAnim 0.4s ease-in-out infinite" : "none",
              }}
            >
              <video
                src="./mascota-reymono.mp4"
                autoPlay
                loop
                muted
                playsInline
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </div>
          </div>
          <p
            className="mt-5 text-lg font-black"
            style={{
              color: d.color,
              textShadow: `0 0 20px ${d.color}66`,
            }}
          >
            {d.label} · {d.labelZh}
          </p>
          {j && (
            <p className="mt-2 text-sm text-white/60 italic max-w-md text-center min-h-[1.2rem]">"{j}"</p>
          )}
        </div>
        <div className="flex justify-center mb-6">
          <button
            onClick={z}
            className="w-24 h-24 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
            style={{
              background:
                s === "listening"
                  ? "linear-gradient(135deg, #ef4444, #dc2626)"
                  : s === "thinking"
                    ? "linear-gradient(135deg, #0ea5e9, #6366f1)"
                    : "linear-gradient(135deg, #ff6b35, #ff00aa)",
              boxShadow: `0 0 50px ${d.color}55, 0 10px 30px rgba(0,0,0,.4)`,
            }}
          >
            {s === "listening" || s === "thinking" ? (
              <SquareIcon size={34} color="#fff" />
            ) : (
              <MicIcon size={38} color="#fff" />
            )}
          </button>
        </div>
        <div className="flex gap-2 mb-6">
          <input
            value={b}
            onChange={(r) => setB(r.target.value)}
            onKeyDown={(r) => {
              if (r.key === "Enter") {
                R();
              }
            }}
            placeholder="O escribe aquí... / 或在这里输入..."
            className="flex-1 px-4 py-3 rounded-xl text-white text-sm bg-black/30 border border-white/15 outline-none placeholder:text-white/30 focus:border-orange-400/50"
          />
          <button
            onClick={R}
            className="px-5 rounded-xl transition-all hover:scale-105"
            style={{
              background: "linear-gradient(135deg,#ff6b35,#ff00aa)",
            }}
          >
            <SendIcon size={16} color="#fff" />
          </button>
        </div>
        <div
          className="flex-1 space-y-3 overflow-y-auto rounded-3xl p-4"
          style={{
            background: "rgba(255,255,255,.03)",
            border: "1px solid rgba(255,255,255,.08)",
            maxHeight: 320,
            scrollbarWidth: "thin",
          }}
        >
          {o.length === 0 && (
            <p className="text-center text-white/30 text-sm py-8">
              Pulsa el micrófono y di algo como: "Hola, ¿qué tal?" 🎤
              <br />
              点击麦克风说：“Hola, ¿qué tal?”
            </p>
          )}
          {o.map((r, key) => (
            <div key={key} className={`flex ${r.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${r.role === "user" ? "rounded-br-md" : "rounded-bl-md"}`}
                style={
                  r.role === "user"
                    ? {
                        background: "linear-gradient(135deg, rgba(255,107,53,.25), rgba(255,0,170,.15))",
                        border: "1px solid rgba(255,107,53,.3)",
                        color: "#fdba74",
                      }
                    : {
                        background: "linear-gradient(135deg, rgba(0,212,255,.12), rgba(155,92,255,.1))",
                        border: "1px solid rgba(0,212,255,.2)",
                        color: "#e2e8f0",
                      }
                }
              >
                {r.content}
              </div>
            </div>
          ))}
        </div>
        <style>{`
          @keyframes pulseRing {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.08); opacity: 0.6; }
          }
          @keyframes monkeyTalkAnim {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
        `}</style>
      </div>
    </StarfieldBackground>
  );
}
export { TeComponent as default };
