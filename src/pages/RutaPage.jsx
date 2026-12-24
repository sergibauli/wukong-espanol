import * as React from "react";
import { createPortal } from "react-dom";
import { Link, useSearchParams } from "react-router";
import { BookOpenIcon, LockIcon } from "lucide-react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { Emoji3D } from "../components/ui/Emoji3D.jsx";
import { LessonPlayer } from "../components/lesson/LessonPlayer.jsx";
import { useGame, setDailyGoal } from "../lib/gamification.js";
import { buildLesson, lessonId, LESSON_META, LESSONS_PER_MODULE } from "../lib/lessons.js";
import { progresoUnidad, moduloDeClase, plusDeClase } from "../lib/clases.js";
import { getModuleProgress } from "../lib/progress.js";
import { loadModule, loadModulePlus } from "../lib/examGenerator.js";
import CATALOG from "../data/modulos/catalog.json";
import STOPS from "../data/china-stops.json";
import { Moneda } from "../../packages/imperial/src/index.js";
import { MundoRuta, TintaRuta, momentoRuta } from "../components/ruta/MundoRuta.jsx";

import { MonoViajero } from "../components/ruta/MonoViajero.jsx";
import { Celebracion } from "../components/ruta/Celebracion.jsx";
import { TransicionNivel } from "../components/ruta/TransicionNivel.jsx";
import { fechaSello } from "../components/ruta/SelloPasaporte.jsx";
import { Pictograma, PaisajeBanda, paisajeDe } from "../components/ruta/paisajes.jsx";
import { ANCHO_CARRIL, FILA, ajustarFila, ARRIBA, AIRE_EXAMEN, entradaDe, puntosCamino, puntosAnchos, entradaAncha, ladoDe, filaAncha, trazado, formaDe } from "../components/ruta/geometria.js";
import { Medallon, MarcaHecha, GlifoClase } from "../components/ruta/Medallon.jsx";
import { Recorrido, RecorridoDefs } from "../components/ruta/Recorrido.jsx";
import { FichaClase } from "../components/ruta/FichaClase.jsx";
import { TramoPintado } from "../components/ruta/TramoPintado.jsx";
import { camaraBase, crearDirector, transformCartel, transformSuelo } from "../components/ruta/camara3d.js";
import { BarraApp, MuelleApp, HojaDia, IndiceParadas, VolverAClase, CartelClase } from "../components/ruta/AppRuta.jsx";
import "../styles/v13-ruta-mundos.css";
import "../styles/v14-ruta.css";
import "../styles/v22-ruta.css";
import "../styles/movil-ruta.css";
import "../styles/v23-ruta-recorridos.css";
import "../styles/v25-ruta.css";
import "../styles/v26-ruta.css";
import "../styles/v27-ruta-3d.css";
// Hoja de esta sección: fuera del paquete inicial (auditoría 2026-11)
import "../styles/v12-clases.css";
import { BarraRuta } from "../components/ruta/BarraRuta.jsx";
import { PanelViaje } from "../components/ruta/PanelViaje.jsx";
import { useAmplio } from "../components/camino/util.jsx";
import "../styles/v30-camino.css";
import { Sendero, PrimerPlano } from "../components/ruta/Sendero.jsx";
import { NodoActual3D } from "../components/ruta/NodoActual3D.jsx";
import { ArbolClase } from "../components/ruta/ArbolClase.jsx";
import { Pabellon } from "../components/ruta/Pabellon.jsx";
import "../styles/v34-ruta-sendero.css";
import "../styles/v34-ruta-nodo.css";
import "../styles/v34-ruta-vida.css";
import "../styles/v34-ruta-app.css";
import "../styles/v34-ruta-tinta.css";
import "../styles/v34-ruta-escena.css";

const BASE_URL = import.meta.env.BASE_URL || "./";
const STOP = Object.fromEntries(STOPS.map((parada) => [parada.n, parada]));
const REGION = { A1: ["Pekín y el norte", "北京与华北"], A2: ["La Ruta de la Seda", "丝绸之路"], B1: ["El este de China", "华东"], B2: ["El sur y el oeste", "西南与华南"] };

const LEVELS = [
  { key: "A1", es: "Principiante", zh: "入门", color: "#b81c2e", dark: "#8f0c21" },
  { key: "A2", es: "Elemental", zh: "初级", color: "#2f8f52", dark: "#1d6339" },
  { key: "B1", es: "Intermedio", zh: "中级", color: "#c8901e", dark: "#8a5a1e" },
  { key: "B2", es: "Avanzado", zh: "中高级", color: "#7a4fc4", dark: "#4f2f8a" },
];
const POSES_MONO = ["saluda", "poder", "feliz", "guino"];
// Tiempos de la celebración (ms desde que empieza): moneda → trazo dorado → viaja el mono → fin
const TIEMPOS_FIESTA = { clase: { moneda: 380, trazo: 1500, viaje: 2900, fin: 5800 }, unidad: { moneda: 380, trazo: 1100, viaje: 3700, fin: 6400 } };
const sinMovimiento = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// v34 · Escenario ancho (ordenador y tableta en horizontal): el camino cruza el mapa y el pabellón manda a un lado
function useConsulta(consulta) {
  const [ancha, setAncha] = React.useState(() => window.matchMedia?.(consulta).matches || false);
  React.useEffect(() => {
    const mq = window.matchMedia?.(consulta);
    const cambia = () => setAncha(mq.matches);
    mq?.addEventListener("change", cambia);
    return () => mq?.removeEventListener("change", cambia);
  }, [consulta]);
  return ancha;
}

// ¿Pantalla de móvil? (para el tamaño del mono y de las monedas)
function useEsMovil() {
  const [movil, setMovil] = React.useState(() => window.matchMedia?.("(max-width: 700px)").matches || false);
  React.useEffect(() => {
    const consulta = window.matchMedia?.("(max-width: 700px)");
    if (!consulta) return undefined;
    const alCambiar = () => setMovil(consulta.matches);
    consulta.addEventListener("change", alCambiar);
    return () => consulta.removeEventListener("change", alCambiar);
  }, []);
  return movil;
}

// Clases completadas que el mapa ya ha «visto» en cada nivel (para celebrar las nuevas al volver al mapa)
const claveVista = (nivel) => `ai-espanol:ruta-vista:${nivel}`;
function leerVista(nivel) {
  try {
    return sessionStorage.getItem(claveVista(nivel));
  } catch {
    return null;
  }
}

// Demostración por URL (?demo=clase | ?demo=unidad): marca clases como hechas SOLO en pantalla, sin tocar el progreso real
function conDemo(progreso, clasesDemo) {
  if (!clasesDemo?.length) return progreso;
  const clases = progreso.clases.map((clase) => (clasesDemo.includes(clase.n) ? { ...clase, completada: true, hechas: LESSONS_PER_MODULE, lecciones: clase.lecciones.map(() => true), fraccion: 1 } : clase));
  const completadas = clases.filter((clase) => clase.completada).length;
  return { ...progreso, clases, completadas, completa: completadas === clases.length, siguiente: clases.find((clase) => !clase.completada) || null };
}

// v20 · El camino de cada unidad (escenario, monedas y viñetas: ~500 nodos animados) solo se construye cuando se acerca
// a la pantalla; mientras tanto se reserva su altura exacta. La unidad actual y sus vecinas se construyen siempre.
function CaminoPerezoso({ forzar, className, dataVin, style, children }) {
  const ref = React.useRef(null);
  const [ver, setVer] = React.useState(Boolean(forzar));
  React.useEffect(() => {
    if (forzar) setVer(true);
  }, [forzar]);
  React.useEffect(() => {
    if (forzar) return undefined;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVer(true);
      return undefined;
    }
    // v34 · Y se suelta al alejarse: el mapa mide 18 pantallas y así el DOM no crece con el scroll
    const ojo = new IntersectionObserver(([entrada]) => React.startTransition(() => setVer(entrada.isIntersecting)), { rootMargin: "1300px 0px" });
    ojo.observe(el);
    return () => ojo.disconnect();
  }, [forzar]);
  return (
    <div ref={ref} className={className} data-vin={dataVin} style={style}>
      {ver ? children : null}
    </div>
  );
}

