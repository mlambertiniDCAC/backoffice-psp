import { describe, it, expect } from "vitest";
import {
  DURACION_SESION_MS,
  duracionDeSesion,
  estadoDeSesion,
  restanteDeSesion,
  textoDeReloj,
} from "../sesion";

describe("duracionDeSesion", () => {
  it("usa expires_in si el login lo manda", () => {
    expect(duracionDeSesion({ expires_in: 120 })).toBe(120000);
    expect(duracionDeSesion({ expiresIn: 90 })).toBe(90000);
  });

  it("cae en la constante del README cuando no viene", () => {
    expect(duracionDeSesion({})).toBe(DURACION_SESION_MS);
    expect(duracionDeSesion(null)).toBe(DURACION_SESION_MS);
    expect(duracionDeSesion({ expires_in: 0 })).toBe(DURACION_SESION_MS);
  });
});

describe("restanteDeSesion", () => {
  it("sin inicio no sabe nada", () => {
    expect(restanteDeSesion(null)).toBeNull();
  });

  it("descuenta lo que pasó", () => {
    expect(restanteDeSesion(1000, 60000, 31000)).toBe(30000);
  });

  it("no baja de cero", () => {
    expect(restanteDeSesion(1000, 60000, 999999)).toBe(0);
  });
});

describe("estadoDeSesion", () => {
  it("avisa en el último minuto y después da por vencida", () => {
    expect(estadoDeSesion(200000)).toBe("viva");
    expect(estadoDeSesion(45000)).toBe("por-vencer");
    expect(estadoDeSesion(0)).toBe("vencida");
    expect(estadoDeSesion(null)).toBeNull();
  });
});

describe("textoDeReloj", () => {
  it("formatea mm:ss", () => {
    expect(textoDeReloj(272000)).toBe("4:32");
    expect(textoDeReloj(5000)).toBe("0:05");
    expect(textoDeReloj(0)).toBe("0:00");
    expect(textoDeReloj(null)).toBe("—");
  });

  it("redondea para arriba, así no muestra 0:00 con tiempo vivo", () => {
    expect(textoDeReloj(1)).toBe("0:01");
  });
});
