import { Redirect } from "expo-router";
import { obterSessao } from "./utils/session";

export default function Index() {
  const usuario = obterSessao()?.usuario;
  const codusuario = usuario?.codusuario;

  if (codusuario === undefined || codusuario === null) {
    return <Redirect href="/login" />;
  }

  if (usuario.primeiro_acesso === true) {
    return (
      <Redirect
        href={{
          pathname: "/primeiroLogin/bemvindo",
          params: { codusuario: String(codusuario) },
        }}
      />
    );
  }

  return (
    <Redirect
      href={{
        pathname: "/home/homeScreen",
        params: { codusuario: String(codusuario) },
      }}
    />
  );
}
