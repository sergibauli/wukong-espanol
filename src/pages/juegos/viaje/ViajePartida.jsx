// v34 · Viaje del Rey Mono · la partida: turnos y reglas. La escena (montana.js, o plana.js sin WebGL) solo obedece órdenes.
// Acertar → tirar → avanzar. La palabra acertada viaja en un pergamino y se queda colgada donde cae la ficha.
import { arte } from "./arte.js";
import * as React from "react";
import { HelpCircleIcon, Dice5Icon, MountainIcon, MusicIcon, PointerIcon } from "lucide-react";
import { useSound } from "../../../lib/sound.jsx";
import { speak, stopSpeak } from "../../../components/lesson/fx.js";
import { addXp } from "../../../lib/gamification.js";
import { barajar, leerNumero, guardarNumero, sinAcentos, tieneChino } from "../jbComun.jsx";
import { MarcoPartida, BotonMarco, Dato, HojaPartida } from "../tablero/MarcoPartida.jsx";
import { META, MUNDOS, PREMIO_RETO, RACHA_DOBLE, ESPECIALES, NUBES, REGLAS_CASILLAS, CELDAS, LADO, crearPreguntas, crearMazoPreguntas, esSegura, recorrido } from "../viajeLogica.js";
import { Cielo, Subiendo } from "./Cielo.jsx";
import { montanaLista, tomarMontana } from "./escenario.js";
import { agachar, avivar, useMusica } from "./musica.js";
import { FICHAS, HEROES, QUIEN, imagen, cara, otroHeroe } from "./personajes.js";
import { Pregunta, MonoPiensa, Final, Cumbre } from "./PanelViaje.jsx";
import { CHOQUE, DEVUELTO } from "./Ataque.jsx";
import { ESCENA, hayEscena } from "./Escena.jsx";
import { DueloEscena, DueloFrente, RONDAS } from "./Duelo.jsx";
import { gasta, piensa, posibles, tactica } from "./Elige.jsx";
import { Cinematica, esperarReto, hayCine, prepararCines, prepararRivales, soltarCines } from "./Cinematica.jsx";
import { adelantar } from "./cuerpo.js";
import { empezar, golpear, libre } from "./camara.js";
import { combate, decirChino, FRASES, golpeDado, prepararFrases, voz as hablar } from "./voces.js";
import { Plana } from "./plana.js";
import { TableroViaje } from "./TableroPlano.jsx";
import "../../../styles/v34-juegos-viaje.css";

const PLUS = import.meta.glob("../../../data/plus/*.json", { import: "default" });
const NUMEROS = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis"];
const LUZ = { nube: "#9fc4ff", puente: "#7fe0a6", linterna: "#ff8a5c", pozo: "#6e95e0", laberinto: "#ffd766", viento: "#b9a8ff", melocoton: "#ffb3c1", pagoda: "#7fe0a6", reto: "#ff7a5c", hechizo: "#ffd35e", espejo: "#7ff0c8", cofre: "#ffcf5a" };
const MITAD = 30; // aquí se atraviesan las nubes
const PISTAS_MAX = 2, VUELVE_A_LAS = 3; // pistas guardadas como mucho · preguntas que pasan hasta que vuelve una fallada
const RECTA = 54; // desde aquí se avisa de que falta poco

