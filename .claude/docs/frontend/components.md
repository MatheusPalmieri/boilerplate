---
title: Frontend — Componentes
area: frontend
updated: 2026-08-12
---

## Visão geral

Três camadas de componentes: **shadcn/ui** (primitivos genéricos, não editar à mão — regenerar via `bunx shadcn add`), **componentes de CRUD** (`components/crud/`, autorais deste boilerplate, reutilizados por Usuários e Produtos) e **primitivos de gráfico** (`components/charts.tsx`).

## shadcn/ui (`components/ui/`)

Config em `components.json` (style `radix-luma`, base color `neutral`). Componentes instalados: `alert-dialog`, `badge`, `button`, `checkbox`, `dialog`, `dropdown-menu`, `error-state` (custom, não é do registry — ver abaixo), `input`, `label`, `popover`, `select`, `separator`, `sheet`, `skeleton`, `sonner`, `table`, `tooltip`. Para adicionar mais: `bunx shadcn add <nome>` de dentro de `app/`.

`ui/error-state.tsx` **não é** um componente shadcn padrão — é um wrapper próprio do projeto (ícone + mensagem + botão "Tentar novamente"), usado em todo estado de erro de query (`isError` do TanStack Query).

## Componentes de CRUD (`components/crud/`)

### `DataTable.tsx` — `<DataTable>` + `<TablePagination>`

Tabela genérica com colunas configuráveis. Usada por `pages/Users` e `pages/Products` — **não crie uma tabela nova do zero**; se uma página precisar de uma coluna/comportamento que `DataTable` não suporta, estenda o componente em vez de duplicá-lo.

```tsx
interface DataTableColumn<T> {
  key: string
  header: string
  render: (item: T) => ReactNode
  className?: string
}

<DataTable
  columns={columns}              // DataTableColumn<T>[]
  data={data?.data ?? []}
  getRowId={(item) => item.id}
  isLoading={isLoading}
  isError={isError}
  onRetry={() => refetch()}
  emptyMessage={<>...</>}        // ReactNode, não só string
  rowActions={(item) => <>...</>} // botões de editar/excluir por linha
/>
```

Estados prontos: loading (6 linhas skeleton, configurável via `skeletonRows`), erro (`ErrorState`), vazio (`emptyMessage` centralizado).

`<TablePagination page limit total onPageChange />` — renderiza "Anterior/Próxima" + contador; **retorna `null` se `total <= limit`** (não precisa checar isso no componente pai).

### `StatusBadge.tsx`

Badge de status genérico — bolinha colorida + rótulo, cor customizável via prop `color` (hex). Usado para função/status de usuário e status de produto. Fundo é o `tint()` da cor (ver `design-tokens.md`).

```tsx
<StatusBadge label="Ativo" color={STATUS.active} />
```

### `components/forms/FormModal.tsx`

Casca padrão de modais com formulário: `Dialog` + título + `<form>` + footer (Cancelar / submit com estado de loading). O botão de submit fica no footer, fora do `<form>`, associado via `form={formId}`.

```tsx
<FormModal open onClose={...} title="Novo usuário" formId="user-form" onSubmit={onSubmit} isPending={isPending}>
  {/* campos do formulário */}
</FormModal>
```

## Primitivos de gráfico (`components/charts.tsx` + `lib/charts.ts`)

Separados em dois arquivos para não misturar exports de componentes com exports de valores (regra `react-refresh/only-export-components`):

**`components/charts.tsx`** (componentes):
- `StatCard` — card de KPI (label, value, `hint`/`delta`/`trend`, ícone com fundo do accent, `delay` de animação de entrada)
- `ChartCard` — wrapper de gráfico (título, subtítulo, `action` opcional, `delay`)
- `ChartTooltip` — tooltip customizado para recharts, usa tokens de tema (`bg-popover`)
- `SegmentedControl<T>` — grupo de botões com pílula ativa (usado em Configurações para trocar tema)

**`lib/charts.ts`** (constantes/formatadores, sem JSX):
- Reexporta `CHART_PALETTE` e `PALETTE` (como `CHART_COLORS`) de `lib/tokens.ts`
- `fmtBRL` / `fmtBRLk` / `fmtCompact` / `fmtNum` — formatadores pt-BR
- `axisTick` / `gridStroke` — estilo de eixos recharts com tokens do tema

## Formatadores (`lib/format.ts`)

`formatCurrency`, `formatCurrencyCompact`, `formatNumberCompact`, `formatDate`, `formatDateTime`, `relativeTime`, `formatMonthLabel`, `initials`. Todos pt-BR (`toLocaleString("pt-BR", ...)`).
