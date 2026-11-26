// Provedores de e-mail sugeridos
export const DOMINIOS = [
  "gmail.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
];

export default function SugestoesEmail({ valor, onEscolher }) {
  const texto = (valor || "").trim();
  if (!texto) return null;

  const pos = texto.indexOf("@");
  if (pos === 0) return null;

  const usuario = pos === -1 ? texto : texto.slice(0, pos);
  const parcial = pos === -1 ? "" : texto.slice(pos + 1).toLowerCase();
  const lista = DOMINIOS.filter((d) => d.startsWith(parcial) && d !== parcial);
  if (lista.length === 0) return null;

  return (
    <div className="sugestoes-email" role="group" aria-label="Sugestões de e-mail">
      {lista.map((d) => (
        <button type="button" key={d} className="sugestao-email" onClick={() => onEscolher(`${usuario}@${d}`)}>
          @{d}
        </button>
      ))}
    </div>
  );
}