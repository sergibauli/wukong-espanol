// Práctica por nivel (#/examenes-nivel/A1…B2): la estantería de rollos. Se elige un simulacro y su rollo se desata y se abre.
import * as React from "react";
import { useParams, useSearchParams, Link } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { RolloExamen } from "../../components/dele/RolloExamen.jsx";
import { EstanteRollos } from "../../components/dele/EstanteRollos.jsx";
import { l as cargarExamenes } from "../../lib/exams-loader.js";
import { ObjetoDestreza } from "../../components/examen/taller/Objeto.jsx";
import { claveFicha, destrezaFloja, estadoExamen, fichasPractica, idFicha, nombreExamen, paraSeguir, resumenFicha } from "../../lib/practica.js";
import "../../styles/v34-dele-rollos.css";
import "../../styles/v36-practica-entrada.css";

// Temas de los simulacros en chino
const TEMAS_ZH = {
  "Las emociones básicas (Detallado)": "基本情绪（详细）",
  "Las profesiones y el trabajo": "职业与工作",
  "Las compras y la comida": "购物与饮食",
  "La casa, ubicación y muebles": "住房、位置与家具",
  "La familia y las celebraciones": "家庭与庆祝活动",
  "Las vacaciones, el hotel y el transporte": "假期、酒店与交通",
  "El clima, las estaciones y la ropa": "天气、季节与服装",
  "Los animales y las rutinas": "动物与日常作息",
  "El aeropuerto y viajar en avión": "机场与乘机出行",
  "Tiendas y compras": "商店与购物",
  "La ciudad y direcciones": "城市与问路",
  "Presentaciones y saludos": "自我介绍与问候",
  "La familia": "家庭",
  "La casa y la rutina": "家与日常",
  "La casa y los muebles": "家与家具",
  "La comida y bebida": "食物与饮料",
  "La comida y restaurantes": "食物与餐厅",
  "El tiempo libre y deportes": "休闲与运动",
  "Las aficiones y el tiempo libre": "爱好与休闲",
  "Los deportes": "运动",
  "La ropa y las estaciones": "衣服与季节",
  "La ropa y las compras": "衣服与购物",
  "La ciudad y los lugares": "城市与地点",
  "Los animales": "动物",
  "Las mascotas y animales": "宠物与动物",
  "La salud y el cuerpo": "健康与身体",
  "Las profesiones": "职业",
  "El trabajo y profesiones": "工作与职业",
  "Los medios de transporte": "交通工具",
  "Los viajes y el transporte": "旅行与交通",
  "Las vacaciones": "假期",
  "Las fiestas y tradiciones": "节日与传统",
  "La tecnología básica": "基础科技",
  "Los números y las horas": "数字与时间",
  "Los números y precios": "数字与价格",
  "Las emociones básicas": "基础情绪",
  "Las emociones y sentimientos": "情绪与感受",
  "El tiempo atmosférico": "天气",
  "La escuela y los estudios": "学校与学习",
  "El cine y la televisión": "电影与电视",
  "Las direcciones y el GPS": "方向与GPS",
  "La rutina diaria": "日常生活",
  "El mundo laboral": "职场世界",
  "El medio ambiente": "环境",
  "La alimentación saludable": "健康饮食",
  "La tecnología y redes sociales": "科技与社交媒体",
  "La educación": "教育",
  "Los viajes y el turismo": "旅行与旅游",
  "La salud mental": "心理健康",
  "El arte y la cultura": "艺术与文化",
  "El deporte": "运动",
  "La vivienda": "住房",
  "La inmigración": "移民",
  "La igualdad de género": "性别平等",
  "La globalización": "全球化",
  "El envejecimiento poblacional": "人口老龄化",
  "La inteligencia artificial": "人工智能",
  "La vivienda y el alquiler": "住房与租房",
  "El cine y las series": "电影与电视剧",
  "El deporte y sus valores": "运动与价值观",
  "Las redes sociales": "社交媒体",
  "El medio ambiente y cambio climático": "环境与气候变化",
  "La política y sociedad": "政治与社会",
  "La economía y el dinero": "经济与金钱",
  "La psicología y personalidad": "心理学与个性",
  "La educación universitaria": "大学教育",
  "El mercado laboral": "劳动力市场",
  "La inmigración y cultura": "移民与文化",
  "La tecnología e inteligencia artificial": "科技与人工智能",
  "El arte y literatura": "艺术与文学",
  "Los derechos humanos": "人权",
  "El emprendimiento": "创业",
  "La vivienda y gentrificación": "住房与士绅化",
  "El turismo sostenible": "可持续旅游",
  "La gastronomía mundial": "世界美食",
  "Los medios de comunicación": "传媒",
  "La ciencia y descubrimientos": "科学与发现",
  "Las tradiciones en peligro": "濒危传统",
  "El arte contemporáneo": "当代艺术",
  "El cine español": "西班牙电影",
  "El turismo responsable": "负责任旅游",
  "El voluntariado": "志愿服务",
  "El yoga y el bienestar": "瑜伽与健康",
  "La arquitectura": "建筑",
  "La astronomía": "天文学",
  "La ceramica y las artesanias tradicionales": "陶瓷与传统手工艺",
  "La cerámica y las artesanías tradicionales": "陶瓷与传统手工艺",
  "La ciencia y la sociedad": "科学与社会",
  "La comunicacion en la era digital": "数字时代的沟通",
  "La comunicación en la era digital": "数字时代的沟通",
  "La creatividad": "创造力",
  "La danza": "舞蹈",
  "La educación del futuro": "未来教育",
  "La fotografía": "摄影",
  "La gastronomía y cultura": "美食与文化",
  "La historia de España": "西班牙历史",
  "La jardinería urbana": "城市园艺",
  "La lectura y la literatura contemporanea": "阅读与当代文学",
  "La lectura y la literatura contemporánea": "阅读与当代文学",
  "La literatura española": "西班牙文学",
  "La moda sostenible": "可持续时尚",
  "La musica y las emociones": "音乐与情感",
  "La música y la sociedad": "音乐与社会",
  "La música y las emociones": "音乐与情感",
  "La psicología positiva": "积极心理学",
  "La tecnología y la sociedad": "科技与社会",
  "Los idiomas y la cultura": "语言与文化",
  "Los museos y el patrimonio": "博物馆与遗产",
  "Los videojuegos y la cultura": "电子游戏与文化",
  "El futuro de la humanidad": "人类未来",
  "El trabajo y la productividad": "工作与生产力",
  "La cultura y las tradiciones": "文化与传统",
  "La cultura y el arte": "文化与艺术",
  "La salud y el bienestar": "健康与养生",
  "Las relaciones personales": "人际关系",
  "El cuerpo y los sentidos": "身体与感官",
  "Los colores y las formas": "颜色与形状",
  "Los días y los meses": "星期与月份",
  "Las comidas del día": "一日三餐",
  "Las tareas del hogar": "家务活",
  "En el supermercado": "在超市",
  "La naturaleza y los parques": "自然与公园",
  "Los juguetes y los juegos": "玩具与游戏",
  "La música y los instrumentos": "音乐与乐器",
  "La hora y los momentos del día": "时间与一天的时刻",
  "El médico y la farmacia": "医生与药房",
  "El banco y el dinero": "银行与金钱",
  "El hotel y las reservas": "酒店与预订",
  "Las compras online": "网上购物",
  "El barrio y los vecinos": "社区与邻居",
  "Las noticias y el periódico": "新闻与报纸",
  "Aprender idiomas": "学习语言",
  "Mantenerse en forma": "保持健康",
  "El fin de semana": "周末",
  "La cocina y las recetas": "烹饪与食谱",
  "El consumo responsable": "理性消费",
  "El voluntariado y la solidaridad": "志愿服务与互助",
  "El ocio y el tiempo libre": "休闲与业余时间",
  "La conciliación familiar y laboral": "家庭与工作平衡",
  "Las ciudades sostenibles": "可持续城市",
  "Los hábitos de consumo": "消费习惯",
  "La música en vivo y los festivales": "现场音乐与音乐节",
  "El hábito de la lectura": "阅读习惯",
  "El estrés y el descanso": "压力与休息",
  "La vida en el campo y la ciudad": "乡村与城市生活",
  "La bioética y la genética": "生命伦理与基因",
  "La ética de la inteligencia artificial": "人工智能伦理",
  "La desigualdad económica": "经济不平等",
  "El futuro del trabajo": "工作的未来",
  "La privacidad y los datos personales": "隐私与个人数据",
  "La energía y las energías renovables": "能源与可再生能源",
  "La inteligencia emocional": "情商",
  "La desinformación y la cultura digital": "虚假信息与数字文化",
  "El patrimonio cultural y su conservación": "文化遗产与保护",
  "La cooperación internacional": "国际合作",
  "La playa y el mar": "海滩与大海",
  "El parque de atracciones": "游乐园",
  "El camping y la naturaleza": "露营与自然",
  "La moda y el estilo": "时尚与风格",
  "La protección de los animales": "动物保护",
  "La publicidad y el consumo": "广告与消费",
  "La exploración espacial": "太空探索",
  "El futuro de la medicina": "医学的未来",
  "Los objetos de la clase": "课堂用品",
  "Los regalos y las compras": "礼物与购物",
  "El reciclaje y los residuos": "回收与废弃物",
  "La justicia social": "社会正义",
  "En el restaurante": "在餐厅",
  "La montaña y el senderismo": "山与徒步",
  "El turismo de masas": "大众旅游",
  "La neurociencia": "神经科学",
  "Los amigos": "朋友",
  "La biblioteca y la lectura": "图书馆与阅读",
  "Los videojuegos y el ocio digital": "电子游戏与数字娱乐",
  "La economía circular": "循环经济",
  "En la granja": "在农场",
  "El mercado": "市场",
  "El arte urbano": "城市艺术",
  "La longevidad": "长寿",
  "Los deportes de agua": "水上运动",
  "El trabajo de verano": "暑期工作",
  "El consumo colaborativo": "共享消费",
  "La colonización de Marte": "火星殖民",
  "Las vacaciones de invierno": "寒假",
  "El autobús y el metro": "公交与地铁",
  "La gastronomía española": "西班牙美食",
  "La inteligencia artificial y el arte": "人工智能与艺术",
  "El deporte en equipo": "团队运动",
  "La educación en línea": "在线教育",
  "La biotecnología": "生物技术",
  "Los planes de futuro": "未来计划",
  "La vida en comunidad": "社区生活",
  "La filosofía y la vida": "哲学与人生",
  "Ayudar a los demás": "帮助他人",
  "El deporte profesional": "职业体育",
  "La psicología del consumidor": "消费者心理学",
  "Cuidar el medio ambiente": "保护环境",
  "La movilidad urbana": "城市出行",
  "El futuro de la humanidad": "人类未来",
  "El tiempo libre en casa": "居家休闲",
  "La familia moderna": "现代家庭",
  "La ética medioambiental": "环境伦理",
  "La comida sana": "健康饮食",
  "La vida saludable": "健康生活",
  "La sociedad del conocimiento": "知识社会",
  "La vida de estudiante": "学生生活",
  "Montar un negocio": "创业",
  "La ética de la ciencia": "科学伦理",
  "La tecnología en casa": "家居科技",
  "La vida en el extranjero": "海外生活",
  "La energía nuclear": "核能",
  "El viaje en tren": "火车旅行",
  "El aprendizaje de idiomas": "语言学习",
  "La filosofía de la ciencia": "科学哲学",
  "La infancia": "童年",
  "La vida sin tecnología": "没有科技的生活",
  "La estética y la belleza": "美学与美",
  "Las fotos y los recuerdos": "照片与回忆",
  "La libertad": "自由",
  "El transporte público": "公共交通",
  "Los planes y las citas": "计划与约会",
  "La felicidad": "幸福",
};

