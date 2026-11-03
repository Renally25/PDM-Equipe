import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, styles } from "../styles/treinosStyles";
import { obterSessao } from "../utils/session";

const apiUrl =
  process.env.EXPO_PUBLIC_AUTH_API ||
  process.env.NEXT_PUBLIC_AUTH_API;

export default function TreinoDetalhesScreen() {
  const params = useLocalSearchParams();
  const sessao = obterSessao();
  const paramUsuario = Array.isArray(params.codusuario)
    ? params.codusuario[0]
    : params.codusuario;
  const paramTreino = Array.isArray(params.codtreino)
    ? params.codtreino[0]
    : params.codtreino;
  const descricao = Array.isArray(params.descricao)
    ? params.descricao[0]
    : params.descricao;
  const codusuario =
    paramUsuario || sessao?.usuario?.codusuario;

  const [exercicios, setExercicios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exercicioAberto, setExercicioAberto] = useState(null);
  const [rascunho, setRascunho] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erroEdicao, setErroEdicao] = useState("");
  const [mensagemEdicao, setMensagemEdicao] = useState("");

  useEffect(() => {
    async function carregarExercicios() {
      if (!apiUrl) {
        setError("Configure EXPO_PUBLIC_AUTH_API para carregar os exercícios.");
        setLoading(false);
        return;
      }

      if (!codusuario || !paramTreino) {
        setError("Não foi possível identificar o treino selecionado.");
        setLoading(false);
        return;
      }

      try {
        const resposta = await fetch(
          `${apiUrl}/api/Treino?codusuario=${encodeURIComponent(codusuario)}`
        );

        if (!resposta.ok) {
          throw new Error("Erro ao buscar os exercícios do treino");
        }

        const dados = await resposta.json();

        if (!Array.isArray(dados)) {
          throw new Error("A API retornou uma lista de treinos inválida.");
        }

        const treino = dados.find(
          (item) => String(item.codtreino) === String(paramTreino)
        );

        if (!treino) {
          setError("Treino não encontrado para este usuário.");
          return;
        }

        setExercicios(
          Array.isArray(treino.exercicios) ? treino.exercicios : []
        );
      } catch (requestError) {
        console.error(requestError);
        setError("Não foi possível carregar os exercícios.");
      } finally {
        setLoading(false);
      }
    }

    carregarExercicios();
  }, [codusuario, paramTreino]);

  function alternarExercicio(exercicio) {
    const codigo = String(exercicio.codexercicio);

    if (exercicioAberto === codigo) {
      setExercicioAberto(null);
      setRascunho(null);
      setErroEdicao("");
      setMensagemEdicao("");
      return;
    }

    setExercicioAberto(codigo);
    setRascunho({
      peso: exercicio.peso == null ? "" : String(exercicio.peso),
      series: String(exercicio.series ?? ""),
      repeticoes: String(exercicio.repeticoes ?? ""),
    });
    setErroEdicao("");
    setMensagemEdicao("");
  }

  function alterarCampo(campo, valor) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }));
    setErroEdicao("");
    setMensagemEdicao("");
  }

  async function salvarAlteracoes(exercicio) {
    if (!apiUrl || !exercicio.codexercicio || !rascunho) {
      setErroEdicao("Não foi possível identificar o exercício para salvar.");
      return;
    }

    const pesoDigitado = rascunho.peso.trim();
    const peso = pesoDigitado === ""
      ? null
      : Number(pesoDigitado.replace(",", "."));
    const series = Number(rascunho.series);
    const repeticoes = Number(rascunho.repeticoes);

    if (peso !== null && (!Number.isFinite(peso) || peso < 0)) {
      setErroEdicao("Informe uma carga válida, igual ou maior que zero.");
      return;
    }

    if (!Number.isInteger(series) || series < 1) {
      setErroEdicao("Informe pelo menos uma série.");
      return;
    }

    if (!Number.isInteger(repeticoes) || repeticoes < 1) {
      setErroEdicao("Informe pelo menos uma repetição.");
      return;
    }

    const pesoAtual = exercicio.peso == null || exercicio.peso === ""
      ? null
      : Number(exercicio.peso);
    const alteracoes = {};

    if (peso !== pesoAtual) {
      alteracoes.peso = peso;
    }

    if (series !== Number(exercicio.series)) {
      alteracoes.series = series;
    }

    if (repeticoes !== Number(exercicio.repeticoes)) {
      alteracoes.repeticoes = repeticoes;
    }

    if (Object.keys(alteracoes).length === 0) {
      setMensagemEdicao("Nenhuma alteração para salvar.");
      return;
    }

    setSalvando(true);
    setErroEdicao("");
    setMensagemEdicao("");

    try {
      const resposta = await fetch(
        `${apiUrl}/api/Exercicio/${encodeURIComponent(exercicio.codexercicio)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(alteracoes),
        }
      );
      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.error || "Não foi possível salvar as alterações."
        );
      }

      setExercicios((atuais) =>
        atuais.map((item) =>
          String(item.codexercicio) === String(exercicio.codexercicio)
            ? { ...item, ...dados }
            : item
        )
      );
      setRascunho({
        peso: dados.peso == null ? "" : String(dados.peso),
        series: String(dados.series),
        repeticoes: String(dados.repeticoes),
      });
      setMensagemEdicao("Alterações salvas.");
    } catch (requestError) {
      console.error("Erro ao salvar alterações do exercício:", requestError);
      setErroEdicao(
        requestError?.message || "Não foi possível salvar as alterações."
      );
    } finally {
      setSalvando(false);
    }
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
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color={colors.textDark}
              />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>
              {descricao || "Treino"}
            </Text>
          </View>

          {loading && (
            <ActivityIndicator
              size="large"
              color={colors.textDark}
            />
          )}

          {!!error && (
            <Text style={styles.observacaoText}>
              {error}
            </Text>
          )}

          {!loading &&
            !error &&
            exercicios.map((exercicio, index) => {
              const codigo = String(exercicio.codexercicio);
              const expandido = exercicioAberto === codigo;
              const pesoAtual = exercicio.peso == null
                ? "Sem carga definida"
                : `${exercicio.peso} kg`;

              return (
                <View
                  key={exercicio.codexercicio ?? `exercicio-${index}`}
                  style={styles.exerciseCard}
                >
                  <TouchableOpacity
                    style={styles.exerciseHeader}
                    activeOpacity={0.7}
                    disabled={salvando}
                    onPress={() => alternarExercicio(exercicio)}
                  >
                    <View style={styles.exerciseHeaderText}>
                      <Text style={styles.exerciseTitle}>
                        {exercicio.nome || `Exercício ${index + 1}`}
                      </Text>
                      <Text style={styles.exerciseDetails}>
                        {exercicio.series ?? 0} séries ·{" "}
                        {exercicio.repeticoes ?? 0} repetições · {pesoAtual}
                      </Text>
                    </View>
                    <Ionicons
                      name={expandido ? "chevron-up" : "chevron-down"}
                      size={20}
                      color={colors.white}
                    />
                  </TouchableOpacity>

                  {expandido && (
                    <View style={styles.exercisePanel}>
                      {!!exercicio.descricao && (
                        <Text style={styles.exerciseDescription}>
                          {exercicio.descricao}
                        </Text>
                      )}

                      {exercicio.descanso != null && (
                        <Text style={styles.exerciseDescription}>
                          Descanso: {exercicio.descanso} segundos
                        </Text>
                      )}

                      <View style={styles.exerciseFields}>
                        <View style={styles.exerciseField}>
                          <Text style={styles.exerciseFieldLabel}>
                            Carga (kg)
                          </Text>
                          <TextInput
                            style={styles.exerciseInput}
                            value={rascunho?.peso ?? ""}
                            onChangeText={(valor) =>
                              alterarCampo("peso", valor)
                            }
                            keyboardType="decimal-pad"
                            placeholder="Sem carga"
                            placeholderTextColor="#777777"
                            editable={!salvando}
                            accessibilityLabel="Carga em quilogramas"
                          />
                        </View>

                        <View style={styles.exerciseField}>
                          <Text style={styles.exerciseFieldLabel}>Séries</Text>
                          <TextInput
                            style={styles.exerciseInput}
                            value={rascunho?.series ?? ""}
                            onChangeText={(valor) =>
                              alterarCampo("series", valor)
                            }
                            keyboardType="number-pad"
                            editable={!salvando}
                            accessibilityLabel="Número de séries"
                          />
                        </View>

                        <View style={styles.exerciseField}>
                          <Text style={styles.exerciseFieldLabel}>
                            Repetições
                          </Text>
                          <TextInput
                            style={styles.exerciseInput}
                            value={rascunho?.repeticoes ?? ""}
                            onChangeText={(valor) =>
                              alterarCampo("repeticoes", valor)
                            }
                            keyboardType="number-pad"
                            editable={!salvando}
                            accessibilityLabel="Número de repetições"
                          />
                        </View>
                      </View>

                      {!!erroEdicao && (
                        <Text style={styles.exerciseError}>
                          {erroEdicao}
                        </Text>
                      )}
                      {!!mensagemEdicao && (
                        <Text style={styles.exerciseSuccess}>
                          {mensagemEdicao}
                        </Text>
                      )}

                      <TouchableOpacity
                        style={[
                          styles.saveButton,
                          salvando && styles.saveButtonDisabled,
                        ]}
                        activeOpacity={0.7}
                        disabled={salvando}
                        onPress={() => salvarAlteracoes(exercicio)}
                      >
                        <Text style={styles.saveButtonText}>
                          {salvando ? "Salvando..." : "Salvar alterações"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}

          {!loading &&
            !error &&
            exercicios.length === 0 && (
              <Text style={styles.observacaoText}>
                Nenhum exercício cadastrado para este treino.
              </Text>
            )}
        </ScrollView>

        <View style={styles.barraNavegacaoInferior}>
          <TouchableOpacity
            style={styles.navIconWrapper}
            onPress={() =>
              router.push({
                pathname: "/homeScreen",
                params: {
                  codusuario: String(codusuario),
                },
              })
            }
          >
            <Ionicons
              name="home-outline"
              size={26}
              color={colors.white}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navIconWrapper}
            onPress={() =>
              router.push({
                pathname: "/profileScreen",
                params: {
                  codusuario: String(codusuario),
                },
              })
            }
          >
            <Ionicons
              name="person-outline"
              size={26}
              color={colors.white}
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}
