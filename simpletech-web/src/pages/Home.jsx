import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth.jsx";
import { Icone, IconeCategoria } from "../Icones.jsx";

export default function Home() {
  const { usuario } = useAuth();
  const [categorias, setCategorias] = useState([]);
  const [conteudos, setConteudos] = useState([]);
  const [categoria, setCategoria] = useState("");
  const [busca, setBusca] = useState("");
  const [termo, setTermo] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api.get("/api/categorias").then((r) => setCategorias(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setCarregando(true);
    setErro("");
    api
      .get("/api/conteudos", {
        params: { categoria: categoria || undefined, busca: termo || undefined },
      })
      .then((r) => setConteudos(r.data))
      .catch(() => setErro("Não foi possível carregar os conteúdos agora."))
      .finally(() => setCarregando(false));
  }, [categoria, termo]);

  function pesquisar(e) {
    e.preventDefault();
    setTermo(busca.trim());
  }

  return (
    <>
      <h2 className="titulo-pagina">Olá, {usuario?.nome}! O que você quer aprender hoje?</h2>

      <form onSubmit={pesquisar} role="search" className="linha">
        <label htmlFor="busca" className="sr-only">Pesquisar conteúdos</label>
        <input
          id="busca"
          type="search"
          placeholder="Ex.: chamada de vídeo"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button className="btn">
          <Icone nome="pesquisar" /> Pesquisar
        </button>
      </form>

      <div className="filtros" role="group" aria-label="Categorias">
        <button
          className={`chip ${categoria === "" ? "ativo" : ""}`}
          onClick={() => setCategoria("")}
        >
          Todas
        </button>
        {categorias.map((c) => (
          <button
            key={c.id}
            className={`chip ${categoria === String(c.id) ? "ativo" : ""}`}
            onClick={() => setCategoria(String(c.id))}
          >
            <IconeCategoria nome={c.nome} /> {c.nome}
          </button>
        ))}
      </div>

      {carregando && <p className="aviso-pagina">Carregando...</p>}
      {erro && <p role="alert" className="erro-pagina">{erro}</p>}
      {!carregando && !erro && conteudos.length === 0 && (
        <p className="aviso-pagina">Nenhum conteúdo encontrado.</p>
      )}

      <ul className="lista">
        {conteudos.map((c) => (
          <li key={c.id} className="cartao">
            <span className="etiqueta">
              <IconeCategoria nome={c.categoria} /> {c.categoria}
            </span>
            <h3>{c.titulo}</h3>
            <p>{c.resumo}</p>
            <Link className="btn" to={`/conteudo/${c.id}`}>
              Ver passo a passo <Icone nome="seta" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}