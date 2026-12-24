import * as React from "react";

// Iconos del marco. Dos familias:
//  · ILUSTRADOS (secciones y marcadores): piezas de oro, laca y jade con volumen, lienzo de 48 × 48. Luz arriba a la izquierda.
//  · TRAZOS (órdenes: menú, atrás, buscar…): una línea con el color del texto, lienzo de 24 × 24.
// Los degradados están una sola vez en la página (<DefsMarco/>, lo monta LightShell).
const u = (n) => `url(#mk34-${n})`;
const ORO = u("oro"), ORO_V = u("oro-v"), LACA = u("laca"), LACA_OSC = u("laca-osc"), JADE = u("jade"), JADE_OSC = u("jade-osc"), CREMA = u("crema");
const FILO = "#4a1608"; // contorno de tinta: recorta la pieza sobre el papel y se funde con la laca

const Parada = ([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />;
const Lineal = ({ id, x2 = 0.55, y2 = 1, p }) => (
  <linearGradient id={`mk34-${id}`} x1="0" y1="0" x2={x2} y2={y2}>
    {p.map(Parada)}
  </linearGradient>
);
const Radial = ({ id, cx = 0.36, cy = 0.28, r = 0.8, p }) => (
  <radialGradient id={`mk34-${id}`} cx={cx} cy={cy} r={r}>
    {p.map(Parada)}
  </radialGradient>
);

export const DefsMarco = React.memo(function DefsMarco() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <Lineal id="oro" p={[[0, "#fff6cf"], [0.3, "#fbd66b"], [0.68, "#dc9a2c"], [1, "#a4611a"]]} />
        <Lineal id="oro-v" x2={0} p={[[0, "#fff1bd"], [0.42, "#f4c550"], [1, "#b8741f"]]} />
        <Lineal id="oro-inv" p={[[0, "#9a5a16"], [0.5, "#d99a31"], [1, "#fff0b8"]]} />
        <Lineal id="laca" p={[[0, "#ff6a6a"], [0.32, "#d9203c"], [1, "#8d0a22"]]} />
        <Lineal id="laca-osc" p={[[0, "#a8142c"], [1, "#5a0715"]]} />
        <Lineal id="jade" p={[[0, "#a6f0c4"], [0.36, "#3fb277"], [1, "#14653f"]]} />
        <Lineal id="jade-osc" p={[[0, "#1f7d50"], [1, "#0c422a"]]} />
        <Lineal id="crema" x2={0.3} p={[[0, "#fffdf4"], [0.6, "#fbe9c4"], [1, "#e3bf85"]]} />
        <Lineal id="pelo" p={[[0, "#e58a3c"], [0.5, "#b4561d"], [1, "#6f2c0e"]]} />
        <Lineal id="llama" x2={0} p={[[0, "#ffce4a"], [0.45, "#ff8128"], [1, "#d3261f"]]} />
        <Radial id="noche" p={[[0, "#2f7a80"], [0.55, "#12404c"], [1, "#061a24"]]} />
        <Radial id="esmalte" p={[[0, "#e8344b"], [0.5, "#a80f27"], [1, "#58040f"]]} />
        <Radial id="nube" cx={0.38} cy={0.12} r={0.95} p={[[0, "#fffbe6"], [0.36, "#ffe69a"], [0.72, "#f0b23e"], [1, "#bd761d"]]} />
        <Radial id="nube-at" cx={0.4} cy={0.1} r={0.95} p={[[0, "#ffdf8c"], [0.55, "#dc9130"], [1, "#8d4a12"]]} />
        <Radial id="sombra" cx={0.5} cy={0.5} r={0.5} p={[[0, "#1c0207", 0.6], [1, "#1c0207", 0]]} />
      </defs>
    </svg>
  );
});

