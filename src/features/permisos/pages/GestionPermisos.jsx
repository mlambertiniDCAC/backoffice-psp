import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  cambiarDeSujeto,
  cambiarDeUsuario,
  cargarPantalla,
} from "../store/permisosSlice";
import {
  Aviso,
  Bajada,
  Boton,
  Chip,
  Fila,
  Panel,
  Titulo,
} from "components/Panel";
import CargandoTabla from "components/CargandoTabla";
import FiltroTabla from "components/FiltroTabla";
import Vacio from "components/Vacio";
import { filtrarPorTexto } from "src/lib/filtrar";
import PermisosDelSujeto from "../components/PermisosDelSujeto";
import PermisosDelUsuario from "../components/PermisosDelUsuario";
import { permisosDe } from "../estado";

const GestionPermisos = () => {
  const { sujetoId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    catalogo,
    complianceId,
    sujeto,
    usuarios,
    vinculos,
    cuentas,
    cargando,
    guardando,
    error,
  } = useSelector((s) => s.permisos);
  const [buscado, setBuscado] = useState(sujetoId ?? "");
  const [filtro, setFiltro] = useState("");

  useEffect(() => {
    if (sujetoId) dispatch(cargarPantalla(sujetoId));
  }, [dispatch, sujetoId]);

  useEffect(() => {
    setBuscado(sujetoId ?? "");
  }, [sujetoId]);

  const sinCompliance = Boolean(sujetoId) && !cargando && complianceId === null;
  const filtrados = filtrarPorTexto(vinculos, filtro, (vinculo) => [
    vinculo.usuarioId,
    vinculo.estado,
    vinculo.cuentaIdExterno,
  ]);

  return (
    <>
      <Titulo>Permisos y accesos</Titulo>
      <Bajada>
        Acá se compone permiso por permiso qué puede hacer cada usuario en un
        sujeto. Lo que el legajo trajo se puede sacar, y lo que el legajo no
        trajo se puede agregar.
      </Bajada>

      <Panel>
        <h2>Elegí el sujeto</h2>
        <Fila
          as="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (buscado.trim()) navigate(`/permisos/${buscado.trim()}`);
          }}
        >
          <input
            aria-label="Sujeto verificado"
            placeholder="sujetoVerificadoId"
            value={buscado}
            onChange={(e) => setBuscado(e.target.value)}
          />
          <Boton type="submit" disabled={!buscado.trim()}>
            Ver permisos
          </Boton>
        </Fila>
        {sujetoId ? (
          <Bajada style={{ marginTop: 10 }}>
            Sujeto <strong>{sujetoId}</strong> · {cuentas.length}{" "}
            {cuentas.length === 1 ? "cuenta" : "cuentas"} · {vinculos.length}{" "}
            {vinculos.length === 1 ? "usuario" : "usuarios"} ·{" "}
            {complianceId === null ? (
              "sin compliance en vigor"
            ) : (
              <>compliance {complianceId}</>
            )}
          </Bajada>
        ) : null}
      </Panel>

      {error ? <Aviso $tono="error">{error}</Aviso> : null}

      {sinCompliance ? (
        <Aviso $tono="alerta">
          Este sujeto no tiene ningún permiso activo, así que no hay compliance
          del que colgar uno nuevo. Aceptá o re-sincronizá su compliance primero
          —en el legajo— y volvé acá a componer.
        </Aviso>
      ) : null}

      {sujetoId && !sinCompliance ? (
        <Aviso $tono="alerta">
          Re-sincronizar desde el legajo vuelve a imponer el paquete y borra
          todo lo que se haya puesto a mano. Lo compuesto acá vive hasta la
          próxima sincronización.
        </Aviso>
      ) : null}

      {!sujetoId ? (
        <Panel>
          <Vacio titulo="Todavía no elegiste un sujeto">
            Poné el <code>sujetoVerificadoId</code> arriba. Si venís de una
            cuenta o de un legajo, el botón «Permisos» te trae derecho acá.
          </Vacio>
        </Panel>
      ) : null}

      {sujetoId && cargando ? (
        <Panel>
          <h2>Leyendo permisos…</h2>
          <CargandoTabla columnas={2} filas={4} />
        </Panel>
      ) : null}

      {sujetoId && !cargando && catalogo ? (
        <>
          <Panel>
            <h2>El sujeto</h2>
            <PermisosDelSujeto
              catalogo={catalogo}
              filas={sujeto}
              guardando={guardando}
              deshabilitado={sinCompliance}
              onCambiar={(permiso, otorgado) =>
                dispatch(cambiarDeSujeto({ sujetoId, permiso, otorgado }))
              }
            />
          </Panel>

          <Panel>
            <h2>Los usuarios</h2>
            {vinculos.length === 0 ? (
              <Vacio titulo="Este sujeto no tiene usuarios vinculados">
                Los vínculos nacen del paquete de permisos del legajo. Sin
                vínculo no hay a quién darle un permiso.
              </Vacio>
            ) : (
              <>
                <FiltroTabla
                  valor={filtro}
                  alCambiar={setFiltro}
                  etiqueta="Buscar un usuario del sujeto"
                  marcador="Buscar por id, estado o cuenta"
                  mostradas={filtrados.length}
                  total={vinculos.length}
                />
                {filtrados.map((vinculo) => (
                  <PermisosDelUsuario
                    key={vinculo.usuarioId}
                    usuarioId={vinculo.usuarioId}
                    estadoVinculo={vinculo.estado}
                    catalogo={catalogo}
                    filasDeSujeto={sujeto}
                    filasDelUsuario={permisosDe(usuarios, vinculo.usuarioId)}
                    guardando={guardando}
                    onCambiar={(usuarioId, permiso, otorgado) =>
                      dispatch(
                        cambiarDeUsuario({
                          sujetoId,
                          usuarioId,
                          permiso,
                          otorgado,
                        })
                      )
                    }
                  />
                ))}
              </>
            )}
          </Panel>

          <Panel>
            <h2>Cómo leer los interruptores</h2>
            <Fila style={{ flexWrap: "wrap", gap: 18 }}>
              <Chip $tono="ok">Verde: otorgado y efectivo</Chip>
              <Chip $tono="alerta">
                Amarillo: otorgado, pero al sujeto le falta el suyo
              </Chip>
              <Chip $tono="neutro">Gris: no otorgado</Chip>
            </Fila>
            <Bajada style={{ marginTop: 10 }}>
              Debajo de cada interruptor dice de dónde viene el permiso: del
              paquete del legajo, con el nombre del alcance, o puesto a mano.
            </Bajada>
          </Panel>
        </>
      ) : null}
    </>
  );
};

export default GestionPermisos;
