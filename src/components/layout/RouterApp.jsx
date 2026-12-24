// HashRouter de React Router con la transición entre pantallas de la app (lib/transicionPantallas.js)
import * as React from "react";
import { Router, UNSAFE_createHashHistory as crearHistorial } from "react-router";
import { cambiarPantalla, iniciarOrigen } from "../../lib/transicionPantallas.js";
import "../../styles/v34-marco-transiciones.css";

export function RouterApp({ children }) {
  const [historial] = React.useState(() => crearHistorial({ window, v5Compat: true }));
  const [estado, setEstado] = React.useState({ action: historial.action, location: historial.location });
  const ultima = React.useRef(historial.location);
  React.useLayoutEffect(() => {
    iniciarOrigen();
    return historial.listen(({ action, location, delta }) => {
      const antes = ultima.current;
      ultima.current = location;
      const poner = () => setEstado({ action, location });
      cambiarPantalla({ antes, ahora: location, accion: action, delta, poner, aplazar: () => React.startTransition(poner) });
    });
  }, [historial]);
  return (
    <Router location={estado.location} navigationType={estado.action} navigator={historial}>
      {children}
    </Router>
  );
}
