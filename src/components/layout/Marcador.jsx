// Racha, XP y vidas como fichas, y el anillo de la meta de hoy. Los usan la barra superior (PC, tableta y móvil),
// el menú lateral y la hoja «Más». Todo sale de useGame() y getStreak().
import * as React from "react";
import { Link } from "react-router";
import { IconoMarco } from "./IconosMarco.jsx";
import { useGame } from "../../lib/gamification.js";
import { getStreak } from "../../lib/streak.js";
import { precargar } from "../../lib/precarga.js";

const corto = (n) => (n >= 10000 ? `${(Math.floor(n / 100) / 10).toLocaleString("es-ES")}k` : n);

// Salta cuando su número cambia: hacia arriba si sube, sacudida si baja (una vida perdida)
function useSalto(valor) {
  const ref = React.useRef(null);
  const antes = React.useRef(valor);
  React.useEffect(() => {
    const previo = antes.current;
    antes.current = valor;
    if (previo === valor || !ref.current?.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cuadros =
      valor > previo
        ? [{ transform: "none" }, { transform: "translateY(-7px) scale(1.16) rotate(-4deg)", offset: 0.35 }, { transform: "translateY(1px) scale(.97)", offset: 0.7 }, { transform: "none" }]
        : [{ transform: "none" }, { transform: "translateX(-4px) rotate(-5deg)" }, { transform: "translateX(4px) rotate(5deg)" }, { transform: "translateX(-2px)" }, { transform: "none" }];
    ref.current.animate(cuadros, { duration: 460, easing: "cubic-bezier(.3, .7, .3, 1)" });
  }, [valor]);
  return ref;
}

export function Ficha({ clase, icono, valor, titulo, tamano = 20, children }) {
  const ref = useSalto(valor);
  return (
    <span className={`mk34-ficha ${clase}`} title={titulo} ref={ref}>
      <IconoMarco nombre={icono} tamano={tamano} />
      <b translate="no">{corto(valor)}</b>
      {children}
    </span>
  );
}

export function Marcador({ tamano = 20 }) {
  const g = useGame();
  const racha = getStreak();
  return (
    <Link to="/mi-dele" className="wkm-marcador" aria-label={`Racha ${racha}, ${g.xp} XP, ${g.hearts} vidas · 连续天数 ${racha}, 经验 ${g.xp}, 生命 ${g.hearts}`} onPointerEnter={() => precargar("/mi-dele")}>
      <Ficha clase="racha" icono="racha" valor={racha} titulo="Racha · 连续天数" tamano={tamano} />
      <Ficha clase="xp" icono="xp" valor={g.xp} titulo={`Nivel ${g.level}: ${g.into}/${g.need} XP`} tamano={tamano} />
      <Ficha clase="vidas" icono="vidas" valor={g.hearts} titulo="Vidas · 生命" tamano={tamano} />
    </Link>
  );
}

// Anillo de la meta: aro de oro, foso y el tramo ganado hoy (jade al cumplirla)
export function AnilloMeta({ tamano = 40 }) {
  const juego = useGame();
  const radio = 18;
  const vuelta = 2 * Math.PI * radio;
  const pct = Math.min(100, juego.goalPct);
  const cumplida = juego.goalPct >= 100;
  const fin = (pct / 100) * 2 * Math.PI;
  return (
    <span className={`mk34-anillo ${cumplida ? "is-cumplida" : ""}`} style={{ width: tamano, height: tamano }}>
      <svg viewBox="0 0 48 48" width={tamano} height={tamano} aria-hidden="true">
        <circle cx="24" cy="24" r="23" fill="url(#mk34-oro)" />
        <circle cx="24" cy="24" r="21.6" fill="#1d0308" />
        <circle cx="24" cy="24" r={radio} fill="none" stroke="#f2c14e" strokeOpacity=".16" strokeWidth="5" />
        <circle cx="24" cy="24" r={radio} fill="none" stroke="#ffe08a" strokeOpacity=".5" strokeWidth="1.2" strokeDasharray=".8 8.625" />
        {pct > 0 && (
          <>
            <circle className="mk34-anillo__valor" cx="24" cy="24" r={radio} fill="none" stroke={cumplida ? "url(#mk34-jade)" : "url(#mk34-oro)"} strokeWidth="5" strokeLinecap="round" strokeDasharray={vuelta} strokeDashoffset={vuelta * (1 - pct / 100)} transform="rotate(-90 24 24)" />
            {!cumplida && <circle cx={24 + radio * Math.sin(fin)} cy={24 - radio * Math.cos(fin)} r="1.5" fill="#fffdf0" />}
          </>
        )}
        <circle cx="24" cy="24" r="14.4" fill="url(#mk34-esmalte)" stroke="#f2c14e" strokeOpacity=".7" strokeWidth=".9" />
        {cumplida && <path d="m18 24.5 4.2 4.2 8-9" fill="none" stroke="#fff3cf" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      {!cumplida && <b translate="no">{juego.dailyXp}</b>}
    </span>
  );
}

// El sello de la casa: 悟 tallado en laca (el gorro de Navidad se cuelga de él)
export const SelloMarca = () => (
  <span className="wkm-marca__sello" translate="no" aria-hidden="true">
    <i>悟</i>
  </span>
);
