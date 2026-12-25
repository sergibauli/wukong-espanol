// El tablero: la mesa 3D (o su versión HTML si no hay WebGL) y, encima, un botón real por ficha para tocar, teclado y lectores.
import * as React from "react";
import { puede3d } from "../../../../components/tres/index.jsx";
import { TIPOS } from "../../../../lib/mahjong.js";
import { letraMinima, medirMesa } from "./medidasMesa.js";
import { repartirTexto } from "./letraFicha.js";

const calcularLibre = (raiz, modo) => {
  const r = raiz.getBoundingClientRect(), de = (s) => raiz.parentElement.querySelector(s)?.getBoundingClientRect();
  const visor = de(".jt34-mahjong-visor"), mandos = de(".jt34-mahjong-mandos, .jt34-mahjong-leyenda"), aire = Math.min(r.width, r.height) < 520 ? 4 : 10;
  return modo === "lateral"
    ? { izq: Math.round((visor?.right || r.left) - r.left) + aire, der: aire, arriba: aire, abajo: aire }
    : { izq: aire, der: aire, arriba: Math.round((visor?.bottom || r.top) - r.top) + aire, abajo: Math.round(r.bottom - (mandos?.top || r.bottom)) + aire };
};

/** Hueco que deja la hoja del final: al lado (ancha) o encima (móvil). */
const libreFinal = (raiz) => {
  const r = raiz.getBoundingClientRect(), el = document.querySelector(".jt34-mahjong-final");
  // La hoja entra deslizándose: se mide su sitio definitivo, no el de la animación
  const hoja = el && { width: el.offsetWidth, top: el.offsetTop, left: el.offsetLeft };
  if (!hoja) return { izq: 10, der: 10, arriba: 10, abajo: 10 };
  return hoja.width > r.width * 0.8 ? { izq: 14, der: 14, arriba: 12, abajo: r.bottom - hoja.top + 14 } : { izq: 20, der: r.right - hoja.left + 20, arriba: 20, abajo: 20 };
};

