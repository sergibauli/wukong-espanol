// Comprueba la impresión con PDF de verdad: bloques partidos o perdidos, títulos huérfanos, páginas casi vacías,
// texto fuera de margen o encima del pie, numeración y nº de páginas del PDF = vista previa.
//   VITE_SIN_CLERK=1 npx vite --port 5195
//   NODE_PATH=$(npm root -g) node scripts/impresion/comprobar.cjs [--base http://localhost:5195] [--sin-pdf] [--pdf CARPETA] caso…
// caso: u8 (cuaderno entero) · u8c2 (clase) · u8d (deberes, 3 ejercicios) · e8 (examen de unidad) · A1-1 (oficial) · pB1-0 (práctica)
//   con sufijos: +tinta +papel +sinzh +trans
const { chromium } = require("playwright");
const fs = require("fs");
const args = process.argv.slice(2);
const valor = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args.splice(i, 2)[1]; };
const marca = (n) => { const i = args.indexOf(n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const BASE = valor("--base", "http://localhost:5195"), DIR = valor("--pdf", ""), SIN_PDF = marca("--sin-pdf"), FOTO = marca("--foto");
const VENTANA = valor("--ventana", "1440x900").split("x").map(Number);

function leer(texto) {
  const [c, ...suf] = texto.split("+");
  const op = { ahorrarTinta: suf.includes("tinta"), ahorrarPapel: suf.includes("papel"), zh: !suf.includes("sinzh"), transcripciones: suf.includes("trans"), solDeberes: true };
  let m;
  if ((m = /^u(\d+)(?:c(\d+))?(d)?$/.exec(c))) return [{ que: "cuaderno", unidad: +m[1], clase: m[2] ? +m[2] : undefined, modo: m[3] ? "deberes" : undefined }, op];
  if ((m = /^e(\d+)$/.exec(c))) return [{ que: "unidad", unidad: +m[1] }, op];
  if ((m = /^p([AB]\d)-(\d+)$/.exec(c))) return [{ que: "practica", nivel: m[1], n: +m[2] }, op];
  if ((m = /^([AB]\d)-(\d+)(d)?$/.exec(c))) return [{ que: "oficial", nivel: m[1], n: +m[2], modo: m[3] ? "deberes" : undefined }, op];
  throw Error("caso desconocido: " + texto);
}

function revisar() {
  const fallos = [];
  const doc = document.querySelector(".ip-mesa .hp-doc");
  const paginas = [...doc.querySelectorAll(".hp-pagina")];
  const alturas = new Map([...document.querySelectorAll(".hp-medidor [data-m]")].map((n) => [n.dataset.m, n.getBoundingClientRect().height]));
  const vistos = new Map();
  const total = paginas.length;
  paginas.forEach((p, i) => {
    const n = i + 1, r = p.getBoundingClientRect(), mm = r.width / 210;
    const y = (v) => (v - r.top) / mm, x = (v) => (v - r.left) / mm;
    for (const b of p.querySelectorAll("[data-b]")) {
      vistos.set(b.dataset.b, (vistos.get(b.dataset.b) || 0) + 1);
      const h = (b.getBoundingClientRect().height / mm) * (96 / 25.4), pad = parseFloat(b.style.paddingBottom) || 0;
      const m = alturas.get(b.dataset.b);
      if (m && !b.classList.contains("lisa") && Math.abs(h - pad - m) > 1.5) fallos.push(`p${n}: «${b.dataset.b}» mide ${h | 0}px y se midió ${m | 0}px`);
    }
    if (p.classList.contains("hp-portada")) return;
    const cuerpo = p.querySelector(".hp-cuerpo"), pie = y(p.querySelector(".hp-pie-n").getBoundingClientRect().top);
    let fin = 0;
    const camina = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    while (camina.nextNode()) {
      const t = camina.currentNode;
      if (!t.textContent.trim() || t.parentElement.closest(".hp-viga") || getComputedStyle(t.parentElement).display === "none") continue;
      const g = document.createRange();
      g.selectNodeContents(t);
      const enPie = t.parentElement.closest(".hp-pie");
      for (const c of g.getClientRects()) {
        if (!c.width) continue;
        if (x(c.left) < 15.4 || x(c.right) > 194.8) fallos.push(`p${n}: texto fuera de margen (${x(c.left).toFixed(0)}–${x(c.right).toFixed(0)} mm) «${t.textContent.trim().slice(0, 40)}»`);
        if (!enPie && y(c.bottom) > 281.5) fallos.push(`p${n}: texto sobre el pie «${t.textContent.trim().slice(0, 40)}»`);
      }
    }
    for (const h of cuerpo.querySelectorAll(".hp-b, .hp-grupo, .hp-apuntes, .hp-lineas i")) fin = Math.max(fin, y(h.getBoundingClientRect().bottom) - (parseFloat(h.style?.paddingBottom) || 0) / (96 / 25.4));
    if (fin > pie + 0.3) fallos.push(`p${n}: contenido hasta ${fin.toFixed(1)} mm, el pie empieza en ${pie.toFixed(1)}`);
    if (fin < 27 + 252 * 0.45 && n < total) fallos.push(`p${n}: casi vacía (acaba en ${fin.toFixed(0)} mm)`);
    // Huérfanos: la página acaba en un título, una cabecera o unas instrucciones
    const ult = [...cuerpo.querySelectorAll(".hp-b")].pop();
    if (ult && /^(HEADER|H3|H4)$/.test(ult.firstElementChild?.tagName || "") && !ult.querySelector(".hp-apertura")) fallos.push(`p${n}: título huérfano «${ult.textContent.slice(0, 40)}»`);
    if (!p.querySelector(".hp-pie").textContent.includes(`Página ${n} de ${total}`)) fallos.push(`p${n}: numeración`);
    // Un texto cortado tiene que ser mayor que una página
    for (const g of cuerpo.querySelectorAll(".hp-grupo.sigue:not(.continua):is(.lectura, .documento)")) {
      const id = g.querySelector("[data-b]").dataset.b, original = document.querySelector(`.hp-medidor [data-m="${CSS.escape(id)}"]`)?.closest("[data-g]");
      if (original && original.getBoundingClientRect().height < (252 - 11) * (96 / 25.4)) fallos.push(`p${n}: texto partido que cabía entero «${id}» (${(original.getBoundingClientRect().height / (96 / 25.4)) | 0} mm)`);
    }
  });
  for (const [id, v] of vistos) if (v > 1) fallos.push(`bloque repetido «${id}»`);
  if (!document.querySelector(".ip-grupo")) for (const id of alturas.keys()) if (!id.includes("#") && !vistos.has(id) && !/-apx$|-notas$|^deberes/.test(id)) fallos.push(`bloque perdido «${id}»`);
  for (const im of doc.querySelectorAll("img")) if (im.complete && !im.naturalWidth) fallos.push("imagen que no carga " + im.src);
  return { total, fallos: [...new Set(fallos)] };
}

(async () => {
  const nav = await chromium.launch();
  let mal = 0;
  const cola = [...args];
  const trabajo = async () => {
    const p = await nav.newPage({ viewport: { width: VENTANA[0], height: VENTANA[1] } });
    let errores = [];
    p.on("pageerror", (e) => errores.push(String(e).slice(0, 200)));
    p.on("console", (m) => m.type() === "error" && !/Failed to load resource|net::/.test(m.text()) && errores.push(m.text().slice(0, 200)));
    p.on("request", (r) => /googleapis|gstatic/.test(r.url()) && errores.push("pide " + r.url()));
    await p.addInitScript(() => { sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 3600e3)); });
    await p.goto(BASE, { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(1500);
    while (cola.length) {
      const texto = cola.shift(), [caso, op] = leer(texto);
      errores = [];
      try {
        await p.evaluate(async ([c, o]) => (await import("/scripts/impresion/arnes.jsx")).montar(c, o), [caso, op]);
        if (caso.modo) {
          await p.waitForSelector(".ip-modos button");
          if (caso.que !== "cuaderno") await p.locator(".ip-modos button").nth(1).click();
          await p.waitForSelector(".ip-grupo .ip-opt:not(.cab) input", { state: "attached" });
          await p.evaluate(() => { const l = [...document.querySelectorAll(".ip-grupo .ip-opt:not(.cab) input")]; [0, Math.floor(l.length / 2), l.length - 1].forEach((i) => l[i].click()); });
        }
        await p.waitForSelector(".hp-pagina", { timeout: 30000 });
        await p.evaluate(() => document.fonts.ready.then(() => 0)); // con letras lentas, revisar cuando ya han llegado
        await p.waitForTimeout(900);
        const { total, fallos } = await p.evaluate(revisar);
        if (FOTO) await p.screenshot({ path: `${DIR || "."}/${texto}.png` });
        if (!SIN_PDF) {
          await p.evaluate(() => Promise.all([...document.querySelectorAll(".ip-mesa img")].map((i) => i.decode().catch(() => 0))));
          const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true });
          if (DIR) fs.writeFileSync(`${DIR}/${texto}.pdf`, pdf);
          const n = Math.max(...[...pdf.toString("latin1").matchAll(/\/Type \/Pages\b[^>]*?\/Count (\d+)/g)].map((m) => +m[1]));
          if (n !== total) fallos.push(`el PDF tiene ${n} páginas y la vista previa ${total}`);
        }
        fallos.push(...errores.slice(0, 3));
        mal += fallos.length;
        console.log(`${fallos.length ? "MAL" : "ok "} ${texto}: ${total} páginas${fallos.map((f) => "\n      " + f).slice(0, 12).join("")}${fallos.length > 12 ? `\n      … y ${fallos.length - 12} más` : ""}`);
      } catch (e) {
        mal++;
        console.log(`MAL ${texto}: ${e.message.split("\n")[0]} ${errores[0] || ""}`);
        await p.reload().catch(() => 0);
        await p.waitForTimeout(1500);
      }
    }
  };
  await Promise.all([trabajo(), trabajo(), trabajo()]);
  await nav.close();
  console.log(mal ? `${mal} fallos` : "Todo bien");
  process.exit(mal ? 1 : 0);
})();
