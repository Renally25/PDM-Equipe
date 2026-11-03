import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, styles } from "../styles/treinosStyles";
import { obterSessao } from "../utils/session";

const tituloTela = "Meus Treinos";

const apiUrl =
  process.env.EXPO_PUBLIC_AUTH_API ||
  process.env.NEXT_PUBLIC_AUTH_API;

export default function TreinosScreen() {
  const [treinos, setTreinos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const sessao = obterSessao();
  const codusuario = sessao?.usuario?.codusuario;

  useEffect(() => {
    async function carregarTreinos() {
      if (!apiUrl) {
        setError("Configure EXPO_PUBLIC_AUTH_API para carregar os treinos.");
        setLoading(false);
        return;
      }

      if (!codusuario) {
        setError("Usuário não autenticado.");
        setLoading(false);
        return;
      }

      try {
        const resposta = await fetch(
          `${apiUrl}/api/Treino?codusuario=${encodeURIComponent(codusuario)}`
        );

        if (!resposta.ok) {
          throw new Error("Erro ao buscar treinos");
        }

        const dados = await resposta.json();

        if (!Array.isArray(dados)) {
          throw new Error("A API retornou uma lista de treinos inválida.");
        }

        setTreinos(dados);
      } catch (requestError) {
        console.error(requestError);
        setError("Não foi possível carregar os treinos.");
      } finally {
        setLoading(false);
      }
    }

    carregarTreinos();
  }, [codusuario]);

  function abrirTreino(treino) {
    router.push({
      pathname: "/treinoDetalhes",
      params: {
        codusuario: String(codusuario),
        codtreino: String(treino.codtreino),
        descricao: treino.descricao || "Treino",
      },
    });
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
                  pathname: "/homeScreen",
                  params: {
                    codusuario: String(codusuario),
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

            <Text style={styles.headerTitle}>{tituloTela}</Text>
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
            treinos.map((treino, index) => {
              const codtreino = treino.codtreino;
              const exercicios = Array.isArray(treino.exercicios)
                ? treino.exercicios
                : [];

              return (
                <TouchableOpacity
                  key={codtreino ?? `treino-${index}`}
                  style={styles.card}
                  activeOpacity={0.7}
                  disabled={codtreino === undefined || codtreino === null}
                  onPress={() => abrirTreino(treino)}
                >
                  <View style={styles.cardTextContainer}>
                    <Text style={styles.cardTitle}>
                      {treino.descricao || "Treino"}
                    </Text>
                    <Text style={styles.cardSubtitle}>
                      {exercicios.length === 1
                        ? "1 exercício"
                        : `${exercicios.length} exercícios`}
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={22}
                    color={colors.textDark}
                  />
                </TouchableOpacity>
              );
            })}

          {!loading &&
            !error &&
            treinos.length === 0 && (
              <Text style={styles.observacaoText}>
                Nenhum treino encontrado.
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
