# Infra — front (`clipping-detran-next`)

| Path | Papel |
|------|--------|
| `compose.web.yml` | Application Docker no Dokploy (`web-stg` / `web-prod`) |
| `env/dokploy.env.reference` | Envs de runtime no painel Dokploy |
| `env/*.github-environment.yaml` | Secrets/vars do Actions (`DOKPLOY_*`) |
| `../.github/workflows/ci.yml` | PR/`push` em `staging`/`main` → lint, build, GHCR |
| `../.github/workflows/deploy.yml` | Após CI ok no push → Dokploy `application.deploy` |

## Branches e PR

- Feature → **PR para `staging`** (CI em `.github/workflows/ci.yml`, base `staging` / `main`)
- Merge em `staging` → deploy stg (porta 3001)
- **PR `staging` → `main`** → deploy prod (porta 3002)

Push em `feat/*` não dispara deploy. Default do repo: `main`.
