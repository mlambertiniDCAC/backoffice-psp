import PropTypes from "prop-types";
import styled from "styled-components";
import { color, radii } from "src/assets/themes";
import { Bajada } from "components/Panel";
import InterruptorPermiso from "./InterruptorPermiso";
import { desbloqueaA, tenencia } from "../estado";
import { detalleDePermiso, nombreDePermiso } from "src/lib/permisosCatalogo";

const Lista = styled.ul`
  list-style: none;
  margin: 14px 0 0;
  padding: 0;
  display: grid;
  gap: 10px;
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid ${color.neutral[150]};
  border-radius: ${radii.cardInner};
  background: ${color.neutral[50]};
`;

const Texto = styled.div`
  min-width: 0;

  strong {
    display: block;
    font-size: 14px;
    color: ${color.neutral[700]};
  }

  span {
    display: block;
    margin-top: 2px;
    font-size: 12px;
    line-height: 1.45;
    color: ${color.neutral[500]};
  }

  code {
    padding: 1px 5px;
    border-radius: ${radii.cardInner};
    background: ${color.neutral[100]};
    font-size: 11px;
  }
`;

const PermisosDelSujeto = ({
  catalogo,
  filas,
  guardando,
  deshabilitado,
  onCambiar,
}) => {
  const permisos = catalogo?.permisos_sujeto ?? [];

  return (
    <>
      <Bajada>
        Lo que el sujeto tiene habilitado. Es la base: un usuario con el permiso
        otorgado no puede hacer nada si el sujeto no lo habilita acá.
      </Bajada>
      <Lista>
        {permisos.map((permiso) => {
          const { otorgado } = tenencia(filas, permiso);
          const habilita = desbloqueaA(catalogo, permiso).map(nombreDePermiso);
          return (
            <Item key={permiso}>
              <Texto>
                <strong>{nombreDePermiso(permiso)}</strong>
                <span>
                  <code>{permiso}</code>{" "}
                  {detalleDePermiso(permiso) ??
                    (habilita.length > 0
                      ? `Habilita: ${habilita.join(", ")}`
                      : null)}
                </span>
              </Texto>
              <InterruptorPermiso
                estado={otorgado ? "efectivo" : "sin-otorgar"}
                etiqueta={nombreDePermiso(permiso)}
                guardando={guardando.includes(`sujeto:${permiso}`)}
                onCambiar={(valor) =>
                  deshabilitado ? undefined : onCambiar(permiso, valor)
                }
              />
            </Item>
          );
        })}
      </Lista>
    </>
  );
};

PermisosDelSujeto.propTypes = {
  catalogo: PropTypes.object,
  filas: PropTypes.array,
  guardando: PropTypes.array.isRequired,
  deshabilitado: PropTypes.bool,
  onCambiar: PropTypes.func.isRequired,
};

export default PermisosDelSujeto;
