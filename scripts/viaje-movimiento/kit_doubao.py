"""Monta la carpeta para Doubao: fotograma de partida de cada acción sobre fondo liso y los textos en chino listos para pegar.
  python3 kit_doubao.py CARPETA [vídeo de muestra…]      Lo que vuelva de Doubao entra con video.py."""
import sys, pathlib, shutil, numpy as np, cv2
from PIL import Image
from pasos import B as ARTE, DAT
W, H, ALTO, SUELO = 1920, 1080, 590, 900
VERDE, AZUL = (0, 177, 64), (0, 71, 255)
Q = {
 "1-Rey-Mono": ("mono", "RGB", VERDE, "小猴王（棕色毛发，金色头箍，红金战甲，黄色围巾）", "尾巴、头发和围巾", 
   "他先压低重心、双手在腰侧聚力，身体像弹簧一样蜷缩；随后猛地蹬地高高跃起，在空中拧腰转身，把右掌全力向画面左侧推出；最后单膝落地缓冲，再站起回到开始的姿势"),
 "2-Yumimi": ("yumimi", "RGB", VERDE, "Yumimi（奶白色圆滚滚的小精灵，长长的垂耳）", "长耳朵和圆肚子", 
   "它先蹲下、把双手抱在胸前聚力，身体被压扁；随后弹起跳到空中，耳朵向后甩开，双手用力向画面左侧推出；最后软软地落地弹两下，回到开始的姿势"),
 "3-Luz": ("luz", "RGB", VERDE, "小光（橙棕色绒毛，长兔耳，透明小翅膀，皮马甲）", "长耳朵和小翅膀", 
   "它先后撤一步、拉开弓步，双手在身侧聚力；随后扇动翅膀向前冲刺一步，腾空踢腿，右手向画面左侧猛力推出；最后滑步落地，回到开始的姿势"),
 "4-Nube": ("nube", "RGB", VERDE, "小云（蓬松的淡紫白云朵毛发，水晶卷角，胸前粉色水晶）", "蓬松的云朵毛发", 
   "它先闭眼吸气，全身毛发慢慢蓬起，双手在胸前环抱聚力；随后睁眼旋转一整圈，双手向画面左侧用力推出，毛发随之甩动；最后轻轻飘落站稳，回到开始的姿势"),
 "5-Hoja": ("hoja", "RGB", AZUL, "小叶（绿色毛发，树叶衣服，叶片翅膀，背着布背包）", "叶片翅膀和树叶衣服", 
   "它先俯身、双手在地面附近聚力，翅膀收拢；随后翅膀猛然张开，跃起并向上举起双手，再向画面左侧用力劈下推出；最后蹲地缓冲，站起回到开始的姿势"),
}
def comun(nom, color, pelo): return (f"三维动画电影质感，角色必须与首帧图片完全一致：{nom}，五官、服装、比例和颜色都不能改变。固定机位，镜头绝对不动，不推拉、不摇移、不切镜。全身始终在画面内，四周留空。"
    f"背景始终是纯{color}色、平整、均匀，没有阴影、地面、烟雾、光效、粒子、文字和水印。双手是空的，不出现能量球。动作有重量感：先蓄力，再爆发，最后缓冲；{pelo}有自然的惯性跟随。不要慢动作，不要动态模糊。")
def textos(k):
    q, _, c, nom, pelo, atq = Q[k]; B = comun(nom, "绿" if c == VERDE else "蓝", pelo)
    return [("1-ataque", "ATAQUE", f"{atq}。整套动作一气呵成，连贯有力，像大型动作游戏的必杀技。", "a1"),
      ("2-defensa", "DEFENSA", "敌人的攻击从画面左侧飞来。角色警觉地看向左侧，迅速后撤半步、压低重心，双臂交叉护在胸前；受到冲击时身体向右滑动一小段、脚下用力顶住；最后放下双臂，回到开始的姿势。", "a1"),
      ("3-golpe", "RECIBE EL GOLPE", "角色被来自画面左侧的强力攻击击中：头和上身猛然后仰，双脚离地向右飞出一小段，在空中失去平衡，落地后踉跄两步，摇摇头，重新站稳回到开始的姿势。不要血腥，不要受伤。", "a1"),
      ("4-victoria", "VICTORIA", "角色先开心地握拳，然后屈膝蓄力，高高跳起欢呼，落地后再小跳一下挥拳庆祝，最后回到开始的姿势。", "a1"),
      ("5-andar", "ANDAR", "角色面向画面右侧，在原地循环走路，像在跑步机上一样，身体不在画面中移动。左右腿交替迈步，膝盖弯曲，脚跟先着地，手臂自然摆动，身体轻微起伏。步伐节奏均匀，每秒两步，至少走六步，动作可以无缝循环。", "paso1")], B
def lamina(im, alto, c, dx=0):
    """RGBA premultiplicado en [0,1] → 1920×1080 sobre el color `c`, de `alto` píxeles y con los pies en el suelo."""
    a = im[..., 3]; y, x = np.nonzero(a > .4); im = im[y.min():y.max() + 1, x.min():x.max() + 1]; e = alto / im.shape[0]; im = cv2.resize(im, None, fx=e, fy=e, interpolation=cv2.INTER_LANCZOS4 if e > 1 else cv2.INTER_AREA).clip(0, 1)
    d = cv2.GaussianBlur(im, (0, 0), 1.4); im = (im + .45 * (im - d)).clip(0, 1); im[..., :3] = np.minimum(im[..., :3], im[..., 3:]); f = np.ones((H, W, 3), np.float32) * np.float32(c) / 255; h, w = im.shape[:2]; x0, y0 = W // 2 - w // 2 + dx, SUELO - h
    f[y0:y0 + h, x0:x0 + w] = im[..., :3] + f[y0:y0 + h, x0:x0 + w] * (1 - im[..., 3:]); return Image.fromarray(np.uint8(f * 255 + .5))
