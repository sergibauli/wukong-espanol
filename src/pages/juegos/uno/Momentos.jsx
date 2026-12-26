// v37 · Los golpes de efecto de UNO, por delante de la mesa: talismán que te deja quieto (salto), flechas que giran con el
// anillo (cambio de sentido), +2 y +4 que caen sobre quien roba, y el medallón de «¡UNO!». Son adorno: el Rey Mono lo dice con palabras.
import * as React from "react";
import { MONO, YO } from "./unoLogica.js";

export function Momentos({ estado, d }) {
  const s = estado.suceso, [uno, setUno] = React.useState(null);
  // «¡UNO!» dura lo suyo aunque el otro ya esté jugando
  React.useEffect(() => { if (estado.fin !== null || s.tipo === "reparto") setUno(null); else if (s.tipo === "juega" && estado.manos[s.quien].length === 1) setUno({ paso: estado.paso, quien: s.quien }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [estado.paso]);
  React.useEffect(() => { if (!uno) return undefined; const t = setTimeout(() => setUno(null), 3200); return () => clearTimeout(t); }, [uno]);
  if (estado.fin !== null) return null;
  const tam = { "--t": `${Math.round(Math.max(d.bajo ? 62 : 84, Math.min(150, d.wc * 1.05)))}px` };
  return (
    <div className="un-momentos" aria-hidden="true" style={tam}>
      {s.tipo === "juega" && <Golpe key={estado.paso} s={s} d={d} />}
      {uno && <span key={`u${uno.paso}`} className="un-uno" style={{ left: d.W < 600 ? d.W / 2 : d.disco.x, top: d.disco.y }}><b lang="es">¡UNO!</b><i>{uno.quien === YO ? "Te queda una · 只剩一张" : "Al Rey Mono le queda una · 猴王只剩一张"}</i></span>}
    </div>
  );
}

function Golpe({ s, d }) {
  const [fuera, setFuera] = React.useState(false); // con «menos movimiento» no hay animación que lo retire
  React.useEffect(() => { const t = setTimeout(() => setFuera(true), s.robadas > 2 ? 3700 : 2300); return () => clearTimeout(t); }, []);
  const aMi = s.quien === MONO, r = d.disco.r;
  const victima = aMi ? { left: d.W / 2, top: d.mano.y + Math.min(d.mano.h * 0.5, 90) } : { left: d.abanico.x, top: d.abanico.y }; // sobre sus cartas: la cara queda libre
  if (fuera) return null;
  return (
    <>
      {s.robadas > 0 && <b className={`un-castigo es-${s.color} ${s.robadas > 2 ? "es-dragon" : ""}`} style={victima}>+{s.robadas}</b>}
      {s.carta.type === "skip" && <span className={`un-talisman ${aMi ? "" : "es-suyo"}`} style={victima}><i translate="no">定</i><small>¡Quieto!</small></span>}
      {s.carta.type === "reverse" && (
        <svg className="un-giro" viewBox="-110 -110 220 220" style={{ left: d.disco.x, top: d.disco.y, width: r * 2.1, height: r * 2.1, "--plano": Math.cos((d.mesa.inclinacion * Math.PI) / 180).toFixed(3) }}>
          <g>{[0, 180].map((a) => <g key={a} transform={`rotate(${a})`}><path className="es-borde" d="M-94 -8A94 94 0 0 1 58 -74M-107 -24L-94 -4L-77 -21" /><path d="M-94 -8A94 94 0 0 1 58 -74M-107 -24L-94 -4L-77 -21" /></g>)}</g>
        </svg>
      )}
    </>
  );
}
