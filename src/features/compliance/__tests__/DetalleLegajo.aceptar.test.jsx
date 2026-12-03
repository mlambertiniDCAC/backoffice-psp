import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";

vi.mock("src/lib/api/compliance", () => ({
  obtenerCompliance: vi.fn(),
  listarPersonas: vi.fn(),
  listarCompliances: vi.fn(),
  aceptarCompliance: vi.fn(),
  revisarDocumento: vi.fn(),
  rechazarCompliance: vi.fn(),
  bloquearCompliance: vi.fn(),
  desbloquearCompliance: vi.fn(),
  reiniciarCompliance: vi.fn(),
  sincronizarPermisos: vi.fn(),
  aceptarSinFirma: vi.fn(),
}));

vi.mock("src/lib/api/cuentas", () => ({ listarCuentas: vi.fn() }));

let DetalleLegajo;
let reducer;
let api;

beforeAll(async () => {
  DetalleLegajo = (await import("../pages/DetalleLegajo")).default;
  reducer = (await import("../store/complianceSlice")).default;
  api = await import("src/lib/api/compliance");
});

/**
 * El legajo del caso que motivó el cambio: un sujeto que nació en la PSP, sin cuenta CVU
 * y sin referencia externa. `filas` queda vacío a propósito, que es de donde la pantalla
 * derivaba la referencia.
 */
const renderizarSinReferencia = () => {
  api.obtenerCompliance.mockResolvedValue({ id: 7, documentos: [] });
  api.listarPersonas.mockResolvedValue([]);
  api.listarCompliances.mockResolvedValue([{ estado: "en_revision" }]);

  const store = configureStore({ reducer: { compliance: reducer } });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/compliance/12"]}>
        <Routes>
          <Route
            path="/compliance/:sujetoVerificadoId"
            element={<DetalleLegajo />}
          />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

const cargar = (etiqueta, valor) =>
  fireEvent.change(screen.getByLabelText(etiqueta), {
    target: { value: valor },
  });

describe("DetalleLegajo · aceptar sin referencia externa", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("habilita Aceptar con CUIT y razón social, aunque el legajo no tenga referencia externa", async () => {
    renderizarSinReferencia();

    const boton = await screen.findByRole("button", { name: "Aceptar" });
    expect(boton.disabled).toBe(true);

    cargar("CUIT", "20445609103");
    cargar("Razón social", "Rojos");

    await waitFor(() => expect(boton.disabled).toBe(false));
    // El panel de referencia sigue ahí: bloquear, desbloquear y sincronizar la necesitan.
    expect(screen.queryByLabelText("Ref externa")).not.toBeNull();
  });

  it("sigue exigiendo los dos datos de la cuenta", async () => {
    renderizarSinReferencia();

    const boton = await screen.findByRole("button", { name: "Aceptar" });

    cargar("CUIT", "20445609103");
    await waitFor(() => expect(boton.disabled).toBe(true));

    cargar("CUIT", "");
    cargar("Razón social", "Rojos");
    await waitFor(() => expect(boton.disabled).toBe(true));
  });

  it("acepta con el id del sujeto de la URL, no con la referencia externa", async () => {
    api.aceptarCompliance.mockResolvedValue({
      cuentaIdExterno: "ext-1",
      estadoCuenta: "ACTIVA",
    });
    renderizarSinReferencia();

    const boton = await screen.findByRole("button", { name: "Aceptar" });
    cargar("CUIT", "20445609103");
    cargar("Razón social", "Rojos");
    await waitFor(() => expect(boton.disabled).toBe(false));

    fireEvent.click(boton);
    fireEvent.click(
      await screen.findByRole("button", { name: "Sí, continuar" })
    );

    await waitFor(() =>
      expect(api.aceptarCompliance).toHaveBeenCalledWith(
        "12",
        "20445609103",
        "Rojos"
      )
    );
  });
  it("bloquea Aceptar con un titular que BIND va a rechazar, y dice por qué", async () => {
    renderizarSinReferencia();

    const boton = await screen.findByRole("button", { name: "Aceptar" });
    cargar("CUIT", "20445609103");
    cargar("Razón social", "Rojo");

    await waitFor(() => expect(boton.disabled).toBe(true));
    expect(screen.getByText(/al menos 5/)).toBeTruthy();
    expect(api.aceptarCompliance).not.toHaveBeenCalled();

    cargar("Razón social", "Rojos");
    await waitFor(() => expect(boton.disabled).toBe(false));
    expect(screen.queryByText(/al menos 5/)).toBeNull();
  });
});
