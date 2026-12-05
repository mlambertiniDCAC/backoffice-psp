import PropTypes from "prop-types";
import styled from "styled-components";
import { color, radii } from "src/assets/themes";

const TONOS = {
  efectivo: { fondo: color.green[500], borde: color.green[500] },
  trabado: { fondo: color.yellow[500], borde: color.yellow[500] },
  "sin-otorgar": { fondo: color.neutral[200], borde: color.neutral[300] },
};

const tono = (p) => TONOS[p.$estado] ?? TONOS["sin-otorgar"];

const Pastilla = styled.button`
  position: relative;
  flex: 0 0 auto;
  width: 42px;
  height: 24px;
  padding: 0;
  border: 1px solid ${(p) => tono(p).borde};
  border-radius: 999px;
  background: ${(p) => tono(p).fondo};
  cursor: pointer;
  transition:
    background 150ms ease,
    border-color 150ms ease,
    opacity 150ms ease;

  &::after {
    content: "";
    position: absolute;
    top: 2px;
    left: ${(p) => (p.$encendido ? "20px" : "2px")};
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: ${color.neutral[0]};
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.3);
    transition: left 150ms ease;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px ${color.lightBlue[100]};
  }

  &:disabled {
    cursor: progress;
    opacity: 0.55;
  }
`;

const Marco = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
`;

const Nota = styled.span`
  font-size: 11px;
  line-height: 1.35;
  color: ${(p) =>
    p.$estado === "trabado" ? color.yellow[700] : color.neutral[500]};
  max-width: 190px;

  code {
    padding: 1px 4px;
    border-radius: ${radii.cardInner};
    background: ${color.neutral[100]};
    font-size: 10px;
  }
`;

const InterruptorPermiso = ({
  estado,
  etiqueta,
  nota,
  guardando,
  onCambiar,
}) => {
  const encendido = estado !== "sin-otorgar";
  return (
    <Marco>
      <Pastilla
        type="button"
        role="switch"
        aria-checked={encendido}
        aria-label={etiqueta}
        aria-busy={guardando || undefined}
        disabled={guardando}
        $estado={estado}
        $encendido={encendido}
        onClick={() => onCambiar(!encendido)}
      />
      {nota ? <Nota $estado={estado}>{nota}</Nota> : null}
    </Marco>
  );
};

InterruptorPermiso.propTypes = {
  estado: PropTypes.oneOf(["efectivo", "trabado", "sin-otorgar"]).isRequired,
  etiqueta: PropTypes.string.isRequired,
  nota: PropTypes.node,
  guardando: PropTypes.bool,
  onCambiar: PropTypes.func.isRequired,
};

export default InterruptorPermiso;