export default function ViajePartida({ contenido, config, alSalir, alCambiarUnidad }) {
  const { playCorrect, playWrong, playWin, playLose, playClick, playSpell, soundEnabled, musicEnabled, toggleMusic } = useSound();
  const sonido = React.useRef({}); sonido.current = { playCorrect, playWrong, playWin, playLose, playClick, playSpell, voz: (...a) => soundEnabled && hablar(...a), dado: (...a) => soundEnabled && golpeDado(...a), chino: (...a) => soundEnabled && decirChino(...a), combate: (...a) => (soundEnabled ? combate(...a) : () => {}) };
  const [grupos, setGrupos] = React.useState(null);
  const [lista, setLista] = React.useState(montanaLista), [plana, setPlana] = React.useState(false), [ayuda, setAyuda] = React.useState(false), [detalle, setDetalle] = React.useState(false), [mirando, setMirando] = React.useState(false), mirada = React.useRef(null);
  const [, setTick] = React.useState(0), pintar = React.useCallback(() => setTick((t) => t + 1), []);
  const st = React.useRef(null), escena = React.useRef(null), partida = React.useRef(0), saltar = React.useRef(null), vuela = React.useRef(false), tirar = React.useRef(null), escoge = React.useRef(null), tocable = React.useRef(0);
  const lienzo = React.useRef(null), cielo = React.useRef(null), zona = React.useRef(null), panel = React.useRef(null), via = React.useRef(null), cuenta = React.useRef(null), dado = React.useRef(null), cifra = React.useRef(null);

  // Preguntas: la unidad (o las unidades elegidas) y su banco «plus»
  React.useEffect(() => {
    let fuera = false;
    const plusDe = (n) => PLUS[`../../../data/plus/modulo-${n}.json`]?.().catch(() => null) ?? null;
    Promise.all((contenido.unidades || [contenido]).map(async (u) => crearPreguntas(u, await plusDe(u.numero)))).then((g) => { if (!fuera) setGrupos(g); });
    return () => { fuera = true; };
  }, [contenido]);

  // La montaña; si el equipo no puede con ella, el tablero plano
  React.useLayoutEffect(() => {
    let fuera = false;
    const alSeguir = (m) => {
      cielo.current?.style.setProperty("--alt", (m.altura || 0).toFixed(3)); cielo.current?.style.setProperty("--giro", (m.giro || 0).toFixed(4)); cielo.current?.style.setProperty("--noche", Math.max(m.noche || 0, m.velo || 0).toFixed(2));
      const s = st.current, c = cuenta.current, d = dado.current;
      if (c && s?.paso) { // sobre el pergamino; si ahí no cabe (móvil tumbado), al lado de la ficha
        const q = m.dondeFicha(s.turno, m.pendiente ? m.pendiente.alto + m.pendiente.grande * 0.42 : 2.2), tope = (via.current ? via.current.offsetTop + via.current.offsetHeight : 0) + 44, l = q && q.y < tope && m.dondeFicha(s.turno, 0.7);
        if (q) c.style.transform = l ? `translate(${l.x + Math.max(34, (l.y - q.y) * 0.44)}px, ${l.y}px) translate(0, -50%)` : `translate(${q.x}px, ${q.y}px) translate(-50%, -100%)`;
      }
      if (cifra.current && m.pxDado) { const q = m.dondeDado(); cifra.current.style.transform = `translate(${q.x}px, ${q.y - q.px * 1.12}px) translate(-50%, -100%)`; }
      if (d) { const q = m.dondeDado(), l = q.px * 1.7; d.style.cssText = `width:${l}px;height:${l}px;transform:translate(${q.x - l / 2}px, ${q.y - l / 2}px)`; }
    };
    const soltar = tomarMontana(lienzo.current, { alSeguir, alTener: (m) => { escena.current = m; }, alListo: () => !fuera && setLista(true), alFallar: () => { escena.current = new Plana(() => pintar()); setPlana(true); setLista(true); } });
    return () => { fuera = true; clearTimeout(mirada.current?.t); mirada.current = null; partida.current++; stopSpeak(); soltarCines(); if (escena.current) escena.current.prisa = 1; soltar(); escena.current = null; };
  }, [pintar]);

  // Lo que tapa el panel no cuenta para la cámara: la ficha queda siempre centrada en el hueco libre
  const medir = React.useCallback(() => {
    const z = zona.current?.getBoundingClientRect(), p = panel.current?.getBoundingClientRect(), v = via.current?.getBoundingClientRect();
    if (!z || !escena.current) return;
    if (st.current?.duelo) { escena.current.ponerLibre({}); return; }
    const l = { arriba: v ? v.bottom - z.top : 0, abajo: 0, izq: 0, der: 0 };
    const g = zona.current.querySelector(".vj-cumbre"); // final: el sitio libre queda entre el título y los botones
    if (g) { l.arriba = g.querySelector("h2").getBoundingClientRect().bottom - z.top; l.abajo = z.bottom - g.querySelector(".vj-cumbre__pie").getBoundingClientRect().top; }
    else if (p && p.height > 8) { if (p.left - z.left > z.width * 0.3) l.der = z.right - p.left; else l.abajo = z.bottom - p.top; }
    zona.current.style.setProperty("--der", `${l.der}px`); zona.current.style.setProperty("--abajo", `${l.abajo}px`);
    escena.current.ponerLibre(l);
  }, []);
  React.useEffect(() => {
    if (!lista) return undefined;
    const ro = new ResizeObserver(medir); ro.observe(zona.current); if (panel.current) ro.observe(panel.current);
    medir();
    return () => ro.disconnect();
  }, [lista, medir]);

  // ---------- tiempos ----------
  /** Espera que se puede saltar tocando la escena (pasado `minimo`, lo justo para leer un aviso). Si la partida ya no es esta, se corta. */
  const esperar = (ms, id, minimo = 0) => new Promise((ok, mal) => {
    let hecho = false;
    const fin = () => { if (hecho) return; hecho = true; clearTimeout(t); if (saltar.current === salta) saltar.current = null; id === partida.current ? ok() : mal(new Error("fin")); };
    const t = setTimeout(fin, ms), desde = performance.now(), salta = () => { if (performance.now() - desde >= minimo) fin(); }; saltar.current = salta;
  });
  const sigue = (id) => { if (id !== partida.current) throw new Error("fin"); };
  const avisar = async (id, aviso, ms = 1500) => { st.current.aviso = { ...aviso, k: Math.random() }; pintar(); await esperar(ms, id, 900); st.current.aviso = null; pintar(); };

  /** Quien acierta presume; si falla, el rival más cercano se ríe. En chino, con su voz y un bocadillo sobre su cabeza. */
  const comentar = (j, bien) => {
    const s = st.current, quien = bien ? j : cercano(j); if (!quien) return;
    const tipo = bien ? "listo" : "tonto", n = (s.turnoFrase = (s.turnoFrase || 0) + 1) % 2, clave = Math.random();
    s.dice = { id: quien.id, zh: FRASES[tipo][n], tipo, clave }; sonido.current.voz(j.color, bien ? "acierta" : "falla"); sonido.current.chino(quien.color, tipo, n, 0.55);
    if (!bien) escena.current.postura(quien.id, "rie"); // se ríe del que falla
    setTimeout(() => { if (!bien) escena.current?.postura(quien.id, null); if (st.current === s && s.dice?.clave === clave) { s.dice = null; pintar(); } }, 2300);
  };

  // ---------- preguntas ----------
  /** Resuelve a true/false. Al acertar, la respuesta se ve un momento y la pregunta se va sola. */
  const preguntar = async (id, j, motivo) => {
    const e = escena.current; if (!j.cpu) { e.postura(j.id, "piensa"); e.leer(true); }
    try { return await resolver(id, j, motivo); } finally { e.leer(false); e.postura(j.id, null); }
  };
  const resolver = async (id, j, motivo) => {
    const s = st.current, e = escena.current, i = j.id;
    if (j.cpu) {
      s.mono = { fase: "piensa" }; e.pose(i, "serio"); pintar();
      await esperar(700, id);
      const ok = Math.random() < 0.68;
      if (ok) j.aciertos++; else j.fallos++;
      s.mono = { fase: ok ? "acierta" : "falla", motivo }; e.pose(i, ok ? "poder" : "serio"); e.gesto(i, ok ? "salta" : "triste"); comentar(j, ok); pintar();
      await esperar(ok ? 500 : 1000, id);
      return ok;
    }
    // Segunda oportunidad: lo fallado vuelve unas preguntas después
    const v = j.vuelven.findIndex((x) => x.cuando <= j.hechas), vuelta = v >= 0, p = vuelta ? { ...j.vuelven[v].p } : s.mazo.siguiente();
    if (!p) return true;
    if (vuelta) { j.vuelven.splice(v, 1); p.opciones = barajar(p.opciones); }
    j.hechas++;
    s.mono = null;
    const ok = await new Promise((resolver) => {
      s.pregunta = { p, jugador: j, motivo, elegida: null, resolver, vuelta, quitadas: [] }; pintar();
      if (p.escuchar) setTimeout(() => id === partida.current && s.pregunta?.p === p && s.pregunta.elegida == null && speak(p.audio, 0.85), 450);
    });
    sigue(id);
    return ok;
  };

  /** Pista del maestro: quita dos opciones falsas (una si solo hay tres). Con pista, el acierto no suma racha. */
  const pedirPista = () => {
    const q = st.current?.pregunta, j = q?.jugador;
    if (!q || q.elegida != null || q.quitadas.length || !j.pistas || q.p.opciones.length < 3) return;
    const malas = barajar(q.p.opciones.filter((o) => sinAcentos(o) !== sinAcentos(q.p.correcta)));
    q.quitadas = malas.slice(0, Math.min(2, malas.length - 1)); j.pistas--; sonido.current.playSpell?.(); navigator.vibrate?.(12); pintar();
  };
  /** Ver la montaña entera un momento, sin perder la pregunta. */
  const verMontana = () => {
    const e = escena.current; if (mirada.current) return dejarDeMirar();
    if (!e?.modo || !st.current || st.current.final || !["espera", undefined, null].includes(st.current.dado) || st.current.paso || st.current.aviso) return;
    mirada.current = { modo: e.modo, t: setTimeout(dejarDeMirar, 4200) }; setMirando(true); e.ponerLibre({ arriba: 60, abajo: 0, izq: 0, der: 0 }); e.general();
  };
  const dejarDeMirar = () => { const m = mirada.current, e = escena.current; if (!m) return; clearTimeout(m.t); mirada.current = null; setMirando(false); if (e?.modo?.tipo === "general") { e.modo = m.modo; e.recolocar(); } medir(); };

  const responder = (opcion) => {
    const s = st.current, q = s?.pregunta, e = escena.current;
    if (!q || q.elegida != null || q.quitadas.includes(opcion)) return;
    const j = q.jugador;
    q.elegida = opcion; q.ok = sinAcentos(opcion) === sinAcentos(q.p.correcta); q.tira = q.ok && (q.motivo === "tirar" || q.motivo === "linterna");
    if (q.ok) {
      j.aciertos++; if (!q.quitadas.length) { j.racha++; j.mejor = Math.max(j.mejor, j.racha); if (j.racha % RACHA_DOBLE === 0) j.doble = true; if (j.racha % 5 === 0) j.pistas = Math.min(PISTAS_MAX, j.pistas + 1); }
      if (q.vuelta) j.repaso = j.repaso.filter((r) => r.es !== q.p.repaso.es);
      sonido.current.playCorrect?.(); navigator.vibrate?.(12);
      e.arder(j.id, j.racha / 4); e.gesto(j.id, "salta", j.racha >= 3);
      const { es, zh } = q.p.palabra;
      if (es && es.length <= 48) { j.pergaminos.push({ es, zh, oro: q.vuelta }); j.lleva = true; e.pergamino(j.id, es, zh); } else e.destello(j.pos, "#ffe28a", 18);
    } else {
      j.fallos++; j.racha = 0; if (!q.vuelta) j.vuelven.push({ p: q.p, cuando: j.hechas + VUELVE_A_LAS }); e.arder(j.id, 0); e.gesto(j.id, "triste");
      if (q.p.repaso.es && !tieneChino(q.p.repaso.es) && !j.repaso.some((r) => r.es === q.p.repaso.es)) j.repaso.push(q.p.repaso);
      sonido.current.playWrong?.();
    }
    comentar(j, q.ok); pintar();
    // Con acierto no hace falta otro toque: se va la pregunta y quedan solos el dragón y el dado, o se sigue
    if (q.ok) setTimeout(() => cerrar(q), q.tira ? 1000 : 1300);
  };
  const cerrar = (q = st.current?.pregunta) => { const s = st.current; if (!q || s?.pregunta !== q || q.elegida == null) return; s.pregunta = null; pintar(); q.resolver(q.ok); };

  // ---------- dado y movimiento ----------
  const sonarDado = (j) => (n) => { const u = sonido.current, hielo = escena.current?.azul; if (n === -5) u.dado("estela"); else if (n === -3) { u.dado("fuego", hielo); navigator.vibrate?.([30, 30, 60, 30, 90]); } else if (n === -2) u.dado("ruge", hielo); else if (n === -4) u.dado("grune", hielo); else if (n < 0) { u.dado("sube"); u.voz(j.color, "golpe"); } else if (n < 10) { u.dado("choca", n); if (!n) navigator.vibrate?.(18); } else u.dado("punto", n - 10); };
  /** El respingo del dragón al despertarse con el dado (Montana.velando). */
  const grunir = () => setTimeout(() => { const e = escena.current; if (st.current?.dado === "espera" && e?.tirada && !e.quieto) { sonido.current.dado("grune"); navigator.vibrate?.(25); } }, 850);
  /** Una tirada del duelo: `k`, 0 para quien reta y 1 para su rival. Devuelve lo que sale. */
  const tirarDuelo = async (id, j, k) => {
    const s = st.current, e = escena.current; let fuerza = 0.4 + Math.random() * 0.3;
    await esperar(40, id); e.ponerDado(k); e.mostrarDado(); s.dado = j.cpu ? "mono" : "espera"; pintar();
    if (j.cpu) { await esperar(250, id); e.agitar(true); await esperar(450, id); } else { grunir(); tocable.current = performance.now() + 450; fuerza = await new Promise((ok) => { tirar.current = ok; }); tirar.current = null; sigue(id); }
    const valor = 1 + Math.floor(Math.random() * 6); s.dado = "rodando"; pintar();
    avivar(0.6); await e.lanzar(valor, fuerza, sonarDado(j)); avivar(0); sigue(id); e.fijarDado(); s.dado = null; return valor;
  };
  const tirarDado = async (id, j) => {
    const s = st.current, e = escena.current;
    let fuerza = 0.5 + Math.random() * 0.4;
    e.seguir(j.id, 0.4); e.mostrarDado(s.jugadores.indexOf(j) % 2); s.dado = j.cpu ? "mono" : "espera"; pintar();
    if (j.cpu) { e.agitar(true); await esperar(400, id); sonido.current.playSpell?.(); } else { grunir(); tocable.current = performance.now() + 550; fuerza = await new Promise((ok) => { tirar.current = ok; }); tirar.current = null; sigue(id); }
    const valor = 1 + Math.floor(Math.random() * 6);
    if (!j.cpu) s.tiros = (s.tiros || 0) + 1;
    s.pregunta = null; s.mono = null; s.dado = "rodando"; s.valor = null; pintar();
    e.postura(j.id, "lanza"); await e.lanzar(valor, fuerza, sonarDado(j));
    if (valor === 6) { const clave = Math.random(); sonido.current.dado("seis"); sonido.current.chino(j.color, "seis", 0, 0.4); navigator.vibrate?.([80, 1420, 60, 160, 70, 210, 260]); s.dice = { id: j.id, zh: FRASES.seis[0], tipo: "seis", clave }; setTimeout(() => { if (st.current === s && s.dice?.clave === clave) { s.dice = null; pintar(); } }, 2600); }
    e.postura(j.id, null); sigue(id);
    s.dado = "resultado"; s.valor = valor; s.doble = !!j.doble; if (j.doble) { sonido.current.playSpell?.(); e.fogon?.(j.id); } pintar();
    await esperar(valor === 6 ? 2000 : j.cpu ? 450 : 600, id);
    e.ocultarDado(); s.dado = null;
    const pasos = j.doble ? valor * 2 : valor; j.doble = false; s.seis = valor === 6;
    return pasos;
  };
  /** Solo se tira tocando el dado, que late hasta entonces. Medio segundo de margen: el toque de responder no puede tirarlo. */
  const lanzar = (fuerza = 0.55) => { const f = tirar.current; if (!f || performance.now() < tocable.current) return false; tirar.current = null; f(fuerza); return true; };

  const caminar = async (id, j, camino, opts = {}) => {
    const s = st.current;
    if (!camino.length) return; s.mueve = j.id; pintar();
    await escena.current.andar(j.id, camino, { ms: j.cpu ? 210 : 240, ...opts, alPisar: (n, k) => { j.pos = n; if (!opts.golpe) s.paso = { n: k + 1, k: Math.random() }; sonido.current.voz(j.color, "paso", k); pintar(); } });
    sigue(id); s.mueve = null;
    j.pos = camino[camino.length - 1]; pintar();
  };
  const retroceder = (id, j, destino, golpe = false) => { const c = []; for (let p = j.pos - 1; p >= destino; p--) c.push(p); return caminar(id, j, c, { ms: golpe ? 120 : 170, golpe }); };

  /** Cinemática de una casilla (Cinematica.jsx). `a` puede hacer algo por detrás mientras se ve. Devuelve si se ha visto; si no, toca el efecto de siempre. */
  const cine = async (id, n, o = {}) => {
    if (!hayCine(n)) return false; const s = st.current; if (n === "reto") { await esperarReto(); sigue(id); }
    const visto = await new Promise((ok) => { s.cine = { n, ...o, alFin: ok, tapa: (si) => escena.current?.tapar(si) }; pintar(); }); if (st.current === s) { s.cine = null; pintar(); } sigue(id); return visto;
  };

  /** El rival más cercano en el camino. */
  const cercano = (j) => st.current.jugadores.filter((o) => o !== j).sort((a, b) => Math.abs(a.pos - j.pos) - Math.abs(b.pos - j.pos))[0];

  /** El duelo de dados entre `j` y `otro`: por la casilla del tambor (`casilla`) o porque a `j` le ha salido un 6 y reta. */
  const duelar = async (id, j, otro, casilla = true) => {
    const s = st.current, e = escena.current, i = j.id, son = sonido.current;
    // Duelo de dados: sin preguntas. Tira cada uno el suyo, gana el más alto y, si empatan, se repite
    correr(1); // el duelo va a su ritmo: manos y dado están acompasados
    const dos = [j, otro].sort((x, y) => s.jugadores.indexOf(x) - s.jugadores.indexOf(y)), pone = (o) => { s.duelo = { a: dos[0], b: dos[1], val: [], ...o }; pintar(); };
    if (casilla) { son.dado("tambor", 2); e.sacudir?.(0.12, 700); navigator.vibrate?.(140); }
    const visto = await cine(id, "reto", { versus: dos, desde: casilla ? 0 : 1.32, alGolpe: (k) => { son.dado(["tambor", "tambor", "grune", "duelo", "ruge"][k], k); if (k === 2) son.dado("tambor", 2); if (k === 2) { son.voz(j.color, "elige"); setTimeout(() => son.voz(otro.color, "elige"), 420); } navigator.vibrate?.(k > 2 ? [60, 30, 160] : 40); } });
    if (!visto && casilla) { e.casilla("reto", i); await esperar(650, id); }
    for (const x of dos) if (x.lleva) { x.lleva = false; e.colgar(); }
    e.arena(true); if (visto) { pone({ fase: "entra" }); await esperar(450, id); } else { son.dado("duelo"); setTimeout(() => son.voz(j.color, "elige"), 500); pone({ fase: "cartel" }); await esperar(2300, id); }
    const vida = [RONDAS, RONDAS], usadas = [new Set(), new Set()]; let val, g, p, orbes, efecto, ataques = 0; libre();
    const ligera = !!e.ahorro || e.mediaCorta > 27 || navigator.deviceMemory <= 2;
    for (let ronda = 1, tanda = 0; ; tanda++) { // `tanda` cuenta también los empates
      const va = (o) => pone({ ronda, tanda, vida: [...vida], ...o }); val = []; orbes = []; e.limpiarArena();
      if (tanda) { son.dado("tambor", 1); va({ fase: "ronda" }); await esperar(700, id); }
      for (const k of tanda % 2 ? [1, 0] : [0, 1]) { // se turnan para tirar primero: quien va después elige sabiendo lo que ha salido
        const lista = posibles(vida[k], RONDAS, usadas[k]), j = dos[k]; let bola;
        if (j.cpu) { va({ fase: "elige", turno: k, val: [...val], orbes: [...orbes] }); await esperar(450, id); bola = piensa(lista, vida[k], vida[1 - k], val[1 - k]); }
        else { if (orbes.length && innerWidth > innerHeight) e.enfrentar(); son.dado("punto", 2); bola = await new Promise((ok) => { escoge.current = ok; va({ fase: "elige", turno: k, val: [...val], orbes: [...orbes], lista }); }); escoge.current = null; sigue(id); }
        orbes[k] = bola; if (gasta(bola)) usadas[k].add(bola); son.playSpell?.(); navigator.vibrate?.(20);
        va({ fase: "tira", turno: k, val: [...val], orbes: [...orbes] }); val[k] = await tirarDuelo(id, dos[k], k); va({ fase: "sale", turno: k, val: [...val], orbes: [...orbes] }); await esperar(tanda ? 400 : 550, id); }
      // El abanico: a quien va perdiendo le vale un vendaval que se lleva el dado del otro, que tira otra vez
      const sopla = [0, 1].find((n) => orbes[n] === "abanico" && val[n] < val[1 - n]);
      if (sopla != null) {
        const k = 1 - sopla; son.voz(dos[sopla].color, "elige"); son.dado("ruge"); navigator.vibrate?.([40, 60, 40, 60, 90]); va({ fase: "vendaval", turno: k, val: [...val], orbes: [...orbes] }); e.sacudir?.(0.08, 900); e.soplar(k); await esperar(2500, id);
        va({ fase: "tira", turno: k, val: [], orbes: [...orbes] }); val[k] = await tirarDuelo(id, dos[k], k); va({ fase: "sale", turno: k, val: [...val], orbes: [...orbes] }); await esperar(650, id);
      }
      // Un solo ataque por ronda: el de quien ha sacado más. El otro se cubre y, si su bola es de defensa, le vale ahora
      const k = val[0] === val[1] ? null : val[0] > val[1] ? 0 : 1; efecto = k == null ? null : tactica(orbes[k], orbes[1 - k], val[k]); e.enfrentar(efecto?.devuelve ? 1 - k : -1);
      if (k == null) { son.dado("tambor", 2); va({ fase: "empate", val, orbes }); await esperar(1050, id); continue; } // nadie ataca
      // El primer ataque y el que decide se lucen; los de en medio van más ágiles (camara.js). Nada de esto cambia el resultado
      const cae = efecto.devuelve ? k : 1 - k, quita = (efecto.quita = Math.min(vida[cae], efecto.quita)), ko = quita >= vida[cae], luce = ko && orbes[cae] !== "fenix" ? 2 : ataques++ ? 0 : 1, cruza = efecto.devuelve || !efecto.poder; g = dos[1 - cae]; p = dos[cae];
      const firma = luce === 2 && cruza && !efecto.devuelve && hayEscena(dos[k].color, "ataque");
      if (firma) { son.dado("ruge"); son.voz(dos[k].color, "elige"); navigator.vibrate?.([40, 40, 120]); va({ fase: "escena", escena: ["ataque", k], ataca: k, ligera, val, orbes }); await esperar(ESCENA.ataque, id, 500); } // su dragón, a toda pantalla, antes del golpe que decide
      const citas = [], tras = (ms, f) => citas.push(setTimeout(f, ms)), corta = () => citas.splice(0).forEach(clearTimeout), { sale, da } = empezar(CHOQUE + (efecto.devuelve ? DEVUELTO : 0), luce), otras = { luce, firma, ligera, rebota: Math.round(da - DEVUELTO), val, orbes, efecto };
      va({ fase: "choque", ataca: k, ...otras }); avivar(1); e.campo?.atacar?.(k); if (luce) son.voz(dos[k].color, "elige"); const calla = son.combate("carga", k, sale / 1000); tras(300, () => son.dado("fuego", k));
      tras(sale - 120, () => son.chino(dos[k].color, "ataca", 0)); if (cruza) tras(sale, () => { son.combate("lanza", k); navigator.vibrate?.(30); }); if (efecto.devuelve) tras(da - DEVUELTO, () => son.combate("rebota"));
      try { await esperar(da, id, 900); } finally { corta(); calla(); }
      if (efecto.para && hayEscena(p.color, "defensa")) { son.voz(p.color, "elige"); va({ fase: "choque", ataca: k, ...otras, escena: ["defensa", cae] }); await esperar(ESCENA.defensa, id, 400); } // se planta y lo aguanta
      const f = quita > 1 ? 1 : Math.max(val[0], val[1]) / 8; golpear(luce, f);
      if (efecto.para) son.combate("para"); else if (quita) { son.combate(luce === 2 ? "remate" : "impacto", k, f); agachar(luce === 2 ? 1.5 : 0.5); } else son.dado("tambor", 1); if (quita || efecto.para) e.campo?.golpe?.(luce === 2 ? 3 : 2); navigator.vibrate?.(luce === 2 ? [220, 60, 260] : [140, 50, 60]);
      vida[cae] -= quita; if (!efecto.devuelve) vida[k] = Math.min(RONDAS, vida[k] + efecto.cura); const dado = { fase: "golpe", ganador: g.id, ...otras, ko: !vida[cae] }, vuela = luce === 2 && hayEscena(p.color, "golpe") ? ESCENA.golpe : 0; va(dado);
      if (vuela) { tras(430, () => va({ ...dado, escena: ["golpe", cae] })); tras(430 + vuela, () => va({ ...dado, mudo: true })); } // en pleno estallido, sale por los aires a toda pantalla; al volver, ya ha caído
      if (quita) { son.voz(p.color, "golpe"); tras(luce === 2 ? 700 : 260, () => son.chino(p.color, luce === 2 ? "cae" : "duele", 0)); tras(luce === 2 ? 1050 : 600, () => son.combate("cae", k, f)); } else son.playSpell?.(); if (luce === 1 || !quita) tras(950, () => son.voz(g.color, "acierta"));
      try { await esperar(luce === 2 ? 2900 + vuela * 0.6 : ko ? 2000 : luce ? 1850 : 1700, id, luce === 2 ? 1700 : 900); } finally { corta(); } avivar(0);
      if (!vida[cae] && orbes[cae] === "fenix") { son.playSpell?.(); son.dado("fuego"); navigator.vibrate?.([30, 40, 60, 40, 120]); setTimeout(() => son.voz(p.color, "acierta"), 1100); va({ fase: "fenix", turno: cae, val, orbes }); await esperar(850, id); vida[cae] = 1; va({ fase: "fenix", alza: true, turno: cae, val, orbes }); await esperar(1800, id); }
      if (!vida[cae]) break; ronda++;
    }
    e.premiar(dos.indexOf(g)); son.dado("ruge"); const a = Math.min(META - 1, g.pos + PREMIO_RETO), c = []; for (let n = g.pos + 1; n <= a; n++) c.push(n);
    const gloria = hayEscena(g.color, "victoria"); pone({ fase: "fin", escena: gloria ? ["victoria", dos.indexOf(g)] : null, ligera, ganador: g.id, val, vida: [...vida] }); g.cpu ? son.playLose?.() : son.playWin?.(); son.voz(g.color, "gana"); son.chino(g.color, "vence", 0, 0.9); await esperar(gloria ? ESCENA.victoria : 2100, id);
    pone({ fase: "fin", burla: true, ganador: g.id, val, vida: [...vida] }); son.chino(g.color, "tonto", 0, 0); await esperar(1400, id); s.duelo = null; e.arena(false); pintar(); if (s.jugadores[s.turno]?.cpu) correr(AGIL, true);
    if (!esSegura(p.pos)) { e.seguir(p.id, 0.5); await retroceder(id, p, Math.max(0, p.pos - PREMIO_RETO), true); }
    e.seguir(g.id, 0.5); e.gesto(g.id, "salta", true); await caminar(id, g, c); s.paso = null; pintar(); e.seguir(i, 0.4);
  };
  /** Efecto de la casilla donde cae `j`. true: vuelve a jugar · "dado": vuelve a tirar sin pregunta. */
  const resolverCasilla = async (id, j) => {
    const s = st.current, e = escena.current, i = j.id, son = sonido.current;
    if (j.pos === META) return false;
    if (!esSegura(j.pos)) for (const otro of s.jugadores) {
      if (otro === j || otro.pos !== j.pos) continue;
      await e.choque(i, otro.id, () => { son.playWrong?.(); son.voz(otro.color, "golpe"); navigator.vibrate?.([20, 40, 60]); }); sigue(id);
      await avisar(id, { sello: "超", tono: "laca", es: otro.cpu ? `¡Adelantas ${HEROES[otro.color].a}! Retrocede 4` : j.cpu ? `¡${HEROES[j.color].el} te adelanta! Retrocedes 4` : `¡${j.nombre} adelanta a ${otro.nombre}! Retrocede 4`, zh: j.cpu ? `${HEROES[j.color].zh}超过你！你后退4格` : "超过对手！对手后退4格" }, 1300);
      await retroceder(id, otro, Math.max(0, otro.pos - 4), true);
      e.seguir(i, 0.5);
    }
    const esp = ESPECIALES[j.pos];
    if (!esp || esp.fin) return false;
    e.pilar(j.pos, LUZ[esp.tipo], 1300); e.destello(j.pos, LUZ[esp.tipo]);
    const di = (es, zh, ms = 1400, sello = esp.sello) => avisar(id, { sello, tono: esp.tipo, es, zh }, ms);
    switch (esp.tipo) {
      case "nube": case "puente": {
        const destino = esp.destino ?? NUBES.find((n) => n > j.pos);
        son.playSpell?.();
        if (!destino) { await di("Nube voladora: ¡vuelves a jugar!", "筋斗云：再玩一次！"); return true; }
        if (!(await cine(id, esp.tipo, { color: j.color, alGolpe: (k) => { son.dado(k ? "sube" : "punto", 2); navigator.vibrate?.(k ? 40 : 12); } }))) { e.casilla(esp.tipo, i);
        await di(esp.tipo === "nube" ? "¡De nube en nube! Vuelas y vuelves a jugar" : "¡De puente a puente! Cruzas al 12 y vuelves a jugar", esp.tipo === "nube" ? "筋斗云！飞到下一朵云，再玩一次" : "过仙桥！到12号，再玩一次", 1200); }
        s.fx = "vuelo"; s.mueve = j.id; pintar(); son.playSlice?.();
        await e.volar(i, destino, { arco: esp.tipo === "puente" }); sigue(id); s.fx = null; s.mueve = null; navigator.vibrate?.(24); j.pos = destino; pintar();
        return true;
      }
      case "linterna": {
        if (!(await cine(id, "farol", { alGolpe: (k) => { son.dado(k ? "fuego" : "punto", 2); navigator.vibrate?.(k ? 50 : 12); } }))) { son.playSpell?.(); e.casilla("linterna", i); }
        await di("¡Linterna! Acierta otra y tiras otra vez", "灯笼！再答对一题就再掷一次", 1900);
        return (await preguntar(id, j, "linterna")) ? "dado" : false;
      }
      case "pozo":
        j.pozo = true; { const vio = await cine(id, "pozo", { color: j.color, alGolpe: (k) => { k ? son.voz(j.color, "golpe") : son.dado("agujero"); navigator.vibrate?.(k ? 60 : 20); } }); e.pose(i, "serio"); e.hundir(i, true); if (!vio) e.casilla("pozo", i); } son.playLose?.();
        await di("¡Al pozo! Una pregunta extra para salir", "掉进井里！下回合要多答一题才能出来", 1700);
        return false;
      case "laberinto":
        e.casilla("laberinto", i); son.dado("agujero");
        await di("¡Laberinto! Acierta para encontrar la salida", "迷宫！答对才能找到出口");
        if (await preguntar(id, j, "laberinto")) { e.cerrarAgujero(); return false; } s.mono = null;
        await di(`${j.cpu ? "Se pierde… vuelve" : "Te pierdes… vuelves"} al ${esp.destino}`, `迷路了……退回${esp.destino}号`, 1200);
        if (j.lleva) { j.lleva = false; e.colgar(); }
        pintar(); son.dado("agujero"); navigator.vibrate?.([12, 60, 24]); if (await cine(id, "agujero", { color: j.color, alGolpe: (k) => { if (k === 1) son.dado("agujero"); navigator.vibrate?.(k ? 60 : 15); } })) e.aparecer(i, esp.destino); else await e.tragar(i, esp.destino); sigue(id); j.pos = esp.destino; son.voz(j.color, "golpe"); pintar();
        return false;
      case "viento":
        const vio = await cine(id, "piedra", { alGolpe: (k) => { if (k === 2) son.dado("ruge"); else son.dado(k ? "choca" : "grune", 0); navigator.vibrate?.(k === 2 ? [80, 30, 160] : 25); } });
        if (j.escudo) {
          j.escudo = false;
          if (vio) { son.playSpell?.(); e.escudo(i, false); } else son.dado("grune");
          if (!vio) await e.viento(j.pos, { huye: true, alRugir: () => son.dado("ruge"), alGolpe: () => { son.playSpell?.(); e.escudo(i, false); } }); sigue(id);
          await di("¡El melocotón te protege del viento!", "蟠桃护身，妖风吹不动！", 1500, "桃");
          return false;
        }
        if (vio) { e.sacudir(0.16, 700); son.playWrong?.(); } else son.dado("grune");
        if (!vio) await e.viento(j.pos, { alRugir: () => { son.dado("ruge"); navigator.vibrate?.([80, 30, 160]); }, alGolpe: () => { son.playWrong?.(); navigator.vibrate?.([30, 40, 60]); } }); sigue(id);
        await di(j.cpu ? `¡El rugido del dragón lleva ${HEROES[j.color].a} a la casilla ${esp.destino}!` : `¡El rugido del dragón te lleva al ${esp.destino}!`, `龙吼吹回${esp.destino}号！`, 1200);
        await retroceder(id, j, esp.destino, true);
        return false;
      case "melocoton":
        son.playSpell?.();
        if (await cine(id, "melo", { alGolpe: (k) => { if (k) son.playCorrect?.(); } })) e.escudo(i, true); else await e.casilla("melocoton", i, () => { e.escudo(i, true); son.playCorrect?.(); navigator.vibrate?.([12, 40, 24]); }); sigue(id);
        j.escudo = true; pintar();
        await di(`¡Melocotón de la inmortalidad! Protege del próximo viento`, "蟠桃！能挡住下一阵妖风", 1600);
        return false;
      case "pagoda":
        if (!(await cine(id, "pagoda", { alGolpe: (k) => (k ? son.playSpell?.() : son.dado("punto", 3)) }))) e.casilla("pagoda", i);
        await di("Pagoda: aquí nadie te adelanta", "宝塔：安全格", 900);
        return false;
      case "reto": {
        const otro = cercano(j); if (!otro) return false;
        await duelar(id, j, otro);
        return false;
      }
      case "hechizo": {
        const otro = cercano(j); if (!otro) return false; son.playSpell?.();
        if (esSegura(otro.pos) || otro.helado) { await di(otro.helado ? "El hechizo ya estaba echado" : "La pagoda protege del hechizo", otro.helado ? "对手已经被定住了" : "对手在宝塔里，定不住", 1500); return false; }
        if (!(await cine(id, "talisman", { color: otro.color, alGolpe: (k) => { son.dado(k === 1 ? "fuego" : k ? "choca" : "punto", 0); navigator.vibrate?.(k * 30 || 12); } }))) await di("¡Hechizo de inmovilidad!", "定身法！", 900);
        otro.helado = true; navigator.vibrate?.(24); await e.congelar(otro.id); sigue(id);
        await di(otro.cpu ? `¡Quieto! ${HEROES[otro.color].el[0].toUpperCase()}${HEROES[otro.color].el.slice(1)} pierde un turno` : j.cpu ? "¡Te han hechizado! Pierdes un turno" : `¡Quieto! ${otro.nombre} pierde un turno`, otro.cpu || !j.cpu ? "定！对手停一回合" : "你被定住，停一回合", 1500); e.seguir(i, 0.4);
        return false;
      }
      case "espejo": {
        const lider = s.jugadores.reduce((a, b) => (b.pos > a.pos ? b : a), j); e.casilla("espejo", i); son.dado("agujero");
        await di(lider === j ? "¡Espejo! Vas en cabeza: acierta y avanzas 2" : `¡Espejo! Acierta y cambias de sitio con ${lider.cpu ? HEROES[lider.color].el : lider.nombre === "Tú" ? "tu ficha" : lider.nombre}`, lider === j ? "宝镜！你领先：答对前进2格" : "宝镜！答对就和领先者互换位置", 1800);
        if (!(await preguntar(id, j, "espejo"))) { e.cerrarAgujero(); return false; } s.mono = null; pintar();
        if (j.lleva) { j.lleva = false; e.colgar(); }
        if (lider === j) { e.cerrarAgujero(); const c = []; for (let n = j.pos + 1; n <= Math.min(META - 1, j.pos + 2); n++) c.push(n); await caminar(id, j, c); s.paso = null; pintar(); return false; }
        navigator.vibrate?.([12, 60, 24]); son.dado("agujero"); if (await cine(id, "espejo", { color: j.color, otro: lider.color, alGolpe: (k) => navigator.vibrate?.(k ? 60 : 20) })) { e.aparecer(lider.id, j.pos); e.aparecer(i, lider.pos); } else await e.cambiar(i, lider.id); sigue(id); [j.pos, lider.pos] = [lider.pos, j.pos]; son.playCorrect?.(); pintar();
        await di(j.cpu ? "¡Os cambiáis el sitio!" : `¡Cambio! Ahora estás en la ${j.pos}`, j.cpu ? "互换位置！" : `换位成功！你到了${j.pos}号`, 1300);
        return false;
      }
      case "cofre": {
        const premio = ["doble", "melocoton", "pasos"][Math.floor(Math.random() * 3)]; son.playSpell?.(); navigator.vibrate?.([12, 40, 24]);
        const PREMIO = { doble: ["×2", "Tu próximo dado vale doble", "下次骰子点数翻倍"], melocoton: ["桃", "Un melocotón te protege del viento", "得到蟠桃，能挡妖风"], pasos: ["+3", "Tres pasos más", "再前进3格"] }[premio];
        const vio = await cine(id, "cofre", { premio: { signo: PREMIO[0], es: PREMIO[1], zh: PREMIO[2] }, alGolpe: (k) => { son.dado("choca", 1); if (k) { son.playCorrect?.(); navigator.vibrate?.([12, 40, 60]); } } }); if (!vio) { await e.casilla("cofre", i, PREMIO[0]); sigue(id); son.playCorrect?.(); }
        if (premio === "doble") { j.doble = true; pintar(); if (!vio) await di("¡Tesoro! Tu próximo dado vale doble", "宝箱！下次骰子点数翻倍", 1600); }
        else if (premio === "melocoton") { j.escudo = true; e.escudo(i, true); pintar(); if (!vio) await di("¡Tesoro! Un melocotón que te protege del viento", "宝箱！得到蟠桃，能挡妖风", 1600); }
        else { if (!vio) await di("¡Tesoro! Tres pasos más", "宝箱！再前进3格", 1200); const c = []; for (let n = j.pos + 1; n <= Math.min(META - 1, j.pos + 3); n++) c.push(n); await caminar(id, j, c); s.paso = null; pintar(); }
        return false;
      }
      default:
        return false;
    }
  };

  /** Lo que corre la escena: el rival juega algo más ágil y, si se toca la pantalla en su turno, mucho más. */
  const AGIL = 1.3, VOLANDO = 2.4, correr = (n, libre = false) => { vuela.current = libre; if (escena.current) escena.current.prisa = n; }; // `libre`: ahora un toque puede acelerarla. Solo en el turno del rival; nunca en un duelo, en la meta ni al empezar
  /** Un turno completo. true: el mismo jugador vuelve a jugar. */
  const jugarTurno = async (id, j) => { correr(j.cpu ? AGIL : 1, j.cpu); if (j.cpu) st.current.turnosRival = (st.current.turnosRival || 0) + 1; try { return await turno(id, j); } finally { if (id === partida.current) correr(1); } };
  const turno = async (id, j) => {
    const s = st.current, e = escena.current;
    e.seguir(j.id, 0.3); if (j.cpu) e.pose(j.id, "feliz");
    if (s.modo === "varios" && s.avisado !== j.id) { s.avisado = j.id; await avisar(id, { ficha: j.color, es: `Te toca, ${j.nombre}`, zh: "轮到你了" }, 1300); }
    if (j.pos >= 36) prepararCines(["cima", ...s.jugadores.map((o) => `gana-${QUIEN[o.color]}`)]); // los del final, cuando ya se ve cerca
    if (j.pos >= RECTA && !j.recta) { j.recta = true; e.asomarse(); await avisar(id, { sello: "西", tono: "oro", es: `¡Recta final! ${j.cpu ? `${HEROES[j.color].a[0].toUpperCase()}${HEROES[j.color].a.slice(1)} le` : "Te"} faltan ${META - j.pos}`, zh: `最后冲刺！还差${META - j.pos}格` }, 2400); e.cortar(); }
    if (j.helado) { // 定身法: este turno no juega
      j.helado = false; e.gesto(j.id, "triste"); await avisar(id, { sello: "定", tono: "hechizo", es: j.cpu ? `${HEROES[j.color].el[0].toUpperCase()}${HEROES[j.color].el.slice(1)} está hechizado y pierde el turno` : `${s.modo === "varios" ? `${j.nombre}, el` : "El"} hechizo te deja sin turno`, zh: j.cpu ? `${HEROES[j.color].zh}被定住，停一回合` : "你被定住，停一回合" }, 1700);
      e.congelar(j.id, false); return false;
    }
    if (j.pozo) {
      if (!(await preguntar(id, j, "pozo"))) { s.mono = null; return false; }
      j.pozo = false; e.hundir(j.id, false); e.destello(j.pos, "#9fd0ff"); sonido.current.playSpell?.(); s.mono = null;
      await avisar(id, { sello: "井", tono: "pozo", es: "¡Fuera del pozo!", zh: "出井了！" }, 900);
      if (j.lleva) { j.lleva = false; await e.colgar(); sigue(id); }
    }
    let ok = await preguntar(id, j, "tirar");
    for (;;) {
      if (!ok) { s.mono = null; pintar(); return false; }
      const valor = await tirarDado(id, j), antes = j.pos, camino = recorrido(j.pos, valor);
      e.objetivo(camino[camino.length - 1]); e.senda(camino);
      await caminar(id, j, camino);
      s.paso = null; s.valor = null; e.objetivo(null); e.pose(j.id, "feliz"); pintar();
      if (j.lleva) { j.lleva = false; e.colgar(); }
      if (antes + valor > META) await avisar(id, { sello: "回", tono: "laca", es: "Rebote: hay que llegar justo al 60", zh: "超过终点要反弹：必须正好走到60" }, 1300);
      if (j.pos === META) { s.ganador = j; return false; }
      // Cada mundo nuevo se estrena una vez, con la primera persona que llega: a media torre se rompen las nubes; en los otros despierta la montaña
      const mundo = MUNDOS.findLastIndex((m) => j.pos >= m.desde);
      if (mundo > (s.mundo || 0) && !j.cpu) {
        s.mundo = mundo; const w = MUNDOS[mundo]; if (j.pos >= MITAD && !s.nubes) { s.nubes = true; e.romperNubes(j.id); } else e.despertar(j.id);
        sonido.current.playSpell?.(); await avisar(id, { sello: w.sello, tono: "oro", es: `Mundo ${mundo + 1} de 4: ${w.es}`, zh: `第${mundo + 1}重天：${w.zh}` }, 2500);
      }
      const seis = s.seis && ESPECIALES[j.pos]?.tipo !== "reto"; s.seis = false; // en el tambor ya hay duelo
      const extra = await resolverCasilla(id, j);
      if (seis && !s.retado && j.pos !== META && cercano(j)) { s.retado = true; await duelar(id, j, cercano(j), false); } // 六六六: quien saca el primer 6 de la partida reta al rival más cercano. Solo una vez por partida; en la casilla del tambor, siempre
      if (extra === "dado") { ok = true; continue; }
      if (j.lleva) { j.lleva = false; e.colgar(); }
      s.mono = null; pintar();
      return !!extra;
    }
  };

  const terminar = async (id) => {
    const s = st.current, g = s.ganador, humanos = s.jugadores.filter((j) => !j.cpu), suma = (k) => humanos.reduce((a, j) => a + j[k], 0);
    const aciertos = suma("aciertos"), fallos = suma("fallos"), ganaHumano = !g.cpu, xp = Math.max(5, aciertos * 2 + (ganaHumano ? 25 : 8));
    let premio = null;
    try { premio = addXp(xp); } catch { /* sin progreso guardado */ }
    // El récord es de cada unidad: una partida con varias mezcladas no lo toca
    const clave = `dele_viaje_record_${contenido.numero}`, nuevoRecord = !contenido.unidades && ganaHumano && s.modo === "mono" && aciertos > leerNumero(clave);
    if (nuevoRecord) guardarNumero(clave, aciertos);
    s.pregunta = null; s.mono = null; s.celebra = true; pintar();
    if (ganaHumano) { sonido.current.playWin?.(); speak("¡Enhorabuena! Has llegado al Paraíso del Oeste.", 0.95); } else { sonido.current.playLose?.(); speak(`¡${HEROES[g.color].el} llega primero! Otra vez será.`, 0.95); }
    setTimeout(() => sonido.current.voz(g.color, "gana"), 900); await escena.current.celebrar(g.id); sigue(id);
    await cine(id, "cima", { alGolpe: (k) => { sonido.current.dado(k ? "sube" : "punto", 3); navigator.vibrate?.(40); } });
    await cine(id, `gana-${QUIEN[g.color]}`, { alGolpe: (k) => { k === 1 ? sonido.current.dado("choca", 1) : sonido.current.voz(g.color, k ? "gana" : "elige"); navigator.vibrate?.(k ? 60 : 20); } });
    const repaso = [], pergaminos = [];
    for (const j of humanos) { for (const r of j.repaso) if (!repaso.some((x) => x.es === r.es)) repaso.push(r); for (const r of j.pergaminos) if (!pergaminos.some((x) => x.es === r.es)) pergaminos.push(r); }
    s.final = { ganador: g, ganaHumano, contra: s.modo === "mono", aciertos, fallos, xp, nuevoRecord, subeNivel: premio?.levelUp, repaso, pergaminos, mejor: Math.max(...humanos.map((j) => j.mejor)), faltaron: META - Math.max(...humanos.map((j) => j.pos)) };
    setDetalle(false); pintar();
  };

  const nueva = React.useCallback(async () => {
    const id = ++partida.current, e = escena.current; correr(1);
    const jugadores = (config.modo === "mono" ? [{ nombre: "Tú", color: config.heroe }, { nombre: HEROES[otroHeroe(config.heroe)].nombre, color: otroHeroe(config.heroe), cpu: true }] : FICHAS.slice(0, config.cuantos).map((f, i) => ({ nombre: config.nombres[i] || `Jugador ${i + 1}`, color: f.color })))
      .map((j, i) => ({ cpu: false, ...j, id: i, pos: 0, escudo: false, pozo: false, helado: false, doble: false, aciertos: 0, fallos: 0, racha: 0, mejor: 0, pistas: 1, hechas: 0, vuelven: [], repaso: [], pergaminos: [] }));
    e.arena(false); e.ponerNoche?.(0);
    st.current = { modo: config.modo, jugadores, turno: 0, mazo: crearMazoPreguntas(grupos) }; if (soundEnabled) prepararFrases(jugadores.map((j) => j.color)); const mia = st.current, vez = partida.current; Promise.all([prepararRivales(jugadores.map((j) => j.color)), new Promise((ok) => setTimeout(ok, 2500))]).then(() => { if (st.current !== mia || !escena.current) return; prepararCines(); escena.current.campo?.preparar(); adelantar(jugadores.map((j) => j.color), () => !!mia.pregunta && !mia.duelo && !mia.cine, () => st.current === mia && partida.current === vez); new Image().src = arte("./juegos/viaje/vs.webp"); });
    e.gira = 0; e.limpiarPergaminos?.(); e.ponerFichas(jugadores); e.general(); pintar();
    try {
      e.bajada();
      await avisar(id, { sello: "旅", tono: "oro", es: "60 pasos y cuatro mundos hasta el Paraíso del Oeste", zh: "六十级山路，四重天地，直达西天" }, 3700);
      e.cortar();
      const s = st.current;
      for (;;) {
        const otra = await jugarTurno(id, s.jugadores[s.turno]);
        if (s.ganador) break;
        if (!otra) s.turno = (s.turno + 1) % s.jugadores.length;
        pintar();
        await esperar(280, id);
      }
      await terminar(id);
    } catch (x) { if (x?.message !== "fin") throw x; }
  }, [grupos]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => { if (grupos && lista) nueva(); }, [grupos, lista, nueva]);

  // Teclado: 1–4 o A–D para responder
  React.useEffect(() => {
    const f = (ev) => {
      const q = st.current?.pregunta; if (!q || q.elegida != null || ev.ctrlKey || ev.metaKey || ev.altKey || document.querySelector(".jt34-velo")) return;
      const k = ev.key.toLowerCase(), i = "1234".includes(k) ? "1234".indexOf(k) : "abcd".indexOf(k);
      if (k.length === 1 && i >= 0 && q.p.opciones[i] != null) { ev.preventDefault(); responder(q.p.opciones[i]); }
    };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  }); // la partida vive en una referencia: se vuelve a enganchar en cada pintado

  // Girar la montaña con el dedo y saltar esperas con un toque
  const dedo = React.useRef(null);
  const escenaToques = {
    onPointerDown: (ev) => { dedo.current = { x: ev.clientX, x0: ev.clientX }; },
    onPointerMove: (ev) => { const d = dedo.current; if (!d || !ev.buttons) return; if (Math.abs(ev.clientX - d.x0) > 8) { escena.current?.arrastrar(ev.clientX - d.x); d.movido = true; } d.x = ev.clientX; },
    onPointerUp: () => { if (mirada.current) { dejarDeMirar(); dedo.current = null; return; } if (dedo.current && !dedo.current.movido && !tirar.current) { if (vuela.current) correr(VOLANDO, true); saltar.current?.(); } dedo.current = null; },
  };
  const apretado = React.useRef(0);
  const dadoToques = {
    onPointerDown: (ev) => { ev.currentTarget.setPointerCapture?.(ev.pointerId); apretado.current = performance.now(); escena.current?.agitar(true); },
    onPointerUp: () => { if (!apretado.current) return; const f = Math.min(1, 0.35 + (performance.now() - apretado.current) / 1600); apretado.current = 0; if (!lanzar(f)) escena.current?.agitar(false); },
    onClick: (ev) => { if (!ev.detail) lanzar(); }, // teclado y lector de pantalla
    onPointerCancel: () => { apretado.current = 0; escena.current?.agitar(false); },
  };

  useMusica(st.current?.final ? "victoria" : st.current?.duelo || st.current?.cine?.versus ? "duelo" : "camino");
  const s = st.current, j = s?.jugadores[s.turno], yo = s && (s.modo === "mono" ? s.jugadores[0] : j), e = escena.current;
  const hayPanel = !!(s && (s.pregunta || s.mono || (s.final && detalle)));
  React.useLayoutEffect(medir, [hayPanel, !!s, !!s?.final, !!s?.duelo, medir]); // eslint-disable-line react-hooks/exhaustive-deps
  const voz = s?.aviso ? s.aviso.es : s?.valor ? `${j.nombre}: ${s.valor}` : "";

  return (
    <MarcoPartida className={`vj${s?.final ? " es-final" : ""}${yo?.pos >= RECTA ? " es-recta" : ""}${s?.duelo ? " es-duelo" : ""}`} titulo="Viaje del Rey Mono" tituloZh="美猴王之旅" unidad={contenido.rotulo || `U${contenido.numero} · ${contenido.nivel}`} alSalir={alSalir}
      marcadores={yo && <Dato valor={yo.racha} es="Racha" zh="连对" className={yo.racha > 1 ? "vj-racha" : ""} />}
      acciones={<>
        <BotonMarco etiqueta={musicEnabled ? "Quitar la música · 关闭音乐" : "Poner música · 打开音乐"} aria-pressed={musicEnabled} onClick={toggleMusic} className={musicEnabled ? "" : "vj-sinmusica"}><MusicIcon size={20} aria-hidden="true" /></BotonMarco>
        <BotonMarco etiqueta="Cómo se juega · 玩法" onClick={() => setAyuda(true)}><HelpCircleIcon size={20} aria-hidden="true" /></BotonMarco>
      </>}>
      <div className={`vj-zona${lista ? " es-lista" : ""}${mirando ? " es-mirando" : ""}${plana ? " es-plana" : ""}${s?.dado === "rodando" || s?.dado === "resultado" ? " es-rodando" : ""}`} ref={zona}>
        <Cielo ref={cielo} />
        {s?.duelo && <DueloEscena d={s.duelo} plana={plana} />}
        {!lista && <Subiendo />}
        <div className="vj-escena" {...escenaToques}>
          {plana && s && <Plano e={e} turno={s.turno} />}
          <div className="vj-lienzos" ref={lienzo} hidden={plana} />
        </div>

        <div className={`vj-fx${s?.fx ? ` es-${s.fx}` : ""}${s?.pregunta && s.pregunta.elegida == null ? " es-pregunta" : ""}`} aria-hidden="true" />
        {s && <Via jugadores={s.jugadores} turno={s.turno} mueve={s.mueve} dice={s.dice} caja={via} />}
        {s?.paso && !plana && <b className="vj-paso" ref={cuenta} key={s.paso.k} aria-hidden="true"><i>{NUMEROS[s.paso.n]}</i></b>}
        {s?.valor && s.valor !== 6 && !s.paso && <div className="vj-valor" key={s.valor} ref={cifra}><i><b>{s.valor}{s.doble && <span className="vj-doble"> ×2</span>}</b><span>{NUMEROS[s.valor]}</span></i></div>}
        {s?.dado === "espera" && <button type="button" className="vj-dado" ref={plana ? null : dado} autoFocus aria-label="Tirar el dado · 掷骰子" {...dadoToques}>{plana && <Dice5Icon size={64} aria-hidden="true" />}</button>}
        {s?.dado === "espera" && !s.duelo && (s.tiros || 0) < 2 && <p className="vj-tocadado"><PointerIcon size={24} aria-hidden="true" /><span>Toca el dado<small lang="zh-CN">点一下骰子</small></span></p>}
        {s && !plana && !s.duelo && !s.cine && s.turnosRival <= 2 && s.jugadores[s.turno]?.cpu && (s.dado === "mono" || s.dado === "rodando") && <p className="vj-prisa" aria-hidden="true">Toca para ir más rápido<small lang="zh-CN">点一下，加快速度</small></p>}
        {s && !plana && lista && !s.duelo && <button type="button" className="vj-ver" onClick={verMontana} aria-pressed={mirando} aria-label="Ver la montaña entera · 看全景" title="Ver la montaña · 看全景"><MountainIcon size={24} aria-hidden="true" /></button>}
        {s?.duelo && <DueloFrente d={s.duelo} alElegir={(b) => escoge.current?.(b)} />}
        {s?.cine && <Cinematica key={s.cine.n} c={s.cine} />}
        {s?.aviso && (
          <div className={`vj-aviso es-${s.aviso.tono || "oro"}`} key={s.aviso.k} aria-hidden="true">
            {s.aviso.ficha ? <span className={`vj-punto es-${s.aviso.ficha}`} /> : <span className="vj-sello" translate="no">{s.aviso.sello}</span>}
            <p>{s.aviso.es}<span>{s.aviso.zh}</span></p>
          </div>
        )}

        <div className={`vj-panel${hayPanel ? " es-abierto" : ""}${s?.final ? " es-final" : ""}`} ref={panel}>
          {s?.pregunta && <Pregunta key={`${s.pregunta.p.clave}${s.pregunta.vuelta}`} onPista={pedirPista} q={s.pregunta} varios={s.modo === "varios"} onResponder={responder} onSeguir={() => cerrar()} />}
          {!s?.pregunta && s?.mono && !s.final && <MonoPiensa mono={s.mono} color={s.jugadores.find((j) => j.cpu)?.color} />}
          {s?.final && detalle && <Final f={s.final} jugadores={s.jugadores} onCerrar={() => setDetalle(false)} onOtra={nueva} onUnidad={alCambiarUnidad} onSalir={alSalir} />}
        </div>
        {s?.final && !detalle && <Cumbre f={s.final} onOtra={nueva} onDetalle={() => { playClick(); setDetalle(true); }} />}
        <p className="vj-voz" role="status">{voz}</p>
      </div>
      {ayuda && <Reglas alCerrar={() => setAyuda(false)} />}
    </MarcoPartida>
  );
}

