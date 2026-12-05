import PropTypes from "prop-types";
import styled from "styled-components";
import { CrossSVG, SearchSVG } from "assets/SVGLibrarie";
import { color } from "src/assets/themes";

const Caja = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  min-width: 330px;
`;

const Lupa = styled.span`
  position: absolute;
  left: 11px;
  display: inline-flex;
  color: ${color.neutral[400]};
  pointer-events: none;
`;

const Campo = styled.input`
  width: 100%;
  padding-left: 34px !important;
  padding-right: 32px !important;

  /* La X nativa de type="search" se superpone con la nuestra. */
  &::-webkit-search-cancel-button,
  &::-webkit-search-decoration {
    -webkit-appearance: none;
    appearance: none;
  }
`;

const Limpiar = styled.button`
  position: absolute;
  right: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: ${color.neutral[400]};
  cursor: pointer;

  &:hover {
    background: ${color.neutral[100]};
    color: ${color.neutral[600]};
  }
`;

const Conteo = styled.span`
  margin-left: 10px;
  font-size: 12px;
  color: ${color.neutral[500]};
  white-space: nowrap;
`;

/**
 * Filtra en memoria lo que ya está en pantalla. No va al backend: es para
 * encontrar una fila entre las que ya se trajeron, que es lo que uno hace el
 * 90% del tiempo con estas tablas.
 */
const FiltroTabla = ({
  valor,
  alCambiar,
  etiqueta,
  marcador = "Filtrar lo que está en pantalla",
  mostradas,
  total,
}) => (
  <>
    <Caja>
      <Lupa>
        <SearchSVG width="15" height="15" fill="currentColor" />
      </Lupa>
      <Campo
        type="search"
        aria-label={etiqueta}
        placeholder={marcador}
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
      />
      {valor ? (
        <Limpiar type="button" onClick={() => alCambiar("")} title="Limpiar">
          <CrossSVG width="12" height="12" fill="currentColor" />
        </Limpiar>
      ) : null}
    </Caja>
    {valor ? (
      <Conteo>
        {mostradas} de {total}
      </Conteo>
    ) : null}
  </>
);

FiltroTabla.propTypes = {
  valor: PropTypes.string.isRequired,
  alCambiar: PropTypes.func.isRequired,
  etiqueta: PropTypes.string.isRequired,
  marcador: PropTypes.string,
  mostradas: PropTypes.number,
  total: PropTypes.number,
};

export default FiltroTabla;
