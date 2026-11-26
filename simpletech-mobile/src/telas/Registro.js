import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../AuthContext";
import { BotaoPilula, CampoAuth, LinkAuth, Marca, Mensagem } from "../componentes";
import SugestoesEmail from "../SugestoesEmail";

export default function Registro({ navigation }) {
  const { registrar } = useAuth();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [idade, setIdade] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function criar() {
    setErro("");
    if (senha.length < 8) return setErro("A senha precisa ter pelo menos 8 caracteres.");
    if (!/^\d{1,3}$/.test(idade.trim())) return setErro("Digite sua idade só com números.");
    setCarregando(true);
    try {
      await registrar(nome, email, idade.trim(), senha);
    } catch (e) {
      if (e.response?.status === 409) setErro("Este e-mail já está cadastrado.");
      else if (e.response?.status === 400) setErro("Confira os dados e tente de novo.");
      else setErro("Não foi possível criar a conta agora. Confira a rede e tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
          <Marca />
          <Text style={estilos.titulo}>Criar conta</Text>

          <CampoAuth icone="person-outline" rotulo="Nome" value={nome} onChangeText={setNome}
            autoCapitalize="words" autoComplete="name" />
          <CampoAuth icone="mail-outline" rotulo="E-mail" value={email} onChangeText={setEmail}
            keyboardType="email-address" autoComplete="email" />
          <SugestoesEmail valor={email} onEscolher={setEmail} />
          <CampoAuth icone="calendar-outline" rotulo="Idade" value={idade} onChangeText={setIdade}
            keyboardType="number-pad" maxLength={3} />
          <CampoAuth icone="lock-closed-outline" rotulo="Senha (mínimo 8 caracteres)" value={senha}
            onChangeText={setSenha} secureTextEntry autoComplete="new-password" />

          <Mensagem texto={erro} erro sobreFoto />
          <BotaoPilula titulo="Criar conta" onPress={criar} carregando={carregando}
            desabilitado={!nome || !email || !idade || !senha} />

          <View style={estilos.links}>
            <LinkAuth texto="Já tenho conta" onPress={() => navigation.goBack()} />
          </View>
          <Text style={estilos.nota}>Coletamos apenas nome, e-mail e idade, conforme a LGPD.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { flexGrow: 1, justifyContent: "center", padding: 28 },
  titulo: { fontSize: 24, fontWeight: "600", color: "#fff", marginTop: -12, marginBottom: 18, textAlign: "center" },
  links: { alignItems: "center", marginTop: 20 },
  nota: { fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 22, lineHeight: 20, textAlign: "center" },
});