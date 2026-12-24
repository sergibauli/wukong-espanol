// Si una pantalla falla, el fallo se queda en ella: el menú sigue vivo y se puede reintentar o ir a otra sección.
// `clave` (la ruta) borra el fallo al cambiar de pantalla. Con `muda`, lo que falla simplemente no se pinta (adornos, burbujas).
import * as React from "react";
import "../../styles/v37-barrera.css";

export class Barrera extends React.Component {
  state = { error: null, clave: this.props.clave };
  static getDerivedStateFromError(error) {
    return { error };
  }
  static getDerivedStateFromProps(props, estado) {
    return props.clave === estado.clave ? null : { error: null, clave: props.clave };
  }
  componentDidCatch(error, info) {
    console.error("Fallo en la pantalla:", error, info?.componentStack);
  }
  render() {
    if (!this.state.error) return this.props.children;
    if (this.props.muda) return null;
    const sinRed = navigator.onLine === false || /dynamically imported|importing a module|preload css|load failed|failed to fetch/i.test(this.state.error?.message || "");
    return (
      <div className="wk-barrera" role="alert">
        <img src="./theme/espera-mono.webp" alt="" width="104" height="104" />
        <h1>{sinRed ? "No hemos podido cargar esta pantalla" : "Esta pantalla ha fallado"}</h1>
        <p lang="zh-CN">{sinRed ? "无法加载此页面，请检查网络" : "此页面出错了"}</p>
        <p>
          Tu progreso está guardado. <span lang="zh-CN">你的学习进度已保存。</span>
        </p>
        <div className="wk-barrera__botones">
          <button type="button" onClick={() => location.reload()}>
            Reintentar · <span lang="zh-CN">重试</span>
          </button>
          <a href="#/ruta" onClick={() => this.props.clave === undefined && setTimeout(() => location.reload())}>
            Ir al inicio · <span lang="zh-CN">返回首页</span>
          </a>
        </div>
      </div>
    );
  }
}
