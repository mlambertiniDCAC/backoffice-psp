export const ALCANCE_MANUAL = "manual";

export const permisosDe = (usuarios, usuarioId) =>
  usuarios?.find((usuario) => usuario.usuario_id === usuarioId)?.permisos ?? [];

export const tenencia = (filas, permiso) => {
  const propias = (filas ?? []).filter((fila) => fila.permiso === permiso);
  return {
    otorgado: propias.length > 0,
    alcances: [...new Set(propias.map((fila) => fila.alcance))],
  };
};

export const esAMano = (alcances) =>
  alcances.length > 0 &&
  alcances.every((alcance) => alcance === ALCANCE_MANUAL);

export const requisitosDe = (catalogo, permiso) =>
  catalogo?.permisos_usuario?.find((entrada) => entrada.permiso === permiso)
    ?.requiere_del_sujeto ?? [];

export const faltaDelSujeto = (catalogo, filasDeSujeto, permiso) => {
  const tieneElSujeto = new Set(
    (filasDeSujeto ?? []).map((fila) => fila.permiso)
  );
  return requisitosDe(catalogo, permiso).filter(
    (requisito) => !tieneElSujeto.has(requisito)
  );
};

export const estadoDeCelda = (
  catalogo,
  filasDeSujeto,
  filasDelUsuario,
  permiso
) => {
  const { otorgado, alcances } = tenencia(filasDelUsuario, permiso);
  if (!otorgado) return { estado: "sin-otorgar", alcances, falta: [] };
  const falta = faltaDelSujeto(catalogo, filasDeSujeto, permiso);
  return {
    estado: falta.length > 0 ? "trabado" : "efectivo",
    alcances,
    falta,
  };
};

export const desbloqueaA = (catalogo, permisoDeSujeto) =>
  (catalogo?.permisos_usuario ?? [])
    .filter((entrada) =>
      (entrada.requiere_del_sujeto ?? []).includes(permisoDeSujeto)
    )
    .map((entrada) => entrada.permiso);
