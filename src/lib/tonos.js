const TONOS_POR_ESTADO = {
  aceptado: "ok",
  aceptado_sin_firma: "ok",
  activa: "ok",
  activo: "ok",
  validada: "ok",
  validado: "ok",
  completado: "ok",
  vigente: "ok",
  firmado: "ok",
  cargada: "ok",
  en_revision: "alerta",
  en_proceso: "alerta",
  en_proceso_firma: "alerta",
  pendiente: "alerta",
  pendiente_firma: "alerta",
  borrador: "alerta",
  en_curso: "alerta",
  sin_aceptar: "alerta",
  validacion_en_curso: "alerta",
  rechazado: "error",
  bloqueado: "error",
  revocada: "error",
  revocado: "error",
  suspendida: "error",
  cancelado: "error",
  inactiva: "error",
  vencido: "error",
  sin_validar: "neutro",
  sin_cuenta: "neutro",
  baja: "neutro",
};

const normalizar = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

/**
 * Tono del `Chip` para un estado, tomando tanto el código crudo del backend
 * (`en_revision`, `ACTIVA`) como la etiqueta ya traducida ("Validación en
 * curso"): los dos normalizan a la misma clave. Un estado que no está en la
 * tabla cae en el tono por defecto, así que agregar estados no rompe nada.
 */
export const tonoDeEstado = (valor) => TONOS_POR_ESTADO[normalizar(valor)];
