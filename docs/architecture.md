# Arquitetura do frontend

Um app Next.js standalone. O browser fala só com a API via `fetch` e `Authorization: Token …`. Não há BFF nem proxy de API nesta versão.

| Camada             | Papel                                                           |
| ------------------ | --------------------------------------------------------------- |
| `src/app`          | Rotas (App Router). Login fora do shell; produto sob `(app)`.   |
| `src/components`   | UI de tela e shell (sidebar, formulários, cards, progresso).    |
| `src/lib/api`      | Cliente HTTP, erros e um módulo por recurso da API.             |
| `src/lib/auth`     | Token e username em `localStorage` / `sessionStorage`.          |
| `src/lib/articles` | Filtros, rótulos e texto de eventos da coleta (puro, testável). |
| `src/lib/dates`    | Dia civil em São Paulo.                                         |
| `src/lib/env`      | `NEXT_PUBLIC_API_URL` obrigatória.                              |

## Rotas

| Rota           | Auth | Papel                                                |
| -------------- | ---- | ---------------------------------------------------- |
| `/login`       | Não  | Entrada; redireciona se já houver token.             |
| `/`            | Sim  | Clipping do dia + coleta manual.                     |
| `/visao-geral` | Sim  | Intervalo + faixas por menção.                       |
| `/consultas`   | Sim  | Assuntos e termos de busca.                          |
| `/agendamento` | Sim  | Horários; entrega por e-mail (Parte 7c).             |
| `/conta`       | Sim  | Identidade (`GET`/`PATCH auth/me/`; menu do avatar). |

`src/lib/api/me.ts` lê/atualiza o perfil e troca a senha (`POST auth/me/password/`).

`(app)/layout.tsx` envolve produto com `RequireAuth` + `AppShell`. Sem token → `/login`.

## Auth

```mermaid
sequenceDiagram
    participant UI
    participant Storage
    participant API

    UI->>API: POST /api/v1/auth/login/
    API-->>UI: token
    UI->>Storage: writeSession (local ou session)
    UI->>API: GET/PATCH … Authorization Token
    UI->>API: POST /api/v1/auth/logout/
    UI->>Storage: clearToken
```

- Login reutiliza o token existente no servidor (não gira a cada login).
- Logout apaga o token corrente na API e limpa o storage.
- “Lembrar de mim” ligado → `localStorage`; desligado → `sessionStorage` (some ao fechar a aba).
- Chaves: `clipping.token`, `clipping.username`. Evento `clipping-auth` sincroniza o shell.

## Cliente HTTP

`apiRequest` em `src/lib/api/client.ts` monta a URL com `apiBaseUrl()`, JSON e o header Token quando há sessão. Erros viram `ApiError` (`status` + corpo). Módulos por recurso (`articles`, `collections`, `search-queries`, `subjects`, `collection-schedule`, `auth`) não repetem `fetch`.

## Fluxo do clipping do dia

```mermaid
sequenceDiagram
    participant Home
    participant API
    participant Worker

    Home->>API: GET /articles/?date=…
    API-->>Home: página de matérias
    Home->>API: POST /collections/
    API-->>Home: 202 + job id
    loop poll
        Home->>API: GET progresso do job
        API-->>Home: phase + events
    end
    Note over Worker: coleta e resumo no Celery
    Home->>API: GET /articles/?date=… (lista atualizada)
```

Coleta manual e progresso ficam na home. Agendamento só configura horários no servidor.

## O que esta versão faz

- Login / logout com Token; rotas de produto protegidas no cliente.
- Conta (`/conta`): username, e-mail cadastrado e troca de senha.
- Clipping do dia, visão geral, consultas (assuntos/termos) e agendamento de horários.
- Disparo de coleta com painel de progresso (fases e eventos).
- Menção e status de resumo em português; ícone de fonte quando a API manda `source_icon`.

## O que fica para depois

- Entrega multi-destinatário no Agendamento — [roadmap.md](roadmap.md) 7c.
- Download Excel nas listagens.
- Cookie / sessão Django; cadastro público; BFF.
