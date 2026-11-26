import { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { api, aoSessaoExpirar, definirToken } from "./api";

const AuthContext = createContext(null);

async function guardar(chave, valor) {
  try { await SecureStore.setItemAsync(chave, valor); } catch {}
}
async function ler(chave) {
  try { return await SecureStore.getItemAsync(chave); } catch { return null; }
}
async function apagar(chave) {
  try { await SecureStore.deleteItemAsync(chave); } catch {}
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  async function sair() {
    definirToken(null);
    await apagar("token");
    await apagar("nome");
    setUsuario(null);
  }

  useEffect(() => {
    aoSessaoExpirar(sair);
    (async () => {
      const t = await ler("token");
      const n = await ler("nome");
      if (t) {
        definirToken(t);
        setUsuario({ nome: n || "" });
      }
      setCarregando(false);
    })();
  }, []);

  async function iniciarSessao(dados) {
    const t = dados.token ?? dados.accessToken ?? dados.jwt;
    const n = dados.nome ?? dados.usuario?.nome ?? "";
    if (!t) throw new Error("sem token");
    definirToken(t);
    await guardar("token", t);
    await guardar("nome", n);
    setUsuario({ nome: n });
  }

  async function login(email, senha) {
    const r = await api.post("/api/auth/login", { email: email.trim(), senha });
    await iniciarSessao(r.data);
  }

  async function registrar(nome, email, idade, senha) {
    const r = await api.post("/api/auth/registro", {
      nome: nome.trim(),
      email: email.trim(),
      idade: Number(idade),
      senha,
    });
    if (r.data && (r.data.token || r.data.accessToken || r.data.jwt)) {
      await iniciarSessao(r.data);
    } else {
      await login(email, senha);
    }
  }

  // Atualiza o nome mostrado no app depois de editar os dados da conta
  async function atualizarNome(nome) {
    await guardar("nome", nome);
    setUsuario((u) => ({ ...u, nome }));
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, login, registrar, sair, atualizarNome }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);