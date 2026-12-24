// v34 · El mismo globo en SVG (proyección ortográfica): se ve mientras carga el 3D y cuando no hay WebGL.
import * as React from "react";
import { PAISES, TIERRAS } from "./tierras.js";

const G = Math.PI / 180, R = 100;
function camino(pts, lon0, lat0) {
  const s0 = Math.sin(lat0 * G), c0 = Math.cos(lat0 * G);
  let visible = false;
  const d = pts.map(([lon, lat]) => {
    const l = (lon - lon0) * G, f = lat * G, z = s0 * Math.sin(f) + c0 * Math.cos(f) * Math.cos(l);
    let x = Math.cos(f) * Math.sin(l), y = c0 * Math.sin(f) - s0 * Math.cos(f) * Math.cos(l);
    if (z > 0) visible = true; else { const h = Math.hypot(x, y) || 1; x /= h; y /= h; } // lo de detrás se pega al borde
    return `${(x * R).toFixed(1)} ${(-y * R).toFixed(1)}`;
  });
  return visible ? `M${d.join("L")}Z` : "";
}
const denso = (p) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6); return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });

export function GloboPlano({ pais }) {
  const [lon, lat] = PAISES[pais]?.faro || [-44, 12], l0 = lat * 0.6;
  const tierras = React.useMemo(() => TIERRAS.map((p) => camino(denso(p), lon, l0)).join(""), [lon, l0]);
  return (
    <svg className="re34-videos__plano" viewBox="-150 -140 300 290" aria-hidden="true">
      <defs>
        <radialGradient id="re34-mar" cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#1f6a72" /><stop offset=".6" stopColor="#0c3a44" /><stop offset="1" stopColor="#041a20" /></radialGradient>
        <linearGradient id="re34-pan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe09a" /><stop offset="1" stopColor="#b57f25" /></linearGradient>
      </defs>
      <ellipse cx="0" cy="138" rx="86" ry="8" fill="#1c0307" opacity=".6" />
      <path d="M-62 136h124l-10-14H-52zM-8 122h16l-4-14h-8z" fill="#8a5a22" stroke="#e0ab4c" />
      <circle r="124" fill="none" stroke="#a8712c" strokeWidth="9" /><circle r="124" fill="none" stroke="#f2cf83" strokeWidth="8" strokeDasharray=".9 5.6" opacity=".7" />
      <circle r={R} fill="url(#re34-mar)" />
      <path d={tierras} fill="url(#re34-pan)" stroke="#7c4f12" strokeWidth=".7" strokeLinejoin="round" />
      {Object.entries(PAISES).map(([n, p]) => <path key={n} d={p.lineas.map((l) => camino(denso(l), lon, l0)).join("")} fill={n === pais ? "#c8102e" : "none"} stroke="#7c4f12" strokeWidth=".8" />)}
      {Object.entries(PAISES).map(([n, p]) => {
        const d = camino([p.faro], lon, l0);
        if (!d) return null;
        const [x, y] = d.slice(1, -1).split(" ").map(Number);
        return <g key={n} transform={`translate(${x} ${y})`}><circle r="13" cy="-9" fill="#ff8a2c" opacity={n === pais ? 0.4 : 0.14} /><path d="M0 0v-4" stroke="#ffd98a" strokeWidth="1.4" /><ellipse cy="-9" rx="6" ry="5.4" fill={n === pais ? "#ff5a26" : "#a5101d"} stroke="#ffd98a" /></g>;
      })}
      <path d="M-130 20A130 34 0 0 0 130 20" fill="none" stroke="#a8712c" strokeWidth="10" /><path d="M-130 20A130 34 0 0 0 130 20" fill="none" stroke="#f2cf83" strokeWidth="8" strokeDasharray=".9 5" opacity=".75" />
    </svg>
  );
}
