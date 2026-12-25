// v37 · Sopa de letras: el tablero. La rejilla de HTML recibe el dedo, el ratón y el teclado y es la que leen los lectores de
// pantalla; encima va el tablero 3D (tablero3d.js). Sin WebGL, o mientras se prepara, se ven las fichas de HTML.
import * as React from "react";
import { puede3d } from "../../../components/tres/index.jsx";
import { sinMovimiento } from "../../../components/juegos/JuegoFx.jsx";
import { paisajeDe, useAlto, vistaDelPaisaje } from "./Mundo.jsx";
import { capsulaDe, clave, linea, celdaDe, alineada } from "./rejilla.js";

const Capsula = ({ transform, width, ...resto }) => <rect x={-0.44} y={-0.44} height={0.88} rx={0.3} transform={transform} width={width} {...resto} />;

/** Fichas de la rejilla: solo se repintan cuando cambia la selección, no con cada movimiento del dedo */
const Fichas = React.memo(function Fichas({ rejilla, seleccion, halladas, pista, mal, cursor }) {
  const elegidas = new Set(seleccion.map(([f, c]) => clave(f, c))), malas = new Set(mal.map(([f, c]) => clave(f, c))), indicada = new Map(pista.map(([f, c], i) => [clave(f, c), i]));
  return rejilla.map((fila, f) => (
    <div key={f} role="row" className="jp34-sopa__fila">
      {fila.map((letra, c) => {
        const k = clave(f, c), h = halladas.get(k);
        const clases = [h !== undefined && "is-hallada", elegidas.has(k) && "is-elegida", malas.has(k) && "is-mal", indicada.has(k) && "is-pista", cursor === k && "is-cursor"].filter(Boolean).join(" ");
        return (
          <span key={c} id={`sopa-${f}-${c}`} role="gridcell" aria-selected={elegidas.has(k)} className={clases || undefined} style={h !== undefined || indicada.has(k) ? { "--i": h ?? indicada.get(k) } : undefined}>
            <i translate="no" data-l={letra}>{letra}</i>
          </span>
        );
      })}
    </div>
  ));
});

/** Cuánto debe sobresalir el lienzo del marco para tapar toda la pantalla */
const lejosDe = (m) => { const b = m.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; return Math.ceil(Math.max(x, innerWidth - x, y, innerHeight - y) - m.offsetWidth / 2); };

/**
 * - alComprobar(celdas): se ha soltado un trazo · alTrazar(celdas, puntoEnPantalla): el trazo pasa a otra ficha
 * - alEstela(x, y): el dedo se mueve con un trazo vivo
 * - `mando` (ref): { hallada, fallo, saluda, abrir, color } del tablero 3D; todas son inocuas sin él
 */
