import { Pressable, StyleSheet, Text, View } from "react-native";

// Provedores de e-mail sugeridos
export const DOMINIOS = [
  "gmail.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
];

export default function SugestoesEmail({ valor, onEscolher }) {
  const texto = (valor || "").trim();
  if (!texto) return null;

  const pos = texto.indexOf("@");
  if (pos === 0) return null;

  const usuario = pos === -1 ? texto : texto.slice(0, pos);
  const parcial = pos === -1 ? "" : texto.slice(pos + 1).toLowerCase();
  const lista = DOMINIOS.filter((d) => d.startsWith(parcial) && d !== parcial);
  if (lista.length === 0) return null;

  return (
    <View style={estilos.linha} accessibilityLabel="Sugestões de e-mail">
      {lista.map((d) => (
        <Pressable
          key={d}
          onPress={() => onEscolher(`${usuario}@${d}`)}
          accessibilityRole="button"
          accessibilityLabel={`Usar ${d}`}
          style={({ pressed }) => [estilos.chip, pressed && { backgroundColor: "rgba(232,176,106,0.3)" }]}
        >
          <Text style={estilos.texto}>@{d}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: -6, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)", backgroundColor: "rgba(255,255,255,0.14)",
  },
  texto: { color: "#fff", fontSize: 16, fontWeight: "600" },
});