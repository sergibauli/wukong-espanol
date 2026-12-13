import { randomBytes } from 'node:crypto';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import trozosDatos from './scripts/vite-trozos-datos.mjs';
import precargaSecciones from './scripts/vite-precarga-secciones.mjs';
import purgaTailwind from './scripts/vite-purga-tailwind.mjs';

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
      { urlPattern: ({ request }) => request.destination === 'image', handler: 'CacheFirst', options: { cacheName: 'ae-imagenes', expiration: { maxEntries: 300, maxAgeSeconds: 120 * 24 * 3600 } } },
      { urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com', handler: 'StaleWhileRevalidate', options: { cacheName: 'ae-fuentes', expiration: { maxEntries: 30 } } },
    ],
  },
});

// Clave de DeepSeek (solo si no hay Worker): se lee de DEEPSEEK_API_KEY (sin prefijo VITE_, para que Vite
// nunca la publique en claro) y se inyecta cifrada con XOR + sal aleatoria por build. Ver src/lib/deepseekClient.js.
function encodedDeepseekKey() {
  const raw = process.env.DEEPSEEK_API_KEY || '';
  if (!raw) return null;
  const salt = randomBytes(32);
  const data = Buffer.from(raw).map((b, i) => b ^ salt[i % salt.length]);
  return { s: salt.toString('base64'), k: Buffer.from(data).toString('base64') };
}

// base relativa: la app se sirve en https://sergibauli.github.io/wukong-espanol/ (HashRouter)
// `npm run build:app` (vite build --mode app): la app Android (Capacitor) con el código dentro del APK.
// Sale en dist-app/, sin service worker (todo es local) y sin copiar public/: scripts/copiar-publico-app.mjs
// copia solo lo ligero; audios, TV y el vídeo promocional se piden a la web (src/lib/rutaMedia.js).
export default defineConfig(({ mode }) => {
  const app = mode === 'app';
  if (app) process.env.VITE_APP = '1';
  return {
  base: './',
  plugins: [purgaTailwind(), react(), ...(app ? [] : [pwa]), trozosDatos(), precargaSecciones()],
  // Con el Worker (VITE_API_URL) la clave de DeepSeek no se incrusta en la web
  define: {
    __DS_KEY__: JSON.stringify(process.env.VITE_API_URL ? "" : encodedDeepseekKey()),
    'import.meta.env.VITE_APP': JSON.stringify(app ? '1' : ''),
  },
  build: { chunkSizeWarningLimit: 4000, ...(app ? { outDir: 'dist-app', copyPublicDir: false } : {}) },
  // Workers como módulos ES (el del Rey Mono en «Palacio de las palabras» importa el léxico bajo demanda)
  worker: { format: 'es' },
  // En desarrollo no se vigilan las copias de trabajo de agentes (.claude/worktrees), el vídeo promocional ni los
  // audios (cientos de MB): agotaban el límite de vigilancia de ficheros del sistema y el servidor se caía (ENOSPC)
  server: { watch: { ignored: ['**/.claude/**', '**/promo-douyin/**', '**/public/audio/**', '**/public/video/**'] } },
  };
});
