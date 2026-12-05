import { useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import Shell from "components/Layout/Shell";
import { lightTheme } from "src/assets/themes";
import { ensureFonts } from "src/lib/ensureFonts";
import Panorama from "./features/panorama/pages/Panorama";
import LoginPage from "./features/auth/LoginPage";
import { selectAutenticado } from "./features/auth/authSlice";
import BandejaCompliance from "./features/compliance/pages/BandejaCompliance";
import DetalleLegajo from "./features/compliance/pages/DetalleLegajo";
import AltasTrabadas from "./features/altas/pages/AltasTrabadas";
import ListadoCuentas from "./features/cuentas/pages/ListadoCuentas";
import DetalleCuenta from "./features/cuentas/pages/DetalleCuenta";
import UsuariosYPermisos from "./features/usuarios/pages/UsuariosYPermisos";
import ListadoUsuarios from "./features/usuarios-psp/pages/ListadoUsuarios";
import DetalleUsuario from "./features/usuarios-psp/pages/DetalleUsuario";
import GestionPermisos from "./features/permisos/pages/GestionPermisos";

ensureFonts();

const App = () => {
  const autenticado = useSelector(selectAutenticado);

  if (!autenticado)
    return (
      <ThemeProvider theme={lightTheme}>
        <LoginPage />
      </ThemeProvider>
    );

  return (
    <ThemeProvider theme={lightTheme}>
      <Shell>
        <Routes>
          <Route path="/" element={<Panorama />} />
          <Route path="/compliance" element={<BandejaCompliance />} />
          <Route
            path="/compliance/:sujetoVerificadoId"
            element={<DetalleLegajo />}
          />
          <Route path="/altas" element={<AltasTrabadas />} />
          <Route path="/cuentas" element={<ListadoCuentas />} />
          <Route path="/cuentas/:cuentaIdExterno" element={<DetalleCuenta />} />
          <Route path="/usuarios" element={<UsuariosYPermisos />} />
          <Route path="/permisos" element={<GestionPermisos />} />
          <Route path="/permisos/:sujetoId" element={<GestionPermisos />} />
          <Route path="/usuarios-psp" element={<ListadoUsuarios />} />
          <Route
            path="/usuarios-psp/:usuarioSub"
            element={<DetalleUsuario />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </ThemeProvider>
  );
};

export default App;
