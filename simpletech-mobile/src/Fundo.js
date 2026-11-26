import { Image, StyleSheet, useWindowDimensions, View } from "react-native";

const FOTO_AUTH = require("../assets/fundo.jpg");
const FOTO_INTERNA = require("../assets/fundo-interno.jpg");

function FundoFoto({ fonte, focoX = 0.5, blur = 0, ampliar = 1, camada }) {
  const { width: L, height: A } = useWindowDimensions();
  const info = Image.resolveAssetSource(fonte) || {};
  const proporcao = info.width && info.height ? info.width / info.height : 16 / 9;

  let w;
  let h;
  if (L / A > proporcao) {
    w = L;
    h = L / proporcao;
  } else {
    h = A;
    w = A * proporcao;
  }
  w *= ampliar;
  h *= ampliar;
  const esquerda = (L - w) * focoX;
  const topo = (A - h) / 2;

  return (
    <View style={[StyleSheet.absoluteFill, { overflow: "hidden", backgroundColor: "#1b1511" }]} pointerEvents="none">
      <Image
        source={fonte}
        blurRadius={blur}
        resizeMode="cover"
        style={{ position: "absolute", width: w, height: h, left: esquerda, top: topo }}
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: camada }]} />
    </View>
  );
}

// Login, cadastro e recuperação: foto do casal cobrindo a tela inteira
export function FundoAuth() {
  return <FundoFoto fonte={FOTO_AUTH} focoX={0.25} camada="rgba(8, 6, 4, 0.55)" />;
}

// Parte interna: foto da sala desfocada
export function FundoInterno() {
  return <FundoFoto fonte={FOTO_INTERNA} blur={6} ampliar={1.08} camada="rgba(255, 255, 255, 0.3)" />;
}