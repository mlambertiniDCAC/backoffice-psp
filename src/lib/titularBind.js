/**
 * El titular que viaja al alta de CVU lo valida BIND, no nosotros, y cuando no le gusta
 * responde `PA015 — El campo titular no cumple con el formato requerido`. Ese código no
 * llega a la pantalla: `ms-psp` envuelve el rechazo en un 502 "No se pudo obtener CVU" y
 * el gateway reemplaza el cuerpo de los 5xx, así que el admin veía fallar el alta sin
 * saber por qué. Por eso se valida acá antes de mandarlo.
 *
 * La regla es textual del apidoc de BIND, campo `body.name` de CrearCVU:
 *
 *   ^[a-zA-Z0-9ñÑáéíóúÁÉÍÓÚ.\s]{5,41}$
 *
 * "Los caracteres permitidos son: letras (mayúsculas y minúsculas), números, la letra ñ,
 * las vocales acentuadas, el . (punto) y el espacio en blanco. La longitud debe ser entre
 * 5 y 41 caracteres."
 *
 * Ojo con lo que NO admite y suele aparecer en una razón social: la coma, el guion, el
 * ampersand y los paréntesis.
 */
export const TITULAR_MIN = 5;
export const TITULAR_MAX = 41;
export const TITULAR_BIND = /^[a-zA-Z0-9ñÑáéíóúÁÉÍÓÚ.\s]{5,41}$/;

/**
 * Devuelve por qué BIND lo rechazaría, o `null` si lo acepta.
 * Un titular vacío devuelve `null`: ese caso ya lo cubre "faltan datos", y marcar un campo
 * que todavía no se llenó solo hace ruido.
 *
 * Se valida el valor tal cual se envía, sin recortarlo, porque es exactamente lo que BIND
 * va a evaluar: el espacio cuenta como carácter.
 */
export const motivoTitularInvalido = (titular) => {
  const valor = titular ?? "";
  if (valor === "") return null;
  if (valor.length < TITULAR_MIN) {
    return `El titular tiene ${valor.length} caracteres y BIND pide al menos ${TITULAR_MIN}.`;
  }
  if (valor.length > TITULAR_MAX) {
    return `El titular tiene ${valor.length} caracteres y BIND acepta hasta ${TITULAR_MAX}.`;
  }
  if (!TITULAR_BIND.test(valor)) {
    return "El titular solo admite letras, números, ñ, vocales acentuadas, punto y espacio. No admite comas, guiones, & ni paréntesis.";
  }
  return null;
};

/** Para deshabilitar un botón que manda el titular al banco. */
export const titularSirveParaBind = (titular) =>
  Boolean(titular) && motivoTitularInvalido(titular) === null;
