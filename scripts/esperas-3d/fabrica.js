// En el navegador: monta una pieza como EscenaBase.jsx, da el primer paso y devuelve ese fotograma en WebP con transparencia.
import { Vector3 } from "three";
import { limpiar, soltarMotor, tomarMotor } from "/src/components/tres/motor.js";
import { ESCENAS } from "./escenas.js";

export async function pintar(nombre) {
  const e = ESCENAS.find((x) => x.nombre === nombre);
  const { modulo, valores, quieto = false, caja: [w, h], lienzo = 1, sangrado = 0, sangradoY = 0, css = "", escala = 1, calidad = 0.8, pasos = 1, anclas } = e;
  const crear = (await import(/* @vite-ignore */ modulo)).default;
  await document.fonts.load('700 60px "Kaiti SC"', "竹林春晓元宵灯会水墨山河紫禁之巅入门基础进阶高阶级试卷金榜题名贡院合").catch(() => {});
  // el DOM que esperan las piezas: su caja .tres y, dentro, el lienzo (a veces mayor que la caja)
  const caja = document.createElement("div"), canvas = document.createElement("canvas"), cw = w * lienzo, ch = h * lienzo;
  caja.className = "tres";
  caja.style.cssText = `position:relative;width:${w}px;height:${h}px`;
  canvas.style.cssText = `position:absolute;left:${(w - cw) / 2}px;top:${(h - ch) / 2}px;width:${cw}px;height:${ch}px;${css}`;
  caja.append(canvas); document.body.append(caja);
  canvas.width = Math.round(cw * escala); canvas.height = Math.round(ch * escala);
  const motor = tomarMotor();
  const vista = { canvas, ctx: canvas.getContext("2d"), motor, quieto, visible: false, sucia: true, px: Math.min(canvas.width, canvas.height), alPasar() {}, repintar() {}, get muerta() { return false; } };
  const pieza = await crear(vista, valores);
  Object.assign(vista, { escena: pieza.escena, camara: pieza.camara });
  motor.poner(vista);
  const W = canvas.width, H = canvas.height, borde = Math.round(W * sangrado), bordeY = Math.round(H * sangradoY);
  pieza.camara.aspect = W / H;
  pieza.redim?.(W, H);
  if (borde || bordeY) { pieza.camara.setViewOffset(W, H, -borde, -bordeY, W + 2 * borde, H + 2 * bordeY); canvas.width = W + 2 * borde; canvas.height = H + 2 * bordeY; }
  pieza.camara.updateProjectionMatrix();
  pieza.actualizar(valores, true);
  await motor.renderer.compileAsync(pieza.escena, pieza.camara);
  for (let i = 0; i < pasos; i++) pieza.paso(1 / 60);
  motor.pintar(vista);
  // un plano de la pieza → matriz SVG en las unidades de la imagen (alto = 1000): esquina o, y lados a (ancho m) y b (alto n)
  const ver = (malla, p) => { const v = malla.localToWorld(new Vector3(...p)).project(pieza.camara); return [((v.x + 1) / 2) * (canvas.width / canvas.height) * 1000, ((1 - v.y) / 2) * 1000]; };
  const plano = (malla, o, a, b, m, n) => { const [O, A, B] = [o, a, b].map((p) => ver(malla, p)); return [(A[0] - O[0]) / m, (A[1] - O[1]) / m, (B[0] - O[0]) / n, (B[1] - O[1]) / n, ...O].map((v) => +v.toFixed(4)); };
  pieza.escena.updateMatrixWorld(true);
  const medidas = { an: Math.round((canvas.width / canvas.height) * 1000), ...(anclas ? { planos: anclas(pieza.escena, plano) } : {}) };
  const url = canvas.toDataURL("image/webp", calidad);
  motor.quitar(vista); pieza.fuera?.(); limpiar(pieza.escena); soltarMotor(); caja.remove();
  return { url, medidas, px: `${canvas.width}×${canvas.height}` };
}
