import * as React from "react";
import { createPortal } from "react-dom";
import { FuegosArtificiales } from "./FuegosArtificiales.jsx";
import { CapaOla, FiguraMono } from "./MonoVida.jsx";
import { SelloPasaporte, fechaSello } from "./SelloPasaporte.jsx";

/*
  Celebración al completar una clase (o la unidad entera): «lo que aprendes devuelve el color al mapa» (水墨 → 彩色).
  Capa fija con pointer-events: none. Guion (ms; el resto de tiempos, en v34-ruta-vida.css con --s):
    0      el Rey Mono del camino salta con el bastón en alto (evento «rt34-golpe», lo atiende MonoVida)
    400    golpe en la parada: evento «rt34-color» { x, y } y ola de tinta que se vuelve color; el fondo abre su color desde ahí
    650    baja la luz, el sello de laca asoma, se arma y cae · 1050 impacto: onda en el suelo, polvo de oro y pétalos 3D
    1130   los hanzi se estampan con tinta · 1190 el rollo de papel se abre · después, los fuegos
    saliendo: todo baja encogiéndose hasta la parada, que se enciende.
  - tipo "clase": «第N课 完成»; "unidad": «通关» con el Rey Mono detrás y el sello del pasaporte estampado en el rollo.
  - Opcionales: titulo / tituloZh (de la clase), hechas / total (clases de la unidad) y numero / parada (sello del pasaporte).
  Con prefers-reduced-motion solo hay un fundido, sin eventos.
*/
const GOLPE = 400;
const GRUESO = 9; // láminas que dan canto al sello
// Reparto fijo de los pétalos: ángulo de salida, alcance, altura, profundidad y giro
const PETALOS = Array.from({ length: 18 }, (_, i) => {
  const a = ((i * 137.5) % 360) * (Math.PI / 180);
  const lejos = 150 + ((i * 53) % 150);
  return {
    "--x": `${Math.round(Math.cos(a) * lejos * 1.25)}px`,
    "--y": `${-70 - ((i * 71) % 190)}px`,
    "--z": `${Math.round(Math.sin(a) * 260)}px`,
    "--g": `${(i % 2 ? 1 : -1) * (320 + ((i * 97) % 380))}deg`,
    "--eje": `${(i % 3) + 1}, ${((i * 2) % 5) - 2}, ${i % 2 ? 1 : 0.4}`,
    "--t": `${1700 + ((i * 131) % 900)}ms`,
    "--l": `${11 + ((i * 5) % 8)}px`,
  };
});

// La parada recién hecha, en coordenadas de pantalla
function leerParada() {
  const r = document.querySelector(".rp-recien .path-node, .rp-recien")?.getBoundingClientRect();
  if (!r?.width) return { x: window.innerWidth / 2, y: window.innerHeight * 0.55 };
  return { x: r.left + r.width / 2, y: Math.max(40, Math.min(window.innerHeight - 40, r.top + r.height * 0.7)) };
}

