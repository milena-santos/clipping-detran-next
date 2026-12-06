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

### Release versionada do Farol

O workflow **Product Release**, no repositório da API, publica uma única versão semântica para o back e o front. Ele espera um CI bem-sucedido para o commit atual da `main` de cada repositório. O CI de qualquer um dos dois pode disparar a conferência, e o workflow também roda a cada hora e pode ser reexecutado pelo GitHub Actions. Os deploys de staging e produção continuam acompanhando o CI de cada serviço.

A última release publicada nos dois repositórios é a base. O analisador do `semantic-release` lê os commits posteriores e usa a mudança de maior impacto.

| Mudança no histórico | Exemplo a partir de `v1.0.0` |
| -------------------- | ---------------------------- |
| `fix:` ou `perf:`    | `v1.0.1`                     |
| `feat:`              | `v1.1.0`                     |
| `BREAKING CHANGE:`   | `v2.0.0`                     |

Em merges por squash, use um título de commit que reflita o tipo da mudança. Se o analisador não encontrar mudanças que geram release, o workflow termina sem criar tag. Uma alteração só no back pode publicar a mesma nova versão nos dois repositórios, usando o SHA já validado do front.

Antes de publicar, a API registra os dois SHAs em um rascunho da release. Se a publicação for interrompida, o workflow retoma o rascunho com a mesma versão e só conclui o que falta. A tag de um commit publicado permanece fixa.

Configure `PRODUCT_RELEASE_TOKEN` como secret do repositório da API. Um token de escopo restrito aos dois repositórios precisa de **Contents: Read and write** e **Actions: Read**. Se cadastrar o mesmo secret no front, o CI do front avisa o coordenador assim que terminar. Com o secret apenas na API, a tarefa horária reconcilia a publicação. Para testar sem esperar o agendamento, use **Run workflow** em **Product Release** no repositório da API após os dois CIs passarem.
