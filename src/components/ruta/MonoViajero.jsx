import * as React from "react";
import { ANCHO_CARRIL, tramo } from "./geometria.js";
import { colocarEn, proyectarEn } from "./camara3d.js";
import { FiguraMono, CapaNube, crearVida, sinMovimiento } from "./MonoVida.jsx";

/*
  El Rey Mono en su nube (筋斗云) viaja por la curva del camino y vive junto a la parada.
  - El viaje se escribe directamente en style.transform (sin re-render por fotograma); la curva se muestrea una vez con
    getPointAtLength para ir a velocidad uniforme. Usa la misma rAF que los muelles del personaje (MonoVida.jsx).
  - En reposo respira, parpadea, mira al puntero, acusa el scroll y de vez en cuando hace un gesto (bastón, voltereta).
  - En viaje: pose «poder», inclinación al acelerar y frenar, nube rezagada, estela dorada y aterrizaje con saludo.
  - Al tocarlo salta y suelta un bocadillo bilingüe de ánimo que busca sitio libre (ni fuera de la pantalla ni sobre la parada).
  Props: desde/hasta = puntos [x, y] del carril; salida = se va (unidad terminada) y avisa con onLlegada; seguir = el scroll le acompaña.
*/
const FRASES = [
  ["¡Tú puedes!", "你可以的！"],
  ["¡Vamos a por la siguiente!", "走，下一课！"],
  ["Paso a paso se llega lejos", "千里之行，始于足下"],
  ["¡Muy bien, sigue así!", "很好，继续加油！"],
  ["Hoy, un poquito más", "今天再学一点"],
  ["¡Ánimo, viajero!", "加油，旅行者！"],
  ["Sin prisa, pero sin pausa", "不怕慢，只怕站"],
  ["¡Eres un crack!", "你真棒！"],
];
const POSES_TOQUE = ["guino", "feliz", "poder", "trofeo", "serio"];
const DURACION_VIAJE = 1900;
const MUESTRAS = 56;
const igual = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
const suave = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
// En reposo: las poses con gesto fuerte (guiño, risa) se guardan para los gestos, y «saluda» no se usa porque el marco le corta la cola
const EN_REPOSO = { guino: "poder", feliz: "trofeo", saluda: "trofeo" };

