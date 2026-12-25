// v38 · Tornillos del palacio (拧螺丝): cada tornillo lleva una sílaba. Se sacan los que forman la palabra de una caja abierta; los
// demás ocupan un hueco suelto. Al quitar todos los tornillos de una placa, cae; al vaciar la puerta, se abre.
// Escena en tornillos/taller.js (3D) o TableroPlano.jsx (sin 3D); niveles y peso en logica.js; sílabas en silabas.js.
import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, EyeIcon, FlagIcon, FlameIcon, InboxIcon, LayersIcon, PackagePlusIcon, RotateCcwIcon, Volume2Icon, WrenchIcon, ZapIcon } from "lucide-react";
import CATALOGO from "../../data/modulos/catalog.json";
import { a as todasLasPalabras, b as palabrasDeUnidad } from "../../lib/juegos-utils.js";
import { useSound } from "../../lib/sound.jsx";
import { speak } from "../../components/lesson/fx.js";
import { SelectorTemaJuego } from "../../components/juegos/SelectorTemaJuego.jsx";
import { MarcoPartida, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { BotonFx, PantallaFinal } from "../../components/juegos/JuegoFx.jsx";
import { crearNivel, huecosDelNivel, medidas, palabrasDelNivel } from "./tornillos/logica.js";
import { pieza } from "./tornillos/silabas.js";
import { TableroPlano, TallerPlano } from "./tornillos/TableroPlano.jsx";
import { sonido } from "./tornillos/sonido.js";
import "../../styles/v38-juegos-tornillos.css";

const leer = (k) => { try { return parseInt(localStorage.getItem(k) || "0") || 0; } catch { return 0; } };
const guardar = (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* sin almacenamiento */ } };
const ayudasNuevas = () => ({ ver: 1, vaciar: 1, caja: 1 });
// Proporción del hueco que queda para la puerta (cajas arriba o, tumbado, a la izquierda)
const proporcion = () => { const w = window.innerWidth, h = window.innerHeight; return w > h ? (w * 0.66 - (w > 1000 ? 80 : 0)) / (h - 90) : w / (h - (w > 700 ? 500 : 470)); };
const parecidas = (a, b) => a.zh === b.zh || a.sil.filter((s, i) => s === b.sil[i]).length > 1; // «encantado» y «encantada» no van juntas
const nivelInicial = () => (import.meta.env.DEV && Number(new URLSearchParams(window.location.hash.split("?")[1]).get("nivel"))) || 1; // solo para probar
const nivelDe = (id) => CATALOGO.find((u) => `modulo-${u.numero}` === id)?.nivel || "A1";
const sinWebGL = () => { try { const c = document.createElement("canvas"); return !(c.getContext("webgl2")); } catch { return true; } };

/** Entrada: la puerta con sus placas, montada de verdad */
function EntradaTornillos() {
  const lienzo = React.useRef(null), [lista, setLista] = React.useState(false);
  React.useEffect(() => {
    let t = null, fuera = false; if (sinWebGL()) return undefined;
    import("./tornillos/taller.js").then(({ Taller }) => {
      if (fuera) return; t = new Taller(lienzo.current, { mundo: "A1" });
      const l = [["la familia", "家庭"], ["amigo", "朋友"], ["profesor", "老师"], ["me llamo", "我叫"], ["casa", "房子"]].map(([espanol, chino]) => pieza({ espanol, chino }));
      const n = crearNivel(l, medidas(12, 0.95)); if (n) t.ponerNivel(n); setLista(true);
    }).catch(() => {});
    return () => { fuera = true; t?.destruir(); };
  }, []);
  return <div className={`tn-entrada${lista ? " es-lista" : ""}`} aria-hidden="true"><i /><div><img src="./juegos/portadas/tornillos.webp" alt="" /><canvas ref={lienzo} /></div></div>;
}

