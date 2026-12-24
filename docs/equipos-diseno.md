# Equipos de diseño v34: encargo común

Objetivo del usuario: que Wukong Español, siendo una web, **se vea y se use como una app de móvil o de tableta de primer nivel**, con gráficos propios, muy detallados, y animación 3D. Mejora espectacular, tanto visual como de usabilidad. Lo que no llega al listón no se publica.

Lee antes `CLAUDE.md` y `docs/diseno-escritorio.md` (color, tipografía, movimiento, reglas del 3D). Este documento añade; si algo choca, manda este.

**Corregir defectos es el suelo, no la meta.** El usuario pide que el salto de calidad en visualización y gráficos sea impresionante: quien abra la pantalla tiene que notar al instante que es otra app. Una versión «limpia y sin fallos» pero parecida a la de antes no se entrega.

## Cómo trabaja cada equipo
Una sesión por equipo, con su rama. Quien dirige la sesión es director/a de arte: decide el concepto, reparte entre subagentes, revisa y no da por bueno lo que no pasa el listón.

1. **Mirar.** Capturas de tus rutas en los tres tamaños con `node scripts/calidad/capturas.cjs` y léelas con ojos de alumno. Lista de defectos concretos (qué se corta, qué tapa, qué está vacío, qué parece plantilla).
2. **Concepto.** Una idea por pantalla, propia de esa pantalla y sacada del mundo de Wukong, no intercambiable con otra. Un solo objeto protagonista en 3D; el resto, al servicio del estudio.
3. **Construir.** Subagentes con ficheros separados (p. ej. objeto 3D / maquetación / microinteracción). Como mucho 3 a la vez.
4. **Revisar.** Un subagente nuevo, que no haya construido nada, recibe solo las capturas de antes y después y la tabla del listón, y puntúa. Se corrige y se repite; máximo 3 vueltas.
5. **Entregar.** Con todo en verde: commit y push a la rama del equipo **pantalla a pantalla** (no esperes a tenerlas todas) y mensaje a la sesión coordinadora. Nadie más que la coordinadora toca `main`.

## Listón (todo obligatorio)
| Qué | Cómo se mide |
|---|---|
| Salto impresionante: al ver antes y después sin explicación, se nota otra categoría de producto (≥ 9/10) | revisor/a independiente sobre las capturas |
| Momento memorable propio de la pantalla, en 3D o animado, fluido y ligado a lo que se aprende | vídeo o secuencia de capturas |
| Visual ≥ 8/10 en concepto, detalle, composición, color y tipografía | revisor/a independiente sobre las capturas |
| Mejora evidente frente a «antes» en los tres tamaños | misma revisión, lado a lado |
| Uso ≥ 8/10: la acción principal se ve sin hacer scroll y se entiende en 5 s | misma revisión |
| Parece app: barra o cabecera compacta, hojas y paneles en vez de páginas largas, transiciones entre estados, respuesta a la pulsación | misma revisión |
| Sin scroll horizontal, sin errores de consola, texto ≥ 13 px, objetivos táctiles ≥ 44 px | `capturas.cjs` |
| Contraste AA, foco visible, teclado, `prefers-reduced-motion` | comprobado a mano |
| Nada de lo que funcionaba se ha perdido | recorrer la pantalla de principio a fin en el navegador |
| `npm run build` sin errores | orden |

## Reglas técnicas
- **3D:** usa el motor único `src/components/tres/` (`motor.js`, `Objeto`), con `import()` diferido, alternativa sin WebGL y pausa fuera de pantalla. Prohibido otro `WebGLRenderer` salvo en juegos a pantalla completa. Geometría y texturas por código; nada descargado de terceros ni personajes con derechos.
- El móvil ahora **sí** entra en el encargo (en `diseno-escritorio.md` no cambiaba). `html.app-nativa` debe seguir funcionando.
- CSS nuevo en `src/styles/v34-<equipo>-*.css`, con prefijo de clase propio. Si una regla antigua estorba, bórrala; no la tapes con `!important`.
- **Ficheros compartidos** (`App.jsx`, `main.jsx`, `overrides.css`, `components/layout/`, `components/tres/motor.js`, `components/tres/index.jsx`): solo cambios mínimos y añadidos, en un commit aparte.
- **Transición entre pantallas: ya la pone el marco** (`src/lib/transicionPantallas.js`; la pantalla nueva crece desde la tarjeta tocada). No añadas otra animación de entrada a la pantalla completa ni otro `view-transition-name` en el contenedor raíz. Las tarjetas que navegan son `<a>`, `<button>` o `role="button"`.
- No tocar contenido (`src/data/`), progreso (`src/lib/sync*`), acceso ni secretos. Las claves `dele_*` de localStorage no cambian de nombre ni de forma.
- Textos visibles en español + chino simplificado. Sin emojis como iconos principales. Nada de texto decorativo que no informe.
- Nada inventado: ni notas, ni alumnos, ni estadísticas de relleno.

## Arrancar
```
npm ci
VITE_SIN_CLERK=1 npx vite --port 5190 --host 127.0.0.1    # entra sin login (solo en local)
node scripts/calidad/capturas.cjs --salida /ruta/fuera/del/repo ruta=/ruta unidad=/modulos/modulo-3
```
Las capturas no se suben al repo.

## Equipos
Coordinación e integración en `main`: rama `claude/charming-keller-9uofex`.

| Rama | Secciones |
|---|---|
| `claude/diseno-ruta` | Ruta |
| `claude/diseno-unidades` | Unidades, unidad, lecciones, mono flotante |
| `claude/diseno-dele` | DELE, exámenes, diagnóstico, Mi progreso, campus |
| `claude/diseno-juegos-palabras` | Centro de juegos, selector de unidad, juegos de palabras |
| `claude/diseno-juegos-tablero` | Juegos de tablero, cartas y acción |
| `claude/diseno-recursos` | Gramática, consejos, ayudas, ajustes, vídeos, TV, generador, memoria |
| `claude/diseno-voz` | Pronunciación, audición, examinador, tutor, diccionario |
| `claude/diseno-marco` | Portada, acceso, marco de la app y transiciones |
