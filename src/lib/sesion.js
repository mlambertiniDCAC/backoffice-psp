/**
 * La sesión admin vence a los ~5 minutos y hoy no se puede renovar: Keycloak no
 * devuelve `refresh_token` para el grant de este client, así que el refresh del
 * interceptor falla y el gateway destruye la sesión. Ver el README.
 *
 * Es una constante y no un dato del backend porque el login solo devuelve el
 * token opaco. Si algún día devuelve `expires_in`, `duracionDeSesion()` lo usa
 * y esta constante queda de respaldo.
 */
export const DURACION_SESION_MS = 5 * 60 * 1000;

const AVISA_DESDE_MS = 60 * 1000;

export const duracionDeSesion = (sesion) => {
  const segundos = Number(sesion?.expires_in ?? sesion?.expiresIn);
  if (Number.isFinite(segundos) && segundos > 0) return segundos * 1000;
  return DURACION_SESION_MS;
};

export const restanteDeSesion = (
  iniciadaEn,
  duracionMs = DURACION_SESION_MS,
  ahora = Date.now()
) => {
  if (!iniciadaEn) return null;
  return Math.max(0, iniciadaEn + duracionMs - ahora);
};

export const estadoDeSesion = (restanteMs) => {
  if (restanteMs === null) return null;
  if (restanteMs <= 0) return "vencida";
  if (restanteMs <= AVISA_DESDE_MS) return "por-vencer";
  return "viva";
};

/** `mm:ss`, redondeando hacia arriba para que no muestre 0:00 con tiempo vivo. */
export const textoDeReloj = (restanteMs) => {
  if (restanteMs === null) return "—";
  const totalSegundos = Math.ceil(restanteMs / 1000);
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;
  return `${minutos}:${String(segundos).padStart(2, "0")}`;
};
