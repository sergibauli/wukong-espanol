# Pronunciación (`#/pronunciacion`) · «El valle del eco»
- Página: `src/pages/PronunciacionNuevaPage.jsx`. Ruta `?f=<familia>&s=<sílaba>`; sin parámetros empieza en las vocales.
- `src/components/pron/valle/`: `Escena.jsx` (une todo; lienzo plano de reserva), `mundo.js` (3D: fondo vivo, montañas, nubes, cascadas, hojas, faroles), `letras.js` (sílaba o palabra tallada; copia el sitio del `h2`, que queda transparente con `data-tallada`), `montes.js` (perfil de la voz; una sílaba = una montaña), `grabadora.js` (micrófono), `Tablilla.jsx` (consejo y resultado).
- `diagnostico.js` + `analisis.js`: juicio local, sin IA. El micrófono solo distingue bien el soplo de aire: b/p, d/t, g/k sin soplo dan `logro` («compara tú»), no `bien`.
- Al dominar una sílaba (`cumbre`) anochece: `uNoche` en `mundo.js` y `.es-noche` en el CSS. La cabeza (`voz/3d/boca.js`) se abre como una estatua solo la primera vez que se entra.
- `Sonidos.jsx` + `v35-mapa-sonidos.css`: el mapa de los sonidos, una isla por sala de `salas.js`. Con el mapa abierto, `.en-mapa` esconde los mandos y la cámara sube.
- Vocales: familia propia en `datos.js`, audio sacado de «sa, se, si, so, su» con `scripts/vocales-pron.py`. Las claves guardadas no cambian.
- Arte: `scripts/valle-arte/LEEME.md`. Las palabras inexistentes o mal escritas ya están corregidas en los datos (24-dic-2026); `existe()` queda como red de seguridad.
- Pruebas: en DEV, `window.__valle` y `window.__roto`. Si el servidor de Vite ya estaba abierto al añadir archivos a `public/`, reinícialo.
