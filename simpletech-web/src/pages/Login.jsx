import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import TelaAuth, { Campo } from "../TelaAuth.jsx";
import SugestoesEmail from "../SugestoesEmail.jsx";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      await login(email, senha);
      nav("/");
    } catch {
      setErro("E-mail ou senha incorretos. Confira e tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <TelaAuth>
      <form onSubmit={enviar}>
        <Campo id="email" icone="email" rotulo="E-mail" type="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <SugestoesEmail valor={email} onEscolher={setEmail} />
        <Campo id="senha" icone="senha" rotulo="Senha" type="password" required
          value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />

        <div className="links-auth">
          <Link to="/esqueci-senha">Esqueceu a senha?</Link>
          <Link to="/registro">Criar conta</Link>
        </div>

        {erro && <p role="alert" className="erro">{erro}</p>}

        <button className="btn-pilula" disabled={carregando}>
          {carregando ? "Entrando..." : "Login"}
        </button>
      </form>
      <p className="nota-auth">
        Coletamos apenas nome, e-mail e idade, conforme a LGPD. Uso 100% gratuito.
      </p>
    </TelaAuth>
  );
}