import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  cargarTrabadas,
  corregirTitular,
  informarCvu,
  reintentarAlta,
  sincronizar,
} from "../store/altasSlice";
import {
  Aviso,
  Bajada,
  Chip,
  Fila,
  Panel,
  Tabla,
  Titulo,
} from "components/Panel";
import { filtrarPorTexto } from "src/lib/filtrar";
import CargandoTabla from "components/CargandoTabla";
import FiltroTabla from "components/FiltroTabla";
import Vacio from "components/Vacio";
import { CheckCircleFilledSVG } from "assets/SVGLibrarie";
import Confirmacion from "components/Confirmacion";
import AccionesAlta from "../components/AccionesAlta";

const AltasTrabadas = () => {
  const dispatch = useDispatch();
  const { trabadas, cargando, error } = useSelector((s) => s.altas);
  const [confirmar, setConfirmar] = useState(null);
  const [filtro, setFiltro] = useState("");

  useEffect(() => {
    dispatch(cargarTrabadas());
  }, [dispatch]);

  const visibles = useMemo(
    () =>
      filtrarPorTexto(trabadas, filtro, (c) => [
        c.refExterna,
        c.legajo?.refExterna,
        c.clientId,
        c.cuentaIdExterno,
        c.sujetoVerificadoId,
        c.cuit,
        c.titular,
      ]),
    [trabadas, filtro]
  );

  const ejecutar = () => {
    if (!confirmar) return;
    dispatch(confirmar.accionAEjecutar);
    setConfirmar(null);
  };

  return (
    <>
      <Titulo>Altas trabadas</Titulo>
      <Bajada>
        Cuentas en proceso sin CVU. <strong>Reintentar el alta</strong> crea la
        cuenta en BIND con el CUIT y el titular de los campos: sin esos dos
        datos el gateway devuelve la cuenta como está y no llama al banco.
      </Bajada>

      {error ? <Aviso $tono="error">{error}</Aviso> : null}

      {trabadas.length > 0 ? (
        <Panel>
          <Fila>
            <FiltroTabla
              valor={filtro}
              alCambiar={setFiltro}
              etiqueta="Filtrar altas trabadas"
              marcador="Ref externa, client id, CUIT, titular…"
              mostradas={visibles.length}
              total={trabadas.length}
            />
          </Fila>
        </Panel>
      ) : null}

      <Panel>
        {cargando ? (
          <CargandoTabla columnas={6} filas={4} />
        ) : trabadas.length === 0 ? (
          <Vacio
            icono={
              <CheckCircleFilledSVG
                width="30"
                height="30"
                fill="currentColor"
              />
            }
            titulo="No hay altas trabadas"
          >
            Todas las cuentas en proceso tienen su CVU. Si esperabas una acá,
            revisá que la cuenta siga en EN_PROCESO.
          </Vacio>
        ) : visibles.length === 0 ? (
          <Vacio icono={null} titulo={`Ninguna coincide con “${filtro}”`}>
            Probá con menos texto, o limpiá el filtro.
          </Vacio>
        ) : (
          <Tabla>
            <thead>
              <tr>
                <th>Ref externa</th>
                <th>Client id BIND</th>
                <th>Cuenta</th>
                <th>Sujeto</th>
                <th>Legajo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((c) => {
                const refExterna = c.refExterna ?? c.legajo?.refExterna ?? null;
                return (
                  <tr key={c.cuentaIdExterno}>
                    <td>
                      <strong>{refExterna ?? "—"}</strong>
                    </td>
                    <td>{c.clientId ?? "—"}</td>
                    <td>{c.cuentaIdExterno}</td>
                    <td>{c.sujetoVerificadoId ?? "—"}</td>
                    <td>
                      {c.legajo ? (
                        <Chip>{c.legajo.estado}</Chip>
                      ) : (
                        <Chip>sin legajo</Chip>
                      )}
                    </td>
                    <td>
                      <AccionesAlta
                        cuenta={c}
                        refExterna={refExterna}
                        onReintentarAlta={(cuit, name, ref) =>
                          setConfirmar({
                            accion: "reintentarAlta",
                            accionAEjecutar: reintentarAlta({
                              refExterna: ref,
                              cuit,
                              name,
                            }),
                          })
                        }
                        onSincronizarPermisos={(ref) =>
                          dispatch(sincronizar({ refExterna: ref }))
                        }
                        onInformarCvu={(cvu) =>
                          setConfirmar({
                            accion: "informarCvu",
                            accionAEjecutar: informarCvu({
                              cuentaIdExterno: c.cuentaIdExterno,
                              cvu,
                            }),
                          })
                        }
                        onCorregirTitular={(cuit, name) =>
                          dispatch(
                            corregirTitular({
                              cuentaIdExterno: c.cuentaIdExterno,
                              cuit,
                              name,
                            })
                          )
                        }
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Tabla>
        )}
      </Panel>

      <Aviso>
        Después de un reintento de alta el legajo sigue en revisión: hay que
        volver a aceptarlo desde Compliance. Con la cuenta ya activa, el aceptar
        no toca BIND.
      </Aviso>

      {confirmar ? (
        <Confirmacion
          accion={confirmar.accion}
          onCancelar={() => setConfirmar(null)}
          onConfirmar={ejecutar}
        />
      ) : null}
    </>
  );
};

export default AltasTrabadas;
