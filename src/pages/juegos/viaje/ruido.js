// v77 · Ruido suave en una textura para los efectos a pantalla completa (campo, dragones, aliento, tambor): una lectura en vez de cuatro cuentas con senos por cada capa. Es el mismo dibujo de nubes, mucho más barato.
import { DataTexture, LinearFilter, RedFormat, RepeatWrapping } from "three";

const d = new Uint8Array(65536); let s = 11; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s >> 8) & 255; }
const t = new DataTexture(d, 256, 256, RedFormat); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true;
/** El uniforme que hay que dar a quien use `VN`. */
export const tRuido = { value: t };
export const VN = /* glsl */ `uniform highp sampler2D tRuido;
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(tRuido, (i + f + .5) / 256.).r; }`;
