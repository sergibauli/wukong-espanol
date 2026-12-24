// Exámenes de práctica (#/examenes): un estante de laca con cuatro rollos atados, uno por nivel. Al tocar uno se entra en su estantería.
import * as React from "react";
import { useNavigate } from "react-router";
import { ArrowRightIcon, BookOpenIcon, FileTextIcon, HeadphonesIcon, MicIcon, PenToolIcon } from "lucide-react";
import { LightShell } from "../../components/layout/LightShell.jsx";
import { RolloExamen } from "../../components/dele/RolloExamen.jsx";
import "../../styles/v34-dele-rollos.css";

const NIVELES = [
  { key: "A1", nombre: "Acceso", zh: "入门级" },
  { key: "A2", nombre: "Plataforma", zh: "基础级" },
  { key: "B1", nombre: "Umbral", zh: "进阶级" },
  { key: "B2", nombre: "Avanzado", zh: "高阶级" },
];
const PRUEBAS = [
  [BookOpenIcon, "Vocabulario", "词汇"],
  [FileTextIcon, "Lectura", "阅读"],
  [HeadphonesIcon, "Audición", "听力"],
  [PenToolIcon, "Escritura", "写作"],
  [MicIcon, "Oral", "口语"],
];

export default function PracticaHubPage() {
  const navigate = useNavigate();
  return (
    <LightShell>
      <div className="de34-raiz">
        <div className="de34-hub">
          <header className="de34-hub__cab">
            <h1>
              Elige tu nivel <span lang="zh">选择级别</span>
            </h1>
            <p>
              50 simulacros por nivel <span lang="zh">每级50套</span>
            </p>
          </header>
          <div className="de34-mueble">
            {NIVELES.map((l) => (
              <div key={l.key} className="de34-nicho" data-nivel={l.key}>
                <RolloExamen
                  pose="nicho"
                  nivel={l.key}
                  tituloZh={l.zh}
                  onPulsar={() => navigate(`/examenes-nivel/${l.key}`)}
                  etiqueta={`Nivel ${l.key}, ${l.nombre}: abrir sus 50 simulacros · ${l.key} ${l.zh}，50套模拟题`}
                />
                <p className="de34-nicho__placa" aria-hidden="true">
                  <b>{l.key}</b>
                  <i>{l.nombre}</i>
                  <span lang="zh">{l.zh}</span>
                  <em>
                    <span>
                      Entrar <span lang="zh">进入</span>
                    </span>
                    <ArrowRightIcon size={18} aria-hidden="true" />
                  </em>
                </p>
              </div>
            ))}
          </div>
          <ul className="de34-hub__pruebas" aria-label="Cada simulacro incluye · 每套包含">
            <li className="de34-hub__incluye">
              Incluye <span lang="zh">包含</span>
            </li>
            {PRUEBAS.map(([Icono, es, zh]) => (
              <li key={es}>
                <Icono size={18} aria-hidden="true" /> {es} <span lang="zh">{zh}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </LightShell>
  );
}
