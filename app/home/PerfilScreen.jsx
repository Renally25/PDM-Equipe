import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, styles } from "../styles/perfilStyles";
import { limparSessao, obterSessao } from "../utils/session";

const apiUrl =
  process.env.EXPO_PUBLIC_AUTH_API ||
  process.env.NEXT_PUBLIC_AUTH_API;

const screenTitle = "Meu perfil";

export default function PerfilScreen() {
  const { codusuario } = useLocalSearchParams();

  const sessao = obterSessao();

  const codigoUsuario = Array.isArray(codusuario)
    ? codusuario[0]
    : codusuario || sessao?.usuario?.codusuario;

  const [dadosFisicos, setDadosFisicos] = useState(null);
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [carregandoDadosFisicos, setCarregandoDadosFisicos] =
    useState(true);
  const [openSections, setOpenSections] = useState({});
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarNovaSenha, setConfirmarNovaSenha] =
    useState("");
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [mensagemSenha, setMensagemSenha] = useState("");
  const [erroSenha, setErroSenha] = useState(false);
  const [saindoDaConta, setSaindoDaConta] = useState(false);

  useEffect(() => {
    async function buscarDadosFisicos() {
      if (!codigoUsuario) {
        setDadosFisicos(null);
        setCarregandoDadosFisicos(false);
        return;
      }

      setCarregandoDadosFisicos(true);

      try {
        const url = `${apiUrl}/api/Anamnese?codusuario=${codigoUsuario}&etapa=fisicos`;

        const resposta = await fetch(url);

        if (resposta.status === 404) {
          setDadosFisicos(null);
          return;
        }

        const dados = await resposta.json();

        if (!resposta.ok) {
          throw new Error(
            dados.error || "Erro ao buscar dados físicos."
          );
        }

        setDadosFisicos(dados);
      } catch (error) {
        console.error("ERRO NO FETCH:", error);
        setDadosFisicos(null);
      } finally {
        setCarregandoDadosFisicos(false);
      }
    }

    buscarDadosFisicos();
  }, [codigoUsuario]);

  useEffect(() => {
    async function buscarFotoPerfil() {
      if (!apiUrl || !codigoUsuario) {
        setFotoPerfil(null);
        return;
      }

      try {
        const resposta = await fetch(
          `${apiUrl}/api/Usuario/${encodeURIComponent(codigoUsuario)}`
        );
        const dados = await resposta.json();

        if (!resposta.ok) {
          throw new Error(
            dados.error || "Erro ao buscar foto de perfil."
          );
        }

        setFotoPerfil(dados.fotoperfil || null);
      } catch (error) {
        console.error("ERRO AO BUSCAR FOTO DE PERFIL:", error);
        setFotoPerfil(null);
      }
    }

    buscarFotoPerfil();
  }, [codigoUsuario]);

  const ficha = [
    {
      label: "Peso",
      value: carregandoDadosFisicos
        ? "Carregando..."
        : dadosFisicos
        ? `${dadosFisicos.peso}kg`
        : "Não informado",
    },
    {
      label: "Altura",
      value: carregandoDadosFisicos
        ? "Carregando..."
        : dadosFisicos
        ? `${dadosFisicos.altura}cm`
        : "Não informado",
    },
    {
      label: "Nível atual",
      value: carregandoDadosFisicos
        ? "Carregando..."
        : dadosFisicos
        ? dadosFisicos.atividade
        : "Não informado",
    },
    {
      label: "Treino",
      value: carregandoDadosFisicos
        ? "Carregando..."
        : dadosFisicos
        ? `${dadosFisicos.frequencia || "Frequência não informada"}${
            dadosFisicos.tempo_treino
              ? ` - ${dadosFisicos.tempo_treino}`
              : ""
          }`
        : "Não informado",
    },
  ];

  const toggleSection = (key) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  async function alterarSenha() {
    setMensagemSenha("");
    setErroSenha(false);

    if (!apiUrl) {
      setMensagemSenha(
        "Configure EXPO_PUBLIC_AUTH_API para alterar a senha."
      );
      setErroSenha(true);
      return;
    }

    if (!codigoUsuario) {
      setMensagemSenha(
        "Não foi possível identificar o usuário."
      );
      setErroSenha(true);
      return;
    }

    if (novaSenha.length < 6) {
      setMensagemSenha(
        "A nova senha deve ter pelo menos 6 caracteres."
      );
      setErroSenha(true);
      return;
    }

    if (novaSenha !== confirmarNovaSenha) {
      setMensagemSenha("As senhas não coincidem.");
      setErroSenha(true);
      return;
    }

    setSalvandoSenha(true);

    try {
      const resposta = await fetch(`${apiUrl}/api/Usuario`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          codusuario: codigoUsuario,
          senha: novaSenha,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.error ||
            dados.message ||
            "Não foi possível alterar a senha."
        );
      }

      setNovaSenha("");
      setConfirmarNovaSenha("");
      setMensagemSenha("Senha alterada com sucesso.");
    } catch (error) {
      console.error("ERRO AO ALTERAR SENHA:", error);
      setMensagemSenha(
        error.message || "Não foi possível alterar a senha."
      );
      setErroSenha(true);
    } finally {
      setSalvandoSenha(false);
    }
  }

  async function sairDaConta() {
    setSaindoDaConta(true);

    try {
      await limparSessao();
      router.replace("/login");
    } catch (error) {
      console.error("ERRO AO ENCERRAR SESSÃO:", error);
      setSaindoDaConta(false);
      Alert.alert("Erro", "Não foi possível sair da conta. Tente novamente.");
    }
  }

  function confirmarSaida() {
    Alert.alert(
      "Sair da conta?",
      "Você precisará entrar novamente para acessar sua conta.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: () => void sairDaConta(),
        },
      ],
    );
  }

  return (
    <View style={styles.frame}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() =>
                router.push({
                  pathname: "/home/homeScreen",
                  params: {
                    codusuario: String(codigoUsuario),
                  },
                })
              }
              activeOpacity={0.7}
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color={colors.textDark}
              />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>
              {screenTitle}
            </Text>
          </View>

          <View style={styles.profileSection}>
            <View style={styles.avatarCircle}>
              {fotoPerfil ? (
                <Image
                  source={{ uri: fotoPerfil }}
                  style={styles.profileImage}
                  accessibilityLabel="Foto de perfil"
                />
              ) : (
                <Ionicons
                  name="person-outline"
                  size={32}
                  color={colors.textDark}
                />
              )}
            </View>

            <Text style={styles.userName}>
              Meu perfil
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Ficha
            </Text>

            {ficha.map((item) => (
              <View
                key={item.label}
                style={styles.infoRow}
              >
                <Text style={styles.infoLabel}>
                  {item.label}
                </Text>

                <Text style={styles.infoValue}>
                  {item.value}
                </Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.collapsibleRow}
            activeOpacity={0.7}
            onPress={() => toggleSection("senha")}
          >
            <Text style={styles.collapsibleLabel}>
              Alterar senha
            </Text>

            <Ionicons
              name={
                openSections.senha
                  ? "chevron-up"
                  : "chevron-down"
              }
              size={18}
              color={colors.textDark}
            />
          </TouchableOpacity>

          {openSections.senha && (
            <View style={styles.passwordForm}>
              <Text style={styles.passwordLabel}>
                Nova senha
              </Text>
              <TextInput
                style={styles.passwordInput}
                value={novaSenha}
                onChangeText={setNovaSenha}
                placeholder="Digite a nova senha"
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Nova senha"
              />

              <Text style={styles.passwordLabel}>
                Confirmar nova senha
              </Text>
              <TextInput
                style={styles.passwordInput}
                value={confirmarNovaSenha}
                onChangeText={setConfirmarNovaSenha}
                placeholder="Digite novamente a nova senha"
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Confirmar nova senha"
              />

              <TouchableOpacity
                style={[
                  styles.passwordButton,
                  salvandoSenha && styles.passwordButtonDisabled,
                ]}
                onPress={alterarSenha}
                disabled={salvandoSenha}
                activeOpacity={0.7}
              >
                <Text style={styles.passwordButtonText}>
                  {salvandoSenha
                    ? "Salvando..."
                    : "Salvar nova senha"}
                </Text>
              </TouchableOpacity>

              {mensagemSenha ? (
                <Text
                  style={[
                    styles.passwordMessage,
                    erroSenha
                      ? styles.passwordError
                      : styles.passwordSuccess,
                  ]}
                  accessibilityLiveRegion="polite"
                >
                  {mensagemSenha}
                </Text>
              ) : null}
            </View>
          )}

          <TouchableOpacity
            style={styles.collapsibleRow}
            activeOpacity={0.7}
            onPress={() =>
              toggleSection("notificacoes")
            }
          >
            <Text style={styles.collapsibleLabel}>
              Notificações
            </Text>

            <Ionicons
              name={
                openSections.notificacoes
                  ? "chevron-up"
                  : "chevron-down"
              }
              size={18}
              color={colors.textDark}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.logoutButton,
              saindoDaConta && styles.logoutButtonDisabled,
            ]}
            onPress={confirmarSaida}
            disabled={saindoDaConta}
            accessibilityRole="button"
          >
            <Text style={styles.logoutButtonText}>
              {saindoDaConta ? "Saindo..." : "Sair da conta"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}