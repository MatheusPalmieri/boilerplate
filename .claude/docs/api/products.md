---
title: API — Produtos
area: api
updated: 2026-08-12
---

## Visão geral

Handlers em `api/src/routes/products.ts`, plugin Elysia com prefixo `/products`. Mesmo padrão de `users` (paginação, busca, soft delete), com conflito de SKU em vez de e-mail e sem endpoint de status dedicado.

## Contrato

| Método | Path | Descrição |
|---|---|---|
| GET | `/products` | Lista paginada, com busca e filtro |
| GET | `/products/:id` | Busca por id |
| POST | `/products` | Cria |
| PUT | `/products/:id` | Edita |
| DELETE | `/products/:id` | Soft delete |

### `GET /products`

Query params (todos opcionais):

| Param | Tipo | Efeito |
|---|---|---|
| `page` | string→number | padrão `1` |
| `limit` | string→number | padrão `10`, máximo `100` |
| `search` | string | `ILIKE` em `name` **ou** `sku` |
| `category` | string | filtro exato |
| `active` | `"true" \| "false"` | filtro exato |

Sempre filtra `deleted_at IS NULL`. Ordena por `created_at DESC`.

Resposta:

```json
{ "data": [ { "id": "uuid", "name": "...", "sku": "ELE-1234", "category": "Eletrônicos", "price": "199.90", "stock": 12, "color": "#6366f1", "active": true, "createdAt": "...", "updatedAt": "..." } ], "total": 20, "page": 1, "limit": 10 }
```

`price` é serializado como string (tipo `numeric` do Postgres via Drizzle) — o frontend converte com `Number(price)` antes de formatar (`lib/format.ts#formatCurrency`).

### `GET /products/:id`

`404 { message: "Produto não encontrado" }` se não existir/excluído.

### `POST /products`

Body:

```json
{ "name": "Fone Bluetooth", "sku": "ELE-1234", "category": "Eletrônicos", "price": 199.9, "stock": 12, "color": "#6366f1", "active": true }
```

- `name`, `sku`, `category` — obrigatórios, `minLength: 1`.
- `price`, `stock` — obrigatórios, `number` (preço aceita decimal, estoque é tratado como inteiro pelo frontend mas a rota não valida `t.Integer` — considerar essa validação ao endurecer para produção).
- `color` — opcional, default `#6366f1`.
- `active` — opcional, default `true`.

Erros: `409 { message: "Já existe um produto com este SKU" }` se o SKU já pertencer a um produto ativo.

### `PUT /products/:id`

Mesmo body do POST. `404` se não existir/excluído. `409` no mesmo caso de SKU duplicado.

### `DELETE /products/:id`

Soft delete. Resposta: `{ "success": true }`. `404` se já excluído/inexistente.

## Notas de implementação

- Busca cobre dois campos (`name` OR `sku`) via `or(ilike(...), ilike(...))` do Drizzle.
- Mesmo helper `isUniqueViolation()` de `users.ts` — ver `api/src/lib/db-errors.ts`.
