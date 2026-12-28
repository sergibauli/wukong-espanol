# Dos repositorios: código privado y web pública

| Repositorio | Quién lo ve | Qué contiene |
|---|---|---|
| `sergibauli/wukong-espanol-codigo` | Solo el dueño y a quien él invite | Código, historial, ramas, releases y notas |
| `sergibauli/wukong-espanol` | Todo el mundo | Solo la web compilada, en la rama `web`, en un único commit |

Dirección de la web, sin cambios: https://sergibauli.github.io/wukong-espanol/ . El progreso de los alumnos (`localStorage`) va ligado a `sergibauli.github.io`, así que se conserva.

## Cómo se publica
Push a `main` del privado → `.github/workflows/deploy.yml`:
1. Compila y añade el APK de la release `android`.
2. `scripts/publicar/preparar-dist.sh`: quita notas y añade `.nojekyll` y `publicado.txt` (versión publicada).
3. `scripts/publicar/revisar-dist.mjs`: para todo si hay claves, mapas de código, ficheros no previstos o más de 990 MB.
4. `scripts/publicar/subir-web.sh`: sube un solo commit sin historial, con autor y mensaje neutros. Solo viajan los ficheros cambiados.
5. GitHub Pages publica la rama `web` en 1-2 minutos.

La llave es una *deploy key* con escritura solo en el repositorio público. Su parte privada es el secreto `LLAVE_WEB` del repositorio privado.

## Reglas
- **Nunca** se hace push a mano al público. Una regla de GitHub (*ruleset*) solo deja escribir a la llave, y la app de Claude no debe tener acceso a ese repositorio.
- Copias locales antiguas: `git remote set-url origin https://github.com/sergibauli/wukong-espanol-codigo.git`
- Sesiones nuevas de Claude: elegir `wukong-espanol-codigo`. Las abiertas antes del cambio no se reutilizan.
- Gratis: un repositorio privado tiene 2000 minutos de Actions al mes y cada publicación gasta 3-4. Conviene dejar el presupuesto de Actions en 0 $ con «Stop usage»: si se agotan, no se publica hasta el mes siguiente, pero la web sigue abierta.

## Cambio de nombres (una sola vez)
1. Ensayo: la web se publica en `wukong-espanol-web` y se prueba entera en `/wukong-espanol-web/`.
2. `main` recibe el flujo nuevo. La web de siempre se queda como está.
3. `wukong-espanol` → `wukong-espanol-codigo` (empieza el corte) y `wukong-espanol-web` → `wukong-espanol` (acaba el corte).
4. `REPO_WEB` pasa a `sergibauli/wukong-espanol`, se quita la rama de ensayo de `deploy.yml` y se publica.
5. Comprobada la web, el repositorio del código se hace privado.

## Vuelta atrás
- Antes de hacerlo privado: renombrar `wukong-espanol` → `wukong-espanol-web` y `wukong-espanol-codigo` → `wukong-espanol`. Vuelve la web anterior.
- Después: hacer público el del código, renombrar igual, en Settings → Pages elegir «GitHub Actions», y recuperar el `deploy.yml` anterior (`git log -- .github/workflows/deploy.yml`).
