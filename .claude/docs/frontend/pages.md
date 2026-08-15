---
title: Frontend — Páginas, rotas e dados
area: frontend
updated: 2026-08-12
---

## Visão geral

SPA com React Router DOM v7 (`createBrowserRouter` + `RouterProvider`). Todas as rotas ficam sob `AppLayout`. Cada página é um chunk separado via `React.lazy()` — ver `App.tsx`.

## Roteador (`App.tsx`)

```tsx
const Dashboard = lazy(() => import("@/pages/Dashboard").then((m) => ({ default: m.Dashboard })))
// idem Users, Products, Settings

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "users", element: <Users /> },
      { path: "products", element: <Products /> },
      { path: "settings", element: <Settings /> },
    ],
  },
])
```

Páginas usam export nomeado (`export function Users()`), por isso o `.then((m) => ({ default: m.X }))` ao importar. Ao adicionar uma página nova (manual ou via skill `/new-entity`), siga o mesmo padrão e lembre de também atualizar `components/layout/nav.ts`.

Vite (`vite.config.ts`) já separa vendors estáveis em chunks próprios (`recharts`, `query`, `react-vendor`) via `manualChunks` — não precisa mexer nisso ao adicionar páginas novas, o code-splitting por rota já cuida do resto.

## Rotas

| Path | Componente | Conteúdo |
|---|---|---|
| `/` | `pages/Dashboard/index.tsx` | KPIs + gráficos agregando Usuários e Produtos |
| `/users` | `pages/Users/index.tsx` | CRUD completo de usuários |
| `/products` | `pages/Products/index.tsx` | CRUD completo de produtos |
| `/settings` | `pages/Settings/index.tsx` | Tema, perfil (placeholder), sobre |

## Setup global (`main.tsx`)

```tsx
<QueryClientProvider client={queryClient}>   {/* staleTime 30s, retry 1 */}
  <ThemeProvider>                             {/* defaultTheme="dark" */}
    <App />
    <Toaster richColors position="top-right" /> {/* sonner */}
  </ThemeProvider>
</QueryClientProvider>
```

## Cliente API (`lib/api.ts`)

Wrapper fino sobre `fetch`. Lança `Error` com `body.message` do backend em respostas não-2xx. `BASE_URL` via `VITE_API_URL` (default `http://localhost:3001`). Namespaces: `api.users.*`, `api.products.*`, `api.dashboard.summary()`.

## Hooks TanStack Query (`lib/queries.ts`)

Todos seguem o mesmo padrão: `useQuery`/`useMutation` + `keys.<entidade>.*` (query key factory) + toast `sonner` em sucesso/erro das mutations.

| Hook | Tipo | Descrição |
|---|---|---|
| `useUsers(params)` | query | lista paginada, `keepPreviousData` (evita flash entre páginas) |
| `useCreateUser()` / `useUpdateUser()` / `useDeleteUser()` | mutation | invalidam `keys.users.all` + `keys.dashboard.all` |
| `useUpdateUserStatus()` | mutation | idem, chama `PATCH /users/:id/status` |
| `useProducts(params)` | query | idem `useUsers`, filtros próprios |
| `useCreateProduct()` / `useUpdateProduct()` / `useDeleteProduct()` | mutation | idem |
| `useDashboardSummary()` | query | sem parâmetros |

## Página de Usuários (`pages/Users/`)

- Estado local: `page`, `search` (sem debounce — busca dispara a cada tecla; considerar debounce se a base crescer), `filterRole`, `filterStatus`, `creating`/`editing`/`deleting`.
- Tabela via `DataTable` genérico (ver `frontend/components.md`) com colunas: avatar+nome/e-mail, função (`StatusBadge`), status (badge clicável que chama `useUpdateUserStatus` — toggle inline sem abrir modal), data de criação.
- Modal único (`UserModal`) serve criação e edição — `defaultValues` presente = modo edição.
- Cor do avatar escolhida em um seletor de swatches (`PICKER_SWATCHES`, ver `frontend/design-tokens.md`).

## Página de Produtos (`pages/Products/`)

- Mesmo esqueleto de Usuários. Colunas: nome+SKU (com indicador de cor), categoria, preço (`formatCurrency`), estoque (destacado em vermelho se `< 5`), status ativo/inativo.
- Filtro por categoria usa `PRODUCT_CATEGORIES` (`types/entities.ts`) — lista fixa no frontend, backend aceita qualquer string (ver `domain/product.md`).

## Dashboard (`pages/Dashboard/`)

Alimentado por `useDashboardSummary()`. Layout:
- 4 `StatCard` (Usuários, Usuários ativos, Produtos, Estoque baixo).
- `AreaChart` (recharts) — novos usuários, últimos 6 meses (`signupTrend`).
- `PieChart` donut — usuários por função.
- Duas listas "recentes" (usuários, produtos) com link para a página cheia.

## Configurações (`pages/Settings/`)

Três seções: Aparência (`SegmentedControl` de `components/charts.tsx` para trocar tema), Perfil (campos de exemplo, desabilitados — é um placeholder para plugar autenticação real), Sobre (versão/stack, estático).

## Zod schemas

Não há arquivo central de schemas reutilizados (`lib/schemas.ts` é um stub vazio de propósito — ver comentário no arquivo). Cada página define seu próprio schema Zod inline (`Users/index.tsx`, `Products/index.tsx`), pois os campos de formulário não se repetem entre entidades. Só centralize um schema em `lib/schemas.ts` se ele passar a ser usado por mais de um lugar.
