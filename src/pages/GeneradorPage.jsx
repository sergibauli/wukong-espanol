// v34 · Generador de exámenes: «El horno de Laozi» (八卦炉). Entra un tema y sale un examen.
import * as React from "react";
import { usePila } from "../components/recursos/comun.jsx";
import { ExamenForjado } from "../components/recursos/generador/ExamenForjado.jsx";
import { Forja } from "../components/recursos/generador/Forja.jsx";
import { guardarHistorial, leerHistorial, useForja } from "../components/recursos/generador/logica.js";
import "../styles/v34-recursos-generador.css";

function GeneradorPage() {
  const [tema, setTema] = React.useState("");
  const [nivel, setNivel] = React.useState("A1");
  const [historial, setHistorial] = React.useState(leerHistorial);
  const [guardado, setGuardado] = React.useState(null); // id con que se ha guardado el examen del horno
  const forja = useForja();
  // ?examen=nuevo → el del horno; ?examen=<id> → uno del historial. «Atrás» vuelve al horno.
  const pila = usePila("examen");
  const entrada = pila.valor && historial.find((e) => e.id === pila.valor);
  const examen = pila.valor === "nuevo" ? forja.examen : entrada?.data;
  const meta = entrada ? { level: entrada.level, theme: entrada.theme } : { level: forja.nivel, theme: forja.tema };
  const perdido = pila.valor && !examen;
  React.useEffect(() => { if (perdido) pila.cerrar(); }, [perdido]);
  React.useEffect(() => setGuardado(null), [forja.examen]);

  const completo = examen && { ...examen, level: examen.level || meta.level, theme: examen.theme || meta.theme };
  const fuenteDe = (e, m) => e && { tipo: "practica", examen: { ...e, level: e.level || m.level, theme: e.theme || m.theme }, extra: { tipo: "Examen temático", tipoZh: "主题试卷", sello: "题", codigo: `Nivel ${e.level || m.level} · Tema propio` } };
  const guardar = () => {
    if (!forja.examen || guardado) return;
    const id = `examen-${Date.now()}`;
    const lista = [{ id, mode: "examen", level: forja.nivel, theme: forja.tema, createdAt: Date.now(), data: forja.examen }, ...historial].slice(0, 30);
    setHistorial(lista);
    guardarHistorial(lista);
    setGuardado(id);
  };
  const borrar = (indice) => {
    if (historial[indice]?.id === guardado) setGuardado(null);
    const lista = historial.filter((_, i) => i !== indice);
    setHistorial(lista);
    guardarHistorial(lista);
  };
  const abrirGuardado = (e) => { setTema(e.theme); setNivel(e.level); pila.abrir(e.id); };

  if (completo) return <ExamenForjado key={pila.valor} examen={completo} volver={pila.cerrar} guardar={guardar} guardado={!!guardado} yaGuardado={!!entrada} fuente={fuenteDe(examen, meta)} />;
  return (
    <Forja tema={tema} setTema={setTema} nivel={nivel} setNivel={setNivel} forja={forja} historial={historial} abrirGuardado={abrirGuardado} borrar={borrar}
      abrirExamen={() => pila.abrir("nuevo")} guardar={guardar} guardado={!!guardado} fuente={fuenteDe(forja.examen, forja)} />
  );
}
export { GeneradorPage as default };
