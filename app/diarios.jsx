import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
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
import { colors, styles } from "../styles/diarioStyles";
import { obterSessao } from "../utils/session";

const apiUrl =
  process.env.EXPO_PUBLIC_AUTH_API ||
  process.env.NEXT_PUBLIC_AUTH_API;

const screenTitle = "Diário de Hoje";
const footerNote = "Seu psicólogo\npoderá ver este registro.";

function formatarDataDiario(diario) {
  const valorData =
    diario.datadiario ||
    diario.data ||
    diario.createdAt ||
    diario.created_at;

  if (!valorData) {
    return "Data não informada";
  }

  const data = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(String(valorData))
      ? `${valorData}T00:00:00`
      : valorData
  );

  return Number.isNaN(data.getTime())
    ? String(valorData)
    : data.toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
}

export default function DiarioScreen() {
  const sessao = obterSessao();
  const codigoUsuario = Number(sessao?.usuario?.codusuario);

  const [entryText, setEntryText] = useState("");
  const [diariosAnteriores, setDiariosAnteriores] = useState([]);
  const [carregandoDiarios, setCarregandoDiarios] = useState(true);
  const [erroDiarios, setErroDiarios] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarDiarios() {
      if (!apiUrl) {
        setErroDiarios(
          "Configure EXPO_PUBLIC_AUTH_API para carregar os diários."
        );
        setCarregandoDiarios(false);
        return;
      }

      if (!Number.isInteger(codigoUsuario) || codigoUsuario <= 0) {
        setErroDiarios("Usuário não autenticado.");
        setCarregandoDiarios(false);
        return;
      }

      try {
        const resposta = await fetch(
          `${apiUrl}/api/Diario?codusuario=${encodeURIComponent(
            codigoUsuario
          )}`
        );

        if (!resposta.ok) {
          throw new Error("Erro ao buscar diários anteriores.");
        }

        const dados = await resposta.json();
        const registros = Array.isArray(dados)
          ? dados
          : dados.diarios;

        if (!Array.isArray(registros)) {
          throw new Error("A resposta da API não contém uma lista de diários.");
        }

        if (ativo) {
          setDiariosAnteriores(registros);
        }
      } catch (error) {
        console.error("Erro ao carregar diários anteriores:", error);
        if (ativo) {
          setErroDiarios("Não foi possível carregar os diários anteriores.");
        }
      } finally {
        if (ativo) {
          setCarregandoDiarios(false);
        }
      }
    }

    carregarDiarios();

    return () => {
      ativo = false;
    };
  }, [codigoUsuario]);

  async function salvarDiario() {
    if (!entryText.trim()) {
      return;
    }

    if (!Number.isInteger(codigoUsuario) || codigoUsuario <= 0) {
      console.error("Não foi possível identificar o usuário.");
      return;
    }

    try {
      const resposta = await fetch(`${apiUrl}/api/Diario`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          descricao: entryText.trim(),
          codusuario: Number(codigoUsuario),
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        console.error("Erro ao salvar diário:", dados);
        return;
      }

      router.push("/homeScreen");
    } catch (error) {
      console.error("Erro ao salvar diário:", error);
    }
  }

  return (
    <View style={styles.frame}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.push("/homeScreen")}
              activeOpacity={0.7}
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color={colors.textDark}
              />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>{screenTitle}</Text>
          </View>

          <Text style={styles.dateText}>
            {new Date().toLocaleDateString("pt-BR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </Text>

          <Text style={styles.sectionLabel}>
            Como foi seu dia?
          </Text>

          <View style={styles.textAreaBox}>
            <TextInput
              style={styles.textAreaText}
              value={entryText}
              onChangeText={setEntryText}
              multiline
              maxLength={255}
              placeholder="Escreva sobre o seu dia..."
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Diários anteriores</Text>

            {carregandoDiarios && (
              <ActivityIndicator
                size="large"
                color={colors.textDark}
              />
            )}

            {!!erroDiarios && (
              <Text style={styles.historyMessage}>{erroDiarios}</Text>
            )}

            {!carregandoDiarios &&
              !erroDiarios &&
              diariosAnteriores.length === 0 && (
                <Text style={styles.historyMessage}>
                  Você ainda não tem diários anteriores.
                </Text>
              )}

            {!erroDiarios &&
              diariosAnteriores.map((diario, indice) => (
                <View
                  key={
                    diario.coddiario ||
                    diario.id ||
                    `${diario.datadiario || diario.data || "diario"}-${indice}`
                  }
                  style={styles.historyCard}
                >
                  <Text style={styles.historyDate}>
                    {formatarDataDiario(diario)}
                  </Text>
                  <Text style={styles.historyDescription}>
                    {diario.descricao}
                  </Text>
                </View>
              ))}
          </View>
        </ScrollView>

        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={styles.saveButton}
            activeOpacity={0.8}
            onPress={salvarDiario}
          >
            <Text style={styles.saveButtonText}>
              Salvar e enviar
            </Text>

            <Ionicons
              name="arrow-forward"
              size={16}
              color={colors.buttonText}
            />
          </TouchableOpacity>

          <Text style={styles.footerText}>
            {footerNote}
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}