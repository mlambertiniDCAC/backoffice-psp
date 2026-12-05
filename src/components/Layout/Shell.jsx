import PropTypes from "prop-types";
import styled from "styled-components";
import { NavLink } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "src/features/auth/authSlice";
import Marca from "components/Marca";
import RelojDeSesion from "components/RelojDeSesion";
import { color, layout, radii } from "src/assets/themes";
import {
  CardSVG,
  HomeSVG,
  FileCheckSVG,
  ListCheckSVG2,
  MultiPersonIcon,
  PerfilWithCheckSVG,
  SignOutSVG,
  WarningSVG,
} from "assets/SVGLibrarie";

const SECCIONES = [
  { to: "/", label: "Panorama", icono: HomeSVG, exacto: true },
  { to: "/compliance", label: "Compliance", icono: FileCheckSVG },
  { to: "/altas", label: "Altas trabadas", icono: WarningSVG },
  { to: "/cuentas", label: "Cuentas", icono: CardSVG },
  { to: "/permisos", label: "Permisos y accesos", icono: PerfilWithCheckSVG },
  { to: "/usuarios", label: "Vínculos por cuenta", icono: ListCheckSVG2 },
  { to: "/usuarios-psp", label: "Usuarios", icono: MultiPersonIcon },
];

const Marco = styled.div`
  display: grid;
  grid-template-columns: 248px 1fr;
  min-height: 100vh;
  background: ${color.neutral[100]};
`;

const Lateral = styled.nav`
  display: flex;
  flex-direction: column;
  padding: 24px 16px 20px;
  background: linear-gradient(
    180deg,
    ${color.blue[800]} 0%,
    ${color.blue[900]} 100%
  );
  color: ${color.blue[100]};
  position: sticky;
  top: 0;
  height: 100vh;
`;

const Encabezado = styled.div`
  padding: 0 8px 22px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 18px;
`;

const Rubro = styled.span`
  padding: 0 8px;
  margin-bottom: 8px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: ${color.blue[300]};
`;

const Link = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 2px;
  border-radius: ${radii.cardInner};
  color: ${color.blue[100]};
  text-decoration: none;
  font-size: 14px;
  transition:
    background 150ms ease,
    color 150ms ease;

  svg {
    flex: 0 0 auto;
    opacity: 0.75;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    color: ${color.neutral[0]};
  }

  &.active {
    background: ${color.lightBlue[600]};
    color: ${color.neutral[0]};
    font-weight: 700;
    box-shadow: 0 4px 12px rgba(10, 63, 87, 0.45);

    svg {
      opacity: 1;
    }
  }
`;

const Pie = styled.div`
  margin-top: auto;
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
`;

const Ambiente = styled.p`
  margin: 0 8px 12px;
  font-size: 11px;
  line-height: 1.45;
  color: ${color.blue[300]};
  word-break: break-all;

  strong {
    display: block;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: ${color.blue[200]};
  }
`;

const Salir = styled.button`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: ${radii.cardInner};
  background: transparent;
  color: ${color.blue[100]};
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition:
    background 150ms ease,
    color 150ms ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: ${color.neutral[0]};
  }
`;

const Contenido = styled.main`
  padding: ${layout.contentPadding};
  overflow-x: auto;
`;

const Cuerpo = styled.div`
  max-width: ${layout.maxWidth};
  margin: 0 auto;
`;

const gateway = () =>
  typeof __APIGW_PSP_URL__ === "string" && __APIGW_PSP_URL__
    ? __APIGW_PSP_URL__
    : "mismo origen";

const Shell = ({ children }) => {
  const dispatch = useDispatch();
  return (
    <Marco>
      <Lateral>
        <Encabezado>
          <Marca chica claro bajada="Back-office PSP" />
        </Encabezado>
        <Rubro>Operación</Rubro>
        {SECCIONES.map(({ to, label, icono: Icono, exacto }) => (
          <Link key={to} to={to} end={exacto}>
            <Icono width="18" height="18" fill="currentColor" />
            {label}
          </Link>
        ))}
        <Pie>
          <RelojDeSesion />
          <Ambiente>
            <strong>Gateway</strong>
            {gateway()}
          </Ambiente>
          <Salir type="button" onClick={() => dispatch(logout())}>
            <SignOutSVG width="16" height="16" fill="currentColor" />
            Salir
          </Salir>
        </Pie>
      </Lateral>
      <Contenido>
        <Cuerpo>{children}</Cuerpo>
      </Contenido>
    </Marco>
  );
};

Shell.propTypes = {
  children: PropTypes.node,
};

export default Shell;
