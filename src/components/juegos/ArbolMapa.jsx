// v34 · Mapa mental: el árbol en maceta (盆景) que crece. Tronco y ramas con cuerpo, copas de pino y flores que se abren
// con cada acierto. Se dibuja en los píxeles del hueco disponible: las ramas llegan siempre hasta sus rótulos.
import * as React from "react";

const N = 22;
const bez = (p, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]);
};
const f1 = (n) => n.toFixed(1);

/** Rama con cuerpo: cinta que se estrecha de `g0` a `g1` a lo largo de una curva, con nudos */
export function cinta(p, g0, g1, nudos = 0.1, corre = 0) {
  const a = [], b = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, y] = bez(p, t), [x2, y2] = bez(p, Math.min(1, t + 0.01)), [x1, y1] = bez(p, Math.max(0, t - 0.01));
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
    const g = ((g0 + (g1 - g0) * Math.pow(t, 0.8)) / 2) * (1 + nudos * Math.sin(t * 19 + p[3][0]) * (1 - t));
    a.push(`${f1(x + nx * g * (1 + corre))} ${f1(y + ny * g * (1 + corre))}`);
    b.unshift(`${f1(x - nx * g * (1 - corre))} ${f1(y - ny * g * (1 - corre))}`);
  }
  return `M${a.join("L")}L${b.join("L")}Z`;
}
const trazo = (p) => `M${p[0].map(f1)}C${p[1].map(f1)} ${p[2].map(f1)} ${p[3].map(f1)}`;

