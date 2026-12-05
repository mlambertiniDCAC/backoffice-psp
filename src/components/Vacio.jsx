import PropTypes from "prop-types";
import styled from "styled-components";
import { color } from "src/assets/themes";

const Caja = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 36px 20px;
  text-align: center;
  color: ${color.neutral[500]};

  svg {
    margin-bottom: 4px;
    color: ${color.neutral[300]};
  }
`;

const Titulo = styled.p`
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: ${color.neutral[600]};
`;

const Texto = styled.p`
  margin: 0;
  max-width: 54ch;
  font-size: 13px;
  line-height: 1.55;
`;

/** Un vacío con forma, en vez de una tabla con una celda que dice "no hay". */
const Vacio = ({ icono, titulo, children }) => (
  <Caja>
    {icono}
    <Titulo>{titulo}</Titulo>
    {children ? <Texto>{children}</Texto> : null}
  </Caja>
);

Vacio.propTypes = {
  icono: PropTypes.node,
  titulo: PropTypes.string.isRequired,
  children: PropTypes.node,
};

export default Vacio;