const brillo = { stroke: "#fff", strokeLinecap: "round", fill: "none" };
const ILUSTRADOS = {
  // Puerta paifang con el camino que la cruza
  ruta: (
    <>
      <path d="M13 45.5c2.8-6 7-9.5 8.3-15h5.4c1.3 5.5 5.5 9 8.3 15Z" fill={CREMA} stroke={FILO} strokeWidth="1.2" />
      <path d="M24 33v2.2M24 38v2.6" stroke="#c08a45" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8.5 25h5.4v18.5H8.5ZM34.1 25h5.4v18.5h-5.4Z" fill={LACA} stroke={FILO} strokeWidth="1.3" />
      <path d="M7 41h8.4v4H7ZM32.6 41H41v4h-8.4Z" fill={ORO} stroke={FILO} strokeWidth="1.2" />
      <path d="M6.5 20.5h35v6h-35Z" fill={ORO_V} stroke={FILO} strokeWidth="1.3" />
      <path d="M18.5 19h11v8.7h-11Z" fill={LACA_OSC} stroke="#ffe08a" strokeWidth="1.3" />
      <path d="M21.5 21.7v3.3M24 21.7v3.3M26.5 21.7v3.3" stroke="#ffe9a8" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M2.5 11.5c4.3 3.2 9.5 3.5 21.5 3.5s17.2-.3 21.5-3.5c-.4 5.6-3 9-7 9h-29c-4 0-6.6-3.4-7-9Z" fill={JADE} stroke={FILO} strokeWidth="1.4" />
      <path d="M11.5 3.5C15 6.5 18.8 6.7 24 4.2c5.2 2.5 9 2.3 12.5-.7-.3 6-3 9.7-6.2 9.7H17.7c-3.2 0-5.9-3.7-6.2-9.7Z" fill={JADE} stroke={FILO} strokeWidth="1.4" />
      <path d="M14.5 15.8v4M19 16v4M24 16.1v4M29 16v4M33.5 15.8v4M19.5 8.5v4M24 7.6v5M28.5 8.5v4" stroke="#0c4a2e" strokeOpacity=".55" strokeWidth="1.2" />
      <circle cx="24" cy="3.2" r="2.2" fill={ORO} stroke={FILO} strokeWidth="1" />
      <path d="M5.5 14.6c4 1.9 9 2.2 14 2.3M14.5 7.4c2 1 4 1.1 6 .6" {...brillo} strokeWidth="1.3" strokeOpacity=".75" />
    </>
  ),
  // Libro cosido con hilo, tapa de jade
  unidades: (
    <g transform="translate(24 24) scale(1.1) translate(-23.7 -24.5)">
      <path d="m8 11.5 25.5-6.8 7.3 29.6-25.5 7.9Z" fill={LACA_OSC} stroke={FILO} strokeWidth="1.3" />
      <path d="m8.2 14 25-6.7 7 28.3-25 7.7Z" fill={CREMA} stroke={FILO} strokeWidth="1" />
      <path d="m6 12 24.5-7.5 8.2 28.3-24.5 9Z" fill={JADE} stroke={FILO} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m6 12 6-1.85 8.2 28.9-6 2.8Z" fill={JADE_OSC} />
      <path d="m8.5 17.5 5-1.5M10.3 24l5-1.6M12.2 30.5l5-1.7M14 36.8l5-1.8M13.5 16l5.7 19" fill="none" stroke="#fff3cf" strokeWidth="1.5" strokeLinecap="round" />
      <path d="m18.5 12.6 8.5-2.6 4.3 14.8-8.5 2.8Z" fill={CREMA} stroke="#e0a63a" strokeWidth="1.4" />
      <path d="m22 14.2 3.4-1M23 17.6l3.4-1M24 21l3.4-1.1" stroke="#a80f27" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M31.5 36.5 34.5 45l2.7-2.4 3.4 1.2-3-9.2Z" fill={LACA} stroke={FILO} strokeWidth="1.2" />
      <path d="M13.8 11.3 29.3 6.6" {...brillo} strokeWidth="1.3" strokeOpacity=".8" />
    </g>
  ),
  // Fichas de memoria que vuelven
  repaso: (
    <>
      <rect x="15" y="4.5" width="22" height="29" rx="3.5" transform="rotate(16 26 19)" fill={LACA} stroke={FILO} strokeWidth="1.4" />
      <rect x="18" y="8" width="16" height="22" rx="2" transform="rotate(16 26 19)" fill="none" stroke="#ffd978" strokeWidth="1.2" />
      <rect x="10" y="8" width="22" height="29" rx="3.5" transform="rotate(3 21 22)" fill={JADE} stroke={FILO} strokeWidth="1.4" />
      <rect x="5.5" y="12.5" width="23" height="30" rx="3.5" transform="rotate(-9 17 27)" fill={CREMA} stroke={FILO} strokeWidth="1.5" />
      <path d="M23.5 22.3a8.3 8.3 0 1 0 1.7 6.9" fill="none" stroke="#b3122b" strokeWidth="3.2" strokeLinecap="round" />
      <path d="m26 17.3-.3 7.7-7-2.5Z" fill="#b3122b" stroke="#b3122b" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="17.2" cy="27.8" r="2.3" fill={ORO} stroke="#8a4d12" strokeWidth=".9" />
      <circle cx="37.5" cy="36.5" r="7.5" fill={ORO} stroke={FILO} strokeWidth="1.4" />
      <path d="M37.5 32.3v4.5l3 1.9" fill="none" stroke="#5f2508" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32.8 34.3a5.3 5.3 0 0 1 3-2.9" {...brillo} strokeWidth="1.2" strokeOpacity=".85" />
    </>
  ),
  // Sello imperial: pomo de oro, bloque de jade tallado y la huella roja debajo
  dele: (
    <>
      <path d="M5 41.5h38v4.5H5Z" fill={LACA} stroke={FILO} strokeWidth="1.1" />
      <path d="M8.5 43.7h5M16.5 43.7h3M22.5 43.7h7M32.5 43.7h7" stroke="#ffd9c4" strokeOpacity=".85" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M7 24.5 12 19.5h31l-5 5Z" fill="#c9f7dc" stroke={FILO} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M38 24.5l5-5v14.5L38 40Z" fill={JADE_OSC} stroke={FILO} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M7 24.5h31V40H7Z" fill={JADE} stroke={FILO} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M10 27.5h25v9.5H10Z" fill="none" stroke="#ffe08a" strokeWidth="1.4" />
      <path d="M13.5 34.5v-4.5h6.5v2.5h-3M31.5 34.5v-4.5H25v2.5h3M22.5 30v4.5" fill="none" stroke="#ffe08a" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M14.5 21.5c0-2.5 2.5-3.2 5.2-3.7 1.3-.8 1-2.8-.7-4.3h12c-1.7 1.5-2 3.5-.7 4.3 2.7.5 5.2 1.2 5.2 3.7-4 1.9-17 1.9-21 0Z" fill={ORO} stroke={FILO} strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="25" cy="8.5" r="6.8" fill={ORO} stroke={FILO} strokeWidth="1.5" />
      <path d="M18.4 9.5c4 2.3 9.2 2.3 13.2 0" fill="none" stroke="#8a4d12" strokeWidth="1.3" />
      <circle cx="25" cy="11" r="1.7" fill={LACA} stroke="#fff0b8" strokeWidth=".8" />
      <path d="M20.5 7.3A5 5 0 0 1 24 3.9M9.5 22.8 13 20.8h12" {...brillo} strokeWidth="1.5" strokeOpacity=".9" />
    </>
  ),
  // Dado de laca y moneda
  juegos: (
    <>
      <path d="M22 3.5 39.5 12 22 21 4.5 12Z" fill="#ff7d78" stroke={FILO} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M4.5 12 22 21v21L5.7 32.8Z" fill={LACA} stroke={FILO} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M39.5 12 22 21v21l16.3-9.2Z" fill={LACA_OSC} stroke={FILO} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M5.5 12.5 22 21l16.5-8.5M22 21v20" fill="none" stroke="#ffd978" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="22" cy="12" rx="4" ry="2.3" fill="#fffaf0" />
      <g fill="#fff6e0">
        <ellipse cx="9.5" cy="20" rx="1.8" ry="2.5" transform="rotate(-16 9.5 20)" />
        <ellipse cx="17" cy="33.5" rx="1.8" ry="2.5" transform="rotate(-16 17 33.5)" />
        <ellipse cx="13.3" cy="26.7" rx="1.8" ry="2.5" transform="rotate(-16 13.3 26.7)" />
        <ellipse cx="26.5" cy="25.5" rx="1.7" ry="2.4" transform="rotate(16 26.5 25.5)" />
        <ellipse cx="34" cy="21" rx="1.7" ry="2.4" transform="rotate(16 34 21)" />
      </g>
      <circle cx="35" cy="35" r="9.7" fill={ORO} stroke={FILO} strokeWidth="1.5" />
      <circle cx="35" cy="35" r="7.2" fill="none" stroke="#9a5a16" strokeOpacity=".7" strokeWidth="1.1" />
      <path d="M32.3 32.3h5.4v5.4h-5.4Z" fill="#5c1509" stroke="#fff0b8" strokeWidth="1.1" />
      <path d="M27.6 33a7.7 7.7 0 0 1 4.2-5" {...brillo} strokeWidth="1.4" strokeOpacity=".9" />
    </>
  ),
  // Campana de bronce y sus ondas
  pronunciacion: (
    <>
      <path d="M7.2 17.5c-3 5.2-3 11.8 0 17M40.8 17.5c3 5.2 3 11.8 0 17" fill="none" stroke="#3fb277" strokeWidth="2.7" strokeLinecap="round" />
      <path d="M11.5 21c-1.7 3.4-1.7 7.6 0 11M36.5 21c1.7 3.4 1.7 7.6 0 11" fill="none" stroke="#e2354b" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 10.5C17.5 6 20 2.7 24 2.7s6.5 3.3 4 7.8" fill="none" stroke={FILO} strokeWidth="4.6" strokeLinecap="round" />
      <path d="M20 10.5C17.5 6 20 2.7 24 2.7s6.5 3.3 4 7.8" fill="none" stroke="#f4c550" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="24" cy="40.5" r="4" fill={LACA} stroke={FILO} strokeWidth="1.3" />
      <path d="M24 9.5c6 0 8.8 3.7 9.4 11.5.4 6 1.5 10.5 3.6 14.5-2.4 3-6 3.3-13 3.3s-10.6-.3-13-3.3c2.1-4 3.2-8.5 3.6-14.5.6-7.8 3.4-11.5 9.4-11.5Z" fill={ORO} stroke={FILO} strokeWidth="1.5" />
      <path d="M12.2 33.5c3 1.9 6.5 2.2 11.8 2.2s8.8-.3 11.8-2.2M14.9 20.5h18.2M14.3 27.5h19.4" fill="none" stroke="#8a4d12" strokeWidth="1.3" />
      <path d="M20 21.5h8v5h-8Z" fill={LACA} stroke="#fff0b8" strokeWidth="1" />
      <circle cx="17.3" cy="24" r="1.3" fill="#fff3c4" stroke="#8a4d12" strokeWidth=".7" />
      <circle cx="30.7" cy="24" r="1.3" fill="#c98a28" stroke="#8a4d12" strokeWidth=".7" />
      <path d="M17.3 18.5c.6-3.6 2-5.7 4.2-6.5" {...brillo} strokeWidth="1.7" strokeOpacity=".85" />
    </>
  ),
  // Tomo grueso de laca con cantoneras y cinta de jade
  diccionario: (
    <>
      <path d="M12 38.5h28.5v5.5H12c-3.2 0-3.2-5.5 0-5.5Z" fill={CREMA} stroke={FILO} strokeWidth="1.3" />
      <path d="M12.5 40.3h27M12.5 42.2h27" stroke="#c99f62" strokeWidth=".9" />
      <path d="M9 7.5c0-2.5 1.5-4 4-4h26.5v35H12.5c-2 0-3.5 1-3.5 3Z" fill={LACA} stroke={FILO} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 7.5c0-2.5 1.5-4 4-4h2.5v35h-3c-2 0-3.5 1-3.5 3Z" fill={LACA_OSC} />
      <path d="M9 41.5c0 2 1 3.3 3.3 3.3h28.2" fill="none" stroke="#7f0a1e" strokeWidth="2" strokeLinecap="round" />
      <path d="M9.5 10.5h6M9.3 14h6M9.3 30h6M9.3 33.5h6" stroke="#ffd978" strokeWidth="1.5" />
      <path d="M33 3.6h6.5v6.5ZM39.5 32v6.5H33Z" fill={ORO} stroke={FILO} strokeWidth=".9" strokeLinejoin="round" />
      <circle cx="27.3" cy="20.5" r="9" fill={ORO} stroke={FILO} strokeWidth="1.3" />
      <circle cx="27.3" cy="20.5" r="6.9" fill={CREMA} stroke="#a4611a" strokeWidth=".9" />
      <path d="M27.3 15.6v1.7M23 18.6h8.6M30.3 18.7c-.9 3.2-3.3 5.6-6.8 6.9M24.3 18.7c.9 3.2 3.3 5.6 6.8 6.9" fill="none" stroke="#a80f27" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M19.5 38.5h5v8l-2.5-2.2-2.5 2.2Z" fill={JADE} stroke={FILO} strokeWidth="1" strokeLinejoin="round" />
      <path d="M18.5 6h11" {...brillo} strokeWidth="1.5" strokeOpacity=".7" />
    </>
  ),
  // Cara del Rey Mono con la diadema de oro
  tutor: (
    <>
      <circle cx="7.5" cy="26" r="5.5" fill={u("pelo")} stroke={FILO} strokeWidth="1.3" />
      <circle cx="40.5" cy="26" r="5.5" fill={u("pelo")} stroke={FILO} strokeWidth="1.3" />
      <circle cx="7.8" cy="26" r="2.7" fill="#ffcfa0" />
      <circle cx="40.2" cy="26" r="2.7" fill="#f0b07c" />
      <path d="M24 5.5c2.2-1.7 4-1.5 5.5-.5 7.5 1.5 11 8 11 17.5 0 12-6.5 21-16.5 21s-16.5-9-16.5-21C7.5 13 11 6.5 18.5 5c1.5-1 3.3-1.2 5.5.5Z" fill={u("pelo")} stroke={FILO} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M24 22.5c2.5-4.3 12.5-4 12.5 3.5 0 3-1.5 4.3-2.3 6.5-1.2 5-5 8.5-10.2 8.5s-9-3.5-10.2-8.5c-.8-2.2-2.3-3.5-2.3-6.5 0-7.5 10-7.8 12.5-3.5Z" fill="#ffdcb0" stroke="#8a4417" strokeWidth="1" />
      <path d="M14.5 33.5c1.7 4 5 6.5 9.5 6.5s7.8-2.5 9.5-6.5c-2 2-5.3 3-9.5 3s-7.5-1-9.5-3Z" fill="#f2b581" fillOpacity=".7" />
      <ellipse cx="18.3" cy="26.3" rx="2.5" ry="3.1" fill="#3a1206" />
      <ellipse cx="29.7" cy="26.3" rx="2.5" ry="3.1" fill="#3a1206" />
      <circle cx="17.5" cy="25.2" r="1" fill="#fff" />
      <circle cx="28.9" cy="25.2" r="1" fill="#fff" />
      <path d="M22.6 31h2.8" stroke="#a5552a" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M19.3 34.3c2.9 2.5 6.5 2.5 9.4 0" fill="none" stroke="#7c1d12" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M8.3 18.5C12.5 14.3 18 12.7 24 12.7s11.5 1.6 15.7 5.8l-.9-4.7C34.5 10.2 29.5 8.6 24 8.6s-10.5 1.6-14.8 5.2Z" fill={ORO} stroke={FILO} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M24 13.7c-1.2-3-5-3.5-5.7-.9-.5 2 2 3 2.9 1.4M24 13.7c1.2-3 5-3.5 5.7-.9.5 2-2 3-2.9 1.4" fill="none" stroke={FILO} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M24 13.7c-1.2-3-5-3.5-5.7-.9-.5 2 2 3 2.9 1.4M24 13.7c1.2-3 5-3.5 5.7-.9.5 2-2 3-2.9 1.4" fill="none" stroke="#ffd45f" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M11.8 14c2.2-1.7 4.2-2.7 6.5-3.3" {...brillo} strokeWidth="1.3" strokeOpacity=".9" />
    </>
  ),
  // Televisor con marco de madera lacada
  tv: (
    <>
      <path d="m15.5 3.5 7.5 8M32.5 3.5l-7.5 8" stroke={FILO} strokeWidth="3.6" strokeLinecap="round" />
      <path d="m15.5 3.5 7.5 8M32.5 3.5l-7.5 8" stroke="#f4c550" strokeWidth="1.9" strokeLinecap="round" />
      <path d="m10 39-2.5 6h6L15 39ZM38 39l2.5 6h-6L33 39Z" fill={ORO} stroke={FILO} strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="3.5" y="10.5" width="41" height="30" rx="6" fill={LACA} stroke={FILO} strokeWidth="1.5" />
      <rect x="7" y="14" width="27" height="23" rx="4" fill={ORO} stroke={FILO} strokeWidth="1" />
      <rect x="9" y="16" width="23" height="19" rx="3" fill={JADE_OSC} />
      <path d="M9 19c0-2 1-3 3-3h13L12 35c-2 0-3-1-3-3Z" fill="#7fe6b0" fillOpacity=".34" />
      <path d="M17.5 20.5v10l8.5-5Z" fill={CREMA} stroke="#fff6d8" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="39.2" cy="18.5" r="2.5" fill={ORO} stroke={FILO} strokeWidth=".9" />
      <circle cx="39.2" cy="25.5" r="2.5" fill={ORO} stroke={FILO} strokeWidth=".9" />
      <path d="M37 31.5h4.5M37 34.5h4.5" stroke="#ffd978" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M9 12.5h25" {...brillo} strokeWidth="1.3" strokeOpacity=".65" />
    </>
  ),
  // Montaña con la bandera arriba
  progreso: (
    <>
      <path d="M3 42.5 14.5 24l6 8L30 14.5l15 28Z" fill={JADE} stroke={FILO} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M30 14.5 45 42.5H31l-4-9 4-6-3-5Z" fill={JADE_OSC} fillOpacity=".8" />
      <path d="M30 14.5 25 23.6l3.4-.8 2 2.5 2.2-2.3 3.3 1Z" fill="#fffaf0" stroke={FILO} strokeWidth="1" strokeLinejoin="round" />
      <path d="M10 42.5c4-3.5 12-1.5 13-5.5.7-3-4-3.5-2.5-6" fill="none" stroke="#ffe08a" strokeWidth="2.2" strokeLinecap="round" strokeDasharray=".1 4" />
      <path d="M30 16V3" stroke={FILO} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M30 16V3" stroke="#f4c550" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M31 3.5c4-1.5 6 2 10.5 0l-2 4.2 2 4c-4.5 2-6.5-1.5-10.5 0Z" fill={LACA} stroke={FILO} strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="10.5" cy="10.5" r="6" fill={ORO} stroke={FILO} strokeWidth="1.3" />
      <path d="M7 9.5a4 4 0 0 1 2.7-2.7" {...brillo} strokeWidth="1.3" />
    </>
  ),
  // Armario de laca con cajones: «Más»
  mas: (
    <>
      <path d="M5 9.5 9 5h34l-4 4.5Z" fill="#ff7d78" stroke={FILO} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M39 9.5 43 5v31l-4 5Z" fill={LACA_OSC} stroke={FILO} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M8 41h5l-1.5 4H8ZM36 41h-5l1.5 4H36Z" fill={ORO} stroke={FILO} strokeWidth="1" />
      <rect x="5" y="9.5" width="34" height="31.5" rx="1.5" fill={LACA} stroke={FILO} strokeWidth="1.5" />
      <g fill={u("esmalte")} stroke="#ffd978" strokeWidth="1.4">
        <rect x="8" y="12.5" width="12.7" height="11.2" rx="1.2" />
        <rect x="23.3" y="12.5" width="12.7" height="11.2" rx="1.2" />
        <rect x="8" y="26.8" width="12.7" height="11.2" rx="1.2" />
        <rect x="23.3" y="26.8" width="12.7" height="11.2" rx="1.2" />
      </g>
      <g fill={ORO} stroke={FILO} strokeWidth=".9">
        <circle cx="14.3" cy="18" r="2.5" />
        <circle cx="29.7" cy="18" r="2.5" />
        <circle cx="14.3" cy="32.3" r="2.5" />
        <circle cx="29.7" cy="32.3" r="2.5" />
      </g>
    </>
  ),
  // Marcadores
  racha: (
    <>
      <path d="M25 3c1.5 7.5 13.5 12.5 13.5 26 0 9.5-6.5 16-14.5 16S9.5 38.5 9.5 30c0-6.5 3.5-10.5 5.8-14 1 3.5 2.2 5 4.2 6C18.5 14 20.5 7.5 25 3Z" fill={u("llama")} stroke={FILO} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M24.5 23c.5 5 7 7.3 7 13.5 0 4.5-3.3 7.2-7.5 7.2s-7.5-2.9-7.5-7c0-3.5 2-5.2 3.2-7.2.7 1.6 1.4 2.3 2.3 2.7-.2-3.5.6-6.6 2.5-9.2Z" fill="#ffeaa0" />
      <path d="M13.3 31c0-3.5 1-6 2.3-8" {...brillo} strokeWidth="1.8" strokeOpacity=".75" />
    </>
  ),
  xp: (
    <>
      <path d="M28.5 2.5 8.5 27h12L17 45.5 39.5 19H26.3Z" fill={ORO} stroke={FILO} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M25.5 8.5 13 24.3" {...brillo} strokeWidth="1.9" strokeOpacity=".9" />
      <path d="m20.7 40 13.8-17.7h-6" fill="none" stroke="#a4611a" strokeWidth="1.5" strokeLinejoin="round" />
    </>
  ),
  vidas: (
    <>
      <path d="M24 43.5C12.5 35.5 4 28 4 17.8 4 10.5 9.3 6 14.8 6c4 0 7.2 2 9.2 5.5C26 8 29.2 6 33.2 6 38.7 6 44 10.5 44 17.8c0 10.2-8.5 17.7-20 25.7Z" fill={LACA} stroke={FILO} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M41 17.5C40 27 32 34.5 24 40" fill="none" stroke="#5a0715" strokeOpacity=".5" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M8.7 18.5c-.2-4.5 2.3-7.5 5.8-7.8" {...brillo} strokeWidth="2.6" strokeOpacity=".9" />
    </>
  ),
};

