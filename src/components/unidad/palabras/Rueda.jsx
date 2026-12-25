// v38 · La rueda de tipos (转轮排字盘): cada palabra es un bloque de imprenta con fondo de verdad, y dentro vive su objeto.
// Se arrastra para girar la rueda; un toque lo oye y le da una vuelta al objeto; dos toques giran el bloque y enseñan el chino.
// Todo lo que se mueve lo lleva un solo bucle que se para en cuanto nada cambia. Sin WebGL: transformaciones CSS e imágenes.
import * as React from "react";
import { RotateCwIcon, Volume2Icon } from "lucide-react";
import { speak } from "../../lesson/fx.js";
import { fotoDe, objetoDe, renglonesDe } from "./piezas.js";

const PASO = 50, LADO = 6;
const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const limita = (v, a, b) => Math.min(b, Math.max(a, v));

/** Palabra compuesta con tipos de imprenta: un renglón es un listón de barro con sus letras en relieve. Para las palabras sin objeto. */
function Tipos({ palabra }) {
  const filas = renglonesDe(palabra), n = Math.max(3, ...filas.map((f) => f.length));
  return (
    <span className="un38p-tipos" style={{ "--n": n, "--f": filas.length }} translate="no" aria-hidden="true">
      {filas.map((f, k) => (
        <span className="un38p-liston" key={k} style={{ "--l": f.length }}>
          {["t", "s", "b", "i", "d"].map((c) => <i key={c} data-c={c} />)}
          <span>{[...f].map((x, m) => (x === " " ? <u key={m} /> : <b key={m}>{x}</b>))}</span>
        </span>
      ))}
    </span>
  );
}

function Bloque({ v, d, verZh, girada, onTocar, onGirar, refEl, oyendo }) {
  const pieza = objetoDe(v.espanol, v.chino), viva = d === 0, larga = Math.max(...v.espanol.split(/\s+/).map((x) => x.length)), largo = Math.max(v.espanol.length, larga > 12 ? 23 : larga > 8 ? 13 : 0);
  const [falla, setFalla] = React.useState(false);
  return (
    <div className="un38p-bloque" ref={refEl} data-viva={viva || undefined} aria-hidden={!viva || undefined} inert={!viva}>
      <div className="un38p-caja">
      <i className="un38p-canto izq" />
      <i className="un38p-canto der" />
      <i className="un38p-canto sup" />
      <i className="un38p-canto inf" />
      <i className="un38p-fondo" />
      <i className="un38p-pared izq" />
      <i className="un38p-pared der" />
      <i className="un38p-pared sup" />
      <i className="un38p-pared inf" />
      <span className="un38p-objeto" data-tipos={!pieza || falla || undefined} style={{ "--pie": pieza && !falla ? pieza.pie : 0 }}>
        <i className="un38p-plato" />
        {pieza && !falla ? (
          <span className="un38p-figura">
            <img src={fotoDe(pieza.nombre, Math.abs(d) > 1 ? "-mini" : "")} alt="" draggable="false" decoding="async" onError={() => setFalla(true)} />
            <i className="un38p-tira" data-vistas={pieza.vistas} style={{ backgroundSize: `600% ${(pieza.vistas / LADO) * 100}%` }} />
            {pieza.humea && viva && <span className="un38p-vapor"><i /><i /><i /></span>}
          </span>
        ) : (
          <Tipos palabra={v.espanol} />
        )}
      </span>
      <div className="un38p-dorso" inert={!girada}>
        <button type="button" className="un38p-dorso__voz" onClick={onTocar}>
          <strong lang="zh">{v.chino}</strong>
          <b lang="es">{v.espanol}</b>
        </button>
        {v.ejemplo && (
          <button type="button" className="un38p-ejemplo" onClick={() => speak(v.ejemplo)}>
            <Volume2Icon size={18} aria-hidden="true" />
            <span lang="es">{v.ejemplo}</span>
          </button>
        )}
        <button type="button" className="un38p-girar" onClick={onGirar} aria-label="Volver al dibujo · 翻回正面">
          <RotateCwIcon size={20} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
      </div>
      <div className="un38p-delante" inert={girada}>
      <i className="un38p-marco" />
      <button type="button" className="un38p-frente" onClick={onTocar} tabIndex={viva && !girada ? 0 : -1} aria-label={`${v.espanol}. Escuchar · 听发音`} />
      <span className="un38p-placa" data-largo={largo > 22 ? 3 : largo > 12 ? 2 : 1} data-oyendo={oyendo || undefined} aria-hidden="true" key={oyendo}>
        <b lang="es">{v.espanol.replace(/ \/ /g, "\u00a0/ ")}</b>
        {verZh && <small lang="zh">{v.chino}</small>}
        <Volume2Icon size={18} />
      </span>
      {viva && !girada && (
        <button type="button" className="un38p-girar delante" onClick={onGirar} aria-label="Girar el bloque y ver la traducción · 翻面看翻译">
          <RotateCwIcon size={20} strokeWidth={2.4} aria-hidden="true" />
        </button>
      )}
      </div>
    </div>
  );
}

