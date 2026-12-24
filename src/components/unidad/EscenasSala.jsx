// v34 · Los seis interiores de la clase, dibujados en SVG y separados en tres planos (fondo, medio, frente)
// para que la cámara, al cruzar la puerta, los mueva a distinta velocidad. Lienzo 400×420; lo importante
// está entre y = 120 y y = 290, que es la franja que queda como cabecera de la sala.
//   guia → biblioteca · palabras → taller de tipos móviles · lecciones → escalinata de la academia
//   dialogos → escenario de ópera · practica → patio de entrenamiento · examen → sala del trono
import * as React from "react";

const N = (n) => Array.from({ length: n }, (_, i) => i);
// Azar fijo: el mismo dibujo en cada render
const azar = (i, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const KAI = '"STKaiti","KaiTi","Kaiti SC","Noto Serif SC",serif';

function Plano({ d, children }) {
  return (
    <svg translate="no" className={`un34u-plano un34u-plano--${d}`} data-plano={d} viewBox="0 0 400 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

function Luz({ id, c, o = 0.9 }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor={c} stopOpacity={o} />
      <stop offset=".45" stopColor={c} stopOpacity={o * 0.34} />
      <stop offset="1" stopColor={c} stopOpacity="0" />
    </radialGradient>
  );
}
function Grad({ id, de, a, m, x2 = 0, y2 = 1 }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      <stop offset="0" stopColor={de} />
      {m && <stop offset=".5" stopColor={m} />}
      <stop offset="1" stopColor={a} />
    </linearGradient>
  );
}

function Farol({ x, y, r = 17, hilo = 60, p, t }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-r - hilo}V${-r}`} stroke="#d9a441" strokeWidth="1.4" />
      <circle className="un34u-lumbre" r={r * 3.4} fill={`url(#${p}luz)`} />
      <ellipse rx={r} ry={r * 0.84} fill={`url(#${p}farol)`} />
      {[0.32, 0.68].map((k) => (
        <ellipse key={k} rx={r * k} ry={r * 0.84} fill="none" stroke="#8f0c21" strokeOpacity=".4" strokeWidth="1" />
      ))}
      <rect x={-r * 0.5} y={-r * 0.98} width={r} height={r * 0.2} rx="1.5" fill="#f2c14e" />
      <rect x={-r * 0.5} y={r * 0.78} width={r} height={r * 0.2} rx="1.5" fill="#d9a441" />
      <path d={`M0 ${r}v${r * 0.55}M${-r * 0.2} ${r * 1.05}v${r * 0.9}M0 ${r * 1.2}v${r}M${r * 0.2} ${r * 1.05}v${r * 0.9}`} stroke="#f2c14e" strokeWidth="1.5" strokeLinecap="round" />
      {t && (
        <text y={r * 0.34} textAnchor="middle" fontFamily={KAI} fontSize={r} fontWeight="700" fill="#8f0c21">
          {t}
        </text>
      )}
    </g>
  );
}
const DefsFarol = ({ p }) => (
  <>
    <Luz id={`${p}luz`} c="#ffc861" />
    <radialGradient id={`${p}farol`} cx=".5" cy=".55" r=".62">
      <stop offset="0" stopColor="#ffe9a8" />
      <stop offset=".45" stopColor="#ff8a4a" />
      <stop offset="1" stopColor="#b3122b" />
    </radialGradient>
  </>
);

