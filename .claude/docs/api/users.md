---
title: API — Usuários
area: api
updated: 2026-08-12
---

## Visão geral

Handlers em `api/src/routes/users.ts`, plugin Elysia com prefixo `/users`. Padrão: paginação + busca + filtros na listagem, soft delete, endpoint dedicado para status, conflito de e-mail tratado como `409`.

## Contrato

| Método | Path | Descrição |
|---|---|---|
| GET | `/users` | Lista paginada, com busca e filtros |
| GET | `/users/:id` | Busca por id |
| POST | `/users` | Cria |
| PUT | `/users/:id` | Edita campos gerais (nome, e-mail, função, cor) |
| PATCH | `/users/:id/status` | Altera só o status (ACTIVE/INACTIVE) |
| DELETE | `/users/:id` | Soft delete |

### `GET /users`

Query params (todos opcionais):

| Param | Tipo | Efeito |
|---|---|---|
| `page` | string→number | padrão `1` |
| `limit` | string→number | padrão `10`, máximo `100` |
| `search` | string | `ILIKE` em `name` |
| `role` | `ADMIN \| EDITOR \| VIEWER` | filtro exato |
| `status` | `ACTIVE \| INACTIVE` | filtro exato |

Sempre filtra `deleted_at IS NULL`. Ordena por `created_at DESC`.

Resposta:

```json
{ "data": [ { "id": "uuid", "name": "...", "email": "...", "role": "ADMIN", "status": "ACTIVE", "color": "#6366f1", "createdAt": "...", "updatedAt": "..." } ], "total": 42, "page": 1, "limit": 10 }
```

### `GET /users/:id`

`404 { message: "Usuário não encontrado" }` se não existir ou estiver excluído.

### `POST /users`

Body:

```json
{ "name": "Ana Souza", "email": "ana@empresa.com", "role": "EDITOR", "color": "#3b82f6" }
```

- `name` — obrigatório, `minLength: 1`.
- `email` — obrigatório, formato de e-mail (`t.String({ format: "email" })`).
- `role` — obrigatório, um dos três literais.
- `color` — opcional, default `#6366f1`.
- `status` sempre nasce `ACTIVE` (não é parâmetro de criação — use o PATCH de status depois, se precisar).

Erros: `409 { message: "Já existe um usuário com este e-mail" }` se o e-mail já pertencer a um usuário ativo (índice único parcial, ver `domain/user.md`).

### `PUT /users/:id`

Mesmo body do POST. `404` se não existir/excluído. `409` no mesmo caso de e-mail duplicado.

### `PATCH /users/:id/status`

Body: `{ "status": "ACTIVE" | "INACTIVE" }`. `404` se não existir/excluído.

### `DELETE /users/:id`

Soft delete — seta `deleted_at = now()`. Resposta: `{ "success": true }`. `404` se já excluído/inexistente.

## Notas de implementação

- Erros de unicidade são detectados via `isUniqueViolation()` (`api/src/lib/db-errors.ts`), que checa `err.code === "23505"` (SQLSTATE `unique_violation` do Postgres) — evita vazar um `500` genérico do driver `postgres.js`.
- Handlers usam o helper `status(code, body)` do contexto Elysia (não `error()`) — ver `decisions/` no projeto original de referência; este boilerplate já nasce usando `status()` corretamente em todas as rotas.
