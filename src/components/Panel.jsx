import styled from "styled-components";
import { color, radii } from "src/assets/themes";

export const Titulo = styled.h1`
  margin: 0 0 6px;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.3px;
  color: ${color.blue[700]};
`;

export const Bajada = styled.p`
  margin: 0 0 20px;
  max-width: 88ch;
  font-size: 13.5px;
  line-height: 1.55;
  color: ${color.neutral[500]};
`;

export const Panel = styled.section`
  margin-bottom: 18px;
  padding: 20px 22px;
  border: 1px solid ${color.neutral[150]};
  border-radius: ${radii.card};
  background: ${color.neutral[0]};
  box-shadow:
    0 1px 2px rgba(21, 51, 70, 0.04),
    0 10px 28px -16px rgba(21, 51, 70, 0.18);

  > h2,
  > h3 {
    margin: 0 0 10px;
    font-size: 16px;
    font-weight: 700;
    color: ${color.blue[700]};
  }

  label {
    display: inline-block;
    margin-bottom: 4px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    color: ${color.neutral[500]};
  }

  input,
  select,
  textarea {
    padding: 9px 11px;
    border: 1px solid ${color.neutral[200]};
    border-radius: ${radii.cardInner};
    background: ${color.neutral[0]};
    color: ${color.inputText};
    font-family: inherit;
    font-size: 13.5px;

    &::placeholder {
      color: ${color.neutral[400]};
    }

    &:hover {
      border-color: ${color.neutral[300]};
    }

    &:focus {
      border-color: ${color.lightBlue[500]};
      outline: none;
      box-shadow: 0 0 0 3px ${color.lightBlue[50]};
    }

    &:disabled {
      background: ${color.neutral[50]};
      color: ${color.neutral[400]};
      cursor: not-allowed;
    }
  }

  a {
    color: ${color.lightBlue[600]};
    font-weight: 700;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

export const Fila = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
`;

export const Tabla = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th,
  td {
    text-align: left;
    padding: 10px 12px;
    vertical-align: top;
  }

  thead th {
    border-bottom: 1px solid ${color.neutral[200]};
    color: ${color.neutral[500]};
    font-weight: 700;
    text-transform: uppercase;
    font-size: 10.5px;
    letter-spacing: 0.7px;
    white-space: nowrap;
  }

  tbody th {
    width: 1%;
    color: ${color.neutral[600]};
    font-weight: 700;
    white-space: nowrap;
  }

  tbody td,
  tbody th {
    border-bottom: 1px solid ${color.neutral[100]};
    color: ${color.neutral[700]};
  }

  tbody tr:last-child td,
  tbody tr:last-child th {
    border-bottom: none;
  }

  tbody tr:hover td,
  tbody tr:hover th {
    background: ${color.blue[50]};
  }
`;

export const Boton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  border-radius: ${radii.cardInner};
  border: 1px solid ${(p) => (p.$primario ? "transparent" : color.neutral[200])};
  background: ${(p) => (p.$primario ? color.lightBlue[500] : color.neutral[0])};
  color: ${(p) => (p.$primario ? color.neutral[0] : color.neutral[700])};
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 150ms ease,
    border-color 150ms ease;
  box-shadow: ${(p) =>
    p.$primario ? "0 6px 16px -8px rgba(23, 149, 208, 0.9)" : "none"};

  &:hover:not(:disabled) {
    background: ${(p) =>
      p.$primario ? color.lightBlue[600] : color.neutral[50]};
    border-color: ${(p) => (p.$primario ? "transparent" : color.neutral[300])};
  }

  &:active:not(:disabled) {
    background: ${(p) =>
      p.$primario ? color.lightBlue[700] : color.neutral[100]};
  }

  &:disabled {
    background: ${color.neutral[100]};
    border-color: ${color.neutral[150]};
    color: ${color.neutral[400]};
    box-shadow: none;
    cursor: not-allowed;
  }
`;

export const Peligro = styled(Boton)`
  background: ${color.red[500]};
  border-color: transparent;
  color: ${color.neutral[0]};
  box-shadow: 0 6px 16px -8px rgba(231, 97, 98, 0.9);

  &:hover:not(:disabled) {
    background: ${color.red[600]};
    border-color: transparent;
  }

  &:active:not(:disabled) {
    background: ${color.red[700]};
  }
`;

const TONOS_CHIP = {
  ok: {
    fondo: color.green[50],
    borde: color.green[100],
    texto: color.green[700],
  },
  alerta: {
    fondo: color.yellow[50],
    borde: color.yellow[100],
    texto: color.yellow[700],
  },
  error: { fondo: color.red[50], borde: color.red[200], texto: color.red[700] },
  neutro: {
    fondo: color.neutral[50],
    borde: color.neutral[200],
    texto: color.neutral[600],
  },
};

const TONO_CHIP_POR_DEFECTO = {
  fondo: color.blue[50],
  borde: color.blue[100],
  texto: color.blue[700],
};

const tonoChip = (p) => TONOS_CHIP[p.$tono] ?? TONO_CHIP_POR_DEFECTO;

export const Chip = styled.span`
  display: inline-block;
  padding: 3px 10px;
  border: 1px solid ${(p) => tonoChip(p).borde};
  border-radius: 999px;
  background: ${(p) => tonoChip(p).fondo};
  color: ${(p) => tonoChip(p).texto};
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
`;

export const Aviso = styled.p`
  margin: 0 0 12px;
  padding: 11px 14px;
  border-radius: ${radii.cardInner};
  border-left: 4px solid
    ${(p) => (p.$tono === "error" ? color.red[400] : color.yellow[300])};
  background: ${(p) => (p.$tono === "error" ? color.red[50] : color.yellow[50])};
  color: ${(p) => (p.$tono === "error" ? color.red[800] : color.yellow[700])};
  font-size: 13px;
  line-height: 1.5;
`;