// Suelo en perspectiva: tablas o losas que huyen hacia el centro
function Suelo({ y, de, a, linea, id }) {
  return (
    <>
      <Grad id={id} de={de} a={a} />
      <rect y={y} width="400" height={420 - y} fill={`url(#${id})`} />
      <g stroke={linea} strokeWidth="1.2" fill="none">
        {N(17).map((i) => (
          <path key={i} d={`M${120 + i * 10} ${y}L${-520 + i * 90} 420`} />
        ))}
        {[8, 20, 38, 64, 100].map((k) => (
          <path key={k} d={`M0 ${y + k}H400`} opacity=".7" />
        ))}
      </g>
    </>
  );
}
function Columna({ x, w = 34, c = ["#5e0715", "#c8233b", "#4a0510"], id }) {
  return (
    <g>
      <linearGradient id={id} x1="0" x2="1">
        <stop offset="0" stopColor={c[0]} />
        <stop offset=".34" stopColor={c[1]} />
        <stop offset="1" stopColor={c[2]} />
      </linearGradient>
      <rect x={x} y="-10" width={w} height="400" fill={`url(#${id})`} />
      <path d={`M${x - 4} 34h${w + 8}v14h${-w - 8}zM${x - 7} 380h${w + 14}l5 40h${-w - 24}z`} fill="#3a2a20" />
      <path d={`M${x - 4} 34h${w + 8}M${x - 4} 48h${w + 8}`} stroke="#f2c14e" strokeWidth="2" />
      <path d={`M${x - 7} 380h${w + 14}`} stroke="#a58a63" strokeWidth="2.5" />
    </g>
  );
}
// Viga pintada con motivos de nube y remates dorados
function Viga({ y = 0, h = 34, c = "#1d4a35", d = "#123024" }) {
  return (
    <g>
      <rect y={y} width="400" height={h} fill={c} />
      <rect y={y + h - 7} width="400" height="7" fill={d} />
      <path d={`M0 ${y + 3}H400M0 ${y + h - 8}H400`} stroke="#e0ad45" strokeWidth="2" />
      {N(8).map((i) => (
        <path key={i} d={`M${i * 50 + 8} ${y + h / 2 - 2}c4-9 14-9 17-1 4-7 14-4 13 3`} fill="none" stroke="#f2c14e" strokeWidth="1.6" strokeLinecap="round" />
      ))}
    </g>
  );
}

