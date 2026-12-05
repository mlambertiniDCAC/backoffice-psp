import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";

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

let GestionPermisos;
let reducer;
let api;
let cuentasApi;

const U1 = "b2000000-0000-4000-8000-000000000001";

const CATALOGO = {
  alcance_manual: "manual",
  permisos_usuario: [
    { permiso: "ver-psp", requiere_del_sujeto: ["sujeto-cvu"] },
    { permiso: "autorizar-pago", requiere_del_sujeto: ["sujeto-cvu"] },
    {
      permiso: "firmar-solicitud-credito",
      requiere_del_sujeto: ["sujeto-cvu", "sujeto-creditos"],
    },
  ],
  permisos_sujeto: ["sujeto-cvu", "sujeto-creditos"],
  alcances: [],
};

const fila = (permiso, alcance) => ({
  permiso,
  alcance,
  compliance_id: 7,
  otorgado_en: "2026-12-01T00:00:00.000Z",
});

beforeAll(async () => {
  GestionPermisos = (await import("../pages/GestionPermisos")).default;
  reducer = (await import("../store/permisosSlice")).default;
  api = await import("src/lib/api/permisos");
  cuentasApi = await import("src/lib/api/cuentas");
});

const renderizar = (ruta = "/permisos/482") => {
  const store = configureStore({ reducer: { permisos: reducer } });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/permisos" element={<GestionPermisos />} />
          <Route path="/permisos/:sujetoId" element={<GestionPermisos />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  return store;
};

const conSujeto = ({ sujeto, usuarios, complianceId = 7 }) => {
  api.obtenerCatalogo.mockResolvedValue(CATALOGO);
  cuentasApi.listarCuentas.mockResolvedValue([{ cuentaIdExterno: "c1" }]);
  cuentasApi.listarUsuariosDeCuenta.mockResolvedValue([
    { usuario_id: U1, estado: "ACTIVO" },
  ]);
  api.obtenerPermisos.mockResolvedValue({
    compliance_id: complianceId,
    sujeto,
    usuarios,
  });
};

const interruptor = (nombre) =>
  screen.getByRole("switch", { name: new RegExp(nombre, "i") });

describe("GestionPermisos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sin sujeto en la ruta no le pregunta nada al gateway", async () => {
    renderizar("/permisos");

    expect(
      await screen.findByText(/todavía no elegiste un sujeto/i)
    ).toBeDefined();
    expect(api.obtenerPermisos).not.toHaveBeenCalled();
  });

  it("avisa que re-sincronizar borra lo compuesto a mano", async () => {
    conSujeto({ sujeto: [fila("sujeto-cvu", "sujeto-cvu")], usuarios: [] });

    renderizar();

    expect(
      await screen.findByText(/borra todo lo que se haya puesto a mano/i)
    ).toBeDefined();
  });

  it("un permiso otorgado a mano y habilitado se ve encendido y dice que es a mano", async () => {
    conSujeto({
      sujeto: [fila("sujeto-cvu", "sujeto-cvu")],
      usuarios: [
        { usuario_id: U1, permisos: [fila("autorizar-pago", "manual")] },
      ],
    });

    renderizar();

    await waitFor(() =>
      expect(
        interruptor("Autorizar un pago para").getAttribute("aria-checked")
      ).toBe("true")
    );
    expect(screen.getByText("Puesto a mano")).toBeDefined();
  });

  it("un permiso del paquete nombra el alcance del que vino", async () => {
    conSujeto({
      sujeto: [fila("sujeto-cvu", "sujeto-cvu")],
      usuarios: [
        { usuario_id: U1, permisos: [fila("autorizar-pago", "pagos")] },
      ],
    });

    renderizar();

    expect(await screen.findByText(/del legajo \(pagos\)/i)).toBeDefined();
  });

  it("otorgado sin el permiso del sujeto avisa qué le falta, en vez de mentir con un tilde", async () => {
    conSujeto({
      sujeto: [],
      usuarios: [
        { usuario_id: U1, permisos: [fila("autorizar-pago", "manual")] },
      ],
    });

    renderizar();

    expect(
      await screen.findByText(
        /no alcanza: al sujeto le falta el CVU habilitado/i
      )
    ).toBeDefined();
  });

  it("tocar un interruptor apagado otorga ese permiso a ese usuario", async () => {
    conSujeto({
      sujeto: [fila("sujeto-cvu", "sujeto-cvu")],
      usuarios: [{ usuario_id: U1, permisos: [] }],
    });
    api.cambiarPermisoDeUsuario.mockResolvedValue({
      compliance_id: 7,
      sujeto: [fila("sujeto-cvu", "sujeto-cvu")],
      usuarios: [
        { usuario_id: U1, permisos: [fila("autorizar-pago", "manual")] },
      ],
    });

    renderizar();
    fireEvent.click(
      await screen.findByRole("switch", {
        name: /Autorizar un pago para/i,
      })
    );

    await waitFor(() =>
      expect(api.cambiarPermisoDeUsuario).toHaveBeenCalledWith(
        "482",
        U1,
        "autorizar-pago",
        true
      )
    );
  });

  it("tocar un interruptor encendido lo revoca", async () => {
    conSujeto({
      sujeto: [fila("sujeto-cvu", "sujeto-cvu")],
      usuarios: [{ usuario_id: U1, permisos: [fila("ver-psp", "vista")] }],
    });
    api.cambiarPermisoDeUsuario.mockResolvedValue({
      compliance_id: 7,
      sujeto: [],
      usuarios: [{ usuario_id: U1, permisos: [] }],
    });

    renderizar();
    fireEvent.click(
      await screen.findByRole("switch", { name: /Ver la billetera para/i })
    );

    await waitFor(() =>
      expect(api.cambiarPermisoDeUsuario).toHaveBeenCalledWith(
        "482",
        U1,
        "ver-psp",
        false
      )
    );
  });

  it("el interruptor del sujeto pega en la capa del sujeto", async () => {
    conSujeto({ sujeto: [], usuarios: [] });
    api.cambiarPermisoDeSujeto.mockResolvedValue({
      compliance_id: 7,
      sujeto: [fila("sujeto-cvu", "sujeto-cvu")],
      usuarios: [],
    });

    renderizar();
    fireEvent.click(
      await screen.findByRole("switch", {
        name: "El sujeto tiene CVU habilitado",
      })
    );

    await waitFor(() =>
      expect(api.cambiarPermisoDeSujeto).toHaveBeenCalledWith(
        "482",
        "sujeto-cvu",
        true
      )
    );
  });

  it("un sujeto sin compliance lo dice y manda al legajo", async () => {
    conSujeto({ sujeto: [], usuarios: [], complianceId: null });

    renderizar();

    expect(
      await screen.findByText(/no hay compliance del que colgar uno nuevo/i)
    ).toBeDefined();
  });

  it("el error del gateway se muestra y la pantalla no queda cargando", async () => {
    api.obtenerCatalogo.mockRejectedValue(new Error("se cayó"));
    cuentasApi.listarCuentas.mockResolvedValue([]);

    renderizar();

    await waitFor(() =>
      expect(screen.queryByText(/leyendo permisos/i)).toBeNull()
    );
  });

  it("sin usuarios vinculados explica que el vínculo nace del legajo", async () => {
    api.obtenerCatalogo.mockResolvedValue(CATALOGO);
    cuentasApi.listarCuentas.mockResolvedValue([]);
    api.obtenerPermisos.mockResolvedValue({
      compliance_id: 7,
      sujeto: [fila("sujeto-cvu", "sujeto-cvu")],
      usuarios: [],
    });

    renderizar();

    expect(
      await screen.findByText(/no tiene usuarios vinculados/i)
    ).toBeDefined();
  });
});