export const TableroMahjong = React.memo(React.forwardRef(function TableroMahjong({ partida, agua, fichas, libres, elegida, senaladas, guia, final, hojaFinal, modo, reducido, alPulsar, alPosar, alAgua }, ref) {
  const raiz = React.useRef(null), lienzo = React.useRef(null), escena = React.useRef(null);
  const datos = React.useRef({});
  const [plano, setPlano] = React.useState(() => !puede3d());
  const [lista, setLista] = React.useState(false);
  const [cajas, setCajas] = React.useState(null);
  const [med, setMed] = React.useState(null); // solo versión plana
  const [foco, setFoco] = React.useState(null);
  datos.current = { fichas, libres, elegida, senaladas, final, hojaFinal, modo, alPosar, alAgua };

  React.useImperativeHandle(ref, () => ({
    temblar(ids, error) {
      if (escena.current) escena.current.temblar(ids, error);
      else ids.forEach((id) => raiz.current?.querySelector(`[data-id="${id}"]`)?.animate([0, -5, 5, -4, 4, 0].map((x) => ({ translate: `${x}px 0`, ...(error && { outline: "3px solid #e0142c" }) })), error ? 600 : 340));
    },
    resaltar: (a, b) => escena.current?.resaltar(a, b),
    get escena() { return escena.current; },
  }), []);

  // Una mesa por partida; al cambiar el tamaño se vuelve a medir (la ficha cambia de proporción)
  React.useEffect(() => {
    let vivo = true, espera = 0, esc = null, previo = "";
    const montar = (reparto) => {
      const d = datos.current, libre = calcularLibre(raiz.current, d.modo);
      previo = `${raiz.current.clientWidth}x${raiz.current.clientHeight}`;
      if (esc) {
        esc.montar(d.fichas, { libre, libres: d.libres, reparto });
        d.fichas.forEach((f) => { esc.pieza(f.id).textoVisto = f.t; });
        if (d.final) { esc.formar(); if (d.hojaFinal) esc.mirarFormacion(libreFinal(raiz.current)); }
        esc.situar(d.libres, d.elegida, d.senaladas);
      } else {
        const W = raiz.current.clientWidth, H = raiz.current.clientHeight, w = W - libre.izq - libre.der, h = H - libre.arriba - libre.abajo;
        setMed({ ...medirMesa(d.fichas, w, h), cx: libre.izq + w / 2, cy: libre.arriba + h / 2 });
      }
    };
    const ro = new ResizeObserver(() => {
      clearTimeout(espera);
      espera = setTimeout(() => { if (vivo && raiz.current && previo && previo !== `${raiz.current.clientWidth}x${raiz.current.clientHeight}`) montar(false); }, 160);
    });
    ro.observe(raiz.current);
    if (plano) montar(false);
    else {
      Promise.all([import("./escenaMahjong.js"), document.fonts?.load("800 40px 'Plus Jakarta Sans'", "ñáé").catch(() => {})]).then(([{ EscenaMahjong }]) => {
        if (!vivo) return;
        esc = escena.current = new EscenaMahjong(lienzo.current, { alColocar: setCajas, alPosar: (v) => datos.current.alPosar?.(v), alAgua: (que, x, y, n) => { const r = raiz.current?.getBoundingClientRect(); if (r) datos.current.alAgua?.(que, x + r.left, y + r.top, n); } });
        montar(true);
        setLista(true);
      }).catch((e) => { if (import.meta.env.DEV) console.error(e); if (vivo) { esc?.destruir(); esc = escena.current = null; setPlano(true); } });
    }
    return () => { vivo = false; clearTimeout(espera); ro.disconnect(); esc?.destruir(); escena.current = null; setLista(false); };
  }, [partida, plano]);

  // Diferencias entre lo que hay en la mesa y la partida → fusión, vuelta atrás o barajado
  React.useEffect(() => {
    const esc = escena.current;
    if (!esc || !lista) return;
    const quitadas = fichas.filter((f) => !f.vivo && esc.pieza(f.id).viva), vuelven = fichas.filter((f) => f.vivo && !esc.pieza(f.id).viva);
    const cambian = fichas.some((f) => esc.pieza(f.id).textoVisto !== f.t);
    esc.fichas = fichas;
    if (quitadas.length === 2) {
      const [a, b] = quitadas[0].lado === "a" ? quitadas : [quitadas[1], quitadas[0]];
      esc.fundir(a.id, b.id);
    }
    if (vuelven.length) esc.devolver(vuelven.map((f) => f.id), libres);
    if (cambian) { fichas.forEach((f) => { esc.pieza(f.id).textoVisto = f.t; }); esc.barajar(fichas); }
    esc.situar(libres, elegida, senaladas);
  }, [fichas, libres, elegida, senaladas, lista]);

  React.useEffect(() => { if (final && lista) escena.current?.formar(); }, [final, lista]);
  React.useEffect(() => {
    if (!hojaFinal || !(lista || plano)) return undefined;
    const id = setTimeout(() => {
      const libre = libreFinal(raiz.current);
      if (escena.current) escena.current.mirarFormacion(libre);
      else if (plano) {
        const w = raiz.current.clientWidth - libre.izq - libre.der, h = raiz.current.clientHeight - libre.arriba - libre.abajo;
        setMed({ ...medirMesa(datos.current.fichas, w, h), cx: libre.izq + w / 2, cy: libre.arriba + h / 2 });
      }
    }, 60);
    return () => clearTimeout(id);
  }, [hojaFinal, lista, plano]);

  // La cámara se ladea un pelo con el puntero o al arrastrar
  const mirar = (e) => {
    if (reducido || !escena.current) return;
    const r = raiz.current.getBoundingClientRect();
    escena.current.mirar(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };

  // Teclado: flechas a la ficha libre más cercana en esa dirección
  const sitios = React.useMemo(() => {
    if (!plano) return cajas;
    if (!med) return null;
    const m = new Map();
    for (const f of fichas) {
      const s = med.sitio(f), alto = med.r * med.px;
      m.set(f.id, { x: med.cx + (s.x - 0.5) * med.px + 1, y: med.cy + s.z * med.px - alto / 2 - f.z * med.px * 0.16 + 1, w: med.px - 2, h: alto - 2 });
    }
    return m;
  }, [plano, cajas, med, fichas]);
  const vivas = fichas.filter((f) => f.vivo);
  // Sombra de cada ficha sobre el fondo del estanque (solo las que tocan el agua)
  React.useEffect(() => {
    if (!sitios) return undefined;
    const id = setTimeout(() => {
      const r = raiz.current?.getBoundingClientRect();
      if (r) agua.current?.orden("ponerFichas", fichas.filter((f) => f.z === 0 && (f.vivo || final)).map((f) => { const c = sitios.get(f.id); return { x: c.x + r.left, y: c.y + r.top, w: c.w, h: c.h }; }));
    }, final && !reducido ? 900 : 0);
    return () => clearTimeout(id);
  }, [sitios, fichas, final, agua, reducido]);
  const conFoco = vivas.some((f) => f.id === foco) ? foco : vivas.find((f) => libres.has(f.id))?.id;
  const enfocar = (id) => { setFoco(id); raiz.current?.querySelector(`[data-id="${id}"]`)?.focus({ preventScroll: true }); };
  const alTeclear = (e) => {
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!dir || !sitios) return;
    e.preventDefault();
    const aqui = sitios.get(conFoco), cx = aqui.x + aqui.w / 2, cy = aqui.y + aqui.h / 2;
    let mejor = null;
    for (const f of vivas) {
      if (f.id === conFoco || !libres.has(f.id)) continue;
      const s = sitios.get(f.id), dx = s.x + s.w / 2 - cx, dy = s.y + s.h / 2 - cy, avance = dx * dir[0] + dy * dir[1], desvio = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
      if (avance < 6) continue;
      const coste = avance + desvio * 2.2;
      if (!mejor || coste < mejor.coste) mejor = { id: f.id, coste };
    }
    if (mejor) enfocar(mejor.id);
  };
  // Si la ficha enfocada se retira, el foco pasa a la siguiente libre
  const teniaFoco = React.useRef(false);
  React.useEffect(() => { if (teniaFoco.current && document.activeElement === document.body && conFoco != null) enfocar(conFoco); });

  return (
    <div className={`jt34-lienzo jt34-mahjong-mesa${plano ? " es-plano" : ""}${lista ? " esta-lista" : ""}`} ref={raiz} onPointerMove={mirar}>
      {!plano && <canvas ref={lienzo} aria-hidden="true" />}
      <div role="group" aria-label={`Tablero: ${vivas.length} fichas, ${libres.size} libres · 牌桌：${vivas.length} 张，${libres.size} 张可选`} onKeyDown={alTeclear} onFocus={() => { teniaFoco.current = true; }} onPointerDown={() => { teniaFoco.current = false; }} data-tablero>
        {/* Sin 3D, el final también rehace la disposición en jade */}
        {plano && final && sitios && fichas.map((f) => {
          const c = sitios.get(f.id);
          return <span key={`j${f.id}`} className="jt34-mahjong-ficha es-piedra" aria-hidden="true" style={{ transform: `translate(${c.x}px, ${c.y}px)`, width: c.w, height: c.h, zIndex: f.z * 100 + f.y }} />;
        })}
        {sitios && vivas.map((f) => {
          const c = sitios.get(f.id), libre = libres.has(f.id), tipo = TIPOS[f.kind] || TIPOS.vocab;
          if (!c) return null;
          const chino = f.lang === "zh", letra = plano && repartirTexto(f.t, chino, c.w, c.h, letraMinima(c.w, med.chica));
          return (
            <button
              key={f.id}
              type="button"
              data-id={f.id}
              tabIndex={f.id === conFoco ? 0 : -1}
              className={`jt34-mahjong-ficha es-${f.tono}${libre ? " es-libre" : ""}${elegida === f.id ? " es-elegida" : ""}${senaladas.includes(f.id) ? " es-senalada" : ""}`}
              style={{ transform: `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`, width: c.w, height: c.h, zIndex: f.z * 100 + f.y + 1, ...(plano && { "--letra": `${letra.px}px` }) }}
              onClick={() => { setFoco(f.id); alPulsar(f); }}
              aria-pressed={elegida === f.id}
              aria-label={`${f.t} · ${tipo.es} ${tipo.zh} · ${libre ? "libre 可选" : "bloqueada 被挡住"}`}
            >
              {plano && <span lang={chino ? "zh-CN" : "es"} translate="no" style={{ scale: `${letra.estrecho} 1` }}>{letra.lineas.map((l, i) => <span key={i}>{l}</span>)}</span>}
              {guia === f.id && <svg className="jt34-mahjong-flecha" viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28 3 11h8V2h10v9h8z" /></svg>}
            </button>
          );
        })}
      </div>
    </div>
  );
}));
