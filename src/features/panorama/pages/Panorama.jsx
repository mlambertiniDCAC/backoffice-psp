import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { cargarBandeja } from "src/features/compliance/store/complianceSlice";
import { cargarTrabadas } from "src/features/altas/store/altasSlice";
import { cargarCuentas } from "src/features/cuentas/store/cuentasSlice";
import { cargarUsuarios } from "src/features/usuarios-psp/store/usuariosPspSlice";
import { SITUACIONES_CUENTA } from "src/lib/constants";
import { tonoDeEstado } from "src/lib/tonos";
import TarjetaMetrica from "components/TarjetaMetrica";
import CargandoTabla from "components/CargandoTabla";
import Vacio from "components/Vacio";
import { Aviso, Bajada, Chip, Panel, Tabla, Titulo } from "components/Panel";
import {
  CardSVG,
  CheckCircleFilledSVG,
  FileCheckSVG,
  MultiPersonIcon,
  WarningSVG,
} from "assets/SVGLibrarie";

const Tarjetas = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 14px;
  margin-bottom: 22px;
`;

const Cabecera = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;

  h2 {
    margin: 0;
  }
`;

const EN_REVISION = "en_revision";
const CUANTAS_EN_LA_COLA = 5;

const Panorama = () => {
  const dispatch = useDispatch();
  const compliance = useSelector((s) => s.compliance);
  const altas = useSelector((s) => s.altas);
  const cuentas = useSelector((s) => s.cuentas);
  const usuariosPsp = useSelector((s) => s.usuariosPsp);

  useEffect(() => {
    dispatch(cargarBandeja({ estado: EN_REVISION }));
    dispatch(cargarTrabadas());
    dispatch(cargarCuentas());
    dispatch(cargarUsuarios());
  }, [dispatch]);

  const enRevision = compliance.filas ?? [];
  const documentosPorRevisar = enRevision.reduce(
    (suma, fila) => suma + (fila.documentosPorRevisar ?? 0),
    0
  );
  const listaCuentas = cuentas.lista ?? [];
  const enProceso = listaCuentas.filter(
    (c) => c.situacion === SITUACIONES_CUENTA.EN_PROCESO
  ).length;
  const trabadas = altas.trabadas ?? [];
  const cola = enRevision.slice(0, CUANTAS_EN_LA_COLA);

  const algoFallo =
    compliance.error || altas.error || cuentas.error || usuariosPsp.error;

  return (
    <>
      <Titulo>Panorama</Titulo>
      <Bajada>
        Lo que está esperando a alguien, hoy. Cada número abre su pantalla.
      </Bajada>

      {algoFallo ? (
        <Aviso $tono="error">
          Alguno de los listados no cargó: {algoFallo}
        </Aviso>
      ) : null}

      <Tarjetas>
        <TarjetaMetrica
          a="/compliance"
          icono={<FileCheckSVG width="16" height="16" fill="currentColor" />}
          etiqueta="En revisión"
          numero={enRevision.length}
          detalle={
            documentosPorRevisar > 0
              ? `${documentosPorRevisar} documentos esperan una decisión`
              : "Sin documentos pendientes"
          }
          tono={enRevision.length > 0 ? "alerta" : "ok"}
          cargando={compliance.cargando}
        />
        <TarjetaMetrica
          a="/altas"
          icono={<WarningSVG width="16" height="16" fill="currentColor" />}
          etiqueta="Altas trabadas"
          numero={trabadas.length}
          detalle={
            trabadas.length > 0
              ? "Cuentas en proceso que se quedaron sin CVU"
              : "Ninguna cuenta trabada"
          }
          tono={trabadas.length > 0 ? "error" : "ok"}
          cargando={altas.cargando}
        />
        <TarjetaMetrica
          a="/cuentas"
          icono={<CardSVG width="16" height="12" fill="currentColor" />}
          etiqueta="Cuentas"
          numero={listaCuentas.length}
          detalle={
            enProceso > 0
              ? `${enProceso} todavía en proceso`
              : "Todas resueltas"
          }
          tono="neutro"
          cargando={cuentas.cargando}
        />
        <TarjetaMetrica
          a="/usuarios-psp"
          icono={<MultiPersonIcon width="16" height="16" fill="currentColor" />}
          etiqueta="Usuarios"
          numero={usuariosPsp.total ?? 0}
          detalle="Del realm psp, con su identidad"
          tono="neutro"
          cargando={usuariosPsp.cargando}
        />
      </Tarjetas>

      <Panel>
        <Cabecera>
          <h2>Primeros de la cola</h2>
          {enRevision.length > CUANTAS_EN_LA_COLA ? (
            <Link to="/compliance">Ver los {enRevision.length}</Link>
          ) : null}
        </Cabecera>

        {compliance.cargando ? (
          <CargandoTabla columnas={4} filas={3} />
        ) : cola.length === 0 ? (
          <Vacio
            icono={
              <CheckCircleFilledSVG
                width="28"
                height="28"
                fill="currentColor"
              />
            }
            titulo="No hay legajos esperando"
          >
            Cuando entre uno nuevo en revisión va a aparecer acá.
          </Vacio>
        ) : (
          <Tabla>
            <thead>
              <tr>
                <th>Sujeto</th>
                <th>Ref externa</th>
                <th>Estado</th>
                <th>Docs por revisar</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {cola.map((fila) => (
                <tr key={fila.complianceId}>
                  <td>{fila.sujetoVerificadoId ?? "—"}</td>
                  <td>{fila.refExterna ?? "—"}</td>
                  <td>
                    <Chip $tono={tonoDeEstado(fila.estado)}>{fila.estado}</Chip>
                  </td>
                  <td>
                    {fila.documentosPorRevisar} de {fila.documentosTotal}
                  </td>
                  <td>
                    <Link to={`/compliance/${fila.sujetoVerificadoId}`}>
                      Abrir
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </Tabla>
        )}
      </Panel>
    </>
  );
};

export default Panorama;