const NIVELES = {
  A1: { nombre: "Acceso", zh: "入门级" },
  A2: { nombre: "Plataforma", zh: "基础级" },
  B1: { nombre: "Umbral", zh: "进阶级" },
  B2: { nombre: "Avanzado", zh: "高阶级" },
};
// Los exámenes creados con el generador llegan con id 1000, 1001… (ver data/generated-content.js)
const GENERADO = 1000;

// Las cinco competencias con lo que trae de verdad ese examen
function competencias(x) {
  const cuenta = (n, uno, varios, zh) => (n ? [`${n} ${n === 1 ? uno : varios}`, `${n}${zh}`] : null);
  const orales = [x.monologue, x.interaction, x.photoDescription].filter(Boolean).length;
  return [
    { es: "Vocabulario", p: "vocabulario", zh: "词汇", dato: cuenta(x.vocabulary?.length, "palabra", "palabras", "词") },
    { es: "Lectura", p: "lectura", zh: "阅读", dato: cuenta(x.reading?.questions?.length, "pregunta", "preguntas", "题") },
    { es: "Audición", p: "audicion", zh: "听力", dato: cuenta(x.listening?.questions?.length, "pregunta", "preguntas", "题") },
    { es: "Escritura", p: "escritura", zh: "写作", dato: cuenta(Object.keys(x.writing || {}).length, "opción", "opciones", "选题") },
    { es: "Oral", p: "monologo", zh: "口语", dato: cuenta(orales, "tarea", "tareas", "项") },
  ];
}
function enBaldas(lista) {
  const b = [], normales = lista.filter((e) => e.id < GENERADO), propios = lista.filter((e) => e.id >= GENERADO);
  for (let i = 0; i < normales.length; i += 10) {
    const t = normales.slice(i, i + 10);
    b.push({ clave: `b${i}`, es: `${t[0].numero}–${t.at(-1).numero}`, examenes: t });
  }
  for (let i = 0; i < propios.length; i += 10) b.push({ clave: `g${i}`, es: propios.length > 10 ? `Míos ${i / 10 + 1}` : "Míos", zh: "自编", examenes: propios.slice(i, i + 10) });
  return b;
}

