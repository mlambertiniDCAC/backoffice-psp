import PropTypes from "prop-types";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { color } from "src/assets/themes";

const Fila = styled.tr`
  cursor: pointer;

  &:hover td,
  &:hover th {
    background: ${color.blue[50]};
  }
`;

const INTERACTIVOS = "a, button, input, select, textarea, label";

/**
 * Fila de tabla que abre su detalle al hacerle click en cualquier parte, en vez
 * de obligar a apuntarle al "Abrir" del final.
 *
 * Es una comodidad del mouse y nada más: la fila **no** se vuelve un link para
 * el teclado ni para un lector de pantalla, porque un `<tr>` con `role="link"`
 * rompe la semántica de la tabla. El `<a>` de "Abrir" sigue siendo el camino
 * accesible de verdad, y por eso no se saca. Un click sobre algo interactivo de
 * adentro (los botones de acción) no navega.
 */
const FilaNavegable = ({ a, children }) => {
  const navegar = useNavigate();

  const alHacerClick = (evento) => {
    if (evento.target.closest(INTERACTIVOS)) return;
    if (window.getSelection()?.toString()) return;
    navegar(a);
  };

  return <Fila onClick={alHacerClick}>{children}</Fila>;
};

FilaNavegable.propTypes = {
  a: PropTypes.string.isRequired,
  children: PropTypes.node,
};

export default FilaNavegable;