export function Rueda({ lista, i, setI, verZh }) {
  const caja = React.useRef(null), els = React.useRef(new Map());
  const [girada, setGirada] = React.useState(false), [oyendo, setOyendo] = React.useState(0);
  // p: posición de la rueda · vuelta: giro del bloque · gira: giro propio del objeto · mx, my: inclinación hacia el ratón
  const m = React.useRef(null);
  m.current ||= { p: i, vuelta: 0, gira: 0, giraA: 0, mx: 0, my: 0, mxA: 0, myA: 0, marco: 0, w: 280, i, girada: false, arrastra: null, movido: false, toque: 0 };
  const mm = m.current;

  const pinta = React.useCallback(() => {
    const R = mm.w * 1.34;
    for (const [j, el] of els.current) {
      if (!el) continue;
      const o = j - mm.p, a = limita(o * PASO, -110, 110), r = (a * Math.PI) / 180, cerca = Math.max(0, 1 - Math.abs(o));
      const propio = j === mm.i ? mm.vuelta : 0, alza = Math.sin((propio * Math.PI) / 180) * mm.w * 0.22;
      const total = a * 0.92 + propio + mm.mx * cerca;
      el.style.visibility = Math.abs(o) > 1.75 ? "hidden" : "";
      el.style.zIndex = 20 - Math.round(Math.abs(o) * 8);
      const [caja, delante] = el.children;
      delante.style.visibility = Math.abs(o) > 1.75 || Math.cos((total * Math.PI) / 180) < 0.02 ? "hidden" : "";
      caja.style.transform = delante.style.transform = `translate3d(${R * Math.sin(r)}px, 0, ${R * (Math.cos(r) - 1) + alza + cerca * mm.w * 0.08}px) rotateX(${mm.my * cerca}deg) rotateY(${total}deg)`;
      el.style.setProperty("--sombra", (Math.min(0.62, Math.abs(o) * 0.5)).toFixed(3));
      el.style.setProperty("--brillo", `${(50 + (a + mm.mx * 3) * 1.6).toFixed(1)}%`);
      const obj = j === mm.i ? mm.gira : 0, tipos = el.querySelector(".un38p-tipos");
      if (tipos) {
        // Los renglones ruedan uno tras otro y acaban a la vez
        tipos.style.transform = `rotateX(-9deg) rotateY(${(-13 + a * 0.3).toFixed(1)}deg)`;
        [...tipos.children].forEach((f, k) => (f.style.transform = `rotateX(${(-limita((obj % 360) - k * 36, 0, 360) * (360 / (360 - k * 36))).toFixed(1)}deg)`));
        continue;
      }
      // El objeto mira siempre a quien mira y enseña la vista que toca: por eso parece macizo
      const tira = el.querySelector(".un38p-tira"), fig = el.querySelector(".un38p-figura");
      if (!fig) continue;
      const V = Number(tira?.dataset.vistas) || 36, k = tira?.dataset.lista ? (((Math.round(((obj + a) * V) / 360) % V) + V) % V) : 0;
      fig.dataset.gira = k ? "1" : "";
      fig.parentElement.style.setProperty("--ojo", tira?.dataset.lista ? `${(-a * 0.92).toFixed(2)}deg` : "0deg");
      if (k) tira.style.backgroundPosition = `${((k % LADO) / (LADO - 1)) * 100}% ${(Math.floor(k / LADO) / (V / LADO - 1)) * 100}%`;
    }
  }, []);

  const mueve = React.useCallback(() => {
    cancelAnimationFrame(mm.marco);
    if (quieto()) {
      Object.assign(mm, { p: mm.arrastra?.p ?? mm.i, vuelta: mm.girada ? 180 : 0, gira: 0, giraA: 0, mx: 0, my: 0 });
      return pinta();
    }
    let antes = performance.now();
    const paso = (t) => {
      const dt = Math.min(0.05, Math.max(0.001, (t - antes) / 1000));
      antes = t;
      const hacia = (de, a, v) => de + (a - de) * (1 - Math.exp(-dt * v));
      const pA = mm.arrastra?.p ?? mm.i, vA = mm.girada ? 180 : 0;
      mm.p = hacia(mm.p, pA, mm.arrastra ? 30 : 8.5);
      mm.vuelta = hacia(mm.vuelta, vA, 8);
      mm.gira = hacia(mm.gira, mm.giraA, 2.6);
      mm.mx = hacia(mm.mx, mm.mxA, 7);
      mm.my = hacia(mm.my, mm.myA, 7);
      const falta = Math.abs(mm.p - pA) * 60 + Math.abs(mm.vuelta - vA) + Math.abs(mm.gira - mm.giraA) * 0.3 + Math.abs(mm.mx - mm.mxA) + Math.abs(mm.my - mm.myA);
      if (falta < 0.35 && !mm.arrastra) {
        Object.assign(mm, { p: pA, vuelta: vA, gira: 0, giraA: 0, mx: mm.mxA, my: mm.myA });
        return pinta();
      }
      pinta();
      mm.marco = requestAnimationFrame(paso);
    };
    mm.marco = requestAnimationFrame(paso);
  }, []);
  React.useEffect(() => () => cancelAnimationFrame(mm.marco), []);

  // Medida del bloque según el hueco que deje la sala
  React.useLayoutEffect(() => {
    const el = caja.current;
    const medir = () => {
      const W = el.clientWidth, H = el.clientHeight, baja = H < 270;
      const h = Math.min(H * (baja ? 0.9 : 0.84), 540), w = baja ? Math.min(h * 1.5, W * 0.7) : Math.min(h * 0.74, W * (W < 480 ? 0.76 : 0.64), 390);
      mm.w = w;
      el.dataset.baja = baja ? "1" : "";
      el.style.setProperty("--w", `${Math.round(w)}px`);
      el.style.setProperty("--h", `${Math.round(baja ? h : Math.min(h, w * 1.46))}px`);
      pinta();
    };
    medir();
    const ojo = new ResizeObserver(medir);
    ojo.observe(el);
    return () => ojo.disconnect();
  }, []);

  // Cambio de palabra: la rueda gira hasta ella; si está lejos, entra desde el bloque de al lado
  React.useLayoutEffect(() => {
    mm.i = i;
    mm.girada = false;
    mm.vuelta = 0;
    mm.gira = mm.giraA = 0;
    setGirada(false);
    if (Math.abs(mm.p - i) > 1.6) mm.p = i + Math.sign(mm.p - i) * 1.6;
    pinta();
    mueve();
    // La tira de giro solo se baja si uno se queda en la palabra
    const pieza = objetoDe(lista[i].espanol, lista[i].chino), nombre = pieza?.vistas ? pieza.nombre : "";
    if (quieto() || navigator.connection?.saveData) return undefined;
    let vivo = true;
    const vuelta = () => ((mm.giraA += 360), mueve());
    const espera = setTimeout(() => {
      if (!nombre) return vuelta();
      const im = new Image();
      im.onload = async () => {
        await im.decode?.().catch(() => {});
        const t = vivo && els.current.get(i)?.querySelector(".un38p-tira");
        if (!t) return;
        t.style.backgroundImage = `url("${im.src}")`;
        t.dataset.lista = "1";
        vuelta();
      };
      im.src = fotoDe(nombre, "-giro");
    }, 380);
    return () => ((vivo = false), clearTimeout(espera));
  }, [i, lista[i].id || lista[i].espanol]); // la lista puede llegar como copia nueva: no es otra palabra
  React.useEffect(() => {
    if (!verZh) return;
    mm.girada = false;
    setGirada(false);
    mueve();
  }, [verZh]);

  const girar = () => {
    mm.girada = !mm.girada;
    setGirada(mm.girada);
    mueve();
  };
  const tocar = () => {
    // Un toque se oye; dos seguidos giran el bloque
    const ahora = Date.now(), doble = ahora - mm.toque < 340;
    mm.toque = doble ? 0 : ahora;
    if (doble) return girar();
    speak(lista[i].espanol);
    setOyendo((n) => n + 1);
    if (!mm.girada && mm.giraA - mm.gira < 40) mm.giraA += 360;
    mueve();
  };

  return (
    <div
      ref={caja}
      className="un38p-rueda"
      onPointerDown={(e) => {
        mm.movido = false;
        mm.gesto = { x: e.clientX, id: e.pointerId, p: mm.p };
      }}
      onPointerMove={(e) => {
        const g = mm.gesto;
        if (!g) {
          if (e.pointerType !== "mouse") return;
          const c = caja.current.getBoundingClientRect();
          mm.mxA = limita(((e.clientX - c.left) / c.width - 0.5) * 30, -15, 15);
          mm.myA = limita(-((e.clientY - c.top) / c.height - 0.5) * 16, -8, 8);
          return mueve();
        }
        const dx = e.clientX - g.x;
        if (!mm.movido && Math.abs(dx) < 8) return;
        if (!mm.movido) {
          mm.movido = true;
          e.currentTarget.setPointerCapture?.(g.id);
        }
        const libre = g.p - dx / (mm.w * 0.85), fin = lista.length - 1;
        const p = libre < 0 ? libre * 0.3 : libre > fin ? fin + (libre - fin) * 0.3 : libre;
        mm.arrastra = { p: limita(p, i - 1.2, i + 1.2) };
        mueve();
      }}
      onPointerUp={(e) => {
        const g = mm.gesto;
        mm.gesto = null;
        if (!g || !mm.movido) return;
        mm.arrastra = null;
        const dx = e.clientX - g.x, j = limita(i + (Math.abs(dx) > 48 ? (dx < 0 ? 1 : -1) : 0), 0, lista.length - 1);
        j === i ? mueve() : setI(j);
      }}
      onPointerCancel={() => ((mm.gesto = mm.arrastra = null), mueve())}
      onPointerLeave={(e) => e.pointerType === "mouse" && !mm.gesto && ((mm.mxA = mm.myA = 0), mueve())}
      onClickCapture={(e) => {
        if (mm.movido) {
          mm.movido = false;
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      <i className="un38p-tablero" aria-hidden="true" />
      <div className="un38p-escena">
        {[-2, -1, 0, 1, 2].map((d) => {
          const j = i + d, v = lista[j];
          return v ? (
            <Bloque
              key={v.id || v.espanol}
              v={v}
              d={d}
              verZh={verZh}
              girada={d === 0 && girada}
              oyendo={d === 0 ? oyendo : 0}
              onTocar={tocar}
              onGirar={girar}
              refEl={(el) => (el ? els.current.set(j, el) : els.current.delete(j))}
            />
          ) : null;
        })}
      </div>
    </div>
  );
}
