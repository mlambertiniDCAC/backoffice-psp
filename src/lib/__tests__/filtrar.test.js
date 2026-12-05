import { describe, it, expect } from "vitest";
import { filtrarPorTexto } from "../filtrar";

const FILAS = [
  { mail: "ana.gimenez@ejemplo.test", nombre: "Ana", apellido: "Giménez" },
  { mail: "bruno.salas@ejemplo.test", nombre: "Bruno", apellido: "Salas" },
  { mail: "carla.ponce@ejemplo.test", nombre: "Carla", apellido: null },
];

const campos = (f) => [f.mail, f.nombre, f.apellido];

describe("filtrarPorTexto", () => {
  it("sin texto devuelve las filas tal cual", () => {
    expect(filtrarPorTexto(FILAS, "", campos)).toBe(FILAS);
    expect(filtrarPorTexto(FILAS, "   ", campos)).toBe(FILAS);
  });

  it("busca por pedazo de cualquiera de los campos", () => {
    expect(filtrarPorTexto(FILAS, "bruno", campos)).toHaveLength(1);
    expect(filtrarPorTexto(FILAS, "ejemplo.test", campos)).toHaveLength(3);
  });

  it("ignora acentos y mayúsculas", () => {
    expect(filtrarPorTexto(FILAS, "GIMENEZ", campos)[0].nombre).toBe("Ana");
    expect(filtrarPorTexto(FILAS, "giménez", campos)[0].nombre).toBe("Ana");
  });

  it("varios términos son un Y, no un O", () => {
    expect(filtrarPorTexto(FILAS, "ana gim", campos)).toHaveLength(1);
    expect(filtrarPorTexto(FILAS, "ana salas", campos)).toHaveLength(0);
  });

  it("no se cae con campos nulos", () => {
    expect(filtrarPorTexto(FILAS, "carla", campos)).toHaveLength(1);
  });
});
