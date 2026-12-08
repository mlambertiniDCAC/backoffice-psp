import PropTypes from "prop-types";
import styled from "styled-components";
import { Link } from "react-router-dom";
import Skeleton from "components/common/Skeleton";
import { color, radii } from "src/assets/themes";

const TONOS = {
  alerta: { acento: color.yellow[400], fondo: color.yellow[50] },
  error: { acento: color.red[400], fondo: color.red[50] },
  ok: { acento: color.green[400], fondo: color.green[50] },
  neutro: { acento: color.lightBlue[400], fondo: color.lightBlue[50] },
};

const tono = (p) => TONOS[p.$tono] ?? TONOS.neutro;

const Tarjeta = styled(Link)`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 18px 20px 16px;
  border: 1px solid ${color.neutral[150]};
  border-radius: ${radii.card};
  background: ${color.neutral[0]};
  color: inherit;
  text-decoration: none;
  overflow: hidden;
  transition:
    transform 150ms ease,
    box-shadow 150ms ease,
    border-color 150ms ease;
  box-shadow: 0 1px 2px rgba(21, 51, 70, 0.04);

  &::before {
    content: "";
    position: absolute;
    inset: 0 auto 0 0;
    width: 4px;
    background: ${(p) => tono(p).acento};
  }

  &:hover {
    transform: translateY(-2px);
    border-color: ${color.neutral[200]};
    box-shadow:
      0 1px 2px rgba(21, 51, 70, 0.04),
      0 16px 32px -18px rgba(21, 51, 70, 0.4);
  }
`;

const Encabezado = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  color: ${color.neutral[500]};
`;

const Icono = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: ${radii.cardInner};
  background: ${(p) => tono(p).fondo};
  color: ${(p) => tono(p).acento};
`;

const Etiqueta = styled.span`
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.7px;
  text-transform: uppercase;
`;

const Numero = styled.span`
  font-size: 34px;
  font-weight: 900;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: ${color.blue[700]};
`;

const Detalle = styled.span`
  font-size: 12.5px;
  line-height: 1.45;
  color: ${color.neutral[500]};
`;

const TarjetaMetrica = ({
  a,
  icono,
  etiqueta,
  numero,
  detalle,
  tono: $tono = "neutro",
  cargando = false,
}) => (
  <Tarjeta to={a} $tono={$tono}>
    <Encabezado>
      <Icono $tono={$tono}>{icono}</Icono>
      <Etiqueta>{etiqueta}</Etiqueta>
    </Encabezado>
    {cargando ? (
      <Skeleton width="64px" height="34px" borderRadius="8px" />
    ) : (
      <Numero>{numero}</Numero>
    )}
    <Detalle>{detalle}</Detalle>
  </Tarjeta>
);

TarjetaMetrica.propTypes = {
  a: PropTypes.string.isRequired,
  icono: PropTypes.node,
  etiqueta: PropTypes.string.isRequired,
  numero: PropTypes.node,
  detalle: PropTypes.node,
  tono: PropTypes.oneOf(["alerta", "error", "ok", "neutro"]),
  cargando: PropTypes.bool,
};

export default TarjetaMetrica;