const TRAZOS = {
  ajustes: (
    <>
      <path d="M4 7h9M17.5 7H20M4 17h2.5M11 17h9" />
      <circle cx="15.2" cy="7" r="2.2" />
      <circle cx="8.8" cy="17" r="2.2" />
    </>
  ),
  menu: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <path d="M9.3 4.5v15" />
    </>
  ),
  atras: <path d="M19.5 12h-15M10.5 5.5 4 12l6.5 6.5" />,
  buscar: (
    <>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.5 15.5 4.7 4.7" />
    </>
  ),
  salir: <path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14M10 12h10M16.5 8.2 20.3 12l-3.8 3.8" />,
  compartir: (
    <>
      <path d="M12 15V3.8M7.8 7.5 12 3.5l4.2 4" />
      <path d="M8 11H6.5a2 2 0 0 0-2 2v5.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13a2 2 0 0 0-2-2H16" />
    </>
  ),
  idioma: <path d="M3.5 6h10M8.5 3.5V6M11.5 6c-1 4.2-3.8 7.2-7.5 9M5.8 9c1.2 2.8 3.5 4.8 6.2 6M12.5 20.5l4-10 4 10M14 17h5" />,
};

export const IconoMarco = React.memo(function IconoMarco({ nombre, tamano = 22 }) {
  const trazo = TRAZOS[nombre];
  if (trazo)
    return (
      <svg className="wkm-ic" viewBox="0 0 24 24" width={tamano} height={tamano} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        {trazo}
      </svg>
    );
  return (
    <svg className="wkm-ic mk34-ic" viewBox="0 0 48 48" width={tamano} height={tamano} fill="none" aria-hidden="true" focusable="false">
      {ILUSTRADOS[nombre] || ILUSTRADOS.unidades}
    </svg>
  );
});
