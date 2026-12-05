import { useRef, useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { CheckSVG, CopySVG } from "assets/SVGLibrarie";
import { color, radii } from "src/assets/themes";

const Caja = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
`;

const Valor = styled.span`
  font-family: ${({ $mono }) =>
    $mono ? '"SFMono-Regular", Menlo, Consolas, monospace' : "inherit"};
  font-size: ${({ $mono }) => ($mono ? "12.5px" : "inherit")};
  overflow-wrap: anywhere;
`;

const Boton = styled.button`
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: ${radii.cardInner};
  background: transparent;
  color: ${({ $copiado }) =>
    $copiado ? color.green[600] : color.neutral[400]};
  cursor: pointer;
  transition:
    background 150ms ease,
    color 150ms ease;

  &:hover {
    background: ${color.neutral[50]};
    color: ${({ $copiado }) =>
      $copiado ? color.green[600] : color.lightBlue[600]};
  }
`;

/**
 * Un valor largo con su botón de copiar. En esta herramienta se vive copiando
 * subs, CVUs e ids de cuenta a mano desde la tabla, que es justo donde más
 * fácil es errarle a un carácter.
 */
const Copiable = ({ valor, mono = false, children }) => {
  const [estado, setEstado] = useState(null);
  const valorRef = useRef(null);

  if (!valor) return <>{children ?? "—"}</>;

  /**
   * El portapapeles se puede negar (contexto no seguro, permiso denegado,
   * iframe sin `clipboard-write`). Si pasa, en vez de no hacer nada le
   * seleccionamos el texto para que lo copie con el teclado, y se lo decimos.
   */
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(valor);
      setEstado("copiado");
    } catch {
      seleccionar();
      setEstado("manual");
    }
    setTimeout(() => setEstado(null), 2500);
  };

  const seleccionar = () => {
    const nodo = valorRef.current;
    const seleccion = window.getSelection?.();
    if (!nodo || !seleccion) return;
    seleccion.removeAllRanges();
    const rango = document.createRange();
    rango.selectNodeContents(nodo);
    seleccion.addRange(rango);
  };

  const copiado = estado === "copiado";
  const titulo = {
    copiado: "Copiado",
    manual: "No se pudo copiar solo: está seleccionado, copialo con ⌘C",
  }[estado];

  return (
    <Caja>
      <Valor $mono={mono} ref={valorRef}>
        {children ?? valor}
      </Valor>
      <Boton
        type="button"
        onClick={copiar}
        $copiado={copiado}
        title={titulo ?? `Copiar ${valor}`}
        aria-label={titulo ?? `Copiar ${valor}`}
      >
        {copiado ? (
          <CheckSVG width="14" height="14" fill="currentColor" />
        ) : (
          <CopySVG width="14" height="14" fill="currentColor" />
        )}
      </Boton>
    </Caja>
  );
};

Copiable.propTypes = {
  valor: PropTypes.string,
  mono: PropTypes.bool,
  children: PropTypes.node,
};

export default Copiable;
