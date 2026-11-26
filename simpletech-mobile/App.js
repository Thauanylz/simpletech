import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { AuthProvider, useAuth } from "./src/AuthContext";
import { FundoAuth, FundoInterno } from "./src/Fundo";
import { cores } from "./src/tema";
import Login from "./src/telas/Login";
import Registro from "./src/telas/Registro";
import EsqueciSenha from "./src/telas/EsqueciSenha";
import Home from "./src/telas/Home";
import Conteudo from "./src/telas/Conteudo";
import Favoritos from "./src/telas/Favoritos";
import Assistente from "./src/telas/Assistente";
import Conta from "./src/telas/Conta";

const Pilha = createNativeStackNavigator();
const Abas = createBottomTabNavigator();

// Fundo transparente para a foto aparecer atrás das telas
const tema = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: "transparent", card: "#ffffff", border: "transparent" },
};

function Logo() {
  return (
    <Text style={{ fontSize: 26, color: "#14110f", fontWeight: "400" }}>
      Simple<Text style={{ fontWeight: "800" }}>Tech</Text>
      <Text style={{ color: cores.ponto }}> •</Text>
    </Text>
  );
}

function BotaoSair() {
  const { sair } = useAuth();
  return (
    <Pressable
      onPress={sair}
      accessibilityRole="button"
      accessibilityLabel="Sair"
      hitSlop={8}
      style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 12 }}
    >
      <Ionicons name="log-out-outline" size={22} color="#14110f" />
      <Text style={{ fontSize: 17, fontWeight: "500", color: "#14110f", marginLeft: 4 }}>Sair</Text>
    </Pressable>
  );
}

function Principal() {
  return (
    <Abas.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: "#fff" },
        headerTitleAlign: "left",
        headerRight: () => <BotaoSair />,
        tabBarActiveTintColor: "#604c42",
        tabBarInactiveTintColor: "#6f655e",
        tabBarLabelStyle: { fontSize: 14, fontWeight: "600" },
        tabBarStyle: { backgroundColor: "#fff" },
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color, size, focused }) => {
          const base =
            route.name === "Inicio" ? "home"
            : route.name === "Favoritos" ? "heart"
            : route.name === "Conta" ? "person"
            : "chatbubbles";
          return <Ionicons name={focused ? base : `${base}-outline`} size={size + 2} color={color} />;
        },
      })}
    >
      <Abas.Screen name="Inicio" component={Home} options={{ headerTitle: () => <Logo />, tabBarLabel: "Início" }} />
      <Abas.Screen name="Favoritos" component={Favoritos} options={{ headerTitle: () => <Logo /> }} />
      <Abas.Screen name="Assistente" component={Assistente} options={{ headerTitle: () => <Logo />, tabBarLabel: "Assistente" }} />
      <Abas.Screen name="Conta" component={Conta} options={{ headerTitle: () => <Logo />, tabBarLabel: "Conta" }} />
    </Abas.Navigator>
  );
}

function Rotas() {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#1b1511" }}>
        <ActivityIndicator size="large" color={cores.dourado} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#1b1511" }}>
      {usuario ? <FundoInterno /> : <FundoAuth />}
      <StatusBar style={usuario ? "dark" : "light"} />
      <NavigationContainer theme={tema}>
        {usuario ? (
          <Pilha.Navigator screenOptions={{ contentStyle: { backgroundColor: "transparent" } }}>
            <Pilha.Screen name="Principal" component={Principal} options={{ headerShown: false }} />
            <Pilha.Screen
              name="Conteudo"
              component={Conteudo}
              options={{
                title: "Passo a passo",
                headerBackTitle: "Voltar",
                headerTintColor: "#14110f",
                headerStyle: { backgroundColor: "#fff" },
              }}
            />
          </Pilha.Navigator>
        ) : (
          <Pilha.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }}>
            <Pilha.Screen name="Login" component={Login} />
            <Pilha.Screen name="Registro" component={Registro} />
            <Pilha.Screen name="EsqueciSenha" component={EsqueciSenha} />
          </Pilha.Navigator>
        )}
      </NavigationContainer>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Rotas />
      </AuthProvider>
    </SafeAreaProvider>
  );
}