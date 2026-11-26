import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import * as Speech from "expo-speech";
import { api } from "../api";
import { Botao, Cartao, Etiqueta, iconeCategoria, Mensagem } from "../componentes";
import { cores, fonte } from "../tema";

export default function Conteudo({ route }) {
  const { id } = route.params;
  const [c, setC] = useState(null);
  const [favorito, setFavorito] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api.get(`/api/conteudos/${id}`).then((r) => setC(r.data)).catch(() => setErro("Não foi possível abrir este conteúdo."));
    api.get("/api/favoritos")
      .then((r) => setFavorito(r.data.some((f) => String(f.id) === String(id))))
      .catch(() => {});
    return () => Speech.stop();
  }, [id]);

  async function alternarFavorito() {
    try {
      if (favorito) await api.delete(`/api/favoritos/${id}`);
      else await api.post(`/api/favoritos/${id}`);
      setFavorito(!favorito);
    } catch {
      setErro("Não foi possível atualizar seus favoritos.");
    }
  }

  function narrar() {
    Speech.stop();
    const texto =
      `${c.titulo}. ${c.resumo}. ` + (c.passos || []).map((p, i) => `Passo ${i + 1}. ${p}`).join(". ");
    Speech.speak(texto, { language: "pt-BR", rate: 0.9 });
  }

  if (erro && !c) return <View style={estilos.tela}><Mensagem texto={erro} erro /></View>;
  if (!c) return <View style={estilos.tela}><Text style={estilos.aviso}>Carregando...</Text></View>;

  return (
    <ScrollView contentContainerStyle={estilos.tela}>
      <Etiqueta texto={c.categoria} icone={iconeCategoria(c.categoria)} />
      <Text style={estilos.titulo}>{c.titulo}</Text>
      <Text style={estilos.resumo}>{c.resumo}</Text>

      <View style={estilos.botoes}>
        <Botao titulo="Ouvir" icone="volume-high" onPress={narrar} />
        <Botao titulo="Parar áudio" icone="stop-circle-outline" onPress={() => Speech.stop()} secundario />
        <Botao
          titulo={favorito ? "Nos favoritos" : "Salvar nos favoritos"}
          icone={favorito ? "heart" : "heart-outline"}
          onPress={alternarFavorito}
          secundario
        />
      </View>
      <Mensagem texto={erro} erro />

      {(c.passos || []).map((p, i) => (
        <Cartao key={i} style={estilos.passo}>
          <Text style={estilos.passoTexto}>
            <Text style={{ fontWeight: "600" }}>{i + 1}. </Text>
            {p}
          </Text>
        </Cartao>
      ))}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { padding: 16, paddingBottom: 32 },
  aviso: { fontSize: fonte.normal, fontWeight: "600", color: cores.texto, padding: 16 },
  titulo: { fontSize: fonte.titulo, fontWeight: "800", color: cores.titulo, marginTop: 12, marginBottom: 8, lineHeight: 36 },
  resumo: { fontSize: fonte.normal, color: cores.texto, lineHeight: 26, marginBottom: 16 },
  botoes: { gap: 10, marginBottom: 14 },
  passo: { padding: 18, marginBottom: 12, borderRadius: 18 },
  passoTexto: { fontSize: 20, lineHeight: 29, color: cores.texto },
});