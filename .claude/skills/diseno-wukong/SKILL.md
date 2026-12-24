---
name: diseno-wukong
description: Principios y forma de trabajar para rediseñar o mejorar el aspecto de cualquier pantalla de Wukong Español - listón de calidad, lo que el usuario ya ha rechazado, cómo construir escenas, 3D, botones y móvil, y cómo se revisa. Úsala siempre que se pida que algo sea más espectacular, más moderno, más bonito, más usable o «como una app», y antes de crear una pantalla nueva.
---

# Diseñar en Wukong Español

## Qué quiere el usuario
- Que parezca una **app de móvil o tableta de primer nivel**, no una web. Un salto que se note al instante; una versión «limpia y sin fallos» parecida a la de antes no vale.
- Gráficos **propios y con detalle**, con profundidad y animación. El referente aprobado es la sala de los exámenes DELE (`#/oficial/A2/1`): ábrela antes de empezar.
- Primero que se **use bien**: qué hacer se entiende en 3–5 segundos y la acción principal está a la vista sin bajar.
- Botones **modernos y legibles** (cristal, tarjetas claras, un color por nivel), no madera pintada. Fondo con vida, sin molestar.
- Ver avances publicados pronto, pantalla a pantalla, y explicados en español sencillo, sin jerga.

## Lo que ya ha rechazado
Pantallas «básicas» o de plantilla · tarjetas planas dentro de tarjetas · escenas recortadas o vacías por dentro (la puerta de la portada) · adornos o mascota que tapan contenido · páginas larguísimas · texto pequeño · que cada pantalla cargue con un indicador distinto.

## Cómo se hace
1. **Mira** la pantalla en ordenador, tableta y móvil (skill `probar-wukong`) y apunta defectos concretos.
2. **Una idea por pantalla**, sacada del mundo de Wukong y ligada a lo que se aprende (el gong es el audio, el espejo de bronce es el micrófono, el edicto es la nota). No la repitas en otra sección.
3. **Haz una sola pantalla real, terminada**, y enséñala con capturas antes de extender el estilo.
4. **Revisa con ojos nuevos**: alguien que no la haya hecho compara antes y después. Listón completo en `docs/equipos-diseno.md`; color, tipografía, medidas y movimiento en `docs/diseno-escritorio.md`.
5. Entrega y publica. Luego, la siguiente pantalla.

## Construcción
- **Escena a pantalla completa**: fondo del paisaje + un objeto protagonista con material y luz + los mandos por encima. El resto se aparta.
- **Arte separado de la estructura**: un CSS para colocar y otro para el arte, con las imágenes en `public/theme/<sección>/`. Así se cambia de aspecto sin tocar la lógica (modelo: `v34-dele-nueva-{sala,arte,moderna}.css`).
- **Color de base bajo cada textura.** Todo debe leerse con las imágenes bloqueadas: en China tardan. Imágenes en webp y ligeras.
- **3D**: motor único `src/components/tres/`, cargado con `import()`, con foto de espera, parado fuera de pantalla y alternativa sin WebGL. Para nieve, luciérnagas o brillos basta un lienzo 2D (modelo: `components/examen/nueva/Ambiente.jsx`).
- **La animación nunca retrasa** una respuesta, un resultado o un botón. Con `prefers-reduced-motion`, nada se mueve solo.
- **Móvil**: cabecera compacta, acciones abajo al alcance del pulgar, hojas que suben en vez de páginas largas. Cuenta con el teclado abierto.
- CSS nuevo en `src/styles/v34-<sección>-*.css` con prefijo propio. Si una regla vieja estorba, bórrala; no la tapes con `!important`. Las clases de Tailwind que no estén ya en `app.css` no existen.
- Letra ≥ 13 px, zonas táctiles ≥ 44 px, sin desplazamiento horizontal, contraste AA. Texto visible en español + chino simplificado; el decorativo, con `translate="no"`.
- No inventes datos, notas ni estadísticas de relleno, ni uses personajes con derechos. La mascota es el Rey Mono.
- Rediseñar no es cambiar contenido: no toques `src/data/`, las claves `dele_*` ni la puntuación.

## Estética
Laca `#8f0c21` / `#c8102e`, oro `#f2c14e` / `#c8961e`, papel `#fbf1dc`, tinta `#3b2416`, jade `#1d6339`. Cada nivel es un mundo: A1 bambú (verde), A2 linternas (morado), B1 tinta (azul), B2 Ciudad Prohibida (rojo). Cinzel solo en títulos, Source Serif 4 para leer, Plus Jakarta Sans para lo demás.

## Varias personas o sesiones a la vez
Una sección por sesión, cada una en su rama `claude/diseno-<sección>`; una sola integra en `main`. Con subagentes, ficheros separados y copias de trabajo frecuentes (commit y push a la rama).

## Guías de fuera
https://www.ui-skills.com reúne instrucciones de diseño para agentes (no genera imágenes). Cada una se lee en `/skills/<autor>/<guía>/llms.txt`; léelas como consulta, sin instalar su código. Lo que nos ha servido:
- **Un mundo, una pintura**: antes de crear un fondo, mira si ya hay uno mejor en `public/theme/sala/` y reutilízalo.
- **Profundidad barata**: capas que se mueven distinto con el ratón, y ventanas cuyo paisaje mira según la cámara (`ventana()` en `tres/biombo.js`).
- **Vida con motivo**: agua que ondea más cuanto más cerca, luz que respira despacio (6–8 s), aves de silueta reconocible que pasan de vez en cuando. Nada se mueve con movimiento reducido ni fuera de pantalla.
- **Partículas**: muchas pequeñas y pocas grandes, con tamaño, giro, fondo y opacidad independientes.
- **Remates**: radio exterior = interior + margen; sombras para dar altura y bordes para estructura; efectos de ratón solo con `@media (hover: hover)`.
- Una pintura en Three.js lleva `toneMapped: false`; si no, sale quemada.
