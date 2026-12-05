import { describe, it, expect } from "vitest";
import { tonoDeEstado } from "../tonos";

describe("tonoDeEstado", () => {
  it("toma el código crudo del backend", () => {
    expect(tonoDeEstado("aceptado")).toBe("ok");
    expect(tonoDeEstado("en_revision")).toBe("alerta");
    expect(tonoDeEstado("rechazado")).toBe("error");
  });

  it("no le importan las mayúsculas", () => {
    expect(tonoDeEstado("ACTIVA")).toBe("ok");
    expect(tonoDeEstado("EN_PROCESO")).toBe("alerta");
  });

  it("toma también la etiqueta ya traducida, con acentos y espacios", () => {
    expect(tonoDeEstado("Validación en curso")).toBe("alerta");
    expect(tonoDeEstado("Revocada")).toBe("error");
    expect(tonoDeEstado("Sin validar")).toBe("neutro");
  });

  it("deja en el tono por defecto lo que no conoce", () => {
    expect(tonoDeEstado("un_estado_nuevo")).toBeUndefined();
    expect(tonoDeEstado(null)).toBeUndefined();
    expect(tonoDeEstado(undefined)).toBeUndefined();
  });
});
