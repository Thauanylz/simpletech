import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../auth.jsx";

export default function Conta() {
  const { logout, atualizarNome } = useAuth();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [idade, setIdade] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");

  const [mostrarExcluir, setMostrarExcluir] = useState(false);
  const [senha, setSenha] = useState("");
  const [excluindo, setExcluindo] = useState(false);
  const [erroExcluir, setErroExcluir] = useState("");

  useEffect(() => {
    api
      .get("/api/conta")
      .then((r) => {
        setNome(r.data.nome ?? "");
        setEmail(r.data.email ?? "");
        setIdade(r.data.idade != null ? String(r.data.idade) : "");
      })
      .catch(() => setErro("Não foi possível carregar seus dados agora."))
      .finally(() => setCarregando(false));
  }, []);

  async function salvar(e) {
    e.preventDefault();
    setErro("");
    setAviso("");
    if (!nome.trim()) return setErro("Digite o seu nome.");
    if (!/^\d{1,3}$/.test(idade.trim())) return setErro("Digite sua idade só com números.");
    setSalvando(true);
    try {
      const r = await api.post("/api/conta/atualizar", { nome: nome.trim(), idade: Number(idade.trim()) });
      if (typeof atualizarNome === "function") atualizarNome(r.data.nome);
      setAviso("Dados atualizados com sucesso.");
    } catch {
      setErro("Não foi possível salvar agora. Tente novamente em instantes.");
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(e) {
    e.preventDefault();
    setErroExcluir("");
    if (!senha) return setErroExcluir("Digite a sua senha para confirmar.");
    const certeza = window.confirm(
      "Excluir a conta? Seus dados e favoritos serão apagados e não poderão ser recuperados."
    );
    if (!certeza) return;
    setExcluindo(true);
    try {
      await api.post("/api/conta/excluir", { senha });
      logout();
    } catch (err) {
      if (err.response?.status === 400) setErroExcluir("Senha incorreta. Confira e tente de novo.");
      else setErroExcluir("Não foi possível excluir agora. Tente novamente em instantes.");
      setExcluindo(false);
    }
  }

  return (
    <>
      <h2 className="titulo-pagina">Minha conta</h2>

      <section className="cartao" aria-labelledby="meus-dados">
        <h3 id="meus-dados">Meus dados</h3>
        {carregando ? (
          <p className="aviso-pagina">Carregando...</p>
        ) : (
          <form onSubmit={salvar}>
            <label htmlFor="nome">Nome</label>
            <input id="nome" value={nome} maxLength={100} onChange={(e) => setNome(e.target.value)} />

            <label htmlFor="email">E-mail</label>
            <input id="email" value={email} disabled aria-describedby="nota-email" />
            <p id="nota-email" className="nota">O e-mail não pode ser alterado por aqui.</p>

            <label htmlFor="idade">Idade</label>
            <input id="idade" inputMode="numeric" maxLength={3} value={idade} onChange={(e) => setIdade(e.target.value)} />

            {erro && <p role="alert" className="erro-pagina">{erro}</p>}
            {aviso && <p role="status" className="aviso-pagina">{aviso}</p>}
            <div className="linha">
              <button className="btn" disabled={salvando}>{salvando ? "Salvando..." : "Salvar alterações"}</button>
            </div>
          </form>
        )}
      </section>

      <section className="cartao" aria-labelledby="direitos">
        <h3 id="direitos">Seus direitos (LGPD)</h3>
        <p>
          Coletamos só o necessário: nome, e-mail e idade. Você pode corrigir esses dados acima ou apagar a sua
          conta a qualquer momento.
        </p>

        {!mostrarExcluir ? (
          <div className="linha">
            <button type="button" className="btn-sec" onClick={() => setMostrarExcluir(true)}>
              Excluir minha conta
            </button>
          </div>
        ) : (
          <form onSubmit={excluir}>
            <p>Para confirmar, digite a sua senha. Esta ação apaga a conta e os favoritos e não pode ser desfeita.</p>
            <label htmlFor="senha-excluir">Sua senha</label>
            <input id="senha-excluir" type="password" autoComplete="current-password"
              value={senha} onChange={(e) => setSenha(e.target.value)} />
            {erroExcluir && <p role="alert" className="erro-pagina">{erroExcluir}</p>}
            <div className="linha">
              <button className="btn" disabled={excluindo}>{excluindo ? "Excluindo..." : "Confirmar exclusão"}</button>
              <button type="button" className="btn-sec"
                onClick={() => { setMostrarExcluir(false); setSenha(""); setErroExcluir(""); }}>
                Cancelar
              </button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}