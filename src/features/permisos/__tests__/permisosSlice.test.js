import { describe, it, expect, vi, beforeAll } from "vitest";

vi.mock("src/lib/api/permisos", () => ({
  USUARIOS_MAXIMOS: 50,
  obtenerCatalogo: vi.fn(),
  obtenerPermisos: vi.fn(),
  cambiarPermisoDeUsuario: vi.fn(),
  cambiarPermisoDeSujeto: vi.fn(),
}));

vi.mock("src/lib/api/cuentas", () => ({
  listarCuentas: vi.fn(),
  listarUsuariosDeCuenta: vi.fn(),
}));

let reducer;
let acciones;
let api;
let cuentasApi;

beforeAll(async () => {
  const mod = await import("../store/permisosSlice");
  reducer = mod.default;
  acciones = mod;
  api = await import("src/lib/api/permisos");
  cuentasApi = await import("src/lib/api/cuentas");
});

const fila = (permiso, alcance, complianceId = 7) => ({
  permiso,
  alcance,
  compliance_id: complianceId,
  otorgado_en: "2026-12-01T00:00:00.000Z",
});

const estadoBase = () => reducer(undefined, { type: "@@init" });

const despachar = async (thunk) => {
  const acciones = [];
  const getState = () => ({ permisos: estadoBase() });
  await thunk(
    (accion) => {
      acciones.push(accion);
      return accion;
    },
    getState,
    undefined
  );
  return acciones;
};

describe("cargarPantalla", () => {
  it("resuelve catálogo, cuentas, vínculos y permisos, y pide solo los usuarios que encontró", async () => {
    api.obtenerCatalogo.mockResolvedValue({
      permisos_usuario: [],
      permisos_sujeto: [],
    });
    cuentasApi.listarCuentas.mockResolvedValue([{ cuentaIdExterno: "c1" }]);
    cuentasApi.listarUsuariosDeCuenta.mockResolvedValue([
      { usuario_id: "u1", estado: "ACTIVO" },
      { usuarioId: "u2", estado: "ACTIVO" },
    ]);
    api.obtenerPermisos.mockResolvedValue({
      compliance_id: 7,
      sujeto: [fila("sujeto-cvu", "sujeto-cvu")],
      usuarios: [{ usuario_id: "u1", permisos: [] }],
    });

    const [, fulfilled] = await despachar(acciones.cargarPantalla("482"));

    expect(api.obtenerPermisos).toHaveBeenCalledWith("482", ["u1", "u2"]);
    const estado = reducer(estadoBase(), fulfilled);
    expect(estado.sujetoId).toBe("482");
    expect(estado.complianceId).toBe(7);
    expect(estado.vinculos).toHaveLength(2);
    expect(estado.cargando).toBe(false);
  });

  it("acepta el id del vínculo en snake o en camel y no repite usuarios de dos cuentas", async () => {
    api.obtenerCatalogo.mockResolvedValue({});
    cuentasApi.listarCuentas.mockResolvedValue([
      { cuentaIdExterno: "c1" },
      { cuentaIdExterno: "c2" },
    ]);
    cuentasApi.listarUsuariosDeCuenta.mockResolvedValue([{ usuario_id: "u1" }]);
    api.obtenerPermisos.mockResolvedValue({
      compliance_id: 7,
      sujeto: [],
      usuarios: [],
    });

    const [, fulfilled] = await despachar(acciones.cargarPantalla("482"));

    expect(reducer(estadoBase(), fulfilled).vinculos).toHaveLength(1);
  });

  it("un error deja el mensaje y apaga el cargando", async () => {
    api.obtenerCatalogo.mockRejectedValue(new Error("se cayó"));

    const [, rejected] = await despachar(acciones.cargarPantalla("482"));
    const estado = reducer({ ...estadoBase(), cargando: true }, rejected);

    expect(estado.cargando).toBe(false);
    expect(estado.error).toBeTruthy();
  });
});

describe("cambiar un permiso", () => {
  it("marca la celda como guardando mientras va, con la clave del usuario", () => {
    const estado = reducer(estadoBase(), {
      type: acciones.cambiarDeUsuario.pending.type,
      meta: { arg: { usuarioId: "u1", permiso: "autorizar-pago" } },
    });

    expect(estado.guardando).toEqual(["u1:autorizar-pago"]);
  });

  it("la clave del sujeto no lleva usuario", () => {
    const estado = reducer(estadoBase(), {
      type: acciones.cambiarDeSujeto.pending.type,
      meta: { arg: { permiso: "sujeto-cvu" } },
    });

    expect(estado.guardando).toEqual(["sujeto:sujeto-cvu"]);
  });

  it("no apila la misma clave dos veces", () => {
    const pending = {
      type: acciones.cambiarDeUsuario.pending.type,
      meta: { arg: { usuarioId: "u1", permiso: "autorizar-pago" } },
    };
    const estado = reducer(reducer(estadoBase(), pending), pending);

    expect(estado.guardando).toEqual(["u1:autorizar-pago"]);
  });

  it("al volver fusiona solo el usuario que cambió y deja los demás", () => {
    const previo = {
      ...estadoBase(),
      guardando: ["u1:autorizar-pago"],
      usuarios: [
        { usuario_id: "u1", permisos: [] },
        { usuario_id: "u2", permisos: [fila("ver-psp", "vista")] },
      ],
    };

    const estado = reducer(previo, {
      type: acciones.cambiarDeUsuario.fulfilled.type,
      payload: {
        clave: "u1:autorizar-pago",
        estado: {
          compliance_id: 7,
          sujeto: [],
          usuarios: [
            { usuario_id: "u1", permisos: [fila("autorizar-pago", "manual")] },
          ],
        },
      },
    });

    expect(estado.guardando).toEqual([]);
    expect(estado.usuarios).toHaveLength(2);
    expect(
      estado.usuarios.find((u) => u.usuario_id === "u1").permisos
    ).toHaveLength(1);
    expect(
      estado.usuarios.find((u) => u.usuario_id === "u2").permisos
    ).toHaveLength(1);
  });

  it("un rechazo libera la celda y muestra el mensaje", () => {
    const estado = reducer(
      { ...estadoBase(), guardando: ["u1:autorizar-pago"] },
      {
        type: acciones.cambiarDeUsuario.rejected.type,
        payload: { clave: "u1:autorizar-pago", mensaje: "no se pudo" },
      }
    );

    expect(estado.guardando).toEqual([]);
    expect(estado.error).toBe("no se pudo");
  });

  it("el rechazo del sujeto no borra lo que ya estaba leído", () => {
    const previo = {
      ...estadoBase(),
      sujeto: [fila("sujeto-cvu", "sujeto-cvu")],
      guardando: ["sujeto:sujeto-creditos"],
    };

    const estado = reducer(previo, {
      type: acciones.cambiarDeSujeto.rejected.type,
      payload: { clave: "sujeto:sujeto-creditos", mensaje: "409" },
    });

    expect(estado.sujeto).toHaveLength(1);
  });
});
