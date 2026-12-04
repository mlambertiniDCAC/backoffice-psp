import { describe, it, expect, vi, beforeAll } from "vitest";

vi.mock("src/lib/axiosInstance", () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

let axiosInstance;
let obtenerEstadoEnrollment;
let enviarMailDeEnrollment;
let generarTokenDeEnrollment;

const SUB = "4b22acf9-ebd6-44f9-8160-c45feb6d7e3d";

beforeAll(async () => {
  axiosInstance = (await import("src/lib/axiosInstance")).default;
  ({
    obtenerEstadoEnrollment,
    enviarMailDeEnrollment,
    generarTokenDeEnrollment,
  } = await import("../enrollment"));
});

describe("obtenerEstadoEnrollment", () => {
  it("pega al estado del usuario por su sub", async () => {
    axiosInstance.get.mockResolvedValue({
      data: { data: { tieneMail: true } },
    });

    await expect(obtenerEstadoEnrollment(SUB)).resolves.toEqual({
      tieneMail: true,
    });

    expect(axiosInstance.get.mock.calls.at(-1)[0]).toBe(
      `/v1/admin/enrollment/usuarios/${SUB}`
    );
  });
});

describe("enviarMailDeEnrollment", () => {
  it("postea a la invitación de ese usuario", async () => {
    axiosInstance.post.mockResolvedValue({ data: { enviado: true } });

    await expect(enviarMailDeEnrollment(SUB)).resolves.toEqual({
      enviado: true,
    });

    expect(axiosInstance.post.mock.calls.at(-1)[0]).toBe(
      `/v1/admin/enrollment/usuarios/${SUB}/invitacion`
    );
  });
});

describe("generarTokenDeEnrollment", () => {
  it("postea al link de contraseña de ese usuario", async () => {
    axiosInstance.post.mockResolvedValue({
      data: { data: { url: "https://psp/setear?token=t", vigenciaHoras: 24 } },
    });

    await expect(generarTokenDeEnrollment(SUB)).resolves.toEqual({
      url: "https://psp/setear?token=t",
      vigenciaHoras: 24,
    });

    expect(axiosInstance.post.mock.calls.at(-1)[0]).toBe(
      `/v1/admin/enrollment/usuarios/${SUB}/link-contrasena`
    );
  });

  it("escapa el sub en la ruta", async () => {
    axiosInstance.post.mockResolvedValue({ data: {} });

    await generarTokenDeEnrollment("con/barra");

    expect(axiosInstance.post.mock.calls.at(-1)[0]).toBe(
      "/v1/admin/enrollment/usuarios/con%2Fbarra/link-contrasena"
    );
  });
});
