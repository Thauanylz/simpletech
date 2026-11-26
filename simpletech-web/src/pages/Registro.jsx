import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import TelaAuth, { Campo } from "../TelaAuth.jsx";
import SugestoesEmail from "../SugestoesEmail.jsx";

export default function Registro() {
  const { registrar } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ nome: "", email: "", idade: "", senha: "" });
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const mudar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      await registrar(f.nome, f.email, f.idade, f.senha);
      nav("/");
    } catch (err) {
      setErro(
        err.response?.status === 409
          ? "Este e-mail já está cadastrado."
          : "Não foi possível criar a conta agora. Tente novamente."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <TelaAuth titulo="Criar conta">
      <form onSubmit={enviar}>
        <Campo id="nome" icone="nome" rotulo="Nome" required
          value={f.nome} onChange={mudar("nome")} autoComplete="name" />
        <Campo id="email" icone="email" rotulo="E-mail" type="email" required
          value={f.email} onChange={mudar("email")} autoComplete="email" />
        <SugestoesEmail valor={f.email} onEscolher={(email) => setF({ ...f, email })} />
        <Campo id="idade" icone="idade" rotulo="Idade" type="number" min="1" max="120" required
          value={f.idade} onChange={mudar("idade")} />
        <Campo id="senha" icone="senha" rotulo="Senha (mínimo 8 caracteres)" type="password"
          minLength={8} required value={f.senha} onChange={mudar("senha")} autoComplete="new-password" />

        <div className="links-auth">
          <span>Já tem conta?</span>
          <Link to="/login">Entrar</Link>
        </div>

        {erro && <p role="alert" className="erro">{erro}</p>}

        <button className="btn-pilula" disabled={carregando}>
          {carregando ? "Criando..." : "Criar conta"}
        </button>
      </form>
      <p className="nota-auth">
        Pedimos apenas o necessário: nome, e-mail e idade. Você pode pedir a
        alteração ou exclusão dos seus dados quando quiser.
      </p>
    </TelaAuth>
  );
}