import { createContext, useContext, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("usuario"));
    } catch {
      return null;
    }
  });

  function salvarSessao(data) {
    localStorage.setItem("token", data.token);
    const u = { nome: data.nome };
    localStorage.setItem("usuario", JSON.stringify(u));
    setUsuario(u);
  }

  async function login(email, senha) {
    const { data } = await api.post("/api/auth/login", { email, senha });
    salvarSessao(data);
  }

  // LGPD: apenas nome, e-mail e idade (+ senha, enviada somente ao back-end)
  async function registrar(nome, email, idade, senha) {
    const { data } = await api.post("/api/auth/registro", {
      nome,
      email,
      idade: Number(idade),
      senha,
    });
    salvarSessao(data);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, registrar, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);