import * as SecureStore from "expo-secure-store";

const SESSION_KEY = "raggio.session.v1";
let sessaoAtual = null;

function normalizarSessao(sessao) {
  const usuario = sessao?.usuario;

  if (!usuario || typeof usuario !== "object") {
    throw new Error("Os dados do usuário da sessão são inválidos.");
  }

  const codusuario =
    usuario.codusuario ??
    usuario.codUsuario ??
    usuario.id ??
    usuario.idusuario;

  if (codusuario === undefined || codusuario === null) {
    throw new Error("A sessão não contém o código do usuário.");
  }

  return {
    token: sessao.token ?? null,
    usuario: {
      codusuario,
      nome: typeof usuario.nome === "string" ? usuario.nome : "",
      primeiro_acesso: usuario.primeiro_acesso === true,
    },
  };
}

export async function restaurarSessao() {
  const sessaoArmazenada = await SecureStore.getItemAsync(SESSION_KEY);

  if (!sessaoArmazenada) {
    sessaoAtual = null;
    return null;
  }

  sessaoAtual = normalizarSessao(JSON.parse(sessaoArmazenada));
  return sessaoAtual;
}

export async function definirSessao(sessao) {
  const sessaoNormalizada = normalizarSessao(sessao);

  await SecureStore.setItemAsync(
    SESSION_KEY,
    JSON.stringify(sessaoNormalizada),
  );
  sessaoAtual = sessaoNormalizada;
  return sessaoAtual;
}

export function obterSessao() {
  return sessaoAtual;
}

export async function limparSessao() {
  await SecureStore.deleteItemAsync(SESSION_KEY);
  sessaoAtual = null;
}
