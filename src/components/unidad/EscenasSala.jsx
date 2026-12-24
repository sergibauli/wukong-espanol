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
const TIPOS = "词字语文书言音义读写听说学习笔墨纸印山水风月花木金火土天地人日星云雨石春秋冬夏东西南北".split("");
function Taller({ p }) {
  return (
    <>
      <Plano d="fondo">
        <defs>
          <Grad id={`${p}m`} de="#5a3114" a="#2c1406" />
          <Luz id={`${p}so`} c="#ffd78a" o={0.8} />
          <Grad id={`${p}bl`} de="#f3dfb4" a="#c79f60" />
        </defs>
        <rect width="400" height="420" fill={`url(#${p}m)`} />
        <circle cx="200" cy="120" r="190" fill={`url(#${p}so)`} opacity=".7" />
        {/* armario de tipos: cada casilla, un carácter tallado */}
        <rect x="18" y="86" width="364" height="190" rx="4" fill="#3b1e0c" stroke="#a8763a" strokeWidth="3" />
        {N(5).map((f) =>
          N(10).map((c) => {
            const i = f * 10 + c;
            const x = 25 + c * 35.4;
            const y = 93 + f * 36;
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <rect width="31.6" height="32" fill="#1d0d04" />
                <g transform={`translate(${(azar(i) - 0.5) * 1.6} ${azar(i, 2) * 2})`}>
                  <rect x="4" y="3" width="24" height="25" rx="2" fill="#8f6630" />
                  <rect x="4" y="2" width="24" height="22" rx="2" fill={`url(#${p}bl)`} />
                  <text x="16" y="18.6" textAnchor="middle" fontFamily={KAI} fontSize="16" fontWeight="700" fill={i % 9 === 4 ? "#a50e27" : "#46280f"}>
                    {TIPOS[i % TIPOS.length]}
                  </text>
                </g>
              </g>
            );
          }),
        )}
        <Viga c="#7a3a16" d="#3e1b08" />
      </Plano>
      <Plano d="medio">
        <defs>
          <Grad id={`${p}pa`} de="#fff8e4" a="#ead3a2" />
          <Grad id={`${p}me`} de="#a5652f" a="#4b2610" />
        </defs>
        <Suelo id={`${p}s`} y={308} de="#5f3919" a="#2a1406" linea="rgba(0,0,0,.33)" />
        {/* cuerda con hojas recién impresas */}
        <path d="M-10 58C100 88 300 88 410 58" stroke="#d9b26a" strokeWidth="2" fill="none" />
        {[[58, 68, "词"], [120, 77, "语"], [262, 78, "文"], [322, 70, "字"]].map(([x, y, t], i) => (
          <g key={t} className="un34u-hoja-tendida" style={{ transformOrigin: `${x + 20}px ${y}px`, animationDelay: `${i * -0.9}s` }}>
            <path d={`M${x} ${y}h40v56c-14 5-27-3-40 1z`} fill={`url(#${p}pa)`} />
            <text x={x + 20} y={y + 38} textAnchor="middle" fontFamily={KAI} fontSize="29" fontWeight="700" fill={i % 2 ? "#8f0c21" : "#2a1a0d"}>
              {t}
            </text>
            <rect x={x + 9} y={y - 5} width="4" height="10" fill="#8a5a2b" />
            <rect x={x + 27} y={y - 5} width="4" height="10" fill="#8a5a2b" />
          </g>
        ))}
        <ellipse cx="200" cy="358" rx="170" ry="15" fill="#000" opacity=".36" />
        <path d="M50 276h300l12 14H38z" fill="#c98647" />
        <path d="M38 290h324v17H38z" fill={`url(#${p}me)`} />
        <path d="M54 307h20l-4 50H56zM326 307h20l-2 50h-14z" fill="#4a2510" />
        {/* plancha entintada, rodillo y tampón */}
        <path d="M138 276l8-16h108l8 16z" fill="#2b1408" />
        {N(6).map((i) => (
          <rect key={i} x={151 + i * 17} y="252" width="14" height="13" rx="1.5" fill={i === 2 ? "#c8102e" : "#e6c68c"} />
        ))}
        <path d="M290 262h38v14h-38z" fill="#1c120c" />
        <path d="M300 262c0-16 18-16 18 0z" fill="#8f0c21" />
        <path d="M309 249v-10" stroke="#8a5a2b" strokeWidth="6" strokeLinecap="round" />
        <path d="M74 276v-21h34v21z" fill="#24505a" />
        <path d="M82 255l-6-34M91 255v-38M100 255l7-31" stroke="#a8763a" strokeWidth="2.6" />
        <path d="M76 221l-4-11 7 9zM91 217l-3-12 6 11zM107 224l5-12v13z" fill="#1c120c" />
      </Plano>
      <Plano d="frente">
        <defs>
          <DefsFarol p={p} />
        </defs>
        <Columna id={`${p}c1`} x={-14} w={40} c={["#3d1d0a", "#a8632c", "#2b1205"]} />
        <Columna id={`${p}c2`} x={374} w={40} c={["#3d1d0a", "#a8632c", "#2b1205"]} />
        <Farol p={p} x={200} y={78} r={17} hilo={40} />
      </Plano>
    </>
  );
}

