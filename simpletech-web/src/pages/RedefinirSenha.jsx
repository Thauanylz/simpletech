import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import TelaAuth, { Campo } from "../TelaAuth.jsx";

export default function RedefinirSenha() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [senha, setSenha] = useState("");
  const [confirma, setConfirma] = useState("");
  const [erro, setErro] = useState("");
  const [pronto, setPronto] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function salvar(e) {
    e.preventDefault();
    setErro("");
    if (senha.length < 8) return setErro("A senha precisa ter pelo menos 8 caracteres.");
    if (senha !== confirma) return setErro("As senhas não são iguais.");
    setEnviando(true);
    try {
      await api.post("/api/auth/redefinir-senha", { token, novaSenha: senha });
      setPronto(true);
    } catch (err) {
      if (err.response?.status === 400) {
        setErro("Este link é inválido ou já expirou. Peça um novo link.");
      } else {
        setErro("Não foi possível salvar agora. Tente novamente em instantes.");
      }
    } finally {
      setEnviando(false);
    }
  }

  if (!token) {
    return (
      <TelaAuth titulo="Nova senha">
        <p className="msg-auth msg-erro" role="alert">Link inválido. Peça um novo link de recuperação.</p>
        <div className="links-auth"><Link to="/esqueci-senha">Pedir novo link</Link></div>
      </TelaAuth>
    );
  }

  return (
    <TelaAuth titulo="Nova senha">
      {pronto ? (
        <div className="msg-auth" role="status">
          <p>Senha alterada com sucesso! Agora você já pode entrar.</p>
          <div className="links-auth"><Link to="/login">Ir para o login</Link></div>
        </div>
      ) : (
        <form onSubmit={salvar} noValidate>
          <Campo id="senha" icone="senha" rotulo="Nova senha" type="password" placeholder="Nova senha (mín. 8)"
            autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
          <Campo id="confirma" icone="senha" rotulo="Repita a nova senha" type="password" placeholder="Repita a nova senha"
            autoComplete="new-password" value={confirma} onChange={(e) => setConfirma(e.target.value)} required />
          {erro && <p role="alert" className="msg-auth msg-erro">{erro}</p>}
          <button className="btn-pilula" disabled={enviando}>{enviando ? "Salvando..." : "Salvar nova senha"}</button>
          <div className="links-auth"><Link to="/login">Voltar para o login</Link></div>
        </form>
      )}
    </TelaAuth>
  );
}