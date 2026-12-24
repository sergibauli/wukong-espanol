// #/gramatica · «El ensamble» 榫卯: la gramática como piezas que encajan. ?tema=ser-estar abre un tema.
import * as React from "react";
import { GRAMMAR_TOPICS } from "../data/gramatica.js";
import { useAncho, usePila } from "../components/recursos/comun.jsx";
import { ESQUEMAS } from "../components/recursos/gramatica/esquemas.js";
import Lista from "../components/recursos/gramatica/Lista.jsx";
import Tema, { Cerrojo } from "../components/recursos/gramatica/Tema.jsx";
import "../styles/v34-recursos-gramatica.css";

const NIVELES = {
  A1: { label: "Nivel A1", labelCn: "入门级" },
  A2: { label: "Nivel A2", labelCn: "基础级" },
  B1: { label: "Nivel B1", labelCn: "进阶级" },
  B2: { label: "Nivel B2", labelCn: "熟练级" },
};
const CATEGORIAS = {
  verbos: "Verbos 动词", sustantivos: "Sustantivos 名词", pronombres: "Pronombres 代词", conectores: "Conectores 连接词",
  preposiciones: "Preposiciones 介词", sintaxis: "Sintaxis 句法", pronunciación: "Pronunciación 发音", vocabulario: "Vocabulario 词汇",
  subjuntivo: "Subjuntivo 虚拟式", oraciones: "Oraciones 句子", discurso: "Discurso 语篇", voz: "Voz 语态", tiempos: "Tiempos 时态",
};
// Cada tema va con su nivel inicial («A2-B1» → A2); el orden de la lista es también el de anterior / siguiente
const nivelDe = (t) => t.level.split("-")[0].trim();
const GRUPOS = Object.fromEntries(Object.keys(NIVELES).map((n) => [n, GRAMMAR_TOPICS.filter((t) => nivelDe(t) === n && ESQUEMAS[t.id])]));
const ORDEN = Object.values(GRUPOS).flat();
// Retos resueltos y último tema visto: solo mientras la app está abierta
const memoria = { resueltos: new Set(), ultimo: null };

export default function GramaticaPage() {
  const ancho = useAncho(), { valor, abrir, cerrar, restaurar } = usePila("tema");
  const pedido = ORDEN.find((t) => t.id === valor), base = ORDEN.find((t) => t.id === memoria.ultimo) || ORDEN[0];
  const tema = pedido || (ancho ? base : null);
  const [nivel, setNivel] = React.useState(nivelDe(tema || base)), [resueltos, setResueltos] = React.useState(memoria.resueltos);
  React.useEffect(() => { if (tema) { memoria.ultimo = tema.id; setNivel(nivelDe(tema)); } }, [tema?.id]);
  React.useLayoutEffect(() => { if (!ancho) restaurar(); }, [!!tema, ancho]);
  const resolver = (id, si) => setResueltos((r) => { const n = new Set(r); if (si) n.add(id); else n.delete(id); memoria.resueltos = n; return n; });
  const i = ORDEN.indexOf(tema);
  const pasar = (d) => { const t = ORDEN[i + d]; if (t) abrir(t.id, { sustituir: true }); };

  const enLista = ancho ? null : (nivelDe(base) === nivel ? base : GRUPOS[nivel][0]);
  const lista = (
    <Lista grupos={GRUPOS} nombres={NIVELES} nivel={nivel} setNivel={setNivel} activo={ancho ? tema?.id : null} resueltos={resueltos} alAbrir={(id) => abrir(id, { sustituir: ancho })}
      cabecera={!ancho && (
        <header className="gportada" data-nivel={nivel}>
          <div><h1>El ensamble <span lang="zh">榫卯</span></h1><p>Cada regla, una pieza que encaja <span lang="zh">每条语法都严丝合缝</span></p></div>
          <Cerrojo tema={enLista} nivel={nivel} resuelto={resueltos.has(enLista.id)} accion={{ n: 0, tipo: "" }} />
        </header>
      )} />
  );
  return (
    <div className={`re34 re34-gramatica gm-no-adapt ${ancho ? "es-ancho" : "es-movil"} ${!ancho && tema ? "con-tema" : ""}`}>
      {(ancho || !tema) && lista}
      {tema && <Tema tema={tema} nivel={nivelDe(tema)} numero={i + 1} total={ORDEN.length} categoria={CATEGORIAS[tema.category] || tema.category} movil={!ancho} resuelto={resueltos.has(tema.id)} onResuelto={(si) => resolver(tema.id, si)} alCerrar={cerrar} alPasar={pasar} />}
    </div>
  );
}
