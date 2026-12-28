// ?lento=1 en la dirección de la página: versión con las pausas de lectura (ver pausas.js y pausas-guion.js). Sin él, los relojes son los de siempre.
export const LENTO = new URLSearchParams(location.search).has("lento");
