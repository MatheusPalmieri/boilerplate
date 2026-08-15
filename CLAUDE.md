# CLAUDE.md

Guia para o Claude Code ao trabalhar neste repositório.

---

## Skills e agentes disponíveis

Este projeto tem skills configuradas em `.claude/skills/` e subagentes em `.claude/agents/`. Use-os sempre que o contexto bater — a maior parte do trabalho neste projeto é feita por IA, então manter essa infraestrutura em dia é parte do trabalho, não opcional.

| Skill | Quando usar |
|---|---|
| `/docs` | **OBRIGATÓRIO** após qualquer mudança — criar ou atualizar doc em `.claude/docs/` |
| `/new-entity` | Ao adicionar um novo módulo de CRUD (nova entidade, seguindo o padrão de `users`/`products`) |
| `/elysiajs` | Ao criar ou modificar rotas/plugins Elysia em `api/` |
| `/vite` | Ao configurar o Vite ou criar novos módulos em `app/` |
| `/shadcn` | Ao adicionar ou customizar componentes shadcn/ui |
| `/frontend-design` | Ao criar ou redesenhar páginas e componentes visuais do zero |
| `/impeccable` | Ao revisar, polir ou auditar qualidade visual de UI já existente |
| `/web-design-guidelines` | Ao revisar UI quanto a acessibilidade e boas práticas de interface |
| `/vercel-react-best-practices` | Ao escrever ou revisar componentes React quanto a performance |
| `/vercel-react-view-transitions` | Ao animar transições de rota/página ou elementos compartilhados |
| `/vercel-react-native-skills` | Se o boilerplate for portado ou espelhado para React Native/Expo |
| `/postgresql-optimization` | Ao escrever queries complexas no Drizzle (JSONB, arrays, full-text search) |
| `/sql-code-review` | Ao revisar queries SQL geradas pelo Drizzle quanto a segurança/injeção |
| `/sql-optimization` | Ao otimizar queries com índices ou planos de execução |
| `/nodejs-best-practices` | Ao tomar decisões de arquitetura no backend |
| `/typescript-mcp-server-generator` | Ao gerar um servidor MCP em TypeScript a partir deste boilerplate |
| `/caveman` | Para respostas ultra-compactas quando contexto é limitado |

| Agente | Quando usar |
|---|---|
| `docs-writer` | Delegar a redação/atualização de documentação após uma mudança de código, quando não quiser gastar contexto da conversa principal com isso |
| `entity-builder` | Delegar a implementação completa de um novo CRUD (schema + rota + página + docs) de ponta a ponta |

### Regra de manutenção do harness (OBRIGATÓRIA)

Este projeto é majoritariamente operado por agentes de IA — skills, agentes e hooks em `.claude/` **são** o produto, não infraestrutura acessória. Sempre que uma skill, agente ou hook for criado, renomeado ou tiver seu comportamento alterado:

1. Atualize a tabela acima (skills/agentes disponíveis).
2. Atualize `.claude/settings.json` se o hook de `lint`/`typecheck` precisar cobrir novos caminhos (ex: novo workspace, novo padrão de arquivo).
3. Nunca deixe uma skill ou agente referenciar um arquivo que não existe (`.claude/skills/<nome>/SKILL.md`) — se o texto cita uma skill, ela precisa existir.

### Regra de documentação (OBRIGATÓRIA)

**Toda mudança de código deve ter documentação correspondente em `.claude/docs/`.** Isso inclui: novos componentes, novas páginas, novas rotas/handlers, mudanças de schema, novas configs de infra, decisões técnicas relevantes.

Use `/docs` (ou delegue ao agente `docs-writer`) para criar ou atualizar o doc. Nunca termine uma tarefa sem checar se a doc está em dia.

Docs existentes:

- `.claude/docs/domain/user.md` — entidade Usuário: campos, regras, unicidade de e-mail
- `.claude/docs/domain/product.md` — entidade Produto: campos, regras, unicidade de SKU
- `.claude/docs/api/users.md` — contrato completo dos handlers `/users`
- `.claude/docs/api/products.md` — contrato completo dos handlers `/products`
- `.claude/docs/api/dashboard.md` — contrato do handler `/dashboard/summary`
- `.claude/docs/frontend/layout.md` — Sidebar, MobileTopbar, AppLayout, Logo, navegação, tema
- `.claude/docs/frontend/pages.md` — roteador, code-splitting, páginas, hooks de query, cliente API
- `.claude/docs/frontend/components.md` — shadcn/ui, DataTable, StatusBadge, FormModal, primitivos de gráfico
- `.claude/docs/frontend/design-tokens.md` — paleta indigo, `lib/tokens.ts`, `tint()`, regras de cor
- `.claude/docs/infra/database.md` — Drizzle ORM, schema, comandos
- `.claude/docs/infra/docker.md` — Docker Compose, PostgreSQL local
- `.claude/docs/decisions/soft-delete-and-unique-conflicts.md` — ADR: índice único parcial + soft delete
- `.claude/docs/decisions/dark-mode-default.md` — ADR: tema escuro por padrão
- `.claude/docs/decisions/generic-data-table.md` — ADR: por que a tabela é genérica e o formulário não

---

## Structure

