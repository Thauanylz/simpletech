import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { cores, fonte } from "./tema";

// ===== Login, cadastro e recuperação (sobre a foto) =====

export function Marca() {
  return (
    <View style={estilos.marcaLinha}>
      <Text style={estilos.marcaTexto}>
        Simple<Text style={{ fontWeight: "800" }}>Tech</Text>
      </Text>
      <View style={estilos.marcaIcone}>
        <Ionicons name="leaf" size={18} color={cores.dourado} />
      </View>
    </View>
  );
}

export function CampoAuth({ icone, rotulo, ...props }) {
  const [foco, setFoco] = useState(false);
  return (
    <View style={[estilos.campoAuth, foco && { borderBottomColor: cores.dourado }]}>
      <Ionicons name={icone} size={22} color="rgba(255,255,255,0.85)" style={{ marginRight: 12 }} />
      <TextInput
        style={estilos.entradaAuth}
        placeholder={rotulo}
        placeholderTextColor="rgba(255,255,255,0.75)"
        autoCapitalize="none"
        accessibilityLabel={rotulo}
        onFocus={() => setFoco(true)}
        onBlur={() => setFoco(false)}
        {...props}
      />
    </View>
  );
}

export function BotaoPilula({ titulo, onPress, carregando, desabilitado }) {
  const inativo = carregando || desabilitado;
  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      style={({ pressed }) => [
        estilos.pilula,
        inativo && { opacity: 0.6 },
        pressed && { backgroundColor: "rgba(232,176,106,0.28)" },
      ]}
    >
      {carregando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.pilulaTexto}>{titulo}</Text>}
    </Pressable>
  );
}

export function LinkAuth({ texto, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8}>
      <Text style={estilos.linkAuth}>{texto}</Text>
    </Pressable>
  );
}

// ===== Parte interna (cartões de vidro) =====

export function Botao({ titulo, icone, onPress, carregando, desabilitado, secundario, style }) {
  const inativo = carregando || desabilitado;
  const corTexto = secundario ? cores.texto : "#fff";
  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      style={({ pressed }) => [
        estilos.botao,
        secundario && estilos.botaoSec,
        pressed && { opacity: 0.8 },
        inativo && { opacity: 0.6 },
        style,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={corTexto} />
      ) : (
        <>
          {icone ? <Ionicons name={icone} size={20} color={corTexto} style={{ marginRight: 8 }} /> : null}
          <Text style={[estilos.botaoTexto, { color: corTexto }]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Cartao({ children, style }) {
  return <View style={[estilos.cartao, style]}>{children}</View>;
}

export function Etiqueta({ texto, icone }) {
  return (
    <View style={estilos.etiqueta}>
      {icone ? <Ionicons name={icone} size={14} color={cores.texto} style={{ marginRight: 6 }} /> : null}
      <Text style={estilos.etiquetaTexto}>{texto}</Text>
    </View>
  );
}

export function Mensagem({ texto, erro, sobreFoto }) {
  if (!texto) return null;
  const cor = sobreFoto ? (erro ? cores.erroClaro : "#fff") : erro ? cores.erro : cores.texto;
  return (
    <Text accessibilityRole="alert" style={[estilos.mensagem, { color: cor }]}>
      {texto}
    </Text>
  );
}

export function iconeCategoria(nome) {
  const n = (nome || "").toLowerCase();
  if (n.includes("whats")) return "logo-whatsapp";
  if (n.includes("internet")) return "globe-outline";
  if (n.includes("seguran")) return "shield-checkmark-outline";
  return "phone-portrait-outline";
}

const estilos = StyleSheet.create({
  marcaLinha: { flexDirection: "row", alignItems: "flex-start", justifyContent: "center", marginBottom: 28 },
  marcaTexto: { fontSize: 46, color: "#fff", fontWeight: "300", letterSpacing: -0.5 },
  marcaIcone: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center", justifyContent: "center", marginLeft: 6, marginTop: -2,
  },
  campoAuth: {
    flexDirection: "row", alignItems: "center", marginBottom: 18,
    borderBottomWidth: 1.5, borderBottomColor: "rgba(255,255,255,0.55)",
  },
  entradaAuth: { flex: 1, fontSize: fonte.media, color: "#fff", paddingVertical: 14 },
  pilula: {
    minHeight: 56, borderRadius: 999, borderWidth: 1.5, borderColor: cores.dourado,
    backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center", marginTop: 8,
  },
  pilulaTexto: { color: "#fff", fontSize: 21, fontWeight: "700" },
  linkAuth: { color: cores.douradoClaro, fontSize: 17, fontWeight: "600", textDecorationLine: "underline" },

  botao: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", minHeight: 50,
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 14,
    backgroundColor: cores.marrom, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)",
  },
  botaoSec: { backgroundColor: "rgba(255,255,255,0.55)", borderColor: "rgba(255,255,255,0.85)" },
  botaoTexto: { fontSize: fonte.normal, fontWeight: "600" },
  cartao: {
    backgroundColor: cores.vidro, borderWidth: 1, borderColor: cores.vidroBorda, borderRadius: 22,
    padding: 20, marginBottom: 16,
    shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3,
  },
  etiqueta: {
    flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 999, backgroundColor: "rgba(255,255,255,0.92)", borderWidth: 1, borderColor: "rgba(0,0,0,0.08)",
  },
  etiquetaTexto: { fontSize: 14, fontWeight: "600", color: cores.texto },
  mensagem: { fontSize: fonte.normal, fontWeight: "600", marginVertical: 8, lineHeight: 25 },
});