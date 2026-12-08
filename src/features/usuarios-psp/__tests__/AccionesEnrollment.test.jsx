import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AccionesEnrollment from "../components/AccionesEnrollment";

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

const vacio = {
  cargando: false,
  estado: null,
  error: null,
  enviando: false,
  mailEnviado: false,
  generando: false,
  link: null,
};

const renderizar = (enrollment = {}, props = {}) => {
  const todas = {
    mail: "ana@ejemplo.com",
    enrollment: { ...vacio, ...enrollment },
    onEnviarMail: vi.fn(),
    onGenerarToken: vi.fn(),
    onOlvidarLink: vi.fn(),
    ...props,
  };
  const resultado = render(<AccionesEnrollment {...todas} />);
  return { ...resultado, props: todas };
};

const boton = (texto) => screen.getByText(texto);
const confirmar = () => fireEvent.click(screen.getByText("Sí, continuar"));

describe("AccionesEnrollment", () => {
  it("muestra que la contraseña está pendiente", () => {
    const { baseElement } = renderizar({ estado: ESTADO });

    expect(baseElement.textContent).toContain("Pendiente");
  });

  it("muestra que la contraseña ya está cargada", () => {
    const { baseElement } = renderizar({
      estado: { ...ESTADO, contrasenaCargada: true },
    });

    expect(baseElement.textContent).toContain("Cargada");
  });

  it("sin estado no ofrece ninguna acción", () => {
    renderizar();

    expect(screen.queryByText("Enviar mail de enrollment")).toBeNull();
    expect(screen.queryByText("Generar token de enrollment")).toBeNull();
  });

  it("con todo en orden los dos botones están habilitados", () => {
    renderizar({ estado: ESTADO });

    expect(boton("Enviar mail de enrollment").disabled).toBe(false);
    expect(boton("Generar token de enrollment").disabled).toBe(false);
  });

  it("deshabilita las dos acciones cuando el backend no las habilita", () => {
    renderizar({
      estado: {
        ...ESTADO,
        contrasenaCargada: true,
        puedeInvitar: false,
        puedeGenerarLink: false,
        motivo: "ya_tiene_contrasena",
      },
    });

    expect(boton("Enviar mail de enrollment").disabled).toBe(true);
    expect(boton("Generar token de enrollment").disabled).toBe(true);
  });

  it("explica en texto por qué no se puede, en vez de dejar un botón muerto", () => {
    const { baseElement } = renderizar({
      estado: { ...ESTADO, motivo: "sin_compliance_aceptado" },
    });

    expect(baseElement.textContent).toContain("compliance aceptado");
  });

  it("dice que el modo mail está apagado y nombra la variable", () => {
    const { baseElement } = renderizar({
      estado: { ...ESTADO, modoMailActivo: false, puedeInvitar: false },
    });

    expect(baseElement.textContent).toContain("PSP_PROMOCION_MODO");
  });

  it("dice que el link está apagado y nombra la variable", () => {
    const { baseElement } = renderizar({
      estado: { ...ESTADO, linkHabilitado: false, puedeGenerarLink: false },
    });

    expect(baseElement.textContent).toContain("PSP_LINK_CONTRASENA_ADMIN");
  });

  it("no manda el mail con un solo click: primero confirma", () => {
    const { props } = renderizar({ estado: ESTADO });

    fireEvent.click(boton("Enviar mail de enrollment"));

    expect(props.onEnviarMail).not.toHaveBeenCalled();
    confirmar();
    expect(props.onEnviarMail).toHaveBeenCalledTimes(1);
  });

  it("si se cancela la confirmación no manda nada", () => {
    const { props } = renderizar({ estado: ESTADO });

    fireEvent.click(boton("Enviar mail de enrollment"));
    fireEvent.click(screen.getByText("Cancelar"));

    expect(props.onEnviarMail).not.toHaveBeenCalled();
  });

  it("no genera el token con un solo click: primero confirma", () => {
    const { props } = renderizar({ estado: ESTADO });

    fireEvent.click(boton("Generar token de enrollment"));

    expect(props.onGenerarToken).not.toHaveBeenCalled();
    confirmar();
    expect(props.onGenerarToken).toHaveBeenCalledTimes(1);
  });

  it("la confirmación del token avisa que quien lo tenga entra como la persona", () => {
    renderizar({ estado: ESTADO });

    fireEvent.click(boton("Generar token de enrollment"));

    expect(screen.getByRole("dialog").textContent).toContain("entra como ella");
  });

  it("muestra el link con la advertencia y el mail de quien queda expuesto", () => {
    const { baseElement } = renderizar({
      estado: ESTADO,
      link: { url: "https://psp/setear?token=tok-abc", vigenciaHoras: 24 },
    });

    expect(baseElement.textContent).toContain(
      "https://psp/setear?token=tok-abc"
    );
    expect(baseElement.textContent).toContain("ana@ejemplo.com");
    expect(baseElement.textContent).toContain("una sola vez");
  });

  it("sin link no muestra nada para copiar", () => {
    renderizar({ estado: ESTADO });

    expect(screen.queryByText("Copiar")).toBeNull();
  });

  it("se puede sacar el link de la pantalla", () => {
    const { props } = renderizar({
      estado: ESTADO,
      link: { url: "https://psp/setear?token=tok-abc", vigenciaHoras: 24 },
    });

    fireEvent.click(boton("Ocultar el link"));

    expect(props.onOlvidarLink).toHaveBeenCalledTimes(1);
  });

  it("cuando el mail salió lo dice, con la dirección", () => {
    const { baseElement } = renderizar({ estado: ESTADO, mailEnviado: true });

    expect(baseElement.textContent).toContain(
      "El mail salió a ana@ejemplo.com"
    );
  });

  it("muestra el error que devolvió el backend", () => {
    const { baseElement } = renderizar({
      estado: ESTADO,
      error: "el mail no salió: mirá el log de mensajería",
    });

    expect(baseElement.textContent).toContain("el mail no salió");
  });

  it("mientras manda, el botón no se puede volver a apretar", () => {
    renderizar({ estado: ESTADO, enviando: true });

    expect(boton("Enviar mail de enrollment").disabled).toBe(true);
  });
});
