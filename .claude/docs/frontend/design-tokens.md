---
title: Frontend — Design tokens e tema
area: frontend
updated: 2026-08-12
---

## Visão geral

Duas camadas de cor, deliberadamente separadas: tokens **semânticos** de tema (`index.css`, consumidos via classes Tailwind) e a paleta de **dados** (`lib/tokens.ts`, hex puro em JS). Regra do projeto: nenhum hex solto fora de `lib/tokens.ts`.

## Por que duas camadas

- Cores armazenadas no banco (`user.color`, `product.color`) são hex — precisam existir como string JS.
- Recharts e `style={{ backgroundColor }}` inline também precisam de string, não de uma classe Tailwind.
- Tokens semânticos (`background`, `card`, `primary`, etc.) vivem em `index.css` como variáveis CSS e trocam de valor entre `:root` (claro) e `.dark` — não fazem sentido como constante JS.

## Cor de marca

**Indigo** (`--primary: oklch(0.58 0.21 264)` claro / `oklch(0.68 0.19 264)` escuro), definida em `app/src/index.css`. Ao renomear o boilerplate para outro projeto, troque esse par de valores e o `PALETTE.indigo` equivalente em `lib/tokens.ts` — ver seção "Renomeando" do `README.md` raiz.

## `lib/tokens.ts`

```ts
export const PALETTE = { indigo, blue, emerald, violet, purple, pink, rose, red, orange, amber, teal, cyan, slate, gray }
export const STATUS = { active, inactive, warning, danger, admin, editor, viewer }  // cores semânticas fixas
export const CHART_PALETTE = [...]      // ordem para séries de gráfico, lidera com indigo
export const PICKER_SWATCHES = [...]    // opções do seletor de cor nos formulários
export const DEFAULT_PICKER_COLOR = PALETTE.indigo
export function tint(color: string, percent = 12)  // color-mix(in oklch, color X%, transparent)
```

`tint()` gera fundo translúcido a partir de qualquer cor CSS válida — usado em `StatusBadge`, cards de KPI, indicadores de linha na tabela de produtos.

## Tema escuro por padrão

`components/theme-provider.tsx` tem `defaultTheme="dark"` — decisão intencional, ver `decisions/dark-mode-default.md`. O tema continua trocável (claro/escuro/sistema) via `useTheme()`/atalho `D`; "padrão escuro" não significa "só escuro".

## Prettier / Tailwind

`prettier-plugin-tailwindcss` ordena classes automaticamente; `cn` e `cva` são tratados como funções Tailwind na config (`.prettierrc`). Sempre use `cn()` (`lib/utils.ts`) para composição condicional de classes, nunca template strings manuais.
