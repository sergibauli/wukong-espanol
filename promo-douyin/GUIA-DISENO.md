# Del vídeo a la app: guía para quien mejore el diseño

El tráiler sirve de referencia visual para la web. Todo está en la rama `claude/promo-douyin-v2`.

**Vídeo completo:** [`salida/promo-wukong-v2.mp4`](https://github.com/sergibauli/wukong-espanol/raw/claude/promo-douyin-v2/promo-douyin/salida/promo-wukong-v2.mp4) (3 min 56 s, 48 MB). Clip solo de pronunciación: [`salida/pronunciacion-v2.mp4`](https://github.com/sergibauli/wukong-espanol/raw/claude/promo-douyin-v2/promo-douyin/salida/pronunciacion-v2.mp4). Copia local: `git fetch origin claude/promo-douyin-v2` y `git checkout claude/promo-douyin-v2`.

## Pronunciación: qué mirar (1:19–1:35)
| Momento | Qué se ve | Código del vídeo |
|---|---|---|
| 1:19–1:27 | Valle al atardecer: cada letra en su montaña, cerezos, cascadas, puentes con faroles, mar de nubes. El eco enciende vetas de oro en la roca | `v2/film/efectos-valle.js` |
| 1:22–1:27 | La R se carga a golpes, sale «rra» y acaba en «perro» | `v2/film/efectos-valle.js` |
| 1:27–1:31 | Cabeza de jade que se abre: lengua, aire y gran plano de la boca | `v2/film/efectos-dos.js` (escena `pron2` de `guion.js`) |
| 1:31–1:35 | Desfile de letras; la X se abre y salen xa, xe, xi, xo, xu | clip 3D ya calculado, `salida/tramos/cine-letras-*.mp4` |

En la web, la sección es `src/pages/PronunciacionNuevaPage.jsx` y `src/components/pron/valle/` (`mundo.js` el paisaje, `letras.js` las letras). Antes de tocarla: `.claude/skills/ai-espanol-contexto/references/pronunciacion.md` y la skill `diseno-wukong`.

## Ideas que más se notan
1. **Una letra por montaña**, grande y sola; las sílabas aparecen al entrar, no en una lista.
2. **Luz de atardecer** (violeta, rosa y oro) con el sol detrás y nubes entre las montañas para dar profundidad.
3. **El eco se ve:** al sonar la voz, una onda recorre la roca, el agua y las flores.
4. **Letras con cuerpo:** rojo laca con canto de oro, sobre un pedestal de jade.
5. **Un solo protagonista por pantalla** y espacio limpio alrededor.

## Qué se puede reutilizar y qué no
- Los dos usan Three.js: colores, materiales y formas de `efectos-valle.js` sirven de punto de partida, pero **no se copian tal cual**.
- El vídeo calcula cada fotograma sin prisa; la web tiene que ir fluida en un móvil. Hay que bajar partículas, geometría y desenfoques, y medir.
- El desfile de letras y la torre de noche son vídeo ya calculado, no escenas en vivo.
- No cambies las claves `dele_*` de localStorage: guardan el progreso de los alumnos.

Cómo se genera el vídeo: `README.md`. Estado: `v2/ESTADO.md`.
