import * as React from "react";

// Iconos del menú: un solo trazo con el color del texto (los de ui/NavIcon son medallones de oro).
// Mismos motivos: pagoda, rollo, medalla, farol, gong, taijitu, libro, Rey Mono, televisor.
const DIBUJOS = {
  ruta: (
    <>
      <path d="M3.5 9.5 12 4l8.5 5.5M3.5 9.5h17" />
      <path d="M6 15h12M6.8 15l1.4-5.5M17.2 15l-1.4-5.5" />
      <path d="M7.5 20.5V15M16.5 20.5V15M4 20.5h16M10.5 20.5v-2.7h3v2.7" />
    </>
  ),
  unidades: (
    <>
      <rect x="3.5" y="3.8" width="17" height="3.4" rx="1.7" />
      <rect x="3.5" y="16.8" width="17" height="3.4" rx="1.7" />
      <path d="M5.8 7.2v9.6M18.2 7.2v9.6M9 10.4h6M9 13.6h4" />
    </>
  ),
  repaso: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a4.25 4.25 0 0 1 0 8.5 4.25 4.25 0 0 0 0 8.5" />
      <circle cx="12" cy="7.8" r=".9" fill="currentColor" />
      <circle cx="12" cy="16.2" r=".9" fill="currentColor" />
    </>
  ),
  dele: (
    <>
      <circle cx="12" cy="9.2" r="5.7" />
      <path d="m8.6 13.8-2 6.7 3-1.4 1.7 1.9 1-3.6M15.4 13.8l2 6.7-3-1.4-1.7 1.9" />
      <path d="m12 6.6.85 1.7 1.9.28-1.37 1.33.32 1.89L12 10.9l-1.7.9.32-1.89-1.37-1.33 1.9-.28Z" fill="currentColor" stroke="none" />
    </>
  ),
  juegos: (
    <>
      <path d="M12 2.5v2M9 4.5h6M9 17.3h6M12 17.3v4M10 21.3h4" />
      <ellipse cx="12" cy="10.9" rx="7.6" ry="6.4" />
      <path d="M12 4.5c-3.4 3.6-3.4 9.2 0 12.8M12 4.5c3.4 3.6 3.4 9.2 0 12.8" />
    </>
  ),
  pronunciacion: (
    <>
      <path d="M5 4h14M8 4v3M16 4v3" />
      <circle cx="12" cy="13" r="6.6" />
      <circle cx="12" cy="13" r="2" fill="currentColor" stroke="none" />
      <path d="M2.8 10c-.8 2-.8 4 0 6M21.2 10c.8 2 .8 4 0 6" />
    </>
  ),
  diccionario: (
    <>
      <path d="M12 6.3C9.6 4.6 6.7 4.4 3.5 5v13.2c3.2-.6 6.1-.4 8.5 1.3 2.4-1.7 5.3-1.9 8.5-1.3V5c-3.2-.6-6.1-.4-8.5 1.3Z" />
      <path d="M12 6.3v13.2M6.3 9.2c1.1-.1 2.1 0 3 .4M6.3 12.7c1.1-.1 2.1 0 3 .4M14.7 9.6c.9-.4 1.9-.5 3-.4" />
    </>
  ),
  tutor: (
    <>
      <path d="M5.6 9.5a2.6 2.6 0 1 0 0 5M18.4 9.5a2.6 2.6 0 1 1 0 5" />
      <path d="M12 5.2c4 0 6.6 3 6.6 7 0 4.2-2.9 7.3-6.6 7.3s-6.6-3.1-6.6-7.3c0-4 2.6-7 6.6-7Z" />
      <path d="M7.6 8.2c2.7-1.5 6.1-1.5 8.8 0" />
      <circle cx="9.7" cy="12.2" r=".95" fill="currentColor" stroke="none" />
      <circle cx="14.3" cy="12.2" r=".95" fill="currentColor" stroke="none" />
      <path d="M10 15.6c1.3.9 2.7.9 4 0" />
    </>
  ),
  tv: (
    <>
      <path d="m8.5 3 3.5 3.5L15.5 3" />
      <rect x="3" y="6.5" width="18" height="12.5" rx="2.6" />
      <path d="M10.4 10.2v5l4.2-2.5Z" fill="currentColor" />
      <path d="M7 19v1.8M17 19v1.8" />
    </>
  ),
  progreso: (
    <>
      <path d="M3.8 17.5a8.6 8.6 0 1 1 16.4 0" />
      <path d="m12 15.5 3.8-5M7 20h10" />
      <circle cx="12" cy="15.5" r="1.4" fill="currentColor" />
    </>
  ),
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
};

export function IconoMarco({ nombre, tamano = 22 }) {
  return (
    <svg className="wkm-ic" viewBox="0 0 24 24" width={tamano} height={tamano} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {DIBUJOS[nombre] || DIBUJOS.unidades}
    </svg>
  );
}
