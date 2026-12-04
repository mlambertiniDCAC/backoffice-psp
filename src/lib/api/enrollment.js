import axiosInstance from "../axiosInstance";
import { unwrap } from "../apiResponse";

const base = "/v1/admin/enrollment";

const deUsuario = (usuarioSub) =>
  `${base}/usuarios/${encodeURIComponent(usuarioSub)}`;

export const obtenerEstadoEnrollment = async (usuarioSub) => {
  const respuesta = await axiosInstance.get(deUsuario(usuarioSub));
  return unwrap(respuesta);
};

export const enviarMailDeEnrollment = async (usuarioSub) => {
  const respuesta = await axiosInstance.post(
    `${deUsuario(usuarioSub)}/invitacion`
  );
  return unwrap(respuesta);
};

export const generarTokenDeEnrollment = async (usuarioSub) => {
  const respuesta = await axiosInstance.post(
    `${deUsuario(usuarioSub)}/link-contrasena`
  );
  return unwrap(respuesta);
};
