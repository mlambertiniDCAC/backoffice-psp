import { useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import Confirmacion from "components/Confirmacion";
import {
  textoDeCompliance,
  textoDeContrasena,
  textoDeLinkAdmin,
  textoDeModoMail,
  textoDelMotivo,
} from "src/lib/enrollment";
import {
  Aviso,
  Bajada,
  Boton,
  Chip,
  Fila,
  Panel,
  Tabla,
} from "components/Panel";
import { color, radii } from "src/assets/themes";
import { tonoDeEstado } from "src/lib/tonos";

const Link = styled.code`
  display: block;
  margin: 10px 0;
  padding: 12px 14px;
  background: ${color.neutral[50]};
  border: 1px dashed ${color.neutral[300]};
  border-radius: ${radii.cardInner};
  color: ${color.blue[800]};
  font-family: "SFMono-Regular", Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.6;
  word-break: break-all;
`;

const AccionesEnrollment = ({
  mail,
  enrollment,
  onEnviarMail,
  onGenerarToken,
  onOlvidarLink,
}) => {
  const [confirmando, setConfirmando] = useState(null);
  const [copiado, setCopiado] = useState(false);

  const { cargando, estado, error, enviando, mailEnviado, generando, link } =
    enrollment;
  const motivo = textoDelMotivo(estado?.motivo);

  const confirmar = () => {
    const accion = confirmando;
    setConfirmando(null);
    if (accion === "enviarMailEnrollment") {
      onEnviarMail();
      return;
    }
    setCopiado(false);
    onGenerarToken();
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <Panel>
      <h2>Enrollment</h2>
      <Bajada>
        Mientras una persona no tenga contraseña no puede entrar: la crea desde
        un link de un solo uso que le llega por mail. Desde acá se le manda ese
        mail, o se saca el link para dárselo por otra vía.
      </Bajada>

      {error ? <Aviso $tono="error">{error}</Aviso> : null}

      {cargando ? <Bajada>Cargando el estado…</Bajada> : null}

      {estado ? (
        <Tabla>
          <tbody>
            <tr>
              <th>Contraseña</th>
              <td>
                <Chip $tono={tonoDeEstado(textoDeContrasena(estado))}>
                  {textoDeContrasena(estado)}
                </Chip>
              </td>
            </tr>
            <tr>
              <th>Compliance</th>
              <td>{textoDeCompliance(estado)}</td>
            </tr>
            <tr>
              <th>Promoción por mail</th>
              <td>{textoDeModoMail(estado)}</td>
            </tr>
            <tr>
              <th>Link desde el back-office</th>
              <td>{textoDeLinkAdmin(estado)}</td>
            </tr>
          </tbody>
        </Tabla>
      ) : null}

      {motivo ? <Aviso>{motivo}</Aviso> : null}

      {mailEnviado ? (
        <Aviso>
          El mail salió a {mail}. El link vence en {estado?.vigenciaHoras ?? 24}{" "}
          horas y sirve una sola vez.
        </Aviso>
      ) : null}

      {estado ? (
        <Fila style={{ marginBottom: 12 }}>
          <Boton
            $primario
            type="button"
            disabled={!estado.puedeInvitar || enviando}
            onClick={() => setConfirmando("enviarMailEnrollment")}
          >
            Enviar mail de enrollment
          </Boton>
          <Boton
            type="button"
            disabled={!estado.puedeGenerarLink || generando}
            onClick={() => setConfirmando("generarTokenEnrollment")}
          >
            Generar token de enrollment
          </Boton>
        </Fila>
      ) : null}

      {link ? (
        <>
          <Aviso $tono="error">
            Cualquiera que tenga este link crea la contraseña de {mail} y entra
            como esa persona. Dáselo solo a ella y por un canal que puedas
            justificar.
          </Aviso>
          <Link>{link.url}</Link>
          <Fila>
            <Boton type="button" onClick={copiar}>
              {copiado ? "Copiado" : "Copiar"}
            </Boton>
            <Boton
              type="button"
              onClick={() => {
                setCopiado(false);
                onOlvidarLink();
              }}
            >
              Ocultar el link
            </Boton>
            <Bajada style={{ margin: 0 }}>
              Vence en {link.vigenciaHoras} horas, sirve una sola vez, y generar
              otro mata este.
            </Bajada>
          </Fila>
        </>
      ) : null}

      {confirmando ? (
        <Confirmacion
          accion={confirmando}
          onCancelar={() => setConfirmando(null)}
          onConfirmar={confirmar}
        />
      ) : null}
    </Panel>
  );
};

AccionesEnrollment.propTypes = {
  mail: PropTypes.string,
  enrollment: PropTypes.shape({
    cargando: PropTypes.bool,
    estado: PropTypes.shape({
      tieneMail: PropTypes.bool,
      contrasenaCargada: PropTypes.bool,
      complianceAceptado: PropTypes.bool,
      modoMailActivo: PropTypes.bool,
      linkHabilitado: PropTypes.bool,
      puedeInvitar: PropTypes.bool,
      puedeGenerarLink: PropTypes.bool,
      motivo: PropTypes.string,
      vigenciaHoras: PropTypes.number,
    }),
    error: PropTypes.string,
    enviando: PropTypes.bool,
    mailEnviado: PropTypes.bool,
    generando: PropTypes.bool,
    link: PropTypes.shape({
      url: PropTypes.string,
      vigenciaHoras: PropTypes.number,
    }),
  }).isRequired,
  onEnviarMail: PropTypes.func.isRequired,
  onGenerarToken: PropTypes.func.isRequired,
  onOlvidarLink: PropTypes.func.isRequired,
};

export default AccionesEnrollment;
