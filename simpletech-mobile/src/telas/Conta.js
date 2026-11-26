import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { Botao, Cartao, Mensagem } from "../componentes";
import { cores, fonte } from "../tema";

export default function Conta() {
  const { atualizarNome, sair } = useAuth();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [idade, setIdade] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");

  const [mostrarExcluir, setMostrarExcluir] = useState(false);
  const [senha, setSenha] = useState("");
  const [excluindo, setExcluindo] = useState(false);
  const [erroExcluir, setErroExcluir] = useState("");

  useEffect(() => {
    api
      .get("/api/conta")
      .then((r) => {
        setNome(r.data.nome ?? "");
        setEmail(r.data.email ?? "");
        setIdade(r.data.idade != null ? String(r.data.idade) : "");
      })
      .catch(() => setErro("Não foi possível carregar seus dados agora."))
      .finally(() => setCarregando(false));
  }, []);

  async function salvar() {
    setErro("");
    setAviso("");
    if (!nome.trim()) return setErro("Digite o seu nome.");
    if (!/^\d{1,3}$/.test(idade.trim())) return setErro("Digite sua idade só com números.");
    setSalvando(true);
    try {
      const r = await api.post("/api/conta/atualizar", { nome: nome.trim(), idade: Number(idade.trim()) });
      await atualizarNome(r.data.nome);
      setAviso("Dados atualizados com sucesso.");
    } catch {
      setErro("Não foi possível salvar agora. Tente novamente em instantes.");
    } finally {
      setSalvando(false);
    }
  }

  function confirmarExclusao() {
    setErroExcluir("");
    if (!senha) return setErroExcluir("Digite a sua senha para confirmar.");
    Alert.alert(
      "Excluir a conta?",
      "Seus dados e favoritos serão apagados e não poderão ser recuperados.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Excluir", style: "destructive", onPress: excluir },
      ]
    );
  }

  async function excluir() {
    setExcluindo(true);
    try {
      await api.post("/api/conta/excluir", { senha });
      await sair();
    } catch (e) {
      if (e.response?.status === 400) setErroExcluir("Senha incorreta. Confira e tente de novo.");
      else setErroExcluir("Não foi possível excluir agora. Tente novamente em instantes.");
      setExcluindo(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={estilos.tela} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>Minha conta</Text>

        <Cartao>
          <Text style={estilos.secao}>Meus dados</Text>
          {carregando ? (
            <Text style={estilos.texto}>Carregando...</Text>
          ) : (
            <>
              <Text style={estilos.rotulo}>Nome</Text>
              <TextInput style={estilos.entrada} value={nome} onChangeText={setNome} autoCapitalize="words"
                maxLength={100} accessibilityLabel="Nome" />

              <Text style={estilos.rotulo}>E-mail</Text>
              <TextInput style={[estilos.entrada, estilos.bloqueado]} value={email} editable={false}
                accessibilityLabel="E-mail (não pode ser alterado)" />
              <Text style={estilos.nota}>O e-mail não pode ser alterado por aqui.</Text>

              <Text style={estilos.rotulo}>Idade</Text>
              <TextInput style={estilos.entrada} value={idade} onChangeText={setIdade} keyboardType="number-pad"
                maxLength={3} accessibilityLabel="Idade" />

              <Mensagem texto={erro} erro />
              <Mensagem texto={aviso} />
              <Botao titulo="Salvar alterações" icone="checkmark" onPress={salvar} carregando={salvando} />
            </>
          )}
        </Cartao>

        <Cartao>
          <Text style={estilos.secao}>Seus direitos (LGPD)</Text>
          <Text style={estilos.texto}>
            Coletamos só o necessário: nome, e-mail e idade. Você pode corrigir esses dados acima ou apagar a sua
            conta a qualquer momento.
          </Text>

          {!mostrarExcluir ? (
            <Botao titulo="Excluir minha conta" icone="trash-outline" secundario
              onPress={() => setMostrarExcluir(true)} style={{ marginTop: 12 }} />
          ) : (
            <>
              <Text style={[estilos.texto, { marginTop: 12 }]}>
                Para confirmar, digite a sua senha. Esta ação apaga a conta e os favoritos e não pode ser desfeita.
              </Text>
              <TextInput style={estilos.entrada} value={senha} onChangeText={setSenha} secureTextEntry
                autoCapitalize="none" placeholder="Sua senha" placeholderTextColor="#5b524b"
                accessibilityLabel="Senha para confirmar a exclusão" />
              <Mensagem texto={erroExcluir} erro />
              <Botao titulo="Confirmar exclusão" icone="trash" onPress={confirmarExclusao} carregando={excluindo} />
              <Botao titulo="Cancelar" secundario
                onPress={() => { setMostrarExcluir(false); setSenha(""); setErroExcluir(""); }}
                style={{ marginTop: 10 }} />
            </>
          )}
        </Cartao>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { padding: 16, paddingBottom: 32 },
  titulo: { fontSize: fonte.titulo, fontWeight: "800", color: cores.titulo, marginBottom: 14 },
  secao: { fontSize: fonte.grande, fontWeight: "500", color: cores.texto, marginBottom: 10 },
  texto: { fontSize: fonte.normal, color: cores.texto, lineHeight: 26 },
  rotulo: { fontSize: fonte.normal, fontWeight: "700", color: cores.texto, marginTop: 12, marginBottom: 6 },
  entrada: {
    fontSize: fonte.normal, color: cores.texto, backgroundColor: "rgba(255,255,255,0.88)", borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)", borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, marginTop: 4,
  },
  bloqueado: { backgroundColor: "rgba(255,255,255,0.5)", color: "#5b524b" },
  nota: { fontSize: 14, color: cores.suave, marginTop: 6 },
});