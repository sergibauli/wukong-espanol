---
name: probar-wukong
description: Comprobar de verdad un cambio de Wukong Español en el navegador - servidor sin login, capturas en PC, tableta y móvil, recorrido real de un examen DELE, impresión, red lenta y textura bloqueada. Úsala antes de dar por terminado o publicar cualquier cambio visible, y al buscar un fallo de una pantalla.
---

# Probar Wukong Español

Una captura bonita no basta: haz lo que haría un alumno (entrar, contestar, recargar, corregir, salir y volver) y **mira** las capturas.

```bash
.claude/skills/probar-wukong/scripts/servidor.sh          # http://127.0.0.1:5190 sin login
export NODE_PATH=$(npm root -g)                           # Playwright instalado aparte
node scripts/calidad/capturas.cjs --salida /tmp/cap unidad=/modulos/modulo-3 dele=/oficial/A2/1
node .claude/skills/probar-wukong/scripts/dele.cjs /tmp/cap pc A2 lec     # lec | aud | esc · pc | mov
```
- `capturas.cjs` mide errores, desbordes, letra < 13 px y zonas táctiles < 44 px en los tres tamaños. No sirve para `/`, `/login` ni `/sign-in` (abre sesión).
- `dele.cjs` recorre un examen: contesta y corrige (`lec`), comprueba que el texto se ilumina con el audio (`aud`), escribe, recarga y pasa por Oral y Nota (`esc`). Con `BASE=https://sergibauli.github.io/wukong-espanol/#` prueba la web publicada.
- Exámenes DELE sin mirar nada (salen con error si algo falla, `--base http://127.0.0.1:PUERTO/#`): `scripts/calidad/dele-recorrido.cjs` (examen entero, recarga, tiempo, nota, salir con audio o micrófono, borrador roto), `dele-entradas.cjs` (portadas, listas sin red, generador, examinador, audición) y `dele-todos.cjs` (abre los 295 exámenes por todas sus pruebas).
- Impresión: `scripts/impresion/comprobar.cjs` (ver `references/impresion.md` de `ai-espanol-contexto`).

## Antes de publicar
1. `npm run build` y `npm run test:sync` sin errores.
2. La pantalla tocada en PC, tableta y móvil, **más todas las que usan el mismo CSS o componente**.
3. Con **red lenta**: `RETRASO=6000 node -r ./.claude/skills/probar-wukong/scripts/letras-lentas.cjs <guion>.cjs` retrasa las letras. Así apareció un fallo que en local no se veía.
4. Con las imágenes de la sección bloqueadas (`page.route("**/theme/**", r => r.abort())`): todo se debe leer.
5. Tras publicar, repite el recorrido en la web.

## Trampas de las pruebas
- Para no gastar IA real, bloquea `/deepseek\.com|workers\.dev/`. **Nunca `/deepseek/`**: bloquea también ficheros de la app.
- Playwright: `args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]`. No más de 3 páginas con 3D a la vez, o salen a medio pintar.
- Sesión de pruebas (solo local o para mirar): `sessionStorage.dele_auth="true"` y `dele_expiry` = ahora + 1 h.
- Si editas código con el servidor abierto y sale «change in the order of Hooks», arranca uno nuevo antes de creerlo.
- Si un guion falla al ir varios en paralelo, repítelo solo. Si solo falla con carga, piensa en la red lenta: puede ser un fallo real.
- No se puede probar aquí: teléfonos reales, Safari/WeChat, micrófono y voz reales, impresora, cuentas de Clerk. Dilo siempre; no lo des por bueno.
- La contraseña de descargas no está en el repo. Comprueba que se pide y que con una incorrecta no se ve ninguna hoja.