// v34 · Modo calma: si el equipo no llega a ~30 fps con la Ruta en reposo, se detiene la animación ambiental del paisaje
// (nieblas, rayos, partículas y balanceo del medallón). El scroll, los gestos y la celebración siguen igual.
let equipoLento = false;
function useCalma() {
  const [calma, setCalma] = React.useState(equipoLento);
  React.useEffect(() => {
    if (equipoLento) return undefined;
    let raf = 0;
    let antes = 0;
    let deltas = [];
    const medir = (t) => {
      if (antes && !document.hidden) deltas.push(t - antes);
      antes = t;
      if (deltas.length >= 12) {
        const mediana = deltas.sort((a, b) => a - b)[6];
        if (mediana > 34) {
          equipoLento = true;
          setCalma(true);
        }
        return;
      }
      raf = requestAnimationFrame(medir);
    };
    const reloj = setTimeout(() => (raf = requestAnimationFrame(medir)), 2500);
    return () => {
      clearTimeout(reloj);
      cancelAnimationFrame(raf);
    };
  }, []);
  return calma;
}

export default function RutaPage() {
  const game = useGame();
  const [params, setParams] = useSearchParams();
  const level = params.get("nivel") || firstOpenLevel(game.lessons);
  const lv = LEVELS.find((nivel) => nivel.key === level) || LEVELS[0];
  const mods = CATALOG.filter((unidad) => unidad.nivel === lv.key);
  const esMovil = useEsMovil();
  const calma = useCalma();
  const amplio = useAmplio(); // tableta y ordenador: barra fija sobre el mapa + panel de viaje
  const escena = useConsulta("(min-width: 768px)") && amplio;
  const estrecha = useConsulta("(max-width: 1099px)") && escena; // tableta en vertical
  const medio = useConsulta("(min-width: 1100px) and (max-width: 1299px)") && escena;
  const bajo = useConsulta("(min-width: 768px) and (max-height: 959px)"); // portátil: paradas más juntas, unidad entera a la vista
  ajustarFila(esMovil || bajo ? 120 : estrecha ? 192 : 150, esMovil ? 58 : estrecha && !bajo ? 48 : 46, estrecha ? 152 : medio ? 258 : 284, medio);
  const [abierta, setAbierta] = React.useState(null); // parada con el popover abierto («unidad-clase»)
  const [negada, setNegada] = React.useState(null); // parada bloqueada que acaba de tocarse (vaivén)
  const [lesson, setLesson] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [demo, setDemo] = React.useState(null); // { numero, clases: [n…] }
  const [fiesta, setFiesta] = React.useState(null); // celebración en curso
  const [transicion, setTransicion] = React.useState(null); // { destino, clave } telón entre niveles
  const [listo, setListo] = React.useState(false);
  const [hoja, setHoja] = React.useState(null); // «dia» | «indice»
  const cerrarHoja = React.useCallback(() => setHoja(null), []);
  const currentRef = React.useRef(null);
  const enFiestaRef = React.useRef(false); // durante la celebración solo ella mueve la pantalla
  const encuadrarRef = React.useRef(null); // coloca la clase actual en pantalla
  const fiestaRef = React.useRef(null);
  const mainRef = React.useRef(null);
  const director = React.useRef(null);
  const [inclinar, setInclinar] = React.useState(false); // inclinación del móvil (opcional)
  const [onboarded, setOnboarded] = React.useState(() => {
    try {
      const created = window.Clerk?.user?.createdAt ? new Date(window.Clerk.user.createdAt).getTime() : 0;
      const isNewAccount = created && Date.now() - created < 30 * 60 * 1000;
      return !isNewAccount || localStorage.getItem("ai-espanol:onboarded") === "1" || Object.keys(game.lessons).length > 0;
    } catch {
      return true;
    }
  });

  // Progreso por clases de una unidad (con la demo aplicada solo en pantalla)
  const progresoDe = (numero) => conDemo(progresoUnidad(numero, game.lessons), demo?.numero === numero ? demo.clases : null);
  const progresos = Object.fromEntries(mods.map((unidad) => [unidad.numero, progresoDe(unidad.numero)]));
  // Estado de cada parada (clase): hecha, disponible o bloqueada
  const claseHecha = (numero, n) => Boolean(progresos[numero]?.clases.find((clase) => clase.n === n)?.completada);
  const unlocked = (idx, n) => {
    const { numero } = mods[idx];
    const estado = progresos[numero].clases.find((clase) => clase.n === n);
    if (estado?.completada || estado?.hechas) return true;
    if (n > 1) return claseHecha(numero, n - 1);
    if (idx === 0) return true;
    const anterior = progresos[mods[idx - 1].numero];
    return anterior.completa || claseHecha(mods[idx - 1].numero, anterior.total);
  };
  let current = null;
  mods.forEach((unidad, idx) => {
    for (const clase of progresos[unidad.numero].clases) if (!current && unlocked(idx, clase.n) && !clase.completada) current = `${unidad.numero}-${clase.n}`;
  });

  // ---------- Celebración: detectar clases que acaban de pasar a «completada» ----------
  const firma = mods.flatMap((unidad) => progresos[unidad.numero].clases.filter((clase) => clase.completada).map((clase) => `${unidad.numero}-${clase.n}`)).join(",");
  const [vista, setVista] = React.useState(() => ({ nivel: lv.key, firma: leerVista(lv.key) ?? firma }));
  if (vista.nivel !== lv.key) {
    setVista({ nivel: lv.key, firma: leerVista(lv.key) ?? firma });
  } else if (listo && !lesson && !fiesta && vista.firma !== firma) {
    const antes = new Set(vista.firma.split(","));
    const nuevas = firma.split(",").filter((clave) => clave && !antes.has(clave));
    setVista({ nivel: lv.key, firma });
    if (nuevas.length) {
      const [numero, n] = nuevas[nuevas.length - 1].split("-").map(Number);
      const progreso = progresos[numero];
      setFiesta({ id: Date.now(), numero, n, i: progreso.clases.findIndex((clase) => clase.n === n), unidad: progreso.completa, fase: "sello", monedaHecha: false, monoSalio: false, saltada: false });
    }
  }
  React.useEffect(() => {
    if (demo) return;
    try {
      sessionStorage.setItem(claveVista(vista.nivel), vista.firma);
    } catch {}
  }, [vista, demo]);
  // v25 · Un solo Rey Mono en pantalla: en la Ruta manda el viajero (el asistente flotante se oculta)
  React.useEffect(() => {
    document.body.classList.add("en-ruta");
    return () => document.body.classList.remove("en-ruta");
  }, []);
  React.useEffect(() => {
    const temporizador = setTimeout(() => setListo(true), 900);
    return () => clearTimeout(temporizador);
  }, []);

  // Guion de la celebración
  const idFiesta = fiesta?.id;
  const fiestaSaltada = fiesta?.saltada;
  const fiestaDeUnidad = fiesta?.unidad;
  React.useEffect(() => {
    if (!idFiesta) return undefined;
    const cambiar = (cambios) => setFiesta((actual) => (actual?.id === idFiesta ? { ...actual, ...cambios } : actual));
    const acabar = () => {
      setFiesta((actual) => (actual?.id === idFiesta ? null : actual));
      // Ya sin celebración, la clase nueva queda encuadrada como al entrar
      setTimeout(() => director.current?.medirEnReposo(() => encuadrarRef.current?.()), 120);
    };
    if (fiestaSaltada) {
      const fin = setTimeout(acabar, 2600);
      return () => clearTimeout(fin);
    }
    if (sinMovimiento()) {
      cambiar({ monedaHecha: true });
      const relojes = [setTimeout(() => cambiar({ fase: "viaje" }), 1900), setTimeout(acabar, 2400)];
      return () => relojes.forEach(clearTimeout);
    }
    const t = TIEMPOS_FIESTA[fiestaDeUnidad ? "unidad" : "clase"];
    fiestaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    const relojes = [
      setTimeout(() => cambiar({ monedaHecha: true }), t.moneda),
      setTimeout(() => cambiar({ fase: "trazo" }), t.trazo),
      setTimeout(() => cambiar({ fase: "viaje" }), t.viaje),
      setTimeout(() => cambiar({ posado: true }), t.viaje + 1500), // el sello ya se ha ido a su sitio
      setTimeout(acabar, t.fin),
    ];
    // Se salta tocando o con una tecla (sin bloquear lo que se toque)
    const saltar = () => cambiar({ monedaHecha: true, fase: "viaje", saltada: true });
    const escucha = setTimeout(() => {
      document.addEventListener("pointerdown", saltar, { once: true });
      document.addEventListener("keydown", saltar, { once: true });
    }, 450);
    return () => {
      relojes.forEach(clearTimeout);
      clearTimeout(escucha);
      document.removeEventListener("pointerdown", saltar);
      document.removeEventListener("keydown", saltar);
    };
  }, [idFiesta, fiestaSaltada, fiestaDeUnidad]);

  // Demo por URL: completa (solo en pantalla) la clase actual o lo que queda de su unidad
  const pedidoDemo = params.get("demo");
  React.useEffect(() => {
    if (!listo || demo || !current || !["clase", "unidad"].includes(pedidoDemo)) return;
    const [numero, n] = current.split("-").map(Number);
    const pendientes = progresos[numero].clases.filter((clase) => !clase.completada).map((clase) => clase.n);
    setDemo({ numero, clases: pedidoDemo === "unidad" ? pendientes : [n] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, pedidoDemo]);

  React.useEffect(() => {
    // v25 · Encuadre: el botón Empezar, la clase actual y el examen de la unidad a la vista sin hacer scroll
    const encuadrar = (suave = true) => {
      const nodo = currentRef.current;
      if (!nodo || enFiestaRef.current) return;
      // La unidad entera (placa incluida) justo debajo de lo que hay fijo arriba. Si no cabe, la placa se queda pegada
      // y se centra la clase actual entre ella y el muelle.
      const unidad = nodo.closest(".ruta-unit");
      const placa = unidad.querySelector(".ru-estandarte");
      // En el teléfono lo fijo es la barra de niveles; en pantallas anchas, la placa de la unidad se pega debajo
      const techo = techoRuta(placa) - (escena ? 20 : 0);
      const muelle = document.querySelector(".cam-muelle, .rt34-muelle");
      const suelo = window.innerHeight - (muelle?.offsetHeight ? window.innerHeight - muelle.getBoundingClientRect().top + 8 : 16);
      const rN = nodo.getBoundingClientRect();
      const aUnidad = unidad.getBoundingClientRect().top - techo;
      const cabe = rN.bottom - aUnidad + 70 <= suelo;
      // Si el examen queda cortado por abajo, se gasta el aire que hay entre la placa y la primera parada
      const primera = Math.min(...[...unidad.querySelectorAll(".rp-parada .rp-moneda, .rt34-cartel")].map((el) => el.getBoundingClientRect().top)) - aUnidad;
      const final = (unidad.querySelector(".rp-cofre-premio, .rp-cofre-cartel")?.getBoundingClientRect().bottom ?? 0) - aUnidad;
      const falta = final + 48 - suelo;
      // En el teléfono la placa se va con el mapa: o se ve entera o no se ve, nunca a medio cortar
      const aire = Math.max(0, amplio ? Math.min(falta, primera - techo - (escena ? 0 : placa.offsetHeight) - 26) : falta > 0 ? Math.min(Math.max(falta, placa.offsetHeight + 26), primera - techo - 12) : 0);
      const destinoY = cabe ? aUnidad + aire : (rN.top + rN.bottom) / 2 - (techo + (amplio && !escena ? placa.offsetHeight : 0) + suelo) / 2;
      if (suave || Math.abs(destinoY) > 12) window.scrollBy({ top: destinoY, behavior: suave && !sinMovimiento() ? "smooth" : "instant" });
    };
    encuadrarRef.current = encuadrar;
    // v27 · Se mide con los tableros en su postura de reposo y luego la cámara vuela: acercamiento a la clase actual
    // al cargar, vuelo desde lo alto al cambiar de nivel
    const temporizador = setTimeout(() => {
      const dir = director.current;
      if (dir) dir.medirEnReposo(() => encuadrar());
      else encuadrar();
      dir?.volar(nivelPrevio.current && nivelPrevio.current !== level ? "vuelo" : "acercar", currentRef.current);
      nivelPrevio.current = level;
    }, 400);
    // v30 · Al desplazarse, los tramos lejanos pasan de su alto reservado al real: un retoque final, salvo que el
    // alumno ya haya empezado a moverse por su cuenta
    let suyo = false;
    const tomar = () => (suyo = true);
    const gestos = ["wheel", "touchstart", "pointerdown", "keydown"];
    gestos.forEach((g) => window.addEventListener(g, tomar, { passive: true, once: true }));
    const retoques = [1700, 2400, 3400].map((ms) =>
      setTimeout(() => {
        if (!suyo && !document.querySelector(".cam-modal, .m3-hoja, .lp-root, .rp-ficha")) director.current?.medirEnReposo(() => encuadrar(false));
      }, ms),
    );
    return () => {
      clearTimeout(temporizador);
      retoques.forEach(clearTimeout);
      gestos.forEach((g) => window.removeEventListener(g, tomar));
    };
  }, [level, escena, bajo, estrecha, medio]);
  const nivelPrevio = React.useRef(null);

  // v27 · Director de la cámara 3D (una rAF para toda la página; duerme cuando no hay nada que mover)
  React.useEffect(() => {
    const dir = crearDirector(mainRef.current);
    director.current = dir;
    dir.sincronizar();
    return () => {
      dir.destruir();
      director.current = null;
    };
  }, []);
  React.useEffect(() => {
    director.current?.sincronizar();
  });
  const alternarInclinacion = async () => {
    const dir = director.current;
    if (!dir) return;
    if (inclinar) {
      dir.desactivarInclinacion();
      setInclinar(false);
    } else setInclinar(await dir.activarInclinacion());
  };

  // Popover: se cierra al tocar fuera o con Escape (y devuelve el foco a la moneda)
  React.useEffect(() => {
    if (!abierta) return undefined;
    const alTocar = (evento) => {
      if (!evento.target.closest?.(".ruta-node-wrap.abierto, .rp-ficha")) setAbierta(null);
    };
    const alTeclear = (evento) => {
      if (evento.key !== "Escape") return;
      document.querySelector(".ruta-node-wrap.abierto .path-node")?.focus();
      setAbierta(null);
    };
    document.addEventListener("pointerdown", alTocar);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("pointerdown", alTocar);
      document.removeEventListener("keydown", alTeclear);
    };
  }, [abierta]);
  React.useEffect(() => {
    if (!negada) return undefined;
    const temporizador = setTimeout(() => setNegada(null), 620);
    return () => clearTimeout(temporizador);
  }, [negada]);

  // Lección `index` de la clase `clase`: solo con el contenido de esa clase
  // Lo que se acaba de aprender: las primeras palabras de la clase, para el rollo de la celebración
  const [palabras, setPalabras] = React.useState([]);
  enFiestaRef.current = Boolean(fiesta);
  const claveFiesta = fiesta && !fiesta.unidad ? `${fiesta.numero}-${fiesta.n}` : null;
  React.useEffect(() => {
    if (!claveFiesta) return undefined;
    let vivo = true;
    const [numero, n] = claveFiesta.split("-").map(Number);
    loadModule(numero)
      .then((unidad) => vivo && setPalabras((moduloDeClase(unidad, n).vocabulario || []).slice(0, 3)))
      .catch(() => {});
    return () => {
      vivo = false;
      setPalabras([]);
    };
  }, [claveFiesta]);

  const start = async (numero, clase, index) => {
    setLoading(true);
    const [unidad, plus] = await Promise.all([loadModule(numero), loadModulePlus(numero)]);
    const mod = moduloDeClase(unidad, clase);
    setLesson(buildLesson(mod, plusDeClase(plus, numero, clase), index, Date.now(), Boolean(game.lessons[lessonId(numero, index, clase)])));
    setLoading(false);
    setAbierta(null);
  };

  // Cambio de nivel con telón: el nivel cambia cuando el telón cubre el mapa
  const irANivel = (clave) =>
    setParams((previos) => {
      const nuevos = new URLSearchParams(previos);
      nuevos.set("nivel", clave);
      nuevos.delete("demo");
      return nuevos;
    });
  const cambiarNivel = (clave) => {
    if (clave === (transicion?.destino || lv.key)) return;
    setAbierta(null);
    setFiesta(null);
    setDemo(null);
    setTransicion((previa) => ({ destino: clave, clave: (previa?.clave || 0) + 1 }));
  };

  const modActual = mods.find((unidad) => current?.startsWith(`${unidad.numero}-`)) || mods[0];
  const resumenNivel = (nivel) => {
    const unidades = CATALOG.filter((unidad) => unidad.nivel === nivel.key).map((unidad) => (nivel.key === lv.key ? progresos[unidad.numero] : progresoUnidad(unidad.numero, game.lessons)));
    const porEnsenar = nivel.key === lv.key && fiesta && fiesta.fase !== "viaje" ? 1 : 0;
    return { hechas: Math.max(0, unidades.reduce((suma, progreso) => suma + progreso.completadas, 0) - porEnsenar), total: unidades.reduce((suma, progreso) => suma + progreso.total, 0) };
  };
  // Salto a una unidad (índice y «Mi clase»): los tramos lejanos tienen el alto reservado, así que se corrige al llegar
  const irAUnidad = (numero) => {
    setHoja(null);
    const ir = (behavior) => {
      const unidad = document.getElementById(`ruta-u${numero}`);
      if (!unidad) return;
      const techo = techoRuta(unidad.querySelector(".ru-estandarte"));
      window.scrollTo({ top: Math.max(0, window.scrollY + unidad.getBoundingClientRect().top - techo), behavior });
    };
    const cerca = Math.abs(document.getElementById(`ruta-u${numero}`)?.getBoundingClientRect().top ?? 0) < window.innerHeight * 2.5;
    ir(cerca && !sinMovimiento() ? "smooth" : "instant");
    if (!cerca) [120, 420].forEach((ms) => setTimeout(() => ir("instant"), ms));
  };
  const nivelMarcado = transicion?.destino || lv.key;
  const tamanoMono = esMovil ? 78 : 150;
  // El nivel (map-XX) y el momento del día van en .ruta-main: el CSS los lee de ahí en vez de con :has()
  const momento = momentoRuta();
  const progresoModulos = getModuleProgress();
  // Mientras se celebra, el mapa y el muelle siguen en la clase recién hecha: no se anuncia la siguiente antes de tiempo
  const retenido = fiesta && !fiesta.saltada && !fiesta.posado;
  const celebra = retenido ? { numero: fiesta.numero, n: fiesta.n, unidad: fiesta.unidad } : null;
  const unidadColor = fiesta?.unidad ? fiesta.numero : current ? modActual.numero : mods[mods.length - 1].numero;
  const claseActual = (() => {
    if (!current) return null;
    const [numero, n] = current.split("-").map(Number);
    const unidad = mods.find((m) => m.numero === numero);
    const clase = progresos[numero]?.clases.find((c) => c.n === n);
    return unidad && clase ? { numero, clase, titulo: unidad.titulo.split(" - ")[0], total: LESSONS_PER_MODULE, totalClases: progresos[numero].total } : null;
  })();
  const sellosDelNivel = () => {
    const iSiguiente = mods.findIndex((unidad) => !progresos[unidad.numero]?.completa);
    return mods.map((unidad, k) => {
      const recienGanado = fiesta?.unidad && fiesta.numero === unidad.numero;
      const conseguido = Boolean(progresos[unidad.numero]?.completa && !(recienGanado && fiesta.fase === "sello"));
      return {
        numero: unidad.numero,
        parada: STOP[unidad.numero],
        conseguido,
        fecha: fechaSello(fechaUnidad(game.lessons, unidad.numero) || (conseguido ? Date.now() : 0)),
        recien: Boolean(recienGanado && conseguido),
        siguiente: k === iSiguiente,
      };
    });
  };
  const anclaFicha = React.useCallback(() => document.querySelector(".ruta-node-wrap.abierto .rp-moneda"), []);

  return (
    <LightShell>
      <div className={`ruta-layout rt14 rt16 rt22 ${amplio ? "cam-ruta" : ""}`}>
        <main ref={mainRef} className={`ruta-main map-${lv.key} mr-on r3-on ${calma ? "rt34-calma" : ""} ${retenido ? "rt34-llegando" : ""}`} data-momento={momento}>
          <MundoRuta key={lv.key} nivel={lv.key} momento={momento} fiesta={Boolean(fiesta) && !fiesta.saltada} />
          <TintaRuta key={`tinta-${lv.key}`} nivel={lv.key} unidad={`ruta-u${unidadColor}`} siguiente={fiesta?.unidad ? `ruta-u${mods[mods.findIndex((m) => m.numero === fiesta.numero) + 1]?.numero}` : ""} clave={`${unidadColor}|${loading}|${escena}`} />
          <RecorridoDefs />
          <TransicionNivel destino={transicion?.destino} clave={transicion?.clave} onCubre={irANivel} onFin={() => setTransicion(null)} />
          {amplio ? (
            <BarraRuta region={REGION[lv.key]} marcado={nivelMarcado} onCambiar={cambiarNivel} onIndice={() => setHoja("indice")} niveles={LEVELS.map((nivel) => ({ key: nivel.key, region: REGION[nivel.key][0], ...resumenNivel(nivel) }))} />
          ) : (
            <BarraApp region={REGION[lv.key]} marcado={nivelMarcado} onCambiar={cambiarNivel} onIndice={() => setHoja("indice")} niveles={LEVELS.map((nivel) => ({ key: nivel.key, ...resumenNivel(nivel) }))} />
          )}

          {mods.map((unidad, idx) => {
            const numero = unidad.numero;
            const idxActual = Math.max(0, mods.findIndex((m) => current && current.startsWith(`${m.numero}-`)));
            const parada = STOP[numero];
            const prog = progresos[numero];
            const paradas = prog.total;
            const forma = escena ? { ...formaDe(lv.key, idx), entrada: entradaAncha(idx) } : formaDe(lv.key, idx);
            const pts = escena ? puntosAnchos(idx, paradas) : puntosCamino(idx, paradas, forma);
            const alcanzada = unlocked(idx, 1);
            const alto = ARRIBA + paradas * (escena ? filaAncha(paradas) : FILA) + AIRE_EXAMEN + 78;
            const vista = alcanzada ? "color" : "tinta";
            const cam = camaraBase(alto, esMovil); // postura de reposo del tablero 3D (el director la anima)
            const cartel = (x, y, alza = 0, extra = null) => ({ "data-gx": x, "data-gy": y, "data-alza": alza, style: { ...extra, transform: transformCartel(cam, x, y, "centro", alza) } });
            const enFiesta = fiesta?.numero === numero;
            // Durante el sello de la celebración el mapa enseña todavía el estado anterior
            const retenida = enFiesta && fiesta.fase !== "viaje";
            const iActual = prog.clases.findIndex((clase) => current === `${numero}-${clase.n}`);
            const oroHasta = Math.min(retenida ? fiesta.i : prog.completadas, paradas);
            const unidadGanada = prog.completa && !retenida;
            // v26 · Examen: bloqueado (faltan clases) · abierto (todas hechas) · aprobado (examen de la unidad superado)
            const examenAprobado = Boolean(progresoModulos[`modulo-${numero}`]?.completed) && !retenida;
            const estadoExamen = examenAprobado ? "aprobado" : prog.completadas >= paradas && !retenida ? "abierto" : "bloqueado";
            // Dónde está el Rey Mono en esta unidad (−1 = no está aquí)
            let iMono = iActual;
            let monoSeVa = false;
            if (fiesta && !enFiesta && !fiesta.monoSalio) iMono = -1; // aún no ha salido de la unidad anterior
            if (enFiesta) {
              if (retenida) iMono = fiesta.i;
              else if (iActual < 0 && !fiesta.monoSalio) {
                iMono = paradas; // viaja hasta el cofre y sale
                monoSeVa = true;
              }
            }
            // Viñeta del paisaje en móvil: solo una por tramo, en el lado contrario a la parada más desviada
            const masDesviada = pts.reduce((mejor, punto) => (Math.abs(punto[0] - ANCHO_CARRIL / 2) > Math.abs(mejor[0] - ANCHO_CARRIL / 2) ? punto : mejor), pts[0]);
            const ladoVineta = masDesviada[0] > ANCHO_CARRIL / 2 ? "izq" : "der";
            const titulo = unidad.titulo.split(" - ")[0];
            const paisaje = paisajeDe(parada);
            // Clase que se desbloquea al terminar la celebración (candado que salta en pedazos)
            const iDesbloquea = fiesta && fiesta.fase === "viaje" && !fiesta.saltada ? (enFiesta ? fiesta.i + 1 : fiesta.unidad && mods[idx - 1]?.numero === fiesta.numero ? 0 : -1) : -1;
            return (
              <section key={numero} id={`ruta-u${numero}`} className={`ruta-unit pz-${paisaje.tipo} ${unidadGanada ? "ganada" : ""} ${alcanzada && !(fiesta?.unidad && !enFiesta && fiesta.fase === "sello" && mods[idx - 1]?.numero === fiesta.numero) ? "" : "lejana"} ${escena ? (ladoDe(idx) > 0 ? "pb-der" : "pb-izq") : ""} ${abierta?.startsWith(`${numero}-`) ? "ru-con-pop" : ""}`} style={{ "--pc": paisaje.c, "--pd": paisaje.d, "--ps": paisaje.suelo, "--pt": paisaje.tinta, ...(amplio ? { containIntrinsicBlockSize: `auto ${alto + 174}px` } : null) }}>
                <header className="ru-estandarte" style={{ "--c": paisaje.c, "--d": paisaje.d }}>
                  <span className="ru-paisaje" aria-hidden="true">
                    <PaisajeBanda tipo={paisaje.tipo} semilla={numero} />
                    <img className="rt34-vista" src={`${BASE_URL}theme/ruta/mundo/mini-${lv.key}-${vista}.webp`} alt="" loading="lazy" decoding="async" style={{ "--corte": `${(numero * 37) % 100}%` }} />
                  </span>
                  <span className="ru-medallon">
                    <Moneda tamano={esMovil ? 46 : 68} tono="oro" brillo={alcanzada}>
                      <Pictograma tipo={paisaje.tipo} tamano={esMovil ? 26 : 38} className="ru-pictograma" />
                    </Moneda>
                    <b className="ru-num" translate="no">
                      U{numero}
                    </b>
                  </span>
                  <div className="ru-textos">
                    <span className="ru-lugar">
                      <span translate="no">{parada?.lugarZh?.startsWith(parada?.ciudadZh || "\u0000") ? parada?.lugarZh : `${parada?.ciudadZh}·${parada?.lugarZh}`}</span> {parada?.ciudad} · {parada?.lugar}
                    </span>
                    <h2>
                      <small>
                        {lv.key} · Unidad {numero} <span translate="no">第{numero}单元</span>
                      </small>
                      <span className="ru-titulo">{titulo}</span> <i>{unidad.tituloChino.split(" - ")[0]}</i>
                    </h2>
                  </div>
                  <span className="ru-clases" title={`${prog.completadas}/${prog.total} clases · 课`}>
                    <span className="ru-segmentos" aria-hidden="true">
                      {prog.clases.map((clase) => (
                        <i key={clase.n} className={clase.completada && !(retenida && clase.n === fiesta.n) ? "hecha" : ""} />
                      ))}
                      <i className={`examen ${estadoExamen === "aprobado" ? "hecha" : ""}`} />
                    </span>
                    <b>
                      {retenida ? Math.max(0, prog.completadas - 1) : prog.completadas}/{prog.total} clases <span translate="no">课</span>
                    </b>
                  </span>
                  <span className="ru-sello" translate="no" aria-hidden="true">
                    {parada?.ciudadZh?.slice(0, 2)}
                  </span>
                  <Link to={`/modulos/modulo-${numero}`} className="ru-guia" title="Teoría, vocabulario, diálogos y juegos de la unidad · 单元指南" aria-label={`Guía de la unidad ${numero} · 单元指南`}>
                    <BookOpenIcon size={20} />
                    <span>
                      Guía <i>指南</i>
                    </span>
                  </Link>
                </header>
                <CaminoPerezoso forzar={Math.abs(idx - idxActual) <= 1 || enFiesta} className="ruta-camino-wrap ru-terreno" dataVin={ladoVineta} style={{ height: alto, "--vin-y": `${Math.max(20, masDesviada[1] - 70)}px` }}>
                  <span className="ru-marca-agua" aria-hidden="true">
                    <Pictograma tipo={paisaje.tipo} tamano={260} />
                    <b translate="no">{parada?.lugarZh}</b>
                  </span>
                  <div className={`ruta-camino r3-tablero rf-${forma.tipo}`} data-forma={forma.tipo} data-alto={alto} style={{ width: ANCHO_CARRIL, height: alto }}>
                    {/* v27 · Suelo del tablero 3D: todo lo que va pintado en el plano (se inclina en perspectiva) */}
                    <div className="r3-suelo" style={{ transform: transformSuelo(cam) }}>
                    {/* v26 · Camino y terreno PINTADOS con el mismo pintor que el fondo (scripts/tramos-ruta.py) */}
                    <TramoPintado src={`${BASE_URL}theme/ruta/tramos/${lv.key}-v${forma.variante}-p${Math.min(3, Math.max(2, paradas))}-f${FILA}.webp`} pts={pts} forma={forma} alto={alto} carril={ANCHO_CARRIL} corte={alcanzada && iActual >= 0 ? pts[iActual][1] + 104 : 0} />
                    {/* Cuerpo ilustrado del recorrido: muralla, río con puente, tinta, escalinata o nubes (v24) */}
                    <Recorrido forma={forma} pts={pts} hechas={oroHasta} alcanzada={alcanzada} alto={alto} soloBruma />
                    <Sendero nivel={lv.key} idx={idx} pts={pts} forma={forma} alto={alto} hechas={oroHasta} alcanzada={alcanzada} iActual={iActual} trazando={enFiesta && fiesta.fase === "trazo" ? fiesta.i : -1} />
                    {/* Destello que recorre el oro de vez en cuando */}
                    {alcanzada && (iActual >= 0 || idx === mods.indexOf(modActual) - 1) && <span className="rc-brillo-camino" style={{ offsetPath: `path("${trazado(pts, oroHasta, forma)}")` }} aria-hidden="true" />}
                    {/* Sombras de contacto de lo que está de pie (medallones y pabellón): elipses en el suelo, opuestas a la luz */}
                    {pts.map(([x, y], i) => (
                      <span key={`s${i}`} className={`r3-sombra ${i === paradas ? "templo" : ""}`} style={{ left: x, top: y }} aria-hidden="true" />
                    ))}
                    </div>
                    {/* Un árbol por clase, del lado de fuera: florece al completarla */}
                    {prog.clases.map((clase, i) => {
                      const fuera = escena ? -ladoDe(idx) * (i ? 1 : -1) : pts[i][0] > ANCHO_CARRIL / 2 ? 1 : -1;
                      const hecha = clase.completada && !(enFiesta && fiesta.n === clase.n && retenida);
                      return (
                        <span key={`arbol${clase.n}`} className="rt34-arbol-sitio" {...cartel(pts[i][0] + fuera * (escena ? (i ? (estrecha ? 128 : 246) + (i > 1 ? 90 : 0) : estrecha ? 170 : 132) : esMovil ? 72 : 118), pts[i][1] - (escena ? 0 : 18), escena ? 40 : 26)} aria-hidden="true">
                          <ArbolClase nivel={lv.key} florido={hecha} brota={hecha && enFiesta && fiesta.n === clase.n} ancho={escena ? (i === 1 ? 190 : 160) : esMovil ? 96 : 140} espejo={fuera < 0} />
                        </span>
                      );
                    })}
                    {prog.clases.map((clase, i) => {
                      const clave = `${numero}-${clase.n}`;
                      const esLaDeFiesta = enFiesta && fiesta.n === clase.n;
                      const isDone = clase.completada && !(esLaDeFiesta && !fiesta.monedaHecha);
                      const isOpen = unlocked(idx, clase.n);
                      const isCurrent = fiesta && fiesta.fase !== "viaje" ? esLaDeFiesta && !fiesta.monedaHecha : current === clave;
                      const estaAbierta = abierta === clave;
                      const siguiente = clase.lecciones.findIndex((hecha) => !hecha);
                      const estado = isDone ? "done" : isOpen ? "open" : "locked";
                      const tamanoMoneda = Math.round(((isCurrent ? 112 : 86) - (esMovil ? 12 : 0)) * (estado === "locked" ? 0.76 : 1));
                      const abrir = () => {
                        if (!isOpen) setNegada(clave);
                        setAbierta(estaAbierta ? null : clave);
                      };
                      return (
                        <div
                          key={clave}
                          className={`ruta-node-wrap rp-parada ${estado} ${isCurrent ? "actual" : ""} ${estaAbierta ? "abierto" : ""} ${esLaDeFiesta ? "rp-recien" : ""} ${esLaDeFiesta && fiesta.monedaHecha ? "rp-gira" : ""} ${negada === clave ? "rp-niega" : ""} ${iDesbloquea === i ? "rp-desbloquea" : ""}`}
                          {...cartel(pts[i][0], pts[i][1], esMovil ? 8 : 10)}
                          ref={esLaDeFiesta ? fiestaRef : isCurrent ? currentRef : null}
                        >
                          {isCurrent && <CartelClase clase={clase} titulo={titulo} x={pts[i][0]} antes={pts[i - 1]?.[0]} movil={!amplio} onClick={abrir} />}
                          {isCurrent && (
                            <span className="md-haz" aria-hidden="true" />
                          )}
                          {isCurrent && (
                            <span className="md-aura" aria-hidden="true">
                              <i />
                              <i />
                              <i />
                              <i />
                            </span>
                          )}
                          <span className="rp-peana" aria-hidden="true" />
                          <span className="rp-onda" aria-hidden="true" />
                          {iDesbloquea === i && (
                            <span className="rp-cadenas" aria-hidden="true">
                              <i />
                              <i />
                              <b />
                            </span>
                          )}
                          {estado === "locked" && <span className="rp-bruma" aria-hidden="true" />}
                          <button
                            type="button"
                            className={`path-node ${estado} ${isCurrent ? "current" : ""}`}
                            onClick={abrir}
                            onPointerMove={inclinarMoneda}
                            onPointerLeave={soltarMoneda}
                            onPointerDown={girarMoneda}
                            aria-expanded={estaAbierta}
                            aria-label={`Clase ${clase.n} de la unidad ${numero}${isDone ? ", completada" : isOpen ? "" : ", bloqueada"} · 第${clase.n}课`}
                          >
                            {isCurrent && (
                              <span className="rp-energia" aria-hidden="true">
                                <i />
                                <i />
                                <i />
                              </span>
                            )}
                            {isOpen && !isDone && <span className="ruta-clase-anillo" style={{ "--p": Math.round((clase.hechas / LESSONS_PER_MODULE) * 100) }} aria-hidden="true" />}
                            <span className="rp-moneda">
                              {isCurrent && !fiesta ? (
                                <NodoActual3D calma={calma}
                                  n={clase.n}
                                  hechas={clase.hechas}
                                  total={LESSONS_PER_MODULE}
                                  nivel={lv.key}
                                  tamano={tamanoMoneda}
                                  alternativa={
                                    <Medallon tamano={tamanoMoneda} estado="actual">
                                      <GlifoClase n={clase.n} estado="actual" tamano={esMovil ? 44 : 52} />
                                    </Medallon>
                                  }
                                />
                              ) : (
                              <Medallon tamano={tamanoMoneda} estado={isDone ? "hecha" : isCurrent ? "actual" : isOpen ? "abierta" : "cerrada"}>
                                <GlifoClase n={clase.n} estado={isDone ? "hecha" : isCurrent ? "actual" : isOpen ? "abierta" : "cerrada"} tamano={isCurrent ? (esMovil ? 44 : 52) : isOpen || isDone ? (esMovil ? 34 : 40) : esMovil ? 26 : 30} />
                              </Medallon>
                              )}
                              {isDone && <MarcaHecha perfecta={clase.nota === 100} />}
                              {esLaDeFiesta && fiesta.monedaHecha && !fiesta.saltada && (
                                <span className="rp-sello-estampa" aria-hidden="true" translate="no">
                                  成
                                </span>
                              )}
                              {estado === "locked" && (
                                <span className="md-candado" aria-hidden="true">
                                  <LockIcon size={esMovil ? 11 : 13} strokeWidth={3} />
                                </span>
                              )}
                            </span>
                            <span className="ruta-clase-sello">
                              Clase {clase.n} <i translate="no">第{clase.n}课</i>
                            </span>
                          </button>
                          {estaAbierta && (
                            <FichaClase
                              ancla={anclaFicha}
                              abierta={isOpen}
                              nivel={lv.key}
                              color={lv.color}
                              oscuro={lv.dark}
                              numero={numero}
                              clase={clase}
                              titulo={clase.titulo || titulo}
                              lugar={parada?.ciudad || ""}
                              paisaje={paisaje.tipo}
                              siguiente={siguiente}
                              cargando={loading}
                              movil={esMovil}
                              onEmpezar={(k) => start(numero, clase.n, k)}
                              onCerrar={() => setAbierta(null)}
                            />
                          )}
                        </div>
                      );
                    })}
                    <Link
                      to={`/modulos/modulo-${numero}?tab=examen&examen=unidad&clase=${paradas}`}
                      className={`ruta-chest rp-cofre ex-${estadoExamen} ${unidadGanada ? "ganado" : ""}`}
                      {...cartel(pts[paradas][0], pts[paradas][1], 0, { "--orden": idx % 4 })}
                      title="Examen de la unidad · 单元考试"
                      aria-label={`Examen de la unidad ${numero}${estadoExamen === "bloqueado" ? ", bloqueado" : estadoExamen === "aprobado" ? ", aprobado" : ""} · 单元考试`}
                    >
                      {estadoExamen === "abierto" && <span className="rp-rayos" aria-hidden="true" />}
                      <span className="rp-moneda">
                        <Pabellon nivel={lv.key} clases={paradas} hechas={retenida ? fiesta.i : Math.min(prog.completadas, paradas)} estado={estadoExamen} vivo={iActual >= 0 || enFiesta} calma={calma} />
                        {estadoExamen === "bloqueado" && (
                          <span className="rt34-cerrojo" aria-hidden="true">
                            <LockIcon size={22} strokeWidth={2.6} />
                          </span>
                        )}
                      </span>
                      <span className="ruta-clase-sello rp-cofre-cartel">
                        {estadoExamen === "aprobado" ? "Aprobado" : estadoExamen === "abierto" ? "¡A por el examen!" : "Examen"} <span translate="no">{estadoExamen === "aprobado" ? "通过" : estadoExamen === "abierto" ? "去考试" : "考试"}</span>
                      </span>
                      {estadoExamen === "bloqueado" ? (
                        <span className="rp-cofre-premio bloqueado">
                          Completa las clases · {Math.min(prog.completadas, paradas)}/{paradas} <i translate="no">先完成本单元的课</i>
                        </span>
                      ) : estadoExamen === "abierto" ? (
                        <span className="rp-cofre-premio" title="Examen de la unidad · 单元考试">
                          <span className="rp-premio-sello" aria-hidden="true">
                            <Pictograma tipo={paisaje.tipo} tamano={16} />
                          </span>
                          Pon a prueba la unidad <i translate="no">检验本单元</i>
                        </span>
                      ) : null}
                    </Link>
                    {iMono >= 0 && (
                      <MonoViajero
                        desde={iMono > 0 && !monoSeVa ? pts[iMono - 1] : entradaDe(forma)}
                        hasta={pts[iMono]}
                        pose={POSES_MONO[idx % POSES_MONO.length]}
                        tamano={tamanoMono}
                        salida={monoSeVa}
                        retraso={fiesta ? 0 : 700}
                        seguir={Boolean(fiesta)}
                        forma={forma}
                        reposoEn={iMono >= 0 && iMono < paradas && !monoSeVa ? reposoMono(pts[iMono], pts[iMono + 1], tamanoMono, esMovil, escena) : null}
                        onLlegada={monoSeVa ? () => setFiesta((actual) => (actual ? { ...actual, monoSalio: true } : actual)) : undefined}
                      />
                    )}
                  </div>
                  <PrimerPlano nivel={lv.key} idx={idx} alto={alto} movil={esMovil} />
                </CaminoPerezoso>
              </section>
            );
          })}
          {amplio && <VolverAClase objetivo={currentRef} clave={`${lv.key}|${current}`} onVolver={() => irAUnidad(modActual.numero)} />}
        </main>

        {amplio ? (
          <PanelViaje
            lado={escena ? ladoDe(mods.findIndex((m) => m.numero === unidadColor)) : 0}
            celebra={celebra}
            nivel={lv.key}
            region={REGION[lv.key]}
            game={game}
            actual={claseActual}
            cargando={loading}
            onEmpezar={(k) => start(claseActual.numero, claseActual.clase.n, k)}
            retos={dailyQuests(game)}
            sellosGanados={CATALOG.filter((unidad) => progresoDe(unidad.numero).completa).length}
            totalSellos={CATALOG.length}
            sellos={sellosDelNivel()}
          />
        ) : (
          <>
            <MuelleApp celebra={celebra} objetivo={currentRef} clave={`${lv.key}|${current}`} onVolver={() => irAUnidad(modActual.numero)} game={game} actual={claseActual} cargando={loading} onDia={() => setHoja("dia")} onEmpezar={() => start(claseActual.numero, claseActual.clase.n, Math.max(0, claseActual.clase.lecciones.findIndex((hecha) => !hecha)))} />
            <HojaDia abierta={hoja === "dia"} onCerrar={cerrarHoja} inclinar={inclinar} onInclinar={alternarInclinacion} game={game} region={REGION[lv.key]} retos={dailyQuests(game)} sellos={hoja === "dia" ? sellosDelNivel() : []} sellosGanados={CATALOG.filter((unidad) => progresoDe(unidad.numero).completa).length} totalSellos={CATALOG.length} />
          </>
        )}
        <IndiceParadas
          abierta={hoja === "indice"}
          onCerrar={cerrarHoja}
          nivel={lv.key}
          region={REGION[lv.key]}
          onIr={irAUnidad}
          paradas={hoja === "indice" ? mods.map((unidad, k) => ({ numero: unidad.numero, titulo: unidad.titulo.split(" - ")[0], tituloZh: unidad.tituloChino.split(" - ")[0], lugar: STOP[unidad.numero]?.ciudad, paisaje: paisajeDe(STOP[unidad.numero]).tipo, hechas: progresos[unidad.numero].completadas, total: progresos[unidad.numero].total, abierta: unlocked(k, 1), actual: Boolean(current?.startsWith(`${unidad.numero}-`)) })) : []}
        />
      </div>
      {fiesta && !fiesta.saltada && (
        <Celebracion
          key={fiesta.id}
          tipo={fiesta.unidad ? "unidad" : "clase"}
          n={fiesta.n}
          lugar={`${STOP[fiesta.numero]?.ciudad} · ${STOP[fiesta.numero]?.lugar} ${STOP[fiesta.numero]?.ciudadZh}·${STOP[fiesta.numero]?.lugarZh}`}
          saliendo={fiesta.fase === "viaje"}
          numero={fiesta.numero}
          palabras={palabras}
          parada={STOP[fiesta.numero]}
          hechas={progresos[fiesta.numero]?.completadas}
          total={progresos[fiesta.numero]?.total}
          titulo={progresos[fiesta.numero]?.clases[fiesta.i]?.titulo}
          tituloZh={progresos[fiesta.numero]?.clases[fiesta.i]?.tituloChino}
        />
      )}
      {!onboarded && <Onboarding onDone={(nivel) => { setOnboarded(true); setParams({ nivel }); }} />}
      {lesson && <LessonPlayer lesson={lesson} onClose={() => setLesson(null)} />}
    </LightShell>
  );
}

// Alto de lo que queda fijo arriba: la barra de niveles en el teléfono, la placa de la unidad en pantallas anchas
function techoRuta(placa) {
  const barra = document.querySelector(".rt34-barra");
  return barra ? (parseFloat(getComputedStyle(barra).top) || 0) + barra.offsetHeight + 8 : parseFloat(getComputedStyle(placa).top) || 80;
}

// v27 · Rey Mono: siempre junto a la clase actual, en el lado CONTRARIO al que sigue el camino (nunca tapa la
// siguiente parada ni el botón Empezar) y mirando a la moneda
function reposoMono(actual, siguiente, tamano, movil, escena) {
  // En el escenario ancho hay sitio de sobra: el mono espera delante, del lado de fuera del camino
  if (escena) return [actual[0] - Math.sign(siguiente[0] - actual[0] || 1) * tamano * 0.82, actual[1] + tamano * (ARRIBA > 200 ? -0.14 : actual[1] > ARRIBA + 10 ? 0.34 : 0.14)]; // en la tableta, más arriba: debajo está el tejado
  let lado = siguiente[0] < actual[0] - 4 ? 1 : siguiente[0] > actual[0] + 4 ? -1 : actual[0] > ANCHO_CARRIL / 2 ? 1 : -1;
  const x = actual[0] + lado * tamano * 0.74;
  // En el móvil no hay margen fuera del carril: si no cabe, se queda del lado de dentro, a la altura de la moneda
  const holgura = movil ? 8 : 150;
  if (x - tamano * 0.45 < -holgura || x + tamano * 0.45 > ANCHO_CARRIL + holgura) {
    // En el móvil sube un poco: por debajo está ya la siguiente clase
    return movil ? [actual[0] - lado * tamano * 1.04, actual[1] - tamano * 0.3] : [actual[0] - lado * tamano * 0.8, actual[1] + tamano * 0.42];
  }
  return [x, actual[1] + tamano * 0.1];
}

// v27 · Moneda 3D: se inclina hacia el puntero (con el reflejo siguiéndolo) y da una vuelta al pulsarla
function monedaDe(evento) {
  return sinMovimiento() ? null : evento.currentTarget.querySelector(".md3");
}
function inclinarMoneda(evento) {
  const moneda = monedaDe(evento);
  if (!moneda) return;
  const caja = moneda.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (evento.clientX - caja.left) / caja.width));
  const y = Math.max(0, Math.min(1, (evento.clientY - caja.top) / caja.height));
  moneda.style.setProperty("--ry", `${((x - 0.5) * 46).toFixed(1)}deg`);
  moneda.style.setProperty("--rx", `${((0.5 - y) * 40).toFixed(1)}deg`);
  moneda.style.setProperty("--mx", `${(x * 100).toFixed(0)}%`);
  moneda.style.setProperty("--my", `${(y * 100).toFixed(0)}%`);
  moneda.classList.add("md3-mira");
}
function soltarMoneda(evento) {
  const moneda = monedaDe(evento);
  if (!moneda) return;
  moneda.classList.remove("md3-mira");
  for (const v of ["--rx", "--ry", "--mx", "--my"]) moneda.style.removeProperty(v);
}
function girarMoneda(evento) {
  const moneda = monedaDe(evento);
  if (!moneda) return;
  moneda.classList.remove("md3-gira");
  void moneda.offsetWidth; // reinicia la animación
  moneda.classList.add("md3-gira");
  clearTimeout(moneda.__gira);
  moneda.__gira = setTimeout(() => moneda.classList.remove("md3-gira"), 1000);
}

