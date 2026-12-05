import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { cargarBandeja } from "../store/complianceSlice";
import { ESTADOS_COMPLIANCE } from "src/lib/constants";
import {
  Aviso,
  Bajada,
  Chip,
  Fila,
  Boton,
  Panel,
  Tabla,
  Titulo,
} from "components/Panel";
import { tonoDeEstado } from "src/lib/tonos";
import { filtrarPorTexto } from "src/lib/filtrar";
import CargandoTabla from "components/CargandoTabla";
import FilaNavegable from "components/FilaNavegable";
import FiltroTabla from "components/FiltroTabla";
import Vacio from "components/Vacio";
import { FoldersSVG } from "assets/SVGLibrarie";

const BandejaCompliance = () => {
  const dispatch = useDispatch();
  const { filas, cargando, error, estado } = useSelector((s) => s.compliance);
  const [filtro, setFiltro] = useState("");

  useEffect(() => {
    dispatch(cargarBandeja({ estado: "en_revision" }));
  }, [dispatch]);

  const visibles = useMemo(
    () =>
      filtrarPorTexto(filas, filtro, (f) => [
        f.sujetoVerificadoId,
        f.refExterna,
        f.tipo,
        f.estado,
        f.cuenta?.situacion,
        f.cuenta?.titular,
        f.cuenta?.cuit,
      ]),
    [filas, filtro]
  );

  return (
    <>
      <Titulo>Compliance</Titulo>
      <Bajada>
        Legajos por estado. Un legajo en progreso no aparece acá: el backend no
        lo devuelve en el listado.
      </Bajada>

      {error ? <Aviso $tono="error">{error}</Aviso> : null}

      <Panel>
        <Fila>
          {ESTADOS_COMPLIANCE.map((e) => (
            <Boton
              key={e.value}
              type="button"
              $primario={estado === e.value}
              onClick={() => dispatch(cargarBandeja({ estado: e.value }))}
            >
              {e.label}
            </Boton>
          ))}
        </Fila>
        <Fila style={{ marginTop: 12 }}>
          <FiltroTabla
            valor={filtro}
            alCambiar={setFiltro}
            etiqueta="Filtrar legajos"
            marcador="Sujeto, ref externa, titular, CUIT…"
            mostradas={visibles.length}
            total={filas.length}
          />
        </Fila>
      </Panel>

      <Panel>
        {cargando ? (
          <CargandoTabla columnas={6} filas={5} />
        ) : filas.length === 0 ? (
          <Vacio
            icono={<FoldersSVG width="30" height="30" fill="currentColor" />}
            titulo="No hay legajos en este estado"
          >
            Probá con otro estado de la fila de arriba. Un legajo en progreso no
            aparece acá: el backend no lo devuelve en el listado.
          </Vacio>
        ) : (
          <Tabla>
            <thead>
              <tr>
                <th>Sujeto</th>
                <th>Ref externa</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th>Docs por revisar</th>
                <th>Cuenta CVU</th>
                <th>Desde</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visibles.length === 0 ? (
                <tr>
                  <td colSpan={8}>Ningún legajo coincide con “{filtro}”.</td>
                </tr>
              ) : (
                visibles.map((f) => (
                  <FilaNavegable
                    key={f.complianceId}
                    a={`/compliance/${f.sujetoVerificadoId}`}
                  >
                    <td>{f.sujetoVerificadoId ?? "—"}</td>
                    <td>
                      {f.refExterna ?? (
                        <Chip
                          title={
                            f.cuenta
                              ? "La cuenta CVU no trae la ref externa, así que se tipea en el detalle."
                              : "La ref externa viene de la cuenta CVU. Este sujeto todavía no tiene cuenta, así que se tipea en el detalle."
                          }
                        >
                          {f.cuenta ? "sin ref externa" : "sin cuenta aún"}
                        </Chip>
                      )}
                    </td>
                    <td>{f.tipo ?? "—"}</td>
                    <td>
                      <Chip $tono={tonoDeEstado(f.estado)}>{f.estado}</Chip>
                    </td>
                    <td>
                      {f.documentosPorRevisar} de {f.documentosTotal}
                    </td>
                    <td>
                      {f.cuenta ? (
                        <Chip $tono={tonoDeEstado(f.cuenta.situacion)}>
                          {f.cuenta.situacion}
                        </Chip>
                      ) : (
                        <Chip $tono="neutro">sin cuenta</Chip>
                      )}
                    </td>
                    <td>{f.fechaCreacion ?? "—"}</td>
                    <td>
                      <Link to={`/compliance/${f.sujetoVerificadoId}`}>
                        Abrir
                      </Link>
                    </td>
                  </FilaNavegable>
                ))
              )}
            </tbody>
          </Tabla>
        )}
      </Panel>
    </>
  );
};

export default BandejaCompliance;
