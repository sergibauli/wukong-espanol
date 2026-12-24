import * as React from "react";

/*
 * La mesa: laca roja oscura con un paisaje de oro incrustado (maki-e), dibujado aquí a trazos.
 * Tres planos (luna, montes, nubes) que se mueven un poco con el puntero en PC. Solo transform; nada se anima en reposo.
 */
export function FondoLaca() {
  const raiz = React.useRef(null);
  React.useEffect(() => {
    if (!window.matchMedia?.("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return undefined;
    let raf = 0;
    const mover = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raiz.current?.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3));
        raiz.current?.style.setProperty("--py", (e.clientY / innerHeight - 0.5).toFixed(3));
      });
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", mover);
    };
  }, []);
  return (
    <div className="un34-fondo" ref={raiz} aria-hidden="true">
      <i className="un34-fondo__luna" />
      <svg className="un34-fondo__montes" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="un34Oro" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffe7a6" />
            <stop offset=".5" stopColor="#d79c35" />
            <stop offset="1" stopColor="#8d5714" />
          </linearGradient>
          <linearGradient id="un34Monte" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7c1420" />
            <stop offset="1" stopColor="#2a060b" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path fill="url(#un34Monte)" opacity=".6" d="M0 300C80 250 120 170 190 160s90 90 150 100 90-120 160-150 110 90 170 120 100-60 170-90 120 60 180 90 120-40 180-50V420H0Z" />
        <g fill="none" stroke="url(#un34Oro)" strokeWidth="1.6" strokeLinecap="round">
          <path d="M0 300C80 250 120 170 190 160s90 90 150 100 90-120 160-150 110 90 170 120 100-60 170-90 120 60 180 90 120-40 180-50" />
          <path opacity=".55" d="M150 185c20 30 14 60 34 86M205 172c4 40 30 56 34 92M470 138c12 44 2 78 26 118M520 118c0 52 34 70 40 122M810 158c10 34 0 60 18 90M856 150c6 34 30 48 38 78" />
          <path opacity=".5" d="M0 372c90-26 170-26 260 0s180 26 280 0 200-26 300 0 230 22 360-6M60 398c100-20 180-18 270 0s210 14 300-4 210-16 330 4" />
          <path d="M986 214v-46m-30 46h62m-52-22h42l8 8h-58Zm6-22h30l8 8h-46Zm8-20h14l7 8h-28Zm7-14v14M972 214v-14m28 14v-14" />
        </g>
      </svg>
      {["izq", "der"].map((l) => (
        <svg key={l} className={`un34-fondo__nube es-${l}`} viewBox="0 0 260 110">
          <path
            fill="none"
            stroke="url(#un34Oro)"
            strokeWidth="3"
            strokeLinecap="round"
            d="M4 96h206c30 0 42-18 36-36s-30-22-42-8 2 26 14 20M190 48c-4-28-36-38-56-20-10-22-48-24-56 4s18 38 30 24-4-24-14-18M78 40c-24-6-44 8-42 28s26 22 32 8-10-18-16-10M30 110h120"
          />
        </svg>
      ))}
    </div>
  );
}