Monorepo com dois workspaces independentes — cada um com seu próprio `node_modules`, `package.json`:

- `app/` — React 19 + TypeScript + Vite frontend
- `api/` — Elysia + Bun backend

```
app/src/
├── components/
│   ├── layout/       # Sidebar, MobileTopbar, AppLayout, Logo, nav.ts
│   ├── ui/            # shadcn components
│   ├── crud/           # DataTable, TablePagination, StatusBadge (reutilizáveis)
│   ├── forms/           # FormModal
│   └── charts.tsx      # StatCard, ChartCard, ChartTooltip, SegmentedControl
├── lib/
│   ├── utils.ts        # cn()
│   ├── api.ts           # fetch helpers (api.users.*, api.products.*, api.dashboard.*)
│   ├── queries.ts        # hooks React Query
│   ├── tokens.ts          # paleta de cores, tint()
│   └── format.ts           # formatadores (moeda, data, etc.)
├── pages/
│   ├── Dashboard/       # KPIs + gráficos
│   ├── Users/            # CRUD completo — tabela + modais
│   ├── Products/          # CRUD completo — tabela + modais
│   └── Settings/            # tema, perfil, sobre
└── types/
    └── entities.ts        # User, Product, DashboardSummary

api/src/
├── db/
│   ├── index.ts       # Drizzle singleton (postgres.js)
│   ├── schema.ts        # users, products
│   └── seed.ts            # dados de exemplo
├── lib/
│   └── db-errors.ts        # isUniqueViolation() — traduz 23505 em 409
└── routes/
    ├── users.ts          # CRUD /users (soft delete + PATCH /:id/status)
    ├── products.ts         # CRUD /products (soft delete)
    └── dashboard.ts          # GET /dashboard/summary
```

## Commands

Todos os comandos rodam de dentro do respectivo workspace (`app/` ou `api/`).

### app/

```bash
bun run dev        # Vite dev server — http://localhost:5173
bun run build       # tsc -b && vite build
bun run lint          # ESLint
bun run typecheck      # tsc --noEmit
```

### api/

```bash
bun run dev          # Watch mode
bun run db:push        # Push schema direto (dev only)
bun run db:seed          # Popula dados de exemplo
bun run db:studio         # Drizzle Studio
```

API em `http://localhost:3001`. Requer `api/.env` com `DATABASE_URL`.

### Docker

```bash
docker compose up -d    # PostgreSQL na porta 5436
```

## Tech Stack

- **Frontend**: React 19, TypeScript, React Router v7, Vite 8, Tailwind CSS 4, shadcn/ui (`radix-luma`), Radix UI, CVA, React Hook Form + Zod, TanStack Query, Recharts, Sonner
- **Backend**: Bun, Elysia, Drizzle ORM + postgres.js, drizzle-kit

## Key Patterns

- **Tema escuro por padrão** — `ThemeProvider` em `components/theme-provider.tsx`, `defaultTheme="dark"`. Atalho `D` alterna tema; `B` colapsa a sidebar. Ver `.claude/docs/decisions/dark-mode-default.md`.
- **Soft delete + unicidade** — `DELETE` marca `deletedAt`, nunca remove a linha. Campos únicos (e-mail, SKU) usam índice único **parcial** (`WHERE deleted_at IS NULL`) + resposta `409` amigável via `isUniqueViolation()`. Ver `.claude/docs/decisions/soft-delete-and-unique-conflicts.md`.
- **Paginação + busca + filtros** — padrão usado em `/users` e `/products`: `page`, `limit` (máx. 100), `search`, filtros específicos por entidade. Resposta: `{ data, total, page, limit }`.
- **DataTable genérico** (`components/crud/DataTable.tsx`) — tabela com colunas configuráveis, loading (skeleton), erro e vazio prontos. Usado por Users e Products; cada página define suas próprias colunas e modais. Ver `.claude/docs/decisions/generic-data-table.md`.
- **`cn()` utility** (`@/lib/utils`) — sempre usar para composição condicional de classes.
- **Cliente API** (`app/src/lib/api.ts`) — wrapper fetch fino, `api.<entidade>.*`, lança erro com `message` do backend.
- **Cores** — nunca hex solto fora de `lib/tokens.ts`. Cor da marca: indigo (`--primary` em `index.css`).
- **Adicionar uma nova entidade/CRUD** — use a skill `/new-entity` (ou delegue ao agente `entity-builder`) em vez de reinventar o padrão.

## Qualidade e hooks

`.claude/settings.json` roda `lint` + `typecheck` automaticamente após qualquer `Edit`/`Write` em `app/src/**/*.ts(x)` — erros aparecem no output da ferramenta, corrija antes de considerar a tarefa concluída. O backend (`api/`) não tem `typecheck` próprio (Bun executa TS diretamente); valide com `bun build src/index.ts --outdir /tmp/out --target bun` quando precisar de um sanity check sem banco de dados.

## Code Conventions

**Código em inglês. Comentários em português (pt-BR). Nomes de coluna do banco em inglês (snake_case).**

Prettier: sem ponto e vírgula, aspas duplas, indent 2, `prettier-plugin-tailwindcss`.

## Renomeando para um novo projeto

Ver seção "Renomeando o boilerplate" no `README.md`.
