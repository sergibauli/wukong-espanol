// Juega hasta el final las escenas de la guía como un alumno (con sus fallos): puertas, faroles, campana, imprenta, cajones, bastón, reloj, rueda, torre y lugares.
// Uso: node scripts/calidad/guia-juega.cjs [--base URL] [--tam pc|tableta|movil|apaisado] [--clases 41.1,75.1,…]
const { chromium } = require("playwright");
const op = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; };
const BASE = op("--base", "http://127.0.0.1:5190/#"), TAM = { pc: [1440, 900], tableta: [820, 1180], movil: [390, 844], apaisado: [844, 390] };
const t = op("--tam", "movil"), [width, height] = TAM[t], tactil = t !== "pc";
const cola = op("--clases", "41.1,75.1,53.1,55.1,78.1,34.1,21.1,11.1,9.1,10.1,12.1,12.2,35.1,14.1,4.1,30.1").split(",");
const malos = [], hechas = {};
(async () => {
  const nav = await chromium.launch();
  const hilo = async () => {
    const ctx = await nav.newContext({ viewport: { width, height }, hasTouch: tactil, isMobile: tactil, serviceWorkers: "block", reducedMotion: "reduce" });
    await ctx.addInitScript(() => { if (location.protocol === "about:") return; sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 3600e3); });
    const p = await ctx.newPage();
    let q = "";
    const mal = (x) => malos.push(`${q}: ${x}`);
    await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    p.on("pageerror", (e) => /clerk/i.test(e.message) || mal("JS " + e.message.slice(0, 160)));
    p.on("console", (m) => m.type() === "error" && !/ERR_|Failed to load|clerk|WebGL/i.test(m.text()) && mal("consola " + m.text().slice(0, 160)));
    while (cola.length) {
      q = cola.shift();
      const [u, c] = q.split(".");
      await p.goto("about:blank");
      await p.goto(`${BASE}/modulos/modulo-${u}?clase=${c}&ver=guia`, { waitUntil: "domcontentloaded" });
      const T = p.locator("[data-acto]");
      await T.first().waitFor({ timeout: 40000 });
      for (let k = 0, n = await T.count(); k < n; k++) {
        const A = T.nth(k), tipo = await A.getAttribute("data-acto"), toca = (l) => l.click({ timeout: 6000 }), dicho = async () => (await A.locator(".un38g-palabra .un38g-tablilla:not(.un38g-cae) > b").allInnerTexts()).join("|");
        try {
          const vueltas = await A.locator(".un38g-vueltas i").count();
          if (["puertas", "faroles", "campana"].includes(tipo)) {
            const ops = A.locator({ puertas: ".un38g-puerta", faroles: ".un38g-farol", campana: ".un38g-carteles button" }[tipo]);
            if (tipo === "campana") await toca(A.locator(".un38g-campana"));
            for (let r = 0; r < vueltas; r++) {
              const sigue = A.locator(".un38g-mandos .es-oro");
              for (let i = 0; i < (await ops.count()) && !(await sigue.count()); i++) await toca(ops.nth(i));
              if (!(await sigue.count())) { mal(`${tipo}: la ronda ${r + 1} no se puede acertar`); break; }
              await toca(sigue);
            }
          } else if (tipo === "tipos") {
            for (let r = 0; r < vueltas; r++) {
              const sigue = A.locator(".un38g-mandos .es-oro");
              for (let z = 0; z < 40 && !(await sigue.count()); z++) {
                for (const x of (await A.locator(".un38g-bandeja [data-mal]").evaluateAll((l) => l.map((b) => [...b.parentElement.children].indexOf(b))))) await toca(A.locator(".un38g-bandeja > *").nth(x));
                for (;;) { const L = A.locator(".un38g-caja .un38g-tipo:not([disabled])"), h = await L.count(); if (!h || (await sigue.count())) break; await toca(L.nth(Math.floor(Math.random() * h))); }
              }
              if (!(await sigue.count())) { mal(`tipos: la frase ${r + 1} no se completa`); break; }
              await toca(sigue);
            }
          } else if (tipo === "gabinete") {
            const C = A.locator(".un38g-cajones button"), h = await C.count();
            for (let i = 0; i < h; i++) await toca(C.nth(i));
            if ((await A.locator("[data-abierto]").count()) !== h) mal("gabinete: no se abren todos");
            await toca(A.getByRole("button", { name: /^Reto/ }));
            for (let r = 0; r < 3; r++) {
              for (let i = 0; i < h && !/Ese es/.test(await A.innerText()); i++) await toca(C.nth(i));
              await p.waitForTimeout(1850);
            }
            if (!/Reto superado/.test(await A.innerText())) mal("gabinete: el reto no termina");
            await toca(A.getByRole("button", { name: /Salir/ }));
          } else if (tipo === "baston") {
            const B = A.locator(".un38g-teclas button, .un38g-mandos > button"), vistos = new Set();
            for (let i = 0, h = await B.count(); i < h; i++) { await toca(B.nth(i)); await p.waitForTimeout(290); vistos.add(await dicho()); }
            if (vistos.size < Math.min(2, await B.count())) mal(`bastón: la palabra no cambia (${[...vistos]})`);
            for (let i = 0, h = Math.min(4, await A.locator(".un38g-tira button").count()); i < h; i++) await toca(A.locator(".un38g-tira button").nth(i));
          } else if (tipo === "reloj") {
            const v0 = await dicho();
            await toca(A.locator(".es-redondo").last());
            const v1 = await dicho();
            if (v0 === v1) mal("reloj: el botón no lo mueve");
            const b = await A.locator(".un38g-reloj").boundingBox();
            await A.locator(".un38g-reloj").click({ position: { x: b.width / 2, y: b.height * 0.85 } });
            if (!/media/.test(await dicho())) mal(`reloj: la aguja abajo no da «media», sino ${await dicho()}`);
          } else if (tipo === "rueda") {
            const B = A.locator(".un38g-rueda button"), h = await B.count(), v = new Set();
            for (let i = 0; i < h; i++) { await toca(B.nth(i)); v.add(await dicho()); }
            if (v.size !== h) mal(`rueda: ${v.size} de ${h}`);
          } else if (tipo === "torre") {
            const v = new Set([await dicho()]);
            for (let i = 0; i < 9; i++) { await toca(A.locator(".es-redondo").last()); v.add(await dicho()); }
            await A.locator(".un38g-torre").click({ position: { x: 40, y: 0.85 * (await A.locator(".un38g-torre").boundingBox()).height } });
            if (v.size !== 10 || (await A.locator(".un38g-torre").getAttribute("aria-valuenow")) % 10 !== 2) mal(`torre: ${v.size} pisos, al tocar abajo ${await A.locator(".un38g-torre").getAttribute("aria-valuenow")}`);
          } else if (tipo === "lugar") {
            const B = A.locator(".un38g-sitios button"), v = new Set();
            for (let i = 0, h = await B.count(); i < h; i++) { await toca(B.nth(i)); v.add(await dicho()); await p.waitForTimeout(150); if (!(await A.locator(".un38g-lugar img").last().evaluate((e) => e.complete && e.naturalWidth))) mal(`lugar: sin imagen ${await dicho()}`); }
            if (v.size !== (await B.count())) mal("lugar: se repiten");
          } else continue;
          hechas[tipo] = (hechas[tipo] || 0) + 1;
        } catch (e) { mal(`${tipo} n.º ${k + 1}: ${e.message.split("\n")[0]}`); }
      }
    }
    await ctx.close();
  };
  await Promise.all([hilo(), hilo(), hilo()]);
  await nav.close();
  console.log(t, JSON.stringify(hechas), malos.length ? `\n${malos.join("\n")}` : "todo bien");
  process.exitCode = malos.length ? 1 : 0;
})();
