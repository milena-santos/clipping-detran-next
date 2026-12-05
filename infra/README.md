# Infraestrutura do frontend

O GitHub Actions constrói a imagem com o [Dockerfile](../Dockerfile) e publica no GHCR. O Dokploy usa uma **Application** com provedor Docker. O [guia de deploy](../docs/deployment.md) descreve branches, domínios, build e validação.

| Arquivo                                  | Papel                                                 |
| ---------------------------------------- | ----------------------------------------------------- |
| `compose.web.yml`                        | Build e execução pelo Docker Compose para smoke local |
| `env/dokploy.env.reference`              | Referência da URL pública da API por ambiente         |
| `env/staging.github-environment.yaml`    | Checklist do GitHub Environment `staging`             |
| `env/production.github-environment.yaml` | Checklist do GitHub Environment `production`          |
| `../.github/workflows/ci.yml`            | Jobs alinhados à API: `lint` → `test` → `build` (GHCR) |
| `../.github/workflows/deploy.yml`        | Após CI ok no push → Dokploy `application.deploy`     |

## Branches e PR

Push em feature → **PR automático para `staging`** (body em `.github/pr-staging.template.yml`) → merge dispara deploy stg e apaga a branch (exceto `main`/`staging`) → **PR `staging` → `main`** → prod.
