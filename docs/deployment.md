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

O GitHub Actions valida formatação, lint, audit, cobertura e build. Push em feature abre PR automático para `staging` (body em `.github/pr-staging.template.yml`); merge apaga a branch da feature (nunca `main`/`staging`). Em pushes para `staging` ou `main`, publica a imagem no GHCR e chama o Dokploy após o sucesso do CI.

Após o CI publicar a imagem de `staging`, ele abre ou reaproveita o PR de `staging` para `main`. O merge inicia o CI de produção. Quando ele publica a imagem de `main`, os workflows de Release e Deploy são disparados.

Para habilitar a abertura automática do PR, configure o secret `PROMOTION_PR_TOKEN` com um token restrito ao repositório, leitura de conteúdo e escrita de pull requests. O workflow também aceita `GITHUB_TOKEN` quando o repositório permite que o GitHub Actions crie PRs.

### Versão da release

O arquivo `VERSION` guarda a versão do produto no formato `MAJOR.MINOR.PATCH`, sem prefixo. Em uma entrega conjunta, atualize o arquivo com o mesmo valor nos repositórios do back e do front antes da promoção para `main`. A primeira versão semântica usa `1.0.0`.

- **PATCH**, como `1.0.1`, para correções compatíveis.
- **MINOR**, como `1.1.0`, para funcionalidades compatíveis.
- **MAJOR**, como `2.0.0`, para mudanças incompatíveis no contrato público.

Depois que o CI de `main` publica a imagem, o workflow cria a tag `vMAJOR.MINOR.PATCH` e a GitHub Release com notas geradas, no commit validado pelo CI. Uma versão já vinculada a outro commit exige um incremento em `VERSION`. As tags da imagem `:main` e do SHA continuam servindo ao deploy e à identificação do build.
