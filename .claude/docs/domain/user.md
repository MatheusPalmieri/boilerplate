---
title: Domínio — Usuário
area: domain
updated: 2026-08-12
---

## Visão geral

Entidade de exemplo do primeiro CRUD do boilerplate. Representa um usuário do sistema administrativo (não confundir com autenticação — este boilerplate não inclui login; `User` é apenas um recurso gerenciável). Schema em `api/src/db/schema.ts`, tabela `users`.

## Campos

| Campo | Tipo PG | Nullable | Default | Notas |
|---|---|---|---|---|
| `id` | uuid PK | não | `gen_random_uuid()` | |
| `name` | varchar(255) | não | — | |
| `email` | varchar(255) | não | — | único entre usuários **não excluídos** (ver Regras) |
| `role` | `user_role` (enum) | não | `VIEWER` | `ADMIN \| EDITOR \| VIEWER` |
| `status` | `user_status` (enum) | não | `ACTIVE` | `ACTIVE \| INACTIVE` |
| `color` | varchar(7) | não | `#6366f1` | hex, usado no avatar (iniciais coloridas) |
| `deleted_at` | timestamp | sim | — | soft delete — ver `decisions/soft-delete-and-unique-conflicts.md` |
| `created_at` | timestamp | não | `now()` | |
| `updated_at` | timestamp | não | `now()` (auto-update) | |

## Regras

- **E-mail único, mas reciclável**: o índice `users_email_active_unique` é parcial (`WHERE deleted_at IS NULL`) — dois usuários ativos não podem ter o mesmo e-mail, mas um e-mail de um usuário excluído (soft delete) pode ser reutilizado por um novo cadastro. Conflito retorna `409` na API (ver `api/users.md`).
- **Status é alterado por endpoint dedicado** — `PATCH /users/:id/status`, não pelo `PUT` geral. Motivo: evita que uma edição de nome/e-mail acidentalmente derrube o status, e permite um toggle rápido na UI (clique no badge de status na tabela) sem abrir o modal de edição completo.
- **Soft delete** — `DELETE /users/:id` marca `deleted_at`, nunca remove a linha. Todas as queries de leitura filtram `deleted_at IS NULL`.

## Labels e cores (frontend)

Fonte única em `app/src/types/entities.ts`:

- `USER_ROLE_LABELS` — `ADMIN` → "Administrador", `EDITOR` → "Editor", `VIEWER` → "Visualizador".
- `USER_ROLE_HEX` — cor por função, lida de `STATUS.admin/editor/viewer` em `lib/tokens.ts`.
- `USER_STATUS_LABELS` — `ACTIVE` → "Ativo", `INACTIVE` → "Inativo".

## Onde é usado

- Backend: `api/src/routes/users.ts`, agregado em `api/src/routes/dashboard.ts` (contagem total/ativos, distribuição por função, últimos cadastrados, tendência de novos usuários/6 meses).
- Frontend: `app/src/pages/Users/index.tsx` (CRUD completo), `app/src/pages/Dashboard/index.tsx` (KPIs e listas).
