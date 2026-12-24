import * as React from "react";
import { prefiereQuietud } from "./vida.js";
import { MUNDOS, fuentes, prepararMundo } from "./mundosPuerta.js";
import "../../styles/v34-marco-puerta.css";

// La puerta celestial en relieve: capas recortadas de la pintura (mundo al otro lado, hojas de laca, puerta, suelo,
// Rey Mono y nubes) colocadas a distinta profundidad en CSS 3D. Al llamar a cruzar(), la cámara avanza y atraviesa
// el arco. «mundo» (clave de MUNDOS) cambia lo que hay detrás: las hojas se cierran, se cambia la pintura y se vuelven a abrir.
// Sin JS de terceros ni WebGL: ~220 KB en escritorio y ~140 KB en el móvil, más la pintura de cada nivel que se elige.
//
// Todo se mide en «u»: 1 u = 1 px de la pintura original (1280×720). El eje de la cámara pasa por el centro del arco.
const FOCO = 1400; // distancia de la cámara a la puerta, en u
const MONO = 110; // el Rey Mono va un poco por delante de la puerta
const RUTA = "./theme/puerta/";

// El paisaje que se ve por el arco. En reposo la pintura entera cabe detrás de la puerta (escala VISTA respecto al
// mundo del otro lado) y, al cruzar, crece hasta coincidir con él para que el relevo no se note.
const VISTA = 0.34;
const Z_VISTA = -8;
const SOL = [0, -150]; // el sol en la capa del mundo
const SOL_VISTA = [-6, -92]; // el sol visto por el arco
const FONDO = -2400; // profundidad de la capa del mundo

// Transformación del paisaje para el avance a: del encuadre en reposo al del mundo de detrás
function encuadre(a, c, mx, my) {
  const e = Math.min(1, a / 0.74);
  const t = e * e * (3 - 2 * e);
  const mundo = ((FOCO - FONDO) * (1 - 0.4 * a)) / (FOCO - FONDO - c);
  const marco = (FOCO - Z_VISTA) / Math.max(1, FOCO - Z_VISTA - c); // lo que ya crece la puerta por acercarnos
  const escala = VISTA ** (1 - t) * mundo ** t;
  const x = SOL_VISTA[0] * (1 - t) + mundo * (SOL[0] - 70 * a) * t + mx * 17 * (1 - a);
  const y = SOL_VISTA[1] * (1 - t) + mundo * (SOL[1] - 150 * a) * t + my * 9 * (1 - a);
  return `translate3d(calc(var(--u) * ${(x / marco).toFixed(2)}), calc(var(--u) * ${(y / marco).toFixed(2)}), 0) scale(${(escala / VISTA / marco).toFixed(4)})`;
}

// Bandada de grullas que cruza por delante del sol
function Grullas() {
  return (
    <span className="mk34-grullas">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="-20 -12 40 24" style={{ "--i": i }}>
          <path className="ala" d="M0 0C-5-6-11-8-19-6-13-4-8-1-2 3Z" />
          <path className="ala der" d="M0 0C5-6 11-8 19-6 13-4 8-1 2 3Z" />
          <path d="M-9 5C-5 2-1-1 3-1 6-2 9-4 13-3 10-2 8 0 5 2 1 4-4 5-9 5Z" />
        </svg>
      ))}
    </span>
  );
}

export function precargarAcceso() {
  import("../../pages/SignInPage.jsx").catch(() => {});
}

// Capa a profundidad z que en reposo se ve a escala 1 (casa con las demás)
function Capa({ z = 0, clase, children, ...resto }) {
  return (
    <div className={`mk34-capa ${clase || ""}`} data-z={z} style={{ transform: `translateZ(calc(var(--u) * ${z})) scale(${(FOCO - z) / FOCO})` }} {...resto}>
      {children}
    </div>
  );
}

function Hoja({ lado }) {
  return (
    <span className={`mk34-hoja ${lado}`}>
      <img src={`${RUTA}hoja.webp`} alt="" draggable="false" />
      <i className="mk34-hoja-luz" />
    </span>
  );
}

