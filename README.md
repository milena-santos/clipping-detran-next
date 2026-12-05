# Farol (`clipping-detran-next`)

Frontend do clipping diário do Detran-MG. Consome a API `clipping-detran-api` com Token no header.

A especificação começa em [docs/system.md](docs/system.md). Ordem de construção: [docs/roadmap.md](docs/roadmap.md). Dev local, scripts e CI: [docs/operations.md](docs/operations.md). Deploy: [docs/deployment.md](docs/deployment.md).

## Desenvolvimento

Node.js 22 e Yarn 1.22.22. Copie `.env.example` para `.env.local` e aponte a origem da API.

```bash
yarn install --frozen-lockfile
yarn dev
```

`yarn verify` roda o mesmo conjunto do CI (format, lint, audit high, testes com cobertura).
