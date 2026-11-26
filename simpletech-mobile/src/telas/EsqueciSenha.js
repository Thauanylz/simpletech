import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "../api";
import { BotaoPilula, CampoAuth, LinkAuth, Marca, Mensagem } from "../componentes";
import SugestoesEmail from "../SugestoesEmail";

export default function EsqueciSenha({ navigation }) {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function enviar() {
    setErro("");
    setCarregando(true);
    try {
      await api.post("/api/auth/esqueci-senha", { email: email.trim() });
      setEnviado(true);
    } catch {
      setErro("Não foi possível enviar agora. Tente novamente em instantes.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
          <Marca />
          <Text style={estilos.titulo}>Recuperar senha</Text>

          {enviado ? (
            <>
              <Mensagem sobreFoto texto="Se este e-mail estiver cadastrado, enviamos as instruções para criar uma nova senha. Abra o e-mail no computador e clique no link. Ele vale por 30 minutos." />
              <BotaoPilula titulo="Voltar para o login" onPress={() => navigation.goBack()} />
            </>
          ) : (
            <>
              <Text style={estilos.texto}>
                Digite o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.
              </Text>
              <CampoAuth icone="mail-outline" rotulo="E-mail" value={email} onChangeText={setEmail}
                keyboardType="email-address" autoComplete="email" />
              <SugestoesEmail valor={email} onEscolher={setEmail} />
              <Mensagem texto={erro} erro sobreFoto />
              <BotaoPilula titulo="Enviar link" onPress={enviar} carregando={carregando} desabilitado={!email.trim()} />
              <View style={estilos.links}>
                <LinkAuth texto="Voltar para o login" onPress={() => navigation.goBack()} />
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { flexGrow: 1, justifyContent: "center", padding: 28 },
  titulo: { fontSize: 24, fontWeight: "600", color: "#fff", marginTop: -12, marginBottom: 14, textAlign: "center" },
  texto: { fontSize: 18, color: "#fff", marginBottom: 18, lineHeight: 26 },
  links: { alignItems: "center", marginTop: 20 },
});