/** Copa de pino en forma de nube */
function Copa({ x, y, k, i }) {
  return (
    <g className="jp34-copa" style={{ transform: `translate(${x}px, ${y}px) scale(${k})`, "--i": i }}>
      <g>
        <path d="M-74 16 C-92 12 -90 -12 -68 -14 C-66 -36 -38 -44 -24 -30 C-12 -54 24 -54 32 -32 C50 -44 74 -30 70 -10 C92 -8 92 14 72 17 C44 27 -46 27 -74 16Z" fill="url(#jp34-m-copa)" />
        <path d="M-66 6 C-58 -6 -44 -8 -34 0 M-22 -12 C-10 -26 8 -26 18 -14 M-8 10 C2 0 18 0 28 8 M40 -10 C50 -18 60 -14 64 -6 M-56 -8 C-50 -18 -40 -22 -30 -18" fill="none" stroke="#c9f0b4" strokeOpacity="0.55" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M-70 15 C-40 27 44 27 70 15 C44 20 -40 20 -70 15Z" fill="#072417" opacity="0.65" />
      </g>
    </g>
  );
}
function Flor({ x, y, k, i }) {
  return (
    <g style={{ transform: `translate(${x}px, ${y}px) scale(${k})` }}>
      <g className="jp34-flor" style={{ "--i": i }}>
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-6.6" rx="5.6" ry="7.4" fill="url(#jp34-m-petalo)" transform={`rotate(${a})`} />)}
        <circle r="3.6" fill="#ffd75e" stroke="#c8641e" strokeWidth="0.8" />
      </g>
    </g>
  );
}
const SITIOS = [[-46, -18], [30, -26], [2, -38], [56, -4], [-66, 2], [-18, -8]]; // dónde se abren las flores en la copa

export function TintesMapa() {
  return (
    <defs>
      <linearGradient id="jp34-m-copa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a4dc8c" /><stop offset="0.45" stopColor="#3c9a5c" /><stop offset="1" stopColor="#0e4a2c" /></linearGradient>
      <linearGradient id="jp34-m-madera" x1="0" x2="1"><stop offset="0" stopColor="#2e140a" /><stop offset="0.35" stopColor="#9a6238" /><stop offset="0.6" stopColor="#6d3e20" /><stop offset="1" stopColor="#2a1208" /></linearGradient>
      <linearGradient id="jp34-m-rama" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b27a48" /><stop offset="0.5" stopColor="#74431f" /><stop offset="1" stopColor="#35180b" /></linearGradient>
      <radialGradient id="jp34-m-petalo" cx="0.5" cy="1" r="1"><stop offset="0" stopColor="#d8204e" /><stop offset="0.45" stopColor="#ff8fa8" /><stop offset="1" stopColor="#ffe3e6" /></radialGradient>
      <linearGradient id="jp34-m-maceta" x1="0" x2="1"><stop offset="0" stopColor="#0d2f4c" /><stop offset="0.3" stopColor="#3f86b4" /><stop offset="0.55" stopColor="#1f5a86" /><stop offset="1" stopColor="#081f34" /></linearGradient>
      <linearGradient id="jp34-m-oro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0b8" /><stop offset="0.5" stopColor="#e9b440" /><stop offset="1" stopColor="#8a5e10" /></linearGradient>
      <radialGradient id="jp34-m-savia"><stop offset="0" stopColor="#fffbe0" /><stop offset="0.35" stopColor="#ffdf7a" /><stop offset="1" stopColor="#ffb43a" stopOpacity="0" /></radialGradient>
    </defs>
  );
}

/**
 * <Arbol w h ramas={[{ id, x, y, hechas, cupo }]} avance={0–1} pulso={{ id, n }} florido />
 * (x, y): punto donde la rama sujeta su rótulo · pulso: rama por la que sube la savia (cambia n en cada acierto)
 */
export function Arbol({ w, h, ramas, avance, pulso, florido }) {
  const cx = w / 2, m = Math.min(1.5, Math.max(0.72, Math.min(w / 420, h / 400)));
  const suelo = h - 40 * m, cima = Math.min(...ramas.map((r) => r.y)) + (h < 330 ? 4 : 0);
  const grosor = (44 + 26 * avance) * m;
  const tronco = [[cx, suelo + 4], [cx + 46 * m, suelo - (suelo - cima) * 0.32], [cx - 54 * m, suelo - (suelo - cima) * 0.62], [cx + 4 * m, cima]];
  const lista = [...ramas].sort((a, b) => a.y - b.y).map((r) => {
    // nace en el tronco, más abajo que su punta, y sube curvándose hacia fuera
    const alto = Math.min(suelo - 60 * m, r.y + 46 * m + Math.abs(r.x - cx) * 0.16);
    let t = 0.1;
    for (let q = 0.1; q <= 0.98; q += 0.02) if (Math.abs(bez(tronco, q)[1] - alto) < Math.abs(bez(tronco, t)[1] - alto)) t = q;
    const o = bez(tronco, t), d = r.x - o[0], s = Math.sign(d) || 1;
    const fin = [r.x + s * Math.min(26, w * 0.05), r.y - 4];
    return { ...r, t, s, p: [o, [o[0] + d * 0.36, o[1] + 6], [r.x - d * 0.3, r.y + 14 * m], fin] };
  });
  // ramitas con su copa a lo largo de cada rama y en la cima: van llenando el árbol
  const paso = w > 700 ? [0.34, 0.62] : ramas.length > 4 ? [] : [0.5];
  const brotes = lista.flatMap((r) => paso.map((t, i) => {
    const o = bez(r.p, t), alto = (30 + ((i + ramas.indexOf(ramas.find((x) => x.id === r.id))) % 2) * 20) * m;
    return { p: [o, [o[0] + r.s * 4, o[1] - alto * 0.4], [o[0] + r.s * 16 * m, o[1] - alto * 0.6], [o[0] + r.s * 12 * m, o[1] - alto]], k: 0.62 };
  }));
  for (const s of [-1, 1]) {
    const o = bez(tronco, 0.86);
    brotes.push({ p: [o, [o[0] + s * 16 * m, o[1] - 6 * m], [o[0] + s * 40 * m, o[1] - 14 * m], [o[0] + s * 50 * m, cima + (s < 0 ? 4 : 12) * m]], k: 0.8 });
  }
  const vivo = pulso && lista.find((r) => r.id === pulso.id);
  return (
    <svg className={`jp34-arbol${florido ? " is-florido" : ""}`} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <TintesMapa />
      {brotes.map((b, i) => <path key={i} className="jp34-madera" d={cinta(b.p, 9 * m, 3 * m)} fill="url(#jp34-m-rama)" stroke="#1d0b04" strokeWidth="1" />)}
      {lista.map((r) => (
        <g key={r.id}>
          <path className="jp34-madera" d={cinta(r.p, (19 + 9 * avance) * m, 5 * m)} fill="url(#jp34-m-rama)" stroke="#1d0b04" strokeWidth="1.2" />
          <path className="jp34-madera" d={cinta(r.p, 3.4 * m, 1 * m, 0, -1.6)} fill="#e0a871" opacity="0.6" />
        </g>
      ))}
      <path className="jp34-madera" d={cinta(tronco, grosor, 12 * m, 0.16)} fill="url(#jp34-m-madera)" stroke="#1d0b04" strokeWidth="1.6" />
      {[-0.55, -0.1, 0.42].map((c) => <path key={c} className="jp34-madera" d={cinta(tronco, grosor * 0.12, 1.4, 0.5, c * 8)} fill={c < 0 ? "#dca06a" : "#241007"} opacity={c < 0 ? 0.42 : 0.5} />)}
      {/* raíces, tierra y maceta esmaltada */}
      <g transform={`translate(${cx} ${suelo}) scale(${m})`}>
        <path d="M-22 -8 C-30 6 -52 4 -66 14 H66 C52 4 34 6 22 -8 C10 4 -8 4 -22 -8Z" fill="url(#jp34-m-madera)" stroke="#1d0b04" strokeWidth="1.2" />
        <path d="M-86 14 C-70 2 -44 8 -30 10 C-8 4 18 4 34 10 C54 4 76 4 86 14Z" fill="#2f6b34" /><path d="M-80 13 C-66 5 -48 9 -34 11 M38 11 C54 6 70 6 80 13" stroke="#8fd07a" strokeWidth="2.4" fill="none" />
        <path d="M-92 14 H92 L78 44 H-78Z" fill="url(#jp34-m-maceta)" /><path d="M-98 10 H98 V19 H-98Z" fill="url(#jp34-m-oro)" />
        <path d="M-60 34 c0 -9 11 -9 11 -1 c0 5 -7 5 -7 0 M-28 34 c0 -9 11 -9 11 -1 c0 5 -7 5 -7 0 M4 34 c0 -9 11 -9 11 -1 c0 5 -7 5 -7 0 M36 34 c0 -9 11 -9 11 -1 c0 5 -7 5 -7 0" fill="none" stroke="#ffe08a" strokeWidth="2" strokeLinecap="round" />
      </g>
      {brotes.map((b, i) => {
        const [x, y] = b.p[3], k = (0.4 + b.k * avance) * m;
        return <g key={i}><Copa x={x} y={y} k={k} i={i} />{florido && SITIOS.slice(0, 4).map(([a, c], n) => <Flor key={n} x={x + a * k} y={y + c * k} k={m * 0.9} i={i + n} />)}</g>;
      })}
      {/* copas de cada rama, con una flor por acierto */}
      {lista.map((r, i) => {
        const k = (0.42 + 0.5 * (r.hechas / (r.cupo || 1))) * m * (ramas.length > 4 ? 0.7 : 1), x = r.x + r.s * (ramas.length > 4 ? 22 : 10), y = r.y - (ramas.length > 4 ? 6 : 12) * m;
        const flores = florido ? 6 : Math.min(6, r.hechas * (r.cupo === 1 ? 3 : 2));
        return (
          <g key={`c${r.id}`}>
            <Copa x={x} y={y} k={k} i={i + 2} />
            {SITIOS.slice(0, flores).map(([a, b], n) => <Flor key={n} x={x + a * k} y={y + b * k} k={m * (ramas.length > 4 ? 0.75 : 0.9 + (n % 3) * 0.16)} i={n % 3} />)}
          </g>
        );
      })}
      {vivo && (
        <circle key={pulso.n} className="jp34-savia" r={20 * m} fill="url(#jp34-m-savia)" style={{ offsetPath: `path("${trazo([tronco[0], tronco[1], [vivo.p[0][0], vivo.p[0][1] + 40], vivo.p[0]])} ${trazo(vivo.p).replace("M", "L")}")` }} />
      )}
    </svg>
  );
}

/** Paisaje de montañas al amanecer, detrás del árbol */
export const Paisaje = React.memo(function Paisaje() {
  return (
    <svg className="jp34-paisaje" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="jp34-p-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b2b33" /><stop offset="0.38" stopColor="#235c5c" /><stop offset="0.66" stopColor="#c79a5e" /><stop offset="0.8" stopColor="#f3c583" /></linearGradient>
        <linearGradient id="jp34-p-1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a8f80" /><stop offset="1" stopColor="#e6bd84" /></linearGradient>
        <linearGradient id="jp34-p-2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f6660" /><stop offset="1" stopColor="#b39a6c" /></linearGradient>
        <linearGradient id="jp34-p-3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#123f3c" /><stop offset="1" stopColor="#0a2321" /></linearGradient>
        <radialGradient id="jp34-p-sol"><stop offset="0" stopColor="#fff6d6" /><stop offset="0.34" stopColor="#ffe3a0" /><stop offset="0.36" stopColor="#ffd98c" stopOpacity="0.45" /><stop offset="1" stopColor="#ffd98c" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#jp34-p-cielo)" />
      <circle cx="600" cy="380" r="330" fill="url(#jp34-p-sol)" />
      <path d="M0 560 C40 470 70 380 110 372 C150 370 168 470 214 500 C250 420 282 300 330 296 C376 300 392 440 440 520 C520 560 660 560 760 520 C800 420 830 330 872 328 C916 332 930 450 980 490 C1020 420 1050 372 1090 372 C1140 380 1170 470 1200 520 V800 H0Z" fill="url(#jp34-p-1)" />
      <path d="M0 640 C60 600 90 520 150 516 C210 520 230 600 300 630 C420 670 700 676 840 640 C920 610 950 540 1010 536 C1080 540 1130 610 1200 630 V800 H0Z" fill="url(#jp34-p-2)" />
      <path d="M0 730 C160 670 300 690 440 716 C600 742 760 740 900 706 C1020 680 1120 690 1200 720 V800 H0Z" fill="url(#jp34-p-3)" />
      <g fill="#fff3d6" opacity="0.32"><path d="M40 560 h240 a14 14 0 0 1 0 28 H100 a12 12 0 0 1 0 -24Z" /><path d="M760 590 h300 a14 14 0 0 1 0 28 H820 a12 12 0 0 1 0 -24Z" /><path d="M430 640 h220 a11 11 0 0 1 0 22 H480Z" /></g>
      <g fill="none" stroke="#fff3d6" strokeWidth="4" strokeLinecap="round" opacity="0.75"><path d="M250 190 q14 -14 26 0 q14 -14 28 -2" /><path d="M320 230 q10 -10 19 0 q10 -10 20 -1" /><path d="M900 160 q12 -12 23 0 q12 -12 24 -1" /></g>
    </svg>
  );
});
