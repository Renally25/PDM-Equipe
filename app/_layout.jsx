import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import {
  ActivityIndicator,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { restaurarSessao } from "./utils/session";

export default function RootLayout() {
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    async function iniciar() {
      try {
        await restaurarSessao();
      } catch (error) {
        console.error("Erro ao restaurar a sessão:", error);
        if (ativo) {
          setErro("Não foi possível restaurar sua sessão.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void iniciar();

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  function tentarNovamente() {
    setErro("");
    setCarregando(true);
    setTentativa((valor) => valor + 1);
  }

  if (carregando) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator />
      </View>
    );
  }

  if (erro) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <Text>{erro}</Text>
        <TouchableOpacity onPress={tentarNovamente}>
          <Text style={{ marginTop: 16 }}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
