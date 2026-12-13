# Wukong Español (antes AI Español) · contexto para Claude Code

App web (PWA) para que estudiantes chinos aprendan español y preparen el DELE A1–B2. Explicaciones en español + chino simplificado.

## Comandos
- `npm install` · `npm run dev` (Vite, http://localhost:5173) · `npm run build` (sale en `dist/`)
- Audios de exámenes: voces de España por examen → skill `voz` (sección «Audios de los exámenes»).
- Cuaderno de la unidad en PDF: banda «Cuaderno de la unidad» en `UnitPage.jsx` → `components/impresion/BotonCuaderno.jsx` + `VistaCuaderno.jsx` (modelo en `cuadernoUnidad.js`, estilos `impresion-unidad.css`); toda la unidad o una clase. Las descargas en PDF (exámenes y cuadernos) piden contraseña (`PuertaDescarga.jsx`).
- Clases (sesiones de 50–60 min dentro de cada unidad): `node scripts/build-clases.mjs` regenera `src/data/modulos/clases.json` (reparto determinista de teoría, vocabulario, diálogos, ejercicios y plus). Ejecútalo tras cambiar el contenido de una unidad o añadir unidades.
- Juego «Palacio de las palabras» (`#/juegos/palacio-palabras`, antes Apalabrados; sin selector de unidad): acepta cualquier palabra de `public/palabras/es.txt.gz` (lista Letterpress CC0, ~590 000 formas; se carga al abrir el juego, Cache API; el Rey Mono busca en `src/lib/palacioMono.worker.js`). Regenerar: `node scripts/build-diccionario-palacio.mjs` (ver `public/palabras/README.md`). `node scripts/build-lexico-palacio.mjs` regenera `src/data/palacio-lexico.json` (traducciones al chino) tras cambiar unidades o diccionarios.
- Deploy: cada push a `main` construye y publica en GitHub Pages (`.github/workflows/deploy.yml`). URL: https://sergibauli.github.io/wukong-espanol/

- App Android (Capacitor 7, `android/`): el código va DENTRO del APK. `npm run build:app` (= `vite build --mode app` → `dist-app/`, `VITE_APP=1`, sin service worker + `scripts/copiar-publico-app.mjs`) y `npx cap sync android` (o `npm run android:sync`). Audios, TV y vídeo promocional no van en el APK: `urlMedia()` de `src/lib/rutaMedia.js` los pide a la web publicada (lista `PREFIJOS_REMOTOS`); úsalo en todo `src`/`<audio>`/`<video>` nuevo de esas carpetas. Cambios de código ⇒ APK nuevo (`android.yml` lo compila al tocar `src/**`). API nativa en `src/lib/capacitorNativo.js` (`compartir`, `programarRecordatorio`, `leerAjuste`/`guardarAjuste`, `useRed`). Iconos/bienvenida: `python3 scripts/generar-iconos-android.py`.
- Vídeo promocional de Douyin: proyecto aparte en `promo-douyin/` (Three.js + Chromium + ffmpeg). Cómo continuarlo en `promo-douyin/README.md`.

## Arquitectura
- React 19 + React Router 7 (**HashRouter**, rutas `#/...`) + Clerk (login) + lucide-react (iconos `XxxIcon`). Vite 7, `base: './'`.
- `src/App.jsx`: todas las rutas (páginas con `React.lazy`), layout, `RequireAuth`, `ErrorBoundary`.
- `src/lib/`: `auth.jsx` (useAppAuth), `i18n.jsx` (useLanguage, ES/中文), `progress.js` (progreso de módulos), `srs.js` (repaso espaciado), `favorites.js`, `sound.jsx`, `aiTutor.js` + `ai-generator.js` (DeepSeek), loaders de exámenes.
- `src/data/`: contenido (80 módulos + `plus/` con lectura, errores típicos y banco de examen por módulo; `modulos/catalog.json` = índice ligero, se regenera con `node scripts/build-catalog.mjs`; exámenes, 80 modelos oficiales DELE, diccionarios ES–ZH). Son ficheros grandes: no los leas enteros, busca con grep.
- `src/pages/` (juegos en `juegos/`, DELE en `dele/`, pestañas de módulo en `modulo/`).
- Estilos: `src/styles/app.css` es Tailwind 3 **ya compilado** (no hay config de Tailwind; solo funcionan las clases que ya existen en ese CSS). Al compilar, `scripts/vite-purga-tailwind.mjs` quita de él las reglas cuyas clases no aparecen en `src/` (246 → 58 KB); si formas una clase por partes en tiempo de ejecución, añádela a `SIEMPRE`. Fuentes (Cinzel, Unbounded, Plus Jakarta Sans, JetBrains Mono, Source Serif 4) servidas desde `public/fuentes/` (Google Fonts no carga en China). `src/styles/overrides.css` = ajustes de diseño. `public/overrides.js` = parches DOM heredados (a eliminar).
- Clases: `src/lib/clases.js` (`clasesDe`, `moduloDeClase(mod, n)` = mismo módulo filtrado a la clase n, `plusDeClase`, `progresoUnidad`). Unidad `#/modulos/modulo-N?clase=K`; progreso por clase en `dele_class_progress` (`modulo-N#cK`); la clase 1 usa los ids de lección de siempre (`mN-lI`), las demás `mN-cK-lI`.
- Persistencia: progreso en `localStorage` (claves `dele_*`) **y en la cuenta**: `src/lib/syncProgreso.js` intercepta localStorage y sincroniza con el Worker (`GET/PUT /progress`); qué claves y cómo se fusionan en `src/lib/syncReglas.js` y `docs/sincronizacion-progreso.md`. Una clave de progreso nueva hay que añadirla a `REGLAS`. Pruebas: `npm run test:sync`. Campus (clases, deberes, roles) en `src/lib/campus.jsx` → Worker `worker/` (KV + Clerk); sin `VITE_API_URL` va en modo demo local.
- Impresión de exámenes: `src/components/impresion/` (`BotonImprimir` «Imprimir / PDF · 打印 / PDF» → `VistaImpresion` con opciones; `modeloImpresion.js` convierte modelos de nivel, exámenes generados/de unidad y de práctica a un documento común; `paginaImpresion.jsx` = `@page` A4 con cabecera y pie). Estilos en `src/styles/impresion.css`.
- Diseño v3: clases `ui-*` de `src/styles/modern.css` para pantallas nuevas (Inicio, Campus, Generador de exámenes, Profesores).

## Idiomas de ayuda e IA (v11)
- El alumno elige el idioma de ayuda (中文, English, Français, Deutsch, Nederlands, Русский, 日本語) con `SelectorIdioma` (menú lateral, barra superior en móvil y portada). `src/lib/i18n.jsx` guarda `ayuda`; `src/lib/traductorDom.js` sustituye en el DOM los trozos en chino por ese idioma con los diccionarios `public/i18n/<idioma>/ui.json` (interfaz y títulos de unidades), `contenido.json` (datos de las secciones: exámenes, gramática, TV…) y `m<N>.json` (por unidad, con la teoría completa traducida). Lo que no está en el diccionario se queda en chino; los textos decorativos llevan `translate="no"`.
- Tras añadir o cambiar textos en chino: `node scripts/traducir.mjs` (DeepSeek, reanudable, solo traduce lo que falta). Sin DeepSeek: `--exportar DIR` deja lo pendiente en JSON y `--importar DIR` mezcla los `*.hecho.json` traducidos.
- En la guía de cada unidad, el botón «Traducción» muestra la explicación completa debajo, en el idioma de ayuda (`TraduccionGuia` en `UnitPage.jsx`).
- IA limitada a 5 usos por semana y alumno (`LIMITE_SEMANAL` en `deepseekClient.js`, `AI_WEEKLY` en el Worker). Una conversación con el tutor o el examinador cuenta como un uso (`usoConversacion`); el plan semanal automático de Mi DELE no cuenta. `CuotaIA` muestra lo que queda.
- DELE por nivel (`/oficial/A1…B2`): cada nivel es un mundo (bambú, linternas, tinta, Ciudad Prohibida) con escenario SVG (`components/dele/EscenasNivel.jsx`), partículas (`ParticulasNivel`) y tarjetas propias (`styles/dele-niveles.css`). Unidades usa los mismos mundos.

## Ojo
- Código recuperado por descompilación: dentro de las páginas los nombres de variables son genéricos (`i`, `t`, `setU`). Renómbralos al tocar cada fichero.
- Hay claves de DeepSeek y un admin local en el frontend: ver `ANALISIS.md`. La contraseña de administración y de descargas en PDF NUNCA va en texto plano: solo su huella PBKDF2 en `src/lib/claveDescargas.js` (nueva huella con `CLAVE=… node scripts/huella-clave.mjs`) y, en el Worker, el secreto `DOWNLOAD_PASSWORD`. No añadas más secretos al código; usa variables `VITE_*` y un backend/proxy.
- Antes de dar algo por terminado: `npm run build` sin errores y prueba la ruta afectada en el navegador.
