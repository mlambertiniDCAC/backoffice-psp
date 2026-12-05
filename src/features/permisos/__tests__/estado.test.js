import { describe, it, expect } from "vitest";
import {
  desbloqueaA,
  esAMano,
  estadoDeCelda,
  faltaDelSujeto,
  permisosDe,
  requisitosDe,
  tenencia,
} from "../estado";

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

describe("tenencia", () => {
  it("junta los alcances que trajeron el mismo permiso, sin repetir", () => {
    expect(
      tenencia(
        [
          fila("ver-psp", "vista"),
          fila("ver-psp", "pagos"),
          fila("ver-psp", "vista"),
        ],
        "ver-psp"
      )
    ).toEqual({ otorgado: true, alcances: ["vista", "pagos"] });
  });

  it("sin filas no está otorgado", () => {
    expect(tenencia([], "ver-psp")).toEqual({ otorgado: false, alcances: [] });
  });

  it("tolera que no haya filas todavía", () => {
    expect(tenencia(undefined, "ver-psp").otorgado).toBe(false);
  });
});

describe("esAMano", () => {
  it("es a mano cuando todos los alcances son manual", () => {
    expect(esAMano(["manual"])).toBe(true);
  });

  it("no es a mano si algún alcance vino de un paquete", () => {
    expect(esAMano(["manual", "pagos"])).toBe(false);
  });

  it("sin alcances no es a mano", () => {
    expect(esAMano([])).toBe(false);
  });
});

describe("faltaDelSujeto", () => {
  it("nombra lo que el sujeto no tiene", () => {
    expect(
      faltaDelSujeto(
        CATALOGO,
        [fila("sujeto-cvu", "sujeto-cvu")],
        "firmar-solicitud-credito"
      )
    ).toEqual(["sujeto-creditos"]);
  });

  it("con todo habilitado no falta nada", () => {
    expect(
      faltaDelSujeto(
        CATALOGO,
        [fila("sujeto-cvu", "sujeto-cvu")],
        "autorizar-pago"
      )
    ).toEqual([]);
  });

  it("un permiso que el catálogo no nombra no exige nada", () => {
    expect(faltaDelSujeto(CATALOGO, [], "permiso-nuevo")).toEqual([]);
    expect(requisitosDe(CATALOGO, "permiso-nuevo")).toEqual([]);
  });
});

describe("estadoDeCelda", () => {
  const sujetoConCvu = [fila("sujeto-cvu", "sujeto-cvu")];

  it("otorgado y habilitado es efectivo", () => {
    expect(
      estadoDeCelda(
        CATALOGO,
        sujetoConCvu,
        [fila("autorizar-pago", "manual")],
        "autorizar-pago"
      )
    ).toMatchObject({ estado: "efectivo", falta: [] });
  });

  it("otorgado sin el permiso del sujeto queda trabado y dice qué falta", () => {
    expect(
      estadoDeCelda(
        CATALOGO,
        [],
        [fila("autorizar-pago", "manual")],
        "autorizar-pago"
      )
    ).toMatchObject({ estado: "trabado", falta: ["sujeto-cvu"] });
  });

  it("sin otorgar no reporta falta, aunque el sujeto tampoco lo tenga", () => {
    expect(estadoDeCelda(CATALOGO, [], [], "autorizar-pago")).toEqual({
      estado: "sin-otorgar",
      alcances: [],
      falta: [],
    });
  });
});

describe("desbloqueaA", () => {
  it("dice qué permisos de usuario habilita uno del sujeto", () => {
    expect(desbloqueaA(CATALOGO, "sujeto-creditos")).toEqual([
      "firmar-solicitud-credito",
    ]);
  });

  it("sujeto-cvu habilita a todos", () => {
    expect(desbloqueaA(CATALOGO, "sujeto-cvu")).toHaveLength(3);
  });
});

describe("permisosDe", () => {
  it("saca las filas del usuario pedido", () => {
    const usuarios = [
      { usuario_id: "u1", permisos: [fila("ver-psp", "vista")] },
      { usuario_id: "u2", permisos: [] },
    ];
    expect(permisosDe(usuarios, "u1")).toHaveLength(1);
    expect(permisosDe(usuarios, "u3")).toEqual([]);
    expect(permisosDe(undefined, "u1")).toEqual([]);
  });
});
