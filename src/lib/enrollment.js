export const MOTIVOS_ENROLLMENT = {
  SIN_MAIL: "sin_mail",
  YA_TIENE_CONTRASENA: "ya_tiene_contrasena",
  SIN_COMPLIANCE_ACEPTADO: "sin_compliance_aceptado",
};

const TEXTOS_MOTIVO = {
  [MOTIVOS_ENROLLMENT.SIN_MAIL]:
    "Esta persona no tiene mail cargado en el realm psp, así que no hay a dónde mandarle el link.",
  [MOTIVOS_ENROLLMENT.YA_TIENE_CONTRASENA]:
    "Ya creó su contraseña. Si la perdió, el camino es el recupero, no una invitación nueva.",
  [MOTIVOS_ENROLLMENT.SIN_COMPLIANCE_ACEPTADO]:
    "Todavía no tiene un compliance aceptado: hasta que el legajo se acepte no hay nada que activar.",
};

export const textoDelMotivo = (motivo) =>
  TEXTOS_MOTIVO[motivo] ??
  (motivo ? "El backend no habilita las acciones de enrollment." : null);

export const textoDeContrasena = (estado) =>
  estado?.contrasenaCargada ? "Cargada" : "Pendiente";

export const textoDeCompliance = (estado) =>
  estado?.complianceAceptado ? "Aceptado" : "Sin aceptar";

export const textoDeModoMail = (estado) =>
  estado?.modoMailActivo
    ? "Activa"
    : "Apagada (PSP_PROMOCION_MODO no incluye mail)";

export const textoDeLinkAdmin = (estado) =>
  estado?.linkHabilitado ? "Habilitado" : "Apagado (PSP_LINK_CONTRASENA_ADMIN)";