// Fecha (ms) de la última lección hecha de la unidad: la fecha del sello del pasaporte
function fechaUnidad(lessons, numero) {
  let ultima = 0;
  for (const [id, dato] of Object.entries(lessons)) {
    if ((id.startsWith(`m${numero}-l`) || id.startsWith(`m${numero}-c`)) && dato?.at) ultima = Math.max(ultima, new Date(dato.at).getTime() || 0);
  }
  return ultima;
}

function firstOpenLevel(lessons) {
  for (const l of LEVELS) {
    const mods = CATALOG.filter((m) => m.nivel === l.key);
    if (mods.some((m) => !progresoUnidad(m.numero, lessons).completa)) return l.key;
  }
  return "A1";
}

// Bienvenida de la primera vez (motivo, nivel y meta diaria), como en las apps de idiomas
const REASONS = [
  ["🎓", "Aprobar el examen", "通过考试"],
  ["💼", "Trabajo", "工作"],
  ["✈️", "Viajar", "旅行"],
  ["🏫", "Estudiar en España", "去西班牙留学"],
  ["🎵", "Cultura y ocio", "文化娱乐"],
  ["🧠", "Ejercitar la mente", "锻炼大脑"],
];
const START = [
  ["🌱", "Empiezo de cero", "零基础", "A1"],
  ["📖", "Conozco algunas palabras", "会一些单词", "A1"],
  ["💬", "Puedo tener conversaciones básicas", "能进行简单对话", "A2"],
  ["🗣️", "Hablo con soltura sobre muchos temas", "能流利交流", "B1"],
  ["🏆", "Preparo el B2", "准备B2", "B2"],
];
const GOALS = [
  [10, "Casual · 5 min/día", "轻松"],
  [20, "Normal · 10 min/día", "普通"],
  [30, "Serio · 15 min/día", "认真"],
  [50, "Intenso · 20 min/día", "高强度"],
];

