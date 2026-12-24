// v34 · Cómo se mueve la guía: cada clase de contenido entra a su manera al llegar a ella, las portadas vuelven a empezar
// su secuencia al aparecer, y las fichas se inclinan hacia el ratón y se hunden al tocarlas.
// Todo con transform y opacity. Nada queda oculto: si algo falla, el contenido ya está puesto.
import * as React from "react";

const SALTO = "cubic-bezier(.3, 1.5, .5, 1)";
const FRENA = "cubic-bezier(.16, .84, .3, 1)";
const P = "perspective(900px)";
const pop = (de) => [{ transform: de, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: "none", opacity: 1 }];

// [qué piezas, cómo entran, duración, retraso entre hermanas, curva, retraso propio]
const ENTRADAS = [
  // La cabecera del capítulo: el texto se lee desde el primer momento; solo se coloca
  [".un34t-cap__num", () => [{ transform: `${P} rotateY(-360deg) scale(.6)` }, { transform: `${P} rotateY(20deg) scale(1.1)`, offset: 0.78 }, { transform: "none" }], 620, 0, FRENA],
  [".un34t-cap__cab h4", () => [{ transform: "translateX(-34px)" }, { transform: "none" }], 420, 0, FRENA],
  [".un34t-cap__regla > *", () => [{ transform: "translateY(26px) scale(.86)" }, { transform: "none" }], 420, 60, SALTO],
  // La terminación en grande cae de golpe
  [".un34t-cap__clave", () => [{ transform: "scale(1.35)" }, { transform: "scale(.96)", offset: 0.6 }, { transform: "none" }], 420, 0, FRENA],
  // La puerta de luna llega rodando. El abanico y el biombo se abren aparte (`TELONES`)
  [".un34t-telon.luna", () => [{ transform: "translateX(70%) rotate(230deg)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translateX(-2%) rotate(-8deg)", offset: 0.82 }, { transform: "none" }], 1000, 0, FRENA],
  [".un34t-cap__quien", () => pop("translateY(46%)"), 560, 0, SALTO, 60],
  // Palabras: caen y rebotan
  [".un34t-fichas > *", (i) => [{ transform: `translateY(-54px) rotate(${i % 2 ? 7 : -7}deg) scale(.86)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translateY(0) scale(1.05, .92)", offset: 0.55 }, { transform: "translateY(-9px) scale(.98, 1.03)", offset: 0.76 }, { transform: "none" }], 680, 55, "ease-out"],
  // Cambios: la carta se descubre
  [".un34t-cambios > *", () => pop(`${P} rotateY(-86deg) scale(.92)`), 620, 95, FRENA],
  // Usos: rollos que caen y se desenrollan (`desenrollar`)
  [".un34t-usos > *", () => [{ transform: "translateY(-22px)", opacity: 0 }, { transform: "none", opacity: 1 }], 200, 90, FRENA],
  // Conversación: cada frase sale de quien la dice
  [".un34t-dialogo > *", (i, el) => pop(`translateX(${el.classList.contains("un34t-otro") ? 60 : -60}px) scale(.8)`), 560, 120, SALTO],
  [".un34t-actor", (i, el) => pop(`translateX(${el.classList.contains("b") ? 90 : -90}px)`), 700, 0, SALTO],
  // Pasos: suben en escalera
  [".gx-pasos > *", () => pop("translate(-34px, 26px)"), 520, 110, SALTO],
  // Avisos: un sello que golpea
  [".un34t-aviso", () => [{ transform: "scale(1.22) rotate(-2.4deg)", opacity: 0 }, { transform: "scale(.975)", opacity: 1, offset: 0.55 }, { transform: "none" }], 480, 0, FRENA],
  [".un34t-aviso__icono", () => pop("scale(2.2) rotate(-40deg)"), 420, 0, SALTO, 60],
  [".gx-conj-celda", () => pop(`${P} rotateX(-88deg)`), 460, 60, FRENA],
  [".un34t-familia__fichas > *", () => pop("scale(.5)"), 460, 70, SALTO],
  [".un34t-reglas > *, .gx-par", () => pop("translateX(-38px)"), 520, 80, FRENA],
  [".gx-cuerpo > .gx-p, .un34t-familia, .gx-conj, .gx-tabla-marco, .un34t-filas > *, .gx-sec, .gx-h2", () => pop("translateY(30px)"), 540, 80, FRENA],
];
// Copias de un telón, cada una con un trozo a la vista, que se mueven a la vez y dejan paso al de verdad
function trocear(telon, cuantos, trozo, pasos, dura) {
  const caja = document.createElement("span");
  caja.className = "un34t-despliega";
  Object.assign(caja.style, { left: `${telon.offsetLeft}px`, top: `${telon.offsetTop}px`, width: `${telon.offsetWidth}px`, height: `${telon.offsetHeight}px` });
  for (let i = 0; i < cuantos; i++) {
    const hoja = document.createElement("span");
    const x = telon.cloneNode();
    hoja.style.clipPath = trozo(i);
    Object.assign(x.style, { inset: 0, width: "100%", height: "100%" });
    hoja.append(x);
    caja.append(hoja);
    const [origen, p] = pasos(i);
    hoja.style.transformOrigin = origen;
    hoja.animate(p, { duration: dura, easing: "cubic-bezier(.3, .1, .2, 1)", fill: "both" });
  }
  telon.after(caja);
  const tapa = telon.animate([{ opacity: 0 }, { opacity: 0 }], { duration: dura + 400 });
  setTimeout(() => {
    tapa.cancel();
    caja.remove();
  }, dura + 20);
  return caja;
}
const TELONES = {
  // Las varillas salen todas de la izquierda y se van abriendo desde el clavillo
  abanico: (telon) => {
    const N = 6;
    const gajo = 162 / N;
    const borde = (a) => {
      const g = ((a - 90) * Math.PI) / 180;
      return `${50 + Math.cos(g) * 110}% ${94 + Math.sin(g) * 220}%`;
    };
    const uno = (i) => `polygon(50% 94%, ${borde(-81.5 + i * gajo)}, ${borde(-81 + (i + 0.5) * gajo)}, ${borde(-80.5 + (i + 1) * gajo)})`;
    trocear(telon, N, uno, (i) => ["50% 94%", [{ transform: `rotate(${-i * gajo}deg)` }, { transform: "rotate(2deg)", offset: 0.85 }, { transform: "none" }]], 850);
  },
  // Cinco hojas en zigzag que se estiran
  biombo: (telon) => {
    const caja = trocear(
      telon,
      5,
      (i) => `inset(0 ${80 - i * 20}% 0 ${i * 20}%)`,
      (i) => [`${(i % 2 ? i + 1 : i) * 20}% 50%`, [{ transform: `skewY(${i % 2 ? 34 : -34}deg)` }, { transform: "none" }]],
      900,
    );
    caja.animate([{ transform: "scaleX(.14)" }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(.3, .1, .2, 1)" });
  },
};

// El rollo cuelga de su varilla y el papel baja con la de abajo
function desenrollar(x, delay) {
  const papel = x.querySelector(".un34t-uso__in");
  const varillas = papel ? papel.querySelectorAll(":scope > .un34t-varilla") : [];
  if (varillas.length < 2) return;
  const [a, b] = varillas;
  const tumbado = a.offsetHeight > a.offsetWidth;
  const largo = tumbado ? b.offsetLeft - a.offsetLeft : b.offsetTop - a.offsetTop;
  const o = { duration: 620, delay, easing: "cubic-bezier(.3, .1, .2, 1)", fill: "backwards" };
  papel.animate([{ clipPath: tumbado ? `inset(-12px ${largo}px -12px -12px)` : `inset(-12px -12px ${largo}px -12px)` }, { clipPath: tumbado ? "inset(-12px 0 -12px -12px)" : "inset(-12px -12px 0 -12px)" }], o);
  b.animate([{ transform: tumbado ? `translateX(${-largo}px)` : `translateY(${-largo}px)` }, { transform: "none" }], o);
}

// La palabra se transforma: la letra que sobra tiembla, sin dejar de leerse, y la forma nueva late al nacer
function transformar(x) {
  const sobra = x.querySelector(".un34t-de s");
  const nace = x.querySelector("b i");
  if (!nace || !x.isConnected) return;
  sobra?.animate([{ transform: "none" }, { transform: "rotate(-9deg) scale(1.15)", offset: 0.2 }, { transform: "rotate(9deg) scale(1.3)", offset: 0.45 }, { transform: "rotate(-4deg) scale(1.1)", offset: 0.7 }, { transform: "none" }], { duration: 700, easing: "ease-out" });
  nace.closest("b").animate([{ scale: 1 }, { scale: 0.95, offset: 0.7 }, { scale: 1.08, offset: 0.8 }, { scale: 0.96, offset: 0.92 }, { scale: 1 }], { duration: 1150, easing: "ease-out" });
}

// Dónde está algo dentro de la sala, que es lo que miden los lienzos
const marco = (x) => {
  const r = x.getBoundingClientRect();
  const m = x.closest(".un34u-sala__papel").getBoundingClientRect();
  return [r.left - m.left, r.top - m.top, r.width, r.height];
};
const centro = (x) => {
  const [a, b, w, h] = marco(x);
  return [a + w / 2, b + h / 2, w, h];
};

// El final: el pabellón espera cerrado y, al poco de llegar, sus puertas se abren con un golpe de luz
function cerrarPabellon(fin) {
  const img = fin.querySelector("img[src*='-abierto']");
  if (!img) return;
  const cerrado = img.cloneNode();
  const luz = document.createElement("i");
  luz.className = "un34t-fulgor";
  luz.setAttribute("aria-hidden", "true");
  let abierta = false;
  const abrir = () => {
    if (abierta) return;
    abierta = true;
    luz.animate([{ opacity: 0, transform: "scale(.1)" }, { opacity: 1, transform: "scale(1)", offset: 0.22 }, { opacity: 0.75, transform: "scale(1.12) rotate(8deg)", offset: 0.6 }, { opacity: 0, transform: "scale(1.3) rotate(14deg)" }], { duration: 3600, easing: "ease-out" }).onfinish = () => luz.remove();
    cerrado.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 120, fill: "forwards" }).onfinish = () => cerrado.remove();
    img.animate([{ scale: 1 }, { scale: 1.05, offset: 0.3 }, { scale: 1 }], { duration: 900, easing: "ease-out" });
  };
  cerrado.onload = () => {
    if (abierta || !img.isConnected) return;
    // En el mismo sitio que el abierto, y con él se va
    for (const x of [cerrado, luz]) Object.assign(x.style, { position: "absolute", left: `${img.offsetLeft}px`, top: `${img.offsetTop}px`, width: `${img.offsetWidth}px`, height: `${img.offsetHeight}px`, maxWidth: "none", margin: 0 });
    img.parentElement.append(cerrado, luz);
    setTimeout(abrir, 1500);
  };
  cerrado.loading = "eager";
  cerrado.src = img.src.replace("-abierto", "-cerrado");
}

const TODAS = `${ENTRADAS.map((x) => x[0]).join(", ")}, .un34t-telon`;
const VIVAS = ".un34t-portada, .un34t-fin";
const TOCABLES = ".vt, button.gx-conj-celda, .un34t-familia__fichas button";
const INCLINABLES = ":is(.un34t-fichas, .un34t-cambios, .un34t-usos, .un34t-reglas, .un34t-dialogo) > .vt";

const llano = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useMovimiento(rollo, guion, clave, alTerminar) {
  const avisa = React.useRef(alTerminar);
  avisa.current = alTerminar;
  // Entradas
  React.useEffect(() => {
    const el = rollo.current;
    if (!el || llano() || !el.animate) return undefined;
    let espera = 0;
    const relojes = [];
    const G = guion.current;
    const enVista = () => {
      const [, , , alto] = marco(el);
      return [...el.querySelectorAll(".un34t-portada__mono")].find((m) => {
        const [, y] = centro(m);
        return y > alto * 0.05 && y < alto * 1.05;
      });
    };
    // Parpadea de vez en cuando
    const CARAS = ["mono-parpadeo", "mono-guino"].map((x) => `./theme/bienvenida/${x}.webp`);
    const guardadas = [];
    const cara = (m, i, ms) => {
      const suya = "./theme/bienvenida/mono.webp";
      m.setAttribute("src", CARAS[i]);
      relojes.push(setTimeout(() => m.setAttribute("src", suya), ms));
    };
    const parpadear = () => {
      const m = !document.hidden && enVista();
      if (m && !m.getAttribute("src").includes("mono-")) {
        cara(m, 0, 130);
        if (Math.random() < 0.3) relojes.push(setTimeout(() => cara(m, 0, 110), 260));
      }
      relojes.push(setTimeout(parpadear, 2200 + Math.random() * 3200));
    };
    relojes.push(
      setTimeout(() => {
        for (const x of CARAS) {
          const i = new Image();
          i.src = x;
          guardadas.push(i);
        }
        parpadear();
      }, 2600),
    );
    // Si se le toca, salta, guiña un ojo y suelta chispas
    const tocar = (e) => {
      const m = e.target.closest?.(".un34t-portada__mono");
      if (!m || m.dataset.salta) return;
      m.dataset.salta = "1";
      cara(m, 1, 900);
      const vuelta = Math.random() < 0.4 ? 360 : -7;
      const a = m.animate([{ translate: "0 0", scale: "1" }, { translate: "0 0", scale: "1.09 .86", offset: 0.14 }, { translate: "0 -15%", scale: ".95 1.06", rotate: `${vuelta / 2}deg`, offset: 0.42 }, { translate: "0 0", scale: "1.07 .9", rotate: vuelta === 360 ? "360deg" : "0deg", offset: 0.74 }, { translate: "0 -2%", scale: ".99 1.02", rotate: vuelta === 360 ? "360deg" : "0deg", offset: 0.88 }, { translate: "0 0", scale: "1", rotate: vuelta === 360 ? "360deg" : "0deg" }], { duration: 900, easing: "ease-in-out" });
      a.onfinish = a.oncancel = () => delete m.dataset.salta;
      G.brotar?.("toque", e.clientX, e.clientY);
    };
    el.addEventListener("click", tocar);
    const ojo = new IntersectionObserver(
      (ents) => {
        const turno = new Map(); // cuántas hermanas han entrado a la vez
        let tarda = 0;
        ents
          .filter((e) => e.isIntersecting)
          .forEach(({ target: x }) => {
            ojo.unobserve(x);
            if (x.matches(VIVAS)) {
              // La portada empieza su secuencia cuando se la ve, no cuando se cargó
              if (x.matches(".un34t-fin")) cerrarPabellon(x);
              x.getAnimations?.({ subtree: true }).forEach((a) => a.animationName && a.timeline === document.timeline && (a.currentTime = 0));
              return;
            }
            const abre = x.matches(".un34t-telon") && TELONES[[...x.classList].find((c) => TELONES[c])];
            if (abre) {
              abre(x);
              return;
            }
            const [, pasos, dura, entre, curva, tras = 0] = ENTRADAS.find(([s]) => x.matches(s));
            const k = turno.get(x.parentElement) || 0;
            turno.set(x.parentElement, k + 1);
            const delay = tras + Math.min(k, 3) * Math.min(entre, 70); // nada tarda en leerse
            x.animate(pasos(k, x), { duration: dura, delay, easing: curva, fill: "backwards" });
            tarda = Math.max(tarda, delay + dura);
            if (x.parentElement.matches(".un34t-usos")) {
              desenrollar(x, delay + 60);
              tarda = Math.max(tarda, delay + 680);
            }
            if (x.parentElement.matches(".un34t-cambios")) relojes.push(setTimeout(() => transformar(x), dura + Math.min(k, 7) * 330));
          });
        // Las piezas en movimiento se miden mal: al asentarse, se vuelve a mirar qué se ha leído
        if (tarda) {
          clearTimeout(espera);
          espera = setTimeout(() => avisa.current(), tarda + 40);
        }
      },
      { root: el, rootMargin: "0px 0px 80px 0px" },
    );
    el.querySelectorAll(`${TODAS}, ${VIVAS}`).forEach((x) => ojo.observe(x));
    return () => {
      ojo.disconnect();
      el.removeEventListener("click", tocar);
      clearTimeout(espera);
      relojes.forEach(clearTimeout);
    };
  }, [rollo, clave, guion]);

  // Ratón y dedo
  React.useEffect(() => {
    const el = rollo.current;
    if (!el || llano()) return undefined;
    const fino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let ficha = null;
    let caja = null;
    const soltar = () => {
      if (!ficha) return;
      ficha.style.transform = "";
      ficha.removeAttribute("data-brillo");
      ficha = null;
    };
    const mover = (e) => {
      const x = e.target.closest?.(INCLINABLES);
      if (x !== ficha) {
        soltar();
        if (!x) return;
        ficha = x;
        caja = x.getBoundingClientRect();
        // El brillo sigue la forma de la cara que se ve
        x.style.setProperty("--redondo", getComputedStyle(x.querySelector(".vt-cara") || x).borderRadius);
        x.setAttribute("data-brillo", "");
      }
      if (!ficha) return;
      const a = Math.min(1, Math.max(0, (e.clientX - caja.left) / caja.width));
      const b = Math.min(1, Math.max(0, (e.clientY - caja.top) / caja.height));
      // Las piezas anchas se inclinan menos: el borde se movería demasiado
      const g = caja.width > 420 ? 2.2 : 5;
      ficha.style.transform = `${P} rotateX(${((0.5 - b) * 2 * g).toFixed(2)}deg) rotateY(${((a - 0.5) * 2 * g).toFixed(2)}deg)`;
      ficha.style.setProperty("--bx", `${(a * 100).toFixed(0)}%`);
      ficha.style.setProperty("--by", `${(b * 100).toFixed(0)}%`);
    };
    let pulsada = null;
    const bajar = (e) => {
      const x = e.target.closest?.(TOCABLES);
      if (!x || e.button > 0) return;
      pulsada = { x, px: e.clientX, py: e.clientY, a: x.animate?.([{ scale: 1 }, { scale: 0.965 }], { duration: 90, fill: "forwards" }) };
    };
    const subir = (e) => {
      if (!pulsada) return;
      const { x, px, py, a } = pulsada;
      pulsada = null;
      a?.cancel();
      x.animate?.([{ scale: 0.965 }, { scale: 1.02, offset: 0.5 }, { scale: 1 }], { duration: 320, easing: "ease-out" });
      if (e.type === "pointerup" && Math.hypot(e.clientX - px, e.clientY - py) < 10) guion.current.brotar?.("toque", e.clientX, e.clientY);
    };
    if (fino) {
      el.addEventListener("pointermove", mover, { passive: true });
      el.addEventListener("pointerleave", soltar);
      el.addEventListener("scroll", soltar, { passive: true });
    }
    el.addEventListener("pointerdown", bajar, { passive: true });
    window.addEventListener("pointerup", subir, { passive: true });
    window.addEventListener("pointercancel", subir, { passive: true });
    return () => {
      soltar();
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", soltar);
      el.removeEventListener("scroll", soltar);
      el.removeEventListener("pointerdown", bajar);
      window.removeEventListener("pointerup", subir);
      window.removeEventListener("pointercancel", subir);
    };
  }, [rollo, guion]);
}
