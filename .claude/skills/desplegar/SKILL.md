---
name: desplegar
description: Publica Wukong Español en GitHub Pages sin pisar a otras sesiones - une main, compila, envía, espera al despliegue y repasa la web publicada. Úsala cuando el usuario diga desplegar, publicar, subir o «deploy», o al terminar un bloque de cambios que ya haya autorizado publicar.
---

# Publicar Wukong Español

Cada push a `main` publica en https://sergibauli.github.io/wukong-espanol/.

Hay **dos repositorios** (guía: `docs/dos-repositorios.md`): `wukong-espanol-codigo`, privado, con el código; y `wukong-espanol`, **público**, solo con la web compilada. El flujo compila en el privado y sube `dist/` al público. Nunca envíes ni crees ramas en el público.

1. Prueba el cambio (skill `probar-wukong`) y haz commit: solo tus ficheros (`git add ruta`, no `git add -A`), con un mensaje que diga qué cambia para el alumno.
2. Desde la raíz, con las rutas que has tocado:
   ```bash
   .claude/skills/desplegar/scripts/deploy.sh unidad=/modulos/modulo-1 dele=/oficial/A2/1
   ```
   El script exige no tener cambios sin guardar, une `origin/main`, compila, pasa `test:sync`, espera a que acabe el despliegue anterior, envía, espera al nuevo, comprueba que la web ya sirve esa versión (`publicado.txt`) y saca capturas y medidas de la web.
3. Está publicado cuando salen `deploy completed success`, `web al día` y todas las rutas `ok`. Repite además un recorrido real en la web y mira las capturas.

## Ojo
- Un push nuevo **cancela** el despliegue en marcha: por eso el script espera. No envíes a mano entre medias.
- Si `main` ha avanzado, se une; nunca `--force`. Si hay conflicto, resuélvelo, vuelve a probar y repite.
- Al unir trabajo de otros, prueba también lo suyo que comparta ficheros con lo tuyo.
- Si se está generando audio en segundo plano, espera a que se fusionen los índices (skill `voz`).
- `gh` solo por `gh api` en las sesiones de la nube: `gh pr` y `gh run` pueden no funcionar.
- En sesiones de la nube puede haber una rama asignada: respeta sus instrucciones y publica en `main` solo si el usuario lo ha autorizado.
