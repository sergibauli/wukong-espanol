// v34 · Cielo del viaje: de la mañana del valle a las estrellas del templo, según lo alto que se esté (--alt de 0 a 1).
import * as React from "react";
import "../../../styles/v34-juegos-viaje.css";

export const Cielo = React.forwardRef(function Cielo(_, ref) {
  return (
    <div className="vj-cielo" ref={ref} aria-hidden="true">
      <i className="vj-cielo__noche" /><i className="vj-cielo__lejos" /><i className="vj-cielo__tarde" /><i className="vj-cielo__estrellas" />
      <i className="vj-cielo__valle" />
    </div>
  );
});

/** Entrada del juego: el vídeo de la torre entre nubes (del dueño de la app, en bucle). Con movimiento reducido o si no arranca, su primer cuadro. */
const ANCHA = "(min-width: 1024px), (orientation: landscape) and (max-height: 520px)";
export function MundoViaje() {
  const [ancha, setAncha] = React.useState(() => matchMedia(ANCHA).matches), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, video = React.useRef(null);
  React.useEffect(() => { const m = matchMedia(ANCHA), f = () => setAncha(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  React.useEffect(() => { const v = video.current; if (v) { v.muted = true; v.play().catch(() => {}); } }, [ancha]);
  // Mientras se elige la unidad se va trayendo la montaña de la partida
  React.useEffect(() => { const t = setTimeout(() => import("./montana.js").catch(() => {}), 1500); return () => clearTimeout(t); }, []);
  const n = `./juegos/viaje/portada${ancha ? "" : "-movil"}`;
  return (
    <div className="vj-mundo" aria-hidden="true">
      {quieto ? <img src={`${n}.webp`} alt="" /> : <video key={n} ref={video} src={`${n}.mp4`} poster={`${n}.webp`} autoPlay muted loop playsInline disablePictureInPicture disableRemotePlayback tabIndex={-1} />}
    </div>
  );
}
