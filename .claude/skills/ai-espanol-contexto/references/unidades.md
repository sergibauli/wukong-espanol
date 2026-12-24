# Unidades, clases y guía

- Clases (sesiones de 50–60 min dentro de cada unidad): `node scripts/build-clases.mjs` regenera `src/data/modulos/clases.json` (reparto determinista de teoría, vocabulario, diálogos, ejercicios y plus). Ejecútalo tras cambiar el contenido de una unidad o añadir unidades.
- Clases: `src/lib/clases.js` (`clasesDe`, `moduloDeClase(mod, n)` = mismo módulo filtrado a la clase n, `plusDeClase`, `progresoUnidad`). Unidad `#/modulos/modulo-N?clase=K`; progreso por clase en `dele_class_progress` (`modulo-N#cK`); la clase 1 usa los ids de lección de siempre (`mN-lI`), las demás `mN-cK-lI`.
- En la guía de cada unidad, el botón «Traducción» muestra la explicación completa debajo, en el idioma de ayuda (`TraduccionGuia` en `UnitPage.jsx`).
