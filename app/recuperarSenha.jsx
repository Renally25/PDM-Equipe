import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";

import styles from "../styles/styles";

const apiUrl =
  process.env.EXPO_PUBLIC_AUTH_API ||
  process.env.NEXT_PUBLIC_AUTH_API;

export default function RecuperarSenha() {
  const params = useLocalSearchParams();
  const emailInicial = Array.isArray(params.email)
    ? params.email[0]
    : params.email;
  const [email, setEmail] = useState(emailInicial || "");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [solicitacaoEnviada, setSolicitacaoEnviada] = useState(false);

  async function solicitarRecuperacao() {
    setMensagem("");
    setErro(false);

    if (!apiUrl) {
      setMensagem(
        "Configure EXPO_PUBLIC_AUTH_API para recuperar sua senha."
      );
      setErro(true);
      return;
    }

    const emailNormalizado = email.trim();

    if (!emailNormalizado) {
      setMensagem("Informe seu e-mail para continuar.");
      setErro(true);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
      setMensagem("Informe um e-mail válido.");
      setErro(true);
      return;
    }

    setEnviando(true);

    try {
      const resposta = await fetch(`${apiUrl}/api/Usuario`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          acao: "solicitarRedefinicao",
          email: emailNormalizado,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.error ||
            dados.message ||
            dados.mensagem ||
            "Não foi possível solicitar a recuperação da senha."
        );
      }

      setMensagem(
        dados.message ||
          "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha."
      );
      setSolicitacaoEnviada(true);
    } catch (requestError) {
      console.error("Erro ao solicitar recuperação de senha:", requestError);
      setMensagem(
        requestError?.message ||
          "Não foi possível solicitar a recuperação da senha."
      );
      setErro(true);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Image
        source={require("../assets/images/Logo Raggio.png")}
        style={{
          height: 200,
          width: 200,
          borderRadius: 100,
        }}
      />

      <Text style={styles.titulo}>Recuperar senha</Text>

      <Text style={styles.subtitle}>
        Informe seu e-mail para receber o link de redefinição da senha.
      </Text>

      <Text style={styles.texto}>E-mail</Text>

      <TextInput
        placeholder="aluno@gmail.com"
        style={styles.inputarea}
        value={email}
        onChangeText={(valor) => {
          setEmail(valor);
          setMensagem("");
          setErro(false);
          setSolicitacaoEnviada(false);
        }}
        autoComplete="email"
        keyboardType="email-address"
        editable={!enviando}
        accessibilityLabel="E-mail para recuperação de senha"
      />

      {!!mensagem && (
        <Text
          style={[
            styles.recuperacaoMensagem,
            erro && styles.recuperacaoErro,
          ]}
          accessibilityRole="alert"
        >
          {mensagem}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.button,
          enviando && styles.recuperacaoButtonDisabled,
          solicitacaoEnviada && styles.recuperacaoButtonDisabled,
        ]}
        onPress={solicitarRecuperacao}
        disabled={enviando || solicitacaoEnviada}
        accessibilityRole="button"
      >
        <Text style={styles.textbutton}>
          {enviando
            ? "Enviando..."
            : solicitacaoEnviada
              ? "Solicitação enviada"
              : "Enviar link"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.back()}
        accessibilityRole="button"
      >
        <Text style={styles.textoOblivio}>Voltar para entrar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}