# Roadmap

Uma parte por vez. A seguinte começa quando o critério da anterior passou. Índice da documentação: [system.md](system.md). O front só consome a API do `clipping-detran-api` — Token no header, sem cookie de sessão nesta versão. Contrato HTTP em `clipping-detran-api/docs/api.md`. Organização do código em [architecture.md](architecture.md); visual em [visual.md](visual.md); operação em [operations.md](operations.md).

Código plano: cliente HTTP único, pouca repetição, sem condicionais aninhadas. UI operacional (clipping desk), não landing. Codinome: **Farol**.

## Navegação (travada)

Shell autenticado = **sidebar** recolhível (não header cheio de botões). Conta (avatar → menu) na base da sidebar — **não** é item do `nav`.

| Item na sidebar     | Papel                                                       |
| ------------------- | ----------------------------------------------------------- |
| **Clipping do dia** | Leitura do relatório de **um** dia (feed)                   |
| **Visão geral**     | Intervalo de dias + **faixas** por menção (scan/volume)     |
| **Consultas**       | Ligar/desligar termos de busca                              |
| **Agendamento**     | Horários da coleta + **entrega por e-mail** (destinatários) |

| Fora da sidebar      | Papel                                                         |
| -------------------- | ------------------------------------------------------------- |
| **Conta** (`/conta`) | Identidade do operador (via menu do avatar). Sem item de nav. |

**Coleta agora** não é item de menu. É **CTA + painel de progresso na home do clipping**. Progresso fica no mesmo contexto da listagem.

Barra do dia: compacta (`◀ dia ▶` + contagem + chips; “Mais filtros” para resumo). Faixas kanban ficam na **Visão geral**, não competindo com o feed.

## Parte 1 — Setup

Projeto Next separado da API. Só estrutura e tooling.

- [x] Criar o app Next (App Router, TypeScript, Tailwind) em `clipping-detran-next`.
- [x] `NEXT_PUBLIC_API_URL`, `src/lib/env`, `src/lib/api` (`apiRequest` + erros) e `src/lib/auth` (token no `localStorage`).
- [x] Prettier + ESLint alinhados; pasta `docs/`.
- [x] `Dockerfile` (standalone) + `docker-compose.yml` do front; `NEXT_PUBLIC_API_URL` como build-arg.

Termina quando `npm run dev` sobe, `npm run build` e `npm run lint` passam, a imagem Docker builda, e ainda não há tela de produto — só placeholder.

## Parte 2 — Base visual

Tokens e casca da aplicação. Sem fluxos de negócio ainda.

- [x] Definir tokens CSS (fundo, superfície, texto, acento, status). Direção travada em [visual.md](visual.md): claro, cinza frio, grid na marca, Playfair no título e Plus Jakarta no resto.
- [x] Layout raiz autenticado: sidebar recolhível + conta na base. Login fora do shell.
- [x] Documentar a direção visual em `docs/visual.md` (cores, tipografia, referências, o que não fazer).

Termina quando a home autenticada (mesmo vazia) já carrega a identidade visual e o layout não quebra no mobile.

## Parte 3 — Login e sessão

Depende da parte 2. Conta continua nascendo só no servidor (`createsuperuser`); o front não tem registro.

- [x] Tela de login: usuário + senha → `POST /api/v1/auth/login/` → gravar token.
- [x] Olhinho no campo senha (mostrar / ocultar).
- [x] Credencial errada: feedback claro (401). Sem token: rotas de produto redirecionam para login.
- [x] Logout: `POST /api/v1/auth/logout/` + limpar token; voltar ao login.
- [x] Cliente HTTP manda `Authorization: Token …` em toda chamada autenticada.
- [x] “Lembrar de mim”: marcado → `localStorage`; desmarcado → `sessionStorage`.

Termina quando dá para logar, entrar numa rota protegida vazia, sair, e o logout invalida o token no servidor.

## Parte 4 — Clipping do dia

Depende da parte 3. Produto principal: matérias com a data indicada pelo Google. Rota da home / item **Clipping do dia** na sidebar. A busca manual aceita um dia até hoje. O progresso exibe a data solicitada e oferece acesso aos resultados completos da rodada, com a indicação das matérias sem data do Google.

- [x] Listagem via `GET /api/v1/articles/` com `clipping_on` = hoje civil em `America/Sao_Paulo` (o front envia a data; a API **não** defaulta sozinha — sem o param, lista todos os dias).
- [x] Card/linha: título, veículo, link, resumo ou estado (`pending` / `processing` / `completed` / `unavailable` / `failed`), datas.
- [x] Paginação. Empty state quando o dia não tem matérias (espaço reservado mentalmente para o CTA de coleta na parte 5).
- [x] Barra compacta de dia (`◀ ▶`, label, ir a data, contagem) + chips de menção; `summary_status` em “Mais filtros”.
- [x] Abrir em **Com menção** (`matched`); chips para **Todos**, **Sem menção**, **Não verificados**. Troca de filtro volta à página 1 e preserva o dia. Label de menção na linha quando o filtro não é só `matched`.
  - API **não** tem menção “parcial”: só `matched` / `not_matched` / `unverified` (+ `all`).