/** El camino de un vistazo: quién va por dónde, de 0 a 60. */
function Via({ jugadores, turno, mueve, dice, caja }) {
  return (
    <ol className={`vj-via${jugadores.length > 2 ? " es-varios" : ""}`} ref={caja} aria-label="Camino a la cima · 西行进度">
      {jugadores.map((j, i) => (
        <li key={j.id} className={`es-${j.color}${i === turno ? " es-turno" : ""}${mueve === j.id ? " es-mueve" : ""}`} aria-label={`${j.nombre}: casilla ${j.pos} de ${META}`}>
          <span className={`vj-cara es-${j.color}`}><img src={cara(j.color)} alt="" /></span>
          <span className="vj-via__nombre">{j.nombre}</span>
          <span className="vj-via__riel">{[0, 1, 2, 3, 4].map((n) => <i key={n} style={{ "--va": Math.max(0, Math.min(1, (j.pos / META) * 5 - n)) }} />)}</span>
          <b><span key={j.pos}>{j.pos}</span><small>/{META}</small></b>
          {dice?.id === j.id && <span className={`vj-dice es-${dice.tipo}`} key={dice.clave} role="status"><span lang="zh-CN">{dice.zh}</span><small>{DICE_ES[dice.tipo]}</small></span>}
        </li>
      ))}
    </ol>
  );
}

