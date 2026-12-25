// Un nivel de los exámenes modelo DELE (#/oficial/A1…B2): datos, filtros y elección. La pantalla la pinta MesaModelos.
import * as React from "react";
import { useParams, useSearchParams } from "react-router";
import { BookOpenIcon, HeadphonesIcon, PenLineIcon, MicIcon } from "lucide-react";
import { LightShell } from "../../components/layout/LightShell.jsx";
import { MesaModelos } from "../../components/dele/MesaModelos.jsx";
import { i as nivelValido, l as cargarModelos } from "../../lib/oficial-loader.js";
import { borradoresOficiales } from "../../lib/oficialMio.js";
import { TITULOS, ambitoDe } from "../../data/oficial/titulos.js";
import { navidadActiva } from "../../components/navidad/Navidad.jsx";
import { MODELOS_NAVIDAD } from "../../components/dele/FilaNavidad.jsx";
import "../../styles/v34-dele-oficial.css";
import "../../styles/v36-oficial-lista.css";

const NIVELES = {
  A1: { nombre: "Acceso", zh: "入门级", partes: [["Lectura", "45′"], ["Audición", "25′"], ["Escritura", "25′"], ["Oral", "15′"]] },
  A2: { nombre: "Plataforma", zh: "基础级", partes: [["Lectura", "60′"], ["Audición", "35′"], ["Escritura", "45′"], ["Oral", "15′"]] },
  B1: { nombre: "Umbral", zh: "进阶级", partes: [["Lectura", "70′"], ["Audición", "40′"], ["Escritura", "60′"], ["Oral", "15′"]] },
  B2: { nombre: "Avanzado", zh: "高阶级", partes: [["Lectura", "70′"], ["Audición", "40′"], ["Escritura", "80′"], ["Oral", "20′"]] },
};
const ICONOS_PARTE = [BookOpenIcon, HeadphonesIcon, PenLineIcon, MicIcon];
const sinTildes = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function resultado(nivel, id) {
  try {
    return JSON.parse(localStorage.getItem(`oficial_res_${nivel}_${id}`) || "null");
  } catch {
    return null;
  }
}

export default function OficialNivelPage() {
  const { level: raw = "A1" } = useParams();
  const nivel = NIVELES[String(raw).toUpperCase()] ? String(raw).toUpperCase() : "A1";
  const [params, setParams] = useSearchParams();
  const [estado, setEstado] = React.useState({ nivel: null, lista: [], fallo: false });
  const [intento, setIntento] = React.useState(0);
  const [busca, setBusca] = React.useState("");
  const [filtro, setFiltro] = React.useState("todos");
  React.useEffect(() => setFiltro("todos"), [nivel]);

  React.useEffect(() => {
    window.scrollTo({ top: 0 });
    let vivo = true;
    (nivelValido(nivel) ? cargarModelos(nivel) : Promise.resolve([]))
      .then((r) => vivo && setEstado({ nivel, lista: r || [] }))
      .catch(() => vivo && setEstado({ nivel, lista: [], fallo: true }));
    return () => (vivo = false);
  }, [nivel, intento]);

  const cargando = estado.nivel !== nivel;
  const filas = React.useMemo(() => {
    const suyos = new Map(borradoresOficiales().filter((x) => x.nivel === nivel).map((x) => [x.id, x]));
    // b: lo que hay guardado en la sala; a medias mientras no se corrijan lectura y auditiva
    return (cargando ? [] : estado.lista).map((m) => ({ m, r: resultado(nivel, m.id), b: suyos.get(Number(m.id)) || null }));
  }, [cargando, estado, nivel]);
  const hechos = filas.filter((x) => x.r);
  const media = hechos.length ? Math.round(hechos.reduce((a, x) => a + (x.r.total || 0), 0) / hechos.length) : null;
  const mejor = hechos.length ? Math.max(...hechos.map((x) => x.r.total || 0)) : null;
  const nuevos = filas.filter((x) => x.m.nuevo).length;
  const navidenos = React.useMemo(() => (navidadActiva() ? MODELOS_NAVIDAD.filter(([n]) => n === nivel).map(([, id]) => id) : []), [nivel]);
  const mostrados = React.useMemo(() => {
    const s = sinTildes(busca.trim());
    return filas
      .filter((x) => filtro === "todos" || (filtro === "hechos" ? x.r : filtro === "nuevos" ? x.m.nuevo : filtro === "navidad" ? navidenos.includes(x.m.id) : !x.r))
      .filter((x) => !s || sinTildes([x.m.tema, x.m.titulo, x.m.codigo, String(x.m.id), TITULOS[x.m.codigo]?.es, TITULOS[x.m.codigo]?.zh].join(" ")).includes(s));
  }, [filas, busca, filtro, navidenos]);

  // El elegido va en la dirección (?n=7), así «atrás» desde el examen vuelve al mismo; el botón de volver del examen no lo lleva: se recuerda en la sesión
  const clave = `de34o-modelo-${nivel}`;
  const [elegido, setElegido] = React.useState(null);
  const pedido = elegido?.nivel === nivel ? elegido.id : Number(params.get("n") || sessionStorage.getItem(clave)) || null;
  const elegir = (id) => {
    sessionStorage.setItem(clave, id);
    setElegido({ nivel, id });
    setParams({ n: String(id) }, { replace: true, preventScrollReset: true });
  };

  return (
    <LightShell>
      <MesaModelos
        key={nivel}
        nivel={nivel}
        cfg={NIVELES[nivel]}
        niveles={NIVELES}
        iconos={ICONOS_PARTE}
        filas={filas}
        hechos={hechos.length}
        media={media}
        mejor={mejor}
        cargando={cargando}
        onReintentar={!cargando && estado.fallo ? () => (setEstado({ nivel: null, lista: [] }), setIntento((v) => v + 1)) : undefined}
        mostrados={mostrados}
        filtros={[
          ["todos", "Todos", "全部", filas.length],
          ["pend", "Pendientes", "未做", filas.length - hechos.length],
          ["hechos", "Hechos", "已完成", hechos.length],
          ...(nuevos ? [["nuevos", "Nuevos", "新", nuevos]] : []),
          ...(navidenos.length ? [["navidad", "Navidad", "圣诞", navidenos.length]] : []),
        ]}
        filtro={filtro}
        onFiltro={setFiltro}
        busca={busca}
        onBusca={setBusca}
        elegido={pedido}
        onElegir={elegir}
        titulos={TITULOS}
        ambitoDe={ambitoDe}
        navidenos={navidenos}
      />
    </LightShell>
  );
}
