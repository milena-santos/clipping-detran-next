# Farol — frontend

Interface do operador do clipping diário do Detran-MG. Codinome **Farol**. O navegador só consome a API `clipping-detran-api` (Token no header). Conta nasce no servidor (`createsuperuser`); não há registro no front.

## Documentos

| Assunto                                      | Onde está                          |
| -------------------------------------------- | ---------------------------------- |
| Pastas, rotas, auth e fluxo com a API        | [architecture.md](architecture.md) |
| Tokens visuais, tipografia e o que não fazer | [visual.md](visual.md)             |
| Dev local, scripts, CI e sessão              | [operations.md](operations.md)     |
| Staging / produção no Dokploy                | [deployment.md](deployment.md)     |
| Partes e critério de pronto                  | [roadmap.md](roadmap.md)           |
| Contrato HTTP (repo da API)                  | `clipping-detran-api/docs/api.md`  |

## Objetivo

Dar ao operador uma mesa de clipping: ler o dia, disparar coleta, acompanhar progresso, ligar termos, agendar horários e (em seguida) configurar entrega por e-mail — sem Postman no dia a dia.

## Datas da busca e do clipping

Em **Buscar agora**, a pessoa seleciona os assuntos e o dia. O calendário começa em hoje no fuso de São Paulo, aceita hoje ou datas anteriores e envia o dia como `requested_date`. O progresso mostra o dia solicitado.

| Na interface                         | Campo ou filtro                    | Comportamento                                                           |
| ------------------------------------ | ---------------------------------- | ----------------------------------------------------------------------- |
| Clipping do dia                      | `clipping_on`                      | Mostra as matérias que a API associa ao dia selecionado.                |
| Visão geral                          | `clipping_on` por dia do intervalo | Reúne os dias selecionados e mostra cada matéria uma vez.               |
| Data do clipping                     | `search_result_date`               | Dia de publicação ou atualização indicado na busca.                     |
| Descoberta                           | `first_discovered_at`              | Momento em que o Farol encontrou a matéria pela primeira vez.           |
| Ver todos os resultados desta rodada | `collection_job_id`                | Mostra também as matérias marcadas como **Sem data indicada na busca**. |

Ao pesquisar em 5 de dezembro por 29 de novembro, a pessoa pode ver a primeira descoberta em **5 de dezembro** e a matéria no clipping de **29 de novembro**. O backend determina o dia do clipping. A interface apresenta a resposta e usa o calendário de São Paulo para exibição e navegação.

## Decisões fechadas

- Next.js App Router + React no cliente para dados autenticados; sem cookie de sessão Django nesta versão.
- Shell = sidebar recolhível. Conta fica no menu do avatar, não no `nav`.
- Dia civil e rótulos de data: fuso `America/Sao_Paulo` (`src/lib/dates`).
- `NEXT_PUBLIC_API_URL` é origem sem `/api/v1` e entra no **build** da imagem.
- Yarn 1.22.22, Node 22, Vitest, Prettier + ESLint.

## Ordem de construção

Partes e dependências: [roadmap.md](roadmap.md). Backend equivalente: `clipping-detran-api/docs/system.md`.