/* ---------- 学 · Biblioteca ---------- */
const LOMOS = ["#7a2230", "#c9a35a", "#2f5f66", "#8a5a2b", "#d8c08d", "#3b4f7a", "#5a7a4a", "#a5432f"];
function Estante({ x, w, filas = 6 }) {
  return (
    <g>
      <rect x={x} y="44" width={w} height="262" fill="#2a170d" />
      {N(filas).map((f) => {
        const y = 52 + f * 42;
        let cx = x + 5;
        const libros = [];
        for (let i = 0; cx < x + w - 9; i++) {
          const k = f * 40 + i + x;
          const an = 4 + Math.floor(azar(k) * 6);
          const al = 21 + azar(k, 2) * 12;
          if (azar(k, 3) > 0.84) {
            // rollos apilados
            libros.push(
              <g key={i}>
                {[0, 1, 2].map((r) => (
                  <g key={r}>
                    <circle cx={cx + 5 + (r === 2 ? 5 : r * 10)} cy={y + 29 - (r === 2 ? 8 : 0)} r="4.8" fill="#eddcb0" stroke="#8a5a2b" />
                    <circle cx={cx + 5 + (r === 2 ? 5 : r * 10)} cy={y + 29 - (r === 2 ? 8 : 0)} r="1.7" fill="#8f0c21" />
                  </g>
                ))}
              </g>,
            );
            cx += 23;
          } else {
            libros.push(
              <g key={i}>
                <rect x={cx} y={y + 35 - al} width={an} height={al} rx=".8" fill={LOMOS[Math.floor(azar(k, 4) * LOMOS.length)]} />
                <path d={`M${cx} ${y + 40 - al}h${an}M${cx} ${y + 30}h${an}`} stroke="#f7e3b0" strokeOpacity=".5" strokeWidth=".9" />
              </g>,
            );
            cx += an + 0.8;
          }
        }
        return (
          <g key={f}>
            <rect x={x + 3} y={y} width={w - 6} height="36" fill="#170b05" />
            {libros}
            <rect x={x} y={y + 35} width={w} height="6" fill="#6b3f1f" />
            <path d={`M${x} ${y + 35.6}h${w}`} stroke="#c48a4c" strokeWidth="1.1" />
          </g>
        );
      })}
      <path d={`M${x + 2} 44v262M${x + w - 2} 44v262`} stroke="#7d4b26" strokeWidth="4" />
    </g>
  );
}
function Biblioteca({ p }) {
  return (
    <>
      <Plano d="fondo">
        <defs>
          <Grad id={`${p}m`} de="#173c46" a="#0a2028" />
          <Luz id={`${p}lu`} c="#cfe9ff" o={0.75} />
          <Grad id={`${p}no`} de="#16345a" a="#5b7fa3" />
          <clipPath id={`${p}cv`}>
            <circle cx="200" cy="172" r="60" />
          </clipPath>
        </defs>
        <rect width="400" height="420" fill={`url(#${p}m)`} />
        <Estante x={-6} w={126} />
        <Estante x={280} w={126} />
        <circle cx="200" cy="172" r="69" fill="#5a3218" />
        <circle cx="200" cy="172" r="69" fill="none" stroke="#d9a441" strokeWidth="2" />
        <g clipPath={`url(#${p}cv)`}>
          <rect x="130" y="100" width="140" height="150" fill={`url(#${p}no)`} />
          <circle cx="222" cy="150" r="46" fill={`url(#${p}lu)`} />
          <circle cx="222" cy="150" r="15" fill="#fdf6dc" />
          <path d="M130 216c22-26 34-22 48-6 16-30 34-26 50-4 14-14 26-12 44 6v40H130z" fill="#27506a" />
          <path d="M130 228c30-14 60-12 84-2s44 2 60-4v40H130z" fill="#173a4f" />
          <path d="M132 118c26 6 46 22 62 46M160 132c4-8 12-10 18-8M178 146c8-6 14-4 18 0" stroke="#140d0a" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          {[[160, 126], [172, 128], [180, 140], [191, 143], [150, 122], [186, 157]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.4" fill="#f2a9b4" />
          ))}
        </g>
        <path d="M200 112v120M140 172h120M158 130l84 84M242 130l-84 84" stroke="#5a3218" strokeWidth="3.6" />
        <circle cx="200" cy="172" r="17" fill="none" stroke="#5a3218" strokeWidth="3.6" />
        <Viga c="#5a2c17" d="#2e150a" />
      </Plano>
      <Plano d="medio">
        <defs>
          <Luz id={`${p}ve`} c="#ffc861" o={1} />
          <Grad id={`${p}me`} de="#8a4c25" a="#42210f" />
        </defs>
        <Suelo id={`${p}s`} y={306} de="#53301a" a="#241209" linea="rgba(0,0,0,.35)" />
        <ellipse cx="200" cy="352" rx="150" ry="16" fill="#000" opacity=".38" />
        <path d="M76 268h248l10 12H66z" fill="#b06a37" />
        <path d="M66 280h268v12H66z" fill={`url(#${p}me)`} />
        <path d="M82 292h18l-5 58H84zM300 292h18l-2 58h-11z" fill="#4a2612" />
        <path d="M100 296h200l-8 13c-60-8-124-8-184 0z" fill="#5a3018" />
        {/* libro abierto, tintero, pinceles y velas */}
        <path d="M152 268c18-11 34-9 48 0 14-9 30-11 48 0l5-23c-20-10-38-9-53 1-15-10-33-11-53-1z" fill="#f7ead0" />
        <path d="M200 246v22" stroke="#b9986a" strokeWidth="1.6" />
        <path d="M160 252c12-5 24-4 34 1M159 258c13-5 24-4 35 1M206 253c12-5 22-6 34-1M206 259c12-5 23-6 35-1" stroke="#7a5a3a" strokeWidth="1.5" fill="none" />
        <path d="M100 268v-17h22v17z" fill="#2f6a72" />
        <path d="M105 251l-7-30M111 251l1-35M117 251l8-28" stroke="#8a5a2b" strokeWidth="2.4" />
        <path d="M98 221l-3-10 6 8zM112 216l-2-11 5 10zM125 223l6-10-1 11z" fill="#1c120c" />
        <circle className="un34u-lumbre" cx="282" cy="226" r="74" fill={`url(#${p}ve)`} />
        <path d="M274 268v-32h16v32z" fill="#f5e6c4" />
        <path d="M282 220c8 9 5 16 0 16s-8-7 0-16z" fill="#ffdc7a" />
        <path d="M266 268h32v-5h-32z" fill="#c8961e" />
      </Plano>
      <Plano d="frente">
        <defs>
          <DefsFarol p={p} />
        </defs>
        <Columna id={`${p}c1`} x={-10} w={42} c={["#33190c", "#8a4c25", "#241006"]} />
        <Columna id={`${p}c2`} x={368} w={42} c={["#33190c", "#8a4c25", "#241006"]} />
        <Farol p={p} x={70} y={104} r={18} />
        <Farol p={p} x={330} y={104} r={18} />
      </Plano>
    </>
  );
}

/* ---------- 词 · Taller de tipos móviles ---------- */
/** La biblioteca de la guía, en tres planos. Las demás salas llevan el lago (lago/Lago.jsx, LagoSala). */
export const EscenaSala = React.memo(function EscenaSala() {
  return (
    <div className="un34u-escena" data-sala="guia" data-ml-quieto="">
      <Biblioteca p="s-guia-" />
    </div>
  );
});