export const Tablero = React.forwardRef(function Tablero({ rejilla, partida, nivel, mundoRef, palabras, seleccion, setSeleccion, mal, pista, bloqueado, abierto, onSaltar, alComprobar, alEncender, alEstela, alTocar, racha }, mando) {
  const lado = rejilla.length, alto = useAlto(), paisaje = paisajeDe(nivel, alto);
  const marcoRef = React.useRef(null), tableroRef = React.useRef(null), lienzoRef = React.useRef(null), d3 = React.useRef(null), gesto = React.useRef(null);
  const [ancla, setAncla] = React.useState(null); // primera letra tocada (toque inicio-fin)
  const [cursor, setCursor] = React.useState(null);
  const [estado, setEstado] = React.useState(() => (puede3d() ? "espera" : "plano")); // espera → listo | plano
  const encender = React.useRef(alEncender); encender.current = alEncender;
  const estadoRef = React.useRef(estado); estadoRef.current = estado;
  const hechas = palabras.filter((p) => p.found);

  React.useImperativeHandle(mando, () => ({
    hallada: (...a) => d3.current?.hallada(...a),
    fallo: (c) => d3.current?.fallo(c),
    saluda: (c) => d3.current?.saluda(c),
    abrir: (desde) => (d3.current ? d3.current.abrir(desde) : 0),
    atravesar: () => d3.current?.atravesar(),
    color: (c) => d3.current?.color(c),
    /** Centro de una celda en la pantalla */
    donde: (celda) => { const [f, c] = estadoRef.current === "listo" ? d3.current.aRejilla(celda) : celda, b = tableroRef.current.getBoundingClientRect(); return { x: b.left + ((c + 0.5) / lado) * b.width, y: b.top + ((f + 0.5) / lado) * b.height, caja: b }; },
  }), [lado]);

  // --- tablero 3D ---
  const datos = React.useRef({}); datos.current = { rejilla, hechas: hechas.map((p) => p.cells), paisaje };
  const medir = React.useCallback(() => {
    const m = marcoRef.current, g = tableroRef.current, w = mundoRef.current;
    if (!m || !g || !d3.current) return;
    // offsetWidth no cuenta las transformaciones con las que entra o se abre el marco
    d3.current.medir({ px: m.offsetWidth, aire: Math.round(m.offsetWidth * 0.13), lejos: lejosDe(m), vista: w ? vistaDelPaisaje(datos.current.paisaje, w.getBoundingClientRect(), g.getBoundingClientRect()) : null });
  }, [mundoRef]);
  React.useEffect(() => {
    if (!puede3d()) return undefined;
    let vivo = true, ro;
    setEstado("espera");
    const falla = () => vivo && setEstado("plano"), t0 = performance.now();
    import("./tablero3d.js").then(({ crearTablero }) => {
      if (!vivo) return;
      const p = datos.current.paisaje;
      d3.current = crearTablero(lienzoRef.current, { quieto: sinMovimiento(), esmalte: p.esmalte, perla: p.perla, laca: p.laca, alEncender: () => encender.current?.(), imagen: p.src, alFallar: falla, alListo: () => vivo && setEstado("listo") });
      if (!d3.current) return;
      medir();
      ro = new ResizeObserver(medir); ro.observe(marcoRef.current); if (mundoRef.current) ro.observe(mundoRef.current);
      // si ya llevan un rato a la vista las fichas planas, no vuelven a caer del cielo
      d3.current.rejilla(datos.current.rejilla, datos.current.hechas, performance.now() - t0 < 900, palabras.length);
    }).catch(falla);
    return () => { vivo = false; ro?.disconnect(); d3.current?.destruir(); d3.current = null; };
  }, [paisaje.src]); // eslint-disable-line react-hooks/exhaustive-deps
  const primera = React.useRef(partida);
  React.useEffect(() => {
    setAncla(null); setCursor(null); gesto.current = null;
    if (primera.current === partida) return;
    primera.current = partida;
    d3.current?.rejilla(rejilla, [], true, palabras.length); medir();
  }, [partida]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => d3.current?.pista(pista), [pista, estado]);
  React.useEffect(() => { if (!seleccion.length) d3.current?.trazo([], null); }, [seleccion]);

  React.useEffect(() => { d3.current?.mecha(racha.n > 0); }, [racha.id, racha.n > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => { if (d3.current && estado === "listo") d3.current.foco(cursor); }, [cursor, estado]);

  // --- dedo o ratón: arrastrar, o tocar la primera letra y luego la última ---
  const punto = (e) => { const b = tableroRef.current.getBoundingClientRect(); const p = [((e.clientY - b.top) / b.height) * lado - 0.5, ((e.clientX - b.left) / b.width) * lado - 0.5]; return estado === "listo" ? d3.current.aCelda(p) : p; };
  const poner = (celdas, punta) => {
    const s = seleccionRef.current, igual = s.length === celdas.length && clave(...s.at(-1)) === clave(...celdas.at(-1)) && clave(...s[0]) === clave(...celdas[0]);
    if (!igual) { seleccionRef.current = celdas; setSeleccion(celdas); }
    if (!igual || punta) d3.current?.trazo(celdas, punta);
  };
  const seleccionRef = React.useRef(seleccion); seleccionRef.current = seleccion;
  const pintar = (a, [f, c]) => { const l = linea(a, f, c, lado); poner(l.celdas, [a[0] + l.df * l.largo, a[1] + l.dc * l.largo]); };
  const cerrar = (celdas) => { setAncla(null); d3.current?.trazo([], null); alComprobar(celdas); };
  /** Primera letra → queda marcada; segunda → se comprueba el tramo */
  const marcar = (celda) => {
    if (ancla && clave(...ancla) === clave(...celda)) { setAncla(null); setSeleccion([]); }
    else if (ancla && alineada(ancla, celda)) cerrar(linea(ancla, ...celda, lado).celdas);
    else { setAncla(celda); poner([celda], celda); }
  };
  const alBajar = (e) => {
    if (bloqueado) { onSaltar(); return; }
    if (gesto.current || (e.pointerType === "mouse" && e.button)) return;
    try { tableroRef.current.setPointerCapture(e.pointerId); } catch {}
    const p = punto(e), celda = celdaDe(p, lado);
    gesto.current = { p, celda, id: e.pointerId, movido: false };
    setCursor(null); alTocar?.();
    d3.current?.toque(p, true);
    if (!ancla) { d3.current?.pulsa(...celda); poner([celda], celda); }
  };
  const alMover = (e) => {
    if (bloqueado) return;
    const g = gesto.current, p = punto(e);
    if (!g) {
      if (e.pointerType !== "mouse") return;
      d3.current?.toque(p, !!ancla);
      // Con el ratón, tras tocar la primera letra el trazo sigue al puntero sin pulsar
      if (ancla) { pintar(ancla, p); alEstela(e.clientX, e.clientY); }
      return;
    }
    if (g.id !== e.pointerId) return;
    d3.current?.toque(p, true);
    if (!g.movido) {
      if (Math.hypot(p[0] - g.p[0], p[1] - g.p[1]) < 0.45) return;
      g.movido = true;
      setAncla(null);
    }
    pintar(g.celda, p); alEstela(e.clientX, e.clientY);
  };
  const alSoltar = (e) => {
    const g = gesto.current;
    if (!g || g.id !== e.pointerId) return;
    gesto.current = null;
    d3.current?.toque(e.pointerType === "mouse" ? punto(e) : null, false);
    if (g.movido) cerrar(linea(g.celda, ...punto(e), lado).celdas);
    else marcar(g.celda);
  };
  const alCancelar = () => { gesto.current = null; d3.current?.toque(null); poner(ancla ? [ancla] : [], ancla); };

  const alTeclear = (e) => {
    const paso = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (!paso && !["Enter", " ", "Escape"].includes(e.key)) return;
    if (bloqueado) { if (!paso) { e.preventDefault(); onSaltar(); } return; }
    e.preventDefault();
    const en = cursor || ancla || [0, 0];
    if (e.key === "Escape") { setAncla(null); setSeleccion([]); d3.current?.toque(null); }
    else if (paso) {
      const sig = cursor ? [0, 1].map((k) => Math.max(0, Math.min(lado - 1, en[k] + paso[k]))) : en;
      setCursor(sig); d3.current?.toque(sig, !!ancla);
      if (ancla) poner(alineada(ancla, sig) ? linea(ancla, ...sig, lado).celdas : [ancla], sig);
    } else { setCursor(en); marcar(en); }
  };

  const halladas = React.useMemo(() => { const m = new Map(); for (const p of hechas) p.cells.forEach(([f, c], i) => m.set(clave(f, c), i)); return m; }, [palabras]); // eslint-disable-line react-hooks/exhaustive-deps
  const [e1, e2] = paisaje.esmalte;

  return (
    <div ref={marcoRef} className={`sl-marco is-${estado}${abierto ? " is-abierto" : ""}`} style={{ "--e1": e1, "--e2": e2 }}>
      <canvas ref={lienzoRef} className="sl-lienzo" width="1" height="1" aria-hidden="true" />
      <div
        ref={tableroRef} className="sl-rejilla jp34-sopa__tablero" role="grid" tabIndex={0}
        aria-label="Sopa de letras. Arrastra sobre una palabra o marca su primera y su última letra. Teclado: flechas e Intro · 字母方阵：拖动连线，或点首尾字母；键盘用方向键和回车"
        aria-activedescendant={cursor ? `sopa-${cursor[0]}-${cursor[1]}` : undefined}
        onPointerDown={alBajar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alCancelar} onPointerLeave={() => !gesto.current && d3.current?.toque(null)}
        onKeyDown={alTeclear} onBlur={() => setCursor(null)}
      >
        <Fichas rejilla={rejilla} seleccion={seleccion} halladas={halladas} pista={pista} mal={mal} cursor={cursor && clave(...cursor)} />
        <svg className="jp34-sopa__trazos" viewBox={`0 0 ${lado} ${lado}`} aria-hidden="true">
          {hechas.map((p) => <Capsula key={p.word} {...capsulaDe(p.cells)} className="jp34-sopa__hecho" />)}
          {seleccion.length > 0 && <Capsula {...capsulaDe(seleccion)} className="jp34-sopa__vivo" />}
        </svg>
      </div>
      {/* la mecha de la racha: da la vuelta al marco en los 10 segundos que dura */}
      {racha.n > 0 && !abierto && estado !== "listo" && (
        <svg key={racha.id} className="sl-mecha" aria-hidden="true" style={{ "--calor": racha.color }}>
          <rect pathLength="100" className="sl-mecha__hilo" /><rect pathLength="100" className="sl-mecha__brasa" />
        </svg>
      )}
    </div>
  );
});
