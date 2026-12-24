# Wukong Español en PC, Mac y tableta: dirección de diseño

Objetivo: que en ordenador y tableta se use como una **aplicación**, no como una página web. El teléfono (`html.app-nativa` o < 768 px) no cambia.

## Idea
**El escritorio de un erudito imperial.** Una mesa de trabajo ordenada: el mueble (menú y barra) es laca oscura y callada; lo que se estudia está sobre el papel, iluminado. La riqueza se concentra en **un solo objeto por pantalla** (la escena de la ruta, el medallón de la unidad, el templo, el libro…). Todo lo demás se aparta.

## Tamaños
| Modo | Ancho | Marco |
|---|---|---|
| Tableta vertical | 768–1023 px | carril de iconos a la izquierda (76 px), sin barra inferior de teléfono |
| Tableta apaisada y portátil | 1024–1439 px | menú lateral de 232 px, plegable a 76 px |
| Escritorio | ≥ 1440 px | igual, con panel secundario donde aporte |

Solo se escribe CSS dentro de `@media (min-width: 768px)` y bajo `html:not(.app-nativa)`. El scroll sigue siendo el de la ventana (la ruta depende de ello).

## Reglas
1. **Un solo oro.** El botón dorado o de laca lleno es para la acción principal de la pantalla: una. Lo demás, contorno o texto.
2. **El contenido empieza arriba.** Cabecera de sección ≤ 220 px de alto en 1440×900 (la unidad y el templo, ≤ 340 px). En la primera pantalla se ve ya lo que el alumno ha venido a hacer.
3. **Menos marcos.** Nada de tarjeta dentro de tarjeta ni doble filete salvo en el objeto protagonista. Separar con espacio y tono.
4. **Jerarquía de radios:** paneles 20 px, tarjetas 14 px, controles 10 px. Sombra solo en lo que flota.
5. **Tipografía:** Cinzel solo en el título de la pantalla y en números de honor; Plus Jakarta Sans en todo lo demás; textos de lectura en Source Serif 4. Nada por debajo de 13 px. Frases en minúscula normal, no TODO EN MAYÚSCULAS.
6. **Comportamiento de app:** foco de teclado visible, flechas/Enter en listas, estados hover/pulsado/seleccionado propios, cambios de estado sin saltos de página, dos paneles (lista + detalle) cuando hay sitio, selección de texto solo en contenido.
7. **Nada tapa el contenido.** Ni la mascota, ni avisos, ni adornos de temporada.

## Color
Laca `#8f0c21` · laca viva `#c8102e` · laca noche `#3a0a12` (mueble) · oro `#f2c14e` / `#c8961e` · papel `#fbf1dc` · tinta `#3b2416` · jade `#1d6339` (éxito).

## Movimiento
- Respuesta a la mano: 120–180 ms. Cambio de panel: 240–320 ms, `cubic-bezier(.2,.8,.2,1)`.
- Una sola entrada orquestada por pantalla. Nada de aparecer-y-subir en cada tarjeta.
- Profundidad 3D (CSS `perspective` o Three.js) solo en el objeto protagonista, y que responda al puntero, al dedo o al arrastre: que se note que es un objeto.
- `prefers-reduced-motion`: sin movimiento ambiental ni 3D animado. Fuera de pantalla o con la pestaña oculta, todo parado.

## 3D
Three.js ya es dependencia. Se carga con `import()` solo cuando la escena entra en pantalla, un único `WebGLRenderer` por pantalla, DPR ≤ 2, pausa con `IntersectionObserver` y `visibilitychange`, `dispose()` al desmontar. Si no hay WebGL, se ve la imagen que había.

## Mínimos
Español + chino simplificado en todo texto visible. Contraste AA. Objetivos ≥ 44 px en táctil. Sin scroll horizontal. CSS nuevo en `src/styles/v30-*.css` con prefijo propio.
