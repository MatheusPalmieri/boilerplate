---
title: Domínio — Produto
area: domain
updated: 2026-08-12
---

## Visão geral

Segunda entidade de exemplo do boilerplate — representa um item de catálogo/estoque. Schema em `api/src/db/schema.ts`, tabela `products`.

## Campos

| Campo | Tipo PG | Nullable | Default | Notas |
|---|---|---|---|---|
| `id` | uuid PK | não | `gen_random_uuid()` | |
| `name` | varchar(255) | não | — | |
| `sku` | varchar(100) | não | — | único entre produtos **não excluídos** (ver Regras) |
| `category` | varchar(100) | não | — | texto livre; UI restringe às opções de `PRODUCT_CATEGORIES` (`app/src/types/entities.ts`), mas o backend não valida enum — qualquer string é aceita |
| `price` | numeric(12,2) | não | `0` | armazenado como string decimal (padrão Drizzle/Postgres para `numeric`) |
| `stock` | integer | não | `0` | estoque < 5 é sinalizado como "baixo" na UI e contado em `lowStockProducts` no dashboard |
| `color` | varchar(7) | não | `#6366f1` | hex, usado como indicador visual na tabela |
| `active` | boolean | não | `true` | produto inativo continua no catálogo mas não deveria ser vendido (regra de negócio da aplicação consumidora, não imposta pela API) |
| `deleted_at` | timestamp | sim | — | soft delete |
| `created_at` | timestamp | não | `now()` | |
| `updated_at` | timestamp | não | `now()` (auto-update) | |

## Regras

- **SKU único, mas reciclável** — mesmo padrão do e-mail de `User`: índice parcial `products_sku_active_unique` (`WHERE deleted_at IS NULL`). Conflito retorna `409`.
- **Sem PATCH dedicado de status** — diferente de `User`, o campo `active` é editado junto com o restante no `PUT` geral (não há endpoint `/products/:id/active`). Se um caso de uso futuro precisar de toggle rápido, siga o padrão de `PATCH /users/:id/status` como referência.
- **Categoria é texto livre no banco** — não existe enum/FK de categoria. `PRODUCT_CATEGORIES` no frontend é apenas uma lista de sugestões para o `<Select>` do formulário e para o filtro da listagem.

## Onde é usado

- Backend: `api/src/routes/products.ts`, agregado em `api/src/routes/dashboard.ts` (total, estoque baixo, valor total em estoque, últimos cadastrados).
- Frontend: `app/src/pages/Products/index.tsx` (CRUD completo), `app/src/pages/Dashboard/index.tsx`.
