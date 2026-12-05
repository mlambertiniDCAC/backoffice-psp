import PropTypes from "prop-types";
import styled from "styled-components";
import Skeleton from "components/common/Skeleton";

const Grilla = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 6px 0;
`;

const FilaFalsa = styled.div`
  display: grid;
  grid-template-columns: repeat(${({ $columnas }) => $columnas}, 1fr);
  gap: 16px;
`;

/**
 * Esqueleto con la forma de la tabla que viene, en vez de un "Cargando…" que
 * no dice cuánto falta ni deja la página quieta cuando llegan los datos.
 */
const CargandoTabla = ({ columnas = 5, filas = 4 }) => (
  <Grilla aria-busy="true" aria-live="polite" aria-label="Cargando">
    {Array.from({ length: filas }).map((_, fila) => (
      <FilaFalsa key={fila} $columnas={columnas}>
        {Array.from({ length: columnas }).map((__, columna) => (
          <Skeleton key={columna} height="14px" borderRadius="6px" />
        ))}
      </FilaFalsa>
    ))}
  </Grilla>
);

CargandoTabla.propTypes = {
  columnas: PropTypes.number,
  filas: PropTypes.number,
};

export default CargandoTabla;
