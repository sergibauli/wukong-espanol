import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import trozosDatos from './scripts/vite-trozos-datos.mjs';
import precargaSecciones from './scripts/vite-precarga-secciones.mjs';
import purgaTailwind from './scripts/vite-purga-tailwind.mjs';
import arteViaje from './scripts/vite-arte-viaje.mjs';

// v21 · Service worker con Workbox (vite-plugin-pwa): precarga la interfaz y guarda en caché lo que se va usando
// (código de cada sección, imágenes, traducciones) para que la app abra al instante y funcione sin red.
// Mantiene el nombre service-worker.js para que los móviles que ya tienen la app instalada se actualicen solos.
const pwa = VitePWA({
  filename: 'service-worker.js',
  injectRegister: false,
  manifest: false,
  registerType: 'autoUpdate',
  workbox: {
    cleanupOutdatedCaches: true,
    skipWaiting: true,
    clientsClaim: true,
    navigateFallback: 'index.html',
    // theme/: solo las imágenes que el código pide por URL (las que usa el CSS van con hash en assets/ y se guardan al usarse);
    // antes 'theme/*.{webp,jpg}' precargaba ~1,3 MB de copias que nadie pedía (mapa, fondos de portadas antiguas…)
    globPatterns: ['index.html', 'assets/index-*.{js,css}', 'assets/*.css', 'icons/*.{png,svg}', 'theme/{dragon-luz,dragon,montes-tinta,paisaje-leccion}.webp', 'mono/*.webp', 'fuentes/*.woff2'],
    maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
    runtimeCaching: [
      { urlPattern: ({ url, request }) => request.destination === 'script' || url.pathname.includes('/assets/'), handler: 'StaleWhileRevalidate', options: { cacheName: 'ae-codigo', expiration: { maxEntries: 400, maxAgeSeconds: 60 * 24 * 3600 } } },
      // Los audios no se guardan aquí: Safari pide trozos (Range) y una copia entera rompería la reproducción
      { urlPattern: ({ url }) => url.pathname.includes('/i18n/'), handler: 'StaleWhileRevalidate', options: { cacheName: 'ae-idiomas', expiration: { maxEntries: 200 } } },
      { urlPattern: ({ url, request }) => request.destination === 'image' || /\/theme\/.+\.(webp|jpg|png)$/.test(url.pathname), handler: 'CacheFirst', options: { cacheName: 'ae-imagenes', expiration: { maxEntries: 300, maxAgeSeconds: 120 * 24 * 3600 } } },
      { urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com', handler: 'StaleWhileRevalidate', options: { cacheName: 'ae-fuentes', expiration: { maxEntries: 30 } } },
    ],
  },
});

// Unidades que ya tienen su objeto 3D propio (tesoros/N.webp y sus medallones): la lista los usa en cuanto se publican
const TESOROS = new URL('./public/theme/unidades/tesoros/', import.meta.url);
const conTesoro = () => (existsSync(TESOROS) ? readdirSync(TESOROS) : []).map((f) => Number(/^(\d+)\.webp$/.exec(f)?.[1])).filter((n) => n && ['pendiente', 'curso', 'hecha'].every((e) => existsSync(new URL(`med/${n}-${e}.webp`, TESOROS))));

// base relativa: la app se sirve en https://sergibauli.github.io/wukong-espanol/ (HashRouter)
export default defineConfig({
  base: './',
  plugins: [arteViaje(), purgaTailwind(), react(), pwa, trozosDatos(), precargaSecciones()],
  define: { __TESOROS__: JSON.stringify(conTesoro()) },
  build: { chunkSizeWarningLimit: 4000 },
  // Workers como módulos ES (el del Rey Mono en «Palacio de las palabras» importa el léxico bajo demanda)
  worker: { format: 'es' },
  // En desarrollo no se vigilan las copias de trabajo de agentes (.claude/worktrees), el vídeo promocional ni los
  // audios (cientos de MB): agotaban el límite de vigilancia de ficheros del sistema y el servidor se caía (ENOSPC)
  server: { watch: { ignored: ['**/.claude/**', '**/promo-douyin/**', '**/public/audio/**', '**/public/video/**'] } },
});
