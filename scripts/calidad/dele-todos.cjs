// Abre TODOS los exámenes DELE (80 oficiales y 200 de práctica) en cada prueba o destreza y avisa de errores, pantallas vacías, desbordes y mandos sin nombre.
// Uso: node scripts/calidad/dele-todos.cjs [--base URL] [--solo oficial|practica] [--nivel A1] [--movil]   (unos 6 min todo)
const { chromium } = require("playwright");
const arg = process.argv.slice(2), op = (n, d) => { const i = arg.indexOf(n); return i < 0 ? d : arg[i + 1]; };
const base = op("--base", "http://127.0.0.1:5200/#"), solo = op("--solo"), movil = arg.includes("--movil");
const niveles = op("--nivel") ? [op("--nivel")] : ["A1", "A2", "B1", "B2"];
(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  let mal = 0, vistas = 0;
  const recorrer = async (nivel, tipo) => {
    const c = await nav.newContext({ viewport: movil ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: movil, hasTouch: movil, serviceWorkers: "block", reducedMotion: "reduce" });
    await c.addInitScript(() => { sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 7200e3)); });
    const p = await c.newPage(); let donde = "", vistos = new Set();
    const di = (x) => { const k = donde + x; if (!vistos.has(k)) { vistos.add(k); mal++; console.log(`${donde}: ${x}`); } };
    await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    p.on("pageerror", (e) => /Clerk/.test(e.message) || di("JS " + e.message.slice(0, 160)));
    p.on("console", (m) => m.type() === "error" && !/ERR_FAILED|Failed to load resource|WebGL|Clerk/i.test(m.text()) && di("consola " + m.text().slice(0, 160)));
    p.on("response", (r) => r.status() >= 400 && di(`${r.status()} ${r.url().slice(-80)}`));
    const mira = async () => {
      vistas++;
      const r = await p.evaluate(() => {
        const s = document.querySelector(".de34n"); if (!s) return { falta: document.body.innerText.slice(0, 80) };
        const e = s.querySelector(".de34n-escena") || s, t = e.innerText || "";
        const ve = (x) => x.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && x.getBoundingClientRect().width;
        return {
          corto: t.trim().length < 25 ? t : "", raro: (t.match(/undefined|\[object|NaN|null\b.{0,20}/) || [])[0], desborde: document.documentElement.scrollWidth - innerWidth,
          sinNombre: [...s.querySelectorAll("button,a[href]")].filter((b) => ve(b) && !(b.innerText.trim() || b.getAttribute("aria-label") || b.title)).length,
          fotos: [...s.querySelectorAll("img")].filter((i) => !/picsum/.test(i.src) && i.complete && !i.naturalWidth && ve(i)).map((i) => i.src.slice(-60)).join(),
          opciones: s.querySelectorAll("[role=radio]").length,
          vacias: [...s.querySelectorAll("[role=radio]")].filter((o) => o.innerText.replace(/\s/g, "").length < 1).length,
        };
      });
      for (const [k, v] of Object.entries(r)) if (v && k !== "opciones" && !(k === "desborde" && v <= 0)) di(`${k}: ${v}`);
      return r;
    };
    for (let n = 1; n <= (tipo === "oficial" ? 40 : 60); n++) {
      donde = `/${tipo === "oficial" ? "oficial" : "examenes"}/${nivel}/${n}`;
      await p.goto(base + donde);
      const llega = await p.waitForFunction(() => document.querySelector(".de34n") || /no existe|no hay|no encontr/i.test(document.querySelector("main")?.innerText || ""), null, { timeout: 25000 }).then(() => p.locator(".de34n").count(), () => -1);
      if (llega < 0) { di("no carga"); continue; }
      if (!llega) { console.log(`${tipo} ${nivel}: ${n - 1} exámenes`); break; }
      const ir = (i) => p.evaluate((i) => { const b = document.querySelectorAll(".de34n-pruebas button"); b[i]?.click(); return b.length; }, i);
      const total = await ir(0);
      for (let i = 0; i < total; i++) {
        donde = donde.split(" ")[0] + ` prueba ${i + 1}`;
        await ir(i); await p.waitForTimeout(60); await mira();
        const tareas = await p.evaluate(() => document.querySelectorAll(".de34n-grupo").length);
        for (let k = 1; k < tareas; k++) { donde = donde.split(" tarea")[0] + ` tarea ${k + 1}`; await p.evaluate((k) => document.querySelectorAll(".de34n-grupo")[k]?.querySelector("button")?.click(), k); await p.waitForTimeout(50); await mira(); }
        donde = donde.split(" tarea")[0];
      }
    }
    await c.close();
  };
  const cola = niveles.flatMap((n) => ["oficial", "practica"].filter((t) => !solo || t === solo).map((t) => [n, t]));
  await Promise.all([0, 1].map(async () => { while (cola.length) await recorrer(...cola.shift()).catch((e) => { mal++; console.log("PRUEBA " + e.message.slice(0, 200)); }); }));
  await nav.close();
  console.log(`${vistas} pantallas · ${mal} avisos`);
  process.exit(mal ? 1 : 0);
})();