- [x] Feed: título link, bloco Resumo, meta de datas.

Termina quando o operador logado vê o clipping do dia real da API, pagina e entende o estado de cada resumo.

## Parte 4b — Visão geral (intervalo + faixas)

Depende da parte 4. Panorama por período; não substitui a leitura do dia.

- [x] Item **Visão geral** na sidebar (`/visao-geral`).
- [x] Intervalo `de` / `até` (teto **7 dias** no front: a API só filtra um `clipping_on` por request — agregação client-side).
- [x] Três faixas: Com menção / Sem menção / Não verificados, com **contagem** no header e cards compactos.

Termina quando o operador escolhe um intervalo curto e vê volume por menção sem Postman. (Range nativo na API fica fora / follow-up de contrato.)

## Parte 5 — Coleta agora e progresso

Depende da parte 4. **Não** entra na sidebar: CTA + progresso **na home do clipping**. A API já devolve 202 + poll; a UI não pode travar.

- [x] Selecionar um ou mais assuntos e iniciar a coleta na home com `POST /api/v1/collections/`, sem precisar configurar horário.
- [x] Acompanhar `GET /api/v1/collections/{id}/` até `phase=done`, lendo eventos incrementais.
- [x] Exibir busca, leitura e resumo sempre visíveis. Mostrar um indicador de carregamento na etapa atual, com a matéria e o tempo desde a última atualização. Mostrar os títulos dos resumos recentes, contagens e falhas.
- [x] Atualizar a listagem do dia ao concluir, mantendo o assunto de visualização e a seleção da rodada como controles distintos.

Termina quando o operador dispara a coleta na home, acompanha busca e resumo sem reload cego, e a lista reflete o resultado.

## Parte 6 — Consultas ativas

Depende da parte 3 (pode andar em paralelo com 4–5 depois do login). Item **Consultas** na sidebar — tela própria, não compete com o clipping.

- [x] Rota + item na sidebar (ícone + label; recolhida = só ícone).
- [x] Listar `GET /api/v1/search-queries/`.
- [x] Adicionar termo (`POST /api/v1/search-queries/` — API + form no front).
- [x] Ligar e desligar `active` com `PATCH /api/v1/search-queries/{id}/`.

Termina quando o operador liga/desliga um termo nessa tela e a próxima coleta da API respeita isso.

## Parte 6b — Assuntos e consultas agrupadas

Depende da Parte 6 e da etapa 9.7 do backend. **Assunto** é o nome que aparece para o operador, como Detran-MG ou IPVA. Cada assunto agrupa os termos usados nas buscas e na verificação de menção. Uma matéria pode aparecer em mais de um assunto com estados diferentes.

1. [x] **Organizar a tela de Consultas por assunto.** Mostrar cada grupo e seus termos. Permitir adicionar, ativar ou desativar consultas.
2. [x] **Criar um assunto.** Receber nome e recorte opcional, sugerir uma lista editável e salvar só após a confirmação. Permitir preencher os termos manualmente.
3. [x] **Selecionar o assunto no clipping.** Compartilhar a seleção entre **Clipping do dia** e **Visão geral**. Preservar o período e voltar à primeira página ao trocar de assunto.
4. [x] **Usar a classificação da API.** Mostrar os estados de menção do assunto selecionado e mensagens de erro em português.
5. [ ] **Validar o fluxo.** Criar e confirmar Detran-MG e IPVA, alternar entre os assuntos nas duas visões e conferir a diferença entre **Com menção** e **Todos os resultados**. Confirmar que uma matéria compartilhada pode ter estados diferentes.

## Parte 7 — Agendamento

Depende da parte 3. Item **Agendamento** na sidebar — até três horários diários, separados da coleta manual.

- [x] Rota + item na sidebar (ícone + label; recolhida = só ícone).
- [x] Ler `GET /api/v1/collection-schedule/` (`run_times` em relógio de `America/Sao_Paulo`).
- [x] Alterar com `PATCH` (gravar até três horários distintos ou limpar a lista).
- [x] Explicar que a coleta diária roda no servidor e que a busca manual continua disponível.

Termina quando o operador vê e altera os horários na tela e a API confirma a lista gravada.

### Parte 7b — Conta (identidade)

Depende da parte 3 e do endpoint de conta/senha no backend. **Não** entra na sidebar: acesso só pelo menu do avatar (acima de Sair).

E-mail cadastrado da conta ≠ destinatários da entrega do clipping.

1. [x] **Rota e entrada.** Criar `/conta`. No `UserMenu`, link **Conta** além de **Sair**.
2. [x] **Mostrar identidade.** Exibir usuário (leitura) e e-mail cadastrado editável, com copy de que não é a lista de envio do Excel.
3. [x] **Salvar identidade.** `PATCH /api/v1/auth/me/` para o e-mail; feedback de sucesso/erro; manter valores em caso de falha.
4. [x] **Trocar senha.** Formulário separado na Conta: senha atual, senha nova e confirmação. Validação de coincidência no cliente; olhinho nos três campos; `POST /api/v1/auth/me/password/`.
5. [x] **Feedback da senha.** Sucesso limpa os campos; senha atual errada ou regra rejeitada → mensagem em português sem derrubar a sessão; double-submit bloqueado.

