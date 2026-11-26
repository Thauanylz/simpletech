import { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api";
import { Botao, Cartao, Etiqueta, iconeCategoria, Mensagem } from "../componentes";
import { cores, fonte } from "../tema";

export default function Favoritos({ navigation }) {
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useFocusEffect(
    useCallback(() => {
      setErro("");
      api.get("/api/favoritos").then((r) => setLista(r.data))
        .catch(() => setErro("Não foi possível carregar seus favoritos."))
        .finally(() => setCarregando(false));
    }, [])
  );

  async function remover(id) {
    try {
      await api.delete(`/api/favoritos/${id}`);
      setLista((l) => l.filter((c) => c.id !== id));
    } catch {
      setErro("Não foi possível remover agora.");
    }
  }

  return (
    <FlatList
      contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
      data={lista}
      keyExtractor={(c) => String(c.id)}
      ListHeaderComponent={
        <View>
          <Text style={estilos.titulo}>Meus favoritos</Text>
          <Mensagem texto={erro} erro />
          {carregando && <Text style={estilos.aviso}>Carregando...</Text>}
          {!carregando && !erro && lista.length === 0 && (
            <Text style={estilos.aviso}>Você ainda não salvou nenhum conteúdo. Abra um passo a passo e toque em "Salvar nos favoritos".</Text>
          )}
        </View>
      }
      renderItem={({ item }) => (
        <Cartao>
          <Etiqueta texto={item.categoria} icone={iconeCategoria(item.categoria)} />
          <Text style={estilos.nome}>{item.titulo}</Text>
          <Text style={estilos.resumo}>{item.resumo}</Text>
          <View style={{ gap: 10 }}>
            <Botao titulo="Abrir" icone="arrow-forward" onPress={() => navigation.navigate("Conteudo", { id: item.id })} />
            <Botao titulo="Remover" icone="trash-outline" onPress={() => remover(item.id)} secundario />
          </View>
        </Cartao>
      )}
    />
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: fonte.titulo, fontWeight: "800", color: cores.titulo, marginBottom: 14 },
  aviso: { fontSize: fonte.normal, fontWeight: "600", color: cores.texto, marginVertical: 8, lineHeight: 26 },
  nome: { fontSize: fonte.grande, fontWeight: "500", color: cores.texto, marginTop: 10, marginBottom: 6, lineHeight: 30 },
  resumo: { fontSize: fonte.normal, color: cores.texto, lineHeight: 26, marginBottom: 14 },
});