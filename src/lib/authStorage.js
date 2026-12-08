const TOKEN_KEY = "backoffice_psp_token";
const INICIO_KEY = "backoffice_psp_sesion_inicio";
const DURACION_KEY = "backoffice_psp_sesion_duracion";

const numero = (valor) => {
  const n = Number(valor);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  /**
   * Cuándo arrancó la sesión y cuánto dura, para que el reloj del lateral
   * sobreviva a un F5: el token es opaco y no se le puede preguntar nada.
   */
  getSesion: () => ({
    iniciadaEn: numero(localStorage.getItem(INICIO_KEY)),
    duracionMs: numero(localStorage.getItem(DURACION_KEY)),
  }),
  setSesion: ({ iniciadaEn, duracionMs }) => {
    localStorage.setItem(INICIO_KEY, String(iniciadaEn));
    localStorage.setItem(DURACION_KEY, String(duracionMs));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(INICIO_KEY);
    localStorage.removeItem(DURACION_KEY);
  },
};
