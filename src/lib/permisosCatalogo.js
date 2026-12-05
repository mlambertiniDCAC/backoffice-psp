const NOMBRES = {
  "ver-psp": {
    titulo: "Ver la billetera",
    detalle: "Entrar a las pantallas de PSP y ver saldo y movimientos",
  },
  "programar-pago": {
    titulo: "Programar un pago",
    detalle: "Dejar un pago armado, todavía sin autorizar",
  },
  "eliminar-pago-programado": {
    titulo: "Eliminar un pago programado",
    detalle: "Dar de baja un pago que todavía no se autorizó",
  },
  "autorizar-pago": {
    titulo: "Autorizar un pago",
    detalle: "Liberar la plata de un pago programado",
  },
  "firmar-alta-cvu": {
    titulo: "Firmar el alta del CVU",
    detalle: "Aceptar los términos que abren la cuenta",
  },
  "firmar-solicitud-credito": {
    titulo: "Firmar una solicitud de crédito",
    detalle: "Pedir un adelanto en nombre del sujeto",
  },
  "sujeto-cvu": {
    titulo: "El sujeto tiene CVU habilitado",
    falta: "el CVU habilitado",
    detalle:
      "Sin esto ningún permiso de usuario sirve: es la base de todo lo demás",
  },
  "sujeto-creditos": {
    titulo: "El sujeto tiene créditos habilitados",
    falta: "la habilitación de créditos",
    detalle: "Habilita firmar solicitudes de crédito",
  },
};

export const nombreDePermiso = (permiso) => NOMBRES[permiso]?.titulo ?? permiso;

export const detalleDePermiso = (permiso) => NOMBRES[permiso]?.detalle ?? null;

export const loQueFalta = (permiso) => NOMBRES[permiso]?.falta ?? permiso;

export const estaNombrado = (permiso) =>
  Object.prototype.hasOwnProperty.call(NOMBRES, permiso);
