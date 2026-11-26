import { useEffect, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { Botao, Cartao, Etiqueta, iconeCategoria, Mensagem } from "../componentes";
import { cores, fonte } from "../tema";

export default function Home({ navigation }) {
  const { usuario } = useAuth();
  const [categorias, setCategorias] = useState([]);
  const [conteudos, setConteudos] = useState([]);
  const [categoria, setCategoria] = useState("");
  const [busca, setBusca] = useState("");
  const [termo, setTermo] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api.get("/api/categorias").then((r) => setCategorias(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setCarregando(true);
    setErro("");
    api
      .get("/api/conteudos", { params: { categoria: categoria || undefined, busca: termo || undefined } })
      .then((r) => setConteudos(r.data))
      .catch(() => setErro("Não foi possível carregar os conteúdos agora."))
      .finally(() => setCarregando(false));
  }, [categoria, termo]);

  const cabecalho = (
    <View>
      <Text style={estilos.ola}>Olá, {usuario?.nome}! O que você quer aprender hoje?</Text>

      <View style={estilos.linha}>
        <TextInput
          style={estilos.busca}
          placeholder="Ex.: chamada de vídeo"
          placeholderTextColor="#5b524b"
          value={busca}
          onChangeText={setBusca}
          returnKeyType="search"
          onSubmitEditing={() => setTermo(busca.trim())}
          accessibilityLabel="Pesquisar conteúdos"
        />
        <Botao titulo="Buscar" icone="search" onPress={() => setTermo(busca.trim())} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={estilos.filtros}>
        <Chip texto="Todas" ativo={categoria === ""} onPress={() => setCategoria("")} />
        {categorias.map((c) => (
          <Chip
            key={c.id}
            texto={c.nome}
            icone={iconeCategoria(c.nome)}
            ativo={categoria === String(c.id)}
            onPress={() => setCategoria(String(c.id))}
          />
        ))}
      </ScrollView>

      <Mensagem texto={erro} erro />
      {carregando && <Text style={estilos.aviso}>Carregando...</Text>}
      {!carregando && !erro && conteudos.length === 0 && <Text style={estilos.aviso}>Nenhum conteúdo encontrado.</Text>}
    </View>
  );

  return (
    <FlatList
      contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
      data={conteudos}
      keyExtractor={(c) => String(c.id)}
      ListHeaderComponent={cabecalho}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => (
        <Cartao>
          <Etiqueta texto={item.categoria} icone={iconeCategoria(item.categoria)} />
          <Text style={estilos.titulo}>{item.titulo}</Text>
          <Text style={estilos.resumo}>{item.resumo}</Text>
          <Botao
            titulo="Ver passo a passo"
            onPress={() => navigation.navigate("Conteudo", { id: item.id })}
            style={{ alignSelf: "flex-start" }}
          />
        </Cartao>
      )}
    />
  );
}

function Chip({ texto, icone, ativo, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[estilos.chip, ativo && estilos.chipAtivo]}>
      {icone ? <Ionicons name={icone} size={18} color={ativo ? "#fff" : cores.texto} style={{ marginRight: 6 }} /> : null}
      <Text style={[estilos.chipTexto, ativo && { color: "#fff" }]}>{texto}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  ola: { fontSize: fonte.titulo - 2, fontWeight: "800", color: cores.titulo, lineHeight: 34, marginBottom: 16 },
  linha: { flexDirection: "row", alignItems: "center", gap: 10 },
  busca: {
    flex: 1, fontSize: fonte.normal, color: cores.texto, backgroundColor: "rgba(255,255,255,0.88)",
    borderWidth: 1, borderColor: "rgba(0,0,0,0.1)", borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
  },
  filtros: { marginTop: 14, marginBottom: 18, flexGrow: 0 },
  chip: {
    flexDirection: "row", alignItems: "center", minHeight: 44, paddingHorizontal: 18, borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.82)", borderWidth: 1, borderColor: "rgba(0,0,0,0.08)", marginRight: 10,
  },
  chipAtivo: { backgroundColor: cores.marrom, borderColor: "transparent" },
  chipTexto: { fontSize: 17, fontWeight: "600", color: cores.texto },
  aviso: { fontSize: fonte.normal, fontWeight: "600", color: cores.texto, marginVertical: 8 },
  titulo: { fontSize: fonte.grande, fontWeight: "500", color: cores.texto, marginTop: 10, marginBottom: 6, lineHeight: 30 },
  resumo: { fontSize: fonte.normal, color: cores.texto, lineHeight: 26, marginBottom: 16 },
});