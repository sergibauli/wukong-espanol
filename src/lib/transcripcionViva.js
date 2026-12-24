// Lógica del texto de los audios de examen que se ilumina mientras suena (el aspecto está en
// components/examen/TranscripcionViva.jsx). Tres piezas:
//   · modeloTranscripcion: el guion del audio en intervenciones → frases → palabras, con los mismos turnos que suenan;
//   · los tiempos de cada palabra: public/audio/dele-tiempos/<examen>.json (scripts/tiempos-voces-dele.mjs) y, si no
//     están, un reparto por sílabas y pausas;
//   · useTranscripcionViva: qué turno y qué palabra suenan ahora. Solo avisa a React cuando cambia la palabra.
import * as React from "react";
import { elementoAudioExamen, useAudioExamen } from "./audioExamen.jsx";
import { useDatoReproductor } from "./reproductorExamen.js";
import { parrafosDele } from "./textoDele.js";
import { textoHablado, turnosDeAudio } from "./vocesDele.js";
import { cargarVocesDele } from "./vocesDeleApp.js";

// ---------- El texto ----------
const FIN_DE_FRASE = /[.!?…]["»”’)]*$/;
const MIN_PALABRAS = 4; // «Hola.» no ocupa un renglón para ella sola

function frasesDe(palabras) {
  const frases = [];
  let desde = 0;
  palabras.forEach((palabra, i) => {
    const ultima = i === palabras.length - 1;
    const acaba = FIN_DE_FRASE.test(palabra) && /^[^a-záéíóúñü]/.test(palabras[i + 1] || "") && i - desde + 1 >= MIN_PALABRAS;
    if (!ultima && !acaba) return;
    frases.push({ desde, palabras: palabras.slice(desde, i + 1) });
    desde = i + 1;
  });
  // Un resto muy corto se queda con la frase anterior
  const resto = frases.at(-1);
  if (frases.length > 1 && resto.palabras.length < MIN_PALABRAS) {
    frases.pop();
    frases.at(-1).palabras.push(...resto.palabras);
  }
  return frases;
}

const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();

// Quién habla, solo con lo que dicen los datos: «VOZ 2 - mujer, 34 años» → Voz 2 · Mujer; «ENTREVISTADORA» → Entrevistadora
function hablanteDe(turno) {
  const [sexo, zh] = /\bmujer\b/i.test(turno.detalle) ? ["Mujer", "女声"] : /\bhombre\b/i.test(turno.detalle) ? ["Hombre", "男声"] : ["", ""];
  const numero = turno.voz.match(/^VOZ\s*(\d+)/)?.[1];
  return { id: `${turno.voz}|${turno.detalle}`, nombre: numero ? `Voz ${numero}` : mayuscula(turno.voz), sello: numero || turno.voz.charAt(0), sexo, zh };
}

/** [{ hablante | null, orden, frases: [{ turno, desde, palabras }] }] — turno y desde son los del reproductor */
export function modeloTranscripcion(segmento) {
  const bloques = [];
  const orden = new Map(); // cada hablante, su color
  const abrir = (hablante) => {
    if (hablante && !orden.has(hablante.id)) orden.set(hablante.id, orden.size);
    bloques.push({ hablante, orden: hablante ? orden.get(hablante.id) : 0, frases: [] });
  };
  if (segmento.turnosDe) {
    // Práctica: cada frase es un turno; «Nombre: …» abre intervención
    segmento.turnosDe(undefined, new Set()).forEach((t, turno) => {
      if (!t.texto) return;
      const nombre = textoHablado(t.frase) !== t.texto ? t.frase.match(/^\s*([^:]{1,60}):\s/)?.[1]?.trim() : null;
      if (nombre || !bloques.length) abrir(nombre ? { id: nombre, nombre, sello: nombre.charAt(0), sexo: "", zh: "" } : null);
      bloques.at(-1).frases.push({ turno, desde: 0, palabras: t.texto.split(" ") });
    });
    return bloques;
  }
  const marcados = parrafosDele(segmento.texto).filter((b) => b.tipo === "turno" && textoHablado(b.texto));
  turnosDeAudio(segmento.texto).forEach((t, turno) => {
    abrir(marcados[turno] ? hablanteDe(marcados[turno]) : null);
    bloques.at(-1).frases.push(...frasesDe(t.texto.split(" ")).map((f) => ({ ...f, turno })));
  });
  return bloques;
}

// ---------- Los tiempos ----------
const descargas = new Map();
export function cargarTiempos(examenClave) {
  if (!descargas.has(examenClave)) {
    const url = `${import.meta.env?.BASE_URL || "./"}audio/dele-tiempos/${encodeURIComponent(examenClave)}.json`;
    const descarga = fetch(url).then((r) => (r.ok ? r.json() : {}));
    descargas.set(examenClave, descarga);
    descarga.catch(() => descargas.delete(examenClave)); // sin red: se reintenta la próxima vez
  }
  return descargas.get(examenClave).catch(() => ({}));
}

// Diferencias en centésimas → segundos en que empieza cada palabra (y, al final, en que acaba la última)
const acumular = (marcas) => {
  let suma = 0;
  return marcas.map((m) => (suma += m) / 100);
};

/** Reparto aproximado cuando no hay tiempos medidos: sílabas de cada palabra y pausa tras la puntuación */
export function tiemposAproximados(palabras, duracion) {
  const pesos = palabras.map((p) => {
    const silabas = (p.match(/[aeiouáéíóúü]+/gi) || []).length + (p.match(/\d/g) || []).length * 2;
    if (!/[\p{L}\d]/u.test(p)) return 0;
    return silabas + 0.45 + (FIN_DE_FRASE.test(p) ? 3.4 : /[,;:]["»”)]*$/.test(p) ? 1.7 : 0);
  });
  const total = pesos.reduce((a, b) => a + b, 0) || 1;
  const util = Math.max(0.1, duracion - 0.2);
  let t = 0.2;
  return [...pesos.map((p) => { const inicio = t; t += (util * p) / total; return inicio; }), duracion];
}

const ADELANTO = 0.02; // compensa el pintado: los tiempos medidos ya van unos 20 ms por delante

export function palabraEn(inicios, segundo) {
  let a = 0;
  let b = inicios.length - 2;
  if (b < 0 || segundo < inicios[0]) return -1;
  while (a < b) {
    const m = (a + b + 1) >> 1;
    if (inicios[m] <= segundo) a = m;
    else b = m - 1;
  }
  return a;
}

const palabraDeCaracter = (texto, caracter) => (caracter < 0 ? -1 : texto.slice(0, caracter).trim().split(/\s+/).filter(Boolean).length);

// ---------- El texto abierto: se recuerda mientras dure la sala, en memoria ----------
let memoria = { sala: null, abierta: false, audio: null };
const oyentes = new Set();
const recordar = (cambios) => {
  memoria = { ...memoria, ...cambios };
  oyentes.forEach((o) => o());
};
const suscribir = (o) => (oyentes.add(o), () => oyentes.delete(o));

/** En la página de la sala: al salir de ella se olvida la preferencia */
export function useOlvidarTextoAlSalir() {
  React.useEffect(() => () => recordar({ sala: null, abierta: false, audio: null }), []);
}

/** ¿Está abierto el texto de este audio? Con el texto abierto, al sonar otro audio de la tarea se abre el suyo. */
export function useTextoAbierto(rep, pista, indice) {
  const todo = indice === undefined; // un solo texto para toda la tarea
  const id = `${pista.id}:${indice ?? "todo"}`;
  const sonando = useDatoReproductor(rep, (e) => (e.pista?.id === pista.id ? e.indice : -1));
  const abierta = React.useSyncExternalStore(
    suscribir,
    () => memoria.sala === pista.examenClave && memoria.abierta && (todo || (sonando >= 0 ? sonando === indice : memoria.audio === id)),
  );
  React.useEffect(() => {
    if (!todo && sonando === indice && memoria.audio !== id) recordar({ audio: id });
  }, [todo, sonando, indice, id]);
  // Con otro audio sonando, abrir este no puede cerrarlo: se abre a mano y manda sobre el que suena
  const [aMano, setAMano] = React.useState(false);
  React.useEffect(() => setAMano(false), [sonando]);
  const visible = abierta || aMano;
  const alternar = () => {
    const abrir = !visible;
    setAMano(abrir && sonando >= 0 && sonando !== indice && !todo);
    if (!abrir && aMano && !abierta) return;
    recordar({ sala: pista.examenClave, abierta: abrir || (aMano && !abierta), ...(abrir && (sonando < 0 || sonando === indice) ? { audio: id } : {}) });
  };
  return [visible, alternar];
}

// ---------- Qué suena ahora ----------
/**
 * Sigue un audio (o todos los de la pista, si indice es undefined).
 * Devuelve { indice, turno, palabra, conPalabra } — palabra -1 = aún no ha empezado; conPalabra false = solo se sabe el turno —
 * y tocar(indice, frase), que reproduce desde esa frase.
 */
export function useTranscripcionViva({ rep, pista, indice }) {
  const suena = useDatoReproductor(rep, (e) => (e.pista?.id === pista.id && (indice === undefined || e.indice === indice) && (e.fase === "voz" || e.fase === "cargando") ? e.indice : -1));
  const turno = useDatoReproductor(rep, (e) => (suena >= 0 ? e.turno : -1));
  const caracter = useDatoReproductor(rep, (e) => (suena >= 0 ? e.caracter : -1));
  const { pausado } = useAudioExamen();
  const [datos, setDatos] = React.useState(null); // { voces, tiempos }
  const [reloj, setReloj] = React.useState({ clave: null, palabra: -1 });

  React.useEffect(() => {
    let vivo = true;
    setDatos(null);
    Promise.all([cargarVocesDele(), cargarTiempos(pista.examenClave)]).then(([voces, tiempos]) => vivo && setDatos({ voces, tiempos }));
    return () => {
      vivo = false;
    };
  }, [pista.examenClave]);

  // Los turnos con su MP3, igual que los calcula el reproductor
  const turnosDe = React.useCallback(
    (i) => {
      const segmento = pista.segmentos[i];
      if (!segmento || !datos) return [];
      const { claves, repartos } = datos.voces;
      const reparto = repartos?.[pista.examenClave];
      return (segmento.turnosDe ? segmento.turnosDe(reparto, claves) : turnosDeAudio(segmento.texto, reparto)).map((t) => ({ ...t, clave: claves.has(t.clave) ? t.clave : null }));
    },
    [pista, datos],
  );
  const actual = React.useMemo(() => (suena >= 0 ? turnosDe(suena)[turno] : null) || null, [turnosDe, suena, turno]);
  const clave = actual?.clave || null;
  const marcas = clave ? datos.tiempos[clave] : null;
  const medidos = React.useMemo(() => (marcas && marcas.length === actual.texto.split(" ").length + 1 ? acumular(marcas) : null), [marcas, actual]);

  React.useEffect(() => {
    const audio = elementoAudioExamen();
    if (!clave || !audio) return;
    let cuadro = 0;
    let aprox = null;
    const mirar = () => {
      if (!audio.src.includes(clave) || !audio.duration) return;
      const inicios = medidos || (aprox ||= tiemposAproximados(actual.texto.split(" "), audio.duration));
      const palabra = palabraEn(inicios, audio.currentTime + ADELANTO * audio.playbackRate);
      setReloj((r) => (r.clave === clave && r.palabra === palabra ? r : { clave, palabra }));
    };
    const bucle = () => {
      mirar();
      cuadro = requestAnimationFrame(bucle);
    };
    if (pausado) mirar();
    else bucle();
    audio.addEventListener("seeked", mirar); // retroceder en pausa
    return () => {
      cancelAnimationFrame(cuadro);
      audio.removeEventListener("seeked", mirar);
    };
  }, [clave, medidos, actual, pausado]);

  const tocar = (i, frase) => {
    const t = turnosDe(i)[frase.turno];
    let desde = 0;
    if (frase.desde && t?.clave) {
      const palabras = t.texto.split(" ");
      const m = datos.tiempos[t.clave];
      const audio = elementoAudioExamen();
      const inicios = m?.length === palabras.length + 1 ? acumular(m) : tiemposAproximados(palabras, (audio?.src.includes(t.clave) && audio.duration) || t.texto.length / 15);
      desde = Math.max(0, inicios[frase.desde] - 0.08); // una pizca de margen para no comerse el primer sonido
    }
    rep.tocar(pista, i, { turno: frase.turno, continuar: true, desde });
  };
  const palabra = clave ? (reloj.clave === clave ? reloj.palabra : -1) : actual ? palabraDeCaracter(actual.texto, caracter) : -1;
  return { indice: suena, turno, palabra, conPalabra: Boolean(clave) || palabra >= 0, tocar };
}
