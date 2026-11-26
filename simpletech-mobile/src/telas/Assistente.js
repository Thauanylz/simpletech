import { useEffect, useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Speech from "expo-speech";
import { api } from "../api";
import { Botao } from "../componentes";
import { cores, fonte } from "../tema";

const MAX = 500;
const SENSIVEL = /(\d{3}\.?\d{3}\.?\d{3}-?\d{2})|(\d[ -]?){13,19}|senha\s*(é|e|:)/i;

export default function Assistente() {
  const insets = useSafeAreaInsets();
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [msgs, setMsgs] = useState([
    {
      de: "ia",
      resposta:
        "Olá! Sou o assistente de inteligência artificial do SimpleTech. Pergunte como usar o celular, aplicativos ou como se proteger de golpes.",
      passos: [],
    },
  ]);
  const lista = useRef(null);

  useEffect(() => () => Speech.stop(), []);

  function adicionar(m) {
    setMsgs((atual) => [...atual, m]);
    setTimeout(() => lista.current?.scrollToEnd({ animated: true }), 120);
  }

  async function enviar() {
    const pergunta = texto.trim();
    if (!pergunta || enviando) return;
    if (SENSIVEL.test(pergunta)) {
      adicionar({
        de: "ia",
        resposta: "Por segurança, não envie senhas, CPF ou números de cartão. Reescreva sua pergunta sem esses dados.",
        passos: [],
        aviso: true,
      });
      return;
    }
    adicionar({ de: "eu", resposta: pergunta });
    setTexto("");
    setEnviando(true);
    try {
      const r = await api.post("/api/ia/assistente", { mensagem: pergunta });
      adicionar({ de: "ia", resposta: r.data.resposta, passos: r.data.passos || [] });
    } catch (e) {
      const s = e.response?.status;
      const t =
        s === 429
          ? "Você fez muitas perguntas em pouco tempo. Espere um minuto e tente de novo."
          : s === 400
          ? "Não consegui entender essa pergunta. Tente escrever de outro jeito, sem dados pessoais."
          : "O assistente não está disponível agora. Você pode continuar usando os conteúdos do SimpleTech e tentar de novo mais tarde.";
      adicionar({ de: "ia", resposta: t, passos: [], aviso: true });
    } finally {
      setEnviando(false);
    }
  }

  function ouvir(m) {
    Speech.stop();
    const t = m.resposta + " " + (m.passos || []).map((p, i) => `Passo ${i + 1}. ${p}`).join(". ");
    Speech.speak(t, { language: "pt-BR", rate: 0.9 });
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 44 : 0}
    >
      <Text style={estilos.nota}>
        As respostas são geradas por Inteligência Artificial e podem conter erros. O assistente só ajuda com tecnologia, não dá orientação médica ou financeira.
      </Text>

      <View style={estilos.chat}>
        <FlatList
          ref={lista}
          data={msgs}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item }) => (
            <View style={[estilos.balao, item.de === "eu" ? estilos.eu : estilos.ia]}>
              {item.de === "ia" && !item.aviso && <Text style={estilos.etiqueta}>🤖 Resposta gerada por IA</Text>}
              <Text style={[estilos.texto, item.de === "eu" && { color: "#fff" }]}>{item.resposta}</Text>
              {(item.passos || []).map((p, i) => (
                <Text key={i} style={estilos.passo}>{i + 1}. {p}</Text>
              ))}
              {item.de === "ia" && !item.aviso && (
                <Botao titulo="Ouvir" icone="volume-high" onPress={() => ouvir(item)} secundario style={{ marginTop: 10, alignSelf: "flex-start" }} />
              )}
            </View>
          )}
          ListFooterComponent={enviando ? <Text style={estilos.pensando}>Pensando...</Text> : null}
        />
      </View>

      <View style={estilos.rodape}>
        <TextInput
          style={estilos.entrada}
          value={texto}
          onChangeText={setTexto}
          maxLength={MAX}
          multiline
          placeholder="Ex.: Como faço uma chamada de vídeo?"
          placeholderTextColor="#5b524b"
          accessibilityLabel="Digite sua dúvida"
        />
        <Botao titulo="Enviar" icone="send" onPress={enviar} carregando={enviando} desabilitado={!texto.trim()} />
        <Text style={estilos.dica}>Para falar, toque no microfone do teclado do celular.</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  nota: { fontSize: 14, color: cores.suave, paddingHorizontal: 16, paddingTop: 12, lineHeight: 20 },
  chat: {
    flex: 1, margin: 12, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.4)",
    borderWidth: 1, borderColor: cores.vidroBorda, overflow: "hidden",
  },
  balao: { borderRadius: 16, padding: 14, marginBottom: 10, maxWidth: "92%", borderWidth: 1, borderColor: "rgba(0,0,0,0.08)" },
  ia: { backgroundColor: "rgba(255,255,255,0.92)", alignSelf: "flex-start" },
  eu: { backgroundColor: cores.marrom, alignSelf: "flex-end" },
  etiqueta: { fontSize: 14, fontWeight: "700", color: cores.texto, marginBottom: 6 },
  texto: { fontSize: fonte.normal, color: cores.texto, lineHeight: 26 },
  passo: { fontSize: 17, color: cores.texto, lineHeight: 25, marginTop: 6 },
  pensando: { fontSize: fonte.normal, color: cores.suave, padding: 8 },
  rodape: { paddingHorizontal: 12, paddingBottom: 10, gap: 8 },
  entrada: {
    fontSize: fonte.normal, color: cores.texto, backgroundColor: "rgba(255,255,255,0.88)", borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)", borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10, maxHeight: 110,
  },
  dica: { fontSize: 13, color: cores.suave, textAlign: "center" },
});