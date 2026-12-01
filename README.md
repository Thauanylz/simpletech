# SimpleTech

Plataforma **Web e Mobile** de aprendizagem e autonomia digital para pessoas com **50 anos ou mais**, com conteúdos passo a passo, favoritos e um **assistente de Inteligência Artificial**.

Projeto do **1º MVP Tópicos Integradores – Silver Economy** (Edital nº 02/2026) · UNINASSAU Aracaju · Análise e Desenvolvimento de Sistemas, 4º período · Orientação: Prof. Marcos Cesar.

## Equipe

| Integrante | Matrícula | Função |
|---|---|---|
| João Eduardo Freire Silva Souza | 16035607 | Líder / Product Owner / Desenvolvedor (Back-end, Web, Mobile e IA) |
| Arthur Alves de Sá Bispo | 16037514 | UX, Documentação e Pitch |
| Thauany Liziane da Silva Soares | 16036416 | Desenvolvedora (Back-end, Web, Mobile e IA) / UX, Documentação e Pitch |
| Paulo Henrique Meneses dos Santos | 16035503 | UX, Documentação e Pitch |

## Funcionalidades

- Cadastro, login (JWT) e **recuperação de senha por e-mail** (link de uso único, válido por 30 minutos).
- Conteúdos e tutoriais **passo a passo**, organizados por **categorias**, com **favoritos**.
- **Assistente de IA** (LLM via API), com entrada por voz e narração das respostas, sempre identificado como "Resposta gerada por IA".
- **Direitos do titular (LGPD):** tela *Minha conta* para editar nome e idade e excluir a conta.
- Sugestões de e-mail (`@gmail.com`, `@hotmail.com`, `@outlook.com`, `@icloud.com`) no login, cadastro e recuperação de senha.
- Interface para o público 50+: fontes grandes, alto contraste e navegação simples.

## Tecnologias (stack do edital, item 7.2)

| Camada | Tecnologia |
|---|---|
| Web | React 19, Vite, React Router, Axios |
| Mobile | React Native (Expo), React Navigation, Axios, Expo Secure Store, Expo Speech |
| Back-end | Java 21, Spring Boot 3.5, Spring Web, Spring Data JPA (Hibernate), Spring Security, Bean Validation |
| Banco de dados | PostgreSQL |
| IA | LLM (Google Gemini) chamado **somente pelo back-end** |
| Segurança | BCrypt para senhas, JWT stateless |

## Estrutura do repositório

```
simpletech/
├── api/                 # Back-end (Java / Spring Boot)
├── simpletech-web/      # Aplicação Web (React)
├── simpletech-mobile/   # Aplicativo Mobile (React Native / Expo)
└── docs/                # Arquitetura (MVC), banco de dados e decisões técnicas
```

## Documentação técnica

- [Arquitetura MVC e fluxo da IA](docs/arquitetura.md)
- [Modelo de dados (diagrama ER e normalização)](docs/banco-de-dados.md)

## Como executar

### Pré-requisitos
Java 21, Node.js (LTS), PostgreSQL com o banco `simpletech` criado e, para o mobile, o aplicativo Expo Go no celular (mesma rede Wi-Fi do computador).

### 1. Back-end
Crie o arquivo `api/src/main/resources/application-local.properties` (ele é ignorado pelo Git) com as credenciais do banco, o segredo do JWT, a chave da API de IA e, se quiser enviar e-mail real, as configurações SMTP. Depois:

```powershell
cd api
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

A API sobe em `http://localhost:8080`.

Propriedades de comportamento:

| Propriedade | Função |
|---|---|
| `ia.provedor` / `gemini.modelo` | Provedor e modelo de IA (usar o identificador de API do modelo) |
| `ia.limite-por-minuto` / `ia.timeout-segundos` | Limite de perguntas por usuário e tempo limite da chamada à IA |
| `email.modo` | `log` (imprime o link no console) ou `smtp` (envia e-mail de verdade) |
| `app.url-front` | Endereço do site usado no link de recuperação de senha |

### 2. Web
```powershell
cd simpletech-web
npm install
npm run dev
```
Acesse `http://localhost:5173`.

### 3. Mobile
Edite `simpletech-mobile/src/config.js` e coloque o IPv4 do computador em `API_URL` (por exemplo `http://192.168.0.10:8080`). Libere a porta 8080 no firewall do Windows. Depois:

```powershell
cd simpletech-mobile
npm install
npx expo start -c
```
Leia o QR Code com o Expo Go.

## Principais endpoints

| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| POST | `/api/auth/registro` | Cria uma conta | Não |
| POST | `/api/auth/login` | Entra e recebe o token JWT | Não |
| POST | `/api/auth/esqueci-senha` | Solicita o link de recuperação | Não |
| POST | `/api/auth/redefinir-senha` | Define nova senha com o token | Não |
| GET | `/api/conta` | Dados da conta | Sim |
| POST | `/api/conta/atualizar` | Edita nome e idade | Sim |
| POST | `/api/conta/excluir` | Exclui a conta (exige a senha) | Sim |
| POST | `/api/ia/assistente` | Pergunta ao assistente de IA | Sim |

Os endpoints de cadastro, login, conteúdos e favoritos estão nos respectivos controllers.

## Governança e LGPD

- `main` protegida; trabalho em branches `feature/...` integradas por Pull Request; commits no padrão `feat`, `fix` e `docs`.
- Quadro Kanban no GitHub Projects (Backlog, A fazer, Em andamento, Em revisão e Concluído).
- Coleta mínima de dados (nome, e-mail e idade); senhas somente com hash; chaves e credenciais fora do repositório.
- O usuário pode alterar ou excluir seus dados pela tela *Minha conta*.
- Dados de demonstração fictícios ou de pessoas que autorizaram o uso.
- A IA recusa temas médicos e financeiros, não recebe senhas nem documentos e é sempre identificada na interface.

## Licença e propriedade intelectual

Software desenvolvido pela equipe. Bibliotecas e ferramentas de terceiros são usadas conforme suas licenças.
