// Motor de los reproductores de la sala de examen: qué pista suena, en qué fase va y cuántas veces se ha oído.
// La reproducción es siempre la de audioExamen.jsx (un solo <audio>, desbloqueado en el toque).
import * as React from "react";
import {
  audioExamenVigente,
  cambiarRitmoAudioExamen,
  empezarAudioExamen,
  esperarAudioExamen,
  pararAudioExamen,
  retrocederAudioExamen,
  terminarAudioExamen,
  tocarAudioExamen,
} from "./audioExamen.jsx";
import { cargarVocesDele, ritmoMp3, urlVozDele } from "./vocesDeleApp.js";
import { anuncioAudio, turnosDeAudio } from "./vocesDele.js";
import { decirNavegador, vozNavegador } from "./vozNavegador.js";

export const ESCUCHAS_EXAMEN = 2; // en el DELE cada audio suena dos veces
const PAUSA_TRAS_ANUNCIO = 3000;
const PAUSA_ENTRE_AUDIOS = 5000;
const PAUSA_ENTRE_TURNOS = 350;

const PARADO = { pista: null, indice: -1, turno: 0, caracter: -1, fase: "parado", progreso: 0, seguido: false };

export function crearReproductor() {
  let estado = { ...PARADO, escuchas: {}, velocidad: 0.9 };
  let orden = 0;
  const oyentes = new Set();
  const poner = (cambios) => {
    estado = { ...estado, ...cambios };
    oyentes.forEach((oyente) => oyente());
  };
  const claveEscucha = (pistaId, indice) => `${pistaId}:${indice}`;
  const veces = (pistaId, indice) => estado.escuchas[claveEscucha(pistaId, indice)] || 0;
  const agotada = (pista, indice) => Boolean(pista.modoExamen) && veces(pista.id, indice) >= ESCUCHAS_EXAMEN;

  function parar() {
    orden += 1;
    vozNavegador()?.cancel();
    pararAudioExamen();
    if (estado.fase !== "parado") poner(PARADO);
  }

  // pista: { id, segmentos, examenClave, modoExamen }. Hay que llamarla dentro del toque del alumno.
  // desde: segundo del MP3 de ese turno por el que se empieza (al tocar una frase del texto).
  async function tocar(pista, indice = 0, { seguido = false, turno = 0, continuar = false, desde = 0 } = {}) {
    if (!continuar && !seguido && agotada(pista, indice)) return;
    vozNavegador()?.cancel();
    const sesion = empezarAudioExamen();
    const mia = ++orden;
    const viva = () => mia === orden && audioExamenVigente(sesion);
    poner({ pista, indice, turno, caracter: -1, fase: "cargando", progreso: 0, seguido });
    const { claves, repartos } = await cargarVocesDele();
    if (!viva()) return;
    const reparto = repartos?.[pista.examenClave];
    const decir = async (locucion, alAvanzar, segundo = 0) => {
      if (!locucion.texto) return viva();
      if (claves.has(locucion.clave)) await tocarAudioExamen(urlVozDele(locucion.clave), { ritmo: ritmoMp3(estado.velocidad), alAvanzar, desde: segundo });
      else await decirNavegador(locucion.texto, estado.velocidad, (caracter) => viva() && poner({ caracter }));
      return viva();
    };
    const ultimo = seguido ? pista.segmentos.length - 1 : indice;
    let empezado = false;
    for (let i = indice; i <= ultimo; i++) {
      const retomando = continuar && i === indice;
      if (!retomando && agotada(pista, i)) continue;
      if (empezado) {
        poner({ fase: "entre" });
        if (!(await esperarAudioExamen(PAUSA_ENTRE_AUDIOS))) return;
      }
      empezado = true;
      const segmento = pista.segmentos[i];
      const clave = claveEscucha(pista.id, i);
      poner({ indice: i, turno: retomando ? turno : 0, progreso: 0, ...(retomando ? {} : { escuchas: { ...estado.escuchas, [clave]: (estado.escuchas[clave] || 0) + 1 } }) });
      // «Audio 2.» y tres segundos para leer: como en el examen. En práctica, al tocar una pregunta suena directamente.
      if (!retomando && (pista.modoExamen || seguido)) {
        poner({ fase: "anuncio" });
        if (!(await decir(anuncioAudio(`Audio ${segmento.numero || i + 1}.`, reparto)))) return;
        poner({ fase: "espera" });
        if (!(await esperarAudioExamen(PAUSA_TRAS_ANUNCIO))) return;
      }
      poner({ fase: "voz" });
      // Los exámenes de práctica reparten su texto frase a frase (segmento.turnosDe)
      const turnos = segmento.turnosDe ? segmento.turnosDe(reparto, claves) : turnosDeAudio(segmento.texto, reparto);
      const pesos = turnos.map((t) => t.texto.length + 12);
      const total = pesos.reduce((suma, peso) => suma + peso, 0) || 1;
      for (let t = retomando ? Math.min(turno, turnos.length - 1) : 0; t < turnos.length; t++) {
        const previo = pesos.slice(0, t).reduce((suma, peso) => suma + peso, 0);
        poner({ turno: t, caracter: -1, progreso: previo / total });
        const segundo = retomando && t === turno ? desde : 0;
        if (!(await decir(turnos[t], (frac) => viva() && poner({ progreso: (previo + frac * pesos[t]) / total }), segundo))) return;
        if (t < turnos.length - 1 && !(await esperarAudioExamen(PAUSA_ENTRE_TURNOS))) return;
      }
      poner({ progreso: 1 });
    }
    if (!viva()) return;
    terminarAudioExamen(sesion);
    poner(PARADO);
  }

  function retroceder(segundos = 5) {
    const { pista, indice, turno, fase, seguido } = estado;
    if (!pista || fase !== "voz") return;
    if (retrocederAudioExamen(segundos)) return;
    tocar(pista, indice, { seguido, turno: Math.max(0, turno - 1), continuar: true });
  }

  return {
    leer: () => estado,
    suscribir: (oyente) => {
      oyentes.add(oyente);
      return () => oyentes.delete(oyente);
    },
    tocar,
    parar,
    retroceder,
    veces,
    agotada,
    velocidad: (valor) => {
      poner({ velocidad: valor });
      cambiarRitmoAudioExamen(ritmoMp3(valor));
    },
    olvidarEscuchas: (prefijo) =>
      poner({ escuchas: Object.fromEntries(Object.entries(estado.escuchas).filter(([clave]) => !clave.startsWith(prefijo))) }),
  };
}

export function useReproductorExamen() {
  const [reproductor] = React.useState(crearReproductor);
  React.useEffect(() => () => reproductor.parar(), [reproductor]);
  return reproductor;
}

// Lee un dato del reproductor (el selector debe devolver un valor simple para no repintar de más)
export function useDatoReproductor(reproductor, selector) {
  return React.useSyncExternalStore(reproductor.suscribir, () => selector(reproductor.leer()));
}