// La pintura del otro lado, según la pantalla
function Pintura({ mundo, ...img }) {
  const f = fuentes(mundo);
  return (
    <picture>
      <source media={f.media} srcSet={f.vertical} />
      <img src={f.apaisada} alt="" draggable="false" {...img} />
    </picture>
  );
}

// Tamaño y encuadre de la pintura de un nivel dentro del arco
function medidas(mundo) {
  const { pc, movil } = MUNDOS[mundo];
  return { "--w": pc.ancho, "--fx": pc.foco[0], "--fy": pc.foco[1], "--wm": movil.ancho, "--fxm": movil.foco[0], "--fym": movil.foco[1] };
}

// Palabras que salen volando por el arco hacia quien mira: destino (x, y) en u, tamaño y turno de cada una
const VUELOS = [[-205, -150, 1], [225, -205, 0.9], [-215, 45, 0.8], [240, -40, 0.85], [-100, -270, 0.75], [115, -290, 0.85]];
function Palabras({ mundo }) {
  const { palabras } = MUNDOS[mundo];
  return (
    <span className="mk34-palabras" translate="no">
      <i className="mk34-golpe" />
      {palabras.map(([es, zh], i) => (
        <b key={es} style={{ "--x": VUELOS[i][0], "--y": VUELOS[i][1], "--e": VUELOS[i][2], "--i": i }}>
          {es}
          <small lang="zh-Hans">{zh}</small>
        </b>
      ))}
    </span>
  );
}

const CIERRE = 620; // ms que tardan en cerrarse las hojas al cambiar de mundo

