import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Icone, IconeCategoria } from "../Icones.jsx";

export default function Favoritos() {
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api.get("/api/favoritos").then((r) => setLista(r.data))
      .catch(() => setErro("Não foi possível carregar seus favoritos."))
      .finally(() => setCarregando(false));
  }, []);

  async function remover(id) {
    try {
      await api.delete(`/api/favoritos/${id}`);
      setLista(lista.filter((c) => c.id !== id));
    } catch {
      setErro("Não foi possível remover agora.");
    }
  }

  return (
    <>
      <h2 className="titulo-pagina">Meus favoritos</h2>
      {carregando && <p className="aviso-pagina">Carregando...</p>}
      {erro && <p role="alert" className="erro-pagina">{erro}</p>}
      {!carregando && !erro && lista.length === 0 && (
        <p className="aviso-pagina">
          Você ainda não salvou nenhum conteúdo. <Link to="/">Ver conteúdos</Link>
        </p>
      )}
      <ul className="lista">
        {lista.map((c) => (
          <li key={c.id} className="cartao">
            <span className="etiqueta">
              <IconeCategoria nome={c.categoria} /> {c.categoria}
            </span>
            <h3>{c.titulo}</h3>
            <p>{c.resumo}</p>
            <div className="linha">
              <Link className="btn" to={`/conteudo/${c.id}`}>
                Abrir <Icone nome="seta" />
              </Link>
              <button className="btn-sec" onClick={() => remover(c.id)}>Remover</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}