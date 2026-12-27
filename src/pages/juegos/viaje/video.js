// Vídeos que se pintan dentro del 3D (cine.js y campo.js): sin sonido y sin que el navegador los abra a pantalla completa.
export const video = (base, n, bucle) => {
  const v = document.createElement("video"); v.muted = v.defaultMuted = v.playsInline = true; v.loop = bucle; v.preload = "auto"; v.crossOrigin = "anonymous"; for (const a of ["muted", "playsinline", "webkit-playsinline"]) v.setAttribute(a, ""); v.setAttribute("x5-video-player-type", "h5-page");
  v.src = `${base}juegos/viaje/cine-${n}.mp4`; return v;
};
/** Arranca el vídeo en silencio para saber si de verdad corre aquí (ahorro de batería, navegadores que lo secuestran…). */
export const probar = (v) => new Promise((ok, mal) => { v.addEventListener("error", mal, { once: true }); const mira = () => { if (v.currentTime > 0.04) { v.removeEventListener("timeupdate", mira); v.pause(); v.currentTime = 0; ok(); } }; v.addEventListener("timeupdate", mira); v.play().catch(mal); });
