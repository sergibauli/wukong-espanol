import * as React from "react";
import { ChevronDownIcon, ChevronUpIcon, Maximize2Icon, Minimize2Icon } from "lucide-react";
import TextoDele from "../dele/TextoDele.jsx";

export function tieneMaterial(tarea) {
  const m = tarea.material;
  return Boolean(tarea.texto || m?.bloques?.length || m?.fragmentos?.length || m?.textos?.length || (m?.enunciados?.length > 0 && tarea.tipo !== "relacionar"));
}
/** Texto de lectura de una tarea: panel propio a un lado o, en pantallas estrechas, pegado arriba y plegable */
export function MaterialLectura({ tarea, zoom, setZoom, hojaRef }) {
  // En móvil y tableta vertical el texto se queda pegado arriba, a media altura, con las preguntas debajo
  const [alto, setAlto] = React.useState("medio"); // "plegado" | "medio" | "completo"
  // A media altura, la hoja termina al pie de una línea entera, nunca a mitad de renglón
  const hoja = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = hoja.current;
    if (!el) return undefined;
    const ajustar = () => {
      el.style.maxHeight = "";
      if (alto !== "medio" || el.scrollHeight <= el.clientHeight + 4 || !window.matchMedia("(max-width: 1023px)").matches) return;
      const arriba = el.getBoundingClientRect().top - el.scrollTop;
      const tope = el.clientHeight - 10;
      let pie = 0;
      const textos = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const rango = document.createRange();
      while (textos.nextNode()) {
        if (!textos.currentNode.data.trim() || textos.currentNode.parentElement.closest(".sx-hoja-cab")) continue;
        rango.selectNodeContents(textos.currentNode);
        const lineas = [...rango.getClientRects()].map((r) => r.bottom - arriba);
        pie = Math.max(pie, ...lineas.filter((y) => y <= tope));
        if (lineas.some((y) => y > tope)) break;
      }
      if (pie > 120) el.style.maxHeight = `${Math.round(pie + 10)}px`;
    };
    ajustar();
    document.fonts?.ready.then(() => hoja.current === el && ajustar());
    window.addEventListener("resize", ajustar);
    return () => window.removeEventListener("resize", ajustar);
  }, [alto, zoom, tarea]);
  const m = tarea.material;
  const hayEnunciados = m?.enunciados?.length > 0 && tarea.tipo !== "relacionar";
  if (!tieneMaterial(tarea)) return null;
  return (
    <div className="sx-rollo gm-no-adapt" data-alto={alto}>
      <div className="sx-hoja" ref={(el) => { hoja.current = el; if (hojaRef) hojaRef.current = el; }} style={{ "--sx-zoom": zoom }}>
        <div className="sx-hoja-cab">
          <span>
            {tarea.genero || "Texto"} · <span lang="zh-CN">原文</span>
          </span>
          <span className="sx-hoja-tools">
            <button type="button" className="exs-alto" onClick={() => setAlto((v) => (v === "plegado" ? "medio" : "plegado"))} aria-expanded={alto !== "plegado"} aria-label={alto === "plegado" ? "Mostrar el texto · 显示原文" : "Plegar el texto · 收起原文"}>
              {alto === "plegado" ? <ChevronDownIcon size={18} /> : <ChevronUpIcon size={18} />}
            </button>
            <button type="button" className="exs-alto" onClick={() => setAlto((v) => (v === "completo" ? "medio" : "completo"))} aria-label={alto === "completo" ? "Texto a media altura · 半屏显示" : "Texto a toda la pantalla · 全屏显示"}>
              {alto === "completo" ? <Minimize2Icon size={16} /> : <Maximize2Icon size={16} />}
            </button>
            <button type="button" onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.1).toFixed(2)))} aria-label="Letra más pequeña · 缩小字体">
              A−
            </button>
            <button type="button" onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))} aria-label="Letra más grande · 放大字体">
              A+
            </button>
          </span>
        </div>
        {tarea.tituloTexto && <h3>{tarea.tituloTexto}</h3>}
        {tarea.texto && <TextoDele texto={tarea.texto} variante="lectura" />}
        {m?.bloques?.length > 0 && (
          <div className="sx-bloques">
            {m.bloques.map((bl) => (
              <div key={bl.letra} className="sx-bloque">
                <div className="sx-bloque-cab">
                  <span className="sx-letra">{bl.letra}</span>
                  {bl.titulo}
                </div>
                <TextoDele texto={bl.texto} variante="compacto" data-bloque={bl.letra} />
              </div>
            ))}
          </div>
        )}
        {hayEnunciados && (
          <div className="sx-bloque" style={{ marginTop: 12 }}>
            <div className="sx-bloque-cab">Enunciados · 陈述</div>
            <ul className="sx-lista-num">
              {m.enunciados.map((en, i) => (
                <li key={i}>
                  <span>{i + 1}</span>
                  <span>{en}</span>
                </li>
              ))}
            </ul>
            {typeof m.sobrantes === "number" && m.sobrantes > 0 && <p style={{ fontSize: 12, margin: "8px 0 0" }}>Hay {m.sobrantes} opciones que no se utilizan · 有{m.sobrantes}个选项不使用</p>}
          </div>
        )}
        {m?.fragmentos?.length > 0 && (
          <div className="sx-bloques">
            {m.fragmentos.map((fr) => (
              <div key={fr.letra} className="sx-bloque">
                <div className="sx-bloque-cab">
                  <span className="sx-letra">{fr.letra}</span>
                  Fragmento · 片段
                </div>
                <TextoDele texto={fr.texto} variante="compacto" />
              </div>
            ))}
          </div>
        )}
        {m?.textos?.length > 0 && (
          <div className="sx-bloques">
            {m.textos.map((tx, i) => (
              <div key={i} className="sx-bloque">
                {(tx.titulo || tx.tituloTexto) && <div className="sx-bloque-cab">{tx.titulo || tx.tituloTexto}</div>}
                <TextoDele texto={tx.texto} variante="compacto" />
              </div>
            ))}
          </div>
        )}
        {(tarea.palabras || tarea.fuente) && (
          <div className="sx-hoja-pie">
            {tarea.palabras ? <span>{tarea.palabras} palabras · 词</span> : null}
            {tarea.fuente && <i>{tarea.fuente}</i>}
          </div>
        )}
      </div>
    </div>
  );
}