const DICE_ES = { listo: "¡Qué listo soy!", tonto: "¡Qué tonto eres!", seis: "¡666! ¡Qué crack!" };

/** Tablero plano con sus fichas (equipos sin WebGL). */
function Plano({ e, turno }) {
  const donde = (s) => { if (s >= META) return [50, 42]; const [c, f] = CELDAS[s]; return [((c + 0.5) / LADO) * 100, ((f + 0.5) / LADO) * 100]; };
  return (
    <div className="vj-plano">
      <TableroViaje luces={e.luces} destino={null} objetivo={e.destino} />
      {e.fichas.map((f, i) => { const [x, y] = donde(f.s), k = e.fichas.filter((o, n) => n < i && o.s === f.s).length; return <span key={i} className={`vj-plano__ficha es-${f.color}${i === turno ? " es-turno" : ""}${f.escudo ? " es-escudo" : ""}`} style={{ left: `${x + k * 4}%`, top: `${y - k * 2}%` }}><img src={imagen(f.color)} alt="" /></span>; })}
    </div>
  );
}

function Reglas({ alCerrar }) {
  return (
    <HojaPartida titulo="Cómo se juega" tituloZh="玩法" alCerrar={alCerrar}>
      <ol className="vj-reglas">
        <li>Acierta la pregunta y tira el dado. Si fallas, pasa el turno.<span>答对就掷骰子；答错就换人。</span></li>
        <li>Cada 3 aciertos seguidos, el dado vale doble.<span>每连对3题，骰子点数翻倍。</span></li>
        <li>Gana quien llegue primero al 60. Hay que llegar justo: si te pasas, rebotas.<span>先到第60格获胜；必须正好走到，多了要往回退。</span></li>
        <li>El primer 6 de la partida (六六六) trae un duelo de dados con el rival más cercano. La casilla del tambor, siempre. Gana quien vence 3 rondas: avanza 3 casillas y el otro retrocede 3.<span>每局第一次掷出6（六六六）会向最近的对手挑战；停在战鼓格每次都要决斗：先赢3回合者获胜，前进3格，输的后退3格。</span></li>
        <li>Si caes donde está otro jugador, retrocede 4 casillas.<span>落在对手的格子上，对手后退4格。</span></li>
      </ol>
      <ol className="vj-reglas">
        <li>Pista del maestro: quita dos opciones. Ganas otra cada 5 aciertos seguidos; con pista no sube la racha.<span>师父提示：去掉两个错误选项。每连对5题再得一次；用提示不计连对。</span></li>
        <li>Lo que fallas vuelve unas preguntas después. Si lo aciertas, sale de «Para repasar».<span>答错的题过几题会再出现；答对就从复习单里去掉。</span></li>
      </ol>
      <ul className="vj-leyenda">
        {REGLAS_CASILLAS.map((r) => <li key={r.tipo}><span className={`vj-sello es-${r.tipo}`} translate="no" aria-hidden="true">{r.sello}</span><p>{r.es}<span>{r.zh}</span></p></li>)}
      </ul>
    </HojaPartida>
  );
}
