# Farol

Frontend do clipping. O navegador consome a API `clipping-detran-api`.

## Desenvolvimento

Use Node.js 22 e Yarn 1.22.22. Copie `.env.example` para `.env.local` e ajuste a origem da API local.

```bash
yarn install --frozen-lockfile
yarn dev
```

Use `yarn verify` para rodar as verificações do CI. O [guia de deploy](docs/deployment.md) descreve como publicar staging e produção no Dokploy.
