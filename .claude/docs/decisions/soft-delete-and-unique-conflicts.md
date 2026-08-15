---
title: ADR — Soft delete + índice único parcial
area: decisions
updated: 2026-08-12
---

## Contexto

Ambas as entidades de exemplo (`users`, `products`) têm um campo que precisa ser único no mundo real (e-mail, SKU) e também usam soft delete (`deletedAt`, nunca `DELETE FROM`). Um índice único "normal" (`UNIQUE(email)`) entraria em conflito com o soft delete: excluir um usuário e tentar recriar outro com o mesmo e-mail falharia, mesmo o primeiro estando "apagado" do ponto de vista do produto.

## Decisão

Usar **índice único parcial**, escopado a linhas não excluídas:

```ts
uniqueIndex("users_email_active_unique").on(table.email).where(sql`deleted_at IS NULL`)
```

Isso garante unicidade apenas entre registros ativos — um e-mail/SKU fica livre para reuso assim que o registro anterior é soft-deletado.

Na camada de API, o conflito é detectado via `isUniqueViolation()` (`api/src/lib/db-errors.ts`, checa `err.code === "23505"`) e traduzido para `409 { message: "..." }` em vez de deixar vazar um `500` genérico do driver `postgres.js`.

## Consequências

- Toda entidade nova com campo único deve seguir o mesmo padrão (índice parcial + `try/catch` na rota) — documentado na skill `/new-entity`, passo 1 e 2.
- Se um caso de uso exigir unicidade **mesmo entre registros excluídos** (ex: e-mail nunca pode ser reciclado por auditoria), o índice deve deixar de ser parcial — isso é uma decisão de produto, não técnica, e deve ser revisitada aqui se mudar.
