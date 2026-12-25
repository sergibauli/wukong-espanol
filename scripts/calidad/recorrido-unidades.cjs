// Recorrido de un alumno por las unidades: lección completa (fallar, acertar, sin vidas, recargar a medias, «atrás»),
// las seis salas y sus pestañas, y la invitación a clase. No gasta IA ni sale a internet.
// Uso: node scripts/calidad/recorrido-unidades.cjs [--base URL] [--solo pc|movil|tableta] [--salida DIR] [--unidades 1,30,44,75] [--parte leccion|salas|dentro|clase|red]
const { chromium } = require("playwright");
const fs = require("fs");
const arg = process.argv.slice(2);
const op = (n, d) => { const i = arg.indexOf(n); return i < 0 ? d : arg[i + 1]; };
const BASE = op("--base", "http://127.0.0.1:5200/#"), solo = op("--solo"), dir = op("--salida"), parte = op("--parte");
const unidades = op("--unidades", "1,30,44,75").split(",").map(Number);
if (dir) fs.mkdirSync(dir, { recursive: true });
const TAM = { pc: [1440, 900], movil: [390, 844], tableta: [820, 1180] };
const SALAS = ["guia", "palabras", "lecciones", "dialogos", "practica", "examen"];
let malas = 0;
const espera = (p, ms) => p.waitForTimeout(ms);

async function abrir(nav, t, ini) {
  const [width, height] = TAM[t], movil = t !== "pc";
  const ctx = await nav.newContext({ viewport: { width, height }, hasTouch: movil, isMobile: movil, serviceWorkers: "block" });
  await ctx.addInitScript(() => {
    sessionStorage.setItem("dele_auth", "true");
    sessionStorage.setItem("dele_expiry", String(Date.now() + 3600e3));
    addEventListener("unhandledrejection", (e) => console.error("PROMESA SIN CONTROLAR: " + (e.reason?.stack || e.reason)));
  });
  if (ini) await ctx.addInitScript(ini);
  const p = await ctx.newPage(), errores = new Set();
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  p.on("pageerror", (e) => /clerk/i.test(e.message) || errores.add("JS " + (e.stack || e.message).slice(0, 260)));
  p.on("console", (m) => m.type() === "error" && !/ERR_FAILED|Failed to load res|WebGL|GPU stall|clerk/i.test(m.text()) && errores.add("consola " + m.text().slice(0, 260)));
  p.on("response", (r) => r.status() >= 400 && errores.add(`${r.status()} ${r.url().slice(-90)}`));
  return { p, ctx, errores };
}
const decir = (t, que, fallos, errores) => {
  const todo = [...fallos, ...errores];
  if (todo.length) malas++;
  console.log(`${todo.length ? "MAL" : "ok "} ${t} · ${que}${todo.map((x) => "\n      " + x).join("")}`);
  errores.clear();
};
const foto = (p, n) => (dir ? p.screenshot({ path: `${dir}/${n}.png` }).catch(() => {}) : null);

// Lo que estorba a la mano o a la vista dentro de `raiz`: táctil < 44 px, letra < 13 px, sin nombre, desborde
const repasar = (p, raiz, tactil) => p.evaluate(([raiz, tactil]) => {
  const caja = document.querySelector(raiz), out = [];
  if (!caja) return [`no aparece ${raiz}`];
  const d = document.documentElement;
  if (d.scrollWidth > innerWidth + 1) out.push(`desborda ${d.scrollWidth - innerWidth} px`);
  const nombre = (e) => (e.getAttribute("aria-label") || e.title || e.innerText || "").trim().replace(/\s+/g, " ").slice(0, 30);
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }); };
  const muy = new Set();
  for (const e of caja.querySelectorAll("button, a[href], input, select, textarea, summary, [role=button], [role=tab]")) {
    if (!visible(e) || e.closest("[inert]")) continue; // lo inerte solo se ve: no se toca ni se lee
    const r = e.getBoundingClientRect(), n = nombre(e) || e.placeholder || e.querySelector("img[alt]")?.alt || (e.labels?.length ? "x" : "");
    if (!n) muy.add(`sin nombre: ${e.className}`);
    if (tactil && !e.matches(".un34g-voz") /* 34 px a la vista, 44 al tocar: lleva un ::after más ancho */ && !e.matches(".un34-tecla") /* 10 letras en 390 px: 31×53, como el teclado del teléfono */ && !/^(checkbox|radio)$/.test(e.type) && (r.height < 43.5 || r.width < 43.5) && getComputedStyle(e).display !== "inline") muy.add(`táctil ${Math.round(r.width)}×${Math.round(r.height)}: ${n} .${String(e.className).split(" ")[0]}`);
    if (r.right > innerWidth + 2 && !e.closest("[class*=carril], [class*=fila]") && getComputedStyle(e.parentElement).overflowX === "visible") muy.add(`se sale por la derecha: ${n}`);
  }
  const w = document.createTreeWalker(caja, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode()); ) {
    const e = n.parentElement;
    if (!n.data.trim() || e.closest("svg, [aria-hidden=true], .un34-atajos") || !visible(e)) continue;
    const px = parseFloat(getComputedStyle(e).fontSize);
    if (px < 13) muy.add(`letra ${px}px: ${n.data.trim().slice(0, 24)} .${String(e.className).split(" ")[0]}`);
  }
  return [...out, ...[...muy].slice(0, 12)];
}, [raiz, tactil]);