function Caja({ caja, refHuecos, pista, onOir }) {
  if (!caja) return <div className="tn-caja tn-caja--vacia" aria-hidden="true" />;
  const { palabra: p } = caja, falta = p.sil.length - caja.dentro.filter(Boolean).length;
  return (
    <button type="button" className={`tn-caja${caja.llena ? " es-llena" : ""}`} onClick={() => onOir(p)} aria-label={`Caja: ${p.zh}. ${falta ? `Faltan ${falta} sílabas. Toca para oír la palabra · 还差 ${falta} 个音节，点击听发音` : p.es}`}>
      <span className="tn-caja__asa" aria-hidden="true" />
      <span className="tn-caja__zh" lang="zh-CN" translate="no">{p.zh}<Volume2Icon size={16} aria-hidden="true" /></span>
      <span className="tn-caja__huecos" aria-hidden="true">
        {p.sil.map((s, i) => <i key={i} ref={(o) => refHuecos(caja.id, i, o)} data-pos={i} className={caja.puestos[i] ? "tn-tor" : pista ? "es-pista" : ""}>{caja.puestos[i] || pista ? s : ""}</i>)}
      </span>
      <b className="tn-caja__es" lang="es">{caja.llena ? p.es : ""}</b>
    </button>
  );
}

export default function TornillosPage() {
  const { playClick, playLose } = useSound();
  const [pantalla, setPantalla] = React.useState("select"), [error, setError] = React.useState(""), [, pintar] = React.useReducer((n) => n + 1, 0);
  const [plano, setPlano] = React.useState(sinWebGL), [mundo, setMundo] = React.useState("A1"), [lista, setLista] = React.useState(false);
  const campo = React.useRef(null), lienzo = React.useRef(null), panel = React.useRef(null), pies = React.useRef(null), taller = React.useRef(null), botones = React.useRef(new Map()), huecos = React.useRef(new Map());
  const p = React.useRef(null), palabras = React.useRef([]), vistas = React.useRef(new Set()), turno = React.useRef(0);
  const s = p.current;

  // ---------- partida ----------
  const elegir = (n) => {
    const l = palabras.current; let quedan = l.filter((q) => !vistas.current.has(q.es)); if (quedan.length < Math.min(n, l.length)) { vistas.current.clear(); quedan = l; }
    const el = []; for (const q of [...quedan].sort(() => Math.random() - 0.5)) { if (el.length < n && !el.some((e) => parecidas(e, q))) el.push(q); }
    el.forEach((q) => vistas.current.add(q.es)); return el;
  };
  const montar = React.useCallback((num, puntos = 0, mismas = null) => {
    const el = mismas || elegir(palabrasDelNivel(num)), total = el.reduce((a, q) => a + q.sil.length, 0);
    let nivel = null; for (let i = 0; i < 6 && !nivel; i++) nivel = crearNivel(el, { ...medidas(total, proporcion()), dureza: Math.min(1, (num - 1) / 6), huecos: huecosDelNivel(num) });
    turno.current++;
    p.current = { num, nivel, el, total, sig: 0, cajas: [], sueltos: Array(huecosDelNivel(num)).fill(null), aparte: [], fuera: 0, volando: 0, puntos, antes: puntos, racha: 0, mejor: 0, limpia: true, usadas: 0, ayudas: ayudasNuevas(), pista: num === 1, fin: null, guia: num === 1 };
    abrirCaja(); abrirCaja(); taller.current?.ponerNivel(nivel); pintar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const empezar = React.useCallback((id) => {
    playClick(); const ya = new Set(), l = [];
    const sumar = (lista) => lista.forEach((q) => { const z = pieza(q); if (z && !ya.has(z.es.toLowerCase())) { ya.add(z.es.toLowerCase()); l.push(z); } });
    sumar(id ? palabrasDeUnidad(id) : todasLasPalabras());
    // Unidades con muchas frases largas: se completa con repaso de las unidades anteriores (o las siguientes, al principio)
    const num = Number(String(id || "").split("-")[1]); for (let d = 1; num && l.length < 12 && d < 8; d++) sumar(palabrasDeUnidad(`modulo-${num > 5 ? num - d : num + d}`) || []);
    if (l.length < 3) { setPantalla("select"); setError("Esta unidad no tiene palabras para este juego. Prueba con otra."); return; }
    setError(""); palabras.current = l; vistas.current.clear(); const m = nivelDe(id); setMundo(m); montar(nivelInicial()); setPantalla("playing");
  }, [montar, playClick]);
  const siguienteUnidad = useSiguienteUnidad(empezar);

  function abrirCaja() { const q = p.current; if (q.sig >= q.el.length) return; const c = { id: q.sig, palabra: q.el[q.sig++], dentro: [], puestos: [], llena: false }; const i = q.cajas.indexOf(null); if (i >= 0) q.cajas[i] = c; else q.cajas.push(c); }
  const hueca = (t) => p.current.cajas.filter((c) => c && !c.llena && c.palabra.sil[t.pos] === t.sil && !c.dentro[t.pos]).sort((a, b) => b.dentro.filter(Boolean).length - a.dentro.filter(Boolean).length)[0];

  // ---------- escena ----------
  const colocarBotones = React.useCallback((t) => {
    if (!t.nivel || !p.current) return;
    for (const q of t.nivel.tornillos) { const b = botones.current.get(q.id); if (!b) continue; const libre = t.libre_(q), d = t.donde(q), lado = Math.max(44, d.d); b.style.transform = `translate(${d.x - lado / 2}px, ${d.y - lado / 2}px)`; b.style.width = b.style.height = `${lado}px`; if (b.dataset.libre !== String(libre)) { b.dataset.libre = libre; b.tabIndex = libre ? 0 : -1; b.setAttribute("aria-disabled", String(!libre)); b.style.zIndex = libre ? 2 : 1; } b.hidden = q.en !== "placa"; }
  }, []);
  const medir = React.useCallback(() => {
    const t = taller.current, c = campo.current?.getBoundingClientRect(), a = panel.current?.getBoundingClientRect(), b = pies.current?.getBoundingClientRect(); if (!t || !c || !a || !b) return;
    const lado = a.width < c.width * 0.6; t.encuadrar(lado ? { izq: a.right - c.left, arriba: 4, abajo: 4, der: 4 } : { arriba: a.bottom - c.top, abajo: c.bottom - b.top });
    if (t.plano) { const e = lienzo.current.style, l = t.libre; e.left = `${l.izq || 0}px`; e.top = `${l.arriba}px`; e.width = `${c.width - (l.izq || 0)}px`; e.height = `${c.height - l.arriba - l.abajo}px`; t.refrescar(); }
  }, []);
  const jugando = pantalla === "playing";
  React.useEffect(() => {
    if (!jugando) return undefined; let fuera = false; setLista(false);
    const alCaer = () => sonido.cae(), poner = (t) => { taller.current = t; medir(); t.ponerNivel(p.current.nivel); setLista(true); };
    if (plano) poner(new TallerPlano(lienzo.current, { alMover: colocarBotones, alCaer, pintar }));
    else import("./tornillos/taller.js").then(({ Taller }) => { if (!fuera) poner(new Taller(lienzo.current, { mundo, alMover: colocarBotones, alCaer })); }).catch(() => !fuera && setPlano(true));
    const ro = new ResizeObserver(medir); [campo, panel, pies].forEach((r) => r.current && ro.observe(r.current));
    return () => { fuera = true; turno.current++; ro.disconnect(); taller.current?.destruir(); taller.current = null; };
  }, [jugando, plano, mundo, medir, colocarBotones]);
  React.useEffect(() => { if (taller.current?.nivel) colocarBotones(taller.current); });
  // Con la pista, brillan los tornillos libres que sirven
  React.useEffect(() => { const t = taller.current; if (!t?.nivel || !s) return; t.brillar(new Set(s.pista && !s.fin ? s.nivel.tornillos.filter((q) => q.en === "placa" && hueca(q)).map((q) => q.id) : [])); });

  // ---------- jugada ----------
  const lugar = (o) => { const c = campo.current.getBoundingClientRect(), r = (o || panel.current).getBoundingClientRect(); return { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2, d: o ? r.width : 36 }; }; // una caja recién llegada puede no estar pintada aún
  const llenar = async (c) => {
    const q = p.current, yo = turno.current; c.llena = true; q.racha = q.limpia ? q.racha + 1 : 1; q.limpia = true; q.mejor = Math.max(q.mejor, q.racha); q.puntos += 100 * Math.min(5, q.racha); c.gana = 100 * Math.min(5, q.racha);
    sonido.caja(q.racha - 1); navigator.vibrate?.(16); speak(c.palabra.es, 0.85); pintar();
    await new Promise((ok) => setTimeout(ok, 1250)); if (yo !== turno.current) return;
    q.cajas[q.cajas.indexOf(c)] = null; abrirCaja(); pintar(); recoger(); comprobar();
  };
  const meter = (c, t) => { c.puestos[t.pos] = t.sil; const q = p.current; q.puntos += 10; sonido.encaja(c.puestos.filter(Boolean).length - 1); pintar(); if (c.puestos.filter(Boolean).length === c.palabra.sil.length) llenar(c); };
  /** Los sueltos que ya tienen caja se van solos a ella */
  const recoger = () => {
    const q = p.current, yo = turno.current; let k = 0;
    for (const [lista, i] of [...q.sueltos.map((_, n) => [q.sueltos, n]), ...q.aparte.map((_, n) => [q.aparte, n])]) {
      const t = lista[i]; if (!t || t.viaja) continue; const c = hueca(t); if (!c) continue; c.dentro[t.pos] = true; t.viaja = true; q.volando++;
      setTimeout(() => { if (yo !== turno.current) return; lista[i] = null; q.volando--; meter(c, t); comprobar(); }, 260 + k++ * 170);
    }
    if (k) pintar();
  };
  const comprobar = () => {
    const q = p.current; if (!q || q.fin || q.volando) return;
    if (q.fuera === q.total && q.cajas.every((c) => !c)) { ganar(); return; }
    if (q.cajas.some((c) => c?.llena) || q.sueltos.some((t) => !t)) return;
    if (q.nivel.tornillos.some((t) => t.en === "placa" && hueca(t) && taller.current.libre_(t))) return;
    q.fin = "mal"; playLose(); pintar();
  };
  const ganar = async () => {
    const q = p.current, yo = turno.current; q.fin = "abre"; sonido.puerta(); pintar(); await taller.current?.abrir(); if (yo !== turno.current) return;
    await new Promise((ok) => setTimeout(ok, 700)); if (yo !== turno.current) return;
    q.record = q.puntos > leer("tornillos_best"); if (q.record) guardar("tornillos_best", q.puntos); if (q.num > leer("tornillos_nivel")) guardar("tornillos_nivel", q.num); q.fin = "bien"; pintar();
  };
  const tocar = (t) => {
    const q = p.current, e = taller.current; if (!q || q.fin || !e || t.en !== "placa") return;
    if (!e.libre_(t)) { sonido.no(); e.sacudir(tapa(e, t)); q.aviso = ["Hay una placa encima", "上面还有一块板"]; pintar(); return; }
    const c = hueca(t), i = c ? -1 : q.sueltos.indexOf(null);
    if (!c && i < 0) { sonido.no(); q.aviso = ["No quedan huecos sueltos", "备用孔已满"]; q.tiembla = Math.random(); pintar(); return; }
    q.aviso = null; q.guia = false; q.volando++; q.fuera++; t.en = "vuela"; const yo = turno.current;
    let meta; if (c) { c.dentro[t.pos] = true; meta = huecos.current.get(`${c.id}-${t.pos}`); } else { q.sueltos[i] = { ...t, viaja: true, llega: true }; q.limpia = false; meta = huecos.current.get(`s-${i}`); }
    sonido.girar(); navigator.vibrate?.(8); pintar();
    e.quitar(t, lugar(meta), () => pintar()).then(() => {
      if (yo !== turno.current) return; q.volando--; if (c) meter(c, t); else { q.sueltos[i] = { ...t, viaja: false }; sonido.suelto(); pintar(); recoger(); } comprobar();
    });
  };
  const tapa = (e, t) => [...e.nivel.placas].reverse().find((x) => !x.suelta && x.id > t.placa && Math.hypot(x.x - t.x, x.y - t.y) < x.f.radio + 0.5);
  const ayudar = (cual) => {
    const q = p.current; if (!q || q.ayudas[cual] < 1 || (q.fin && q.fin !== "mal") || (cual === "vaciar" && !q.sueltos.some((t) => t && !t.viaja)) || (cual === "caja" && q.sig >= q.el.length)) return;
    playClick(); q.ayudas[cual]--; q.usadas++; q.aviso = null; if (q.fin === "mal") q.fin = null;
    if (cual === "ver") q.pista = true; else if (cual === "caja") { q.cajas.push(null); abrirCaja(); } else q.sueltos.forEach((t, i) => { if (t && !t.viaja) { q.aparte.push(t); q.sueltos[i] = null; } });
    pintar(); recoger(); comprobar();
  };
  const oir = (w) => speak(w.es, 0.8);

  if (!jugando) return <SelectorTemaJuego juego="tornillos" error={error} onIniciar={empezar} mundo={<EntradaTornillos />} />;

  const quedan = s.total - s.fuera, puesta = s.el.filter((_, i) => i < s.sig && !s.cajas.some((c) => c?.id === i)), AYUDAS = [["ver", <EyeIcon key="i" size={22} />, "Ver sílabas", "看音节", !s.pista], ["vaciar", <InboxIcon key="i" size={22} />, "Vaciar", "清空备用孔", s.sueltos.some((t) => t && !t.viaja)], ["caja", <PackagePlusIcon key="i" size={22} />, "Otra caja", "加一个盒子", s.sig < s.el.length]];
  const aviso = s.aviso || (s.guia ? ["Saca los tornillos que forman la palabra de una caja", "拧下能拼成盒子里单词的螺丝"] : null);
  const repaso = s.el.map((w, i) => ({ es: w.es, zh: w.zh, ok: puesta.includes(w) || !!s.cajas.find((c) => c?.id === i)?.llena }));
  const estrellas = s.fin === "bien" ? Math.max(1, 3 - s.usadas) : 0;
  const botonAyuda = ([k, icono, es, zh, util]) => <button key={k} type="button" className="tn-ayuda" disabled={!s.ayudas[k] || !util} onClick={() => ayudar(k)}>{icono}<span>{es}<i lang="zh-CN">{zh}</i></span><b aria-label={`Quedan ${s.ayudas[k]}`}>{s.ayudas[k]}</b></button>;

  return (
    <MarcoPartida juego="tornillos" titulo="Tornillos" tituloZh="拧螺丝" onUnidad={empezar} progreso={s.fuera / s.total} className="tn-partida" data-mundo={mundo} fondo={<i className="tn-fondo" />}
      marcador={[{ icono: <LayersIcon size={17} />, valor: s.num, es: "Nivel", zh: "关", tono: "jade" }, { icono: <ZapIcon size={17} />, valor: s.puntos, es: "Puntos", zh: "分" }, { icono: <FlameIcon size={17} />, valor: `×${Math.max(1, Math.min(5, s.racha))}`, es: "Racha", zh: "连击", tono: "rojo" }, { icono: <WrenchIcon size={17} />, valor: quedan, es: "Tornillos", zh: "螺丝", tono: "tinta" }]}
      acciones={[{ icono: <FlagIcon size={20} />, es: "Terminar la partida", zh: "结束游戏", onClick: () => { turno.current++; s.fin = "deja"; pintar(); }, disabled: !!s.fin, confirmar: true }]}>
      <div className={`tn${lista ? " es-lista" : ""}${s.fin === "abre" ? " es-abre" : ""}`} ref={campo}>
        <div className="tn-panel" ref={panel}>
          <div className="tn-cajas" data-n={s.cajas.length}>
            {s.cajas.map((c, i) => <Caja key={c ? `c${c.id}` : `v${i}`} caja={c} pista={s.pista} onOir={oir} refHuecos={(id, k, o) => { const n = `${id}-${k}`; if (o) huecos.current.set(n, o); else huecos.current.delete(n); }} />)}
          </div>
          <div className="tn-sueltos" key={s.tiembla} data-tiembla={!!s.tiembla} role="group" aria-label={`Huecos sueltos: ${s.sueltos.filter(Boolean).length} de ${s.sueltos.length} · 备用孔`}>
            {s.sueltos.map((t, i) => <i key={i} ref={(o) => o && huecos.current.set(`s-${i}`, o)} data-pos={t?.pos} className={t && !(t.viaja && t.llega) ? `tn-tor${t.viaja ? " es-sale" : ""}` : ""}>{t && !(t.viaja && t.llega) ? t.sil : ""}</i>)}
            {s.aparte.some(Boolean) && <span className="tn-aparte">{s.aparte.filter(Boolean).map((t, i) => <i key={i} data-pos={t.pos} className={`tn-tor${t.viaja ? " es-sale" : ""}`}>{t.sil}</i>)}</span>}
          </div>
        </div>
        <div className="tn-escena">
          {plano ? <svg ref={lienzo} className="tn-plano" viewBox={`${-s.nivel.W / 2 - 0.8} ${-s.nivel.H / 2 - 0.8} ${s.nivel.W + 1.6} ${s.nivel.H + 1.6}`} aria-hidden="true"><TableroPlano taller={taller.current} /></svg> : <canvas ref={lienzo} aria-hidden="true" />}
        </div>
        <div className="tn-toques" role="group" aria-label="Tornillos · 螺丝">
          {!s.fin && s.nivel.tornillos.map((t) => <button key={`${turno.current}-${t.id}`} type="button" ref={(o) => { if (o) botones.current.set(t.id, o); else botones.current.delete(t.id); }} onClick={() => tocar(t)} aria-label={`Tornillo ${t.sil}`} hidden={t.en !== "placa"} />)}
        </div>
        <div className="tn-pie" ref={pies}>
          <p className="tn-aviso" role="status">{aviso && <span>{aviso[0]} <i lang="zh-CN">{aviso[1]}</i></span>}</p>
          <div className="tn-ayudas">{AYUDAS.map(botonAyuda)}</div>
        </div>
        {s.fin === "mal" && (
          <div className="tn-lleno" role="alertdialog" aria-labelledby="tn-lleno-t">
            <div>
              <h2 id="tn-lleno-t">No quedan huecos <span lang="zh-CN">备用孔满了</span></h2>
              <p>Usa una ayuda o vuelve a intentarlo. <span lang="zh-CN">用道具继续，或者重试。</span></p>
              <div className="tn-ayudas">{AYUDAS.filter(([k]) => k !== "ver").map(botonAyuda)}</div>
              <BotonFx tono="oro" onClick={() => { playClick(); montar(s.num, s.antes, s.el); }}><RotateCcwIcon size={18} aria-hidden="true" /> Reintentar · 重试</BotonFx>
              <BotonFx tono="claro" onClick={() => { playClick(); turno.current++; s.fin = "deja"; pintar(); }}>Terminar · 结束</BotonFx>
            </div>
          </div>
        )}
      </div>
      {(s.fin === "bien" || s.fin === "deja") && (
        <PantallaFinal estrellas={estrellas} sello="匠" titulo={s.fin === "bien" ? "¡Puerta abierta!" : undefined} tituloZh="大门打开了！"
          datos={[{ etiqueta: "Nivel · 关", valor: s.num }, { etiqueta: "Puntos · 得分", valor: s.puntos }, { etiqueta: "Mejor racha · 最佳连击", valor: `×${Math.max(1, s.mejor)}` }]} nota={s.record ? "¡Nuevo récord! 新纪录！" : undefined} repaso={repaso}>
          {s.fin === "bien" ? <BotonFx tono="oro" onClick={() => { playClick(); montar(s.num + 1, s.puntos); }}><ArrowRightIcon size={18} aria-hidden="true" /> Nivel {s.num + 1} · 下一关</BotonFx> : <BotonFx tono="oro" onClick={() => { playClick(); montar(s.num, s.antes, s.el); }}><RotateCcwIcon size={18} aria-hidden="true" /> Repetir nivel · 重玩</BotonFx>}
          {siguienteUnidad && <BotonFx tono="laca" onClick={siguienteUnidad.jugar}><ArrowRightIcon size={18} aria-hidden="true" /> Unidad {siguienteUnidad.numero} · 下一单元</BotonFx>}
          <BotonFx tono="claro" onClick={() => setPantalla("select")}><LayersIcon size={18} aria-hidden="true" /> Otra unidad · 其他单元</BotonFx>
          <Link to="/juegos" className="jfx-boton jfx-boton--claro"><ArrowLeftIcon size={18} aria-hidden="true" /> Juegos · 游戏</Link>
        </PantallaFinal>
      )}
    </MarcoPartida>
  );
}
