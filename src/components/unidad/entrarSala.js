// v34 · La cámara cruza la puerta. Todo son fotogramas calculados (Web Animations): las hojas giran sobre su quicio,
// el vano crece hasta salirse de la pantalla, los tres planos del interior avanzan a distinta velocidad y, ya dentro,
// la escena sube a su sitio y la hoja de estudio se apoya delante. Al salir se reproduce al revés.
const cubica = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const salida = (t) => 1 - Math.pow(1 - t, 3);
const tramo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const mezcla = (a, b, p) => a + (b - a) * p;
const PASOS = 32;

export const sinMovimiento = () => {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};

/**
 * @param raiz   .un34u-sala (caja que se recorta) · @param origen rect del vano pulsado (o null: puertas a tamaño de la sala)
 * @param reves  true = salir. Devuelve { fin: Promise, cancelar }.
 */
export function cruzarPuerta(raiz, { origen, reves = false }) {
  const caja = raiz.getBoundingClientRect();
  const W = caja.width;
  const H = Math.min(caja.height, window.innerHeight);
  const escena = raiz.querySelector(".un34u-escena");
  const umbral = raiz.querySelector(".un34u-umbral");
  const barras = [...raiz.querySelectorAll(".un34u-sala__barra, .un34u-directorio")];
  const papel = raiz.querySelector(".un34u-sala__papel");
  if (!escena || !umbral || typeof raiz.animate !== "function" || sinMovimiento()) {
    const a = raiz.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 160, direction: reves ? "reverse" : "normal", fill: "both" });
    return { fin: a ? a.finished.then(() => !reves && a.cancel(), () => {}) : Promise.resolve(), cancelar: () => a?.cancel() };
  }

  const lejos = Boolean(origen);
  // Vano de partida, en coordenadas de la sala
  const o = lejos ? { x: origen.left - caja.left, y: origen.top - caja.top, w: origen.width, h: origen.height } : { x: 0, y: 0, w: W, h: H };
  const S = lejos ? Math.max(W / o.w, H / o.h) * 1.12 : 1;
  const C = { x: W / 2, y: H / 2 };
  const oc = { x: o.x + o.w / 2, y: o.y + o.h / 2 };
  const ancho = o.w * S;
  const alto = o.h * S;
  Object.assign(umbral.style, { width: `${ancho}px`, height: `${alto}px`, left: `${C.x - ancho / 2}px`, top: `${C.y - alto / 2}px` });
  umbral.style.setProperty("--u", `${Math.max(3.2, Math.min(alto / 104, ancho / 92))}px`);
  umbral.hidden = false;

  // Escena: reposo (cabecera) → plano general que llena la sala
  const e = { x: escena.offsetLeft, y: escena.offsetTop, w: escena.offsetWidth, h: escena.offsetHeight };
  const lleno = Math.max(W / e.w, H / e.h) * 1.02;
  const ec = { x: e.x + e.w / 2, y: e.y + e.h / 2 };

  const t = Array.from({ length: PASOS + 1 }, (_, i) => i / PASOS);
  const camara = (k) => cubica(lejos ? tramo(k, 0.1, 0.74) : tramo(k, 0.06, 0.8));
  const posa = (k) => cubica(tramo(k, lejos ? 0.62 : 0.4, 1));
  const f = t.map((k) => {
    const p = camara(k);
    const s = Math.pow(1 / S, 1 - p);
    const av = S === 1 ? 1 : (s - 1 / S) / (1 - 1 / S);
    const c = { x: mezcla(oc.x, C.x, av), y: mezcla(oc.y, C.y, av) };
    const q = posa(k);
    const zoom = lejos ? s * mezcla(1.2, 1, p) : mezcla(1.0, 1.1, p);
    const cx = mezcla(c.x, ec.x, q);
    const cy = mezcla(c.y, ec.y, q);
    const mw = (ancho * s) / 2;
    const mh = (alto * s) / 2;
    // La escena cubre siempre todo lo que se ve por el vano, aunque su centro no sea el de la pantalla
    const cubreX = 2 * Math.max(Math.min(mw, c.x), Math.min(mw, W - c.x));
    const cubreY = 2 * Math.max(Math.min(mh, c.y), Math.min(mh, H - c.y));
    const esc = mezcla(Math.max(lleno * zoom, (Math.max(cubreX / e.w, cubreY / e.h) * 1.03)), 1, q);
    const r = Math.max(0, 10 * (1 - p));
    const lados = [c.y - mh, W - c.x - mw, H - c.y - mh, c.x - mw].map((v) => Math.max(0, v).toFixed(1));
    // La sala puede ser más alta que la pantalla: por debajo solo se recorta mientras se cruza
    const abajo = Number(lados[2]) > 0 ? `${(Number(lados[2]) + caja.height - H).toFixed(1)}px` : "0px";
    return {
      offset: k,
      umbral: `translate3d(${(c.x - C.x).toFixed(1)}px, ${(c.y - C.y).toFixed(1)}px, 0) scale(${(s * (lejos ? 1 : mezcla(1, 1.22, p))).toFixed(4)})`,
      visto: 1 - tramo(k, lejos ? 0.56 : 0.5, lejos ? 0.76 : 0.74),
      clip: `inset(${lados[0]}px ${lados[1]}px ${abajo} ${lados[3]}px round ${r.toFixed(1)}px)`,
      escena: `translate3d(${(cx - ec.x).toFixed(1)}px, ${(cy - ec.y).toFixed(1)}px, 0) scale(${esc.toFixed(4)})`,
      medio: `scale(${mezcla(0.86, 1, p).toFixed(4)})`,
      frente: `scale(${mezcla(0.68, 1, p).toFixed(4)})`,
      // En la fachada las hojas ya están abiertas (72° de 104°): se parte de ahí
      giro: lejos ? mezcla(0.69, 1, salida(tramo(k, 0, 0.5))) : salida(tramo(k, 0, 0.62)),
      papel: 1 - salida(tramo(k, lejos ? 0.62 : 0.42, 1)),
    };
  });
  const de = (clave) => f.map((x) => ({ offset: x.offset, ...clave(x) }));
  const op = { duration: reves ? (lejos ? 560 : 420) : lejos ? 980 : 820, direction: reves ? "reverse" : "normal", fill: "both", easing: "linear" };
  const anims = [
    raiz.animate(de((x) => ({ clipPath: x.clip })), op),
    umbral.animate(de((x) => ({ transform: x.umbral, opacity: x.visto })), op),
    escena.animate(de((x) => ({ transform: x.escena })), op),
    ...[...escena.querySelectorAll(".un34u-plano--medio")].map((n) => n.animate(de((x) => ({ transform: x.medio })), op)),
    ...[...escena.querySelectorAll(".un34u-plano--frente")].map((n) => n.animate(de((x) => ({ transform: x.frente })), op)),
    ...[...umbral.querySelectorAll(".un34u-hoja")].map((n) => n.animate(de((x) => ({ transform: `rotateY(${(n.classList.contains("izq") ? 1 : -1) * 104 * x.giro}deg)` })), op)),
    ...[...umbral.querySelectorAll(".un34u-hoja__sombra")].map((n) => n.animate(de((x) => ({ opacity: 0.75 * x.giro })), op)),
    ...barras.map((n) => n.animate(de((x) => ({ opacity: 1 - x.papel, transform: `translate3d(0, ${-18 * x.papel}px, 0)` })), op)),
    raiz.querySelector(".un34u-sala__velo")?.animate(de((x) => ({ opacity: 1 - x.papel })), op),
    papel?.animate(de((x) => ({ transform: `translate3d(0, ${(x.papel * Math.min(H, 760)).toFixed(1)}px, 0)` })), op),
  ].filter(Boolean);
  const limpiar = () => {
    umbral.hidden = true;
    anims.forEach((a) => a.cancel());
  };
  let vivo = true;
  const fin = Promise.all(anims.map((a) => a.finished)).then(
    () => {
      if (vivo && !reves) limpiar();
    },
    () => {},
  );
  return {
    fin,
    cancelar: () => {
      vivo = false;
      limpiar();
    },
  };
}