function Onboarding({ onDone }) {
  const [step, setStep] = React.useState(0);
  const [pick, setPick] = React.useState(null);
  const [level, setLevel] = React.useState("A1");
  const questions = [
    ["¿Para qué aprendes español?", "你为什么学西班牙语？"],
    ["¿Cuánto español sabes?", "你的西班牙语水平如何？"],
    ["¿Cuál es tu meta diaria?", "你的每日目标是什么？"],
  ];
  const opts = step === 0 ? REASONS : step === 1 ? START : GOALS;
  const next = () => {
    if (step === 1) setLevel(START[pick][3]);
    if (step === 2) {
      setDailyGoal(GOALS[pick][0]);
      try {
        localStorage.setItem("ai-espanol:onboarded", "1");
      } catch {}
      return onDone(level);
    }
    setStep((s) => s + 1);
    setPick(null);
  };
  // En el body: dentro de la página, la barra inferior y el «Continuar» de la Ruta tapaban su botón
  return createPortal(
    <div className="onb">
      <header className="lp-top">
        <div className="lp-bar" style={{ background: "#e5e5e5" }}>
          <i style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
      </header>
      <main className="onb-main">
        <div className="onb-q">
          <img src="./mono-face.webp" alt="" className="mono-big e3d-float" style={{ width: 120, height: 120 }} />
          <div className="lp-char-bubble" style={{ fontSize: 20 }}>
            <span>
              {questions[step][0]}
              <br />
              <small style={{ color: "#777", fontWeight: 600 }}>{questions[step][1]}</small>
            </span>
          </div>
        </div>
        <div className={`onb-opts ${step === 0 ? "grid2" : ""}`}>
          {opts.map((o, i) => (
            <button key={i} className={`lp-option ${pick === i ? "picked" : ""}`} style={{ background: pick === i ? "#ddf4ff" : "#fff", borderColor: pick === i ? "#84d8ff" : "#e5e5e5", color: "#4b4b4b" }} onClick={() => setPick(i)}>
              {typeof o[0] === "number" ? <Emoji3D emoji={["🌱", "🔥", "⚡", "🚀"][i]} size={36} /> : <Emoji3D emoji={o[0]} size={36} />}
              <span>
                {o[1]}
                <br />
                <small style={{ color: "#777", fontWeight: 600 }}>{o[2]}</small>
              </span>
            </button>
          ))}
        </div>
      </main>
      <footer className="lp-foot" style={{ background: "#fff", borderColor: "#e5e5e5" }}>
        <div className="lp-foot-inner">
          <button className="lp-btn" disabled={pick === null} onClick={next} style={pick === null ? { "--c": "#e5e5e5", "--d": "#cecece", color: "#afafaf" } : undefined}>
            Continuar · 继续
          </button>
        </div>
      </footer>
    </div>,
    document.body,
  );
}

// Desafíos diarios calculados a partir de la actividad de hoy
function dailyQuests(game) {
  const today = new Date().toDateString();
  const todayLessons = Object.entries(game.lessons).filter(([, v]) => new Date(v.at).toDateString() === today);
  const stories = todayLessons.filter(([k]) => k.startsWith("story-")).length;
  const perfect = todayLessons.filter(([k, v]) => !k.startsWith("story-") && v.score === 100).length;
  return [
    { emoji: "⚡", es: `Gana ${game.goal} XP · 获得${game.goal}经验`, have: game.dailyXp, need: game.goal },
    { emoji: "🎯", es: "Completa 2 lecciones · 完成2课", have: todayLessons.length - stories, need: 2 },
    { emoji: "💎", es: "Haz 1 lección perfecta · 1次满分", have: perfect, need: 1 },
    { emoji: "📖", es: "Lee 1 historia · 读1个故事", have: stories, need: 1 },
  ];
}
