import { useRef, useState, useEffect } from "react";
import { api } from "../api";
import { falar, ouvir, pararFala } from "../speech";

const MAX = 500;
// Evita enviar dados sensíveis ao provedor de IA
const SENSIVEL = /(senha|password|cpf|cart[aã]o|c[oó]digo de seguran[cç]a|cvv|token)\s*(é|e|:|=)?\s*\S*\d/i;

export default function Assistente() {
  const [texto, setTexto] = useState("");
  const [msgs, setMsgs] = useState([
    {
      de: "ia",
      resposta:
        "Olá! Sou o assistente de inteligência artificial do SimpleTech. Pergunte como usar o celular, aplicativos ou como se proteger de golpes.",
      passos: [],
    },
  ]);
  const [enviando, setEnviando] = useState(false);
  const [gravando, setGravando] = useState(false);
  const [erro, setErro] = useState("");
  const fim = useRef(null);

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  useEffect(() => pararFala, []);

  async function enviar(e) {
    e?.preventDefault();
    const mensagem = texto.trim();
    if (!mensagem || enviando) return;

    if (SENSIVEL.test(mensagem)) {
      setErro("Por segurança, não digite senhas, números de cartão ou outros dados pessoais aqui.");
      return;
    }

    setErro("");
    setMsgs((m) => [...m, { de: "eu", resposta: mensagem }]);
    setTexto("");
    setEnviando(true);

    try {
      const { data } = await api.post("/api/ia/assistente", { mensagem });
      setMsgs((m) => [...m, { de: "ia", resposta: data.resposta, passos: data.passos || [] }]);
    } catch (err) {
      setErro(
        err.response?.status === 429
          ? "Você fez muitas perguntas em pouco tempo. Aguarde um instante e tente de novo."
          : "O assistente não está disponível agora. Você pode continuar usando os conteúdos do SimpleTech e tentar de novo mais tarde."
      );
    } finally {
      setEnviando(false);
    }
  }

  function gravar() {
    setErro("");
    const ok = ouvir(
      (t) => setTexto(t.slice(0, MAX)),
      () => setGravando(false)
    );
    if (!ok) setErro("Seu navegador não permite falar com o assistente. Digite sua pergunta.");
    else setGravando(true);
  }

  function narrar(m) {
    falar([m.resposta, ...(m.passos || []).map((p, i) => `Passo ${i + 1}. ${p}`)].join(". "));
  }

  return (
    <section>
      <h2>Assistente de IA</h2>
      <p className="nota">
        As respostas são geradas por Inteligência Artificial e podem conter erros.
        O assistente só ajuda com tecnologia — não dá orientação médica ou financeira.
      </p>

      <div className="chat" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`balao ${m.de}`}>
            {m.de === "ia" && <span className="etiqueta">🤖 Resposta gerada por IA</span>}
            <p>{m.resposta}</p>
            {m.passos?.length > 0 && (
              <ol className="passos">
                {m.passos.map((p, j) => <li key={j}>{p}</li>)}
              </ol>
            )}
            {m.de === "ia" && (
              <button className="btn-sec" onClick={() => narrar(m)}>🔊 Ouvir</button>
            )}
          </div>
        ))}
        {enviando && <div className="balao ia"><p>Pensando...</p></div>}
        <div ref={fim} />
      </div>

      {erro && <p role="alert" className="erro">{erro}</p>}

      <form onSubmit={enviar} className="linha">
        <label htmlFor="pergunta" className="sr-only">Sua pergunta</label>
        <input id="pergunta" value={texto} maxLength={MAX}
          placeholder="Ex.: Como faço uma chamada de vídeo pelo celular?"
          onChange={(e) => setTexto(e.target.value)} />
        <button type="button" className="btn-sec" onClick={gravar} disabled={gravando}>
          {gravando ? "🎙️ Ouvindo..." : "🎙️ Falar"}
        </button>
        <button className="btn" disabled={enviando || !texto.trim()}>Enviar</button>
      </form>
    </section>
  );
}