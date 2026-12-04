import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";

vi.mock("src/lib/api/usuarios", () => ({
  CANTIDAD_POR_DEFECTO: 20,
  listarUsuarios: vi.fn(),
  obtenerUsuario: vi.fn(),
  consultarIdentidadEnProveedor: vi.fn(),
  revocarIdentidad: vi.fn(),
}));

vi.mock("src/lib/api/enrollment", () => ({
  obtenerEstadoEnrollment: vi.fn(),
  enviarMailDeEnrollment: vi.fn(),
  generarTokenDeEnrollment: vi.fn(),
}));

let reducer;
let cargarEnrollment;
let cargarUsuario;
let enviarMailDeEnrollment;
let generarTokenDeEnrollment;
let olvidarLinkDeEnrollment;
let api;
let apiUsuarios;

const SUB = "4b22acf9-ebd6-44f9-8160-c45feb6d7e3d";

const ESTADO = {
  tieneMail: true,
  contrasenaCargada: false,
  complianceAceptado: true,
  modoMailActivo: true,
  linkHabilitado: true,
  puedeInvitar: true,
  puedeGenerarLink: true,
  vigenciaHoras: 24,
};

const LINK = { url: "https://psp/setear?token=tok-abc", vigenciaHoras: 24 };

const tienda = () => configureStore({ reducer: { usuariosPsp: reducer } });
const enrollmentDe = (store) => store.getState().usuariosPsp.enrollment;

beforeAll(async () => {
  const slice = await import("../store/usuariosPspSlice");
  reducer = slice.default;
  cargarEnrollment = slice.cargarEnrollment;
  cargarUsuario = slice.cargarUsuario;
  enviarMailDeEnrollment = slice.enviarMailDeEnrollment;
  generarTokenDeEnrollment = slice.generarTokenDeEnrollment;
  olvidarLinkDeEnrollment = slice.olvidarLinkDeEnrollment;
  api = await import("src/lib/api/enrollment");
  apiUsuarios = await import("src/lib/api/usuarios");
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("cargarEnrollment", () => {
  it("guarda el estado que devolvió el backend", async () => {
    api.obtenerEstadoEnrollment.mockResolvedValue(ESTADO);
    const store = tienda();

    await store.dispatch(cargarEnrollment(SUB));

    expect(enrollmentDe(store).estado).toEqual(ESTADO);
    expect(enrollmentDe(store).cargando).toBe(false);
  });

  it("si falla deja el estado en null: no se ofrece una acción sin saber si aplica", async () => {
    api.obtenerEstadoEnrollment.mockRejectedValue({
      response: { status: 404, data: { message: "no existe" } },
    });
    const store = tienda();

    await store.dispatch(cargarEnrollment(SUB));

    expect(enrollmentDe(store).estado).toBeNull();
    expect(enrollmentDe(store).error).toBeTruthy();
  });
});

describe("enviarMailDeEnrollment", () => {
  it("marca que el mail salió", async () => {
    api.enviarMailDeEnrollment.mockResolvedValue({ enviado: true });
    const store = tienda();

    await store.dispatch(enviarMailDeEnrollment(SUB));

    expect(enrollmentDe(store).mailEnviado).toBe(true);
    expect(enrollmentDe(store).enviando).toBe(false);
  });

  it("si el backend dice que no salió, no lo cuenta como enviado", async () => {
    api.enviarMailDeEnrollment.mockRejectedValue({
      response: { status: 503, data: { message: "el mail no salió" } },
    });
    const store = tienda();

    await store.dispatch(enviarMailDeEnrollment(SUB));

    expect(enrollmentDe(store).mailEnviado).toBe(false);
    expect(enrollmentDe(store).error).toBeTruthy();
  });
});

describe("generarTokenDeEnrollment", () => {
  it("guarda el link que vino", async () => {
    api.generarTokenDeEnrollment.mockResolvedValue(LINK);
    const store = tienda();

    await store.dispatch(generarTokenDeEnrollment(SUB));

    expect(enrollmentDe(store).link).toEqual(LINK);
  });

  it("olvidarLinkDeEnrollment lo saca de memoria", async () => {
    api.generarTokenDeEnrollment.mockResolvedValue(LINK);
    const store = tienda();
    await store.dispatch(generarTokenDeEnrollment(SUB));

    store.dispatch(olvidarLinkDeEnrollment());

    expect(enrollmentDe(store).link).toBeNull();
  });

  it("un intento fallido no deja a la vista el link anterior", async () => {
    api.generarTokenDeEnrollment.mockResolvedValueOnce(LINK);
    const store = tienda();
    await store.dispatch(generarTokenDeEnrollment(SUB));

    api.generarTokenDeEnrollment.mockRejectedValueOnce({
      response: { status: 409, data: { message: "ya tiene contraseña" } },
    });
    await store.dispatch(generarTokenDeEnrollment(SUB));

    expect(enrollmentDe(store).link).toBeNull();
  });
});

describe("al cambiar de usuario", () => {
  it("el link de la persona anterior no queda en pantalla", async () => {
    api.generarTokenDeEnrollment.mockResolvedValue(LINK);
    apiUsuarios.obtenerUsuario.mockResolvedValue({
      sub: "otro-sub",
      mail: "otra@ejemplo.com",
      roles: [],
    });
    const store = tienda();
    await store.dispatch(generarTokenDeEnrollment(SUB));

    await store.dispatch(cargarUsuario("otro-sub"));

    expect(enrollmentDe(store).link).toBeNull();
    expect(enrollmentDe(store).estado).toBeNull();
    expect(enrollmentDe(store).mailEnviado).toBe(false);
  });
});
