// Arranque de un lienzo WebGL sin parar la pantalla: preguntar por el estado de un sombreador recién pedido obliga al hilo
// principal a esperar a que se compile (en un teléfono modesto, medio segundo o más), y subir una <img> la descodifica ahí mismo.

/** Pide compilar y enlazar un programa SIN esperar. `atributos`: { nombre: posición }. Comprobar luego con programaListo(). */
export function pedirPrograma(gl, vertice, pixel, atributos = {}) {
  const p = gl.createProgram();
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, pixel]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, texto);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  for (const [nombre, sitio] of Object.entries(atributos)) gl.bindAttribLocation(p, sitio, nombre);
  gl.linkProgram(p);
  return p;
}

/** Se cumple cuando la tarjeta ha terminado con todos. Rechaza si alguno falla (o si se ha perdido el contexto). */
export async function programasListos(gl, programas) {
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  if (ext) while (!gl.isContextLost() && !programas.every((p) => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) await new Promise((f) => setTimeout(f, 40));
  if (gl.isContextLost()) throw new Error("contexto WebGL perdido");
  for (const p of programas) {
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) continue;
    throw new Error(gl.getProgramInfoLog(p) || gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" "));
  }
}

/** Imagen lista para texImage2D, descodificada fuera del hilo principal. `premultiplicada` = alfa ya aplicada al color. */
export async function cargarTextura(src, premultiplicada = false) {
  if (typeof createImageBitmap === "function") {
    try {
      const r = await fetch(src);
      if (r.ok) return await createImageBitmap(await r.blob(), { premultiplyAlpha: premultiplicada ? "premultiply" : "none", colorSpaceConversion: "none" });
    } catch {} // navegador sin esas opciones: la imagen de siempre
  }
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
}
