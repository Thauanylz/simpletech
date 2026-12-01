# Modelo de dados (PostgreSQL)

Banco relacional **normalizado**, acessado pelo back-end via JPA/Hibernate.

## Diagrama entidade-relacionamento

```mermaid
erDiagram
    CATEGORIAS ||--o{ CONTEUDOS : "classifica"
    CONTEUDOS ||--o{ CONTEUDO_PASSOS : "possui"
    USUARIOS ||--o{ FAVORITOS : "salva"
    CONTEUDOS ||--o{ FAVORITOS : "é salvo em"
    USUARIOS ||--o{ TOKENS_RECUPERACAO : "solicita"

    CATEGORIAS {
        bigint id PK
        varchar nome
    }
    CONTEUDOS {
        bigint id PK
        varchar titulo
        varchar resumo
        bigint categoria_id FK
    }
    CONTEUDO_PASSOS {
        bigint conteudo_id FK
        int ordem
        varchar passo
    }
    USUARIOS {
        bigint id PK
        varchar nome
        varchar email
        int idade
        varchar senha_hash
    }
    FAVORITOS {
        bigint usuario_id FK
        bigint conteudo_id FK
    }
    TOKENS_RECUPERACAO {
        bigint id PK
        bigint usuario_id FK
        varchar token_hash
        timestamptz expira_em
        boolean usado
    }
```

## Tabelas

| Tabela | Descrição |
|---|---|
| `usuarios` | Contas da plataforma. A senha é guardada somente como hash (BCrypt). |
| `categorias` | Categorias de conteúdo (celular, aplicativos, comunicação digital, segurança e outras). |
| `conteudos` | Tutoriais, cada um ligado a uma categoria. |
| `conteudo_passos` | Passos de cada tutorial, na ordem de exibição (`ordem`). |
| `favoritos` | Tabela associativa entre usuários e conteúdos (relação N:N). |
| `tokens_recuperacao` | Tokens de recuperação de senha: apenas o hash, validade e indicação de uso. |

## Relacionamentos

| Relação | Cardinalidade |
|---|---|
| Categoria → Conteúdos | 1 para N |
| Conteúdo → Passos | 1 para N |
| Usuário ↔ Conteúdo (favoritos) | N para N, resolvida pela tabela `favoritos` |
| Usuário → Tokens de recuperação | 1 para N |

## Normalização

- **1ª forma normal (1FN):** todos os atributos são atômicos. Os passos de um tutorial não ficam em uma coluna de lista; ficam em linhas de `conteudo_passos`, com `ordem`.
- **2ª forma normal (2FN):** nas tabelas de chave composta (`favoritos` e `conteudo_passos`), os atributos dependem da chave inteira. `favoritos` só contém as duas chaves estrangeiras.
- **3ª forma normal (3FN):** não há dependências transitivas. O nome da categoria fica em `categorias` e é referenciado por `categoria_id`, sem repetição em cada conteúdo. Os dados de segurança de recuperação ficam em tabela própria, e não em `usuarios`.

## Integridade e segurança

- Chaves estrangeiras garantem que não existam favoritos, passos ou tokens órfãos.
- A exclusão de conta remove primeiro os tokens do usuário e depois o usuário (direito ao esquecimento, LGPD).
- Dados pessoais armazenados: apenas nome, e-mail e idade. Não há dados bancários.
- `senha_hash` e `token_hash` nunca saem da API.