// alAvanzar(a): 0 en reposo → 1 con la puerta ya atravesada. ref.cruzar(): promesa que se cumple al acabar el cruce;
// si la escena no ha cargado o el alumno prefiere quietud, se cumple al momento.
export const EscenaPuerta = React.forwardRef(function EscenaPuerta({ mundo = "", alAvanzar }, ref) {
  const refEscena = React.useRef(null);
  const refCamara = React.useRef(null);
  const refLuz = React.useRef(null);
  const refVista = React.useRef(null);
  const motor = React.useRef({ cruce: 0, x: 0, y: 0, dx: 0, dy: 0, cuadro: 0, lista: false });
  const avisar = React.useRef(alAvanzar);
  avisar.current = alAvanzar;
  const [lista, setLista] = React.useState(false);
  const [visto, setVisto] = React.useState(mundo); // el que se ve ahora por el arco
  const [cerrada, setCerrada] = React.useState(false);

  React.useEffect(() => {
    if (mundo === visto) return setCerrada(false);
    if (!motor.current.lista || prefiereQuietud()) return setVisto(mundo);
    let viva = true;
    setCerrada(true);
    const espera = (ms) => new Promise((listo) => setTimeout(listo, ms));
    // Con red lenta la puerta no se queda cerrada: se abre a los 2,5 s y la pintura entra cuando llegue
    Promise.all([espera(CIERRE), Promise.race([prepararMundo(mundo), espera(2500)])]).then(() => viva && setVisto(mundo));
    return () => { viva = false; };
  }, [mundo, visto]);

  // Las hojas no se abren hasta que están pintados la puerta y el mundo de detrás
  React.useEffect(() => {
    let viva = true;
    const imagenes = [...refEscena.current.querySelectorAll("img[data-clave]")];
    Promise.allSettled(imagenes.map((img) => (img.decode ? img.decode() : Promise.resolve()))).then((res) => {
      if (!viva || res[res.length - 1].status !== "fulfilled") return; // sin la puerta no hay escena: queda el cielo
      motor.current.lista = true;
      setLista(true);
    });
    return () => { viva = false; };
  }, []);

  const pintar = React.useCallback(() => {
    const m = motor.current;
    const camara = refCamara.current;
    if (!camara) return;
    m.x += (m.dx - m.x) * 0.08;
    m.y += (m.dy - m.y) * 0.08;
    const a = m.cruce;
    const c = a * FOCO * 1.02;
    camara.style.transform =
      `translate3d(calc(var(--u) * ${(-m.x * 26 * (1 - a)).toFixed(2)}), calc(var(--u) * ${(-m.y * 14 * (1 - a)).toFixed(2)}), calc(var(--u) * ${c.toFixed(1)})) ` +
      `rotateY(${(m.x * 2.2 * (1 - a)).toFixed(3)}deg) rotateX(${(-m.y * 1.4 * (1 - a)).toFixed(3)}deg)`;
    refVista.current.style.transform = encuadre(a, c, m.x, m.y);
    for (const capa of camara.children) {
      let z = Number(capa.dataset.z);
      if (z < -1000) {
        // Al acercarnos, el mundo se abre: se ve más ancho y asoma el mar de nubes bajo el sol
        capa.style.transform = `translateZ(calc(var(--u) * ${z})) scale(${(((FOCO - z) / FOCO) * (1 - 0.4 * a)).toFixed(4)}) translate3d(calc(var(--u) * ${(-70 * a).toFixed(1)}), calc(var(--u) * ${(-150 * a).toFixed(1)}), 0)`;
        continue;
      }
      if (z === MONO) {
        // El Rey Mono vuela por delante y cruza primero
        z = MONO - c * 1.7;
        capa.style.transform = `translate3d(0, calc(var(--u) * ${(-90 * a).toFixed(1)}), calc(var(--u) * ${z.toFixed(1)})) scale(${((FOCO - MONO) / FOCO).toFixed(4)})`;
      }
      if (capa.dataset.z === String(MONO)) capa.style.setProperty("--salto", Math.min(1, a / 0.2).toFixed(3));
      const hueco = Math.min(1, Math.max(0, (FOCO - c - z - 60) / 260));
      capa.style.opacity = hueco === 1 ? "" : hueco.toFixed(3);
      capa.style.visibility = hueco === 0 ? "hidden" : "";
    }
    const luz = Math.min(0.72, a ** 3 * 0.8);
    refLuz.current.style.opacity = luz.toFixed(3);
  }, []);

  const pedir = React.useCallback(() => {
    const m = motor.current;
    if (m.cuadro) return;
    const paso = () => {
      m.cuadro = 0;
      pintar();
      if (Math.abs(m.dx - m.x) + Math.abs(m.dy - m.y) > 0.004 && !document.hidden) m.cuadro = requestAnimationFrame(paso);
    };
    m.cuadro = requestAnimationFrame(paso);
  }, [pintar]);

  React.useEffect(() => {
    const m = motor.current;
    const quieto = prefiereQuietud();
    const alMover = (e) => {
      if (e.pointerType !== "mouse" || m.cruce) return;
      m.dx = (e.clientX / innerWidth) * 2 - 1;
      m.dy = (e.clientY / innerHeight) * 2 - 1;
      pedir();
    };
    if (!quieto) addEventListener("pointermove", alMover, { passive: true });
    return () => {
      cancelAnimationFrame(m.cuadro);
      m.cuadro = 0;
      removeEventListener("pointermove", alMover);
    };
  }, [pedir]);

  // Vuelve atrás antes de que el formulario haya sustituido a la portada: la cámara regresa a su sitio
  React.useEffect(() => {
    const alVolver = () => {
      if (!motor.current.cruce) return;
      motor.current.cruce = 0;
      avisar.current?.(0);
      pintar();
    };
    addEventListener("popstate", alVolver);
    return () => removeEventListener("popstate", alVolver);
  }, [pintar]);

  React.useImperativeHandle(ref, () => ({
    cruzar() {
      const m = motor.current;
      if (!m.lista || prefiereQuietud() || document.hidden) return Promise.resolve();
      setCerrada(false); // si estaba cambiando de mundo, no se choca con las hojas
      return new Promise((listo) => {
        const inicio = performance.now();
        const fin = setTimeout(listo, 1300); // nunca se queda esperando a la animación
        const paso = (ahora) => {
          if (!refCamara.current) return listo();
          const t = Math.min(1, (ahora - inicio) / 880);
          const suave = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
          m.cruce = suave;
          avisar.current?.(m.cruce);
          pintar();
          if (t < 1) return requestAnimationFrame(paso);
          clearTimeout(fin);
          listo();
        };
        requestAnimationFrame(paso);
      });
    },
  }), [pintar]);

  return (
    <div ref={refEscena} className={`mk34-puerta ${lista ? "lista" : ""} ${lista && !cerrada ? "abierta" : ""} ${visto || cerrada ? "cambia" : ""}`} data-mundo={visto || undefined} aria-hidden="true">
      <div className="mk34-lente">
        <div ref={refCamara} className="mk34-camara">
          <Capa z={-2400} clase="mk34-mundo">
            <i className="mk34-mundo-cielo" />
            <Pintura mundo="" data-clave="" />
            <i className="mk34-sol" />
          </Capa>
          <Capa z={-420} clase="mk34-nubes-tras">
            <img src={`${RUTA}nube.webp`} alt="" />
            <img src={`${RUTA}nube.webp`} alt="" />
          </Capa>
          <Capa z={Z_VISTA} clase="mk34-vista">
            <span className="mk34-vista-hueco">
              <span ref={refVista} className="mk34-vista-lienzo" style={{ transform: encuadre(0, 0, 0, 0) }}>
                {visto ? <Pintura key={visto} mundo={visto} className="mk34-vista-nivel" style={medidas(visto)} /> : <Pintura mundo="" className="mk34-vista-pintura" />}
                <i className="mk34-vista-rayos" />
                <i className="mk34-vista-sol" />
                <Grullas />
                <img className="mk34-vista-nube a" src={`${RUTA}nube.webp`} alt="" />
                <img className="mk34-vista-nube b" src={`${RUTA}nube.webp`} alt="" />
              </span>
              <i className="mk34-vista-canto" />
            </span>
          </Capa>
          <Capa z={-3} clase="mk34-hojas">
            <Hoja lado="izq" />
            <Hoja lado="der" />
          </Capa>
          <Capa z={0} clase="mk34-piedra">
            <img className="mk34-suelo" src={`${RUTA}suelo.webp`} alt="" draggable="false" />
            <i className="mk34-haz" />
            <picture>
              <source media="(max-aspect-ratio: 1/1)" srcSet={`${RUTA}puerta-m.webp`} />
              <img className="mk34-arco" data-clave="" src={`${RUTA}puerta.webp`} alt="" draggable="false" fetchPriority="high" />
            </picture>
            <i className="mk34-farol" />
          </Capa>
          <Capa z={60} clase="mk34-vuelos">{visto && !cerrada && <Palabras key={visto} mundo={visto} />}</Capa>
          <Capa z={MONO} clase="mk34-mono">
            <span className="mk34-mono-vuelo">
              <img src={`${RUTA}mono.webp`} alt="" draggable="false" />
            </span>
            {/* En reposo recibe de frente; al cruzar se da la vuelta y va delante */}
            <span className="mk34-mono-saluda">
              <img className="nube" src="./theme/espera-nube.webp" alt="" />
              <img className="mono" src={`${RUTA}mono-frente.webp`} alt="" draggable="false" />
            </span>
          </Capa>
          <Capa z={360} clase="mk34-nubes-ante">
            <img src={`${RUTA}nube.webp`} alt="" />
            <img src={`${RUTA}nube.webp`} alt="" />
            <img src={`${RUTA}nube.webp`} alt="" />
          </Capa>
        </div>
      </div>
      {Array.from({ length: 14 }, (_, i) => (
        <i key={i} className="mk34-mota" style={{ "--x": `${(i * 37 + 9) % 97}%`, "--y": `${30 + ((i * 53) % 60)}%`, "--t": `${9 + (i % 5) * 2.1}s`, "--d": `${-((i * 2.3) % 13)}s`, "--g": `${2 + (i % 3)}px` }} />
      ))}
      <i className="mk34-ambiente" />
      <span ref={refLuz} className="mk34-luz" />
    </div>
  );
});
