import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { falar, pararFala } from "../speech";
import { Icone } from "../Icones.jsx";

export default function Conteudo() {
  const { id } = useParams();
  const [c, setC] = useState(null);
  const [favorito, setFavorito] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api.get(`/api/conteudos/${id}`).then((r) => setC(r.data))
      .catch(() => setErro("Não foi possível abrir este conteúdo."));
    api.get("/api/favoritos")
      .then((r) => setFavorito(r.data.some((f) => String(f.id) === String(id))))
      .catch(() => {});
    return pararFala;
  }, [id]);

  async function alternarFavorito() {
    try {
      if (favorito) await api.delete(`/api/favoritos/${id}`);
      else await api.post(`/api/favoritos/${id}`);
      setFavorito(!favorito);
    } catch {
      setErro("Não foi possível atualizar seus favoritos.");
    }
  }

  function narrar() {
    const texto =
      `${c.titulo}. ${c.resumo}. ` +
      (c.passos || []).map((p, i) => `Passo ${i + 1}. ${p}`).join(". ");
    falar(texto);
  }

  if (erro) {
    return (
      <>
        <Link to="/" className="voltar"><Icone nome="voltar" /> Voltar</Link>
        <p role="alert" className="erro-pagina">{erro}</p>
      </>
    );
  }
  if (!c) return <p className="aviso-pagina">Carregando...</p>;

  return (
    <article className="conteudo">
      <aside className="conteudo-lado">
        <Link to="/" className="voltar"><Icone nome="voltar" /> Voltar</Link>
        <span className="lado-cat">{c.categoria}</span>
      </aside>

      <div className="conteudo-corpo">
        <h2 className="titulo-pagina">{c.titulo}</h2>
        <p className="resumo">{c.resumo}</p>

        <div className="linha">
          <button className="btn" onClick={narrar}>
            <Icone nome="ouvir" /> Ouvir
          </button>
          <button className="btn" onClick={pararFala}>
            <Icone nome="parar" /> Parar áudio
          </button>
          <button className="btn-sec" onClick={alternarFavorito} aria-pressed={favorito}>
            <Icone nome="favoritos" preenchido={favorito} />
            {favorito ? " Nos favoritos" : " Salvar nos favoritos"}
          </button>
        </div>

        <ol className="passos">
          {(c.passos || []).map((p, i) => <li key={i}>{p}</li>)}
        </ol>
      </div>
    </article>
  );
}