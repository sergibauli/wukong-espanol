// Cuaderno imprimible de una unidad (o de una de sus clases): portada, y por cada clase
// objetivo, teoría con ejemplos, vocabulario, diálogos, una selección de ejercicios de cada tipo,
// producción oral/escrita; al final lectura y cultura, errores típicos, autoevaluación y solucionario.
import { clasesDe, moduloDeClase, plusDeClase } from "../../lib/clases.js";
import STOPS from "../../data/china-stops.json";

const str = (v) => (v === null || v === undefined ? "" : String(v)).trim();
const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Límites por clase: «unos cuantos de cada», para que el cuaderno sea manejable (≈ 50 min de clase)
const MAX = { completar: 5, seleccionar: 4, verdaderoFalso: 4, emparejar: 8, ordenar: 3, traducir: 3, practicos: 1, abiertas: 2 };

// Barajado determinista (mismo cuaderno cada vez para la misma unidad)
function barajar(lista, semilla) {
  const copia = [...lista];
  let s = semilla || 1;
  for (let i = copia.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function ejerciciosDe(mod, semilla) {
  const e = mod.ejercicios || {};
  const bloques = [];
  const completar = (e.completar || []).slice(0, MAX.completar).map((x) => ({
    enunciado: str(x.pregunta),
    zh: str(x.preguntaChino) !== str(x.pregunta) ? str(x.preguntaChino) : "",
    pista: str(x.pista),
    solucion: str(x.respuestaCorrecta),
  }));
  if (completar.length) bloques.push({ tipo: "completar", titulo: "Completa los huecos", tituloZh: "填空", items: completar });

  const seleccionar = (e.seleccionar || []).slice(0, MAX.seleccionar).map((x) => {
    const opciones = (x.opciones || []).map(str);
    const correcta = opciones.indexOf(str(x.respuestaCorrecta));
    return { enunciado: str(x.pregunta), zh: str(x.preguntaChino) !== str(x.pregunta) ? str(x.preguntaChino) : "", opciones, solucion: correcta >= 0 ? `${LETRAS[correcta]}) ${opciones[correcta]}` : str(x.respuestaCorrecta) };
  });
  if (seleccionar.length) bloques.push({ tipo: "seleccionar", titulo: "Elige la respuesta correcta", tituloZh: "选择正确答案", items: seleccionar });

  const vf = (e.verdaderoFalso || []).slice(0, MAX.verdaderoFalso).map((x) => ({
    enunciado: str(x.pregunta),
    zh: str(x.preguntaChino) !== str(x.pregunta) ? str(x.preguntaChino) : "",
    solucion: x.respuestaCorrecta === true || /^(v|verdadero|true|sí)$/i.test(str(x.respuestaCorrecta)) ? "Verdadero · 对" : "Falso · 错",
  }));
  if (vf.length) bloques.push({ tipo: "vf", titulo: "¿Verdadero o falso?", tituloZh: "判断对错", items: vf });

  const pares = (e.emparejar || []).flatMap((x) => x.pares || []).filter((p) => str(p.izquierda) && str(p.derecha)).slice(0, MAX.emparejar);
  if (pares.length >= 3) {
    const derecha = barajar(pares.map((p, i) => ({ texto: str(p.derecha), i })), semilla);
    bloques.push({
      tipo: "emparejar",
      titulo: "Relaciona cada palabra con su significado",
      tituloZh: "连线配对",
      izquierda: pares.map((p) => str(p.izquierda)),
      derecha: derecha.map((d) => d.texto),
      solucion: pares.map((_, i) => `${i + 1}-${LETRAS[derecha.findIndex((d) => d.i === i)]}`).join("  "),
    });
  }

  const ordenar = (e.ordenar || []).slice(0, MAX.ordenar).map((x, k) => ({
    fichas: barajar((x.palabras || []).map(str).filter(Boolean), semilla + k + 3),
    solucion: str(x.respuestaCorrecta),
  }));
  if (ordenar.length) bloques.push({ tipo: "ordenar", titulo: "Ordena las palabras y escribe la frase", tituloZh: "连词成句", items: ordenar });

  const traducir = (e.traducir || []).slice(0, MAX.traducir).map((x) => ({ enunciado: str(x.fraseChino), solucion: str(x.respuestaEsperada) }));
  if (traducir.length) bloques.push({ tipo: "traducir", titulo: "Traduce al español", tituloZh: "翻译成西班牙语", items: traducir });

  const practicos = (mod.ejerciciosPracticos || []).filter((p) => Array.isArray(p.dialogo) && p.dialogo.length).slice(0, MAX.practicos);
  for (const p of practicos)
    bloques.push({
      tipo: "dialogo",
      titulo: str(p.instruccion) || "Completa el diálogo",
      tituloZh: str(p.instruccionChino) || "完成对话",
      lineas: p.dialogo.map((l) => ({ quien: str(l.personaje), texto: str(l.texto), solucion: str(l.respuesta) })),
    });
  return bloques;
}

function claseDoc(modCompleto, plusCompleto, info, semilla) {
  const mod = moduloDeClase(modCompleto, info.n) || modCompleto;
  const plus = plusDeClase(plusCompleto, modCompleto.numero, info.n) || {};
  return {
    n: info.n,
    titulo: str(info.titulo),
    tituloZh: str(info.tituloChino),
    minutos: info.minutos || 50,
    objetivo: info.objetivo || null,
    teoria: (mod.teoria || []).map((t) => ({
      titulo: str(t.titulo),
      tituloZh: str(t.tituloChino),
      texto: str(t.descripcion),
      textoZh: str(t.descripcionChino),
      ejemplos: (t.ejemplos || []).slice(0, 6).map((x) => ({ es: str(x.espanol), zh: str(x.chino) })),
    })),
    vocabulario: (mod.vocabulario || []).map((v) => ({ es: str(v.espanol), zh: str(v.chino), ejemplo: str(v.ejemplo) })),
    dialogos: (mod.dialogos || []).slice(0, 2).map((d) => ({
      titulo: str(d.titulo),
      tituloZh: str(d.tituloChino),
      lineas: (d.lineas || []).map((l) => ({ quien: str(l.personaje), texto: str(l.texto), zh: str(l.traduccion) })),
    })),
    ejercicios: ejerciciosDe(mod, semilla + info.n * 17),
    abiertas: (mod.preguntasAbiertas || []).slice(0, MAX.abiertas).map((p) => ({ es: str(p.pregunta), zh: str(p.preguntaChino), ayuda: str(p.sugerencia) })),
    frases: (plus.frases || []).map((f) => ({ es: str(f.es), zh: str(f.zh) })),
    errores: (plus.errores || []).map((x) => ({ mal: str(x.incorrecto), bien: str(x.correcto), zh: str(x.explicacionZh) })),
    huecos: (plus.huecos || []).map((h) => ({ frase: str(h.frase), pista: str(h.pistaZh), solucion: str(h.respuesta) })),
  };
}

/**
 * fuente = { modulo, plus, clase: número | "todas", nivel }
 */
export function crearCuaderno({ modulo, plus, clase = "todas", nivel }) {
  if (!modulo) return null;
  const numero = modulo.numero;
  const todas = clasesDe(numero);
  const elegidas = clase === "todas" ? todas : todas.filter((c) => c.n === Number(clase));
  const parada = STOPS.find((s) => s.n === numero) || null;
  const [titulo, subtitulo = ""] = str(modulo.titulo).split(/\s+-\s+/);
  const [tituloZh, subtituloZh = ""] = str(modulo.tituloChino).split(/\s+-\s+/);
  const lectura = plus?.lectura
    ? {
        titulo: str(plus.lectura.titulo),
        tituloZh: str(plus.lectura.tituloZh),
        texto: str(plus.lectura.texto),
        textoZh: str(plus.lectura.textoZh),
        preguntas: (plus.lectura.preguntas || []).map((p) => ({
          enunciado: str(p.pregunta),
          zh: str(p.preguntaZh),
          opciones: (p.opciones || []).map(str),
          solucion: typeof p.correcta === "number" ? `${LETRAS[p.correcta]}) ${str(p.opciones?.[p.correcta])}` : "",
        })),
      }
    : null;
  return {
    numero,
    nivel: nivel || modulo.nivel || "",
    titulo,
    subtitulo,
    tituloZh,
    subtituloZh,
    icono: str(modulo.icono),
    descripcion: str(modulo.descripcionChino || modulo.descripcion),
    parada,
    unaClase: clase !== "todas" && elegidas.length === 1 && todas.length > 1,
    totalClases: todas.length,
    objetivos: (plus?.objetivos || []).map((o) => ({ es: str(o.es), zh: str(o.zh) })),
    clases: elegidas.map((info) => claseDoc(modulo, plus || {}, info, numero * 31)),
    // Lectura, cultura y reto cierran la unidad (solo en el cuaderno completo o en la última clase)
    lectura: clase === "todas" || elegidas.some((c) => c.n === todas.length) ? lectura : null,
    cultura: clase === "todas" || elegidas.some((c) => c.cultura) ? (plus?.cultura ? { titulo: str(plus.cultura.titulo), tituloZh: str(plus.cultura.tituloZh), texto: str(plus.cultura.texto), textoZh: str(plus.cultura.textoZh) } : null) : null,
    reto: clase === "todas" || elegidas.some((c) => c.n === todas.length) ? (plus?.reto ? { es: str(plus.reto.es), zh: str(plus.reto.zh) } : null) : null,
  };
}
