// v38 · Tornillos: el mismo tablero dibujado con SVG, para aparatos sin 3D. Misma interfaz que la clase Taller.
import * as React from "react";
import { R, aflojar, pesar, tapadoPor } from "./logica.js";
const TINTAS = ["#c81e36", "#0d7346", "#1d58b8", "#7434b8"], VIDRIO = ["#21c08a", "#3b8bff", "#ffa800", "#ff5c8f", "#9a6bff", "#25c8e6"];

export class TallerPlano {
  constructor(svg, { alMover, alCaer, pintar }) { Object.assign(this, { svg, alMover, alCaer, pintar, plano: true, brillan: new Set(), quieto: !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches }); this.ro = new ResizeObserver(() => this.refrescar()); this.ro.observe(svg); }
  ponerNivel(n) { this.nivel = n; this.abierta = false; this.refrescar(); return Promise.resolve(); }
  refrescar() { this.pintar(); requestAnimationFrame(() => !this.muerta && this.nivel && this.alMover(this)); }
  encuadrar(libre) { this.libre = libre; this.refrescar(); }
  libre_(t) { return t.en === "placa" && !tapadoPor(this.nivel.placas, t); }
  donde(t) { const s = this.svg.getBoundingClientRect(), v = this.svg.viewBox.baseVal, e = Math.min(s.width / v.width, s.height / v.height), o = this.svg.offsetParent?.getBoundingClientRect?.() || this.svg.parentElement.getBoundingClientRect(); return { x: s.left - o.left + s.width / 2 + t.x * e, y: s.top - o.top + s.height / 2 + t.y * e, d: R * 2 * e }; }
  sacudir() {} brillar(ids) { if (ids.size === this.brillan.size && [...ids].every((i) => this.brillan.has(i))) return; this.brillan = ids; this.refrescar(); }
  async quitar(t, _meta, alSalir) { const p = aflojar(this.nivel, t); if (p.suelta) this.alCaer?.(p); alSalir?.(p); this.mover(); }
  mover = () => { cancelAnimationFrame(this.id); let antes = performance.now(); const f = (a) => { if (this.muerta) return; const s = pesar(this.nivel, Math.min(0.05, (a - antes) / 1000), this.quieto); antes = a; this.pintar(); this.alMover(this); if (s) this.id = requestAnimationFrame(f); }; this.id = requestAnimationFrame(f); };
  abrir() { this.abierta = true; this.refrescar(); return new Promise((ok) => setTimeout(ok, this.quieto ? 0 : 900)); }
  destruir() { this.muerta = true; this.ro.disconnect(); cancelAnimationFrame(this.id); }
}

export function TableroPlano({ taller }) {
  const n = taller?.nivel; if (!n) return null;
  const linea = (l) => `M${l.map((q) => q.map((v) => v.toFixed(2)).join(" ")).join("L")}Z`;
  return (
    <>
      <rect x={-n.W / 2 - 0.7} y={-n.H / 2 - 0.7} width={n.W + 1.4} height={n.H + 1.4} rx="0.5" fill="#8f0c21" stroke="#e0a93c" strokeWidth="0.08" />
      <rect x={-n.W / 2 - 0.4} y={-n.H / 2 - 0.4} width={n.W + 0.8} height={n.H + 0.8} rx="0.2" fill={taller.abierta ? "#ffe9b0" : "#0c3b30"} stroke="#e0a93c" strokeWidth="0.06" />
      {n.placas.map((p, i) => p.fuera ? null : (
        <g key={i}>
          <g transform={`translate(${p.x} ${p.y}) rotate(${(p.a * 180) / Math.PI})`}><path d={linea(p.f.borde)} fill={VIDRIO[i % 6]} fillOpacity="0.78" stroke="#ffe2a0" strokeWidth="0.09" />{n.tornillos.filter((t) => t.placa === i).map((t) => <circle key={t.id} cx={t.local[0]} cy={t.local[1]} r="0.27" fill="#0c3b30" stroke="#ffe2a0" strokeWidth="0.05" />)}</g>
          {n.tornillos.filter((t) => t.placa === i && t.en === "placa").map((t) => (
            <g key={t.id} transform={`translate(${t.x} ${t.y})`}><circle r={R} fill={TINTAS[t.pos]} stroke={taller.brillan.has(t.id) ? "#fff6c0" : "#e0a93c"} strokeWidth={taller.brillan.has(t.id) ? 0.14 : 0.08} /><text textAnchor="middle" y="0.12" fontSize={t.sil.length > 3 ? 0.3 : 0.38} fontWeight="800" fill="#fff">{t.sil}</text></g>
          ))}
        </g>
      ))}
    </>
  );
}
