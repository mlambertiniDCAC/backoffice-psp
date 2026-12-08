import { useState } from "react";
import styled from "styled-components";
import { useDispatch, useSelector } from "react-redux";
import { login } from "./authSlice";
import Marca from "components/Marca";
import { color, radii } from "src/assets/themes";

const Centro = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(
      1000px 520px at 50% -10%,
      ${color.lightBlue[800]} 0%,
      transparent 70%
    ),
    linear-gradient(180deg, ${color.blue[800]} 0%, ${color.blue[900]} 100%);
`;

const Caja = styled.form`
  width: 380px;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 30px 28px;
  border-radius: ${radii.card};
  background: ${color.neutral[0]};
  box-shadow: 0 28px 70px -24px rgba(5, 25, 36, 0.7);
`;

const Cabecera = styled.div`
  margin-bottom: 18px;
  padding-bottom: 18px;
  border-bottom: 1px solid ${color.neutral[100]};
`;

const Aclaracion = styled.p`
  margin: 12px 0 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: ${color.neutral[500]};
`;

const Etiqueta = styled.label`
  margin-top: 10px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: ${color.neutral[500]};
`;

const Campo = styled.input`
  padding: 11px 12px;
  border: 1px solid ${color.neutral[200]};
  border-radius: ${radii.cardInner};
  color: ${color.inputText};
  font-family: inherit;
  font-size: 14px;

  &:focus {
    border-color: ${color.lightBlue[500]};
    outline: none;
    box-shadow: 0 0 0 3px ${color.lightBlue[50]};
  }
`;

const Boton = styled.button`
  margin-top: 22px;
  padding: 12px;
  border: none;
  border-radius: ${radii.cardInner};
  background: ${color.lightBlue[500]};
  color: ${color.neutral[0]};
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 150ms ease;

  &:hover:not(:disabled) {
    background: ${color.lightBlue[600]};
  }

  &:disabled {
    background: ${color.neutral[200]};
    color: ${color.neutral[0]};
    cursor: not-allowed;
  }
`;

const Error = styled.p`
  margin: 12px 0 0;
  padding: 10px 12px;
  border-left: 4px solid ${color.red[400]};
  border-radius: ${radii.cardInner};
  background: ${color.red[50]};
  color: ${color.red[800]};
  font-size: 13px;
  line-height: 1.5;
`;

const LoginPage = () => {
  const dispatch = useDispatch();
  const { cargando, error } = useSelector((s) => s.auth);
  const [mail, setMail] = useState("");
  const [password, setPassword] = useState("");

  const enviar = (e) => {
    e.preventDefault();
    dispatch(login({ mail, password }));
  };

  return (
    <Centro>
      <Caja onSubmit={enviar}>
        <Cabecera>
          <Marca bajada="Back-office PSP" />
          <Aclaracion>
            Requiere un usuario con rol admin del realm psp.
          </Aclaracion>
        </Cabecera>
        <Etiqueta htmlFor="mail">Mail</Etiqueta>
        <Campo
          id="mail"
          type="email"
          autoComplete="username"
          value={mail}
          onChange={(e) => setMail(e.target.value)}
        />
        <Etiqueta htmlFor="password">Contraseña</Etiqueta>
        <Campo
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error ? <Error role="alert">{error}</Error> : null}
        <Boton type="submit" disabled={cargando || !mail || !password}>
          {cargando ? "Entrando…" : "Entrar"}
        </Boton>
      </Caja>
    </Centro>
  );
};

export default LoginPage;