/** El trabajo hecho alimenta el medallón: una gota de oro sube desde la puerta sellada describiendo un arco. */
export function volarOro(desde, hasta) {
  if (!desde || !hasta || sinMovimiento()) return Promise.resolve();
  const a = desde.getBoundingClientRect();
  const b = hasta.getBoundingClientRect();
  const x0 = a.left + a.width / 2;
  const y0 = a.top + a.height / 2;
  const dx = b.left + b.width / 2 - x0;
  const dy = b.top + b.height / 2 - y0;
  const vuelos = Array.from({ length: 7 }, (_, i) => {
    const gota = document.createElement("i");
    gota.className = "un34u-gota";
    gota.style.left = `${x0}px`;
    gota.style.top = `${y0}px`;
    document.body.appendChild(gota);
    const curva = (i % 2 ? 1 : -1) * (30 + i * 9);
    const pasos = Array.from({ length: 13 }, (_, k) => {
      const t = k / 12;
      const arco = Math.sin(t * Math.PI);
      return { transform: `translate3d(${dx * t + arco * curva}px, ${dy * t - arco * 24}px, 0) scale(${(i ? 0.5 : 1) * (1.15 - t * 0.5)})`, opacity: t > 0.94 ? 0 : 1 };
    });
    const v = gota.animate(pasos, { duration: 720, delay: i * 45, easing: "cubic-bezier(.45,0,.35,1)", fill: "both" });
    return v.finished.then(
      () => gota.remove(),
      () => gota.remove(),
    );
  });
  return Promise.all(vuelos);
}
