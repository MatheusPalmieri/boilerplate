---
title: Infra — Banco de dados (Drizzle + PostgreSQL)
area: infra
updated: 2026-08-12
---

## Visão geral

Backend usa **Drizzle ORM** com **postgres.js** como driver. Schema declarativo em TypeScript, migrations gerenciadas pelo **drizzle-kit**.

## Configuração

| Arquivo | Finalidade |
|---|---|
| `api/src/db/schema.ts` | Schema Drizzle — tabelas, enums, índices |
| `api/src/db/index.ts` | Singleton `db` (drizzle + postgres.js) |
| `api/src/db/seed.ts` | Popula `users` e `products` com dados de exemplo |
| `api/drizzle.config.ts` | Config do drizzle-kit |
| `api/.env` | `DATABASE_URL` (não commitado — ver `.env.example`) |

## Conexão

```ts
// api/src/db/index.ts
const client = postgres(process.env.DATABASE_URL!)
export const db = drizzle(client, { schema })
```

Nunca instanciar `postgres()` ou `drizzle()` fora deste arquivo.

## Schema atual

### Enums

- `user_role`: `ADMIN | EDITOR | VIEWER`
- `user_status`: `ACTIVE | INACTIVE`

### Tabela `users`

Ver `domain/user.md` para a tabela de campos. Índices: `users_email_active_unique` (único, parcial), `users_status_idx`, `users_role_idx`.

### Tabela `products`

Ver `domain/product.md` para a tabela de campos. Índices: `products_sku_active_unique` (único, parcial), `products_category_idx`.

> Índices parciais (`WHERE deleted_at IS NULL`) existem porque as tabelas usam soft delete — ver `decisions/soft-delete-and-unique-conflicts.md` para o raciocínio completo.

## Comandos

```bash
# em api/
bun run db:generate   # gera arquivo de migration em api/drizzle/
bun run db:migrate    # aplica migrations pendentes
bun run db:push       # aplica schema direto sem migration (só dev)
bun run db:studio     # abre Drizzle Studio no browser
bun run db:seed       # popula dados de exemplo (users + products)
```

Em desenvolvimento prefira `db:push`. Em produção use `db:generate` + `db:migrate` (histórico de migrations rastreável).