// El paso que se ve, leído de React: así el recorrido sabe acertar y fallar adrede
const paso = (p) => p.evaluate(() => {
  const r = document.querySelector(".lp-root");
  if (!r) return null;
  if (r.classList.contains("un34-paso-fin")) return { type: "fin" };
  if (r.querySelector(".un34-sinvidas")) return { type: "sinvidas" };
  let f = r.querySelector(".un34-lienzo")?.[Object.keys(r).find((k) => k.startsWith("__reactFiber$"))]?.child;
  for (let i = 0; f && i < 8; i++, f = f.child) if (f.memoizedProps?.step) return { ...f.memoizedProps.step, cuentas: r.querySelectorAll(".un34-hilo__cuenta").length };
  return { type: "?" };
});
const pulsa = (p, sel) => p.locator(sel).first().click({ timeout: 15000 });
const seguir = (p) => pulsa(p, ".un34-pie .un34-btn:not(.es-suave), .un34-pie .un34-btn");

/** Responde un paso. `bien` = false falla a propósito si el ejercicio lo permite */
async function responder(p, s, bien, tactil) {
  if (["learn", "tip", "dialog", "speak"].includes(s.type)) return seguir(p);
  if (s.type === "match") {
    if (!bien) { await pulsa(p, '[data-par="a0"]'); await pulsa(p, '[data-par="b1"]'); await espera(p, 600); }
    for (let i = 0; i < s.pairs.length; i++) { await pulsa(p, `[data-par="a${i}"]`); await pulsa(p, `[data-par="b${i}"]`); }
    return espera(p, 900);
  }
  if (s.options) await pulsa(p, `.un34-lienzo :is(.un34-opcion, .un34-carta) >> nth=${bien ? s.answer : (s.answer + 1) % s.options.length}`);
  else if (s.type === "tf") await pulsa(p, `.un34-sello >> nth=${s.answer === bien ? 0 : 1}`);
  else if (s.type === "build") {
    const quedan = s.tiles.map((t, i) => ({ t, i })), orden = [];
    let resto = s.answer;
    while (bien && resto) { const k = quedan.filter((x) => (resto + " ").startsWith(x.t + " ")).sort((a, b) => b.t.length - a.t.length)[0]; if (!k) throw Error("frase imposible: " + s.answer); orden.push(k.i); quedan.splice(quedan.indexOf(k), 1); resto = resto.slice(k.t.length).trim(); }
    if (!bien) orden.push(s.tiles.findIndex((t) => !s.answer.startsWith(t + " ")));
    for (const i of orden) await pulsa(p, `.un34-fichas [data-ficha="${i}"]`);
  } else if (s.type === "type") {
    const texto = bien ? String(s.answer).split(/\s*\/\s*/)[0] : "zz";
    await p.locator(".un34-escrito").fill(texto);
    if (tactil && bien) { await pulsa(p, ".es-borrar"); const c = texto.slice(-1).toLowerCase(); const tecla = p.locator(".un34-tecla", { hasText: new RegExp(`^${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) }); if (await tecla.count()) await tecla.first().click(); else await p.locator(".un34-escrito").fill(texto); }
  }
  await seguir(p);
  const ok = await p.evaluate(() => document.querySelector(".lp-root")?.classList.contains("is-acierto"));
  if (ok !== bien && !(await p.locator(".un34-sinvidas").count())) throw Error(`${s.type}: se ${bien ? "acierta" : "falla"} y dice lo contrario · ${s.prompt || s.speak} · ${s.answer}`);
  return ok;
}

async function jugar(p, tactil, { fallar = () => false, ver } = {}) {
  const vistos = {}, fallos = [];
  for (let n = 0; n < 60; n++) {
    await espera(p, 260);
    const s = await paso(p);
    if (!s || s.type === "fin" || s.type === "sinvidas") return { fin: s?.type, vistos, pasos: n, fallos };
    if (!vistos[s.type]) { await espera(p, 500); fallos.push(...(await repasar(p, ".lp-root", tactil)).map((x) => `[${s.type}] ${x}`)); await ver?.(s.type); }
    vistos[s.type] = (vistos[s.type] || 0) + 1;
    const r = await responder(p, s, !fallar(n, s), tactil);
    if (typeof r !== "boolean") continue;
    if (r === false && !vistos["mal-" + s.type]) { vistos["mal-" + s.type] = 1; await espera(p, 500); await ver?.("mal-" + s.type); }
    if (await p.locator(".un34-sinvidas").count()) continue;
    await espera(p, 120);
    await seguir(p);
  }
  return { fin: "no termina", vistos, fallos };
}
const abrirLeccion = async (p, u, i, extra = "") => {
  await p.goto(`${BASE}/modulos/modulo-${u}?ver=lecciones${extra}`);
  await p.reload();
  const b = p.locator(`.un34u-sala--capa .un34u-cuerpo li button >> nth=${i}`);
  await b.waitFor({ timeout: 20000 });
  await espera(p, 900);
  await b.click();
  await p.waitForSelector(".lp-root", { timeout: 8000 });
};

const PARTES = {
  async leccion(nav, t) {
    const tactil = t !== "pc", { p, ctx, errores } = await abrir(nav, t);
    const juego = () => p.evaluate(() => Object.keys(localStorage).filter((k) => /game|juego|clase|class|srs/i.test(k)).map((k) => k + ":" + localStorage[k].length).join(" "));
    for (let i = 0; i < 5; i++) {
      await abrirLeccion(p, unidades[0], i);
      const r = await jugar(p, tactil, { fallar: (n) => i < 2 && n === 3, ver: (k) => foto(p, `${t}-leccion${i + 1}-${k}`) });
      await espera(p, 1500);
      await foto(p, `${t}-leccion${i + 1}-fin`);
      const f = [...r.fallos, ...(await repasar(p, ".lp-root", tactil)).map((x) => "[final] " + x)];
      if (r.fin !== "fin") f.push(`termina en ${r.fin} · ${JSON.stringify(r.vistos)}`);
      await seguir(p);
      await espera(p, 900);
      if (await p.locator(".lp-root").count()) f.push("la lección no se cierra al terminar");
      if (i < 4) { if ((await p.evaluate(() => document.querySelectorAll(".un34u-sala--capa").length)) !== 1) f.push("al terminar no se vuelve a la sala de lecciones"); }
      else await foto(p, `${t}-clase-completa`);
      decir(t, `unidad ${unidades[0]}, lección ${i + 1} de principio a fin (${r.pasos} pasos: ${Object.keys(r.vistos).filter((k) => !k.startsWith("mal")).join(", ")})`, f, errores);
    }
    // Recargar a medias, «atrás» y sin vidas
    const f = [], antes = await juego();
    await abrirLeccion(p, unidades[0], 0);
    for (let n = 0; n < 3; n++) { await espera(p, 250); const s = await paso(p); const r = await responder(p, s, true, tactil); if (typeof r === "boolean") await seguir(p); }
    await p.goBack();
    await espera(p, 500);
    await foto(p, `${t}-atras`);
    if (!(await p.locator(".lp-root").count())) f.push("«atrás» a media lección la cierra sin preguntar");
    await p.keyboard.press("Escape");
    await espera(p, 400);
    await p.reload();
    await p.waitForSelector(".un34u-sala--capa", { timeout: 15000 }).catch(() => {});
    if ((await juego()) === "" && antes) f.push("al recargar se pierde el progreso");
    if (!(await p.locator(".un34u-sala--capa").count())) f.push("al recargar a medias no se vuelve a la sala");
    decir(t, "salir con «atrás» y recargar a media lección", f, errores);
    const g = [];
    await abrirLeccion(p, unidades[0], 4);
    let r = await jugar(p, tactil, { fallar: () => true });
    if (r.fin !== "sinvidas") g.push(`fallándolo todo no sale «sin vidas»: ${r.fin}`);
    else {
      await foto(p, `${t}-sinvidas`);
      g.push(...(await repasar(p, ".lp-root", tactil)));
      await pulsa(p, ".un34-pie .un34-btn:not(.es-suave)");
      r = await jugar(p, tactil);
      if (r.fin !== "fin") g.push(`tras rellenar las vidas no se termina: ${r.fin}`);
      await espera(p, 2200); // la cifra sube contando
      const pct = await p.evaluate(() => document.querySelector(".lp-root").innerText.match(/(\d+)\s*%/)?.[1]);
      if (pct && pct !== "100") { g.push(`todo acertado tras repetir y marca ${pct} %`); await foto(p, `${t}-tras-vidas`); }
    }
    decir(t, "quedarse sin vidas y repetir con las vidas llenas", g, errores);
    await ctx.close();
  },
  async salas(nav, t) {
    const tactil = t !== "pc", { p, ctx, errores } = await abrir(nav, t);
    for (const u of unidades) {
      for (const q of [...SALAS.map((s) => "ver=" + s), "tab=descubre", "tab=juegos", "tab=imprimir"]) {
        await p.goto(`${BASE}/modulos/modulo-${u}?${q}`);
        await p.reload();
        const f = [];
        await p.waitForSelector(".un34u-sala--capa :is(.un34u-cuerpo, .un34g)", { timeout: 20000 }).catch(() => f.push("no se abre"));
        await espera(p, 1800);
        f.push(...(await repasar(p, ".un34u-sala--capa", tactil)));
        const nombre = `${t}-u${u}-${q.split("=")[1]}`;
        await foto(p, nombre);
        // Hasta el final de la hoja, y las pestañas o carteles de dentro
        await p.evaluate(async () => { const c = document.querySelector(".un34u-sala--capa :is(.un34g-rollo, .un34u-cuerpo)"); for (let i = 0; c && i < 12; i++) { c.scrollTop += c.clientHeight * 0.9; await new Promise((r) => setTimeout(r, 60)); } });
        await espera(p, 500);
        f.push(...(await repasar(p, ".un34u-sala--capa", tactil)));
        await foto(p, nombre + "-final");
        await pulsa(p, ".un34u-sala__atras").catch(() => f.push("no se puede volver"));
        await p.waitForFunction(() => !document.querySelector(".un34u-sala--capa"), null, { timeout: 5000 }).catch(() => {});
        await espera(p, 200);
        if (await p.locator(".un34u-sala--capa").count()) f.push("«volver» no cierra la sala");
        else if (await p.evaluate(() => document.documentElement.classList.contains("sala-abierta") || !document.querySelector(".un34u-pagina")?.checkVisibility({ visibilityProperty: true }))) f.push("al volver no se ve la unidad");
        decir(t, `unidad ${u} · ${q}`, [...new Set(f)], errores);
      }
    }
    await ctx.close();
  },
  // Diálogo entero, examen hasta la nota, práctica con todos los tipos y los minijuegos; y la guía hasta el último punto
  async dentro(nav, t) {
    const tactil = t !== "pc", { p, ctx, errores } = await abrir(nav, t), u = unidades[0];
    p.on("dialog", (d) => d.accept().catch(() => {}));
    const ir = async (q) => { await p.goto(`${BASE}/modulos/modulo-${u}${q}`); await p.reload(); await p.waitForSelector(".un34u-pagina, .un34u-sala--capa", { timeout: 20000 }); await espera(p, 2600); };
    await ir("");
    decir(t, `unidad ${u}, pantalla de inicio`, await repasar(p, ".un34u-pagina", tactil), errores);
    await foto(p, `${t}-inicio`);
    await pulsa(p, "#tab-dialogos");
    await espera(p, 1500);
    await p.locator(".un34u-sala--capa .un34u-cuerpo :is(li, div, article) button").first().click();
    await p.waitForSelector(".un34-escena", { timeout: 8000 });
    await espera(p, 1500);
    let f = await repasar(p, ".un34-escena", tactil);
    await foto(p, `${t}-dialogo`);
    for (let i = 0; i < 40 && !(await p.locator(".un34-telon").count()); i++) {
      for (let k = 0; k < 4 && (await p.locator(".es-sigue[disabled]").count()); k++) { await p.locator(".un34-consulta .un34-opcion").nth(k).click().catch(() => {}); await espera(p, 200); }
      await pulsa(p, ".es-sigue");
      await espera(p, 120);
    }
    await espera(p, 700);
    if (!(await p.locator(".un34-telon").count())) f.push("el diálogo no termina");
    f.push(...(await repasar(p, ".un34-escena", tactil)));
    await foto(p, `${t}-dialogo-fin`);
    await pulsa(p, ".un34-telon .un34-btn").catch(() => f.push("no se puede cerrar el diálogo"));
    decir(t, "diálogo de principio a fin", [...new Set(f)], errores);

    await ir("?ver=examen");
    f = [];
    const pesa = [];
    p.on("response", (r) => /modulos-\d+-\d+/.test(r.url()) && pesa.push(r.url()));
    await pulsa(p, ".un34u-pie .un34u-btn:last-child");
    await p.waitForSelector(".xm-root", { timeout: 15000 }).catch(() => f.push("el examen no empieza"));
    await espera(p, 900);
    if (pesa.length) f.push(`el examen de una unidad baja las 80 (${pesa.length} ficheros)`);
    f.push(...(await repasar(p, ".xm-root", tactil)));
    await foto(p, `${t}-examen`);
    // A mitad se sale y se vuelve: sigue a medias
    for (let i = 0; i < 40; i++) {
      if (i === 3) {
        await pulsa(p, ".un34u-sala__atras");
        await p.waitForFunction(() => !document.querySelector(".un34u-sala--capa"), null, { timeout: 6000 });
        await espera(p, 300);
        await pulsa(p, "#tab-examen");
        await espera(p, 1800);
        if (!(await p.locator(".un34u-medias").count())) f.push("al salir a medio examen se pierde");
        await foto(p, `${t}-examen-a-medias`);
        await pulsa(p, ".un34u-pie .un34u-btn:last-child");
        await espera(p, 600);
      }
      if (await p.locator(".xm-options button").count()) await pulsa(p, ".xm-options button");
      else if (await p.locator(".xm-input").count()) await p.locator(".xm-input").first().fill("hola");
      if (await p.locator(".xm-q-foot .primary").count()) break;
      await pulsa(p, ".xm-q-foot .gold");
      await espera(p, 150);
    }
    await pulsa(p, ".xm-q-foot .primary");
    await espera(p, 1800);
    if (!(await p.locator(".xm-result").count())) f.push("al entregar no sale la nota");
    f.push(...(await repasar(p, ".xm-root", tactil)));
    await foto(p, `${t}-examen-nota`);
    decir(t, "examen de la clase hasta la nota", [...new Set(f)], errores);

    await ir("?ver=practica");
    await pulsa(p, ".un34u-pie .un34u-btn:last-child");
    await p.waitForSelector(".lp-root", { timeout: 8000 });
    const r = await jugar(p, tactil, { ver: (k) => foto(p, `${t}-practica-${k}`) });
    decir(t, `práctica completa (${Object.keys(r.vistos).join(", ")})`, [...r.fallos, ...(r.fin === "fin" ? [] : [`termina en ${r.fin}`])], errores);

    await ir("?tab=juegos");
    f = [];
    await foto(p, `${t}-juegos-1`);
    await pulsa(p, ".mj-tarjeta");
    await espera(p, 700);
    await foto(p, `${t}-juegos-2`);
    await pulsa(p, ".mj-dos button >> nth=1");
    await pulsa(p, ".mj-juegos button >> nth=1");
    await pulsa(p, ".mj-opciones button");
    if (!(await p.locator(".mj-resultado").count())) f.push("el quiz no responde");
    await espera(p, 300);
    await foto(p, `${t}-juegos-3`);
    await pulsa(p, ".mj-juegos button >> nth=2");
    await p.locator(".mj input").fill("zz");
    await p.keyboard.press("Enter");
    if (!(await p.locator(".mj-pregunta .mal").count())) f.push("«Escribir» no corrige");
    f.push(...(await repasar(p, ".mj", tactil)));
    decir(t, "minijuegos de la unidad", f, errores);

    await ir("?ver=guia");
    f = [];
    let n = 0;
    await p.waitForSelector(".un34g-rollo", { timeout: 20000 }).catch(() => f.push("la guía no se abre"));
    for (; n < 120; n++) {
      const abajo = await p.evaluate(() => { const r = document.querySelector(".un34g-rollo"); if (!r) return true; r.scrollBy(0, r.clientHeight * 0.8); return r.scrollTop + r.clientHeight >= r.scrollHeight - 4; });
      await espera(p, 200);
      if (abajo) break;
    }
    if (n >= 120) f.push("la guía no llega al final");
    await p.locator(".un34u-sala--capa button").filter({ hasText: /Siguiente:/ }).last().click({ timeout: 15000 }).catch(() => f.push("no hay botón al final de la guía"));
    await p.waitForSelector('.un34u-sala--capa[data-sala="palabras"]', { timeout: 8000 }).catch(() => f.push("al acabar la guía no se pasa a Palabras"));
    await foto(p, `${t}-guia-fin`);
    decir(t, `guía hasta el final (${n} avances)`, [...f, ...(await repasar(p, ".un34u-sala--capa", tactil))], errores);
    await ctx.close();
  },
  async clase(nav, t) {
    const { p, ctx, errores } = await abrir(nav, t);
    const deleObj = (o) => Buffer.from(JSON.stringify(o)).toString("base64");
    // El título lleva los caracteres que dan «+» en base64 (el navegador lo lee como un espacio)
    const INVITACION = deleObj({ titulo: "Clase de español >>> ¿~~~?", profesor: "Prueba", fecha: "2030-01-15", hora: "18:00", deberes: "Unidad 1", enlace: "https://example.com/sala" });
    if (!INVITACION.includes("+")) throw Error("la invitación de prueba ya no lleva «+»");
    for (const [que, q] of [["sin invitación", ""], ["invitación rota", "?d=%%%"], ["invitación de un alumno", "?d=" + INVITACION]]) {
      await p.goto(`${BASE}/clase${q}`);
      await p.reload();
      await espera(p, 2200);
      await foto(p, `${t}-${que.replace(/ /g, "-")}`);
      const f = await repasar(p, "main", t !== "pc"), valida = !(await p.getByText("Invitación no válida").count());
      if (valida !== (que === "invitación de un alumno")) f.push(valida ? "da por buena una invitación rota" : "dice «no válida» a una invitación buena");
      decir(t, `/clase ${que}`, f, errores);
    }
    await ctx.close();
  },
  // Sin voz del sistema (WeChat) y con el contenido de la unidad caído
  async red(nav, t) {
    let { p, ctx, errores } = await abrir(nav, t, () => { delete window.speechSynthesis; delete Window.prototype.speechSynthesis; delete window.SpeechSynthesisUtterance; });
    await abrirLeccion(p, unidades[0], 0);
    const r = await jugar(p, t !== "pc");
    decir(t, "lección completa sin voz del sistema", r.fin === "fin" ? [] : [`termina en ${r.fin}`], errores);
    await ctx.close();
    ({ p, ctx, errores } = await abrir(nav, t));
    let caido = true;
    await p.route(/modulo|unidad/i, (x) => (caido && /assets\/.*\.js/.test(x.request().url()) && /(modulo-?\d|unidad-?\d|modulos-\d)/i.test(x.request().url()) ? x.abort() : x.continue()));
    await p.goto(`${BASE}/modulos/modulo-${unidades[1] ?? unidades[0]}`);
    const f = [];
    await p.getByText(/reintentar/i).first().waitFor({ timeout: 25000 }).catch(() => f.push("no avisa de que falta el contenido"));
    await foto(p, `${t}-sin-red`);
    caido = false;
    if (!f.length) { await p.getByText(/reintentar/i).first().click(); await p.getByText(/Empezar|Continuar/).first().waitFor({ timeout: 25000 }).catch(() => f.push("«Reintentar» no recupera la unidad")); }
    decir(t, "unidad sin red y reintentar", f, errores);
    await ctx.close();
  },
};

(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const t of Object.keys(TAM).filter((x) => !solo || x === solo))
    for (const [n, f] of Object.entries(PARTES)) if (!parte || parte === n) await f(nav, t).catch((e) => decir(t, n, ["SE CORTA: " + String(e.message).slice(0, 400)], new Set()));
  await nav.close();
  console.log(malas ? `${malas} con fallos` : "todo bien");
  process.exit(malas ? 1 : 0);
})();