def dibujo(q, n):
    """La lámina a su tamaño original, premultiplicada."""
    if n == "a1": im = Image.open(ARTE / f"{q}-ataque.webp").convert("RGBA"); x, y, w, h = DAT["HOJAS"][q][0]; im = im.crop((x, y, x + w, y + h))
    else: im = Image.open(ARTE / f"{q}-{n}.webp").convert("RGBA")
    a = np.asarray(im).astype(np.float32) / 255; a[..., :3] *= a[..., 3:]; return a
EFECTOS = [("bola-de-fuego", "一颗巨大的火焰能量球悬浮在画面正中央，内部岩浆翻滚，火舌和火花环绕旋转，能量越来越强，最后剧烈脉动。"), ("explosion-de-fuego", "画面正中央瞬间发生一次巨大的火焰爆炸：先是刺眼的白光，然后火球迅速膨胀，冲击波环向外扩散，火星四溅，最后烟火完全消散，画面回到纯黑。"),
  ("explosion-de-hielo", "画面正中央瞬间发生一次巨大的冰霜爆炸：先是刺眼的蓝白光，然后尖锐的冰晶向四周迸发，寒气冲击波扩散，碎冰飞溅，最后完全消散，画面回到纯黑。"), ("escudo", "一面半透明的蓝色能量护盾在画面正中央展开，受到一次猛烈撞击，撞击点泛起涟漪和电弧，护盾闪亮后碎裂成光点并完全消失，画面回到纯黑。")]
def main():
    sal = pathlib.Path(sys.argv[1]); shutil.rmtree(sal, ignore_errors=True); sal.mkdir(parents=True)
    for k, v in Q.items():
        d = sal / k; d.mkdir(); ts, B = textos(k); t = [f"{k[2:].replace('-', ' ').upper()} · textos para Doubao (copia solo lo que hay entre las líneas)\n"]
        for n, es, zh, ini in ts:
            lamina(dibujo(v[0], ini), ALTO, v[2]).save(d / f"{n}_INICIO.png")
            t.append(f"━━━ {n} · {es} ━━━\nPrimer fotograma (首帧): {n}_INICIO.png\nÚltimo fotograma (尾帧): {n}_INICIO.png  (la misma: así empieza y acaba igual)\nGuarda el vídeo como: {v[0]}-{n[2:]}.mp4\n----------------------------------------\n{zh}{B}\n----------------------------------------\n")
        (d / "TEXTOS.txt").write_text("\n".join(t), encoding="utf-8-sig")
    d = sal / "6-Efectos"; d.mkdir(); t = ["EFECTOS · sin imagen de partida, solo texto (文生视频)\n"]
    for n, zh in EFECTOS: t.append(f"━━━ {n} ━━━\nGuarda el vídeo como: efecto-{n}.mp4\n----------------------------------------\n{zh}电影级视觉特效，细节丰富，高亮度。背景始终是纯黑色，没有人物、地面、文字和水印。固定机位，镜头绝对不动，效果完整地留在画面内。\n----------------------------------------\n")
    (d / "TEXTOS.txt").write_text("\n".join(t), encoding="utf-8-sig")
    if sys.argv[2:]: m = sal / "7-Como-esta-ahora"; m.mkdir(); [shutil.copy(x.split("=")[-1], m / x.split("=")[0]) for x in sys.argv[2:]]
    (sal / "LEEME.txt").write_text(LEEME, encoding="utf-8-sig")
LEEME = """VIAJE DEL REY MONO · PAQUETE PARA DOUBAO

EMPIEZA CON UN SOLO VÍDEO
Haz primero el ataque del Rey Mono (carpeta 1-Rey-Mono) y mándamelo.
Si sale bien, hacemos el resto igual. Así no gastas vídeos de más.

CÓMO SE HACE CADA VÍDEO
1. En Doubao, entra en crear vídeo (视频生成), con imagen de partida (图生视频).
2. Sube la imagen _INICIO como primer fotograma (首帧).
3. Si te deja poner último fotograma (尾帧), sube la misma imagen otra vez. Si no, sáltate este paso.
4. Pega el texto en chino de esa acción.
5. Elige 16:9, 5 segundos y la mejor calidad que tengas (1080p si está).
6. Descárgalo y ponle el nombre que dice TEXTOS.txt.

UN VÍDEO ESTÁ BIEN SI…
- El personaje es el mismo de principio a fin (cara, ropa y colores).
- La cámara no se mueve.
- El fondo sigue liso, verde o azul, sin sombras ni humo.
- No se sale de la imagen.
- No lleva bola de energía: el fuego y el hielo los pone el juego.
Si falla algo, genera otro con el mismo texto.

ORDEN RECOMENDADO
1. Ataque del Rey Mono (la prueba).
2. Ataque, golpe y defensa del Rey Mono y de Yumimi: son los que más se ven.
3. Los efectos de la carpeta 6.
4. Andar y victoria.
5. Luz, Nube y Hoja.

NO HACE FALTA recortar, quitar el fondo ni montar nada: de eso me encargo yo.
En 7-Como-esta-ahora tienes vídeos de cómo se ve hoy el juego, para comparar.
"""
if __name__ == "__main__": main()
