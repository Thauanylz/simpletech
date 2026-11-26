import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import TelaAuth, { Campo } from "../TelaAuth.jsx";
import SugestoesEmail from "../SugestoesEmail.jsx";

export default function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      await api.post("/api/auth/esqueci-senha", { email: email.trim() });
      setEnviado(true);
    } catch {
      setErro("Não foi possível enviar agora. Tente novamente em instantes.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <TelaAuth titulo="Recuperar senha">
      {enviado ? (
        <div className="msg-auth" role="status">
          <p>
            Se este e-mail estiver cadastrado, enviamos as instruções para criar uma nova senha.
            O link vale por 30 minutos.
          </p>
          <div className="links-auth">
            <Link to="/login">Voltar para o login</Link>
          </div>
        </div>
      ) : (
        <form onSubmit={enviar} noValidate>
          <p className="msg-auth">Digite o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.</p>
          <Campo
            id="email"
            icone="email"
            rotulo="E-mail"
            type="email"
            placeholder="E-mail"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <SugestoesEmail valor={email} onEscolher={setEmail} />
          {erro && <p role="alert" className="msg-auth msg-erro">{erro}</p>}
          <button className="btn-pilula" disabled={enviando || !email.trim()}>
            {enviando ? "Enviando..." : "Enviar link"}
          </button>
          <div className="links-auth">
            <Link to="/login">Voltar para o login</Link>
          </div>
        </form>
      )}
    </TelaAuth>
  );
}