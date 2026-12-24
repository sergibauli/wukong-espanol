// v34 · Teatro de diálogos: actores de ópera (cuerpo entero y cabeza) y decorado de seda pintada.
// Todo en SVG. Los degradados compartidos van una sola vez en <TintesTeatro/>.
import * as React from "react";

/** Degradados comunes de los actores (uno por página) */
export function TintesTeatro() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="jp34-t-tela" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" /><stop offset="0.22" stopColor="#fff" stopOpacity="0.16" /><stop offset="0.42" stopColor="#000" stopOpacity="0.12" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0.2" /><stop offset="0.8" stopColor="#000" stopOpacity="0.1" /><stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="jp34-t-baja" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.5" /></linearGradient>
        <linearGradient id="jp34-t-oro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0b8" /><stop offset="0.5" stopColor="#e9b440" /><stop offset="1" stopColor="#9a6b12" /></linearGradient>
        <linearGradient id="jp34-t-manga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf6" /><stop offset="1" stopColor="#d8cbb4" /></linearGradient>
        <radialGradient id="jp34-t-cara" cx="0.5" cy="0.42" r="0.62"><stop offset="0" stopColor="#fff6ec" /><stop offset="0.7" stopColor="#fbe0cc" /><stop offset="1" stopColor="#dba98c" /></radialGradient>
        <radialGradient id="jp34-t-colorete"><stop offset="0" stopColor="#e2486a" stopOpacity="0.85" /><stop offset="1" stopColor="#f08aa0" stopOpacity="0" /></radialGradient>
        <radialGradient id="jp34-t-perla" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fff" /><stop offset="0.6" stopColor="#f3e6cf" /><stop offset="1" stopColor="#a78f66" /></radialGradient>
        <radialGradient id="jp34-t-borla" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ff8a80" /><stop offset="0.5" stopColor="#d81b38" /><stop offset="1" stopColor="#6d0718" /></radialGradient>
        <linearGradient id="jp34-t-pelo" x1="0" x2="1"><stop offset="0" stopColor="#0d0a0c" /><stop offset="0.5" stopColor="#3a3036" /><stop offset="1" stopColor="#0d0a0c" /></linearGradient>
      </defs>
    </svg>
  );
}

const Perla = ({ x, y, r = 3 }) => <circle cx={x} cy={y} r={r} fill="url(#jp34-t-perla)" />;
const Borla = ({ x, y, r = 6 }) => <circle cx={x} cy={y} r={r} fill="url(#jp34-t-borla)" />;

/** Ojos de fénix, cejas y boca (la boca se abre al hablar) */
function Rasgos({ mujer, fiero }) {
  return (
    <>
      {[1, -1].map((s) => (
        <g key={s} transform={s < 0 ? "translate(200 0) scale(-1 1)" : undefined}>
          {!fiero && <ellipse cx="86" cy="82" rx="16" ry="19" fill="url(#jp34-t-colorete)" transform="rotate(14 86 82)" />}
          <path d={mujer ? "M94 67 Q83 60 71 63" : fiero ? "M95 70 Q84 58 70 55 Q80 63 94 73Z" : "M95 66 Q83 58 70 62 Q82 62 95 69.5Z"} fill={mujer ? "none" : "#1b1114"} stroke="#1b1114" strokeWidth={mujer ? 2.6 : 1.6} strokeLinecap="round" />
          <path d="M95 80 Q85 69 70 74 Q80 85 95 80Z" fill="#fffdf8" stroke="#1b1114" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="84.5" cy="77" r="4" fill="#1b1114" /><circle cx="83.4" cy="75.6" r="1.3" fill="#fff" />
        </g>
      ))}
      <path d="M100 80 L97.5 91 Q100 93.5 102.5 91" fill="none" stroke="#b9775f" strokeWidth="1.8" strokeLinecap="round" />
      <path className="jp34-actor__boca" d="M89 98.5 Q95 98.5 100 100.5 Q105 98.5 111 98.5 Q100 111 89 98.5Z" fill="#c4122e" />
      <ellipse className="jp34-actor__habla" cx="100" cy="102" rx="6.5" ry="6" fill="#5d0713" stroke="#c4122e" strokeWidth="2.6" />
    </>
  );
}

