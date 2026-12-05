# Operação do frontend

## Desenvolvimento local

Node.js 22 e Yarn 1.22.22. API no ar (em geral `http://127.0.0.1:8000`) com CORS liberando a origem do Next.

```text
cp .env.example .env.local
yarn install --frozen-lockfile
yarn dev
```

`.env.local`:

| Variável              | Exemplo                 |
| --------------------- | ----------------------- |
| `NEXT_PUBLIC_API_URL` | `http://127.0.0.1:8000` |

Sem essa variável o client (`src/lib/env.ts`) falha de propósito. Valor sem barra final e sem `/api/v1`.

Smoke Docker local:

```text
docker compose -f infra/compose.web.yml up --build
```

## Scripts

| Comando              | Função                                |
| -------------------- | ------------------------------------- |
| `yarn dev`           | Next em desenvolvimento               |
| `yarn build`         | Build standalone                      |
| `yarn start`         | Serve o build                         |
| `yarn lint`          | ESLint                                |
| `yarn format`        | Prettier write                        |
| `yarn format:check`  | Prettier check                        |
| `yarn test`          | Vitest uma vez                        |
| `yarn test:coverage` | Vitest com cobertura                  |
| `yarn audit`         | Audit das dependencies                |
| `yarn verify`        | format + lint + audit high + coverage |

Husky + lint-staged formatam/lintam no commit. No CI, `HUSKY=0`.

## Sessão no browser

| Situação                   | Comportamento                                                 |
| -------------------------- | ------------------------------------------------------------- |
| Login com “Lembrar de mim” | Token em `localStorage`                                       |
| Login sem lembrar          | Token em `sessionStorage` (some ao fechar a aba)              |
| Logout                     | `POST …/auth/logout/` + limpa storage                         |
| Novo login (mesmo usuário) | API devolve o **mesmo** token (não derruba outra aba/Postman) |

Chaves: `clipping.token`, `clipping.username`. Detalhe do fluxo em [architecture.md](architecture.md).

## CI e Git

Branches de ambiente: `staging` e `main`. Feature abre PR **para `staging`**.

| Workflow                    | Quando                                                |
| --------------------------- | ----------------------------------------------------- |
| `auto-pr-staging.yml`       | Push em feature → PR para `staging`                   |
| `cleanup-merged-branch.yml` | Merge → apaga head (exceto `main`/`staging`)          |
| `ci.yml`                    | PR/push em `staging`/`main`: lint → test → build/GHCR |
| `deploy.yml`                | Após CI ok no push → Dokploy                          |
| `release.yml`               | Push em `main` → tag + GitHub Release                 |

Body do PR automático: `.github/pr-staging.template.yml`.

Deploy e Environments: [deployment.md](deployment.md). Checklist de secrets: `infra/env/*.github-environment.yaml`.

## Checklist rápido

1. API local com operador criado e `CORS_ALLOWED_ORIGINS` incluindo `http://localhost:3000` (ou a porta do `yarn dev`).
2. `.env.local` com a origem da API.
3. `yarn verify` verde antes de abrir PR.
4. Login → clipping do dia → coleta com progresso → Consultas → Agendamento.
