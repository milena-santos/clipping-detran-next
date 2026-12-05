# Direção visual

UI operacional (mesa de clipping), não landing. Tema **claro**, cinza frio, acento petróleo. Tokens em `src/app/globals.css`; tipografia via `next/font` em `src/app/layout.tsx`.

## Tipografia

| Uso            | Família           | Onde                        |
| -------------- | ----------------- | --------------------------- |
| Título / marca | Playfair Display  | `.font-display`, logo Farol |
| Corpo e UI     | Plus Jakarta Sans | `body`, formulários, nav    |

Não usar Inter, Roboto, Arial nem stack de sistema como face principal.

## Cores (`:root`)

| Token           | Valor     | Uso                         |
| --------------- | --------- | --------------------------- |
| `--bg`          | `#f0f2f5` | Fundo da página             |
| `--surface`     | `#ffffff` | Painéis, inputs             |
| `--surface-2`   | `#e8ebf0` | Hover / item ativo          |
| `--border`      | `#d8dde5` | Bordas                      |
| `--text`        | `#1a2332` | Texto principal             |
| `--text-muted`  | `#5c6570` | Secundário                  |
| `--accent`      | `#2c5f6e` | CTA, foco                   |
| `--accent-fg`   | `#ffffff` | Texto sobre acento          |
| `--status-ok`   | `#3d7a55` | Sucesso                     |
| `--status-warn` | `#a67c3d` | Atenção                     |
| `--status-bad`  | `#a34b4b` | Erro                        |
| `--grid-line`   | 7% text   | Grade de fundo (`.bg-grid`) |
| `--radius`      | `6px`     | Cantos                      |

No Tailwind 4 os mesmos valores entram como `--color-*` via `@theme inline` (`bg-surface`, `text-text-muted`, etc.).

## Composição

- Sidebar recolhível; conteúdo em coluna única por tela.
- Um trabalho por seção: um título, uma frase de apoio quando precisar.
- Cards só quando há interação agrupada; evitar card no “hero” da tela.
- Ícones SVG locais em `src/components/icons.tsx` (16px), sem lib de ícones.

## O que não fazer

- Dark mode nesta versão.
- Roxo / glow / pills `rounded-full` em massa / sombra em camadas.
- Empilhar stats, chips e CTAs competindo no primeiro viewport de uma tela.
- Trocar a paleta sem atualizar este arquivo e o `globals.css` juntos.