// Cara del sello: marco de oro biselado, greca 回纹 y campo de laca con ondas 青海波 grabadas
function CaraSello({ id }) {
  return (
    <svg viewBox="0 0 220 220" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}oro`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6cf" />
          <stop offset=".22" stopColor="#edbb4b" />
          <stop offset=".45" stopColor="#8f5a17" />
          <stop offset=".62" stopColor="#f7d983" />
          <stop offset="1" stopColor="#8a5212" />
        </linearGradient>
        <radialGradient id={`${id}laca`} cx=".32" cy=".22" r="1">
          <stop offset="0" stopColor="#ee3a4c" />
          <stop offset=".45" stopColor="#bd0f2a" />
          <stop offset="1" stopColor="#5f0514" />
        </radialGradient>
        <linearGradient id={`${id}brillo`} x1="0" y1="0" x2=".7" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".42" />
          <stop offset=".4" stopColor="#fff" stopOpacity=".04" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <pattern id={`${id}greca`} width="16" height="16" patternUnits="userSpaceOnUse" x="14" y="14">
          <path d="M2 14V2h12v9H6V6h4" fill="none" stroke="#f0c25a" strokeWidth="1.7" />
        </pattern>
        <pattern id={`${id}ondas`} width="24" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 12a12 12 0 0 1 24 0M4 12a8 8 0 0 1 16 0M8 12a4 4 0 0 1 8 0M-12 6a12 12 0 0 1 24 0M12 6a12 12 0 0 1 24 0" fill="none" stroke="#ffd98a" strokeWidth=".9" />
        </pattern>
      </defs>
      <rect x="1" y="1" width="218" height="218" rx="24" fill={`url(#${id}oro)`} />
      <rect x="8" y="8" width="204" height="204" rx="18" fill="#3d0309" />
      <rect x="10" y="10" width="200" height="200" rx="16" fill={`url(#${id}laca)`} />
      <path fillRule="evenodd" d="M14 14h192v192H14zM30 30v160h160V30z" fill={`url(#${id}greca)`} opacity=".85" />
      <rect x="33" y="33" width="154" height="154" rx="9" fill="#2c0207" opacity=".5" />
      <rect x="35" y="35" width="150" height="150" rx="8" fill={`url(#${id}laca)`} stroke={`url(#${id}oro)`} strokeWidth="2.6" />
      <rect x="38" y="38" width="144" height="144" rx="6" fill={`url(#${id}ondas)`} opacity=".16" />
      <path d="M10 26a16 16 0 0 1 16-16h168L10 176z" fill={`url(#${id}brillo)`} />
      <path d="M5 60V25A20 20 0 0 1 25 5h90" fill="none" stroke="#fffdf0" strokeOpacity=".9" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Celebracion({ tipo = "clase", n = 1, lugar, saliendo = false, titulo, tituloZh, hechas, total, numero, parada, palabras = [] }) {
  const id = React.useId().replace(/:/g, "");
  const esUnidad = tipo === "unidad";
  const [quieto] = React.useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const [conFuegos, setConFuegos] = React.useState(!quieto);
  const [destino, setDestino] = React.useState(null); // función: el scroll acompaña al mono mientras la energía cae
  const refConjunto = React.useRef(null);
  const refOla = React.useRef(null);
  const refLlegada = React.useRef(null);
  const encender = (el) => {
    if (!el) return null;
    const p = leerParada();
    el.style.transform = `translate(${p.x.toFixed(0)}px, ${p.y.toFixed(0)}px)`;
    el.classList.add("enciende");
    return p;
  };

  // El golpe: la tinta del mapa se vuelve color desde la parada
  React.useEffect(() => {
    if (quieto) return undefined;
    window.dispatchEvent(new CustomEvent("rt34-golpe", { detail: { golpe: GOLPE } }));
    const reloj = setTimeout(() => {
      const p = encender(refOla.current);
      if (p) window.dispatchEvent(new CustomEvent("rt34-color", { detail: p }));
    }, GOLPE);
    return () => clearTimeout(reloj);
  }, [quieto]);

  React.useLayoutEffect(() => {
    if (!saliendo || quieto) return undefined;
    const punto = leerParada();
    const caja = refConjunto.current.getBoundingClientRect();
    refConjunto.current.style.setProperty("--dx", `${(punto.x - caja.left - caja.width / 2).toFixed(0)}px`);
    refConjunto.current.style.setProperty("--dy", `${(punto.y - caja.top - caja.height / 2).toFixed(0)}px`);
    setDestino(() => leerParada);
    const reloj = setTimeout(() => encender(refLlegada.current), 600);
    return () => clearTimeout(reloj);
  }, [saliendo, quieto]);

  const fecha = React.useMemo(() => fechaSello(Date.now()), []);
  const columnas = esUnidad ? ["通关"] : [`第${n}课`, "完成"];
  const conCuenta = !esUnidad && total > 1 && hechas > 0;
  let orden = 0;

  return createPortal(
    <div className={`rt34-fiesta de-${tipo} ${saliendo ? "saliendo" : ""}`} role="status" aria-live="polite">
      {!quieto && (
        <span className="rt34-f-ola" ref={refOla} aria-hidden="true">
          <CapaOla capa="tinta" />
          <CapaOla capa="color" />
          <i />
        </span>
      )}
      <div className="rt34-f-velo" aria-hidden="true" />
      {conFuegos && <FuegosArtificiales nivel={tipo} destino={destino} onFin={() => setConFuegos(false)} />}
      <div className="rt34-f-temblor">
        <div className="rt34-f-conjunto" ref={refConjunto}>
          {esUnidad && (
            <div className="rt34-f-mono" aria-hidden="true">
              <span className="rt34-f-rayos" />
              <span className="rt34-f-brinco">
                <FiguraMono pose="feliz" />
              </span>
            </div>
          )}
          <div className="rt34-f-escena">
            <span className="rt34-f-halo" aria-hidden="true" />
            <span className="rt34-f-suelo" aria-hidden="true">
              <i className="sombra" />
              <i className="onda" />
              <i className="onda dos" />
            </span>
            <div className="rt34-f-cae">
              <div className="rt34-f-mece">
                {Array.from({ length: GRUESO }, (_, i) => (
                  <i key={i} className="rt34-f-canto" style={{ transform: `translateZ(${-(GRUESO - i) * 2.6}px)` }} aria-hidden="true" />
                ))}
                <div className="rt34-f-cara">
                  <CaraSello id={id} />
                  <div className="rt34-f-hanzi" translate="no" lang="zh-CN">
                    {columnas.map((columna) => (
                      <span key={columna}>
                        {[...columna].map((letra) => {
                          const k = orden++;
                          return (
                            <i key={k} style={{ "--k": k }}>
                              <b>{letra}</b>
                            </i>
                          );
                        })}
                      </span>
                    ))}
                  </div>
                  <span className="rt34-f-reflejo" aria-hidden="true" />
                </div>
              </div>
            </div>
            {!quieto && (
              <span className="rt34-f-petalos" aria-hidden="true">
                {PETALOS.map((estilo, i) => (
                  <i key={i} className={i % 3 === 1 ? "hoja" : ""} style={estilo} />
                ))}
              </span>
            )}
          </div>
          <div className={`rt34-f-rollo ${esUnidad && parada ? "con-sello" : ""}`}>
            <span className="rt34-f-papel" aria-hidden="true" />
            <span className="rt34-f-vara izq" aria-hidden="true" />
            <span className="rt34-f-vara der" aria-hidden="true" />
            <div className="rt34-f-texto">
              <b>{esUnidad ? "¡Unidad superada!" : "¡Clase completada!"}</b>
              <span lang="zh-CN">{esUnidad ? "单元通关 · 获得护照印章" : `第${n}课完成 · 继续前进`}</span>
              {!esUnidad && titulo && (
                <em>
                  {titulo} {tituloZh && <i lang="zh-CN">{tituloZh}</i>}
                </em>
              )}
              {palabras.length > 0 && (
                <span className="rt34-f-palabras">
                  {palabras.map((p) => (
                    <span key={p.id || p.espanol}>
                      <b>{p.espanol}</b> <i lang="zh-CN">{p.chino}</i>
                    </span>
                  ))}
                </span>
              )}
              {conCuenta && (
                <span className="rt34-f-cuenta">
                  <span aria-hidden="true">
                    {Array.from({ length: total }, (_, i) => (
                      <i key={i} className={i < hechas ? "hecha" : ""} />
                    ))}
                  </span>
                  {hechas} de {total} clases · {hechas}/{total}课
                </span>
              )}
              {esUnidad && lugar && <em>{lugar}</em>}
            </div>
            {esUnidad && parada && (
              <span className="rt34-f-pasaporte" aria-hidden="true">
                <SelloPasaporte numero={numero} parada={parada} conseguido fecha={fecha} />
              </span>
            )}
          </div>
        </div>
      </div>
      <span className="rt34-f-llegada" ref={refLlegada} aria-hidden="true">
        <i className="haz" />
        <i className="disco" />
        <i className="disco dos" />
      </span>
    </div>,
    document.body,
  );
}
