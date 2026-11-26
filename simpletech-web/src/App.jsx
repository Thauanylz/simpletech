import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import { Icone } from "./Icones.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import Conta from "./pages/Conta.jsx";
import Home from "./pages/Home.jsx";
import Conteudo from "./pages/Conteudo.jsx";
import Favoritos from "./pages/Favoritos.jsx";
import Assistente from "./pages/Assistente.jsx";
import EsqueciSenha from "./pages/EsqueciSenha.jsx";
import RedefinirSenha from "./pages/RedefinirSenha.jsx";

export default function App() {
  const { usuario, logout } = useAuth();

  // Visitante: só login, cadastro e recuperação de senha, em tela cheia, com a foto de fundo
  if (!usuario) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/esqueci-senha" element={<EsqueciSenha />} />
        <Route path="/redefinir-senha" element={<RedefinirSenha />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Usuário logado: parte interna do site
  return (
    <div className="app-interno">
      <a href="#conteudo" className="pular">Pular para o conteúdo</a>

      <header className="topo">
        <h1 className="logo">
          Simple<strong>Tech</strong>
          <span className="logo-ponto" aria-hidden="true" />
        </h1>
        <nav aria-label="Menu principal">
          <NavLink to="/" end className="nav-link">
            <Icone nome="inicio" /> Início
          </NavLink>
          <NavLink to="/favoritos" className="nav-link">
            <Icone nome="favoritos" /> Favoritos
          </NavLink>
          <NavLink to="/assistente" className="nav-link">
            <Icone nome="assistente" /> Assistente
          </NavLink>
          <NavLink to="/conta" className="nav-link">
            <Icone nome="seguranca" /> Minha conta
          </NavLink>
          <button className="nav-link" onClick={logout}>
            <Icone nome="sair" /> Sair
          </button>
        </nav>
      </header>

      <main id="conteudo" className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/conteudo/:id" element={<Conteudo />} />
          <Route path="/favoritos" element={<Favoritos />} />
          <Route path="/assistente" element={<Assistente />} />
          <Route path="/conta" element={<Conta />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="rodape">
        SimpleTech — tecnologia simples, com segurança. Coletamos apenas nome,
        e-mail e idade, conforme a LGPD. Uso 100% gratuito.
      </footer>
    </div>
  );
}