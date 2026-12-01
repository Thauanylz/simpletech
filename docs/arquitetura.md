# Arquitetura do back-end (MVC)

O back-end em **Java / Spring Boot** segue o padrão **MVC** com separação explícita de camadas: **Model** (entidades JPA/Hibernate), **View/DTO** (objetos de entrada e saída da API), **Controller**, **Service** e **Repository**.

## Camadas

```mermaid
flowchart LR
    C["Clientes<br/>Web (React) e Mobile (React Native)"] -->|"HTTP + JSON<br/>Bearer JWT"| CT

    subgraph API["Back-end Spring Boot"]
        direction LR
        CT["Controller<br/>recebe e valida a requisição"] --> SV["Service<br/>regras de negócio"]
        CT -. "usa" .- DTO["DTO (View)<br/>entrada e saída da API"]
        SV --> RP["Repository<br/>Spring Data JPA"]
        RP --> MD["Model<br/>entidades (Hibernate)"]
        SV --> IA["ProvedorIa<br/>cliente do LLM"]
        SV --> EM["EnviadorEmail<br/>log ou SMTP"]
    end

    MD --> DB[("PostgreSQL")]
    IA -->|"API"| LLM["Google Gemini"]
    EM --> SMTP["Servidor SMTP"]
```

| Camada | Responsabilidade |
|---|---|
| **Controller** | Expõe os endpoints REST, valida a entrada (Bean Validation) e devolve DTOs. Não contém regra de negócio. |
| **DTO (View)** | Define o formato de entrada e saída. A API nunca devolve entidades diretamente, o que evita expor campos como `senha_hash`. |
| **Service** | Regras de negócio: recuperação de senha, gerenciamento da conta, integração com a IA, limite de uso. |
| **Repository** | Acesso ao banco com Spring Data JPA e Hibernate. |
| **Model** | Entidades mapeadas para as tabelas do PostgreSQL. |

## Segurança

- Senhas com **BCrypt**; autenticação **stateless** com **JWT** (Spring Security).
- Chaves da IA, segredo do JWT e senhas ficam em `application-local.properties` (ignorado pelo Git) ou variáveis de ambiente, nunca no repositório nem nos front-ends.
- Tokens de recuperação de senha são aleatórios (32 bytes), guardados apenas como **hash SHA-256**, de uso único e válidos por 30 minutos. A resposta é a mesma quando o e-mail existe ou não, para não revelar quais contas existem.
- Exclusão de conta exige a senha atual.

## Fluxo da funcionalidade de IA (`POST /api/ia/assistente`)

```mermaid
sequenceDiagram
    actor U as Usuário 50+
    participant F as Web / Mobile
    participant C as Controller de IA
    participant S as IaService
    participant P as ProvedorIa
    participant L as Gemini (LLM)

    U->>F: digita ou fala a dúvida
    F->>F: filtra dados sensíveis (senha, CPF, cartão)
    F->>C: POST /api/ia/assistente (JWT)
    C->>S: encaminha a mensagem
    S->>S: limite de perguntas por usuário
    S->>S: bloqueia dados sensíveis
    loop até 2 tentativas, com tempo limite
        S->>P: instruções + mensagem
        P->>L: chamada à API
        L-->>P: JSON com resposta e passos
        P-->>S: texto bruto
        S->>S: valida o formato JSON
    end
    S-->>C: resposta e passos
    C-->>F: resposta e passos
    F-->>U: exibe "Resposta gerada por IA" e permite ouvir
```

**Salvaguardas implementadas:** a chave do provedor fica só no back-end; limite de perguntas por usuário por minuto (HTTP 429); filtro de dados sensíveis no cliente e no servidor; tempo limite e até 2 tentativas; validação do formato JSON; instruções ao modelo para responder em até 3 frases simples, não inventar dados e recusar temas médicos e financeiros; mensagem amigável quando a IA está indisponível, sem afetar o restante do aplicativo.

## Decisões técnicas

| Decisão | Motivo |
|---|---|
| Mesma API para Web e Mobile | Garante os mesmos conteúdos e funcionalidades nas duas plataformas (item 7.1 do edital). |
| IA somente no back-end | Protege a chave de acesso e permite aplicar limites, filtros e validação em um único ponto. |
| `EnviadorEmail` como interface (log e SMTP) | Permite testar a recuperação de senha sem enviar e-mails reais e trocar o provedor sem alterar o Service. |
| Tokens guardados como hash | Um vazamento do banco não expõe links de recuperação válidos. |
