import PropTypes from "prop-types";
import styled from "styled-components";
import { Boton, Peligro } from "./Panel";
import { color, radii } from "src/assets/themes";

const TEXTOS = {
  aceptar: {
    titulo: "Aceptar el legajo",
    cuerpo:
      "Esto acepta el compliance y después crea la cuenta CVU contra BIND. La cuenta queda escrita en el banco y no se deshace desde acá.",
  },
  rechazar: {
    titulo: "Rechazar el legajo",
    cuerpo: "El cliente va a ver las observaciones que escribiste.",
  },
  bloquear: {
    titulo: "Bloquear el legajo",
    cuerpo:
      "El cliente deja de operar. Es reversible: se vuelve a aceptado con Desbloquear.",
  },
  desbloquear: {
    titulo: "Desbloquear el legajo",
    cuerpo: "El legajo vuelve a aceptado y el cliente puede operar.",
  },
  reiniciar: {
    titulo: "Reiniciar el legajo",
    cuerpo:
      "El legajo actual se da de baja y el sujeto queda libre para empezar uno nuevo. No se puede volver atrás.",
  },
  crearCuenta: {
    titulo: "Crear la cuenta CVU",
    cuerpo:
      "Esto le pega a BIND y la cuenta queda escrita en el banco. No se deshace desde acá.",
  },
  eliminarCuenta: {
    titulo: "Eliminar la cuenta CVU",
    cuerpo:
      "Esto ejecuta la baja del CVU en el banco. Es irreversible y la cuenta no se puede recuperar.",
  },
  reintentarAlta: {
    titulo: "Reintentar el alta en BIND",
    cuerpo:
      "Esto crea la cuenta CVU en el banco con el CUIT y el titular que cargaste. La cuenta queda escrita allá y no se deshace desde acá.",
  },
  informarCvu: {
    titulo: "Informar el CVU",
    cuerpo:
      "El CVU se valida contra BIND antes de guardarse. Si no es del titular, el backend lo rechaza.",
  },
  consultarIdentidadProveedor: {
    titulo: "Consultar los datos de identidad a 4i",
    cuerpo:
      "Esto le pide a 4i datos personales de la persona: domicilio, fecha de nacimiento, score del cotejo facial y vigencia del documento. El score y la vigencia no se guardan en ninguna base nuestra; el domicilio y la fecha de nacimiento viven en el legajo de compliance, copiados cuando la validación cerró. La consulta queda auditada con tu usuario.",
  },
  enviarMailEnrollment: {
    titulo: "Enviar el mail de enrollment",
    cuerpo:
      "La persona va a recibir un link de un solo uso para crear su contraseña. Si ya le habías mandado uno, ese deja de servir.",
  },
  generarTokenEnrollment: {
    titulo: "Generar el token de enrollment",
    cuerpo:
      "Devuelve el link que crea la contraseña de esta persona: quien lo tenga entra como ella. Queda registrado con tu usuario y el link anterior deja de servir.",
  },
  traerImagenesIdentidad: {
    titulo: "Traer las fotos de la validación",
    cuerpo:
      "Esto le pide a 4i el frente y el dorso del documento y la selfie del cotejo. Son datos biométricos, pesan cientos de kilobytes y la consulta queda auditada con tu usuario.",
  },
};

const Fondo = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(21, 51, 70, 0.55);
  backdrop-filter: blur(2px);
  display: grid;
  place-items: center;
  padding: 20px;
  z-index: 10;
`;

const Caja = styled.div`
  width: 440px;
  max-width: 100%;
  padding: 24px;
  border-radius: ${radii.card};
  background: ${color.neutral[0]};
  box-shadow: 0 24px 60px -20px rgba(21, 51, 70, 0.55);

  h2 {
    margin: 0 0 8px;
    font-size: 17px;
    font-weight: 700;
    color: ${color.blue[700]};
  }

  p {
    margin: 0 0 20px;
    font-size: 13.5px;
    line-height: 1.55;
    color: ${color.neutral[600]};
  }
`;

const Acciones = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
`;

const Confirmacion = ({ accion, onCancelar, onConfirmar }) => {
  const texto = TEXTOS[accion] ?? {
    titulo: "Confirmar",
    cuerpo: "Esta acción no se puede deshacer desde acá.",
  };
  const enRojo =
    accion === "reiniciar" ||
    accion === "eliminarCuenta" ||
    accion === "generarTokenEnrollment";

  return (
    <Fondo role="dialog" aria-modal="true" aria-label={texto.titulo}>
      <Caja>
        <h2>{texto.titulo}</h2>
        <p>{texto.cuerpo}</p>
        <Acciones>
          <Boton type="button" onClick={onCancelar}>
            Cancelar
          </Boton>
          {enRojo ? (
            <Peligro type="button" onClick={onConfirmar}>
              Sí, continuar
            </Peligro>
          ) : (
            <Boton $primario type="button" onClick={onConfirmar}>
              Sí, continuar
            </Boton>
          )}
        </Acciones>
      </Caja>
    </Fondo>
  );
};

Confirmacion.propTypes = {
  accion: PropTypes.string.isRequired,
  onCancelar: PropTypes.func.isRequired,
  onConfirmar: PropTypes.func.isRequired,
};

export default Confirmacion;
