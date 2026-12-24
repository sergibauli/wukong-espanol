// v34 · La mesa dibujada en plano: sale mientras carga el 3D y se queda si no hay WebGL. Mismo encuadre que mesa.js.
import * as React from "react";
import { CAJA_ZH } from "./signos.js";

const KAI = "STKaiti, KaiTi, 'Kaiti SC', 'Noto Serif SC', serif", SERIF = "'Source Serif 4', Georgia, serif";
function renglones(texto, max) {
  const r = [];
  for (const p of String(texto).split(/\s+/)) { const u = r[r.length - 1]; if (u && (u + p).length < max) r[r.length - 1] = `${u} ${p}`; else r.push(p); }
  return r;
}

export function MesaPlana({ m, cajas, carta, vuelta, mano }) {
  const { w, h, yMarco, margen, grueso: g, paso, col, fil, yMuro, yAlta, yBase, xs, medio } = m, c = w / 2;
  const p = (y, d = 0) => [c - medio(y) + d, c + medio(y) - d];
  const [a, b] = p(yMarco), [a2, b2] = p(h), [i1, j1] = p(yMarco + g, g * 1.05), [i2, j2] = p(h, g * 1.36);
  const fw = (paso * (m.chica ? 0.84 : 0.76)) / col, fh = fw * 0.93, alto = fw * 0.44;
  // ficha grande
  const Hr = Math.min(Math.max(70, yBase - yAlta - (m.chica ? 38 : 50)), (w * 0.62) / 0.84, 390), W = Hr * 0.84, x = c - W / 2, y = yBase - 38 - Hr, canto = W * 0.1;
  const lineas = carta && !carta.honor ? (vuelta ? String(carta.zh).split(/(?<=[；，])/).slice(0, 3) : renglones(carta.es, 9)) : [];
  const largo = Math.max(1, ...lineas.map((l) => (vuelta ? l.length * 1.55 : l.length))), t = Math.min(W * (vuelta ? 0.38 : 0.27), (W * 1.36) / largo, (Hr * 0.5) / (lineas.length || 1));
  const regla = m.chica ? w - 40 : Math.min(w * 0.82, 820) * 0.985, hRegla = Math.min(96, Hr * 0.3);
  // mano final: las fichas de la sesión en una o dos reglas
  const tope = m.chica ? 5 : 7, fin = mano.slice(-tope * 2), filas = fin.length > tope ? 2 : 1, enFila = Math.ceil(fin.length / filas);
  const sm = Math.min((regla * 0.92) / (Math.max(3, enFila) * 1.05), W * (filas > 1 ? 0.45 : 0.62)), hm = sm * 1.19;
  const Regla = ({ y: yr }) => <g><path d={`M${c - regla / 2 + 10} ${yr - hRegla}h${regla - 20}L${c + regla / 2} ${yr}H${c - regla / 2}Z`} fill="url(#mem-madera)" /><path d={`M${c - regla / 2 + 10} ${yr - hRegla}h20L${c - regla / 2 + 21} ${yr}h-21zM${c + regla / 2 - 10} ${yr - hRegla}h-20L${c + regla / 2 - 21} ${yr}h21z`} fill="#e9b75a" /><path d={`M${c - regla * 0.45} ${yr - 6}h${regla * 0.9}`} stroke="#d8a347" strokeWidth="2" /></g>;
  const yFila = (f) => (filas > 1 ? yBase - (1 - f) * hm * 1.06 : yBase - (Hr - hm) * 0.45);
  return (
    <svg className="re34-mem__plana" viewBox={`0 0 ${w} ${h}`} width={w} height={h} translate="no">
      <defs>
        <radialGradient id="mem-pano" cx=".5" cy=".5" r=".72"><stop offset="0" stopColor="#25754c" /><stop offset=".6" stopColor="#175237" /><stop offset="1" stopColor="#0c3424" /></radialGradient>
        <linearGradient id="mem-madera" x2="0" y2="1"><stop offset="0" stopColor="#7a2f1e" /><stop offset=".5" stopColor="#5c1f14" /><stop offset="1" stopColor="#34100a" /></linearGradient>
        <linearGradient id="mem-hueso" x2=".25" y2="1"><stop offset="0" stopColor="#f8efda" /><stop offset=".8" stopColor="#f0e6cc" /><stop offset="1" stopColor="#dccba4" /></linearGradient>
        <linearGradient id="mem-bambu" x2=".25" y2="1"><stop offset="0" stopColor="#efbd63" /><stop offset="1" stopColor="#c58432" /></linearGradient>
      </defs>
      <path d={`M${a} ${yMarco}H${b}L${b2} ${h}H${a2}Z`} fill="url(#mem-madera)" />
      <path d={`M${i1} ${yMarco + g}H${j1}L${j2} ${h}H${i2}Z`} fill="url(#mem-pano)" stroke="#d8a347" strokeWidth="2" />
      <path d={`M${i1 + 14} ${yMarco + g + 12}H${j1 - 14}L${j2 - 18} ${h}M${i1 + 14} ${yMarco + g + 12}L${i2 + 18} ${h}`} fill="none" stroke="#d9ad55" strokeWidth="2.5" opacity=".8" />
      {[-1, 1].map((l) => <path key={l} transform={`translate(${l < 0 ? a : b} ${yMarco}) scale(${-l} 1)`} d={`M0 0H${g * 2.6}q${g * 0.3} ${g * 0.35} -${g * 0.1} ${g * 0.5}q${g * 0.25} ${g * 0.3} -${g * 0.2} ${g * 0.42}H${g * 0.95}L${g * 0.8} ${g * 1.7}q-${g * 0.2} ${g * 0.25} -${g * 0.4} 0q-${g * 0.3} ${g * 0.3} -${g * 0.55} 0Z`} fill="#c9953f" />)}
      {xs.map((cx, i) => {
        const n = Math.min(col * fil * 2, Math.max(0, cajas[i] - (carta?.caja === i ? 1 : 0)));
        return Array.from({ length: n }, (_, k) => {
          const s = Math.floor(k / 2), px = cx + ((s % col) - (col - 1) / 2) * fw * 1.03 - fw / 2, py = yMuro - (fil - Math.floor(s / col)) * fh * 0.94 - (k % 2) * alto - alto;
          return <g key={`${i}-${k}`}><rect x={px} y={py + fh * 0.6} width={fw} height={alto + fh * 0.4} rx="3" fill="#f1e4c3" /><rect x={px} y={py} width={fw} height={fh} rx="4" fill={i === 5 ? "#2b9a6c" : "#dfa54c"} stroke="rgba(80,40,10,.35)" /></g>;
        });
      })}
      {xs.map((cx, i) => <path key={i} d={`M${cx - paso * 0.42} ${yMuro - 10}v10h16M${cx + paso * 0.42} ${yMuro - 10}v10h-16`} fill="none" stroke="#d9ad55" strokeWidth="1.5" opacity=".7" />)}
      {carta && <Regla y={yBase} />}
      {Array.from({ length: fin.length ? filas : 0 }, (_, f) => (
        <g key={f}>
          <Regla y={yFila(f)} />
          {fin.slice(f * enFila, (f + 1) * enFila).map((h, i, r) => {
            const tx = c + (i - (r.length - 1) / 2) * sm * 1.05, ty = yFila(f) - hRegla * 0.4 - hm, ls = renglones(h.es, 9), tt = Math.min(sm * 0.24, (sm * 1.36) / Math.max(...ls.map((l) => l.length)));
            return <g key={i}><rect x={tx - sm / 2 + 2} y={ty - 6} width={sm - 4} height={hm} rx={sm * 0.07} fill="#c98a38" /><rect x={tx - sm / 2} y={ty} width={sm} height={hm} rx={sm * 0.075} fill="url(#mem-hueso)" />{ls.map((l, k) => <text key={k} x={tx} y={ty + hm / 2 + (k - (ls.length - 1) / 2) * tt * 1.06 + tt * 0.34} textAnchor="middle" fontFamily={SERIF} fontWeight="700" fontSize={tt} fill="#182f58">{l}</text>)}</g>;
          })}
        </g>
      ))}
      {carta && (
        <g>
          <path d={`M${x + W} ${y + Hr * 0.3}h${W * 0.4}q${W * 0.1} 0 ${W * 0.07} ${W * 0.12}L${x + W} ${y + Hr * 0.95}Z`} fill="#04170f" opacity=".45" />
          <rect x={x + canto * 0.25} y={y - canto * 0.75} width={W - canto * 0.5} height={Hr} rx={W * 0.07} fill={vuelta ? "#e9d8b0" : "#c98a38"} />
          <rect x={x} y={y} width={W} height={Hr} rx={W * 0.075} fill={vuelta ? "url(#mem-bambu)" : "url(#mem-hueso)"} />
          {carta.honor
            ? <text x={c} y={y + Hr * 0.5 + W * 0.26} textAnchor="middle" fontFamily={KAI} fontWeight="700" fontSize={W * 0.72} fill={carta.honor === "發" && !vuelta ? "#11603b" : "#a80f1f"}>{vuelta ? "福" : carta.honor}</text>
            : lineas.map((l, i) => <text key={i} x={c} y={y + Hr * 0.4 + (i - (lineas.length - 1) / 2) * t * 1.06 + t * 0.34} textAnchor="middle" fontFamily={vuelta ? KAI : SERIF} fontWeight="700" fontSize={t} fill={vuelta ? "#a80f1f" : "#182f58"}>{l}</text>)}
          {!carta.honor && vuelta && <text x={c} y={y + Hr * 0.87} textAnchor="middle" fontFamily={SERIF} fontWeight="700" fontSize={Math.min(W * 0.11, (W * 1.5) / carta.es.length)} fill="#1b2336">{carta.es}</text>}
          {!carta.honor && !vuelta && <text x={c} y={y + Hr * 0.87} textAnchor="middle" fontFamily={KAI} fontWeight="700" fontSize={W * (carta.caja % 5 ? 0.17 : 0.24)} fill="#a80f1f">{CAJA_ZH[carta.caja]}</text>}
        </g>
      )}
    </svg>
  );
}
