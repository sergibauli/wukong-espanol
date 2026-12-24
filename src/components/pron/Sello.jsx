// Sello de cinabrio que se estampa: 印 sílaba dominada, 好 bien dicho. `quieto`: ya estaba puesto, sin golpe.
// `propio`: lo dice el alumno, no el reconocimiento de voz: solo el contorno y «自评».
export function Sello({ texto = "印", quieto = false, propio = false, className = "" }) {
  return (
    <span className={`vz34-pr-sello${quieto ? " is-quieto" : ""}${propio ? " is-propio" : ""} ${className}`} aria-hidden="true" translate="no">
      {texto}
      {propio && <small>自评</small>}
    </span>
  );
}
