// Reloj común de los adornos que se mueven solos (seda, nieve, partículas, piezas 3D en reposo).
// Antes cada uno tenía su propio requestAnimationFrame a 60 y saltaba fotogramas: el navegador rehacía estilos y composición
// de toda la página en todos, también en los saltados. Aquí van juntos en el mismo fotograma, a unos 30 por segundo, y con
// presupuesto: si pintarlos (composición incluida) cuesta C ms, se descansa al menos 3·C, así que en un equipo lento los
// adornos bajan de ritmo y no se comen los toques ni el desplazamiento.
// Se usa igual que requestAnimationFrame: pedirLatido(fn) por cada fotograma, y soltarLatido(fn) para cancelar.
const RITMO = 33;
const ADELANTO = 13; // el temporizador vence un poco antes del fotograma que toca (pantallas de 60 Hz)

const pendientes = new Set();
let reloj = 0, cuadro = 0, coste = 0, ultimo = 0;

function programar() {
  if (reloj || cuadro || !pendientes.size) return;
  const espera = Math.min(400, Math.max(RITMO - ADELANTO, coste * 3)) - (performance.now() - ultimo);
  reloj = setTimeout(() => {
    reloj = 0;
    cuadro = requestAnimationFrame(tic);
  }, Math.max(0, espera));
}

function tic(ahora) {
  cuadro = 0;
  const inicio = performance.now(), ahoraToca = [...pendientes];
  pendientes.clear();
  for (const fn of ahoraToca) {
    try {
      fn(ahora);
    } catch (e) {
      console.warn("Adorno detenido:", e); // uno que falla no para a los demás
    }
  }
  // Esta tarea corre cuando el navegador ha terminado de componer el fotograma: ahí se sabe lo que ha costado de verdad
  setTimeout(() => {
    const ms = performance.now() - inicio;
    coste += (Math.min(200, ms) - coste) * 0.4;
    ultimo = performance.now();
    programar();
  }, 0);
}

export function pedirLatido(fn) {
  pendientes.add(fn);
  programar();
}
export function soltarLatido(fn) {
  pendientes.delete(fn);
}

/** ¿Pantalla de móvil o tableta? Ahí los adornos van a 30 imágenes por segundo; en PC, los que lucen más conservan 60. */
export const esMovilLigero = () => window.matchMedia("(max-width: 1023px)").matches;

/** Repite `fn` cada `cada` ms (la primera, a los `primera`) mientras la pestaña está a la vista. Devuelve cómo pararlo. */
export function cadaRato(cada, primera, fn) {
  let reloj = setTimeout(function vuelta() {
    if (!document.hidden) fn();
    reloj = setTimeout(vuelta, cada);
  }, primera);
  return () => clearTimeout(reloj);
}
