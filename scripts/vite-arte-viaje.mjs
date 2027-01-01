// Huella del contenido de cada imagen de public/juegos/viaje (ver src/pages/juegos/viaje/arte.js): se pasa al código y se añade a los url(/juegos/viaje/…) del CSS.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const RAIZ = new URL('../public/juegos/viaje/', import.meta.url);
export const huellas = () => Object.fromEntries(readdirSync(RAIZ, { recursive: true }).map((f) => String(f).replaceAll('\\', '/')).filter((f) => /\.(webp|png|jpg|bin)$/.test(f)).sort()
  .map((f) => [f, createHash('md5').update(readFileSync(new URL(f, RAIZ))).digest('hex').slice(0, 8)]));

export default function arteViaje() {
  const H = huellas();
  return {
    name: 'arte-viaje', enforce: 'pre',
    config: () => ({ define: { __ARTE_VIAJE__: JSON.stringify(H) } }),
    transform(codigo, id) {
      if (!/\.css($|\?)/.test(id) || !codigo.includes('url(')) return null;
      const nuevo = codigo.replace(/url\((["']?)\/juegos\/viaje\/([^"')?]+)\1\)/g, (todo, c, f) => (H[f] ? `url(${c}/juegos/viaje/${f}?v=${H[f]}${c})` : todo));
      return nuevo === codigo ? null : { code: nuevo, map: null };
    },
  };
}
