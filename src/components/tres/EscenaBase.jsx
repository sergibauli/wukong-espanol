// v30 · Une un objeto 3D (función `crear`) con el DOM: tamaño, visibilidad, puntero, teclado y limpieza.
// crear(vista, valores) → { escena, camara, actualizar(valores), paso(dt) → ¿sigue moviéndose?, puntero?, arrastre?, tecla?, pulsar?, redim? }
import * as React from "react";
import { limpiar, soltarMotor, tomarMotor } from "./motor.js";

export default function EscenaBase({ crear, valores, raiz, mando, quieto, alPasar, alListo, alFallar }) {
  const refCanvas = React.useRef(null);
  const refVista = React.useRef(null);
  const ultimos = React.useRef(valores);
  ultimos.current = valores;
  const refPasar = React.useRef(null);
  refPasar.current = alPasar;

  React.useEffect(() => {
    const canvas = refCanvas.current, caja = raiz.current;
    let motor, vista, muerta = false, creada = null;
    try {
      motor = tomarMotor();
    } catch (e) {
      alFallar?.(e);
      return;
    }
    vista = {
      canvas, ctx: canvas.getContext("2d"), motor, quieto, tope: 2, visible: false, sucia: true, escena: null, camara: null,
      paso: () => false,
      alPasar: (d) => refPasar.current?.(d),
      repintar() { this.sucia = true; motor.seguir(performance.now()); },
      get muerta() { return muerta; },
    };
    refVista.current = vista;

    const medir = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(vista.tope, window.devicePixelRatio || 1);
      const W = Math.round(w * dpr), H = Math.round(h * dpr);
      vista.px = Math.min(W, H);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      if (creada) {
        creada.camara.aspect = W / H;
        creada.redim?.(W, H);
        creada.camara.updateProjectionMatrix();
        // repinta en el acto: cambiar el tamaño de un canvas lo borra y se vería un parpadeo
        if (vista.lista && !motor.perdido) motor.pintar(vista);
        vista.repintar();
      }
    };
    medir();
    // la escena puede bajar su nitidez si el aparato no llega: vista.nitidez(1.4)
    vista.nitidez = (tope) => { vista.tope = tope; medir(); };

    const ro = new ResizeObserver(medir);
    ro.observe(caja);
    const io = new IntersectionObserver(([e]) => { vista.visible = e.isIntersecting; if (e.isIntersecting) { vista.sucia = true; motor.pedir(); } }, { rootMargin: "40px" });

    // --- entrada: puntero y arrastre ---
    let ini = null, movido = false;
    const rel = (e) => {
      const b = caja.getBoundingClientRect();
      return [((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1];
    };
    const mover = (e) => {
      if (!creada || quieto) return;
      if (ini && e.pointerId === ini.id) {
        const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
        if (!movido && Math.hypot(dx, dy) > 6) {
          movido = true;
          caja.setPointerCapture?.(e.pointerId);
          creada.arrastre?.("inicio", 0, 0);
        }
        if (movido) {
          creada.arrastre?.("mueve", e.clientX - ini.ux, e.clientY - ini.uy, Math.max(1, e.timeStamp - ini.t), caja.clientWidth);
          motor.pedir();
        }
        ini.ux = e.clientX; ini.uy = e.clientY; ini.t = e.timeStamp;
      } else if (e.pointerType !== "touch") {
        creada.puntero?.(...rel(e));
        motor.pedir();
      }
    };
    const bajar = (e) => {
      movido = false;
      if (e.button) return;
      ini = { id: e.pointerId, x: e.clientX, y: e.clientY, ux: e.clientX, uy: e.clientY, t: e.timeStamp };
    };
    const subir = (e) => {
      if (ini && movido) { creada?.arrastre?.("fin", 0, 0, Math.max(1, e.timeStamp - ini.t)); motor.pedir(); }
      ini = null;
    };
    const salir = () => { if (!ini) { creada?.puntero?.(0, 0); motor.pedir(); } };
    // tras un arrastre, el clic que llega detrás no cuenta como pulsación
    const clic = (e) => { if (movido && e.detail) { e.stopImmediatePropagation(); e.preventDefault(); movido = false; } };
    caja.addEventListener("pointermove", mover);
    caja.addEventListener("pointerdown", bajar);
    caja.addEventListener("pointerup", subir);
    caja.addEventListener("pointercancel", subir);
    caja.addEventListener("pointerleave", salir);
    caja.addEventListener("click", clic, true);

    if (mando) mando.current = {
      pulsar: () => { creada?.pulsar?.(); motor.pedir(); },
      tecla: (k) => { const r = !quieto && creada?.tecla?.(k); if (r) motor.pedir(); return !!r; },
    };

    const listo = (async () => {
      creada = await crear(vista, ultimos.current);
      if (muerta) return;
      vista.escena = creada.escena;
      vista.camara = creada.camara;
      motor.poner(vista);
      medir();
      creada.actualizar(ultimos.current, true);
      vista.alCambiar = (v) => { creada.actualizar(v, false); motor.pedir(); };
      if (creada.camara && !motor.perdido) await motor.renderer.compileAsync(creada.escena, creada.camara);
      if (muerta) return;
      vista.paso = creada.paso;
      vista.pintada = () => { vista.pintada = null; vista.lista = true; alListo?.(); };
      io.observe(caja);
      creada.despues?.();
    })();
    listo.catch((e) => { if (!muerta) alFallar?.(e); });

    return () => {
      muerta = true;
      ro.disconnect();
      io.disconnect();
      caja.removeEventListener("pointermove", mover);
      caja.removeEventListener("pointerdown", bajar);
      caja.removeEventListener("pointerup", subir);
      caja.removeEventListener("pointercancel", subir);
      caja.removeEventListener("pointerleave", salir);
      caja.removeEventListener("click", clic, true);
      if (mando) mando.current = null;
      motor.quitar(vista);
      // si aún se estaba construyendo o compilando, se limpia al terminar (three falla si se tira un material a medio compilar)
      listo.catch(() => {}).then(() => {
        if (creada) { creada.fuera?.(); limpiar(creada.escena); }
        soltarMotor();
      });
    };
    // el objeto se crea una vez; los cambios de valores entran por `actualizar`
  }, [crear, quieto]);

  const firma = JSON.stringify(valores);
  React.useEffect(() => {
    const vista = refVista.current;
    vista?.alCambiar?.(ultimos.current);
    if (vista?.lista) vista.motor.pedir(); // la respuesta a un cambio, a toda velocidad
  }, [firma]);

  return <canvas ref={refCanvas} className="tres-lienzo" aria-hidden="true" />;
}
