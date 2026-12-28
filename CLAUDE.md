# Wukong Español (antes AI Español) · contexto para Claude Code

App web (PWA) para que estudiantes chinos aprendan español y preparen el DELE A1–B2. Explicaciones en español + chino simplificado.

## Qué leer según la tarea (no leas todo)
| Tarea | Lee |
|---|---|
| Cambiar el aspecto de una pantalla | skill `diseno-wukong` |
| Comprobar un cambio en el navegador | skill `probar-wukong` |
| Publicar en la web | skill `desplegar` |
| Dónde está cada dato, formatos y trampas | skill `ai-espanol-contexto` |
| Contenido de unidades · exámenes nuevos · voces · revisar datos | skills `generador-unidad` · `generador-examenes-dele` · `voz` · `validador-contenido` |

Fichas por sección, en `.claude/skills/ai-espanol-contexto/references/`. Abre solo la de la sección que vayas a tocar:
- `dele.md`: exámenes oficiales y de práctica, sala nueva, audio que se ilumina.
- `impresion.md`: PDF de exámenes, cuadernos y deberes.
- `unidades.md`: unidades, clases y guía.
- `pronunciacion.md`: el valle del eco, letras talladas, mapa de sonidos y micrófono.
- `juegos.md`: centro de juegos, Palacio de las palabras, portadas.
- `diccionario.md`: la botica (búsqueda, ficha, figuritas de los temas y su arte en Blender).
- `marco-y-3d.md`: menú, barra, portada, acceso, bienvenida, esperas y piezas 3D.
- `idiomas-ia-y-progreso.md`: traducciones, límite de IA, progreso en la cuenta.

Al terminar un cambio que otro necesite conocer, actualiza la ficha de su sección, no este fichero. Aquí solo va lo que vale para todo.

## Comandos
- `npm install` · `npm run dev` (Vite, http://localhost:5173) · `npm run build` (sale en `dist/`)
- Sin login, solo en local: `VITE_SIN_CLERK=1 npx vite --port 5190 --host 127.0.0.1`. Progreso y sincronización: `npm run test:sync`.
- Deploy: cada push a `main` compila y sube solo `dist/` al repositorio público `wukong-espanol`, que sirve GitHub Pages (`.github/workflows/deploy.yml`). URL: https://sergibauli.github.io/wukong-espanol/
- Vídeo promocional de Douyin: proyecto aparte en `promo-douyin/` (Three.js + Chromium + ffmpeg). Cómo continuarlo en `promo-douyin/README.md`.

## Arquitectura
- React 19 + React Router 7 (**HashRouter**, rutas `#/...`) + Clerk (login) + lucide-react (iconos `XxxIcon`). Vite 7, `base: './'`.
- `src/App.jsx`: todas las rutas (páginas con `React.lazy`), layout, `RequireAuth`, `ErrorBoundary`.
- `src/lib/`: `auth.jsx` (useAppAuth), `i18n.jsx` (useLanguage, ES/中文), `progress.js` (progreso de módulos), `srs.js` (repaso espaciado), `favorites.js`, `sound.jsx`, `aiTutor.js` + `ai-generator.js` (DeepSeek), loaders de exámenes.
- `src/data/`: contenido (80 módulos + `plus/` con lectura, errores típicos y banco de examen por módulo; `modulos/catalog.json` = índice ligero, se regenera con `node scripts/build-catalog.mjs`; exámenes, 80 modelos oficiales DELE, diccionarios ES–ZH). Son ficheros grandes: no los leas enteros, busca con grep.
- `src/pages/` (juegos en `juegos/`, DELE en `dele/`, pestañas de módulo en `modulo/`).
- Estilos: `src/styles/app.css` es Tailwind 3 **ya compilado** (no hay config de Tailwind; solo funcionan las clases que ya existen en ese CSS). Al compilar, `scripts/vite-purga-tailwind.mjs` quita de él las reglas cuyas clases no aparecen en `src/` (246 → 58 KB); si formas una clase por partes en tiempo de ejecución, añádela a `SIEMPRE`. Fuentes (Cinzel, Unbounded, Plus Jakarta Sans, JetBrains Mono, Source Serif 4) servidas desde `public/fuentes/` (Google Fonts no carga en China). `src/styles/overrides.css` = ajustes de diseño. `public/overrides.js` = parches DOM heredados (a eliminar).

## Ojo
- **Dos repositorios** (`docs/dos-repositorios.md`): el código está en `sergibauli/wukong-espanol-codigo` (privado). `sergibauli/wukong-espanol` es **público** y solo lleva la web compilada: nunca hagas push ahí. Si `git remote get-url origin` no acaba en `-codigo`, cámbialo antes de enviar nada.
- Todo lo que haya en `public/` y en el paquete se puede descargar desde la web: ahí no van notas, fuentes de trabajo ni claves. La web no puede pasar de 1 GB (va por ~900 MB; lo vigila `scripts/publicar/revisar-dist.mjs`).
- Código recuperado por descompilación: dentro de las páginas los nombres de variables son genéricos (`i`, `t`, `setU`). Renómbralos al tocar cada fichero.
- La IA usa la clave de DeepSeek de cada alumno (`src/lib/apiIA.js`, botón «API IA» de la barra): no pongas ninguna clave en el código ni en el Worker. Sigue habiendo un admin local en el frontend: ver `ANALISIS.md`. La contraseña de administración y de descargas en PDF NUNCA va en texto plano: solo su huella PBKDF2 en `src/lib/claveDescargas.js` (nueva huella con `CLAVE=… node scripts/huella-clave.mjs`) y, en el Worker, el secreto `DOWNLOAD_PASSWORD`. No añadas más secretos al código; usa variables `VITE_*` y un backend/proxy.
- Puede haber otras sesiones trabajando a la vez: antes de publicar, `git fetch` y une `origin/main`. Nunca `push --force`.
- No cambies nombres ni forma de las claves `dele_*` de localStorage: ahí está el progreso de los alumnos.
- No gastes IA real en pruebas ni lances `scripts/traducir.mjs` (de pago) sin que el usuario lo pida.
- Antes de dar algo por terminado: `npm run build` sin errores y prueba la ruta afectada en el navegador.