function CabezaMujer({ tipo }) {
  return (
    <>
      <path d="M58 86 C52 40 76 22 100 22 C124 22 148 40 142 86 C146 108 140 124 132 130 L126 96 L74 96 L68 130 C60 124 54 108 58 86Z" fill="url(#jp34-t-pelo)" />
      <path d="M100 48 C122 48 130 64 129 82 C128 104 114 118 100 118 C86 118 72 104 71 82 C70 64 78 48 100 48Z" fill="url(#jp34-t-cara)" />
      <Rasgos mujer />
      {/* rizos pegados a la frente */}
      <path d="M70 84 C64 58 82 45 100 47 C118 45 136 58 130 84 C128 70 122 60 116 60 C112 66 106 60 100 58 C94 60 88 66 84 60 C78 60 72 70 70 84Z" fill="url(#jp34-t-pelo)" />
      <path d="M100 62 l3.4 4.6 -3.4 4.6 -3.4 -4.6Z" fill="#c4122e" />
      {tipo % 2 === 0 ? (
        <>
          <path d="M60 58 C62 24 82 8 100 4 C118 8 138 24 140 58 C126 44 114 41 100 41 C86 41 74 44 60 58Z" fill="url(#jp34-t-oro)" stroke="#7a5210" strokeWidth="1.2" />
          {[[74, 38, -34], [87, 27, -14], [100, 23, 0], [113, 27, 14], [126, 38, 34]].map(([x, y, g]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${g})`}><path d="M0 -11 C7 -6 7 5 0 9 C-7 5 -7 -6 0 -11Z" fill="#1b83a6" stroke="#fff0b8" strokeWidth="1.3" /><circle r="2.6" cy="-1" fill="#ffe08a" /></g>
          ))}
          <Borla x={72} y={17} r={7} /><Borla x={86} y={6} r={7.5} /><Borla x={100} y={1} r={8} /><Borla x={114} y={6} r={7.5} /><Borla x={128} y={17} r={7} />
          {[64, 73, 82, 91, 100, 109, 118, 127, 136].map((x) => <Perla key={x} x={x} y={52 - 9 * Math.cos((x - 100) / 27)} r={2.7} />)}
        </>
      ) : (
        <>
          <ellipse cx="100" cy="20" rx="27" ry="18" fill="url(#jp34-t-pelo)" />
          <path d="M66 46 C78 30 122 30 134 46" fill="none" stroke="url(#jp34-t-oro)" strokeWidth="5" strokeLinecap="round" />
          {[[128, 30, "#e2486a"], [140, 44, "#f7b7c4"], [116, 20, "#f7b7c4"]].map(([x, y, c]) => (
            <g key={x}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - 6} rx="4.6" ry="6.4" fill={c} stroke="#7d0a1c" strokeWidth="0.6" transform={`rotate(${a} ${x} ${y})`} />)}<circle cx={x} cy={y} r="3" fill="#ffe08a" /></g>
          ))}
          <path d="M54 26 L96 14" stroke="url(#jp34-t-oro)" strokeWidth="3.4" strokeLinecap="round" /><Perla x={53} y={26} r={5} />
        </>
      )}
      {[60, 140].map((x) => (
        <g key={x}><path d={`M${x} 60 V112`} stroke="#e9b440" strokeWidth="1.2" />{[70, 80, 90, 100].map((y) => <Perla key={y} x={x} y={y} />)}<path d={`M${x - 4} 108 h8 l1.4 20 h-10.8Z`} fill="url(#jp34-t-borla)" /></g>
      ))}
    </>
  );
}

function CabezaHombre({ tipo }) {
  const barba = tipo % 3 === 1, fiero = tipo % 3 === 2;
  return (
    <>
      <path d="M100 42 C124 42 132 60 131 82 C130 106 115 120 100 120 C85 120 70 106 69 82 C68 60 76 42 100 42Z" fill="url(#jp34-t-cara)" />
      <ellipse cx="68" cy="84" rx="5" ry="9" fill="#eab99c" /><ellipse cx="132" cy="84" rx="5" ry="9" fill="#eab99c" />
      {fiero && (
        <>
          <path d="M100 44 C124 44 131 60 131 82 C130 106 115 120 100 120 C85 120 70 106 69 82 C69 60 76 44 100 44Z" fill="#c4122e" />
          <path d="M100 48 L107 72 L102 92 H98 L93 72Z" fill="#fff6ec" />
          {[1, -1].map((s) => (
            <g key={s} transform={s < 0 ? "translate(200 0) scale(-1 1)" : undefined}>
              <path d="M96 84 Q82 62 66 62 Q68 88 84 90 Q92 90 96 84Z" fill="#fff6ec" /><path d="M94 70 Q80 50 68 52 Q74 64 92 75Z" fill="#141014" />
              <path d="M94 96 Q80 94 74 106 Q84 114 94 108Z" fill="#fff6ec" stroke="#141014" strokeWidth="1.6" />
            </g>
          ))}
        </>
      )}
      <Rasgos fiero={fiero} />
      {barba && (
        <g fill="url(#jp34-t-pelo)"><path d="M84 97 Q100 90 116 97 L114 101 Q100 95 86 101Z" /><path d="M70 92 Q68 130 76 158 Q82 130 80 100Z" /><path d="M130 92 Q132 130 124 158 Q118 130 120 100Z" /><path d="M88 110 Q100 106 112 110 Q114 150 100 184 Q86 150 88 110Z" /></g>
      )}
      {barba ? (
        <>
          <path d="M66 62 C64 24 78 4 100 2 C122 4 136 24 134 62 C120 52 80 52 66 62Z" fill="#17395e" /><path d="M66 62 C64 24 78 4 100 2 C122 4 136 24 134 62 C120 52 80 52 66 62Z" fill="url(#jp34-t-tela)" />
          <path d="M66 62 C80 50 120 50 134 62 L133 52 C120 42 80 42 67 52Z" fill="url(#jp34-t-oro)" />
          <path d="M100 10 V40 M86 16 C90 26 90 34 84 42 M114 16 C110 26 110 34 116 42" stroke="#e9b440" strokeWidth="2.4" fill="none" />
        </>
      ) : (
        <>
          {/* gorro de magistrado con alas */}
          <path d="M66 48 C40 40 22 40 8 46 C14 58 40 58 66 56Z M134 48 C160 40 178 40 192 46 C186 58 160 58 134 56Z" fill="#141014" stroke="#e9b440" strokeWidth="1.8" />
          <path d="M72 38 C72 8 88 -2 100 -2 C112 -2 128 8 128 38Z" fill="#1d171c" /><path d="M72 38 C72 8 88 -2 100 -2 C112 -2 128 8 128 38Z" fill="url(#jp34-t-tela)" />
          <path d="M65 62 C64 42 74 32 100 32 C126 32 136 42 135 62 C120 52 80 52 65 62Z" fill="#141014" /><path d="M66 61 C80 51 120 51 134 61" fill="none" stroke="url(#jp34-t-oro)" strokeWidth="4" />
          <rect x="91" y="35" width="18" height="13" rx="4" fill={fiero ? "#c4122e" : "#2f9a6a"} stroke="url(#jp34-t-oro)" strokeWidth="2.4" />
        </>
      )}
    </>
  );
}

/** Solo la cabeza (para el guion y los bocadillos) */
export function Cabeza({ actor }) {
  return (
    <span className="jp34-cabeza" style={{ "--c": actor?.color }} aria-hidden="true">
      <svg viewBox="44 -8 112 138">{actor?.mujer ? <CabezaMujer tipo={actor.tipo} /> : <CabezaHombre tipo={actor?.tipo || 0} />}</svg>
    </span>
  );
}

const TUNICA = "M100 122 C74 122 58 132 54 158 C50 200 40 250 30 292 Q100 314 170 292 C160 250 150 200 146 158 C142 132 126 122 100 122Z";
const MANGA = "M66 134 C40 142 20 182 22 224 L58 230 C62 204 74 182 84 166Z";

/** Actor de cuerpo entero: túnica bordada, mangas de agua y tocado. `habla` mueve la boca y levanta la manga. */
export function Actor({ actor, habla = false }) {
  const { mujer, tipo, color } = actor;
  const manga = (
    <>
      <path d={MANGA} fill={color} /><path d={MANGA} fill="url(#jp34-t-tela)" />
      <path d="M22 214 L59 220 L58 230 L22 224Z" fill="url(#jp34-t-oro)" />
      <path d="M22 224 L58 230 C58 250 56 262 52 274 C40 280 26 276 14 266 C20 252 22 240 22 224Z" fill="url(#jp34-t-manga)" /><path d="M34 228 C34 246 30 260 26 272 M46 230 C46 248 44 262 40 276" stroke="#bba98a" strokeWidth="1.4" fill="none" />
    </>
  );
  return (
    <svg className={`jp34-actor${habla ? " is-habla" : ""}`} viewBox="0 -12 200 336" aria-hidden="true">
      <ellipse cx="100" cy="312" rx="82" ry="10" fill="#000" opacity="0.42" />
      <path d="M72 296 h22 v14 h-28 q-2 -10 6 -14Z M106 296 h22 q8 4 6 14 h-28Z" fill="#1a1216" /><path d="M66 308 h28 v5 h-28Z M106 308 h28 v5 h-28Z" fill="#fff" />
      <path d={TUNICA} fill={color} /><path d={TUNICA} fill="url(#jp34-t-tela)" /><path d={TUNICA} fill="url(#jp34-t-baja)" />
      {/* bajo de la túnica: olas (海水江崖) */}
      <path d="M36 268 Q100 290 164 268 L170 292 Q100 314 30 292Z" fill="#143a63" /><path d="M36 268 Q100 290 164 268" stroke="url(#jp34-t-oro)" strokeWidth="3.4" fill="none" /><path d="M31 290 Q100 311 169 290" stroke="url(#jp34-t-oro)" strokeWidth="4" fill="none" />
      {[46, 64, 82, 100, 118, 136, 154].map((x) => { const y = 292 - ((x - 100) / 64) ** 2 * 11; return <g key={x} fill="none" stroke="#fff0b8" strokeWidth="1.5"><path d={`M${x - 8} ${y} a8 8 0 0 1 16 0`} /><path d={`M${x - 4} ${y} a4 4 0 0 1 8 0`} /></g>; })}
      {/* medallón bordado y cinturón con jade */}
      <circle cx="100" cy="238" r="17" fill="none" stroke="url(#jp34-t-oro)" strokeWidth="2.2" /><path d="M100 228 c9 0 11 11 3 13 c-7 1 -8 -8 -2 -8 M91 245 c4 6 14 6 18 0 M88 234 c0 -4 3 -7 6 -8" stroke="url(#jp34-t-oro)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M52 196 Q100 208 148 196 L150 208 Q100 221 50 208Z" fill="url(#jp34-t-oro)" /><rect x="90" y="199" width="20" height="16" rx="4" fill="#2f9a6a" stroke="#fff0b8" strokeWidth="1.6" />
      {/* cuello cruzado */}
      <path d="M84 120 L100 158 L116 120 Q100 128 84 120Z" fill="#fff8ea" /><path d="M80 121 L104 164 M120 121 L96 164" stroke="url(#jp34-t-oro)" strokeWidth="6" strokeLinecap="round" />
      {mujer && (
        <g>{[[62, 142, -34], [78, 156, -14], [100, 163, 0], [122, 156, 14], [138, 142, 34]].map(([x, y, g]) => <g key={x}><path transform={`translate(${x} ${y}) rotate(${g})`} d="M-13 -12 C-14 4 -6 12 0 16 C6 12 14 4 13 -12Z" fill="#fbf1dc" stroke="url(#jp34-t-oro)" strokeWidth="2.6" /><circle cx={x} cy={y} r="4" fill={color} /></g>)}</g>
      )}
      <g className="jp34-actor__brazo">{manga}</g>
      <g transform="translate(200 0) scale(-1 1)"><g className="jp34-actor__brazo jp34-actor__brazo--alza">{manga}</g></g>
      <g className="jp34-actor__cabeza">{mujer ? <CabezaMujer tipo={tipo} /> : <CabezaHombre tipo={tipo} />}</g>
    </svg>
  );
}

/** Telón de fondo: luna, montañas y palacio pintados sobre seda */
export const Decorado = React.memo(function Decorado() {
  const tejado = (x, y, w, h) => (
    <g>
      <path d={`M${x - w / 2 - 26} ${y + 6} Q${x - w / 2 + 6} ${y - 4} ${x - w * 0.24} ${y - h} H${x + w * 0.24} Q${x + w / 2 - 6} ${y - 4} ${x + w / 2 + 26} ${y + 6} Q${x} ${y + 15} ${x - w / 2 - 26} ${y + 6}Z`} fill="#0d2b38" stroke="#e9b440" strokeWidth="2.4" />
      <path d={`M${x - w * 0.24} ${y - h} H${x + w * 0.24}`} stroke="#ffe08a" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
  const cuerpo = (x, y, w, h, n) => (
    <g><rect x={x - w / 2} y={y} width={w} height={h} fill="#6d1220" />{Array.from({ length: n }, (_, i) => <rect key={i} x={x - w / 2 + 9 + (i * (w - 9)) / n} y={y + 9} width={(w - 9) / n - 9} height={h - 12} rx="3" fill="#ffc861" opacity="0.92" />)}</g>
  );
  return (
    <svg className="jp34-decorado" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="jp34-d-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c2338" /><stop offset="0.5" stopColor="#1d5560" /><stop offset="0.82" stopColor="#b98a4b" /><stop offset="1" stopColor="#f0b866" /></linearGradient>
        <radialGradient id="jp34-d-luna"><stop offset="0" stopColor="#fffbe8" /><stop offset="0.86" stopColor="#ffe6a6" /><stop offset="1" stopColor="#f2c776" /></radialGradient>
        <radialGradient id="jp34-d-halo"><stop offset="0.3" stopColor="#ffe6a6" stopOpacity="0.55" /><stop offset="1" stopColor="#ffe6a6" stopOpacity="0" /></radialGradient>
        <linearGradient id="jp34-d-m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f7476" /><stop offset="1" stopColor="#c69a5c" /></linearGradient>
        <linearGradient id="jp34-d-m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#184a54" /><stop offset="1" stopColor="#5f7f66" /></linearGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#jp34-d-cielo)" />
      <circle cx="600" cy="330" r="330" fill="url(#jp34-d-halo)" /><circle cx="600" cy="330" r="168" fill="url(#jp34-d-luna)" />
      <path d="M0 520 C90 440 150 400 220 430 C280 340 330 330 390 420 C450 470 520 500 600 510 C700 500 760 440 830 400 C880 330 930 340 980 420 C1060 380 1130 420 1200 500 V700 H0Z" fill="url(#jp34-d-m1)" />
      <path d="M0 600 C80 520 170 500 250 560 C330 600 420 610 600 612 C780 610 880 590 960 550 C1040 500 1130 530 1200 590 V700 H0Z" fill="url(#jp34-d-m2)" />
      {tejado(600, 372, 120, 34)}{cuerpo(600, 380, 104, 44, 4)}{tejado(600, 436, 210, 42)}{cuerpo(600, 446, 186, 58, 6)}{tejado(600, 520, 330, 50)}{cuerpo(600, 530, 296, 78, 8)}
      <path d="M412 608 H788 L812 634 H388Z" fill="#e8d9bb" /><path d="M388 634 H812 L840 664 H360Z" fill="#cdb98f" />
      {[[250, 170, 1], [905, 130, 1.15], [470, 86, 0.75], [1090, 300, 0.8], [110, 330, 0.85]].map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`} fill="rgba(255,240,205,0.16)" stroke="#ffe6b0" strokeWidth="3" strokeLinecap="round"><path d="M-90 22 C-90 4 -66 -2 -54 8 C-52 -22 -10 -30 2 -6 C14 -24 48 -18 46 6 C66 -4 90 6 88 22Z" /><path d="M-34 14 C-34 -2 -10 -4 -10 8 C-10 16 -22 16 -22 9 M20 14 C20 2 38 0 38 10 C38 16 29 16 29 11" fill="none" /></g>
      ))}
    </svg>
  );
});
