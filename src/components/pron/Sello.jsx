// Sello de cinabrio que se estampa: 印 sílaba dominada, 好 bien dicho. `quieto`: ya estaba puesto, sin golpe.
export function Sello({ texto = "印", quieto = false, className = "" }) {
  return (
    <span className={`vz34-pr-sello${quieto ? " is-quieto" : ""} ${className}`} aria-hidden="true" translate="no">
      {texto}
    </span>
  );
}
