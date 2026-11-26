import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../AuthContext";
import { BotaoPilula, CampoAuth, LinkAuth, Marca, Mensagem } from "../componentes";
import SugestoesEmail from "../SugestoesEmail";

export default function Login({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    setErro("");
    setCarregando(true);
    try {
      await login(email, senha);
    } catch (e) {
      if (e.response?.status === 401 || e.response?.status === 400 || e.response?.status === 403) {
        setErro("E-mail ou senha incorretos. Confira e tente de novo.");
      } else {
        setErro("Não foi possível conectar ao servidor. Confira a rede e tente de novo.");
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
          <Marca />

          <CampoAuth icone="mail-outline" rotulo="E-mail" value={email} onChangeText={setEmail}
            keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
          <SugestoesEmail valor={email} onEscolher={setEmail} />
          <CampoAuth icone="lock-closed-outline" rotulo="Senha" value={senha} onChangeText={setSenha}
            secureTextEntry autoComplete="password" textContentType="password" />

          <View style={estilos.links}>
            <LinkAuth texto="Esqueceu a senha?" onPress={() => navigation.navigate("EsqueciSenha")} />
            <LinkAuth texto="Criar conta" onPress={() => navigation.navigate("Registro")} />
          </View>

          <Mensagem texto={erro} erro sobreFoto />
          <BotaoPilula titulo="Login" onPress={entrar} carregando={carregando} desabilitado={!email || !senha} />

          <Text style={estilos.nota}>
            Coletamos apenas nome, e-mail e idade, conforme a LGPD. Uso 100% gratuito.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { flexGrow: 1, justifyContent: "center", padding: 28 },
  links: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4, marginBottom: 20 },
  nota: { fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 22, lineHeight: 20 },
});