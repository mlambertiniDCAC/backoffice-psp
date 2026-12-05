import PropTypes from "prop-types";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { color, radii } from "src/assets/themes";
import { Chip } from "components/Panel";
import Copiable from "components/Copiable";
import { tonoDeEstado } from "src/lib/tonos";
import InterruptorPermiso from "./InterruptorPermiso";
import { estadoDeCelda, esAMano } from "../estado";
import {
  detalleDePermiso,
  loQueFalta,
  nombreDePermiso,
} from "src/lib/permisosCatalogo";

const Tarjeta = styled.article`
  border: 1px solid ${color.neutral[150]};
  border-radius: ${radii.cardInner};
  overflow: hidden;

  & + & {
    margin-top: 12px;
  }
`;

const Cabecera = styled.header`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 16px;
  background: ${color.neutral[50]};
  border-bottom: 1px solid ${color.neutral[150]};
  font-size: 13px;

  a {
    margin-left: auto;
    font-size: 12px;
  }
`;

const Cuerpo = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 2px 0;
`;

const Celda = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 16px;
`;

const Texto = styled.div`
  min-width: 0;

  strong {
    display: block;
    font-size: 13px;
    font-weight: 600;
    color: ${color.neutral[700]};
  }

  span {
    display: block;
    margin-top: 2px;
    font-size: 11px;
    line-height: 1.4;
    color: ${color.neutral[500]};
  }
`;

const nota = (estado, falta, alcances) => {
  if (estado === "trabado") {
    return `No alcanza: al sujeto le falta ${falta.map(loQueFalta).join(" y ")}`;
  }
  if (estado === "efectivo" && esAMano(alcances)) return "Puesto a mano";
  if (estado === "efectivo") return `Del legajo (${alcances.join(", ")})`;
  return null;
};

const PermisosDelUsuario = ({
  usuarioId,
  estadoVinculo,
  catalogo,
  filasDeSujeto,
  filasDelUsuario,
  guardando,
  onCambiar,
}) => (
  <Tarjeta>
    <Cabecera>
      <Copiable valor={usuarioId} mono />
      {estadoVinculo ? (
        <Chip $tono={tonoDeEstado(estadoVinculo)}>{estadoVinculo}</Chip>
      ) : null}
      <Link to={`/usuarios-psp/${usuarioId}`}>Ver el usuario</Link>
    </Cabecera>
    <Cuerpo>
      {(catalogo?.permisos_usuario ?? []).map(({ permiso }) => {
        const { estado, falta, alcances } = estadoDeCelda(
          catalogo,
          filasDeSujeto,
          filasDelUsuario,
          permiso
        );
        return (
          <Celda key={permiso}>
            <Texto>
              <strong>{nombreDePermiso(permiso)}</strong>
              <span>{detalleDePermiso(permiso) ?? permiso}</span>
            </Texto>
            <InterruptorPermiso
              estado={estado}
              etiqueta={`${nombreDePermiso(permiso)} para ${usuarioId}`}
              nota={nota(estado, falta, alcances)}
              guardando={guardando.includes(`${usuarioId}:${permiso}`)}
              onCambiar={(valor) => onCambiar(usuarioId, permiso, valor)}
            />
          </Celda>
        );
      })}
    </Cuerpo>
  </Tarjeta>
);

PermisosDelUsuario.propTypes = {
  usuarioId: PropTypes.string.isRequired,
  estadoVinculo: PropTypes.string,
  catalogo: PropTypes.object,
  filasDeSujeto: PropTypes.array,
  filasDelUsuario: PropTypes.array,
  guardando: PropTypes.array.isRequired,
  onCambiar: PropTypes.func.isRequired,
};

export default PermisosDelUsuario;
