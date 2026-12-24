# Pronunciación: palabras que no existen o están mal (cambiadas)

Cambiadas en los datos el 24-12-2026 con autorización del usuario. `existe()` (`src/components/pron/correcciones.js`) sigue de red de seguridad.
Cada palabra del templo aparece también en su frase y en el texto de lectura: se ha cambiado en los tres sitios.

## `src/data/pronunciacion.json`

| Ahora | Problema | Propuesta | 中文 |
|---|---|---|---|
| arisa (ri) · oculta | no existe | periódico | 报纸 |
| exuso (xu) · oculta | no existe | exuberante | 茂盛的 |
| guino (gui) · oculta | no existe | guitarra | 吉他 |
| xaxó (xa) · oculta | no existe | examen; «El examen es fácil.» | 考试 |
| xocolatl (xo) · oculta | es náhuatl | saxofón | 萨克斯管 |
| xupé (xu) · oculta | no existe | exuberancia; «La selva es exuberante.» | 茂盛 |
| xucro (xu) · oculta | regional y raro | quitar; bastan «exuberante» y «exuberancia» | — |
| xuglar (xu) · oculta | catalán; en español, juglar | quitar | — |
| xerox (xe) | marca, no palabra | boxeo; «Me gusta el boxeo.» | 拳击 |

## `src/data/silabas-templo.js`

| Ahora | Problema | Propuesta | 中文 |
|---|---|---|---|
| domigo | errata | domingo | 星期日 |
| mochilla | errata | mochila | 背包 |
| vóxtice | errata | vórtice | 漩涡 |
| No rozes | errata | No roces | 别蹭 |
| ziquiera · oculta | no existe | zinc; «El zinc es un metal.» | 锌 |
| zizania, zizanear, zizanees | se escriben con c | quitar (cizaña no lleva «zi») | — |
| zarri · oculta | no existe | barrio; «Vivo en un barrio tranquilo.» | 街区 |
| zarrijo · oculta | no existe | corriente | 水流；电流 |
| guarrión | no existe | gorrión; «El gorrión canta.» | 麻雀 |
| garrete | no existe con ese sentido | carretera; «La carretera es larga.» | 公路 |
| carrorro · oculta | no existe | carro; «Ese carro no arranca.» | 车 |
| durro | no existe | burro; «El burro come hierba.» | 驴 |
| parrulla | no existe | arruga; «Tiene una arruga en la frente.» | 皱纹 |
| surrugueño · oculta | no existe | marrueco; «Mi vecino es marrueco.» | 摩洛哥人 |
| perruco · oculta | no existe | verruga; «Tengo una verruga en la mano.» | 疣 |
| torruño | errata | terruño | 故土 |
| jovenaz · oculta | no existe | jovencito; «El jovencito actuó sin pensar.» | 小伙子 |
| turense | casi desconocido | turista; «Mi amigo es turista.» | 游客 |
| vueltear | raro; se dice «dar la vuelta» | vuelta; «Voy a dar la vuelta a la tortilla.» | 翻面 |
| cheviotte | se escribe cheviot; muy raro | cheque; «Pago con un cheque.» | 支票 |
| chetado | jerga | chef; «El chef cocina muy bien.» | 厨师 |
| ferri | correcto | se deja | 渡轮 |

## Audios que faltan (voz del profesor)

Los textos nuevos sin grabar suenan con la voz del navegador hasta que se generen con la skill `voz` (hace falta `FISH_KEY`):
exuberancia · gorrión · jovencito · verruga · El burro come hierba. · El chef cocina muy bien. · El gorrión canta. · El jovencito actuó sin pensar. · Ese carro no arranca. · La corriente del río es fuerte. · La selva es exuberante. · Me gusta el boxeo. · Mi amigo es turista. · No roces la pared con la bicicleta. · Pago con un cheque. · Tengo una verruga en la mano. · Tiene una arruga en la frente. · Voy a dar la vuelta a la tortilla. · Vuelve siempre a su terruño.
También faltan los textos de lectura del templo en los que cambió alguna frase.
