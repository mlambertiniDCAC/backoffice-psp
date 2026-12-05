const sinAcentos = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/**
 * Filtra filas ya traídas, en memoria. No pagina ni vuelve al backend: es para
 * achicar lo que ya está en pantalla.
 *
 * Busca por todos los términos a la vez (un espacio es un Y, no un O), sin
 * acentos y sin importar mayúsculas, así "ana gim" encuentra a "Ana Giménez".
 * `campos` devuelve los valores de una fila donde hay que buscar.
 */
export const filtrarPorTexto = (filas, texto, campos) => {
  const terminos = sinAcentos(texto).trim().split(/\s+/).filter(Boolean);
  if (terminos.length === 0) return filas;
  return filas.filter((fila) => {
    const heno = sinAcentos(
      (campos(fila) ?? [])
        .filter((v) => v !== null && v !== undefined)
        .join(" ")
    );
    return terminos.every((termino) => heno.includes(termino));
  });
};
