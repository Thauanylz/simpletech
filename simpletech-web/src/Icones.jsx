const CAMINHOS = {
  inicio: (
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
    </>
  ),
  favoritos: (
    <path d="m12 3.8 2.5 5.1 5.6.8-4.1 4 1 5.6L12 16.6 7 19.3l1-5.6-4.1-4 5.6-.8L12 3.8z" />
  ),
  assistente: (
    <>
      <path d="M20.5 12a8 8 0 0 1-11.7 7.1L4 20.5l1.4-4.4A8 8 0 1 1 20.5 12z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
    </>
  ),
  sair: (
    <>
      <path d="M4.5 12h13" />
      <path d="m13 7 5 5-5 5" />
    </>
  ),
  pesquisar: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  seta: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  voltar: (
    <>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </>
  ),
  ouvir: (
    <>
      <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6" />
    </>
  ),
  parar: <rect x="6.5" y="6.5" width="11" height="11" rx="2" />,
  celular: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.2" />
      <path d="M11 18.5h2" />
    </>
  ),
  whatsapp: (
    <path d="M20 11.5a8 8 0 0 1-11.7 7L4 20l1.5-4.2A8 8 0 1 1 20 11.5z" />
  ),
  internet: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  seguranca: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6L12 3z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
};

export function Icone({ nome, preenchido = false }) {
  return (
    <svg className={`icone${preenchido ? " cheio" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      {CAMINHOS[nome]}
    </svg>
  );
}

function nomeDoIcone(categoria = "") {
  const n = categoria.toLowerCase();
  if (n.includes("celular")) return "celular";
  if (n.includes("whatsapp")) return "whatsapp";
  if (n.includes("internet")) return "internet";
  if (n.includes("seguran")) return "seguranca";
  return null;
}

/** Ícone da categoria (celular, WhatsApp, internet, segurança). Não mostra nada se não houver. */
export function IconeCategoria({ nome }) {
  const icone = nomeDoIcone(nome);
  return icone ? <Icone nome={icone} /> : null;
}