import { describe, it, expect } from "vitest";
import {
  motivoTitularInvalido,
  titularSirveParaBind,
  TITULAR_MAX,
} from "../titularBind";

describe("motivoTitularInvalido", () => {
  it("rechaza el titular más corto que el mínimo de BIND", () => {
    // El caso real: PA015 con name "Rojo", de 4 caracteres.
    expect(motivoTitularInvalido("Rojo")).toMatch(/al menos 5/);
    expect(motivoTitularInvalido("A")).toMatch(/al menos 5/);
  });

  it("acepta un titular de exactamente 5 y de exactamente 41", () => {
    expect(motivoTitularInvalido("Rojos")).toBeNull();
    expect(motivoTitularInvalido("a".repeat(TITULAR_MAX))).toBeNull();
  });

  it("rechaza uno más largo que el máximo", () => {
    expect(motivoTitularInvalido("a".repeat(TITULAR_MAX + 1))).toMatch(
      /hasta 41/
    );
  });

  it("acepta letras, números, ñ, acentos, punto y espacio", () => {
    expect(motivoTitularInvalido("Juan Rojo")).toBeNull();
    expect(motivoTitularInvalido("Ñandú S.A. 2")).toBeNull();
    expect(motivoTitularInvalido("MARÍA JOSÉ PÉREZ")).toBeNull();
  });

  it("rechaza los caracteres que una razón social suele traer y BIND no admite", () => {
    for (const valor of [
      "Rojo, S.A.",
      "Rojo-Martinez",
      "Rojo & Asociados",
      "Rojo (Argentina)",
      "Rojo <SA>",
    ]) {
      expect(motivoTitularInvalido(valor)).toMatch(/solo admite/);
    }
  });

  it("no marca el campo vacío, que es otro caso", () => {
    expect(motivoTitularInvalido("")).toBeNull();
    expect(motivoTitularInvalido(null)).toBeNull();
    expect(motivoTitularInvalido(undefined)).toBeNull();
  });
});

describe("titularSirveParaBind", () => {
  it("pide que esté lleno y que BIND lo acepte", () => {
    expect(titularSirveParaBind("")).toBe(false);
    expect(titularSirveParaBind("Rojo")).toBe(false);
    expect(titularSirveParaBind("Rojos")).toBe(true);
  });
});
