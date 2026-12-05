import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import styled from "styled-components";
import { selectSesion } from "src/features/auth/authSlice";
import { estadoDeSesion, restanteDeSesion, textoDeReloj } from "src/lib/sesion";
import { color, radii } from "src/assets/themes";

const COLORES = {
  viva: color.blue[200],
  "por-vencer": color.yellow[300],
  vencida: color.red[400],
};

const Bloque = styled.div`
  margin: 0 8px 12px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: ${radii.cardInner};
  background: rgba(255, 255, 255, 0.04);
`;

const Linea = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
`;

const Rotulo = styled.span`
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: ${color.blue[300]};
`;

const Numero = styled.span`
  font-variant-numeric: tabular-nums;
  font-size: 15px;
  font-weight: 700;
  color: ${({ $estado }) => COLORES[$estado] ?? color.blue[100]};
`;

const Barra = styled.div`
  height: 3px;
  margin-top: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  overflow: hidden;
`;

const Relleno = styled.div`
  height: 100%;
  width: ${({ $porcentaje }) => $porcentaje}%;
  border-radius: 999px;
  background: ${({ $estado }) => COLORES[$estado] ?? color.blue[200]};
  transition: width 1s linear;
`;

const Nota = styled.p`
  margin: 8px 0 0;
  font-size: 10.5px;
  line-height: 1.4;
  color: ${({ $estado }) =>
    $estado === "viva" ? color.blue[300] : color.yellow[200]};
`;

const NOTAS = {
  viva: "Vence sola y no se renueva. Guardá antes de que llegue a cero.",
  "por-vencer": "Está por vencer. Terminá lo que estés haciendo.",
  vencida: "Venció. La próxima llamada te devuelve al login.",
};

/**
 * Cuenta regresiva de la sesión admin. No es cosmética: la sesión se cae sola a
 * los ~5 minutos, el refresh no funciona (ver README) y hasta ahora eso se
 * descubría de golpe, en medio de una revisión y con el login limitado a 10 por
 * minuto para todo el ambiente.
 */
const RelojDeSesion = () => {
  const { iniciadaEn, duracionMs } = useSelector(selectSesion);
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    if (!iniciadaEn) return undefined;
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, [iniciadaEn]);

  if (!iniciadaEn) return null;

  const duracion = duracionMs ?? undefined;
  const restante = restanteDeSesion(iniciadaEn, duracion, ahora);
  const estado = estadoDeSesion(restante);
  const porcentaje = duracion ? Math.round((restante / duracion) * 100) : 0;

  return (
    <Bloque>
      <Linea>
        <Rotulo>Sesión</Rotulo>
        <Numero $estado={estado} role="timer" aria-live="off">
          {textoDeReloj(restante)}
        </Numero>
      </Linea>
      <Barra>
        <Relleno $porcentaje={porcentaje} $estado={estado} />
      </Barra>
      <Nota $estado={estado}>{NOTAS[estado]}</Nota>
    </Bloque>
  );
};

export default RelojDeSesion;
