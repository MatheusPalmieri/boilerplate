# New Entity Skill

Roteiro passo a passo para adicionar um novo módulo de CRUD (nova entidade) a este boilerplate, replicando fielmente o padrão já estabelecido por `users` e `products`.

## Quando usar

Invoque `/new-entity` quando o usuário pedir para adicionar um novo recurso de CRUD ao boilerplate (ex: "Orders", "Categories", "Clientes") — uma nova tabela + rota backend + página frontend completas.

Não use para editar uma entidade já existente — apenas para criar uma nova do zero.

---

## Antes de começar

Leia os arquivos do recurso mais próximo em complexidade da entidade pedida (normalmente `products`, que tem filtro por categoria e campo numérico — use `users` como referência se a entidade for mais simples, sem preço/estoque):

- `api/src/db/schema.ts`
- `api/src/routes/products.ts`
- `api/src/db/seed.ts`
- `app/src/types/entities.ts`
- `app/src/lib/api.ts`
- `app/src/lib/queries.ts`
- `app/src/pages/Products/index.tsx`
- `app/src/components/layout/nav.ts`

Copie convenções exatas (nomes, estilo, imports) — não invente um padrão novo.

---

## Passo a passo

### 1. Schema (`api/src/db/schema.ts`)

- Adicione a tabela com `pgTable`, sempre incluindo `id` (`uuid().defaultRandom().primaryKey()`), `deletedAt` (soft delete), `createdAt`, `updatedAt` (`$onUpdateFn`).
- Campos que precisam ser únicos (ex: e-mail, SKU): `uniqueIndex(...).on(table.<campo>).where(sql\`deleted_at IS NULL\`)` — soft delete libera o valor para reuso.
- Enums de domínio (status, categoria fixa): `pgEnum`.
- Exporte `relations` (vazio se não houver FK com outras entidades) e os tipos `type X = typeof x.$inferSelect` / `type NewX = typeof x.$inferInsert`.

### 2. Rota (`api/src/routes/<entidade>.ts`)

Copie a estrutura de `products.ts`:
- `GET /` — paginação + busca + filtros, sempre retornando `{ data, total, page, limit }`. Filtra `isNull(<tabela>.deletedAt)` em toda query.
- `GET /:id` — 404 com `{ message }` se não encontrado ou soft-deleted.
- `POST /` — try/catch com `isUniqueViolation(err)` (`api/src/lib/db-errors.ts`) → `status(409, { message })` se violar índice único.
- `PUT /:id` — mesmo tratamento de conflito único; 404 se não encontrado.
- `DELETE /:id` — soft delete (`update().set({ deletedAt: new Date() })`), nunca `db.delete()`. Retorna `{ success: true }`.
- Valide `body` e `query` com `t.Object(...)` do Elysia.

### 3. Registro em `api/src/index.ts`

Importe a rota e adicione `.use(<entidade>Route)` à cadeia.

### 4. Seed (`api/src/db/seed.ts`)

Adicione dados de exemplo (8-20 registros) seguindo o padrão de `usersData`/`productsData`, usando os helpers `pick`, `randInt`, `randFloat` já existentes.

### 5. Tipos frontend (`app/src/types/entities.ts`)

- Interface da entidade (mesmos campos do schema, datas como `string`).
- Labels/cores para enums, se houver (`<ENTIDADE>_STATUS_LABELS`, etc.), seguindo o padrão de `USER_ROLE_LABELS`.

### 6. API client (`app/src/lib/api.ts`)

- `List<Entidade>Params` e `<Entidade>Input` interfaces.
- Bloco `api.<entidade>.{list, get, create, update, delete}` seguindo exatamente o padrão de `api.products`.

### 7. Query hooks (`app/src/lib/queries.ts`)

- Adicione `keys.<entidade>` (`all`, `lists()`, `list(params)`).
- `use<Entidade>s(params)` com `keepPreviousData`.
- `useCreate<Entidade>`, `useUpdate<Entidade>`, `useDelete<Entidade>` (e `useUpdate<Entidade>Status` se houver campo de status dedicado, como em `users`).
- Toda mutation deve invalidar `keys.<entidade>.all` **e** `keys.dashboard.all`, e mostrar toast de sucesso/erro (`sonner`).

### 8. Página (`app/src/pages/<Entidade>/index.tsx`)

Reuse os componentes existentes — não recrie do zero:
- `DataTable` + `TablePagination` (`components/crud/`) para a listagem.
- `StatusBadge` (`components/crud/`) para campos de status/booleanos visuais.
- `FormModal` (`components/forms/`) para os modais de criar/editar.
- `AlertDialog` (shadcn) para confirmação de exclusão.
- Formulário com `react-hook-form` + `zodResolver` + schema `zod/v4`.

Um modal próprio por entidade é esperado — não é plug-and-play, é uma troca deliberada (ver `.claude/docs/decisions/generic-data-table.md`).

### 9. Navegação e rota

- Adicione o item em `app/src/components/layout/nav.ts` (`navItems`).
- Registre a rota lazy no router (mesmo arquivo/padrão usado por `/products`, `/users` — ver `.claude/docs/frontend/pages.md`).

### 10. Documentação (obrigatória)

Ao final, escreva a documentação seguindo `.claude/skills/docs/SKILL.md`:
- Crie `.claude/docs/domain/<entidade>.md` e `.claude/docs/api/<entidade>.md`.
- Atualize `.claude/docs/frontend/pages.md` (nova rota) e, se relevante, `.claude/docs/frontend/components.md`.
- Atualize a tabela "Docs existentes" no `CLAUDE.md` da raiz.
- Considere se a entidade deve contribuir com um KPI em `/dashboard/summary` (ver `.claude/docs/api/dashboard.md`) — não é obrigatório, mantenha o endpoint enxuto.

### 11. Verificação final

```bash
cd api && bun build src/index.ts --outdir /tmp/entity-check --target bun
cd app && bun run typecheck && bun run lint && bun run build
```

Corrija qualquer erro antes de reportar como concluído.

---

## Regras rígidas

- Sempre soft delete (`deletedAt`), nunca `db.delete()`.
- Sempre pagine + busque + filtre no padrão `{ data, total, page, limit }`.
- Reuse `DataTable`, `TablePagination`, `StatusBadge`, `FormModal` — não recrie tabela, paginação ou modal do zero.
- Toda mutation invalida a query key da própria entidade **e** `keys.dashboard.all`.
- Campos únicos usam `uniqueIndex(...).where(sql\`deleted_at IS NULL\`)` no schema + tratamento 409 via `isUniqueViolation`.
- Não modifique `users` ou `products` a menos que explicitamente pedido — o trabalho é aditivo.
