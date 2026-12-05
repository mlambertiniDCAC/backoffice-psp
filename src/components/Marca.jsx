import PropTypes from "prop-types";
import styled from "styled-components";
import { color } from "src/assets/themes";

const Bloque = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.1;
`;

const Logotipo = styled.span`
  font-size: ${({ $chica }) => ($chica ? "20px" : "26px")};
  font-weight: 700;
  letter-spacing: -0.2px;
  color: ${({ $claro }) => ($claro ? color.neutral[0] : color.blue[500])};

  em {
    font-style: normal;
    font-weight: 300;
  }

  strong {
    font-weight: 900;
    color: ${({ $claro }) => ($claro ? color.lightBlue[300] : color.lightBlue[500])};
  }
`;

const Bajada = styled.span`
  margin-top: 3px;
  font-size: ${({ $chica }) => ($chica ? "10px" : "11px")};
  font-weight: 400;
  letter-spacing: 0.7px;
  text-transform: uppercase;
  color: ${({ $claro }) => ($claro ? color.blue[100] : color.neutral[500])};
`;

/**
 * Logotipo de deCampoPagos, portado de `Marca` de gestor-cuentas-mfe para que el
 * back-office se vea de la misma familia. La variante clara es para el fondo
 * azul del lateral.
 */
const Marca = ({ chica = false, claro = false, bajada }) => (
  <Bloque>
    <Logotipo $chica={chica} $claro={claro}>
      <em>de</em>Campo<strong>Pagos</strong>
    </Logotipo>
    {bajada ? (
      <Bajada $chica={chica} $claro={claro}>
        {bajada}
      </Bajada>
    ) : null}
  </Bloque>
);

Marca.propTypes = {
  chica: PropTypes.bool,
  claro: PropTypes.bool,
  bajada: PropTypes.string,
};

export default Marca;
