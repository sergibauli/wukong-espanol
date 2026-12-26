// Preparar los sombreadores de una escena 3D sin parar la página.
// El primer render() de una escena obliga a esperar a que la tarjeta gráfica los compile todos (de 0,3 s a varios segundos en
// un móvil), y la página no responde. Aquí se piden, la gráfica los hace por su lado y se pregunta cada poco si ya están.
// No se usa renderer.compileAsync: si se sale del juego a medias, falla con un error sin controlar.
const lista = (p) => !p.isReady || p.isReady();

/**
 * Promesa que se cumple cuando la escena se puede pintar sin espera (o a los `tope` ms, pase lo que pase).
 * `destino`: lienzo intermedio en el que se pintará, si lo hay; los sombreadores para él son distintos de los de pantalla.
 */
export function prepararEscena(renderer, escena, camara, { destino = null, tope = 4000 } = {}) {
  const antes = renderer.getRenderTarget();
  try {
    renderer.setRenderTarget(destino);
    renderer.compile(escena, camara);
  } catch (e) {
    console.warn("Sombreadores sin preparar:", e); // se compilarán al pintar, como siempre
    return Promise.resolve();
  } finally {
    renderer.setRenderTarget(antes);
  }
  const fin = performance.now() + tope, vistos = new Set();
  return new Promise((ok) => {
    (function mira() {
      const pausa = performance.now() + 8;
      let faltan = 0;
      for (const p of [...renderer.info.programs]) {
        if (vistos.has(p)) continue;
        if (performance.now() > pausa || !lista(p)) { faltan++; continue; }
        vistos.add(p);
        // Lo que haría el primer render() con todos seguidos; así, de uno en uno, también va a trozos donde no se puede preguntar
        try { p.getUniforms(); } catch { /* se ha salido del juego a medias */ }
      }
      if (!faltan || performance.now() > fin) ok();
      else setTimeout(mira, 8);
    })();
  });
}

/**
 * Cierre de un juego 3D, después de renderer.dispose(). Eso no cierra el contexto de la tarjeta gráfica: quedaba uno abierto por
 * partida y, al pasar de 8-16, el navegador mata los más viejos. Además three.js recuerda cada lienzo desde una textura común, y
 * el lienzo sujetaba en memoria la pantalla entera ya cerrada: se separa de ella.
 * Solo si el lienzo ya no está en la página: si el juego vuelve a empezar sobre el mismo, hace falta vivo.
 */
export function soltarContexto(renderer) {
  setTimeout(() => {
    const lienzo = renderer.domElement;
    if (lienzo.isConnected) return;
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
    lienzo.remove();
  }, 0);
}
