# Deploy do frontend

O frontend serve o Farol via Next.js standalone. A API recebe as buscas e mantém os dados, a agenda e os resumos.

| Ambiente | Branch    | Serviço no Dokploy |
| -------- | --------- | ------------------ |
| Staging  | `staging` | `web-stg`          |
| Produção | `main`    | `web-prod`         |

## Configuração no Dokploy

1. Use **Application** com o provedor **Docker**. Aponte para `ghcr.io/milena-santos/clipping-detran-next:staging` ou `:main`, conforme o ambiente. Cadastre acesso de leitura no Dokploy se o pacote for privado. [Provedores do Dokploy](https://docs.dokploy.com/docs/core/providers)
2. No **GitHub Environment** `staging` ou `production`, configure a variável `NEXT_PUBLIC_API_URL` com a origem HTTPS real da API do mesmo ambiente, sem `/api/v1`. Uma mudança nessa variável exige novo build. Configure também os secrets `DOKPLOY_URL`, `DOKPLOY_TOKEN` e `DOKPLOY_SERVICE_ID` da Application correspondente.
3. Aponte o domínio HTTPS do front para a porta interna **3000**. Cadastre essa origem completa em `CORS_ALLOWED_ORIGINS` no backend do mesmo ambiente.
4. Confirme que `/login` abre, que a aba Rede mostra chamadas para a API esperada e que uma conta do ambiente consegue entrar. Teste Agenda, Consultas e Visão geral.

Nos arquivos de referência, `NEXT_PUBLIC_API_URL` fica vazia até que o endereço real esteja definido. Para publicar, configure DNS e TLS e use a origem HTTPS da API. Enquanto isso, é possível validar localmente com `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` e `docker compose -f infra/compose.web.yml up --build`. A porta desse Compose é local por padrão.

O GitHub Actions valida formatação, lint, audit, cobertura e build. Push em feature abre PR automático para `staging` (body em `.github/pr-staging.template.yml`); merge apaga a branch da feature (nunca `main`/`staging`). Em pushes para `staging` ou `main`, publica a imagem no GHCR e chama o Dokploy após o sucesso do CI. Push em `main` gera GitHub Release (`release.yml`, tag `vYYYY.MM.DD.<sha7>`).