/* ---------- 课 · Escalinata de la academia ---------- */
function Tejado({ x, y, w, c = "#8f2a1a", d = "#5a150c" }) {
  const e = w * 0.16;
  return (
    <g>
      <path d={`M${x - e} ${y + 2}C${x + w * 0.1} ${y - 3} ${x + w * 0.2} ${y - w * 0.12} ${x + w * 0.26} ${y - w * 0.2}H${x + w * 0.74}C${x + w * 0.8} ${y - w * 0.12} ${x + w * 0.9} ${y - 3} ${x + w + e} ${y + 2}l-4 7H${x - e + 4}z`} fill={c} />
      {N(13).map((i) => (
        <path key={i} d={`M${x + w * (0.26 + i * 0.04)} ${y - w * 0.2}L${x - e * 0.6 + ((w + e * 1.2) * i) / 12} ${y + 4}`} stroke={d} strokeWidth={Math.max(0.8, w * 0.009)} />
      ))}
      <path d={`M${x + w * 0.24} ${y - w * 0.2}h${w * 0.52}`} stroke="#f2c14e" strokeWidth={w * 0.026} strokeLinecap="round" />
      <path d={`M${x - e} ${y + 2}l-5-6M${x + w + e} ${y + 2}l5-6`} stroke="#f2c14e" strokeWidth={w * 0.018} strokeLinecap="round" />
    </g>
  );
}
function Academia({ p }) {
  return (
    <>
      <Plano d="fondo">
        <defs>
          <linearGradient id={`${p}ci`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3c2a5e" />
            <stop offset=".38" stopColor="#b14f55" />
            <stop offset=".62" stopColor="#f3a765" />
          </linearGradient>
          <Luz id={`${p}so`} c="#fff0b8" o={1} />
        </defs>
        <rect width="400" height="420" fill={`url(#${p}ci)`} />
        <circle cx="200" cy="176" r="130" fill={`url(#${p}so)`} />
        <circle cx="200" cy="176" r="42" fill="#ffe9a8" />
        <path d="M-10 238c30-46 52-62 76-32 22-60 52-74 82-24 16-18 30-16 46 2 26-42 58-46 84 0 26-34 54-38 82 4 18-14 30-10 52 8v120H-10z" fill="#8d4a5e" opacity=".75" />
        <path d="M-10 262c40-34 70-30 104-10 40-30 74-26 104 2 44-32 84-22 112-2 34-20 66-14 100 6v90H-10z" fill="#5c3152" />
        <g fill="#ffe3bd" opacity=".55">
          <path d="M20 96c12-14 30-12 36 0 14-6 26 2 26 12H8c0-8 6-12 12-12zM300 74c10-12 26-10 32 0 12-5 22 2 22 10h-64c0-7 5-10 10-10z" />
        </g>
        <path d="M108 112q6-7 12 0 6-7 12 0M136 98q5-6 10 0 5-6 10 0" stroke="#3a1a2a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </Plano>
      <Plano d="medio">
        <defs>
          <Grad id={`${p}pi`} de="#f0dcb4" a="#8b6f56" />
          <Grad id={`${p}mu`} de="#a51a30" a="#5e0715" />
          <Luz id={`${p}pu`} c="#ffdc7a" o={1} />
        </defs>
        <path d="M0 300l70-26h260l70 26v120H0z" fill="#4d2c3b" />
        {/* pabellón */}
        <path d="M132 176h136v62H132z" fill={`url(#${p}mu)`} />
        <path d="M184 238v-44c0-12 32-12 32 0v44z" fill="#ffe08a" />
        <circle className="un34u-lumbre" cx="200" cy="216" r="60" fill={`url(#${p}pu)`} />
        <path d="M146 176v62M168 176v62M232 176v62M254 176v62" stroke="#f2c14e" strokeWidth="3" />
        <path d="M150 192h14v24h-14zM236 192h14v24h-14z" fill="#ffd27a" opacity=".85" />
        <Tejado x={126} y={176} w={148} />
        <path d="M152 146h96v-16h-96z" fill={`url(#${p}mu)`} />
        <Tejado x={154} y={132} w={92} />
        <rect x="181" y="150" width="38" height="16" rx="2" fill="#1b2a4d" stroke="#f2c14e" strokeWidth="1.6" />
        <text x="200" y="163" textAnchor="middle" fontFamily={KAI} fontSize="13" fontWeight="700" fill="#ffe08a">
          书院
        </text>
        {/* escalinata: cinco tramos, como las cinco lecciones */}
        {N(12).map((i) => {
          const y = 238 + i * 6 + i * i * 0.75;
          const g = 34 + i * 9 + i * i * 0.7;
          return (
            <g key={i}>
              <path d={`M${200 - g} ${y}h${g * 2}v${6 + i * 1.5}h${-g * 2}z`} fill={i % 2 ? "#cfb48c" : "#e6cfa6"} />
              <path d={`M${200 - g} ${y}h${g * 2}`} stroke="#fff3d4" strokeWidth="1.3" />
            </g>
          );
        })}
        <path d="M152 238L-10 420h-60l200-182zM248 238l162 182h60L270 238z" fill={`url(#${p}pi)`} />
        {[[140, 250, 0.7], [116, 280, 0.95], [82, 322, 1.3]].flatMap(([x, y, s]) =>
          [x, 400 - x].map((cx) => (
            <g key={`${cx}`} transform={`translate(${cx} ${y}) scale(${s})`}>
              <rect x="-7" y="-26" width="14" height="28" fill="#d9c29a" />
              <path d="M-10-26h20l-4-7H-6z" fill="#8f2a1a" />
              <rect x="-4.5" y="-21" width="9" height="11" fill="#ffd75e" />
            </g>
          )),
        )}
      </Plano>
      <Plano d="frente">
        <defs>
          <DefsFarol p={p} />
        </defs>
        <path d="M-10 60c40 10 64 34 76 70M10 74c4 20 22 32 42 34M40 92c10-10 24-10 32-4" stroke="#2a1420" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M410 80c-34 6-54 22-66 50M376 92c-12-6-24-4-32 4" stroke="#2a1420" strokeWidth="7" fill="none" strokeLinecap="round" />
        {N(30).map((i) => {
          const d = i % 2;
          return <circle key={i} cx={d ? 330 + azar(i) * 76 : -4 + azar(i) * 88} cy={66 + azar(i, 2) * 74} r={3.4 + azar(i, 3) * 4} fill={i % 3 ? "#f7a9b8" : "#ffd6dc"} />;
        })}
        <Farol p={p} x={46} y={164} r={15} hilo={44} />
        <Farol p={p} x={356} y={160} r={15} hilo={50} />
      </Plano>
    </>
  );
}

/* ---------- 话 · Escenario de ópera ---------- */
function Teatro({ p }) {
  return (
    <>
      <Plano d="fondo">
        <defs>
          <Grad id={`${p}m`} de="#163a5e" a="#6f8fae" />
          <Luz id={`${p}fo`} c="#ffe9b0" o={0.95} />
          <Grad id={`${p}bi`} de="#f6e6c2" a="#d9b97e" />
        </defs>
        <rect width="400" height="420" fill={`url(#${p}m)`} />
        <circle cx="200" cy="190" r="170" fill={`url(#${p}fo)`} />
        {/* biombo pintado de cuatro hojas */}
        {N(4).map((i) => (
          <g key={i} transform={`translate(${88 + i * 56} ${i % 2 ? 126 : 120})`}>
            <rect width="56" height="150" fill="#5e2a14" />
            <rect x="4" y="5" width="48" height="140" fill={`url(#${p}bi)`} />
            <path d={["M6 110c10-26 20-30 26-14s12 4 18-6v52H6z", "M4 96c14-22 26-26 34-6s8 6 14 2v50H4z", "M4 92c10 2 18-20 28-14s12 26 20 20v44H4z", "M4 98c16 8 22-16 32-8s8 12 16 18v34H4z"][i]} fill="#4f7a86" opacity=".8" />
            <path d={["M10 40q8-10 16 0 8-10 16 0", "M12 34c10 14 4 30 22 44", "M14 60q8-8 16 0 8-8 14 0", "M40 28c-14 12-8 30-24 46"][i]} fill="none" stroke={i % 2 ? "#5a3218" : "#a50e27"} strokeWidth="2.4" strokeLinecap="round" />
            {i % 2 === 1 && [[20, 46], [30, 60], [26, 36], [34, 74]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="4" fill="#d6455c" />)}
          </g>
        ))}
      </Plano>
      <Plano d="medio">
        <defs>
          <Grad id={`${p}ta`} de="#c8233b" a="#6d0a1b" />
        </defs>
        <path d="M44 276h312l44 40H0z" fill="#b5713a" />
        <path d="M44 276h312l44 40H0z" fill="none" stroke="#e8b26a" strokeWidth="1.5" />
        {N(11).map((i) => (
          <path key={i} d={`M${60 + i * 28} 276L${i * 40} 316`} stroke="#7d451c" strokeWidth="1.3" />
        ))}
        <path d="M0 316h400v36H0z" fill="#5e2a14" />
        <path d="M0 318h400M0 349h400" stroke="#f2c14e" strokeWidth="2.4" />
        {N(8).map((i) => (
          <path key={i} d={`M${i * 50 + 12} 336c4-10 14-9 16 0 5-7 13-3 12 3`} fill="none" stroke="#e0ad45" strokeWidth="2" strokeLinecap="round" />
        ))}
        <rect y="352" width="400" height="68" fill="#2a0c12" />
        {/* el público, a contraluz */}
        {N(9).map((i) => (
          <path key={i} d={`M${i * 48 - 22} 420c0-22 12-28 21-30a13 13 0 1 1 14 0c9 2 21 8 21 30z`} fill="#160509" stroke="#c98a3a" strokeOpacity=".55" strokeWidth="1.2" transform={`translate(0 ${i % 2 ? 6 : 0})`} />
        ))}
        <path d="M126 276l74-10 74 10-14 22H140z" fill={`url(#${p}ta)`} />
        {/* dos máscaras que conversan */}
        {[[148, "#c8102e", "#fff3d6", 1], [252, "#1f4e79", "#fff3d6", -1]].map(([x, c, b, s]) => (
          <g key={x} transform={`translate(${x} 208) scale(${s} 1)`} className="un34u-mascara">
            <path d="M-3 48v34" stroke="#5a3218" strokeWidth="5" />
            <path d="M-34-26c0-30 68-30 68 0 0 42-12 76-34 76S-34 16-34-26z" fill={b} />
            <path d="M-34-26c0-30 68-30 68 0 0 10-8 6-14 2-8-6-14-4-20 4-6-8-12-10-20-4-6 4-14 8-14-2z" fill={c} />
            <path d="M-27 0c8-12 18-10 22 0-8 9-16 8-22 0zM27 0C19-12 9-10 5 0c8 9 16 8 22 0z" fill="#1a1013" />
            <circle cx="-15" cy="0" r="3" fill="#fff" />
            <circle cx="17" cy="0" r="3" fill="#fff" />
            <path d="M-28 8c4 12 4 18 0 24 8-2 14-10 14-20zM28 8c-4 12-4 18 0 24-8-2-14-10-14-20z" fill={c} />
            <path d="M-10 30c6-5 14-5 20 0-5 8-15 8-20 0z" fill="#8f0c21" />
            <path d="M-34-30c10-22 58-22 68 0" fill="none" stroke="#f2c14e" strokeWidth="5" />
            {[-26, -13, 0, 13, 26].map((k) => (
              <circle key={k} cx={k} cy={-46 + Math.abs(k) * 0.35} r="5" fill={k % 2 ? "#ff8a4a" : "#f2c14e"} />
            ))}
          </g>
        ))}
      </Plano>
      <Plano d="frente">
        <defs>
          <linearGradient id={`${p}te`} x1="0" x2="1" spreadMethod="repeat" gradientTransform="scale(.2 1)">
            <stop offset="0" stopColor="#5e0715" />
            <stop offset=".45" stopColor="#cf2740" />
            <stop offset="1" stopColor="#5e0715" />
          </linearGradient>
          <DefsFarol p={p} />
        </defs>
        <path d="M-10-10h104c8 90-10 190-58 250-14 60-16 120-10 190H-10z" fill={`url(#${p}te)`} />
        <path d="M410-10H306c-8 90 10 190 58 250 14 60 16 120 10 190h36z" fill={`url(#${p}te)`} />
        <path d="M92 60c0 80-18 140-56 180M308 60c0 80 18 140 56 180" fill="none" stroke="#f2c14e" strokeWidth="4" />
        <path d="M22 236c14 8 22 6 30-4M378 236c-14 8-22 6-30-4" stroke="#f2c14e" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M-10-10h420v50c-24 26-46 26-70 0-24 26-46 26-70 0-24 26-46 26-70 0-24 26-46 26-70 0-24 26-46 26-70 0-24 26-46 26-70 0z" fill={`url(#${p}te)`} />
        <path d="M-10 40c24 26 46 26 70 0 24 26 46 26 70 0 24 26 46 26 70 0 24 26 46 26 70 0 24 26 46 26 70 0 24 26 46 26 70 0" fill="none" stroke="#f2c14e" strokeWidth="4" />
        <Farol p={p} x={200} y={92} r={15} hilo={30} />
      </Plano>
    </>
  );
}

/* ---------- 练 · Patio de entrenamiento ---------- */
function Patio({ p }) {
  return (
    <>
      <Plano d="fondo">
        <defs>
          <Grad id={`${p}ci`} de="#1d5a55" m="#5ba58c" a="#d8e6b0" />
          <Luz id={`${p}so`} c="#fff7cf" o={0.9} />
          <Grad id={`${p}mu`} de="#e9dcbc" a="#a9977a" />
        </defs>
        <rect width="400" height="420" fill={`url(#${p}ci)`} />
        <circle cx="286" cy="110" r="96" fill={`url(#${p}so)`} />
        <path d="M-10 226c24-70 44-96 66-52 26-84 56-84 84-8 20-30 40-24 60 8 30-66 60-60 84 0 28-46 60-40 126 40v60H-10z" fill="#3f8270" opacity=".8" />
        <path d="M-10 244c50-40 90-26 140-8 60-30 110-22 160-2 40-18 80-14 120 6v50H-10z" fill="#28604f" />
        {/* muro del patio con puerta luna */}
        <path d="M0 212h400v84H0z" fill={`url(#${p}mu)`} />
        <path d="M-6 200h412v13H-6z" fill="#2c4a44" />
        {N(34).map((i) => (
          <path key={i} d={`M${i * 12.4 - 4} 200v13`} stroke="#4f7a6e" strokeWidth="3" />
        ))}
        <circle cx="200" cy="262" r="42" fill="#2f6e5c" stroke="#8a7a5c" strokeWidth="6" />
        <path d="M168 280c12-12 22-8 32 0 10-10 24-10 34 0v24h-66z" fill="#8cc49c" />
        <path d="M184 300c-4-30-2-50 4-70M190 246c10-6 16-4 20 0M187 262c-10-6-16-4-18 2" stroke="#1d4a35" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        {[14, 40, 362, 388].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 214V${40 + i * 9}`} stroke="#2f7a52" strokeWidth="8" />
            <path d={`M${x - 4} ${90 + i * 10}h8M${x - 4} ${140 + i * 8}h8`} stroke="#0f3a28" strokeWidth="2" />
            <path d={`M${x} ${70 + i * 10}c14-12 26-10 34 0-14 6-24 6-34 0zM${x} ${104 + i * 9}c-14-12-26-10-34 0 14 6 24 6 34 0z`} fill="#3f9a68" />
          </g>
        ))}
      </Plano>
      <Plano d="medio">
        <defs>
          <Grad id={`${p}lo`} de="#d8c9a4" a="#8a7753" />
          <radialGradient id={`${p}go`} cx=".4" cy=".35" r=".7">
            <stop offset="0" stopColor="#fff0b0" />
            <stop offset=".5" stopColor="#e0ad45" />
            <stop offset="1" stopColor="#8a5a12" />
          </radialGradient>
          <linearGradient id={`${p}ma`} x1="0" x2="1">
            <stop offset="0" stopColor="#5a3218" />
            <stop offset=".4" stopColor="#c98a4c" />
            <stop offset="1" stopColor="#4a2612" />
          </linearGradient>
          <linearGradient id={`${p}ta`} x1="0" x2="1">
            <stop offset="0" stopColor="#7d0a1c" />
            <stop offset=".4" stopColor="#e0364d" />
            <stop offset="1" stopColor="#6d0a1b" />
          </linearGradient>
        </defs>
        <Suelo id={`${p}s`} y={292} de="#cdbb92" a="#7d6b49" linea="rgba(60,40,15,.28)" />
        <ellipse cx="200" cy="334" rx="80" ry="24" fill="none" stroke="#8f0c21" strokeOpacity=".45" strokeWidth="4" />
        <ellipse cx="200" cy="342" rx="44" ry="9" fill="#000" opacity=".28" />
        {/* muñeco de madera */}
        <rect x="186" y="160" width="28" height="180" rx="9" fill={`url(#${p}ma)`} />
        <path d="M186 186h28M186 250h28" stroke="#3a1c0c" strokeWidth="3" />
        <path d="M212 200l44-15M188 214l-44-15M212 238l40 4" stroke="#4a2612" strokeWidth="13" strokeLinecap="round" />
        <path d="M212 199l43-15M188 213l-43-15M212 237l39 4" stroke="#c98a4c" strokeWidth="8" strokeLinecap="round" />
        <path d="M206 288c22 4 30 16 26 34" stroke="#4a2612" strokeWidth="12" fill="none" strokeLinecap="round" />
        <path d="M186 168c10-8 18-8 28 0v8h-28z" fill="#c8102e" />
        <path d="M212 174c16 2 20 12 30 8" stroke="#c8102e" strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* gong */}
        <path d="M284 326V182M372 326V182M276 184h104" stroke="#6d2a14" strokeWidth="9" strokeLinecap="round" />
        <path d="M276 180h104" stroke="#f2c14e" strokeWidth="2.4" />
        <path d="M310 186l6 14M346 186l-6 14" stroke="#3a1c0c" strokeWidth="2" />
        <circle cx="328" cy="236" r="37" fill={`url(#${p}go)`} stroke="#8a5a12" strokeWidth="3" />
        <circle cx="328" cy="236" r="26" fill="none" stroke="#8a5a12" strokeOpacity=".6" strokeWidth="2" />
        <text x="328" y="247" textAnchor="middle" fontFamily={KAI} fontSize="30" fontWeight="700" fill="#7a4a0a">
          武
        </text>
        {/* tambor sobre caballete */}
        <ellipse cx="72" cy="332" rx="46" ry="8" fill="#000" opacity=".25" />
        <path d="M42 270l-10 60M102 270l10 60" stroke="#6d2a14" strokeWidth="8" strokeLinecap="round" />
        <path d="M30 214h84c12 24 12 48 0 70H30c-12-22-12-46 0-70z" fill={`url(#${p}ta)`} />
        <ellipse cx="72" cy="214" rx="42" ry="12" fill="#f3e2ba" stroke="#c8961e" strokeWidth="3" />
        {N(9).map((i) => (
          <circle key={i} cx={32 + i * 10} cy={228 + Math.sin((i / 8) * Math.PI) * 7} r="2.3" fill="#f2c14e" />
        ))}
        <path d="M54 208l40-26M92 210L60 180" stroke="#8a5a2b" strokeWidth="5" strokeLinecap="round" />
      </Plano>
      <Plano d="frente">
        <path d="M-10-10h420V26H-10z" fill="#1d4a35" />
        <path d="M-10 26h420M-10 6h420" stroke="#f2c14e" strokeWidth="2.6" />
        {N(9).map((i) => (
          <path key={i} d={`M${i * 48 + 4} 18c4-9 14-9 17-1 4-7 13-4 12 3`} fill="none" stroke="#f2c14e" strokeWidth="1.8" strokeLinecap="round" />
        ))}
        <Columna id={`${p}c1`} x={-22} w={40} />
        <Columna id={`${p}c2`} x={382} w={40} />
        <path d="M30 26c10 70-4 120 6 190 10-20 22-22 32-12-12-60 2-120-6-178z" fill="#c8102e" opacity=".94" />
        <path d="M370 26c-10 70 4 120-6 190-10-20-22-22-32-12 12-60-2-120 6-178z" fill="#c8102e" opacity=".94" />
        {[[49, "勤"], [351, "练"]].map(([x, t]) => (
          <text key={t} x={x} y="112" textAnchor="middle" fontFamily={KAI} fontSize="27" fontWeight="700" fill="#ffe08a">
            {t}
          </text>
        ))}
      </Plano>
    </>
  );
}

/* ---------- 考 · Sala del trono ---------- */
function Trono({ p }) {
  return (
    <>
      <Plano d="fondo">
        <defs>
          <Grad id={`${p}m`} de="#7a1020" a="#3a0510" />
          <Luz id={`${p}au`} c="#ffd75e" o={1} />
          <Grad id={`${p}or`} de="#fff0b0" m="#e8b440" a="#9a6810" />
        </defs>
        <rect width="400" height="420" fill={`url(#${p}m)`} />
        <g opacity=".5" fill="none" stroke="#d9a441" strokeWidth="1.4">
          {N(7).map((f) =>
            N(10).map((c) => <path key={`${f}-${c}`} d={`M${c * 44 + (f % 2) * 22 - 20} ${52 + f * 34}c8-14 24-14 28 0-10 8-20 8-28 0z`} />),
          )}
        </g>
        <circle className="un34u-lumbre" cx="200" cy="186" r="180" fill={`url(#${p}au)`} />
        {/* biombo de oro con dragón */}
        <path d="M96 282V138c20-10 34-26 44-40h120c10 14 24 30 44 40v144z" fill="#6d0a1b" stroke={`url(#${p}or)`} strokeWidth="6" />
        <path d="M112 280V146c20-8 28-20 38-32h100c10 12 18 24 38 32v134z" fill={`url(#${p}or)`} opacity=".92" />
        <path d="M200 124c-34 0-54 20-46 42 8 20 44 12 40-6-3-12-22-10-20 2M200 124c34 0 54 20 46 42-8 20-44 12-40-6 3-12 22-10 20 2" fill="none" stroke="#8a4a08" strokeWidth="5" strokeLinecap="round" />
        <path d="M148 188c-14 14-10 36 10 40M252 188c14 14 10 36-10 40" fill="none" stroke="#8a4a08" strokeWidth="5" strokeLinecap="round" />
        <circle cx="200" cy="138" r="9" fill="#c8102e" stroke="#8a4a08" strokeWidth="2" />
        <Viga c="#1b3a5e" d="#0f2440" />
      </Plano>
      <Plano d="medio">
        <defs>
          <Grad id={`${p}al`} de="#e0364d" a="#8f0c21" />
          <Grad id={`${p}pe`} de="#f3e2ba" a="#a98e60" />
        </defs>
        <Suelo id={`${p}s`} y={312} de="#6a2418" a="#2a0a08" linea="rgba(242,193,78,.16)" />
        {/* estrado, alfombra y trono */}
        <path d="M84 288h232l12 12H72zM60 300h280l14 14H46z" fill={`url(#${p}pe)`} />
        <path d="M84 288h232M60 300h280" stroke="#fff6dc" strokeWidth="1.6" />
        <path d="M166 288h68l84 132H82z" fill={`url(#${p}al)`} />
        <path d="M172 288L98 420M228 288l74 132" stroke="#f2c14e" strokeWidth="4" fill="none" />
        <path d="M156 288v-76c0-24 20-34 44-34s44 10 44 34v76z" fill="#a5700f" />
        <path d="M163 270v-56c0-18 16-28 37-28s37 10 37 28v56z" fill="#c8102e" />
        <path d="M156 212c0-24 20-34 44-34s44 10 44 34" fill="none" stroke="#ffe08a" strokeWidth="5" />
        <path d="M146 244h26v44h-26zM228 244h26v44h-26z" fill="#d9a02c" />
        <path d="M144 244c0-9 30-9 30 0zM226 244c0-9 30-9 30 0z" fill="#ffe08a" />
        <path d="M163 262h74v12h-74z" fill="#e8b440" />
        <text x="200" y="238" textAnchor="middle" fontFamily={KAI} fontSize="38" fontWeight="700" fill="#ffe08a">
          考
        </text>
        {/* pebeteros */}
        {[106, 294].map((x) => (
          <g key={x}>
            <path d={`M${x - 15} 262h30l-5 22h-20zM${x - 11} 284l-4 14M${x + 11} 284l4 14M${x} 284v13`} fill="#8a5a12" stroke="#8a5a12" strokeWidth="4" strokeLinecap="round" />
            <path d={`M${x - 17} 262h34`} stroke="#ffe08a" strokeWidth="4" strokeLinecap="round" />
            <path className="un34u-humo" d={`M${x} 256c-9-14 9-22 0-38s9-24 0-40`} stroke="#fff3d6" strokeOpacity=".4" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </Plano>
      <Plano d="frente">
        <defs>
          <DefsFarol p={p} />
        </defs>
        {[[6, 1], [348, -1]].map(([x, s], i) => (
          <g key={x}>
            <Columna id={`${p}c${i}`} x={x} w={46} c={["#6d0a1b", "#e0364d", "#4a0510"]} />
            {/* dragón enroscado */}
            <path d={`M${x} 96c14 22 34 18 46 34M${x} 170c14 22 34 18 46 34M${x} 244c14 22 34 18 46 34M${x} 318c14 22 34 18 46 34`} stroke="#f2c14e" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d={`M${x} 96c14 22 34 18 46 34M${x} 170c14 22 34 18 46 34M${x} 244c14 22 34 18 46 34M${x} 318c14 22 34 18 46 34`} stroke="#a5700f" strokeWidth="9" strokeDasharray="1.5 6" fill="none" />
            <g transform={`translate(${s > 0 ? x + 40 : x + 6} 132) scale(${s} 1)`}>
              <path d="M-12-10c12-10 30-4 32 10 0 10-10 14-22 10-8-2-14-12-10-20z" fill="#f2c14e" />
              <path d="M-6-14l-6-14M4-16l2-14M18 0c8 0 12 4 14 10" stroke="#f2c14e" strokeWidth="3.4" strokeLinecap="round" fill="none" />
              <circle cx="7" cy="-3" r="2.8" fill="#3a0510" />
            </g>
          </g>
        ))}
        <Farol p={p} x={96} y={84} r={15} hilo={40} />
        <Farol p={p} x={304} y={84} r={15} hilo={40} />
      </Plano>
    </>
  );
}

const SALAS_SVG = { guia: Biblioteca, palabras: Taller, lecciones: Academia, dialogos: Teatro, practica: Patio, examen: Trono };

/** Interior de una sala: tres planos superpuestos. `id` distingue los degradados si hay dos a la vez. */
export const EscenaSala = React.memo(function EscenaSala({ sala, id = "s" }) {
  const Dibujo = SALAS_SVG[sala] || Biblioteca;
  return (
    <div className="un34u-escena" data-sala={sala} data-ml-quieto="">
      <Dibujo p={`${id}-${sala}-`} />
    </div>
  );
});
