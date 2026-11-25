const ICONES = {
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  senha: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  nome: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  idade: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M9 3v4M15 3v4" />
    </>
  ),
};

export function Campo({ id, icone, rotulo, ...props }) {
  return (
    <div className="campo">
      <label htmlFor={id} className="sr-only">{rotulo}</label>
      <svg className="campo-icone" viewBox="0 0 24 24" aria-hidden="true">
        {ICONES[icone]}
      </svg>
      <input id={id} placeholder={rotulo} {...props} />
    </div>
  );
}

export default function TelaAuth({ titulo, children }) {
  return (
    <div className="fundo-auth">
      <section className="painel-auth">
        <h1 className="marca">
          Simple<strong>Tech</strong>
          <span className="marca-icone" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14z" />
            </svg>
          </span>
        </h1>
        {titulo && <h2 className="titulo-auth">{titulo}</h2>}
        {children}
      </section>
    </div>
  );
}