Termina quando o operador abre Conta pelo avatar, altera o e-mail cadastrado e troca a senha com atual + nova + confirmação, sem mexer nos destinatários do Agendamento.

### Parte 7c — Entrega agendada por e-mail

Depende das etapas 10.2 e 10.3 do roadmap do backend e convive com a Parte 7b. Tudo na tela **Agendamento** (bloco abaixo dos horários). Destinatários são lista operacional, não o e-mail da Conta.

1. [ ] **Carregar entrega.** Ler da API: assuntos disponíveis, assuntos selecionados, **lista de destinatários**, flag **envio ativo/pausado**, horários já cobertos na Parte 7.
2. [ ] **Gerir destinatários.** Adicionar, editar e remover e-mails na lista. Não pré-preencher com o e-mail cadastrado da Conta (atalho “usar e-mail da conta” só se fizer sentido depois).
3. [ ] **Ligar / pausar envio.** Toggle global de entrega. Se ativo e lista vazia → aviso pedindo ao menos um destinatário. Horários e assuntos continuam válidos com envio pausado.
4. [ ] **Salvar.** Persistir assuntos, destinatários e flag; bloquear double-submit; preservar campos em erro; atualizar a UI com a resposta da API.
5. [ ] **Explicar.** Copy: Excel vai após coleta + resumos; **Buscar agora** na home permanece separado.
6. [ ] **Status da última entrega.** Quando a API expuser, mostrar última tentativa e falhas em português. **Entregue** só com confirmação da API. Resend fica no backend.
7. [ ] **Validar.** Rodada com novidades, sem novidades, falha de envio, pausa e lista com vários destinatários numa caixa de teste.

Termina quando o operador configura vários destinatários, pausa o envio e recebe (ou deixa de receber) o Excel conforme a flag — sem confundir com o e-mail da Conta.

## Parte 8 — Reprocessar um resumo

Depende da parte 4.

- [x] Gerar resumo pendente ou tentar novamente após uma falha no card da matéria.
- [x] Mostrar o carregamento, acompanhar `processing` pela API e exibir falhas no card.
- [x] Atualizar o card com o resumo e o status retornados. Manter `unavailable` sem ação de nova tentativa.

Termina quando o operador reprocessa uma matéria e vê o novo `summary` / `summary_status` vindos da API.

## Parte 9 — Acabamento da demo

Depende das partes 4–7 (8 opcional nesta entrega).

- [ ] Crédito discreto Marte Creative Works (login e/ou rodapé).
- [ ] Estados de erro de rede / 401 inesperado (relogin).
- [ ] Revisar copy em português (operador Detran, não jargão de startup).
- [ ] Smoke: login → clipping do dia → coleta na home com progresso → Consultas → Agendamento.

Termina quando a demo fecha o circuito do operador sem Postman e sem tela quebrada nos fluxos acima.

## Parte 10 — Download em Excel e ícones das fontes

### 10.1 — Download em Excel

Depende da etapa 10.1 do backend.

1. [ ] **Integrar o download.** Adicionar **Baixar Excel** no Clipping do dia e na Visão geral. Enviar pela API autenticada os filtros da visão atual, incluindo assunto, dia ou intervalo, menção e situação do resumo quando estiver disponível. O botão exporta todos os resultados filtrados, sem enviar a página atual da lista.
2. [ ] **Acompanhar a geração.** Mostrar que o Excel está sendo preparado, evitar cliques duplicados e iniciar o download quando o arquivo chegar. Se a geração falhar, informar em português e preservar os filtros para nova tentativa.
3. [ ] **Validar o arquivo e a interface.** Conferir em desktop e mobile se o download abre no Excel e inclui resultados de outras páginas da lista, com os resumos completos.

### 10.2 — Ícones das fontes

Depende da etapa 9.8 do backend.

- [x] Consumir o campo `source_icon` da API para mostrar o PNG validado ao lado do nome nos cartões e linhas. Exibir só o nome quando o campo vier vazio ou a imagem falhar.
- [x] Conferir visualmente, em desktop (1440 px) e mobile (390 px), matérias com e sem ícone no Clipping do dia e na Visão geral.

## Fora deste roadmap

- Cookie / sessão Django
- Cadastro público
- [ ] Deploy do front na VPS (Dokploy/host): `infra/` + Actions `ci` / `deploy` / `release` em `staging` → `main`
- Nome de marca definitivo além do codinome **Farol**
- Item “Coleta” na sidebar / histórico de rodadas (a demo não pede)
- Juntar Consultas + Agendamento num único “Configurações” (só se a sidebar ficar apertada depois)
- Item “Configurações” ou “Perfil” na sidebar (Conta fica no avatar; entrega fica no Agendamento)