function Aviso({ papel, es, zh, children }) {
  return (
    <div className="de34-aviso" role={papel}>
      <p>
        {es} <span lang="zh">{zh}</span>
      </p>
      {children}
    </div>
  );
}

export default function ExamenesNivelPage() {
  const { level } = useParams();
  const [params, setParams] = useSearchParams();
  const nivel = level?.toUpperCase() || "A2";
  const config = NIVELES[nivel];
  const [estado, setEstado] = React.useState({ nivel: null, lista: [], fallo: false });
  const [intento, setIntento] = React.useState(0);
  const [cerrado, setCerrado] = React.useState(false);
  const mesa = React.useRef(null);

  React.useEffect(() => {
    if (!config) return undefined;
    let cancelado = false;
    cargarExamenes(nivel)
      .then((lista) => !cancelado && setEstado({ nivel, lista: lista || [], fallo: false }))
      .catch((error) => {
        console.error("Failed to load exams:", error);
        if (!cancelado) setEstado({ nivel, lista: [], fallo: true });
      });
    return () => { cancelado = true; };
  }, [nivel, config, intento]);

  const cargando = estado.nivel !== nivel;
  const lista = React.useMemo(
    () => (cargando ? [] : estado.lista).map((x) => ({ id: x.id, numero: x.id >= GENERADO ? x.id - GENERADO + 1 : x.id, titulo: x.theme, zh: TEMAS_ZH[x.theme] || x.themeZh || x.themeChinese || "", datos: x })),
    [cargando, estado]
  );
  const baldas = React.useMemo(() => enBaldas(lista), [lista]);

  // El elegido va en la dirección (?n=7): así «atrás» desde el examen vuelve al mismo rollo. El enlace «volver» del examen no lo lleva: se recuerda en la sesión.
  const clave = `de34-rollo-${nivel}`;
  const [elegido, setElegido] = React.useState(null); // { nivel, id }: responde al momento; la dirección se actualiza detrás
  const pedido = elegido?.nivel === nivel ? elegido.id : Number(params.get("n") || sessionStorage.getItem(clave) || paraSeguir(nivel)?.id);
  const i = Math.max(0, lista.findIndex((e) => e.id === pedido));
  const examen = lista[i];
  const elegir = (id) => {
    if (id === examen?.id) { setCerrado(false); return; }
    sessionStorage.setItem(clave, id);
    setCerrado(false);
    setElegido({ nivel, id });
    setParams({ n: String(id) }, { replace: true, preventScrollReset: true });
    // en el móvil la estantería queda debajo: sube para ver abrirse el rollo
    const r = mesa.current?.getBoundingClientRect();
    if (r && r.top < 40) window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const fichas = React.useMemo(() => fichasPractica(), []);
  const estados = React.useMemo(() => Object.fromEntries(lista.map((e) => [e.id, estadoExamen(fichas[claveFicha(nivel, idFicha(e.datos))])])), [lista, fichas, nivel]);
  const seguir = React.useMemo(() => paraSeguir(nivel), [nivel]);
  const floja = React.useMemo(() => destrezaFloja(nivel), [nivel]);
  const pasar = (d) => { const s = lista[i + d]; if (s) elegir(s.id); };

  if (!config) {
    return (
      <div className="de34-raiz gm-no-adapt">
        <div className="de34-nivel">
          <Aviso papel="alert" es="Nivel no encontrado" zh="未找到该级别">
            <Link to="/examenes-nivel/A1" className="de34-abrir">
              <ArrowLeftIcon size={18} aria-hidden="true" /> Ir al nivel A1 <span lang="zh">前往A1级</span>
            </Link>
          </Aviso>
        </div>
      </div>
    );
  }
  const generado = examen && examen.id >= GENERADO;
  // Lo que ya hizo este alumno en el rollo elegido, y qué le toca
  const ficha = examen && fichas[claveFicha(nivel, idFicha(examen.datos))];
  const partes = resumenFicha(ficha);
  const estadoRollo = estadoExamen(ficha);
  const toca = estadoRollo === "nada" ? null : partes.find((d) => d.id === ficha.p && d.estado !== "hecha") || partes.find((d) => d.estado === "medias") || partes.find((d) => d.estado !== "hecha");
  const notas = partes.filter((d) => (d.id === "lectura" || d.id === "audicion") && d.nota !== null);
  const sello = estadoRollo === "hecha" ? { nota: `${Math.round(notas.reduce((x, d) => x + d.nota, 0) / notas.length)} %` } : undefined;
  const cinco = examen ? competencias(examen.datos) : [];
  const nombreToca = toca && cinco.find((c) => c.p === toca.id);
  return (
    <div className="de34-raiz gm-no-adapt">
      <div className="de34-nivel" data-nivel={nivel}>
        <nav className="de34-niveles" aria-label="Niveles · 级别">
          {Object.entries(NIVELES).map(([k, d]) => (
            <Link key={k} to={`/examenes-nivel/${k}`} replace data-nivel={k} className={k === nivel ? "on" : ""} aria-current={k === nivel ? "page" : undefined}>
              <b>{k}</b>
              <span>
                <i>{d.nombre}</i> <span lang="zh">{d.zh}</span>
              </span>
            </Link>
          ))}
        </nav>
        {cargando && <Aviso papel="status" es="Cargando los simulacros…" zh="正在加载考试…" />}
        {!cargando && !examen && (
          <Aviso papel={estado.fallo ? "alert" : "status"} es={estado.fallo ? "No se pudieron cargar los exámenes" : "No hay exámenes disponibles para este nivel"} zh={estado.fallo ? "考试加载失败，请稍后重试" : "此级别暂无考试"}>
            {estado.fallo && (
              <button type="button" className="de34-abrir" onClick={() => (setEstado({ nivel: null, lista: [], fallo: false }), setIntento((v) => v + 1))}>
                Reintentar <span lang="zh">重试</span>
              </button>
            )}
          </Aviso>
        )}
        {examen && (
          <>
            <div className="de34-mesa" ref={mesa}>
              <div className="de34-tapete">
                <RolloExamen
                  nivel={nivel}
                  numero={examen.numero}
                  titulo={examen.titulo}
                  tituloZh={examen.zh}
                  abierto={!cerrado}
                  sellado={sello}
                  onPulsar={() => setCerrado((c) => !c)}
                  onPasar={pasar}
                  etiqueta={`Simulacro ${examen.numero}: ${examen.titulo}. Pulsa para ${cerrado ? "abrirlo" : "cerrarlo"}, flechas para cambiar · 第${examen.numero}套：${examen.zh || examen.titulo}，点击${cerrado ? "展开" : "卷起"}`}
                />
              </div>
              <div className="de34-ficha pr36-ficha">
                <div className="de34-titulo" aria-live="polite">
                  <h1>
                    <span className="de34-titulo__n">
                      {generado ? "Examen propio" : "Simulacro"} {examen.numero} <span lang="zh">{generado ? "自编试题" : `第${examen.numero}套`}</span>
                    </span>
                    {examen.titulo} {examen.zh && <span lang="zh">{examen.zh}</span>}
                  </h1>
                </div>
                <div className="de34-pasos">
                  <button type="button" className="de34-paso" onClick={() => pasar(-1)} disabled={i === 0} aria-label="Simulacro anterior · 上一套">
                    <ChevronLeftIcon size={24} aria-hidden="true" />
                  </button>
                  <Link to={`/examenes/${nivel}/${examen.id}${toca ? `?p=${toca.id}` : estadoRollo === "nada" ? "" : "?p=resultado"}`} className="de34-abrir">
                    <span>
                      {estadoRollo === "nada" ? "Empezar" : nombreToca ? `Seguir: ${nombreToca.es}` : "Ver resultado"} <span lang="zh">{estadoRollo === "nada" ? "开始" : nombreToca ? `继续${nombreToca.zh}` : "查看成绩"}</span>
                    </span>
                    <ArrowRightIcon size={20} aria-hidden="true" />
                  </Link>
                  <button type="button" className="de34-paso" onClick={() => pasar(1)} disabled={i === lista.length - 1} aria-label="Simulacro siguiente · 下一套">
                    <ChevronRightIcon size={24} aria-hidden="true" />
                  </button>
                </div>
                <ul className="de34-partes" aria-label="Competencias · 技能">
                  {cinco.map(({ es, p, zh, dato }, k) => {
                    const d = partes[k];
                    return (
                      <li key={es}>
                        <Link to={`/examenes/${nivel}/${examen.id}?p=${p}`} data-estado={d.estado}>
                          <ObjetoDestreza id={p} />
                          <b>
                            {es} <span lang="zh">{zh}</span>
                          </b>
                          {d.estado === "nada" ? dato && (
                            <small>
                              <i>{dato[0]}</i> <span lang="zh">{dato[1]}</span>
                            </small>
                          ) : (
                            <small className="pr36-hecho">
                              {d.estado === "hecha" && <CheckIcon size={15} strokeWidth={3.2} aria-hidden="true" />}
                              {d.nota !== null ? `${d.nota}/100` : d.estado === "hecha" ? <>Hecha <span lang="zh">完成</span></> : `${d.hechas} de ${d.total}`}
                            </small>
                          )}
                          <i className="pr36-tramo" data-estado={d.estado} style={{ "--v": d.total ? Math.min(1, d.hechas / d.total) : 0 }} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
            <EstanteRollos key={nivel} baldas={baldas} elegido={examen.id} onElegir={elegir} estados={estados}>
              {(seguir && seguir.id !== examen.id || floja) && (
                <div className="pr36-consejo">
                  {seguir && seguir.id !== examen.id && <button type="button" onClick={() => elegir(seguir.id)}>A medias: {nombreExamen(seguir.id)[0].toLowerCase()} {nombreExamen(seguir.id)[2]} <span lang="zh">未完成</span> <ArrowRightIcon size={17} aria-hidden="true" /></button>}
                  {floja && <p>Lo que más te cuesta: <b>{floja.es}, {floja.pct} %</b> <span lang="zh">最弱：{floja.zh}</span></p>}
                </div>
              )}
            </EstanteRollos>
          </>
        )}
      </div>
    </div>
  );
}
