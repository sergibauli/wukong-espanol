// v34 · Una ventana de papel: paisaje al fondo y anillos de festones, cada uno en su lienzo ya pintado. Se abre al entrar la hoja y
// se cierra al irse, movida por el propio desplazamiento (animation-timeline en v34-unidades-escenas.css). Solo se pintan las
// hojas cercanas; al alejarse, sus lienzos se vacían.
import * as React from "react";
import { pintarAnillo, pintarPaisaje, pintarTira, soltar, tintas } from "./papel.js";

const marcoDe = (W, H, amplio) => {
  const ancho = W >= 620;
  const sangra = Math.round(W * 0.07);
  if (!ancho) return { sangra: 26, x0: 4, x1: 21, t0: -14, t1: amplio ? 40 : 46, b0: -10, b1: 50, paso: 46, cuadra: H > W * 1.1 ? 0.34 : 0.5, sombra: 11 };
  const bajo = H < 640;
  const vertical = H > W * 1.05;
  return { sangra, x0: W * 0.018, x1: W * (vertical ? 0.075 : 0.112), t0: bajo ? -50 : -44, t1: bajo ? 46 : 78, b0: bajo ? -40 : -30, b1: bajo ? 58 : 92, paso: Math.max(74, Math.min(104, W * 0.076)), cuadra: vertical ? 0.42 : 0.56, sombra: 22 };
};

export const Papel = React.memo(function Papel({ semilla, motivo, amplio, cresta = true, fleco = true }) {
  const caja = React.useRef(null);
  const [n, setN] = React.useState(5);
  React.useEffect(() => {
    const el = caja.current;
    let turno = 0;
    let espera = 0;
    let cerca = false;
    let hecho = "";
    const capas = () => [...el.querySelectorAll("canvas")];
    const pintar = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (!cerca || !W || !H) return;
      const cuantos = W < 620 ? 3 : 5;
      setN(cuantos);
      const firma = `${W}x${H}`;
      if (firma === hecho) return;
      const colores = tintas(el);
      const marco = marcoDe(W, H, amplio);
      const dpr = window.devicePixelRatio || 1;
      // Una hoja muy larga se pinta con menos puntos: son manchas y sombras, no texto
      const q = Math.min(dpr, W < 620 ? 1.75 : 1.25, Math.sqrt(3.2e6 / (W * H)));
      const elegidos = cuantos === 3 ? [1, 3, 5] : [1, 2, 3, 4, 5];
      const base = H - Math.max(marco.b1 + W * 0.02, Math.min(H * 0.26, 250));
      el.style.setProperty("--sangra", `${marco.sangra}px`);
      const tareas = [
        (c) => pintarPaisaje(c, { W, H, motivo, colores: colores.lejos, semilla, q, base }),
        ...elegidos.map((k, i) => (c) => pintarAnillo(c, { W, H, k: i, n: cuantos, color: colores.marco[k], oro: colores.oro, semilla, marco, q })),
      ];
      const tira = W < 620 ? { alto: 44, paso: 50 } : { alto: 74, paso: 104 };
      const lienzos = () => [el.querySelector(".un34e-paisaje"), ...el.querySelectorAll(".un34e-anillo")];
      const tiras = [...el.querySelectorAll(".un34e-tira")];
      tiras.forEach((c, i) => tareas.push(() => pintarTira(c, { W, ...tira, color: colores.marco[[3, 4, 6][i % 3]], oro: colores.oro, semilla: semilla + i * 5, abajo: c.dataset.abajo !== undefined, q })));
      clearTimeout(turno);
      let i = 0;
      // Una capa por turno, para no parar la lectura
      const sigue = () => {
        if (!cerca || !el.isConnected) return;
        const f = tareas[i];
        const c = lienzos()[i];
        if (!f) {
          hecho = firma;
          el.dataset.lista = "";
          return;
        }
        if (i < cuantos + 1 && !c) {
          turno = setTimeout(sigue, 16);
          return;
        }
        f(c);
        i++;
        turno = setTimeout(sigue, 0);
      };
      sigue();
    };
    const ro = new ResizeObserver(() => {
      clearTimeout(espera);
      espera = setTimeout(pintar, hecho ? 140 : 0);
    });
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        cerca = e.isIntersecting;
        if (cerca) pintar();
        else {
          clearTimeout(turno);
          capas().forEach(soltar);
          hecho = "";
          delete el.dataset.lista;
        }
      },
      { root: el.closest(".un34t-lectura"), rootMargin: "70% 0px 70% 0px" },
    );
    io.observe(el);
    return () => {
      clearTimeout(turno);
      clearTimeout(espera);
      ro.disconnect();
      io.disconnect();
      capas().forEach(soltar);
    };
  }, [semilla, motivo, amplio]);
  return (
    <div className="un34e-papel" ref={caja} aria-hidden="true">
      <div className="un34e-vano">
        <canvas className="un34e-paisaje" />
        {Array.from({ length: n }, (_, k) => (
          <canvas key={`${n}-${k}`} className="un34e-anillo" style={{ "--k": n - 1 - k, "--g": k % 2 ? 1 : -1 }} />
        ))}
      </div>
      {cresta && [0, 1, 2].map((k) => <canvas key={`a${k}`} className="un34e-tira arriba" style={{ "--k": k }} />)}
      {fleco && [0, 1, 2].map((k) => <canvas key={`b${k}`} className="un34e-tira abajo" data-abajo="" style={{ "--k": k }} />)}
    </div>
  );
});
