import axiosInstance from "../axiosInstance";
import { unwrap } from "../apiResponse";

const base = "/v1/admin/permisos";

export const USUARIOS_MAXIMOS = 50;

export const obtenerCatalogo = async () => {
  const respuesta = await axiosInstance.get(`${base}/catalogo`);
  return unwrap(respuesta);
};

export const obtenerPermisos = async (sujetoId, usuarios = []) => {
  const params = {};
  if (usuarios.length > 0) params.usuarios = usuarios.join(",");
  const respuesta = await axiosInstance.get(
    `${base}/sujetos/${encodeURIComponent(sujetoId)}`,
    { params }
  );
  return unwrap(respuesta);
};

export const cambiarPermisoDeUsuario = async (
  sujetoId,
  usuarioId,
  permiso,
  otorgado
) => {
  const respuesta = await axiosInstance.put(
    `${base}/sujetos/${encodeURIComponent(sujetoId)}/usuarios/${encodeURIComponent(usuarioId)}/permisos/${encodeURIComponent(permiso)}`,
    { otorgado }
  );
  return unwrap(respuesta);
};

export const cambiarPermisoDeSujeto = async (sujetoId, permiso, otorgado) => {
  const respuesta = await axiosInstance.put(
    `${base}/sujetos/${encodeURIComponent(sujetoId)}/permisos/${encodeURIComponent(permiso)}`,
    { otorgado }
  );
  return unwrap(respuesta);
};