export function MonoViajero({ desde, hasta, pose = "saluda", tamano = 118, salida = false, retraso = 0, seguir = false, onLlegada, forma, reposoEn = null }) {
  const refMedida = React.useRef(null);
  const refMover = React.useRef(null);
  const refVida = React.useRef(null);
  const refEstela = React.useRef(null);
  const posicion = React.useRef(null); // última parada en la que está (o hacia la que va)
  const avisar = React.useRef(onLlegada);
  avisar.current = onLlegada;
  const [viajando, setViajando] = React.useState(false);
  const [contento, setContento] = React.useState(false);
  const [gesto, setGesto] = React.useState(null); // pose fugaz de un gesto propio
  const [toque, setToque] = React.useState(null); // { pose, frase } mientras dura el bocadillo
  const numToques = React.useRef(Math.floor(Math.random() * FRASES.length));

  // Lado en el que descansa respecto a la parada (hacia el centro del carril) y separación
  const separacion = tamano * 0.8;
  const ladoDe = (p) => (p[0] > ANCHO_CARRIL / 2 ? -1 : 1);
  // v26 · En reposo pisa el camino justo después de la parada, hacia la siguiente (lado según la siguiente curva)
  const reposo = (p) => (reposoEn && p === hasta ? reposoEn : [p[0] + ladoDe(p) * separacion, p[1] + tamano * 0.12]);
  // v27 · Mira siempre hacia la parada junto a la que descansa
  const mirarA = (p) => (reposo(p)[0] > p[0] ? -1 : 1);

  // El personaje cobra vida (muelles, gestos, mirada) mientras está montado
  React.useLayoutEffect(() => {
    const vida = crearVida(refMover.current);
    refVida.current = vida;
    let reloj = 0;
    vida.alGesto = (nombre, ms) => {
      setGesto(nombre);
      clearTimeout(reloj);
      reloj = setTimeout(() => setGesto(null), ms);
    };
    return () => {
      clearTimeout(reloj);
      vida.destruir();
    };
  }, []);

  React.useEffect(() => {
    const mover = refMover.current;
    const vida = refVida.current;
    if (!mover) return undefined;
    const fijar = (x, y) => {
      // v27 · Cartel de pie en el tablero 3D: posición proyectada y escala por profundidad (la cámara lo recoloca)
      colocarEn(mover, x, y, "libre");
    };
    const mirar = (sentido) => vida.mirar(sentido);
    const origen = posicion.current || desde;
    const llegada = salida ? [hasta[0], hasta[1] - tamano * 0.7] : reposo(hasta);

    // Ya está en su sitio (re-render sin cambio de parada)
    if (!salida && igual(posicion.current, hasta)) {
      fijar(llegada[0], llegada[1]);
      mirar(mirarA(hasta));
      return undefined;
    }
    const previa = posicion.current;
    const esEntrada = !previa;
    posicion.current = hasta;
    if (sinMovimiento() || igual(origen, hasta)) {
      fijar(llegada[0], llegada[1]);
      mirar(mirarA(hasta));
      if (salida) mover.style.opacity = "0";
      avisar.current?.();
      return undefined;
    }

    // Muestreo de la curva a velocidad uniforme
    const medida = refMedida.current;
    medida.setAttribute("d", tramo(origen, hasta, forma));
    const largo = medida.getTotalLength();
    const puntos = Array.from({ length: MUESTRAS + 1 }, (_, i) => {
      const p = medida.getPointAtLength((largo * i) / MUESTRAS);
      return [p.x, p.y];
    });
    const partida = esEntrada ? [origen[0], origen[1] - tamano * 0.29] : reposo(origen);
    const difInicio = [partida[0] - origen[0], partida[1] - origen[1]];
    const difFin = [llegada[0] - hasta[0], llegada[1] - hasta[1]];
    const sentido = llegada[0] - partida[0] >= 0 ? 1 : -1;
    const duracion = Math.max(1100, Math.min(2300, (DURACION_VIAJE * largo) / 190));
    fijar(partida[0], partida[1]);
    mirar(sentido);

    // Estela: partículas recicladas, animadas con WAAPI (transform + opacity)
    const chispas = refEstela.current ? [...refEstela.current.children] : [];
    let turno = 0;
    let ultimaChispa = 0;
    const cadaMs = chispas.length > 10 ? 48 : 95;
    const soltarChispa = (x, y) => {
      const chispa = chispas[turno++ % chispas.length];
      if (!chispa?.animate) return;
      const bx = x - sentido * tamano * 0.25 + (Math.random() - 0.5) * tamano * 0.4;
      const by = y + tamano * 0.42 + (Math.random() - 0.5) * 14;
      const pp = proyectarEn(mover, bx, by);
      const base = `translate3d(${pp.x.toFixed(1)}px, ${pp.y.toFixed(1)}px, 0)`;
      const escala = 0.6 + Math.random() * 0.9;
      chispa.animate(
        [
          { opacity: 0.95, transform: `${base} scale(${escala}) rotate(0deg)` },
          { opacity: 0, transform: `${base} translate(${-sentido * 16}px, ${8 + Math.random() * 14}px) scale(.15) rotate(140deg)` },
        ],
        { duration: 620 + Math.random() * 380, easing: "cubic-bezier(.22,1,.36,1)" },
      );
    };

    // El scroll acompaña al mono (se cancela si el alumno mueve la página)
    let acompanar = seguir;
    const soltar = () => (acompanar = false);
    if (seguir) for (const evento of ["wheel", "touchstart", "keydown"]) window.addEventListener(evento, soltar, { passive: true, once: true });

    let t0;
    let terminado = false;
    // La celebración pide el golpe de bastón (rt34-golpe): si aún está llegando, apura el final del viaje en 150 ms
    let prisa = false;
    let ultimo = 0;
    let adelanto = 0;
    const apurar = () => {
      prisa = true;
      if (!viajo) salir();
    };
    const paso = (ahora) => {
      t0 ??= ahora;
      if (prisa) adelanto += Math.min(50, ahora - (ultimo || ahora)) / 150;
      ultimo = ahora;
      // El scroll primero: lee antes de que nadie escriba en este fotograma
      if (acompanar) {
        const desvio = mover.getBoundingClientRect().top - window.innerHeight * (window.innerWidth < 768 ? 0.42 : 0.56); // en pantallas anchas, sitio para el cartel
        if (Math.abs(desvio) > 2) window.scrollBy(0, desvio * 0.085);
      }
      const k = Math.min(1, (ahora - t0) / duracion + adelanto);
      const e = suave(k);
      const f = e * MUESTRAS;
      const i = Math.min(MUESTRAS - 1, Math.floor(f));
      const r = f - i;
      const px = puntos[i][0] + (puntos[i + 1][0] - puntos[i][0]) * r;
      const py = puntos[i][1] + (puntos[i + 1][1] - puntos[i][1]) * r;
      const x = px + difInicio[0] + (difFin[0] - difInicio[0]) * e;
      const y = py + difInicio[1] + (difFin[1] - difInicio[1]) * e - Math.sin(Math.PI * e) * 16;
      // Se inclina hacia delante al acelerar y hacia atrás al frenar
      fijar(x, y);
      vida.volar(sentido * 12 * Math.sin(2 * Math.PI * k), -sentido * tamano * 0.09 * Math.sin(Math.PI * k));
      if (ahora - ultimaChispa > cadaMs && k > 0.04 && k < 0.96) {
        ultimaChispa = ahora;
        soltarChispa(x, y);
      }
      if (k < 1) return true;
      vida.tarea = null;
      terminado = true;
      setViajando(false);
      if (salida) {
        // Se va volando hacia la siguiente unidad
        const adios = mover.firstElementChild.animate?.([{ opacity: 1, transform: "translateY(0) scale(1)" }, { opacity: 0, transform: `translateY(${tamano * 0.6}px) scale(.55)` }], { duration: 420, easing: "cubic-bezier(.55,0,.8,.2)", fill: "forwards" });
        if (adios) adios.onfinish = () => avisar.current?.();
        else avisar.current?.();
        return false;
      }
      vida.posar();
      mirar(mirarA(hasta));
      vida.aterrizar();
      setContento(true);
      avisar.current?.();
      return true;
    };
    let viajo = false;
    const salir = () => {
      if (viajo) return;
      viajo = true;
      setViajando(true);
      vida.tarea = paso;
    };
    const arranque = setTimeout(salir, retraso);
    if (!seguir) window.addEventListener("rt34-golpe", apurar);
    const finSaludo = setTimeout(() => setContento(false), retraso + duracion + 2300);
    return () => {
      clearTimeout(arranque);
      window.removeEventListener("rt34-golpe", apurar);
      clearTimeout(finSaludo);
      vida.tarea = null;
      vida.posar();
      if (seguir) for (const evento of ["wheel", "touchstart", "keydown"]) window.removeEventListener(evento, soltar);
      // Si se interrumpe antes de llegar (o el doble montaje de StrictMode), el siguiente viaje vuelve a salir del origen
      if (!terminado) {
        posicion.current = previa;
        setViajando(false);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desde[0], desde[1], hasta[0], hasta[1], salida, tamano]);

  // Toque / ratón: nueva pose + bocadillo de ánimo durante unos segundos
  React.useEffect(() => {
    if (!toque) return undefined;
    const temporizador = setTimeout(() => setToque(null), 3000);
    return () => clearTimeout(temporizador);
  }, [toque]);
  const animar = (conSalto) => {
    const n = numToques.current++;
    refVida.current?.aplazarGestos();
    if (conSalto) refVida.current?.saltar(0.26 + (n % 3) * 0.04);
    setToque({ pose: POSES_TOQUE[n % POSES_TOQUE.length], frase: FRASES[n % FRASES.length], n });
  };

  const poseVisible = viajando ? "poder" : toque?.pose || (contento ? "feliz" : gesto || EN_REPOSO[pose] || pose);
  return (
    <>
      <svg className="rt34-mono-medida" width="0" height="0" aria-hidden="true">
        <path ref={refMedida} />
      </svg>
      <div className="rt34-mono-estela" ref={refEstela} aria-hidden="true">
        {Array.from({ length: tamano > 100 ? 16 : 8 }, (_, i) => (
          <i key={i} className={i % 3 === 0 ? "estrella" : ""} />
        ))}
      </div>
      <div className={`rt34-mono ${viajando ? "viaja" : "reposa"}`} ref={refMover} style={{ "--mono": `${tamano}px` }}>
        <div className="rt34-mono-todo">
          <span className="rt34-mono-sombra" aria-hidden="true" />
          <span className="rt34-mono-destello" aria-hidden="true" />
          <div className="rt34-mono-flota" aria-hidden="true">
            <div className="rt34-mono-giro">
              <span className="rt34-mono-nube">
                <CapaNube capa="atras" />
              </span>
              <span className="rt34-mono-jirones">
                {[0, 1, 2].map((i) => (
                  <i key={i}>
                    <CapaNube capa="jiron" />
                  </i>
                ))}
              </span>
              <span className="rt34-mono-acrobacia">
                <span className="rt34-mono-inclina">
                  <span className="rt34-mono-respira">
                    <FiguraMono pose={poseVisible} />
                    <Baston />
                  </span>
                </span>
              </span>
              <span className="rt34-mono-nube delante">
                <CapaNube capa="delante" />
              </span>
            </div>
          </div>
          <button type="button" className="rt34-mono-toque" onClick={() => animar(true)} onPointerEnter={(evento) => evento.pointerType === "mouse" && !toque && !viajando && animar(false)} aria-label="Rey Mono: toca para recibir ánimo · 点一下孙悟空，给你加油" />
        </div>
        {toque && <Bocadillo key={toque.n} frase={toque.frase} tamano={tamano} />}
      </div>
    </>
  );
}

// 金箍棒 girando en la mano (solo se ve durante el gesto): vara de laca con puños de oro y estela de giro
function Baston() {
  const id = React.useId().replace(/:/g, "");
  return (
    <span className="rt34-mono-baston" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <linearGradient id={`${id}o`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff3bd" />
            <stop offset=".45" stopColor="#f0b93f" />
            <stop offset="1" stopColor="#8a5312" />
          </linearGradient>
          <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff6a62" />
            <stop offset=".5" stopColor="#c8102e" />
            <stop offset="1" stopColor="#5e0515" />
          </linearGradient>
        </defs>
        <rect x="30" y="94" width="140" height="12" fill={`url(#${id}l)`} />
        {[2, 160].map((x) => (
          <g key={x} fill={`url(#${id}o)`} stroke="#6e3f0c" strokeWidth="1">
            <rect x={x} y="90" width="38" height="20" rx="5" />
            <path d={`M${x + 11} 90v20M${x + 27} 90v20`} />
          </g>
        ))}
      </svg>
    </span>
  );
}

/*
  Bocadillo: mide y elige dónde ponerse (encima, a un lado o debajo). Cada sitio paga por salirse de la ventana y por tapar
  la parada, el botón de empezar o el examen; gana el más barato. Contrarresta la escala de la cámara para que la letra no baje de tamaño.
*/
function Bocadillo({ frase, tamano }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    const mono = el.parentElement;
    const tablero = mono.closest(".r3-tablero") || document.body;
    const caja = mono.querySelector(".rt34-mono-toque").getBoundingClientRect();
    const s = caja.width / mono.querySelector(".rt34-mono-toque").offsetWidth || 1;
    const t = tamano * s;
    const x0 = caja.left + caja.width / 2;
    const arriba = caja.top;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const techo = 72;
    const suelo = vh - (vw <= 900 ? 96 : 12);
    const estorbos = [...tablero.querySelectorAll(".path-node, .rt34-cartel, .rp-empezar, .rp-pop, .rp-cofre")].map((n) => n.getBoundingClientRect()).filter((r) => r.width);
    const pisa = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const fijarX = (x) => Math.max(10, Math.min(vw - 10 - w, x));
    const sitios = [
      { lado: "arriba", x: fijarX(x0 - w / 2), y: arriba - h - 10, sesgo: 0 },
      { lado: "der", x: x0 + t * 0.56, y: arriba + t * 0.1, sesgo: 300 },
      { lado: "izq", x: x0 - t * 0.56 - w, y: arriba + t * 0.1, sesgo: 300 },
      { lado: "abajo", x: fijarX(x0 - w / 2), y: arriba + t * 1.42, sesgo: 600 },
    ];
    let mejor = null;
    for (const p of sitios) {
      const r = { left: p.x, top: p.y, right: p.x + w, bottom: p.y + h };
      const dentro = pisa(r, { left: 8, top: techo, right: vw - 8, bottom: suelo });
      p.coste = p.sesgo + (w * h - dentro) * 6 + estorbos.reduce((suma, e) => suma + pisa(r, e) * 5, 0);
      if (!mejor || p.coste < mejor.coste) mejor = p;
    }
    const base = mono.getBoundingClientRect();
    el.dataset.lado = mejor.lado;
    el.style.setProperty("--punta", `${Math.max(18, Math.min(w - 18, x0 - mejor.x)).toFixed(0)}px`);
    el.style.transform = `translate(${((mejor.x - base.left) / s).toFixed(1)}px, ${((mejor.y - base.top) / s).toFixed(1)}px) scale(${(1 / s).toFixed(4)})`;
  }, [tamano]);
  return (
    <div ref={ref} className="rt34-mono-bocadillo" role="status">
      <div>
        <b>{frase[0]}</b>
        <span lang="zh-CN">{frase[1]}</span>
      </div>
    </div>
  );
}
